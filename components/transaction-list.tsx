"use client";

import { ArrowDownLeft, ArrowUpRight, Inbox, Plus } from "lucide-react";
import { BankLogo } from "@/components/bank-logo";
import { CategoryIcon } from "@/components/category-icon";
import { formatDate, formatIDR, getWalletProvider, todayLocal, type Transaction } from "@/lib/store";

interface Props {
  items: Transaction[];
  onSelect: (tx: Transaction) => void;
  onAdd?: () => void;
  emptyText?: string;
}

function dateLabel(dateStr: string): string {
  const today = todayLocal();
  if (dateStr === today) return "Hari Ini";
  const [y, m, d] = today.split("-").map(Number);
  const yesterday = new Date(y, m - 1, d - 1);
  const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
  if (dateStr === yStr) return "Kemarin";
  return formatDate(dateStr);
}

/** Daftar transaksi dikelompokkan per tanggal dengan subtotal harian. */
export function TransactionList({ items, onSelect, onAdd, emptyText = "Belum ada transaksi." }: Props) {
  if (items.length === 0) {
    return (
      <div className="surface flex flex-col items-center gap-2.5 rounded-[22px] px-4 py-10 text-center text-sm text-[#8e8e93]">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#007AFF]/10 text-[#007AFF]">
          <Inbox className="h-5 w-5" />
        </span>
        <p className="font-medium">{emptyText}</p>
        {onAdd && (
          <button
            type="button"
            onClick={onAdd}
            className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#007AFF] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            Catat Transaksi
          </button>
        )}
      </div>
    );
  }

  // Kelompokkan berdasarkan tanggal (urutan asli sudah descending)
  const groups: { date: string; items: Transaction[]; net: number }[] = [];
  for (const tx of items) {
    const last = groups[groups.length - 1];
    const delta = tx.type === "income" ? tx.amount : -tx.amount;
    if (last && last.date === tx.date) {
      last.items.push(tx);
      last.net += delta;
    } else {
      groups.push({ date: tx.date, items: [tx], net: delta });
    }
  }

  return (
    <div className="stagger-children space-y-4">
      {groups.map((g) => (
        <div key={g.date} className="space-y-2">
          <div className="flex items-center justify-between px-1 text-[11px] font-semibold text-[#8e8e93]">
            <span>{dateLabel(g.date)}</span>
            <span className={`tabular-nums ${g.net >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
              {g.net >= 0 ? "+" : "−"}
              {formatIDR(Math.abs(g.net))}
            </span>
          </div>

          <div className="surface divide-y divide-black/[0.05] overflow-hidden rounded-[22px] dark:divide-white/[0.06]">
            {g.items.map((t) => {
              const isIncome = t.type === "income";
              const walletMeta = t.walletProvider ? getWalletProvider(t.walletProvider) : null;
              return (
                <div key={t.id}>
                  <button
                    onClick={() => onSelect(t)}
                    className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition hover:bg-[#f6f7f9] active:scale-[0.99] dark:hover:bg-white/[0.04]"
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        isIncome
                          ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                          : "bg-[#f2f3f5] text-[#1c1c1e] dark:bg-[#2c2c2e] dark:text-white"
                      }`}
                    >
                      <CategoryIcon category={t.category} className="h-4.5 w-4.5" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-semibold text-[#1c1c1e]">{t.note || t.category}</p>
                        {walletMeta && t.walletProvider && (
                          <span className={`inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${walletMeta.pillClass}`}>
                            <BankLogo provider={t.walletProvider} className="h-3 w-3 rounded-[3px]" />
                            {walletMeta.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-[#8e8e93]">
                        {isIncome ? (
                          <ArrowDownLeft className="h-3 w-3 shrink-0 text-emerald-500" />
                        ) : (
                          <ArrowUpRight className="h-3 w-3 shrink-0 text-[#8e8e93]" />
                        )}
                        <span className="truncate">{t.category}</span>
                      </p>
                    </div>

                    <p
                      className={`shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums ${
                        isIncome ? "text-emerald-600 dark:text-emerald-400" : "text-[#1c1c1e]"
                      }`}
                    >
                      {isIncome ? "+" : "−"}
                      {formatIDR(t.amount)}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
