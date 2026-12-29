import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/register  body: { name, email, password }
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!name || name.length > 100) return NextResponse.json({ error: "Nama wajib diisi (maks 100 karakter)" }, { status: 400 });
  if (!EMAIL_RE.test(email) || email.length > 190) return NextResponse.json({ error: "Format email tidak valid" }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Password minimal 8 karakter" }, { status: 400 });

  try {
    const pool = getPool();
    const [existing] = await pool.query<RowDataPacket[]>("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (existing.length > 0) return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });

    const hash = await bcrypt.hash(password, 10);
    await pool.execute<ResultSetHeader>(
      "INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)",
      [randomUUID(), name, email, hash],
    );
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code ?? "";
    if (code === "ETIMEDOUT" || code === "ECONNREFUSED" || code === "ENOTFOUND") {
      return NextResponse.json(
        { error: `Gagal terhubung ke database (${code}). Pastikan port 3306 terbuka untuk akses publik.` },
        { status: 500 },
      );
    }
    if (code === "ER_ACCESS_DENIED_ERROR") {
      return NextResponse.json(
        { error: "Akses database ditolak (cek user/password atau izin host '%' di MySQL)." },
        { status: 500 },
      );
    }
    console.error("Register error:", err);
    return NextResponse.json({ error: `Gagal mendaftar (${code || "server error"})` }, { status: 500 });
  }
}
