import { Sparkles } from "lucide-react";
import { formatIDR, thisMonthLocal } from "@/lib/store";

interface Props {
  income: number;
  expense: number;
  month: string;
  privateMode?: boolean;
}

/** Menghitung sisa jatah pengeluaran aman per hari untuk bulan berjalan. */
export function DailyAllowanceCard({ income, expense, month, privateMode }: Props) {
  const now = new Date();
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const isCurrent = month === thisMonthLocal();
  const remainingDays = isCurrent ? Math.max(1, daysInMonth - now.getDate() + 1) : daysInMonth;

  const remainingBudget = income - expense;
  const dailySafe = remainingBudget > 0 ? Math.floor(remainingBudget / remainingDays) : 0;

  if (income <= 0) return null;

  return (
    <div className="surface flex items-center justify-between gap-3 rounded-[20px] px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#007AFF]/10 text-[#007AFF]">
          <Sparkles className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#8e8e93]">
            Jatah aman harian ({remainingDays} hari tersisa)
          </p>
          <p className="truncate text-sm font-bold text-[#1c1c1e] tabular-nums">
            {privateMode ? "Rp ••••••" : `${formatIDR(dailySafe)} / hari`}
          </p>
        </div>
      </div>
      <span
        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
          dailySafe > 0 ? "bg-[#34C759]/12 text-[#248A3D]" : "bg-[#FF3B30]/12 text-[#FF3B30]"
        }`}
      >
        {dailySafe > 0 ? "Aman" : "Limit"}
      </span>
    </div>
  );
}
