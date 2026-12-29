import { NextResponse } from "next/server";
import type { ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/debts/:id -> { paid }
export async function PATCH(req: Request, { params }: Ctx) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const { id } = await params;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const paid = body?.paid ? 1 : 0;

  const [result] = await getPool().execute<ResultSetHeader>(
    "UPDATE debts SET paid = ? WHERE id = ? AND user_id = ?",
    [paid, id, uid],
  );
  if (result.affectedRows === 0) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

// DELETE /api/debts/:id
export async function DELETE(_req: Request, { params }: Ctx) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const { id } = await params;
  const [result] = await getPool().execute<ResultSetHeader>(
    "DELETE FROM debts WHERE id = ? AND user_id = ?",
    [id, uid],
  );
  if (result.affectedRows === 0) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
