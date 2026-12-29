import { NextResponse } from "next/server";
import type { ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/goals/:id -> { addAmount }
export async function PATCH(req: Request, { params }: Ctx) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const { id } = await params;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const addAmount = Number(body?.addAmount);
  if (!Number.isInteger(addAmount) || addAmount <= 0) {
    return NextResponse.json({ error: "Nominal tabungan harus > 0" }, { status: 400 });
  }

  const [result] = await getPool().execute<ResultSetHeader>(
    `UPDATE goals
        SET saved_amount = saved_amount + ?
      WHERE id = ? AND user_id = ?`,
    [addAmount, id, uid],
  );
  if (result.affectedRows === 0) {
    return NextResponse.json({ error: "Target tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

// DELETE /api/goals/:id
export async function DELETE(_req: Request, { params }: Ctx) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const { id } = await params;
  const [result] = await getPool().execute<ResultSetHeader>(
    "DELETE FROM goals WHERE id = ? AND user_id = ?",
    [id, uid],
  );
  if (result.affectedRows === 0) {
    return NextResponse.json({ error: "Target tidak ditemukan" }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
