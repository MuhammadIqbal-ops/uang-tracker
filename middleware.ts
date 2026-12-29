import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// Halaman dilindungi: semua kecuali API, aset Next.js, dan file gambar/statis di folder public.
// API melakukan pengecekan sendiri dan membalas 401 (JSON), bukan redirect.
export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|manifest\\.webmanifest|sw\\.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
