import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";

export const dynamic = "force-dynamic";

interface AssetRow extends RowDataPacket {
  id: string;
  name: string;
  kind: string;
  amount: number;
}

// GET /api/assets -> { assets }
export async function GET() {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const [rows] = await getPool().query<AssetRow[]>(
    `SELECT id, name, kind, amount
       FROM assets
      WHERE user_id = ?
      ORDER BY created_at DESC`,
    [uid],
  );

  return NextResponse.json({
    assets: rows.map((r) => ({
      id: r.id,
      name: r.name,
      kind: r.kind,
      amount: Number(r.amount),
    })),
  });
}

// POST /api/assets -> { id }
export async function POST(req: Request) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 60) : "";
  const kind = typeof body.kind === "string" ? body.kind.trim().slice(0, 30) : "Investasi";
  const amount = Number(body.amount);

  if (!name) return NextResponse.json({ error: "Nama aset wajib diisi" }, { status: 400 });
  if (!Number.isInteger(amount) || amount < 0) return NextResponse.json({ error: "Nilai aset harus >= 0" }, { status: 400 });

  const id = randomUUID();
  await getPool().execute<ResultSetHeader>(
    `INSERT INTO assets (id, user_id, name, kind, amount) VALUES (?, ?, ?, ?, ?)`,
    [id, uid, name, kind, amount],
  );
  return NextResponse.json({ id }, { status: 201 });
}
