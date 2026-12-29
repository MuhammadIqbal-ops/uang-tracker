"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { ArrowRight, Loader2 } from "lucide-react";

type Mode = "login" | "register";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRegister = mode === "register";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    // Daftar dulu, lalu login otomatis dengan akun yang baru dibuat
    if (isRegister) {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      if (!res.ok) {
        setError((await res.json().catch(() => ({}))).error ?? "Gagal mendaftar");
        setBusy(false);
        return;
      }
    }

    const res = await signIn("credentials", { email, password, redirect: false });
    setBusy(false);
    if (res?.error) {
      setError(isRegister ? "Akun dibuat, tetapi gagal login otomatis. Silakan login." : "Email atau password salah");
      return;
    }
    router.replace("/");
    router.refresh();
  }

  const inputClass =
    "w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  return (
    <div className="mx-auto flex min-h-[82dvh] max-w-md flex-col justify-center md:max-w-4xl md:grid md:grid-cols-2 md:items-center md:gap-10">
      <div className="mb-6 text-center md:mb-0 md:text-left">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-600/25 md:mx-0">
          <Image src="/logo.svg" alt="Logo Uang Tracker" width={36} height={36} unoptimized className="h-9 w-9" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {isRegister ? "Buat akun baru" : "Selamat datang kembali"}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {isRegister ? "Mulai catat pemasukan dan pengeluaranmu dengan rapi." : "Masuk untuk memantau saldo dan catatan keuanganmu."}
        </p>

        {/* Preview kartu ala fintech di desktop */}
        <div className="card-blue mt-7 hidden rounded-3xl p-5 text-white md:block">
          <div className="flex items-center justify-between text-xs text-blue-100">
            <span>Uang Tracker</span>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px]">Smart Planner</span>
          </div>
          <p className="mt-4 text-2xl font-bold tabular-nums">Rp 12.890.000</p>
          <p className="mt-1 text-xs text-blue-100/80">Kelola anggaran &amp; arus kas harian secara real-time</p>
        </div>
      </div>

      <div>
        <form onSubmit={handleSubmit} className="surface space-y-4 rounded-3xl p-5 sm:p-7">
          {isRegister && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Nama</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} className={inputClass} placeholder="Nama lengkap" />
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} placeholder="nama@email.com" autoComplete="email" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={isRegister ? 8 : undefined}
              className={inputClass}
              placeholder={isRegister ? "Minimal 8 karakter" : "••••••••"}
              autoComplete={isRegister ? "new-password" : "current-password"}
            />
          </div>

          {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
            {isRegister ? "Daftar" : "Masuk"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
          <Link href={isRegister ? "/login" : "/register"} className="font-semibold text-blue-600 hover:underline">
            {isRegister ? "Masuk" : "Daftar sekarang"}
          </Link>
        </p>
      </div>
    </div>
  );
}
