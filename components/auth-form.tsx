"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { ArrowRight, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { BankLogo } from "@/components/bank-logo";

type Mode = "login" | "register";

/** Halaman Login & Daftar Full-Screen Split bergaya Apple UI (clean, lega, & modern). */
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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
        {/* Kiri: Showcase Ilustrasi Penuh Layar ala Modern Fintech */}
        <div className="animate-slide-left fintech-hero relative hidden flex-col justify-between overflow-hidden p-12 text-white xl:p-16 lg:flex">
          {/* Ambient soft light */}
          <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-400/15 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-sky-400/20 blur-[100px]" />

          {/* Top Brand */}
          <div className="relative flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-white/15 backdrop-blur-md ring-1 ring-white/25">
              <Image src="/logo.svg" alt="Uang Tracker" width={22} height={22} unoptimized className="h-5 w-5" />
            </div>
            <span className="text-[17px] font-semibold tracking-tight">Uang Tracker</span>
          </div>

          {/* Center: Modern Tools for Modern Finance + Sleek Dark Card */}
          <div className="relative my-auto flex flex-col items-center text-center">
            <h2 className="max-w-md text-4xl font-bold leading-[1.1] tracking-tight xl:text-5xl">
              Modern Tools for Modern Finance
            </h2>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-blue-100/80">
              Pantau seluruh rekening bank, e-wallet, dan target menabungmu dengan desain yang bersih.
            </p>

            {/* Sleek Black Metallic Card Visual */}
            <div className="animate-float relative mt-10 w-full max-w-[20rem] overflow-hidden rounded-[22px] border border-white/15 bg-gradient-to-br from-[#1f2229] via-[#111318] to-[#08090c] p-6 text-left shadow-[0_28px_60px_-14px_rgba(0,0,0,0.65)]">
              <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl" />
              <div className="flex items-center justify-between">
                <div className="h-7 w-10 rounded-md border border-white/20 bg-gradient-to-br from-slate-200 via-slate-400 to-slate-500 shadow-inner" />
                <span className="text-xs font-bold tracking-widest text-white/60">UANG TRACKER</span>
              </div>
              <div className="mt-10 flex items-end justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-white/45">Smart Wallet</p>
                  <p className="mt-1 font-mono text-sm tracking-widest text-white/85">•••• 8824</p>
                </div>
                <span className="text-sm font-black italic tracking-tighter text-white/80">VISA</span>
              </div>
            </div>

            {/* Pagination dots + Learn More pill & circular arrow */}
            <div className="mt-8 flex items-center gap-1.5">
              <span className="h-1.5 w-4 rounded-full bg-white" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/35" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/35" />
            </div>
            <div className="mt-5 flex items-center gap-2.5">
              <span className="rounded-full bg-white px-7 py-2.5 text-xs font-semibold text-[#062870] shadow-lg">
                Learn More
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#062870] shadow-lg">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </div>

          {/* Bottom Bank Strip */}
          <div className="relative flex items-center justify-between border-t border-white/15 pt-5">
            <span className="text-xs font-medium text-blue-100/80">Bank &amp; E-Wallet Indonesia</span>
            <div className="flex -space-x-1.5">
              {["BCA", "Mandiri", "BRI", "BNI", "SeaBank", "GoPay", "OVO", "DANA"].map((p) => (
                <BankLogo
                  key={p}
                  provider={p}
                  className="h-6 w-6 rounded-full ring-2 ring-[#004BB8] transition hover:-translate-y-0.5 hover:scale-110"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Kanan: Pure Apple Sign-In Panel */}
        <div className="animate-slide-right flex flex-col justify-center bg-white px-6 py-10 sm:px-12 lg:px-16 xl:px-24">
          <div className="mx-auto w-full max-w-[22.5rem]">
            {/* Mobile Hero Illustration */}
            <div className="fintech-hero mb-7 overflow-hidden rounded-[26px] p-5 text-white lg:hidden">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-white/15 ring-1 ring-white/25">
                    <Image src="/logo.svg" alt="Uang Tracker" width={18} height={18} unoptimized className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-semibold tracking-tight">Uang Tracker</span>
                </div>
                <span className="glass-pill-badge rounded-full px-2.5 py-0.5 text-[10px] font-semibold">
                  Personal Finance
                </span>
              </div>
              <h2 className="mt-4 text-xl font-bold leading-snug tracking-tight">
                Modern Tools for Modern Finance
              </h2>
              <p className="mt-1 text-xs text-blue-100/80">
                Pantau rekening, pengeluaran, dan target tabungan dalam satu tempat.
              </p>
            </div>

            {/* Desktop App Icon + Heading */}
            <div className="mb-7 text-center lg:text-left">
              <div className="mx-auto mb-4 hidden h-12 w-12 items-center justify-center rounded-[14px] bg-[#062870] shadow-lg shadow-[#062870]/25 lg:mx-0 lg:flex">
                <Image src="/logo.svg" alt="Uang Tracker" width={26} height={26} unoptimized className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-[#1c1c1e] sm:text-[1.75rem]">
                {isRegister ? "Buat Akun" : "Masuk"}
              </h1>
              <p className="mt-1.5 text-sm text-[#8e8e93]">
                {isRegister
                  ? "Daftar untuk mulai mencatat keuangan dan tabungan."
                  : "Masuk ke akun Uang Tracker Anda."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* iOS Grouped Inputs */}
              <div className="overflow-hidden rounded-[16px] border border-black/[0.1] bg-[#f2f2f7]/60 divide-y divide-black/[0.08] focus-within:border-[#007AFF] focus-within:ring-4 focus-within:ring-[#007AFF]/12">
                {isRegister && (
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    maxLength={100}
                    className="w-full bg-transparent px-4 py-3.5 text-[15px] text-[#1c1c1e] placeholder:text-[#8e8e93] outline-none focus:bg-white"
                    placeholder="Nama Lengkap"
                  />
                )}
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-transparent px-4 py-3.5 text-[15px] text-[#1c1c1e] placeholder:text-[#8e8e93] outline-none focus:bg-white"
                  placeholder="Email"
                  autoComplete="email"
                />
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={isRegister ? 8 : undefined}
                    className="w-full bg-transparent px-4 py-3.5 pr-11 text-[15px] text-[#1c1c1e] placeholder:text-[#8e8e93] outline-none focus:bg-white"
                    placeholder={isRegister ? "Password (min. 8 karakter)" : "Password"}
                    autoComplete={isRegister ? "new-password" : "current-password"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                    className="absolute right-3 rounded-full p-1 text-[#8e8e93] transition hover:text-[#1c1c1e]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-[14px] border border-[#FF3B30]/20 bg-[#FF3B30]/10 px-3.5 py-2.5 text-xs font-semibold text-[#FF3B30]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-[14px] bg-[#007AFF] py-3.5 text-[15px] font-semibold text-white shadow-lg shadow-[#007AFF]/25 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                <span>{busy ? (isRegister ? "Mendaftarkan..." : "Memproses...") : isRegister ? "Buat Akun" : "Masuk"}</span>
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#8e8e93]">
              {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
              <Link href={isRegister ? "/login" : "/register"} className="font-semibold text-[#007AFF] hover:underline">
                {isRegister ? "Masuk" : "Daftar sekarang"}
              </Link>
            </p>

            <div className="mt-8 flex items-center justify-center gap-1.5 text-[11px] text-[#8e8e93]">
              <Lock className="h-3 w-3 text-[#34C759]" />
              <span>Terenkripsi &amp; tersinkronisasi aman</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
