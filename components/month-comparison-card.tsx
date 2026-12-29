"use client";

import { ArrowDownRight, ArrowUpRight, BarChart3, Minus } from "lucide-react";
import { formatIDR, type CategoryTotal } from "@/lib/store";

interface Props {
  income: number;
  expense: number;
  prevIncome: number;
  prevExpense: number;
  categories: CategoryTotal[];
  prevCategories: CategoryTotal[];
}

/** Kartu Analisis Perbandingan Pengeluaran & Pemasukan vs Bulan Lalu. */
export function MonthComparisonCard({
  income,
  expense,
  prevIncome,
  prevExpense,
  categories,
  prevCategories,
}: Props) {
  const expenseDiff = expense - prevExpense;
  const expensePct = prevExpense > 0 ? Math.round((expenseDiff / prevExpense) * 100) : null;

  const incomeDiff = income - prevIncome;
  const incomePct = prevIncome > 0 ? Math.round((incomeDiff / prevIncome) * 100) : null;

  const prevMap = new Map(prevCategories.map((c) => [c.category, c.total]));
  const currMap = new Map(categories.map((c) => [c.category, c.total]));
  const allCats = Array.from(new Set([...prevMap.keys(), ...currMap.keys()]));

  const catChanges = allCats
    .map((category) => {
      const curr = currMap.get(category) ?? 0;
      const prev = prevMap.get(category) ?? 0;
      const diff = curr - prev;
      const pct = prev > 0 ? Math.round((diff / prev) * 100) : curr > 0 ? 100 : 0;
      return { category, curr, prev, diff, pct };
    })
    .filter((c) => c.diff !== 0)
    .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff))
    .slice(0, 4);

  const hasPrevData = prevIncome > 0 || prevExpense > 0;

  return (
    <div className="surface rounded-[24px] p-5">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#5856D6]/12 text-[#5856D6]">
          <BarChart3 className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xs font-bold text-[#1c1c1e]">Perbandingan Bulan Lalu</p>
          <p className="text-[11px] text-[#8e8e93]">Perubahan arus kas &amp; kategori utama</p>
        </div>
      </div>

      {!hasPrevData ? (
        <p className="mt-4 rounded-2xl bg-[#f2f2f7]/80 px-3.5 py-3 text-xs text-[#8e8e93]">
          Belum ada data transaksi di bulan sebelumnya untuk dibandingkan.
        </p>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#f2f2f7]/80 p-3">
              <p className="text-[10px] font-medium text-[#8e8e93]">Pemasukan vs Bln Lalu</p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <p className="truncate text-xs font-bold text-[#1c1c1e] tabular-nums">
                  {incomeDiff >= 0 ? "+" : "−"}
                  {formatIDR(Math.abs(incomeDiff))}
                </p>
                {incomePct !== null && (
                  <span
                    className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      incomeDiff >= 0 ? "bg-[#34C759]/15 text-[#248A3D]" : "bg-[#FF3B30]/12 text-[#FF3B30]"
                    }`}
                  >
                    {incomeDiff >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                    {Math.abs(incomePct)}%
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-[#f2f2f7]/80 p-3">
              <p className="text-[10px] font-medium text-[#8e8e93]">Pengeluaran vs Bln Lalu</p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <p className="truncate text-xs font-bold text-[#1c1c1e] tabular-nums">
                  {expenseDiff > 0 ? "+" : expenseDiff < 0 ? "−" : ""}
                  {formatIDR(Math.abs(expenseDiff))}
                </p>
                {expensePct !== null && (
                  <span
                    className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      expenseDiff > 0 ? "bg-[#FF3B30]/12 text-[#FF3B30]" : "bg-[#34C759]/15 text-[#248A3D]"
                    }`}
                  >
                    {expenseDiff > 0 ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : expenseDiff < 0 ? (
                      <ArrowDownRight className="h-3 w-3" />
                    ) : (
                      <Minus className="h-3 w-3" />
                    )}
                    {Math.abs(expensePct)}%
                  </span>
                )}
              </div>
            </div>
          </div>

          {catChanges.length > 0 && (
            <ul className="mt-3 space-y-2">
              {catChanges.map((c) => {
                const up = c.diff > 0;
                return (
                  <li key={c.category} className="flex items-center justify-between gap-2 text-xs">
                    <span className="min-w-0 truncate font-medium text-[#1c1c1e]">{c.category}</span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="font-semibold tabular-nums text-[#636366]">
                        {up ? "+" : "−"}
                        {formatIDR(Math.abs(c.diff))}
                      </span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                          up ? "bg-[#FF9500]/15 text-[#C93400]" : "bg-[#34C759]/12 text-[#248A3D]"
                        }`}
                      >
                        {up ? `+${c.pct}%` : `${c.pct}%`}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
