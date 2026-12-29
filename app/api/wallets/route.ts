import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";
import { parseWalletInput } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface WalletRow extends RowDataPacket {
  id: string;
  name: string;
  provider: string;
  account_number: string;
  initial_balance: number;
  tx_net: number;
}

// GET /api/wallets -> { wallets }
export async function GET() {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const [rows] = await getPool().query<WalletRow[]>(
    `SELECT w.id, w.name, w.provider, w.account_number, w.initial_balance,
            COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount WHEN t.type = 'expense' THEN -t.amount ELSE 0 END), 0) AS tx_net
       FROM wallets w
       LEFT JOIN transactions t ON t.wallet_id = w.id AND t.user_id = w.user_id
      WHERE w.user_id = ?
      GROUP BY w.id, w.name, w.provider, w.account_number, w.initial_balance, w.created_at
      ORDER BY w.created_at ASC`,
    [uid],
  );

  return NextResponse.json({
    wallets: rows.map((r) => {
      const initialBalance = Number(r.initial_balance);
      return {
        id: r.id,
        name: r.name,
        provider: r.provider,
        accountNumber: r.account_number,
        initialBalance,
        balance: initialBalance + Number(r.tx_net),
      };
    }),
  });
}

// POST /api/wallets -> { id }
export async function POST(req: Request) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const parsed = parseWalletInput(await req.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const d = parsed.data;
  const id = randomUUID();
  await getPool().execute<ResultSetHeader>(
    `INSERT INTO wallets (id, user_id, name, provider, account_number, initial_balance)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, uid, d.name, d.provider, d.accountNumber, d.initialBalance],
  );
  return NextResponse.json({ id }, { status: 201 });
}
