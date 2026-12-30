"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { ArrowRight, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { BankLogo } from "@/components/bank-logo";

type Mode = "login" | "register";

/** Halaman Login & Daftar Full-Screen bertema Royal Blue Fintech. */
export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMobileForm, setShowMobileForm] = useState(mode === "register");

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
    <div className="fintech-hero fixed inset-0 z-50 overflow-y-auto lg:bg-white lg:bg-none">
      <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-2">
        {/* Desktop Left: Clean Full-Height Royal Blue Showcase */}
        <div className="animate-slide-left fintech-hero relative hidden flex-col justify-between overflow-hidden p-12 text-white xl:p-16 lg:flex">
          <div className="animate-orb pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-sky-400/20 blur-[100px]" />
          <div className="animate-orb pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-blue-400/25 blur-[100px]" style={{ animationDelay: "3s" }} />

          {/* Top Brand */}
          <div className="relative flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-white/15 backdrop-blur-md ring-1 ring-white/25">
              <Image src="/logo.svg" alt="Uang Tracker" width={22} height={22} unoptimized className="h-5 w-5" />
            </div>
            <span className="text-[17px] font-semibold tracking-tight">Uang Tracker</span>
          </div>

          {/* Center: Clean 3-line Headline + Illustration */}
          <div className="relative my-auto flex flex-col items-center text-center">
            <h2 className="animate-fade-up max-w-sm text-4xl font-bold leading-[1.12] tracking-tight xl:text-[2.75rem]">
              Modern Tools
              <br />
              for Modern
              <br />
              Finance
            </h2>
            <img
              src="/login-illustration.svg"
              alt="Modern Tools for Modern Finance"
              className="animate-float mt-6 w-full max-w-[19rem]"
            />
          </div>

          {/* Bottom Bank Strip */}
          <div className="relative flex items-center justify-between border-t border-white/15 pt-5">
            <span className="text-xs font-medium text-blue-100/80">Bank &amp; E-Wallet Indonesia</span>
            <div className="flex -space-x-1.5">
              {["BCA", "Mandiri", "BRI", "BNI", "SeaBank", "GoPay", "OVO", "DANA"].map((p) => (
                <BankLogo
                  key={p}
                  provider={p}
                  className="h-6 w-6 rounded-full ring-2 ring-[#071A47] transition hover:-translate-y-0.5 hover:scale-110"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Full-Screen Onboarding (Screen 2 exact layout) */}
        {!showMobileForm && (
          <div className="relative flex min-h-dvh flex-col items-center justify-between overflow-hidden px-6 pb-10 pt-14 text-center text-white lg:hidden">
            <div className="animate-orb pointer-events-none absolute -right-16 top-16 h-60 w-60 rounded-full bg-sky-400/20 blur-3xl" />
            <div className="animate-orb pointer-events-none absolute -left-16 bottom-24 h-60 w-60 rounded-full bg-blue-400/20 blur-3xl" style={{ animationDelay: "2.5s" }} />

            <h2 className="animate-fade-up relative text-[2rem] font-bold leading-[1.12] tracking-tight">
              Modern Tools
              <br />
              for Modern
              <br />
              Finance
            </h2>

            <img
              src="/login-illustration.svg"
              alt="Modern Tools for Modern Finance"
              className="animate-float relative my-auto w-full max-w-[19.5rem]"
            />

            <div className="animate-fade-up relative flex w-full max-w-[20rem] flex-col items-center gap-5" style={{ animationDelay: "0.12s" }}>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-4 rounded-full bg-white" />
                <span className="h-1.5 w-1.5 rounded-full bg-white/35" />
                <span className="h-1.5 w-1.5 rounded-full bg-white/35" />
              </div>

              <div className="flex w-full items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowMobileForm(true)}
                  className="flex-1 rounded-full bg-white py-4 text-sm font-semibold text-[#071A47] shadow-xl transition hover:bg-blue-50 active:scale-[0.98]"
                >
                  Masuk Sekarang
                </button>
                <button
                  type="button"
                  aria-label="Lanjut ke halaman masuk"
                  onClick={() => setShowMobileForm(true)}
                  className="group flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-white text-[#071A47] shadow-xl transition hover:bg-blue-50 active:scale-95"
                >
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Top Royal Blue Hero (when form is open) */}
        {showMobileForm && (
          <div className="animate-fade-up relative flex flex-col items-center px-6 pb-6 pt-6 text-center text-white lg:hidden">
            <div className="flex w-full items-center justify-between">
              <button
                type="button"
                onClick={() => setShowMobileForm(false)}
                className="glass-pill-badge rounded-full px-3 py-1 text-[11px] font-semibold transition active:scale-95"
              >
                ← Kembali
              </button>
              <span className="glass-pill-badge rounded-full px-2.5 py-1 text-[10px] font-semibold">
                Uang Tracker
              </span>
            </div>

            <h2 className="mt-5 text-2xl font-bold leading-tight tracking-tight">
              Modern Tools for Modern Finance
            </h2>
          </div>
        )}

        {/* Form Panel: White Rounded-Top Sheet on Mobile, Clean Right Panel on Desktop */}
        <div
          className={`animate-sheet-up lg:animate-slide-right flex-1 flex-col justify-center rounded-t-[32px] bg-white px-6 pb-10 pt-8 shadow-[0_-16px_40px_rgba(7,26,71,0.3)] sm:px-12 lg:flex lg:rounded-none lg:px-16 lg:py-10 lg:shadow-none xl:px-24 ${
            showMobileForm ? "flex" : "hidden"
          }`}
        >
          <div className="mx-auto w-full max-w-[22.5rem]">
            {/* Heading */}
            <div className="mb-6 text-center lg:text-left">
              <div className="mx-auto mb-4 hidden h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#071A47] to-[#1D4ED8] shadow-lg shadow-[#1D4ED8]/25 lg:mx-0 lg:flex">
                <Image src="/logo.svg" alt="Uang Tracker" width={26} height={26} unoptimized className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-[#111318] sm:text-[1.75rem]">
                {isRegister ? "Buat Akun" : "Masuk"}
              </h1>
              <p className="mt-1 text-sm text-[#8e8e93]">
                {isRegister
                  ? "Daftar untuk mulai mencatat keuangan dan tabungan."
                  : "Masuk ke akun Uang Tracker Anda."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Grouped Inputs */}
              <div className="divide-y divide-black/[0.07] overflow-hidden rounded-[20px] border border-black/[0.08] bg-[#f4f6fa] focus-within:border-[#1D4ED8] focus-within:ring-4 focus-within:ring-[#1D4ED8]/10">
                {isRegister && (
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    maxLength={100}
                    className="w-full bg-transparent px-4 py-3.5 text-[15px] text-[#111318] outline-none placeholder:text-[#8e8e93] focus:bg-white"
                    placeholder="Nama Lengkap"
                  />
                )}
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-transparent px-4 py-3.5 text-[15px] text-[#111318] outline-none placeholder:text-[#8e8e93] focus:bg-white"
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
                    className="w-full bg-transparent px-4 py-3.5 pr-11 text-[15px] text-[#111318] outline-none placeholder:text-[#8e8e93] focus:bg-white"
                    placeholder={isRegister ? "Password (min. 8 karakter)" : "Password"}
                    autoComplete={isRegister ? "new-password" : "current-password"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                    className="absolute right-3 rounded-full p-1 text-[#8e8e93] transition hover:text-[#111318]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-[16px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#071A47] to-[#1D4ED8] py-3.5 text-[15px] font-semibold text-white shadow-lg shadow-[#1D4ED8]/25 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                <span>{busy ? (isRegister ? "Mendaftarkan..." : "Memproses...") : isRegister ? "Buat Akun" : "Masuk"}</span>
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#8e8e93]">
              {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
              <Link href={isRegister ? "/login" : "/register"} className="font-semibold text-[#1D4ED8] hover:underline">
                {isRegister ? "Masuk" : "Daftar sekarang"}
              </Link>
            </p>

            <div className="mt-7 flex items-center justify-center gap-1.5 text-[11px] text-[#8e8e93]">
              <Lock className="h-3 w-3 text-emerald-500" />
              <span>Terenkripsi &amp; tersinkronisasi aman</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
