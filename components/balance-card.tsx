import { ArrowDownRight, ArrowUpRight, Bell, Eye, EyeOff, Globe } from "lucide-react";
import { formatCurrency, formatMonth, getWalletProvider, type CurrencyCode, type Wallet } from "@/lib/store";

interface Props {
  balance: number;
  income: number;
  expense: number;
  month: string;
  privateMode: boolean;
  currency: CurrencyCode;
  onTogglePrivate: () => void;
  onCycleCurrency: () => void;
  wallets?: Wallet[];
  userInitials?: string;
  profileAvatar?: string | null;
  onOpenProfile?: () => void;
  onOpenWallets?: () => void;
  hasReminders?: boolean;
}

function splitBalanceDisplay(formatted: string): { main: string; minor: string } {
  const dotIdx = formatted.lastIndexOf(".");
  const commaIdx = formatted.lastIndexOf(",");
  // If there's a decimal part of 1-2 digits (e.g. $12,680.42 or Rp 12.680,42)
  const sepIdx = Math.max(dotIdx, commaIdx);
  if (sepIdx > 0 && formatted.length - sepIdx <= 3) {
    return {
      main: formatted.slice(0, sepIdx),
      minor: formatted.slice(sepIdx),
    };
  }
  return { main: formatted, minor: "" };
}

function maskLast4(acc?: string): string {
  const clean = (acc ?? "").replace(/\s+/g, "").trim();
  if (!clean) return "•••• 9286";
  return `•••• ${clean.slice(-4)}`;
}

