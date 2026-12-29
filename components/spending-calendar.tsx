"use client";

import { useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";
import { formatIDR, type Transaction } from "@/lib/store";

interface Props {
  items: Transaction[];
  month: string;
}

const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/** Kalender Pengeluaran Bulanan & Penanda No-Spend Day. */
export function SpendingCalendar({ items, month }: Props) {
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const startOffset = new Date(y, m - 1, 1).getDay();

  const dailyExpense = useMemo(() => {
    const map = new Map<number, number>();
    for (const t of items) {
      if (t.type !== "expense" || !t.date.startsWith(month)) continue;
      const day = Number(t.date.slice(8, 10));
      map.set(day, (map.get(day) ?? 0) + t.amount);
    }
    return map;
  }, [items, month]);

  const maxSpend = Math.max(...Array.from(dailyExpense.values()), 1);
  const noSpendDays = daysInMonth - dailyExpense.size;
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  return (
    <div className="surface rounded-[24px] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#34C759]/12 text-[#248A3D]">
            <CalendarDays className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-bold text-[#1c1c1e]">Kalender Pengeluaran</p>
            <p className="text-[11px] text-[#8e8e93]">{noSpendDays} hari No-Spend Day</p>
          </div>
        </div>
        {selectedDay !== null && (
          <span className="rounded-full bg-[#007AFF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#007AFF] tabular-nums">
            Tgl {selectedDay}: {formatIDR(dailyExpense.get(selectedDay) ?? 0)}
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-[#8e8e93]">
        {WEEKDAYS.map((w) => (
          <span key={w} className="py-1">
            {w}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: startOffset }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const spent = dailyExpense.get(day) ?? 0;
          const ratio = spent / maxSpend;
          const active = selectedDay === day;

          let tone = "bg-[#34C759]/12 text-[#248A3D]"; // No-Spend Day
          if (spent > 0) {
            tone =
              ratio > 0.65
                ? "bg-[#FF3B30]/18 text-[#FF3B30]"
                : ratio > 0.3
                  ? "bg-[#FF9500]/18 text-[#C93400]"
                  : "bg-[#007AFF]/12 text-[#007AFF]";
          }

          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`flex h-8 items-center justify-center rounded-xl text-xs font-semibold tabular-nums transition active:scale-90 ${tone} ${
                active ? "ring-2 ring-[#007AFF]" : ""
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-[10px] font-medium text-[#8e8e93]">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#34C759]" /> No-Spend
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#007AFF]" /> Hemat
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#FF9500]" /> Sedang
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#FF3B30]" /> Boros
        </span>
      </div>
    </div>
  );
}
