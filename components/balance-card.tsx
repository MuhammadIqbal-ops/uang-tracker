import { ArrowDownRight, ArrowUpRight, Eye, EyeOff, Globe } from "lucide-react";
import { formatCurrency, formatMonth, type CurrencyCode } from "@/lib/store";

interface Props {
  balance: number;
  income: number;
  expense: number;
  month: string;
  privateMode: boolean;
  currency: CurrencyCode;
  onTogglePrivate: () => void;
  onCycleCurrency: () => void;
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
}: Props) {
  const net = income - expense;
  const positive = net >= 0;
  const mask = (v: number) => (privateMode ? "•••••••" : formatCurrency(v, currency));

  return (
    <section>
      <div className="card-blue relative overflow-hidden rounded-3xl p-5 text-white sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-10 h-36 w-36 rounded-full bg-sky-300/15 blur-2xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-2 text-xs text-blue-100/90">
          <div className="flex items-center gap-2">
            <span className="font-medium">Total Saldo</span>
            <button
              type="button"
              onClick={onTogglePrivate}
              aria-label={privateMode ? "Tampilkan saldo" : "Sembunyikan saldo"}
              className="rounded-full bg-white/15 p-1 transition hover:bg-white/25"
            >
              {privateMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onCycleCurrency}
              title="Ganti mata uang tampilan"
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold backdrop-blur-sm transition hover:bg-white/25"
            >
              <Globe className="h-3 w-3" />
              {currency}
            </button>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-sm">
              {formatMonth(month)}
            </span>
          </div>
        </div>

        <p className="relative mt-2 break-words text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
          {mask(balance)}
        </p>

        <div className="relative mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium backdrop-blur-sm">
          {positive ? (
            <ArrowUpRight className="h-3.5 w-3.5 text-emerald-300" />
          ) : (
            <ArrowDownRight className="h-3.5 w-3.5 text-rose-300" />
          )}
          <span className="tabular-nums">
            {positive ? "+" : "−"}
            {privateMode ? "••••" : formatCurrency(Math.abs(net), currency)}
          </span>
          <span className="text-blue-100/80">bulan ini</span>
        </div>

        <div className="relative mt-5 grid grid-cols-2 gap-3 border-t border-white/15 pt-4">
          <div className="min-w-0">
            <p className="text-[11px] text-blue-100/75">Pemasukan</p>
            <p className="mt-0.5 truncate text-sm font-semibold tabular-nums sm:text-base">{mask(income)}</p>
          </div>
          <div className="min-w-0 text-right">
            <p className="text-[11px] text-blue-100/75">Pengeluaran</p>
            <p className="mt-0.5 truncate text-sm font-semibold tabular-nums sm:text-base">{mask(expense)}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
