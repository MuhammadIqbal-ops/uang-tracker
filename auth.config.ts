import type { NextAuthConfig } from "next-auth";

// Konfigurasi yang aman dijalankan di Edge (middleware) — tanpa akses database.
export const authConfig = {
  trustHost: true,
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/register");
      const loggedIn = !!auth?.user;

      if (isAuthPage) {
        // Sudah login tidak perlu lagi melihat halaman login/register
        return loggedIn ? Response.redirect(new URL("/", request.nextUrl)) : true;
      }
      return loggedIn;
    },
  },
} satisfies NextAuthConfig;
