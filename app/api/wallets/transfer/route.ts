import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";

export const dynamic = "force-dynamic";

// POST /api/wallets/transfer -> { fromWalletId, toWalletId, amount, date, note }
export async function POST(req: Request) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });

  const fromId = typeof body.fromWalletId === "string" ? body.fromWalletId.trim() : "";
  const toId = typeof body.toWalletId === "string" ? body.toWalletId.trim() : "";
  const amount = typeof body.amount === "number" ? body.amount : Number(body.amount);
  const date = typeof body.date === "string" ? body.date : "";
  const note = typeof body.note === "string" ? body.note.trim().slice(0, 120) : "";

  if (!fromId || !toId) return NextResponse.json({ error: "Pilih dompet asal dan tujuan" }, { status: 400 });
  if (fromId === toId) return NextResponse.json({ error: "Dompet asal dan tujuan harus berbeda" }, { status: 400 });
  if (!Number.isInteger(amount) || amount <= 0) return NextResponse.json({ error: "Nominal harus > 0" }, { status: 400 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: "Tanggal tidak valid" }, { status: 400 });

  const pool = getPool();
  const [wRows] = await pool.query<RowDataPacket[]>(
    "SELECT id, name FROM wallets WHERE user_id = ? AND id IN (?, ?)",
    [uid, fromId, toId],
  );
  if (wRows.length !== 2) {
    return NextResponse.json({ error: "Dompet tidak ditemukan" }, { status: 404 });
  }

  const fromName = String(wRows.find((w) => w.id === fromId)?.name ?? "Asal");
  const toName = String(wRows.find((w) => w.id === toId)?.name ?? "Tujuan");
  const suffix = note ? ` (${note})` : "";

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute<ResultSetHeader>(
      `INSERT INTO transactions (id, user_id, wallet_id, type, amount, category, note, tx_date)
       VALUES (?, ?, ?, 'expense', ?, 'Lainnya', ?, ?)`,
      [randomUUID(), uid, fromId, amount, `Transfer ke ${toName}${suffix}`.slice(0, 255), date],
    );
    await conn.execute<ResultSetHeader>(
      `INSERT INTO transactions (id, user_id, wallet_id, type, amount, category, note, tx_date)
       VALUES (?, ?, ?, 'income', ?, 'Lainnya', ?, ?)`,
      [randomUUID(), uid, toId, amount, `Transfer dari ${fromName}${suffix}`.slice(0, 255), date],
    );
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
