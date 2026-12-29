"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { BankLogo } from "@/components/bank-logo";

type Mode = "login" | "register";

/** Halaman Login & Daftar terinspirasi dari desain Revolut, Mercury, & Stripe. */
export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRegister = mode === "register";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);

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

  return (
    <div className="mx-auto flex min-h-[88dvh] w-full max-w-md flex-col justify-center py-2 md:max-w-5xl md:py-6">
      <div className="animate-fade-up grid grid-cols-1 overflow-hidden rounded-[32px] border border-black/[0.06] bg-white shadow-[0_24px_60px_-15px_rgba(10,37,64,0.14)] md:grid-cols-12">
        {/* Left / Top: Deep Fintech Canvas (Revolut / Mercury style) */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#06122B] via-[#0B2559] to-[#0055D4] p-6 text-white sm:p-8 md:col-span-6">
          {/* Ambient glow & subtle grid */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#38BDF8]/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-[#34C759]/20 blur-3xl" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
              backgroundSize: "20px 20px",
            }}
          />

          {/* Brand Header */}
          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md ring-1 ring-white/25">
                <Image src="/logo.svg" alt="Uang Tracker" width={24} height={24} unoptimized className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-bold tracking-tight">Uang Tracker</p>
                <p className="text-[10px] font-medium text-blue-200/80">Personal Finance OS</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-blue-100 backdrop-blur-md ring-1 ring-white/15">
              <Sparkles className="h-3 w-3 text-amber-300" />
              Smart Savings
            </span>
          </div>

          {/* Mobile Compact Visual */}
          <div className="relative mt-5 flex items-center justify-between gap-3 rounded-2xl bg-white/10 p-3.5 backdrop-blur-md ring-1 ring-white/15 md:hidden">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wider text-blue-200/80">Kontrol Keuangan</p>
              <p className="mt-0.5 text-lg font-bold tracking-tight tabular-nums">Rp 12.890.000</p>
            </div>
            <div className="flex -space-x-1.5">
              {["BCA", "Mandiri", "GoPay", "SeaBank"].map((p) => (
                <BankLogo key={p} provider={p} className="h-7 w-7 rounded-full ring-2 ring-[#0B2559]" />
              ))}
            </div>
          </div>

          {/* Desktop Rich Interactive-Style Preview */}
          <div className="relative my-7 hidden space-y-3.5 md:block">
            {/* Balance + Sparkline Glass Card */}
            <div className="rounded-[24px] bg-white/10 p-5 backdrop-blur-xl ring-1 ring-white/20">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-medium text-blue-100/80">Total Kekayaan &amp; Saldo</p>
                  <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">Rp 24.650.000</p>
                </div>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#34C759]/20 px-2.5 py-1 text-[11px] font-bold text-[#6EE7B7]">
                  <ArrowUpRight className="h-3 w-3" />
                  +18.4%
                </span>
              </div>

              {/* Smooth SVG Area Sparkline */}
              <svg viewBox="0 0 280 56" className="mt-3 h-14 w-full overflow-visible" aria-hidden="true">
                <defs>
                  <linearGradient id="loginSpark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34C759" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#34C759" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 46 C 35 44, 55 30, 90 32 C 125 34, 145 18, 180 22 C 215 26, 240 8, 280 6 L 280 56 L 0 56 Z"
                  fill="url(#loginSpark)"
                />
                <path
                  d="M0 46 C 35 44, 55 30, 90 32 C 125 34, 145 18, 180 22 C 215 26, 240 8, 280 6"
                  fill="none"
                  stroke="#4ADE80"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="280" cy="6" r="4" fill="#4ADE80" stroke="#ffffff" strokeWidth="2" />
              </svg>
            </div>

            {/* Mini Live Activity Feed */}
            <div className="space-y-2 rounded-[22px] bg-black/20 p-3.5 backdrop-blur-md ring-1 ring-white/10">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#34C759]/20 text-[#6EE7B7]">
                    <ArrowDownLeft className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="font-semibold text-white">Gaji &amp; Bonus</p>
                    <p className="text-[10px] text-blue-200/70">Paspor BCA GPN</p>
                  </div>
                </div>
                <span className="font-bold text-[#6EE7B7] tabular-nums">+Rp 8.500.000</span>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-2 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#38BDF8]/20 text-[#7DD3FC]">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="font-semibold text-white">Auto-Nabung Kembalian</p>
                    <p className="text-[10px] text-blue-200/70">Target Dana Darurat</p>
                  </div>
                </div>
                <span className="font-bold text-white tabular-nums">+Rp 150.000</span>
              </div>
            </div>
          </div>

          {/* Bottom Bank Strip */}
          <div className="relative hidden items-center justify-between gap-2 border-t border-white/15 pt-4 md:flex">
            <span className="text-[11px] font-medium text-blue-100/80">Bank &amp; E-Wallet Indonesia</span>
            <div className="flex -space-x-1.5">
              {["BCA", "Mandiri", "BRI", "BNI", "SeaBank", "GoPay", "OVO", "DANA"].map((p) => (
                <BankLogo key={p} provider={p} className="h-6 w-6 rounded-full ring-2 ring-[#072968]" />
              ))}
            </div>
          </div>
        </div>

        {/* Right / Bottom: Crisp Auth Form */}
        <div className="flex flex-col justify-center p-6 sm:p-8 md:col-span-6 md:p-10">
          <div className="mb-5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1c1c1e]">
              {isRegister ? "Buat Akun Baru" : "Selamat Datang Kembali"}
            </h1>
            <p className="mt-1 text-xs text-[#8e8e93]">
              {isRegister
                ? "Daftar gratis untuk mulai mencatat keuangan dan tabungan."
                : "Masuk dengan email dan password akun Anda."}
            </p>
          </div>

          {/* Segmented Switcher */}
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-[#f2f2f7] p-1 text-xs font-semibold">
            <Link
              href="/login"
              className={`rounded-xl py-2.5 text-center transition ${
                !isRegister ? "bg-white text-[#1c1c1e] shadow-sm" : "text-[#8e8e93] hover:text-[#1c1c1e]"
              }`}
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className={`rounded-xl py-2.5 text-center transition ${
                isRegister ? "bg-white text-[#1c1c1e] shadow-sm" : "text-[#8e8e93] hover:text-[#1c1c1e]"
              }`}
            >
              Daftar Akun
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#636366]">Nama Lengkap</label>
                <div className="flex items-center gap-2.5 rounded-2xl border border-black/[0.08] bg-[#f2f2f7] px-3.5 py-3 transition focus-within:border-[#007AFF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#007AFF]/10">
                  <User className="h-4 w-4 shrink-0 text-[#8e8e93]" />
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    maxLength={100}
                    className="min-w-0 flex-1 bg-transparent text-sm text-[#1c1c1e] placeholder:text-[#8e8e93] outline-none"
                    placeholder="Nama lengkap Anda"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#636366]">Email</label>
              <div className="flex items-center gap-2.5 rounded-2xl border border-black/[0.08] bg-[#f2f2f7] px-3.5 py-3 transition focus-within:border-[#007AFF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#007AFF]/10">
                <Mail className="h-4 w-4 shrink-0 text-[#8e8e93]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="min-w-0 flex-1 bg-transparent text-sm text-[#1c1c1e] placeholder:text-[#8e8e93] outline-none"
                  placeholder="nama@email.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#636366]">Password</label>
              <div className="flex items-center gap-2.5 rounded-2xl border border-black/[0.08] bg-[#f2f2f7] px-3.5 py-3 transition focus-within:border-[#007AFF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#007AFF]/10">
                <Lock className="h-4 w-4 shrink-0 text-[#8e8e93]" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={isRegister ? 8 : undefined}
                  className="min-w-0 flex-1 bg-transparent text-sm text-[#1c1c1e] placeholder:text-[#8e8e93] outline-none"
                  placeholder={isRegister ? "Minimal 8 karakter" : "Masukkan password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                  className="shrink-0 rounded-full p-1 text-[#8e8e93] transition hover:text-[#1c1c1e]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-2xl border border-[#FF3B30]/25 bg-[#FF3B30]/10 px-3.5 py-2.5 text-xs font-semibold text-[#FF3B30]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#007AFF] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              <span>{busy ? (isRegister ? "Mendaftarkan..." : "Memproses...") : isRegister ? "Buat Akun Sekarang" : "Masuk ke Aplikasi"}</span>
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-black/[0.06] pt-4 text-[11px] text-[#8e8e93]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#34C759]" />
            <span>Terenkripsi &amp; tersinkronisasi ke database cloud</span>
          </div>
        </div>
      </div>
    </div>
  );
}
