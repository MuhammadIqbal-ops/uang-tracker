import { NextResponse } from "next/server";
import { auth } from "@/auth";

/** Mengembalikan id pengguna yang login, atau null. Dipakai di route handler. */
export async function currentUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}

export function unauthorized() {
  return NextResponse.json({ error: "Belum login" }, { status: 401 });
}
