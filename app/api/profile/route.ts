import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";

export const dynamic = "force-dynamic";

interface UserProfileRow extends RowDataPacket {
  name: string;
  email: string;
  avatar: string | null;
  password_hash: string;
}

// GET /api/profile -> { name, email, avatar }
export async function GET() {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const [rows] = await getPool().query<UserProfileRow[]>(
    "SELECT name, email, avatar FROM users WHERE id = ? LIMIT 1",
    [uid],
  );
  if (rows.length === 0) return unauthorized();
  return NextResponse.json({
    name: rows[0].name,
    email: rows[0].email,
    avatar: rows[0].avatar ?? null,
  });
}

// PATCH /api/profile -> { name, avatar?, currentPassword?, newPassword? }
export async function PATCH(req: Request) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
  const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
  const hasAvatar = "avatar" in body;
  let avatarValue: string | null = null;

  if (hasAvatar) {
    if (body.avatar === null || body.avatar === "") {
      avatarValue = null;
    } else if (typeof body.avatar === "string" && body.avatar.startsWith("data:image/") && body.avatar.length <= 60000) {
      avatarValue = body.avatar;
    } else {
      return NextResponse.json({ error: "Format foto tidak valid atau terlalu besar" }, { status: 400 });
    }
  }

  if (!name) return NextResponse.json({ error: "Nama tidak boleh kosong" }, { status: 400 });

  const pool = getPool();
  if (newPassword) {
    if (newPassword.length < 8) {
      return NextResponse.json({ error: "Password baru minimal 8 karakter" }, { status: 400 });
    }
    if (!currentPassword) {
      return NextResponse.json({ error: "Masukkan password saat ini untuk mengubah password" }, { status: 400 });
    }
    const [rows] = await pool.query<UserProfileRow[]>(
      "SELECT password_hash FROM users WHERE id = ? LIMIT 1",
      [uid],
    );
    if (rows.length === 0) return unauthorized();
    const ok = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!ok) return NextResponse.json({ error: "Password saat ini salah" }, { status: 400 });

    const nextHash = await bcrypt.hash(newPassword, 10);
    if (hasAvatar) {
      await pool.execute<ResultSetHeader>(
        "UPDATE users SET name = ?, avatar = ?, password_hash = ? WHERE id = ?",
        [name, avatarValue, nextHash, uid],
      );
    } else {
      await pool.execute<ResultSetHeader>(
        "UPDATE users SET name = ?, password_hash = ? WHERE id = ?",
        [name, nextHash, uid],
      );
    }
  } else if (hasAvatar) {
    await pool.execute<ResultSetHeader>(
      "UPDATE users SET name = ?, avatar = ? WHERE id = ?",
      [name, avatarValue, uid],
    );
  } else {
    await pool.execute<ResultSetHeader>("UPDATE users SET name = ? WHERE id = ?", [name, uid]);
  }

  return NextResponse.json({ name, ...(hasAvatar ? { avatar: avatarValue } : {}) });
}
