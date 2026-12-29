"use client";

import { useMemo, useState } from "react";
import { formatIDR, type Transaction } from "@/lib/store";

interface Props {
  items: Transaction[];
  month: string;
}

/** Grafik batang pengeluaran harian per minggu terakhir di bulan terpilih. */
export function ExpenseChart({ items, month }: Props) {
  const buckets = useMemo(() => {
    const expenses = items.filter((t) => t.type === "expense");
    const byDate = new Map<string, number>();
    for (const t of expenses) {
      byDate.set(t.date, (byDate.get(t.date) ?? 0) + t.amount);
    }

    // Ambil 7 hari terakhir yang ada transaksi, atau 7 hari pertama bulan
    const dates = Array.from(byDate.keys()).sort();
    const targetDates = dates.slice(-7);
    if (targetDates.length === 0) {
      return [1, 2, 3, 4, 5, 6, 7].map((d) => ({
        key: `${month}-${String(d).padStart(2, "0")}`,
        label: String(d),
        total: 0,
      }));
    }

    return targetDates.map((key) => {
      const day = Number(key.slice(8, 10));
      return { key, label: `${day}`, total: byDate.get(key) ?? 0 };
    });
  }, [items, month]);

  const max = Math.max(...buckets.map((b) => b.total), 1);
  const defaultIdx = buckets.reduce((best, b, i) => (b.total >= buckets[best].total ? i : best), 0);
  const [selectedIdx, setSelectedIdx] = useState<number>(defaultIdx);
  const active = buckets[selectedIdx] ?? buckets[0];

  return (
    <div className="surface rounded-[24px] p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[#8e8e93]">Tren Pengeluaran Harian</p>
          <p className="mt-1 text-lg font-bold tracking-tight text-[#1c1c1e] tabular-nums">
            {formatIDR(active?.total ?? 0)}
          </p>
        </div>
        <span className="rounded-full bg-[#007AFF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#007AFF]">
          Tgl {active?.label}
        </span>
      </div>

      <div className="mt-6 flex h-36 items-end justify-between gap-2">
        {buckets.map((b, idx) => {
          const pct = Math.max(8, Math.round((b.total / max) * 100));
          const isActive = idx === selectedIdx;
          return (
            <button
              key={b.key}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
            >
              <div className="relative flex h-28 w-full items-end justify-center">
                <div
                  style={{ height: `${b.total === 0 ? 8 : pct}%` }}
                  className={`w-full max-w-[26px] rounded-full transition-all duration-300 ${
                    isActive
                      ? "bg-[#007AFF] shadow-md shadow-[#007AFF]/30"
                      : "bg-[#e5e5ea] group-hover:bg-[#007AFF]/40"
                  }`}
                />
              </div>
              <span className={`text-[11px] font-semibold tabular-nums ${isActive ? "text-[#007AFF]" : "text-[#8e8e93]"}`}>
                {b.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
