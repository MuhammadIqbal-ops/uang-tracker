"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { ArrowRight, Check, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { BankLogo } from "@/components/bank-logo";

type Mode = "login" | "register";

/** Halaman Login & Daftar Full-Screen Split Layout ala Stripe / Linear / Modern Fintech. */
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

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#007AFF] focus:ring-4 focus:ring-[#007AFF]/10";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
        {/* Kiri: Editorial Dark-Cobalt Canvas (Full Height) */}
        <div className="animate-slide-left relative hidden flex-col justify-between overflow-hidden bg-[#050B18] p-12 text-white xl:p-16 lg:flex">
          {/* Mesh gradient glow */}
          <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#007AFF]/35 blur-[110px]" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#06B6D4]/25 blur-[110px]" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: "linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />

          {/* Top Brand */}
          <div className="relative flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md ring-1 ring-white/20">
              <Image src="/logo.svg" alt="Uang Tracker" width={22} height={22} unoptimized className="h-5 w-5" />
            </div>
            <span className="text-base font-semibold tracking-tight text-white">Uang Tracker</span>
          </div>

          {/* Center Editorial Copy + Modern Vector Illustration */}
          <div className="relative my-auto max-w-lg py-4">
            <img
              src="/login-illustration.svg"
              alt="Ilustrasi Pengelolaan Keuangan"
              className="animate-float mx-auto mb-5 w-full max-w-[23rem] drop-shadow-2xl"
            />

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-400">
              Personal Finance &amp; Savings
            </p>
            <h2 className="mt-2.5 text-3xl font-bold leading-[1.15] tracking-tight text-white xl:text-4xl">
              Kendalikan arus kas, wujudkan target tabunganmu.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Satu tempat untuk mencatat transaksi harian, memantau kartu rekening bank &amp; e-wallet, serta menjaga pengeluaran tetap aman.
            </p>

            <ul className="mt-5 space-y-2.5 text-xs text-slate-200 xl:text-sm">
              {[
                "Multi-rekening BCA, Mandiri, BRI, BNI, SeaBank & E-Wallet",
                "Jatah aman harian otomatis sesuai siklus gajian",
                "Target menabung, auto-roundup kembalian, & tantangan 30 hari",
              ].map((text) => (
                <li key={text} className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/30">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom Supported Banks */}
          <div className="relative flex items-center justify-between border-t border-white/10 pt-6">
            <span className="text-xs text-slate-400">Terhubung dengan ekosistem finansial Indonesia</span>
            <div className="flex -space-x-1.5">
              {["BCA", "Mandiri", "BRI", "BNI", "SeaBank", "GoPay", "OVO", "DANA"].map((p) => (
                <BankLogo key={p} provider={p} className="h-6 w-6 rounded-full ring-2 ring-[#050B18] transition hover:-translate-y-0.5 hover:scale-110" />
              ))}
            </div>
          </div>
        </div>

        {/* Kanan: Pure Clean Form */}
        <div className="animate-slide-right flex flex-col justify-center bg-white px-6 py-8 sm:px-12 lg:px-16 xl:px-24">
          <div className="mx-auto w-full max-w-[23rem]">
            {/* Mobile Hero Showcase dengan Ilustrasi */}
            <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#050B18] via-[#0B224D] to-[#004BB8] p-4 text-white shadow-lg lg:hidden">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                    <Image src="/logo.svg" alt="Uang Tracker" width={18} height={18} unoptimized className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-bold tracking-tight">Uang Tracker</span>
                </div>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-sky-300 ring-1 ring-white/15">
                  Smart Finance
                </span>
              </div>
              <img
                src="/login-illustration.svg"
                alt="Ilustrasi Pengelolaan Keuangan"
                className="animate-float mx-auto mt-2 h-36 w-auto object-contain"
              />
            </div>

            <div className="mb-7">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {isRegister ? "Buat akun" : "Masuk"}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">
                {isRegister
                  ? "Mulai kelola keuangan pribadimu hari ini."
                  : "Masukkan email dan password untuk melanjutkan."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">Nama Lengkap</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    maxLength={100}
                    className={inputClass}
                    placeholder="Nama lengkap Anda"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className={inputClass}
                  placeholder="nama@email.com"
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={isRegister ? 8 : undefined}
                    className={`${inputClass} pr-11`}
                    placeholder={isRegister ? "Minimal 8 karakter" : "••••••••"}
                    autoComplete={isRegister ? "new-password" : "current-password"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.99] disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                <span>{busy ? (isRegister ? "Mendaftarkan..." : "Memproses...") : isRegister ? "Daftar Sekarang" : "Masuk"}</span>
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
              <Link href={isRegister ? "/login" : "/register"} className="font-semibold text-[#007AFF] hover:underline">
                {isRegister ? "Masuk" : "Daftar gratis"}
              </Link>
            </p>

            <div className="mt-8 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              <span>Terenkripsi &amp; tersinkronisasi aman</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
