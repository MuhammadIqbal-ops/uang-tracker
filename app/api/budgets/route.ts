import { NextResponse } from "next/server";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";
import { txWhere } from "@/lib/tx-query";
import { CATEGORIES } from "@/lib/store";

export const dynamic = "force-dynamic";

// GET /api/budgets?month=YYYY-MM -> { budgets: [{ category, limit, spent }] }
export async function GET(req: Request) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const month = new URL(req.url).searchParams.get("month");
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return NextResponse.json({ error: "Parameter month (YYYY-MM) wajib" }, { status: 400 });
  }

  const pool = getPool();
  const [limits] = await pool.query<RowDataPacket[]>(
    "SELECT category, monthly_limit FROM budgets WHERE user_id = ?",
    [uid],
  );
  const w = txWhere(uid, { month, type: "expense" });
  const [spent] = await pool.query<RowDataPacket[]>(
    `SELECT category, SUM(amount) AS total FROM transactions WHERE ${w.sql} GROUP BY category`,
    w.params,
  );

  const limitMap = new Map(limits.map((r) => [String(r.category), Number(r.monthly_limit)]));
  const spentMap = new Map(spent.map((r) => [String(r.category), Number(r.total)]));

  return NextResponse.json({
    budgets: CATEGORIES.expense.map((category) => ({
      category,
      limit: limitMap.get(category) ?? 0,
      spent: spentMap.get(category) ?? 0,
    })),
  });
}

// PUT /api/budgets  body: { category, limit } — limit 0 menghapus batas
export async function PUT(req: Request) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const category = body?.category;
  const limit = body?.limit;

  if (typeof category !== "string" || !CATEGORIES.expense.includes(category)) {
    return NextResponse.json({ error: "Kategori pengeluaran tidak valid" }, { status: 400 });
  }
  if (typeof limit !== "number" || !Number.isInteger(limit) || limit < 0) {
    return NextResponse.json({ error: "limit harus bilangan bulat >= 0" }, { status: 400 });
  }

  const pool = getPool();
  if (limit === 0) {
    await pool.execute<ResultSetHeader>("DELETE FROM budgets WHERE user_id = ? AND category = ?", [uid, category]);
  } else {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO budgets (user_id, category, monthly_limit) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE monthly_limit = VALUES(monthly_limit)`,
      [uid, category, limit],
    );
  }
  return NextResponse.json({ ok: true });
}
