import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";

export const dynamic = "force-dynamic";

interface GoalRow extends RowDataPacket {
  id: string;
  name: string;
  target_amount: number;
  saved_amount: number;
  deadline: string | null;
}

// GET /api/goals -> { goals }
export async function GET() {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const [rows] = await getPool().query<GoalRow[]>(
    `SELECT id, name, target_amount, saved_amount, DATE_FORMAT(deadline, '%Y-%m-%d') AS deadline
       FROM goals
      WHERE user_id = ?
      ORDER BY created_at DESC`,
    [uid],
  );

  return NextResponse.json({
    goals: rows.map((r) => ({
      id: r.id,
      name: r.name,
      targetAmount: Number(r.target_amount),
      savedAmount: Number(r.saved_amount),
      deadline: r.deadline,
    })),
  });
}

// POST /api/goals -> { id }
export async function POST(req: Request) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 60) : "";
  const targetAmount = Number(body.targetAmount);
  const savedAmount = body.savedAmount === undefined ? 0 : Number(body.savedAmount);
  const deadline = typeof body.deadline === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.deadline) ? body.deadline : null;

  if (!name) return NextResponse.json({ error: "Nama target wajib diisi" }, { status: 400 });
  if (!Number.isInteger(targetAmount) || targetAmount <= 0) {
    return NextResponse.json({ error: "Target nominal harus > 0" }, { status: 400 });
  }
  if (!Number.isInteger(savedAmount) || savedAmount < 0) {
    return NextResponse.json({ error: "Tabungan awal harus >= 0" }, { status: 400 });
  }

  const id = randomUUID();
  await getPool().execute<ResultSetHeader>(
    `INSERT INTO goals (id, user_id, name, target_amount, saved_amount, deadline)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, uid, name, targetAmount, savedAmount, deadline],
  );
  return NextResponse.json({ id }, { status: 201 });
}
