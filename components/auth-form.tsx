"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { ArrowRight, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { BankLogo } from "@/components/bank-logo";

type Mode = "login" | "register";

/** Halaman Login & Daftar Full-Screen Split Layout (Kiri: Ilustrasi penuh, Kanan: Form bersih). */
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
    "w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#007AFF] focus:bg-white focus:ring-4 focus:ring-[#007AFF]/10";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
        {/* Kiri: Panel Ilustrasi Penuh Layar */}
        <div className="animate-slide-left relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#EEF4FF] via-[#F5F8FF] to-[#E0ECFF] p-10 xl:p-14 lg:flex">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#007AFF] shadow-md shadow-[#007AFF]/25 transition hover:scale-105">
              <Image src="/logo.svg" alt="Uang Tracker" width={24} height={24} unoptimized className="h-6 w-6" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">Uang Tracker</span>
          </div>

          {/* Ilustrasi Utama */}
          <div className="my-auto flex flex-col items-center py-6">
            <img
              src="/login-illustration.svg"
              alt="Ilustrasi Pengelolaan Keuangan"
              className="animate-float max-h-[400px] w-full max-w-md object-contain drop-shadow-sm"
            />
            <div className="animate-fade-up mt-6 max-w-md text-center">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Catat Keuangan &amp; Tabungan Lebih Rapi
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Pantau saldo seluruh rekening bank, e-wallet, anggaran bulanan, dan target menabungmu secara real-time.
              </p>
            </div>
          </div>

          {/* Footer Bank Indonesia */}
          <div className="flex items-center justify-between border-t border-slate-200/80 pt-5">
            <span className="text-xs font-medium text-slate-500">Mendukung Bank &amp; E-Wallet Indonesia</span>
            <div className="flex -space-x-1.5">
              {["BCA", "Mandiri", "BRI", "BNI", "SeaBank", "GoPay", "OVO", "DANA"].map((p) => (
                <BankLogo key={p} provider={p} className="h-6 w-6 rounded-full ring-2 ring-[#EEF4FF] transition hover:-translate-y-0.5 hover:scale-110" />
              ))}
            </div>
          </div>
        </div>

        {/* Kanan: Form Login / Daftar Bersih */}
        <div className="animate-slide-right flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16 xl:px-24">
          <div className="mx-auto w-full max-w-sm">
            {/* Brand Mobile */}
            <div className="mb-8 flex items-center gap-2.5 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#007AFF] shadow-md shadow-[#007AFF]/25">
                <Image src="/logo.svg" alt="Uang Tracker" width={24} height={24} unoptimized className="h-6 w-6" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900">Uang Tracker</span>
            </div>

            <div className="mb-7">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {isRegister ? "Buat akun baru" : "Selamat datang"}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">
                {isRegister
                  ? "Isi data di bawah untuk mulai mencatat keuanganmu."
                  : "Silakan masuk untuk melanjutkan ke dashboard."}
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#007AFF] py-3 text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/20 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                <span>{busy ? (isRegister ? "Mendaftarkan..." : "Memproses...") : isRegister ? "Daftar" : "Masuk"}</span>
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
              <Link href={isRegister ? "/login" : "/register"} className="font-semibold text-[#007AFF] hover:underline">
                {isRegister ? "Masuk" : "Daftar sekarang"}
              </Link>
            </p>

            <div className="mt-8 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              <span>Data terenkripsi &amp; tersinkronisasi aman</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
