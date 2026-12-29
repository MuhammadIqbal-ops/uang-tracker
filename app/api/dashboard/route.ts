import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";
import { CATEGORIES } from "@/lib/store";
import { txWhere } from "@/lib/tx-query";

export const dynamic = "force-dynamic";

/**
 * GET /api/dashboard?month=YYYY-MM&q=...
 * Mengambil seluruh data dashboard dalam 1x HTTP request dan eksekusi query SQL paralel.
 */
export async function GET(req: Request) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const params = new URL(req.url).searchParams;
  const month = params.get("month");
  const q = params.get("q")?.trim().slice(0, 100) || null;
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return NextResponse.json({ error: "Parameter month (YYYY-MM) wajib" }, { status: 400 });
  }

  const pool = getPool();
  const list = txWhere(uid, { month, q });
  const monthly = txWhere(uid, { month });
  const allTx = txWhere(uid);
  const expenseByCat = txWhere(uid, { month, type: "expense" });

  const [y, m] = month.split("-").map(Number);
  const pd = new Date(y, m - 2, 1);
  const prevMonth = `${pd.getFullYear()}-${String(pd.getMonth() + 1).padStart(2, "0")}`;
  const prevWhere = txWhere(uid, { month: prevMonth });
  const prevCatWhere = txWhere(uid, { month: prevMonth, type: "expense" });

  const [
    [txRows],
    [totalsRows],
    [allRows],
    [walletInitRows],
    [prevTotalsRows],
    [prevCatRows],
    [catRows],
    [budgetLimits],
    [walletRows],
    [goalRows],
    [debtRows],
    [recurringRows],
    [assetRows],
    [wishlistRows],
    [userRows],
  ] = await Promise.all([
    pool.query<RowDataPacket[]>(
      `SELECT t.id, t.type, t.amount, t.category, t.note, t.tx_date, t.wallet_id,
              w.name AS wallet_name, w.provider AS wallet_provider
         FROM (SELECT * FROM transactions WHERE ${list.sql}) t
         LEFT JOIN wallets w ON t.wallet_id = w.id
        ORDER BY t.tx_date DESC, t.created_at DESC`,
      list.params,
    ),
    pool.query<RowDataPacket[]>(
      `SELECT
          COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS income,
          COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expense
         FROM transactions WHERE ${monthly.sql}`,
      monthly.params,
    ),
    pool.query<RowDataPacket[]>(
      `SELECT COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END), 0) AS balance
         FROM transactions WHERE ${allTx.sql}`,
      allTx.params,
    ),
    pool.query<RowDataPacket[]>(
      `SELECT COALESCE(SUM(initial_balance), 0) AS total_init FROM wallets WHERE user_id = ?`,
      [uid],
    ),
    pool.query<RowDataPacket[]>(
      `SELECT
          COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS income,
          COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expense
         FROM transactions WHERE ${prevWhere.sql}`,
      prevWhere.params,
    ),
    pool.query<RowDataPacket[]>(
      `SELECT category, SUM(amount) AS total
         FROM transactions WHERE ${prevCatWhere.sql}
        GROUP BY category ORDER BY total DESC`,
      prevCatWhere.params,
    ),
    pool.query<RowDataPacket[]>(
      `SELECT category, SUM(amount) AS total
         FROM transactions WHERE ${expenseByCat.sql}
        GROUP BY category ORDER BY total DESC`,
      expenseByCat.params,
    ),
    pool.query<RowDataPacket[]>(
      `SELECT category, monthly_limit FROM budgets WHERE user_id = ?`,
      [uid],
    ),
    pool.query<RowDataPacket[]>(
      `SELECT w.id, w.name, w.provider, w.account_number, w.initial_balance,
              COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount WHEN t.type = 'expense' THEN -t.amount ELSE 0 END), 0) AS tx_net
         FROM wallets w
         LEFT JOIN transactions t ON t.wallet_id = w.id AND t.user_id = w.user_id
        WHERE w.user_id = ?
        GROUP BY w.id, w.name, w.provider, w.account_number, w.initial_balance, w.created_at
        ORDER BY w.created_at ASC`,
      [uid],
    ),
    pool.query<RowDataPacket[]>(
      `SELECT id, name, target_amount, saved_amount, DATE_FORMAT(deadline, '%Y-%m-%d') AS deadline
         FROM goals WHERE user_id = ? ORDER BY created_at DESC`,
      [uid],
    ),
    pool.query<RowDataPacket[]>(
      `SELECT id, kind, person, amount, DATE_FORMAT(due_date, '%Y-%m-%d') AS due_date, note, paid
         FROM debts WHERE user_id = ? ORDER BY paid ASC, created_at DESC`,
      [uid],
    ),
    pool.query<RowDataPacket[]>(
      `SELECT r.id, r.wallet_id, w.name AS wallet_name, w.provider AS wallet_provider,
              r.type, r.title, r.amount, r.category, r.day_of_month
         FROM recurring r
         LEFT JOIN wallets w ON r.wallet_id = w.id
        WHERE r.user_id = ?
        ORDER BY r.day_of_month ASC, r.created_at DESC`,
      [uid],
    ),
    pool.query<RowDataPacket[]>(
      `SELECT id, name, kind, amount FROM assets WHERE user_id = ? ORDER BY created_at DESC`,
      [uid],
    ),
    pool.query<RowDataPacket[]>(
      `SELECT id, name, price, priority, note, created_at FROM wishlists WHERE user_id = ? ORDER BY created_at DESC`,
      [uid],
    ),
    pool.query<RowDataPacket[]>(
      `SELECT name, email, avatar FROM users WHERE id = ? LIMIT 1`,
      [uid],
    ),
  ]);

  const totals = totalsRows[0] ?? { income: 0, expense: 0 };
  const all = allRows[0] ?? { balance: 0 };
  const walletInit = walletInitRows[0] ?? { total_init: 0 };
  const prevTotals = prevTotalsRows[0] ?? { income: 0, expense: 0 };
  const categories = catRows.map((r) => ({ category: String(r.category), total: Number(r.total) }));

  const limitMap = new Map(budgetLimits.map((r) => [String(r.category), Number(r.monthly_limit)]));
  const spentMap = new Map(categories.map((c) => [c.category, c.total]));

  return NextResponse.json({
    transactions: {
      items: txRows.map((r) => ({
        id: r.id,
        type: r.type,
        amount: Number(r.amount),
        category: r.category,
        note: r.note,
        date: r.tx_date,
        walletId: r.wallet_id,
        walletName: r.wallet_name,
        walletProvider: r.wallet_provider,
      })),
      summary: {
        income: Number(totals.income),
        expense: Number(totals.expense),
        balance: Number(all.balance) + Number(walletInit.total_init),
      },
      prevSummary: {
        income: Number(prevTotals.income),
        expense: Number(prevTotals.expense),
      },
      prevCategories: prevCatRows.map((r) => ({ category: String(r.category), total: Number(r.total) })),
      categories,
    },
    budgets: CATEGORIES.expense.map((category) => ({
      category,
      limit: limitMap.get(category) ?? 0,
      spent: spentMap.get(category) ?? 0,
    })),
    wallets: walletRows.map((r) => {
      const initialBalance = Number(r.initial_balance);
      return {
        id: r.id,
        name: r.name,
        provider: r.provider,
        accountNumber: r.account_number,
        initialBalance,
        balance: initialBalance + Number(r.tx_net),
      };
    }),
    goals: goalRows.map((r) => ({
      id: r.id,
      name: r.name,
      targetAmount: Number(r.target_amount),
      savedAmount: Number(r.saved_amount),
      deadline: r.deadline,
    })),
    debts: debtRows.map((r) => ({
      id: r.id,
      kind: r.kind,
      person: r.person,
      amount: Number(r.amount),
      dueDate: r.due_date,
      note: r.note,
      paid: Boolean(r.paid),
    })),
    recurring: recurringRows.map((r) => ({
      id: r.id,
      walletId: r.wallet_id,
      walletName: r.wallet_name,
      walletProvider: r.wallet_provider,
      type: r.type,
      title: r.title,
      amount: Number(r.amount),
      category: r.category,
      dayOfMonth: Number(r.day_of_month),
    })),
    assets: assetRows.map((r) => ({
      id: r.id,
      name: r.name,
      kind: r.kind,
      amount: Number(r.amount),
    })),
    wishlists: wishlistRows.map((r) => ({
      id: r.id,
      name: r.name,
      price: Number(r.price),
      priority: r.priority,
      note: r.note,
      createdAt: new Date(r.created_at).toISOString().slice(0, 10),
    })),
    profile: userRows[0]
      ? {
          name: userRows[0].name,
          email: userRows[0].email,
          avatar: userRows[0].avatar ?? null,
        }
      : null,
  });
}
