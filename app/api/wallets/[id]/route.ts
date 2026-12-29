import { NextResponse } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";
import { parseWalletInput } from "@/lib/validation";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/wallets/:id  body: { name, provider, accountNumber, initialBalance, balance? }
export async function PATCH(req: Request, { params }: Ctx) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const parsed = parseWalletInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { id } = await params;
  const pool = getPool();
  const [[existing]] = await pool.query<RowDataPacket[]>(
    `SELECT w.id,
            COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount WHEN t.type = 'expense' THEN -t.amount ELSE 0 END), 0) AS tx_net
       FROM wallets w
       LEFT JOIN transactions t ON t.wallet_id = w.id AND t.user_id = w.user_id
      WHERE w.id = ? AND w.user_id = ?
      GROUP BY w.id`,
    [id, uid],
  );
  if (!existing) {
    return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  }

  const d = parsed.data;
  const targetBalance = body && body.balance !== undefined ? Number(body.balance) : null;
  const newInitial =
    targetBalance !== null && Number.isFinite(targetBalance) && targetBalance >= 0
      ? Math.round(targetBalance) - Number(existing.tx_net)
      : d.initialBalance;

  await pool.execute<ResultSetHeader>(
    `UPDATE wallets
        SET name = ?, provider = ?, account_number = ?, initial_balance = ?
      WHERE id = ? AND user_id = ?`,
    [d.name, d.provider, d.accountNumber, newInitial, id, uid],
  );
  return NextResponse.json({ ok: true });
}

// DELETE /api/wallets/:id
export async function DELETE(_req: Request, { params }: Ctx) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const { id } = await params;
  const [result] = await getPool().execute<ResultSetHeader>(
    "DELETE FROM wallets WHERE id = ? AND user_id = ?",
    [id, uid],
  );
  if (result.affectedRows === 0) {
    return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
