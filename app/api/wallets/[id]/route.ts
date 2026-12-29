import { NextResponse } from "next/server";
import type { ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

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
