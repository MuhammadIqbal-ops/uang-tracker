"use client";

import { useState } from "react";
import { CategoryIcon } from "@/components/category-icon";
import { formatIDR } from "@/lib/store";

export interface BudgetItem {
  category: string;
  limit: number;
  spent: number;
}

interface Props {
  items: BudgetItem[];
  onSave: (category: string, limit: number) => Promise<void>;
}

export function BudgetList({ items, onSave }: Props) {
  return (
    <ul className="space-y-3">
      {items.map((b) => (
        <BudgetRow key={b.category} item={b} onSave={onSave} />
      ))}
    </ul>
  );
}

function BudgetRow({ item, onSave }: { item: BudgetItem; onSave: Props["onSave"] }) {
  const [draft, setDraft] = useState(item.limit ? String(item.limit) : "");
  const pct = item.limit ? Math.min(100, (item.spent / item.limit) * 100) : 0;
  const over = item.limit > 0 && item.spent > item.limit;

  async function commit() {
    const next = Number(draft.replace(/\D/g, "")) || 0;
    if (next === item.limit) return;
    await onSave(item.category, next);
  }

  return (
    <li className="surface rounded-2xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-nowrap">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <CategoryIcon category={item.category} className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{item.category}</p>
            <p className={`truncate text-xs tabular-nums ${over ? "font-medium text-rose-600" : "text-slate-500"}`}>
              {formatIDR(item.spent)}
              {item.limit > 0 ? ` dari ${formatIDR(item.limit)}` : " · belum ada batas"}
            </p>
          </div>
        </div>
        <div className="flex w-full items-center justify-between gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/15 sm:w-auto sm:justify-start sm:py-1.5">
          <span className="text-[11px] font-medium text-slate-400">Rp</span>
          <input
            inputMode="numeric"
            placeholder="batas"
            value={draft ? Number(draft.replace(/\D/g, "")).toLocaleString("id-ID") : ""}
            onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))}
            onBlur={commit}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
            className="w-full min-w-0 bg-transparent text-right text-xs font-medium tabular-nums text-slate-900 outline-none placeholder:text-slate-400 sm:w-24"
          />
        </div>
      </div>

      {item.limit > 0 && (
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${over ? "bg-rose-500" : pct > 80 ? "bg-amber-500" : "bg-blue-600"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
      {over && <p className="mt-2 text-xs font-medium text-rose-600">Melebihi anggaran {formatIDR(item.spent - item.limit)}</p>}
    </li>
  );
}
