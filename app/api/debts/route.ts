import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";

export const dynamic = "force-dynamic";

interface DebtRow extends RowDataPacket {
  id: string;
  kind: "debt" | "receivable";
  person: string;
  amount: number;
  due_date: string | null;
  note: string;
  paid: number;
}

// GET /api/debts -> { debts }
export async function GET() {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const [rows] = await getPool().query<DebtRow[]>(
    `SELECT id, kind, person, amount, DATE_FORMAT(due_date, '%Y-%m-%d') AS due_date, note, paid
       FROM debts
      WHERE user_id = ?
      ORDER BY paid ASC, created_at DESC`,
    [uid],
  );

  return NextResponse.json({
    debts: rows.map((r) => ({
      id: r.id,
      kind: r.kind,
      person: r.person,
      amount: Number(r.amount),
      dueDate: r.due_date,
      note: r.note,
      paid: Boolean(r.paid),
    })),
  });
}

// POST /api/debts -> { id }
export async function POST(req: Request) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });

  const kind = body.kind === "debt" || body.kind === "receivable" ? body.kind : null;
  const person = typeof body.person === "string" ? body.person.trim().slice(0, 80) : "";
  const amount = Number(body.amount);
  const dueDate = typeof body.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate) ? body.dueDate : null;
  const note = typeof body.note === "string" ? body.note.trim().slice(0, 255) : "";

  if (!kind) return NextResponse.json({ error: "Jenis harus hutang atau piutang" }, { status: 400 });
  if (!person) return NextResponse.json({ error: "Nama pihak wajib diisi" }, { status: 400 });
  if (!Number.isInteger(amount) || amount <= 0) return NextResponse.json({ error: "Nominal harus > 0" }, { status: 400 });

  const id = randomUUID();
  await getPool().execute<ResultSetHeader>(
    `INSERT INTO debts (id, user_id, kind, person, amount, due_date, note)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, uid, kind, person, amount, dueDate, note],
  );
  return NextResponse.json({ id }, { status: 201 });
}
