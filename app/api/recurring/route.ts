import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";
import { CATEGORIES, type TxType } from "@/lib/store";

export const dynamic = "force-dynamic";

interface RecRow extends RowDataPacket {
  id: string;
  wallet_id: string | null;
  wallet_name: string | null;
  wallet_provider: string | null;
  type: TxType;
  title: string;
  amount: number;
  category: string;
  day_of_month: number;
}

// GET /api/recurring -> { recurring }
export async function GET() {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const [rows] = await getPool().query<RecRow[]>(
    `SELECT r.id, r.wallet_id, w.name AS wallet_name, w.provider AS wallet_provider,
            r.type, r.title, r.amount, r.category, r.day_of_month
       FROM recurring r
       LEFT JOIN wallets w ON r.wallet_id = w.id
      WHERE r.user_id = ?
      ORDER BY r.day_of_month ASC, r.created_at DESC`,
    [uid],
  );

  return NextResponse.json({
    recurring: rows.map((r) => ({
      id: r.id,
      walletId: r.wallet_id,
      walletName: r.wallet_name,
      walletProvider: r.wallet_provider,
      type: r.type,
      title: r.title,
      amount: Number(r.amount),
      category: r.category,
      dayOfMonth: Number(r.day_of_month),
    })),
  });
}

// POST /api/recurring -> { id }
export async function POST(req: Request) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });

  const type = body.type === "income" || body.type === "expense" ? body.type : null;
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 60) : "";
  const amount = Number(body.amount);
  const category = typeof body.category === "string" ? body.category : "";
  const dayOfMonth = Number(body.dayOfMonth ?? 1);
  const walletId = typeof body.walletId === "string" && body.walletId.trim() ? body.walletId.trim().slice(0, 36) : null;

  if (!type) return NextResponse.json({ error: "type tidak valid" }, { status: 400 });
  if (!title) return NextResponse.json({ error: "Nama tagihan/rutin wajib diisi" }, { status: 400 });
  if (!Number.isInteger(amount) || amount <= 0) return NextResponse.json({ error: "Nominal harus > 0" }, { status: 400 });
  if (!CATEGORIES[type].includes(category)) return NextResponse.json({ error: "Kategori tidak valid" }, { status: 400 });
  if (!Number.isInteger(dayOfMonth) || dayOfMonth < 1 || dayOfMonth > 31) {
    return NextResponse.json({ error: "Tanggal harus 1–31" }, { status: 400 });
  }

  const id = randomUUID();
  await getPool().execute<ResultSetHeader>(
    `INSERT INTO recurring (id, user_id, wallet_id, type, title, amount, category, day_of_month)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, uid, walletId, type, title, amount, category, dayOfMonth],
  );
  return NextResponse.json({ id }, { status: 201 });
}
