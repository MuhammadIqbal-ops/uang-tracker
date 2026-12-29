"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import {
  ArrowRight,
  CheckCircle2,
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
    <div className="relative mx-auto flex min-h-[86dvh] w-full max-w-md flex-col justify-center py-4 md:max-w-5xl md:py-8">
      {/* Dekorasi ambient blur ala iOS */}
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 mx-auto h-72 max-w-3xl rounded-full bg-[#007AFF]/10 blur-3xl" />

      <div className="animate-fade-up grid grid-cols-1 items-center gap-7 md:grid-cols-12 md:gap-10">
        {/* Hero / Showcase */}
        <div className="text-center md:col-span-6 md:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#007AFF]/15 bg-[#007AFF]/10 px-3 py-1 text-[11px] font-semibold text-[#007AFF]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Smart Personal Finance &amp; Savings</span>
          </div>

          <div className="mt-4 flex flex-col items-center gap-3 md:flex-row md:items-center">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[20px] bg-gradient-to-br from-[#0a84ff] to-[#0051d5] shadow-lg shadow-[#007AFF]/30 ring-1 ring-white/30">
              <Image src="/logo.svg" alt="Logo Uang Tracker" width={34} height={34} unoptimized className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#1c1c1e] sm:text-3xl">
                {isRegister ? "Mulai Kelola Keuanganmu" : "Selamat Datang Kembali"}
              </h1>
              <p className="mt-1 text-sm text-[#8e8e93]">
                {isRegister
                  ? "Catat arus kas, rekening bank, dan target menabung dalam satu aplikasi."
                  : "Pantau saldo rekening, jatah harian, dan progres tabunganmu secara real-time."}
              </p>
            </div>
          </div>

          {/* Preview kartu Apple Wallet & Bank Indonesia (Desktop) */}
          <div className="mt-7 hidden space-y-3 md:block">
            <div className="card-blue relative overflow-hidden rounded-[26px] p-6 text-white">
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
              <div className="flex items-center justify-between text-xs text-blue-100">
                <span className="font-semibold">Total Saldo Terintegrasi</span>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm">
                  Real-time Sync
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums">Rp 12.890.000</p>
              <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3.5 text-xs text-blue-100/90">
                <span>Mendukung Bank &amp; E-Wallet Indonesia</span>
                <div className="flex -space-x-1.5">
                  {["BCA", "Mandiri", "GoPay", "SeaBank"].map((p) => (
                    <BankLogo
                      key={p}
                      provider={p}
                      className="h-6 w-6 rounded-full ring-2 ring-[#0055cc]"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-left">
              {[
                { title: "Multi-Rekening", desc: "GPN, Visa, Prioritas" },
                { title: "Jatah Harian", desc: "Kontrol anti-boros" },
                { title: "Target Nabung", desc: "Auto-roundup & Challenge" },
              ].map((item) => (
                <div key={item.title} className="surface rounded-2xl p-3">
                  <p className="flex items-center gap-1 text-xs font-bold text-[#1c1c1e]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#34C759]" />
                    <span className="truncate">{item.title}</span>
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-[#8e8e93]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Auth Form Card */}
        <div className="md:col-span-6">
          <div className="surface rounded-[28px] p-5 sm:p-7">
            {/* Switcher Masuk / Daftar */}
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

            <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-black/[0.06] pt-4 text-[11px] text-[#8e8e93]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#34C759]" />
              <span>Data terenkripsi &amp; tersinkronisasi aman</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
