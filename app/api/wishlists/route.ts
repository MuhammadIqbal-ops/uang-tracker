import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";

export const dynamic = "force-dynamic";

interface WishRow extends RowDataPacket {
  id: string;
  name: string;
  price: number;
  priority: "low" | "medium" | "high";
  note: string;
  created_at: Date;
}

// GET /api/wishlists -> { wishlists }
export async function GET() {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const [rows] = await getPool().query<WishRow[]>(
    `SELECT id, name, price, priority, note, created_at
       FROM wishlists
      WHERE user_id = ?
      ORDER BY FIELD(priority, 'high', 'medium', 'low'), created_at DESC`,
    [uid],
  );

  return NextResponse.json({
    wishlists: rows.map((r) => ({
      id: r.id,
      name: r.name,
      price: Number(r.price),
      priority: r.priority,
      note: r.note,
      createdAt: new Date(r.created_at).toISOString().slice(0, 10),
    })),
  });
}

// POST /api/wishlists -> { id }
export async function POST(req: Request) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
  const price = Number(body.price);
  const priority = body.priority === "low" || body.priority === "medium" || body.priority === "high" ? body.priority : "medium";
  const note = typeof body.note === "string" ? body.note.trim().slice(0, 255) : "";

  if (!name) return NextResponse.json({ error: "Nama barang wajib diisi" }, { status: 400 });
  if (!Number.isInteger(price) || price <= 0) return NextResponse.json({ error: "Harga harus > 0" }, { status: 400 });

  const id = randomUUID();
  await getPool().execute<ResultSetHeader>(
    `INSERT INTO wishlists (id, user_id, name, price, priority, note) VALUES (?, ?, ?, ?, ?, ?)`,
    [id, uid, name, price, priority, note],
  );
  return NextResponse.json({ id }, { status: 201 });
}
