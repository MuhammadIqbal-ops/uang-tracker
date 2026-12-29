"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { ArrowRight, Check, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { BankLogo } from "@/components/bank-logo";

type Mode = "login" | "register";

/** Halaman Login & Daftar bergaya Apple UI (iCloud / Apple Wallet Split Layout). */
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
    "w-full rounded-[14px] border border-black/[0.08] bg-[#f2f2f7]/80 px-4 py-3 text-[15px] text-[#1c1c1e] placeholder:text-[#8e8e93] outline-none transition focus:border-[#007AFF] focus:bg-white focus:ring-4 focus:ring-[#007AFF]/15";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#f2f2f7]">
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
        {/* Kiri: Apple-style Light Titanium / Blue Showcase */}
        <div className="animate-slide-left relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#f5f5f7] via-[#edf3ff] to-[#dce8ff] p-12 text-[#1c1c1e] xl:p-16 lg:flex">
          {/* Soft ambient Apple glow */}
          <div className="pointer-events-none absolute -left-20 -top-20 h-96 w-96 rounded-full bg-[#007AFF]/15 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-24 -right-20 h-96 w-96 rounded-full bg-[#34C759]/12 blur-[100px]" />

          {/* Brand */}
          <div className="relative flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[#007AFF] shadow-md shadow-[#007AFF]/25">
              <Image src="/logo.svg" alt="Uang Tracker" width={22} height={22} unoptimized className="h-5 w-5" />
            </div>
            <span className="text-[17px] font-semibold tracking-tight text-[#1c1c1e]">Uang Tracker</span>
          </div>

          {/* Center Ilustrasi + Apple Typography */}
          <div className="relative my-auto max-w-lg py-4">
            <div className="mb-6 rounded-[28px] bg-gradient-to-br from-[#0a84ff] via-[#0066eb] to-[#003594] p-6 shadow-[0_24px_48px_-16px_rgba(0,122,255,0.38)] ring-1 ring-white/25">
              <img
                src="/login-illustration.svg"
                alt="Ilustrasi Pengelolaan Keuangan"
                className="animate-float mx-auto h-52 w-auto object-contain xl:h-56"
              />
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#007AFF]">
              Apple-Inspired Finance
            </p>
            <h2 className="mt-2 text-3xl font-bold leading-[1.15] tracking-tight text-[#1c1c1e] xl:text-[2.5rem]">
              Keuangan rapi, tabungan tercapai.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#636366]">
              Catat transaksi harian, pantau kartu rekening bank &amp; e-wallet Indonesia, dan jaga arus kas dengan desain yang bersih.
            </p>

            <ul className="mt-5 space-y-2 text-[13px] font-medium text-[#3a3a3c]">
              {[
                "Multi-rekening BCA, Mandiri, BRI, BNI, SeaBank & E-Wallet",
                "Jatah aman harian otomatis & tantangan menabung",
                "Sinkronisasi cloud cepat & proteksi kunci PIN",
              ].map((text) => (
                <li key={text} className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#34C759]/15 text-[#248A3D]">
                    <Check className="h-3 w-3" strokeWidth={2.5} />
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom Bank Strip */}
          <div className="relative flex items-center justify-between border-t border-black/[0.06] pt-5">
            <span className="text-xs font-medium text-[#8e8e93]">Mendukung Bank &amp; E-Wallet Indonesia</span>
            <div className="flex -space-x-1.5">
              {["BCA", "Mandiri", "BRI", "BNI", "SeaBank", "GoPay", "OVO", "DANA"].map((p) => (
                <BankLogo key={p} provider={p} className="h-6 w-6 rounded-full ring-2 ring-[#edf3ff] transition hover:-translate-y-0.5 hover:scale-110" />
              ))}
            </div>
          </div>
        </div>

        {/* Kanan: Pure White Apple Sign-In Card */}
        <div className="animate-slide-right flex flex-col justify-center bg-white px-6 py-8 sm:px-12 lg:px-16 xl:px-24">
          <div className="mx-auto w-full max-w-[23rem]">
            {/* Mobile Hero Showcase */}
            <div className="relative mb-6 overflow-hidden rounded-[24px] bg-gradient-to-br from-[#0a84ff] via-[#0066eb] to-[#003594] p-4 text-white shadow-[0_16px_32px_-12px_rgba(0,122,255,0.4)] lg:hidden">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-white/15 ring-1 ring-white/25">
                    <Image src="/logo.svg" alt="Uang Tracker" width={18} height={18} unoptimized className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-semibold tracking-tight">Uang Tracker</span>
                </div>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-sm">
                  Smart Finance
                </span>
              </div>
              <img
                src="/login-illustration.svg"
                alt="Ilustrasi Pengelolaan Keuangan"
                className="animate-float mx-auto mt-2 h-32 w-auto object-contain"
              />
            </div>

            <div className="mb-6 text-center lg:text-left">
              <h1 className="text-2xl font-bold tracking-tight text-[#1c1c1e] sm:text-[1.75rem]">
                {isRegister ? "Buat Akun Baru" : "Masuk ke Uang Tracker"}
              </h1>
              <p className="mt-1 text-sm text-[#8e8e93]">
                {isRegister
                  ? "Lengkapi data di bawah untuk mulai mencatat."
                  : "Gunakan email dan password yang terdaftar."}
              </p>
            </div>

            {/* Apple Segmented Control */}
            <div className="mb-5 grid grid-cols-2 gap-1 rounded-[14px] bg-[#f2f2f7] p-1 text-xs font-semibold">
              <Link
                href="/login"
                className={`rounded-[10px] py-2 text-center transition ${
                  !isRegister ? "bg-white text-[#1c1c1e] shadow-sm" : "text-[#8e8e93] hover:text-[#1c1c1e]"
                }`}
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className={`rounded-[10px] py-2 text-center transition ${
                  isRegister ? "bg-white text-[#1c1c1e] shadow-sm" : "text-[#8e8e93] hover:text-[#1c1c1e]"
                }`}
              >
                Daftar
              </Link>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {isRegister && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#636366]">Nama Lengkap</label>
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
                <label className="mb-1 block text-xs font-semibold text-[#636366]">Email</label>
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
                <label className="mb-1 block text-xs font-semibold text-[#636366]">Password</label>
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#8e8e93] transition hover:text-[#1c1c1e]"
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
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-[14px] bg-[#007AFF] py-3.5 text-[15px] font-semibold text-white shadow-lg shadow-[#007AFF]/25 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                <span>{busy ? (isRegister ? "Mendaftarkan..." : "Memproses...") : isRegister ? "Buat Akun" : "Lanjutkan"}</span>
              </button>
            </form>

            <div className="mt-7 flex items-center justify-center gap-1.5 text-[11px] text-[#8e8e93]">
              <Lock className="h-3 w-3 text-[#34C759]" />
              <span>Terenkripsi &amp; tersinkronisasi aman</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
