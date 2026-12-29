import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/recurring/:id -> catat transaksi dari template rutin untuk tanggal hari ini
export async function POST(req: Request, { params }: Ctx) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const { id } = await params;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const date =
    typeof body?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
      ? body.date
      : new Date().toISOString().slice(0, 10);

  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT wallet_id, type, title, amount, category FROM recurring WHERE id = ? AND user_id = ?",
    [id, uid],
  );
  if (rows.length === 0) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });

  const r = rows[0];
  const txId = randomUUID();
  await pool.execute<ResultSetHeader>(
    `INSERT INTO transactions (id, user_id, wallet_id, type, amount, category, note, tx_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [txId, uid, r.wallet_id, r.type, r.amount, r.category, r.title, date],
  );
  return NextResponse.json({ txId }, { status: 201 });
}

// DELETE /api/recurring/:id
export async function DELETE(_req: Request, { params }: Ctx) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const { id } = await params;
  const [result] = await getPool().execute<ResultSetHeader>(
    "DELETE FROM recurring WHERE id = ? AND user_id = ?",
    [id, uid],
  );
  if (result.affectedRows === 0) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
