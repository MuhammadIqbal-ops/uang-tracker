import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";
import { parseTxInput } from "@/lib/validation";
import { txWhere } from "@/lib/tx-query";
import type { TxType } from "@/lib/store";

export const dynamic = "force-dynamic";

interface TxRow extends RowDataPacket {
  id: string;
  type: TxType;
  amount: number;
  category: string;
  note: string;
  tx_date: string;
  wallet_id: string | null;
  wallet_name: string | null;
  wallet_provider: string | null;
}

// GET /api/transactions?month=YYYY-MM&q=kata -> { items, summary, categories }
export async function GET(req: Request) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const params = new URL(req.url).searchParams;
  const month = params.get("month");
  const q = params.get("q")?.trim().slice(0, 100) || null;
  if (month !== null && !/^\d{4}-\d{2}$/.test(month)) {
    return NextResponse.json({ error: "Format month harus YYYY-MM" }, { status: 400 });
  }

  const pool = getPool();

  // Daftar: mengikuti bulan dan pencarian
  const list = txWhere(uid, { month, q });
  const [rows] = await pool.query<TxRow[]>(
    `SELECT t.id, t.type, t.amount, t.category, t.note, t.tx_date, t.wallet_id,
            w.name AS wallet_name, w.provider AS wallet_provider
       FROM (SELECT * FROM transactions WHERE ${list.sql}) t
       LEFT JOIN wallets w ON t.wallet_id = w.id
      ORDER BY t.tx_date DESC, t.created_at DESC`,
    list.params,
  );

  // Ringkasan: hanya mengikuti bulan, tidak ikut pencarian
  const monthly = txWhere(uid, { month });
  const [[totals]] = await pool.query<RowDataPacket[]>(
    `SELECT
        COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expense
       FROM transactions WHERE ${monthly.sql}`,
    monthly.params,
  );

  const [[all]] = await pool.query<RowDataPacket[]>(
    `SELECT COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END), 0) AS balance
       FROM transactions WHERE ${txWhere(uid).sql}`,
    txWhere(uid).params,
  );

  const [[walletInit]] = await pool.query<RowDataPacket[]>(
    `SELECT COALESCE(SUM(initial_balance), 0) AS total_init FROM wallets WHERE user_id = ?`,
    [uid],
  );

  // Ringkasan bulan sebelumnya untuk perbandingan
  let prevIncome = 0;
  let prevExpense = 0;
  let prevCategories: { category: string; total: number }[] = [];
  if (month) {
    const [y, m] = month.split("-").map(Number);
    const pd = new Date(y, m - 2, 1);
    const prevMonth = `${pd.getFullYear()}-${String(pd.getMonth() + 1).padStart(2, "0")}`;
    const prevWhere = txWhere(uid, { month: prevMonth });
    const [[prevTotals]] = await pool.query<RowDataPacket[]>(
      `SELECT
          COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS income,
          COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expense
         FROM transactions WHERE ${prevWhere.sql}`,
      prevWhere.params,
    );
    prevIncome = Number(prevTotals.income);
    prevExpense = Number(prevTotals.expense);

    const prevCatWhere = txWhere(uid, { month: prevMonth, type: "expense" });
    const [prevCatRows] = await pool.query<RowDataPacket[]>(
      `SELECT category, SUM(amount) AS total
         FROM transactions WHERE ${prevCatWhere.sql}
        GROUP BY category ORDER BY total DESC`,
      prevCatWhere.params,
    );
    prevCategories = prevCatRows.map((r) => ({ category: String(r.category), total: Number(r.total) }));
  }

  const expenseByCat = txWhere(uid, { month, type: "expense" });
  const [catRows] = await pool.query<RowDataPacket[]>(
    `SELECT category, SUM(amount) AS total
       FROM transactions WHERE ${expenseByCat.sql}
      GROUP BY category ORDER BY total DESC`,
    expenseByCat.params,
  );

  return NextResponse.json({
    items: rows.map((r) => ({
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
      income: prevIncome,
      expense: prevExpense,
    },
    prevCategories,
    categories: catRows.map((r) => ({ category: String(r.category), total: Number(r.total) })),
  });
}

// POST /api/transactions  body: { type, amount, category, note, date, walletId }
export async function POST(req: Request) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const parsed = parseTxInput(await req.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const d = parsed.data;
  const pool = getPool();

  if (d.walletId) {
    const [wRows] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM wallets WHERE id = ? AND user_id = ?",
      [d.walletId, uid],
    );
    if (wRows.length === 0) {
      return NextResponse.json({ error: "Dompet tidak ditemukan" }, { status: 400 });
    }
  }

  const id = randomUUID();
  await pool.execute<ResultSetHeader>(
    `INSERT INTO transactions (id, user_id, wallet_id, type, amount, category, note, tx_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, uid, d.walletId, d.type, d.amount, d.category, d.note, d.date],
  );
  return NextResponse.json({ id }, { status: 201 });
}
