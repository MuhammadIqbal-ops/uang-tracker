"use client";

import { ArrowDownLeft, ArrowUpRight, Inbox } from "lucide-react";
import { BankLogo } from "@/components/bank-logo";
import { CategoryIcon } from "@/components/category-icon";
import { formatDate, formatIDR, getWalletProvider, type Transaction } from "@/lib/store";

interface Props {
  items: Transaction[];
  onSelect: (tx: Transaction) => void;
  emptyText?: string;
}

export function TransactionList({ items, onSelect, emptyText = "Belum ada transaksi." }: Props) {
  if (items.length === 0) {
    return (
      <div className="surface flex flex-col items-center gap-2 rounded-[22px] px-4 py-10 text-center text-sm text-[#8e8e93]">
        <Inbox className="h-6 w-6 text-[#aeaeb2]" />
        <p>{emptyText}</p>
      </div>
    );
  }

  return (
    <ul className="stagger-children space-y-2.5">
      {items.map((t) => {
        const isIncome = t.type === "income";
        const walletMeta = t.walletProvider ? getWalletProvider(t.walletProvider) : null;
        return (
          <li key={t.id}>
            <button
              onClick={() => onSelect(t)}
              className="surface flex w-full items-center gap-3.5 rounded-[20px] p-3.5 text-left transition hover:bg-[#f9f9fb] active:scale-[0.99]"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                  isIncome ? "bg-[#34C759]/12 text-[#248A3D]" : "bg-[#007AFF]/10 text-[#007AFF]"
                }`}
              >
                <CategoryIcon category={t.category} className="h-5 w-5" />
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
                    <ArrowDownLeft className="h-3 w-3 shrink-0 text-[#34C759]" />
                  ) : (
                    <ArrowUpRight className="h-3 w-3 shrink-0 text-[#FF3B30]" />
                  )}
                  <span className="truncate">{t.category} · {formatDate(t.date)}</span>
                </p>
              </div>

              <p className={`shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums ${isIncome ? "text-emerald-600" : "text-rose-600"}`}>
                {isIncome ? "+" : "−"}
                {formatIDR(t.amount)}
              </p>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