export function BalanceCard({
  balance,
  income,
  expense,
  month,
  privateMode,
  currency,
  onTogglePrivate,
  onCycleCurrency,
  wallets = [],
  userInitials = "UT",
  profileAvatar,
  onOpenProfile,
  onOpenWallets,
  hasReminders = false,
}: Props) {
  const net = income - expense;
  const positive = net >= 0;
  const pct = income > 0 ? Math.min(999, Math.abs((net / income) * 100)) : 0;
  const mask = (v: number) => (privateMode ? "•••••••" : formatCurrency(v, currency));
  const formattedBalance = formatCurrency(balance, currency);
  const { main: balMain, minor: balMinor } = splitBalanceDisplay(formattedBalance);

  const primaryWallet = wallets[0] ?? null;
  const primaryMeta = primaryWallet ? getWalletProvider(primaryWallet.provider) : null;
  const networkLabel =
    primaryMeta?.network === "mastercard"
      ? "MASTERCARD"
      : primaryMeta?.network === "gpn"
        ? "GPN"
        : primaryMeta?.network === "qris"
          ? "QRIS"
          : "VISA";

  return (
    <section>
      <div className="fintech-hero relative overflow-hidden rounded-[32px] px-5 pt-5 text-white sm:px-6 sm:pt-6">
        {/* Ambient radial glow */}
        <div className="animate-orb pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="animate-orb pointer-events-none absolute -left-12 bottom-6 h-40 w-40 rounded-full bg-blue-400/25 blur-3xl" style={{ animationDelay: "2.5s" }} />

        {/* Top bar: Avatar + Currency + Eye + Bell */}
        <div className="relative flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {onOpenProfile && (
              <button
                type="button"
                onClick={onOpenProfile}
                aria-label="Profil pengguna"
                className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-white/15 text-xs font-bold text-white shadow-sm transition hover:scale-105 active:scale-95"
              >
                {profileAvatar ? (
                  <img src={profileAvatar} alt="Profil" className="h-full w-full object-cover" />
                ) : (
                  userInitials
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onCycleCurrency}
              title="Ganti mata uang tampilan"
              className="glass-circle-btn inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition active:scale-95"
            >
              <Globe className="h-3 w-3" />
              {currency}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="glass-pill-badge rounded-full px-2.5 py-1 text-[11px] font-medium text-blue-100/90">
              {formatMonth(month)}
            </span>
            <button
              type="button"
              onClick={onTogglePrivate}
              aria-label={privateMode ? "Tampilkan saldo" : "Sembunyikan saldo"}
              className="glass-circle-btn flex h-8 w-8 items-center justify-center rounded-full transition active:scale-95"
            >
              {privateMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
            {onOpenWallets && (
              <button
                type="button"
                onClick={onOpenWallets}
                aria-label="Dompet dan pengingat"
                className="glass-circle-btn relative flex h-8 w-8 items-center justify-center rounded-full transition active:scale-95"
              >
                <Bell className="h-3.5 w-3.5" />
                {hasReminders && (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400 ring-1 ring-[#071A47]" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Centered Balance Display */}
        <div className="animate-fade-up relative mt-5 text-center">
          <p className="text-xs font-medium tracking-wide text-blue-100/80">Total saldo</p>
          <p className="mt-1.5 break-words text-[clamp(1.75rem,8vw,2.625rem)] font-bold leading-none tracking-tight tabular-nums">
            {privateMode ? (
              <span>•••••••</span>
            ) : (
              <>
                <span>{balMain}</span>
                {balMinor && (
                  <span className="text-[clamp(1.05rem,4.5vw,1.5rem)] font-semibold text-white/55">{balMinor}</span>
                )}
              </>
            )}
          </p>

          <div className="mt-3 flex justify-center">
            <div className="glass-pill-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition hover:bg-white/20">
              {positive ? (
                <ArrowUpRight className="h-3.5 w-3.5 text-sky-300" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5 text-rose-300" />
              )}
              <span className="tabular-nums">
                {income > 0
                  ? `${pct.toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`
                  : `${positive ? "+" : "−"}${privateMode ? "••••" : formatCurrency(Math.abs(net), currency)}`}
              </span>
              <span className="text-blue-100/75">bulan ini</span>
            </div>
          </div>
        </div>

        {/* Stacked Translucent Glass Cards peeking from bottom */}
        <div className="animate-card-rise group relative mt-6" style={{ animationDelay: "0.08s" }}>
          <div className="mx-7 h-2.5 rounded-t-2xl border-t border-white/15 bg-white/[0.08] transition-transform duration-300 group-hover:-translate-y-1" />
          <div className="mx-3.5 h-2.5 rounded-t-2xl border-t border-white/20 bg-white/[0.12] transition-transform duration-300 group-hover:-translate-y-0.5" />
          <button
            type="button"
            onClick={onOpenWallets}
            className="glass-card-stack card-sheen relative block w-full overflow-hidden rounded-t-[20px] px-4 pb-4 pt-3.5 text-left transition duration-300 hover:brightness-110 active:scale-[0.99]"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="font-mono text-xs font-semibold tracking-wider text-white/95">
                  {maskLast4(primaryWallet?.accountNumber)}
                </span>
                <span className="truncate text-[11px] font-medium text-blue-100/75">
                  {primaryWallet ? primaryWallet.name : networkLabel}
                </span>
              </div>
              {/* Minimalist metallic card chip */}
              <span
                aria-hidden="true"
                className="relative inline-flex h-5 w-7 shrink-0 items-center justify-center overflow-hidden rounded-[5px] border border-white/30 bg-white/20 backdrop-blur-sm"
              >
                <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/30" />
                <span className="absolute inset-y-0 left-1/3 w-px bg-white/30" />
                <span className="absolute inset-y-0 right-1/3 w-px bg-white/30" />
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/15 pt-2.5">
              <div className="min-w-0">
                <p className="text-[10px] font-medium text-blue-100/70">Pemasukan</p>
                <p className="mt-0.5 truncate text-xs font-semibold tabular-nums text-white sm:text-sm">
                  {mask(income)}
                </p>
              </div>
              <div className="min-w-0 text-right">
                <p className="text-[10px] font-medium text-blue-100/70">Pengeluaran</p>
                <p className="mt-0.5 truncate text-xs font-semibold tabular-nums text-white/90 sm:text-sm">
                  {mask(expense)}
                </p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
