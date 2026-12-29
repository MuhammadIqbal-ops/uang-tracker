"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import {
  ArrowRight,
  ArrowUpRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  PiggyBank,
  ShieldCheck,
  TrendingUp,
  User,
  Wifi,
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
      <div className="animate-fade-up grid grid-cols-1 items-center gap-7 md:grid-cols-12 md:gap-12">
        {/* Left: Authentic Apple Wallet Showcase */}
        <div className="text-center md:col-span-6 md:text-left">
          <div className="flex flex-col items-center gap-3.5 md:flex-row md:items-center">
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-[18px] bg-gradient-to-br from-[#0a84ff] to-[#0051d5] shadow-lg shadow-[#007AFF]/25 ring-1 ring-white/25">
              <Image src="/logo.svg" alt="Logo Uang Tracker" width={32} height={32} unoptimized className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#007AFF]">Uang Tracker</p>
              <h1 className="text-2xl font-bold tracking-tight text-[#1c1c1e] sm:text-3xl">
                {isRegister ? "Buat Akun Baru" : "Masuk ke Dompetmu"}
              </h1>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#8e8e93]">
            {isRegister
              ? "Catat pemasukan, atur jatah harian, dan pantau saldo seluruh rekening bank & e-wallet dalam satu tempat."
              : "Pantau arus kas bulanan, kartu rekening GPN/Visa/Prioritas, dan progres target tabunganmu."}
          </p>

          {/* Mobile: Strip Logo Bank Indonesia Asli */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 md:hidden">
            {["BCA", "Mandiri", "BRI", "BNI", "SeaBank", "GoPay", "OVO", "DANA"].map((p) => (
              <span
                key={p}
                className="surface inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#1c1c1e]"
              >
                <BankLogo provider={p} className="h-4 w-4 rounded-[4px]" />
                <span>{p}</span>
              </span>
            ))}
          </div>

          {/* Desktop: Layered Apple Wallet Bank Card Stack + Live Widgets */}
          <div className="mt-8 hidden md:block">
            <div className="relative mx-auto max-w-[26rem] pb-8 pt-4">
              {/* Kartu belakang (Mandiri Prioritas) */}
              <div className="relative ml-8 -rotate-3 rounded-[22px] bg-gradient-to-br from-[#111827] via-[#1f2937] to-[#b45309] p-4 text-white shadow-xl ring-1 ring-white/15">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BankLogo provider="Mandiri" className="h-6 w-6 rounded-lg ring-1 ring-white/30" />
                    <span className="text-[11px] font-bold tracking-wide text-white/95">Mandiri Prioritas</span>
                  </div>
                  <span className="text-xs font-black italic tracking-tighter text-white/90">VISA</span>
                </div>
                <div className="mt-4 h-4" />
              </div>

              {/* Kartu depan (Paspor BCA GPN) */}
              <div className="relative -mt-10 mr-6 rounded-[24px] bg-gradient-to-br from-[#0060AF] via-[#004481] to-[#00224A] p-5 text-white shadow-2xl ring-1 ring-white/25">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <BankLogo provider="BCA" className="h-8 w-8 rounded-xl ring-1 ring-white/30" />
                    <div>
                      <p className="text-xs font-bold tracking-wide">Paspor GPN</p>
                      <p className="text-[10px] text-blue-100/80">Bank BCA</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded border border-white/35 bg-white/95 px-1.5 py-0.5 text-[9px] font-black tracking-wider text-[#003D79]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                    GPN
                  </span>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-100/75">Saldo Aktif</p>
                    <p className="mt-0.5 text-2xl font-bold tracking-tight tabular-nums">Rp 8.450.000</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Wifi className="h-4 w-4 rotate-90 text-white/75" />
                    <span
                      aria-hidden="true"
                      className="relative inline-flex h-6 w-8 items-center justify-center overflow-hidden rounded-[5px] border border-amber-200/60 bg-gradient-to-br from-amber-100 via-amber-300/90 to-yellow-500/80"
                    >
                      <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-amber-900/25" />
                      <span className="absolute inset-y-0 left-1/3 w-px bg-amber-900/25" />
                      <span className="absolute inset-y-0 right-1/3 w-px bg-amber-900/25" />
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-xs">
                  <span className="font-medium text-white/90">Rekening Utama</span>
                  <span className="font-mono tracking-wider text-white/80">•••• •••• 0053</span>
                </div>
              </div>

              {/* Floating Widget: Target Menabung */}
              <div className="surface absolute -bottom-1 right-0 flex w-56 items-center gap-2.5 rounded-2xl p-3 shadow-xl">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#34C759]/15 text-[#248A3D]">
                  <PiggyBank className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#1c1c1e]">
                    <span className="truncate">Dana Darurat</span>
                    <span className="text-[#248A3D]">78%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#f2f2f7]">
                    <div className="h-full w-[78%] rounded-full bg-[#34C759]" />
                  </div>
                </div>
              </div>

              {/* Floating Widget: Jatah Harian */}
              <div className="surface absolute -right-2 top-0 flex items-center gap-2 rounded-full px-3 py-1.5 shadow-lg">
                <TrendingUp className="h-3.5 w-3.5 text-[#007AFF]" />
                <span className="text-[11px] font-bold text-[#1c1c1e] tabular-nums">Jatah Aman Rp 113rb/hr</span>
                <ArrowUpRight className="h-3 w-3 text-[#34C759]" />
              </div>
            </div>

            {/* Supported Banks Row */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-[#8e8e93]">Terhubung dengan:</span>
              {["BCA", "Mandiri", "BRI", "BNI", "BSI", "SeaBank", "Jago", "GoPay", "OVO", "DANA"].map((p) => (
                <BankLogo key={p} provider={p} className="h-6 w-6 rounded-lg shadow-sm ring-1 ring-black/[0.06]" />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Auth Form Card */}
        <div className="md:col-span-6">
          <div className="surface rounded-[28px] p-5 sm:p-7">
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
