"use client";

import { useState } from "react";
import { Calculator, Shield } from "lucide-react";
import { formatIDR } from "@/lib/store";

interface Props {
  monthlyExpense: number;
  onCreateEmergencyGoal: (targetAmount: number) => void;
}

/** Kalkulator Dana Darurat & Simulasi Tabungan. */
export function EmergencyCalculator({ monthlyExpense, onCreateEmergencyGoal }: Props) {
  const baseExpense = monthlyExpense > 0 ? monthlyExpense : 3000000;
  const [monthsNeeded, setMonthsNeeded] = useState<3 | 6 | 12>(6);
  const [monthlySave, setMonthlySave] = useState(1000000);

  const idealFund = baseExpense * monthsNeeded;
  const monthsToReach = monthlySave > 0 ? Math.ceil(idealFund / monthlySave) : 0;

  return (
    <div className="surface rounded-[24px] p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#5856D6]/12 text-[#5856D6]">
            <Calculator className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-bold text-[#1c1c1e]">Kalkulator Dana Darurat</p>
            <p className="text-[11px] text-[#8e8e93]">Berdasarkan pengeluaran {formatIDR(baseExpense)}/bln</p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-[#f2f2f7] p-1 text-xs font-semibold">
        {([3, 6, 12] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMonthsNeeded(m)}
            className={`rounded-xl py-1.5 transition ${
              monthsNeeded === m ? "bg-[#1c1c1e] text-white shadow-sm" : "text-[#8e8e93] hover:text-[#1c1c1e]"
            }`}
          >
            {m}× Bulan
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-2xl bg-[#f2f2f7]/80 p-3.5">
        <p className="text-[11px] font-medium text-[#8e8e93]">Target Dana Darurat Ideal</p>
        <p className="mt-0.5 text-xl font-bold text-[#1c1c1e] tabular-nums">{formatIDR(idealFund)}</p>

        <div className="mt-3">
          <div className="flex justify-between text-[11px] text-[#8e8e93]">
            <span>Nabung per bulan</span>
            <span className="font-semibold text-[#007AFF] tabular-nums">{formatIDR(monthlySave)}</span>
          </div>
          <input
            type="range"
            min={250000}
            max={10000000}
            step={250000}
            value={monthlySave}
            onChange={(e) => setMonthlySave(Number(e.target.value))}
            className="mt-1.5 w-full accent-[#007AFF]"
          />
          <p className="mt-1 text-[11px] text-[#636366]">
            Tercapai dalam sekitar <span className="font-bold text-[#1c1c1e]">{monthsToReach} bulan</span>
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onCreateEmergencyGoal(idealFund)}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[#007AFF]/10 py-2.5 text-xs font-semibold text-[#007AFF] transition hover:bg-[#007AFF]/15"
      >
        <Shield className="h-3.5 w-3.5" />
        Jadikan Target Menabung
      </button>
    </div>
  );
}
