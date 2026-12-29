import { HeartPulse, ShieldCheck, TrendingUp } from "lucide-react";
import { formatIDR, type AssetItem, type DebtItem, type Goal } from "@/lib/store";

interface Props {
  income: number;
  expense: number;
  prevExpense: number;
  balance: number;
  goals: Goal[];
  debts: DebtItem[];
  assets: AssetItem[];
  privateMode?: boolean;
}

/** Kartu Skor Kesehatan Keuangan, Rasio Menabung, dan Perbandingan Bulan Lalu. */
export function HealthCard({ income, expense, prevExpense, balance, goals, debts, assets, privateMode }: Props) {
  const net = income - expense;
  const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;
  const expenseDelta = prevExpense > 0 ? Math.round(((expense - prevExpense) / prevExpense) * 100) : null;

  const totalDebt = debts.filter((d) => d.kind === "debt" && !d.paid).reduce((s, d) => s + d.amount, 0);
  const totalReceivable = debts.filter((d) => d.kind === "receivable" && !d.paid).reduce((s, d) => s + d.amount, 0);
  const totalSaved = goals.reduce((s, g) => s + g.savedAmount, 0);
  const totalAssets = assets.reduce((s, a) => s + a.amount, 0);
  const netWorth = balance + totalAssets + totalReceivable - totalDebt;

  let statusLabel = "Belum ada pemasukan";
  let statusClass = "bg-[#8e8e93]/15 text-[#636366]";
  if (income > 0) {
    if (savingsRate >= 20) {
      statusLabel = "Sangat Sehat";
      statusClass = "bg-[#34C759]/15 text-[#248A3D]";
    } else if (savingsRate >= 10) {
      statusLabel = "Cukup Baik";
      statusClass = "bg-[#007AFF]/12 text-[#007AFF]";
    } else if (savingsRate >= 0) {
      statusLabel = "Perlu Hemat";
      statusClass = "bg-[#FF9500]/15 text-[#C93400]";
    } else {
      statusLabel = "Defisit";
      statusClass = "bg-[#FF3B30]/15 text-[#FF3B30]";
    }
  }

  return (
    <div className="surface rounded-[24px] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#007AFF]/10 text-[#007AFF]">
            <HeartPulse className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#1c1c1e]">Kesehatan Keuangan</p>
            <p className="truncate text-[11px] text-[#8e8e93]">Rasio menabung &amp; kekayaan bersih</p>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusClass}`}>{statusLabel}</span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-2xl bg-[#f2f2f7]/80 p-3 sm:grid-cols-3">
        <div className="flex min-w-0 items-center justify-between gap-2 sm:block">
          <p className="flex items-center gap-1 text-[10px] font-medium text-[#8e8e93]">
            <TrendingUp className="h-3 w-3 shrink-0 text-[#007AFF]" />
            Savings Rate
          </p>
          <p className="text-sm font-bold text-[#1c1c1e] tabular-nums sm:mt-0.5 sm:text-base">{savingsRate}%</p>
        </div>
        <div className="flex min-w-0 items-center justify-between gap-2 sm:block">
          <p className="flex items-center gap-1 text-[10px] font-medium text-[#8e8e93]">
            <ShieldCheck className="h-3 w-3 shrink-0 text-[#34C759]" />
            Tabungan
          </p>
          <p className="truncate text-xs font-bold text-[#1c1c1e] tabular-nums sm:mt-0.5 sm:text-sm">
            {privateMode ? "Rp •••••" : formatIDR(totalSaved)}
          </p>
        </div>
        <div className="flex min-w-0 items-center justify-between gap-2 sm:block sm:text-right">
          <p className="text-[10px] font-medium text-[#8e8e93]">Kekayaan Bersih</p>
          <p className="truncate text-xs font-bold text-[#1c1c1e] tabular-nums sm:mt-0.5 sm:text-sm">
            {privateMode ? "Rp •••••" : formatIDR(netWorth)}
          </p>
        </div>
      </div>

      {expenseDelta !== null && (
        <p className={`mt-2.5 text-[11px] font-medium ${expenseDelta > 0 ? "text-[#C93400]" : "text-[#248A3D]"}`}>
          Pengeluaran {expenseDelta > 0 ? `naik ${expenseDelta}%` : `turun ${Math.abs(expenseDelta)}%`} dibanding bulan lalu.
        </p>
      )}
      {income > 0 && net < 0 && (
        <p className="mt-1 text-[11px] font-medium text-[#FF3B30]">
          Pengeluaran melebihi pemasukan sebesar {formatIDR(Math.abs(net))} bulan ini.
        </p>
      )}
    </div>
  );
}
