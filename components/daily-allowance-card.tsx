"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { formatIDR, thisMonthLocal } from "@/lib/store";

type CycleMode = "30d" | "payday25" | "payday28" | "month";

const CYCLE_ORDER: CycleMode[] = ["30d", "payday25", "payday28", "month"];

const CYCLE_LABEL: Record<CycleMode, string> = {
  "30d": "Siklus 30 hr",
  payday25: "Gajian Tgl 25",
  payday28: "Gajian Tgl 28",
  month: "Akhir Bulan",
};

function daysUntilPayday(payday: number, now: Date): number {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  const target = d <= payday ? new Date(y, m, payday) : new Date(y, m + 1, payday);
  const today = new Date(y, m, d);
  return Math.max(1, Math.round((target.getTime() - today.getTime()) / 86400000) + 1);
}

/** Menghitung sisa jatah pengeluaran aman per hari berdasarkan siklus gajian / bulan. */
export function DailyAllowanceCard({ income, expense, month, privateMode }: {
  income: number;
  expense: number;
  month: string;
  privateMode?: boolean;
}) {
  const [cycle, setCycle] = useState<CycleMode>("30d");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("uang_allowance_cycle") as CycleMode | null;
      if (saved && CYCLE_ORDER.includes(saved)) setCycle(saved);
    } catch {}
  }, []);

  function nextCycle() {
    const idx = CYCLE_ORDER.indexOf(cycle);
    const next = CYCLE_ORDER[(idx + 1) % CYCLE_ORDER.length];
    setCycle(next);
    try {
      localStorage.setItem("uang_allowance_cycle", next);
    } catch {}
  }

  const now = new Date();
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const isCurrent = month === thisMonthLocal();

  let remainingDays = daysInMonth;
  if (cycle === "30d") {
    remainingDays = 30;
  } else if (cycle === "payday25") {
    remainingDays = isCurrent ? daysUntilPayday(25, now) : daysInMonth;
  } else if (cycle === "payday28") {
    remainingDays = isCurrent ? daysUntilPayday(28, now) : daysInMonth;
  } else {
    remainingDays = isCurrent ? Math.max(1, daysInMonth - now.getDate() + 1) : daysInMonth;
  }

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
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-[11px] font-medium text-[#8e8e93]">
              Jatah aman ({remainingDays} hari)
            </p>
            <button
              type="button"
              onClick={nextCycle}
              title="Ketuk untuk ganti siklus hitung (30 hari / Tgl 25 / Tgl 28 / Akhir Bulan)"
              className="rounded-full bg-[#007AFF]/10 px-2 py-0.5 text-[10px] font-semibold text-[#007AFF] transition hover:bg-[#007AFF]/15 active:scale-95"
            >
              {CYCLE_LABEL[cycle]}
            </button>
          </div>
          <p className="mt-0.5 truncate text-sm font-bold text-[#1c1c1e] tabular-nums">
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
