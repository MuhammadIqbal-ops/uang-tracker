"use client";

import { useState } from "react";
import { ArrowLeft, Calendar } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { formatIDR, formatMonth, type CategoryTotal } from "@/lib/store";

interface Props {
  items: CategoryTotal[];
  total: number;
  month?: string;
  onBack?: () => void;
  onViewAll?: () => void;
}

// Organic cluster positions (percentage-based x/y centers) for up to 6 glassmorphic bubbles
const BUBBLE_SLOTS: { x: number; y: number; baseSize: number }[] = [
  { x: 67, y: 46, baseSize: 132 }, // Largest (e.g. Groceries 32.8%)
  { x: 28, y: 24, baseSize: 112 }, // 2nd (e.g. Clothes 16.1%)
  { x: 29, y: 74, baseSize: 104 }, // 3rd (e.g. Cafes 14.8%)
  { x: 22, y: 50, baseSize: 88 },  // 4th (e.g. Sport 11.3%)
  { x: 70, y: 20, baseSize: 82 },  // 5th (e.g. Health 8.4%)
  { x: 69, y: 77, baseSize: 78 },  // 6th (e.g. Travel 6.7%)
];

/** Ringkasan kategori pengeluaran dengan gelembung kaca 3D proporsional ala fintech modern. */
export function ExpenseBubbles({ items, total, month, onBack, onViewAll }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const topTwo = items.slice(0, 2);
  const activeItem = selected ? items.find((i) => i.category === selected) ?? null : null;

  return (
    <div className="fintech-hero overflow-hidden rounded-[32px] text-white">
      {/* Top Hero Stage with Glassmorphic Bubbles */}
      <div className="relative px-4 pb-5 pt-4 sm:px-5 sm:pt-5">
        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Kembali"
              className="glass-circle-btn flex h-9 w-9 items-center justify-center rounded-full transition active:scale-95"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          ) : (
            <span className="glass-pill-badge rounded-full px-3 py-1 text-[11px] font-medium text-blue-100/90">
              {items.length} kategori
            </span>
          )}

          <div className="glass-pill-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-blue-100/90">
            <Calendar className="h-3 w-3" />
            <span>{month ? formatMonth(month) : "Bulan Ini"}</span>
          </div>
        </div>

        {/* Organic Bubble Cluster */}
        <div className="relative mx-auto mt-2 h-[clamp(250px,74vw,320px)] w-full max-w-[340px] select-none">
          {items.slice(0, 6).map((c, idx) => {
            const pct = total ? (c.total / total) * 100 : 0;
            const slot = BUBBLE_SLOTS[idx % BUBBLE_SLOTS.length];
            const isSelected = selected === c.category;
            const size = Math.max(74, Math.min(136, slot.baseSize));
            const minSize = Math.round(size * 0.72);
            const vwSize = ((size / 360) * 100).toFixed(1);

            return (
              <button
                key={c.category}
                type="button"
                onClick={() => setSelected(isSelected ? null : c.category)}
                style={{
                  width: `clamp(${minSize}px, ${vwSize}vw, ${size}px)`,
                  height: `clamp(${minSize}px, ${vwSize}vw, ${size}px)`,
                  left: `${slot.x}%`,
                  top: `${slot.y}%`,
                  animationDelay: `${idx * 0.55}s`,
                  transform: `translate(-50%, -50%) scale(${isSelected ? 1.08 : 1})`,
                  background: isSelected
                    ? "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.34) 0%, rgba(56,189,248,0.18) 55%, rgba(255,255,255,0.06) 100%)"
                    : "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.07) 58%, rgba(255,255,255,0.02) 100%)",
                  boxShadow: isSelected
                    ? "0 14px 32px -6px rgba(14, 165, 233, 0.45), inset 0 1px 2px rgba(255,255,255,0.45)"
                    : "0 10px 26px -8px rgba(2, 10, 38, 0.45), inset 0 1px 1px rgba(255,255,255,0.25)",
                }}
                className="animate-bubble group absolute flex flex-col items-center justify-center rounded-full border border-white/15 backdrop-blur-md transition-all duration-300 hover:scale-105"
                title={`${c.category}: ${formatIDR(c.total)}`}
              >
                {/* Proportional white progress arc */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="47.5"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="2"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="47.5"
                    fill="none"
                    stroke="rgba(255,255,255,0.88)"
                    strokeWidth="2.4"
                    strokeDasharray={`${Math.max(24, (Math.min(100, pct) / 100) * 298.45)} 298.45`}
                    strokeLinecap="round"
                    style={{ animationDelay: `${idx * 0.08}s` }}
                    className="animate-arc-draw"
                  />
                </svg>

                <CategoryIcon
                  category={c.category}
                  className={`${size >= 110 ? "h-4 w-4" : "h-3.5 w-3.5"} shrink-0 text-white/90`}
                />
                <span
                  className={`mt-1 max-w-[78%] truncate font-medium text-white/80 ${
                    size >= 110 ? "text-[11px]" : "text-[10px]"
                  }`}
                >
                  {c.category}
                </span>
                <span
                  className={`mt-0.5 font-bold tracking-tight text-white tabular-nums ${
                    size >= 110 ? "text-sm" : "text-xs"
                  }`}
                >
                  {pct.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected bubble quick pill */}
        {activeItem && (
          <div className="mt-1 flex justify-center">
            <span className="glass-pill-badge rounded-full px-3 py-1 text-xs font-semibold text-white">
              {activeItem.category}: {formatIDR(activeItem.total)}
            </span>
          </div>
        )}
      </div>

      {/* White Rounded-Top Bottom Sheet */}
      <div className="rounded-t-[28px] bg-white p-5 text-[#1c1c1e] dark:bg-[#1c1c1e] dark:text-[#f5f5f7]">
        <div className="mx-auto mb-3.5 h-1 w-9 rounded-full bg-slate-200 dark:bg-white/15" />

        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold">Pengeluaran</h3>
          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-semibold text-[#8e8e93] transition hover:text-[#007AFF]"
            >
              Lihat semua
            </button>
          )}
        </div>

        <p className="mt-2 text-center text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
          {formatIDR(total)}
        </p>

        {/* Top 2 Category Cards */}
        {topTwo.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {topTwo.map((c) => {
              const pct = total ? Math.min(100, Math.round((c.total / total) * 100)) : 0;
              return (
                <button
                  key={c.category}
                  type="button"
                  onClick={() => setSelected(selected === c.category ? null : c.category)}
                  className={`rounded-2xl p-3.5 text-left transition active:scale-[0.98] ${
                    selected === c.category
                      ? "bg-[#007AFF]/10 ring-1 ring-[#007AFF]/30"
                      : "bg-[#f6f7f9] hover:bg-[#eef0f4] dark:bg-[#2c2c2e] dark:hover:bg-[#3a3a3c]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="truncate text-xs font-medium text-[#8e8e93]">{c.category}</span>
                    <CategoryIcon category={c.category} className="h-3.5 w-3.5 shrink-0 text-[#8e8e93]" />
                  </div>
                  <p className="mt-2 truncate text-sm font-bold tabular-nums sm:text-base">{formatIDR(c.total)}</p>
                  <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                    <div
                      style={{ width: `${Math.max(12, pct)}%` }}
                      className="h-full rounded-full bg-[#062870] dark:bg-sky-400"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Remaining categories compact list */}
        {items.length > 2 && (
          <ul className="mt-4 space-y-2 border-t border-slate-100 pt-3.5 dark:border-white/10">
            {items.slice(2).map((c) => {
              const pct = total ? (c.total / total) * 100 : 0;
              return (
                <li key={c.category} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <CategoryIcon category={c.category} className="h-3.5 w-3.5 shrink-0 text-[#8e8e93]" />
                    <span className="truncate font-medium text-[#636366] dark:text-[#aeaeb2]">{c.category}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-full bg-[#f2f2f7] px-2 py-0.5 text-[10px] font-semibold text-[#8e8e93] tabular-nums dark:bg-[#2c2c2e]">
                      {pct.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%
                    </span>
                    <span className="font-semibold tabular-nums">{formatIDR(c.total)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
