import { NextResponse } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";
import { parseTxInput } from "@/lib/validation";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

// PUT /api/transactions/:id  body: { type, amount, category, note, date, walletId }
export async function PUT(req: Request, { params }: Ctx) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const { id } = await params;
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

  const [result] = await pool.execute<ResultSetHeader>(
    `UPDATE transactions
        SET wallet_id = ?, type = ?, amount = ?, category = ?, note = ?, tx_date = ?
      WHERE id = ? AND user_id = ?`,
    [d.walletId, d.type, d.amount, d.category, d.note, d.date, id, uid],
  );
  if (result.affectedRows === 0) {
    return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json({ id });
}

// DELETE /api/transactions/:id
export async function DELETE(_req: Request, { params }: Ctx) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const { id } = await params;
  const [result] = await getPool().execute<ResultSetHeader>(
    "DELETE FROM transactions WHERE id = ? AND user_id = ?",
    [id, uid],
  );
  if (result.affectedRows === 0) {
    return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
