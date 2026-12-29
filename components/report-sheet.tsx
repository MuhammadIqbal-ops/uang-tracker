"use client";

import { Printer, X } from "lucide-react";
import { formatIDR, formatMonth, type CategoryTotal, type Goal, type Summary, type Wallet } from "@/lib/store";

interface Props {
  month: string;
  userName: string;
  summary: Summary;
  categories: CategoryTotal[];
  wallets: Wallet[];
  goals: Goal[];
  onClose: () => void;
}

/** Modal Laporan Keuangan Bulanan siap cetak / Simpan PDF. */
export function ReportSheet({ month, userName, summary, categories, wallets, goals, onClose }: Props) {
  const net = summary.income - summary.expense;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] border border-black/[0.06] bg-white p-6 text-[#1c1c1e] shadow-2xl sm:rounded-[2rem]"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 print:hidden">
          <h2 className="text-lg font-bold tracking-tight">Laporan Bulanan</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#007AFF] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak / PDF
            </button>
            <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <div className="border-b border-black/[0.08] pb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#007AFF]">Uang Tracker</p>
            <h3 className="mt-1 text-xl font-bold">{formatMonth(month)}</h3>
            <p className="text-xs text-[#8e8e93]">Pemilik: {userName || "Pengguna"}</p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 rounded-2xl bg-[#f2f2f7] p-3.5 sm:grid-cols-3 sm:text-center">
            <div className="flex items-center justify-between sm:block">
              <p className="text-[11px] text-[#8e8e93]">Pemasukan</p>
              <p className="text-sm font-bold text-[#248A3D] tabular-nums sm:mt-0.5">{formatIDR(summary.income)}</p>
            </div>
            <div className="flex items-center justify-between sm:block">
              <p className="text-[11px] text-[#8e8e93]">Pengeluaran</p>
              <p className="text-sm font-bold text-[#FF3B30] tabular-nums sm:mt-0.5">{formatIDR(summary.expense)}</p>
            </div>
            <div className="flex items-center justify-between sm:block">
              <p className="text-[11px] text-[#8e8e93]">Arus Bersih</p>
              <p className="text-sm font-bold text-[#1c1c1e] tabular-nums sm:mt-0.5">
                {net >= 0 ? "+" : "−"}
                {formatIDR(Math.abs(net))}
              </p>
            </div>
          </div>

          {categories.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#8e8e93]">Pengeluaran per Kategori</p>
              <ul className="divide-y divide-black/[0.06] rounded-2xl border border-black/[0.06]">
                {categories.map((c) => (
                  <li key={c.category} className="flex justify-between px-4 py-2.5 text-sm">
                    <span className="font-medium">{c.category}</span>
                    <span className="font-semibold tabular-nums">{formatIDR(c.total)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {wallets.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#8e8e93]">Saldo Dompet &amp; Bank</p>
              <ul className="divide-y divide-black/[0.06] rounded-2xl border border-black/[0.06]">
                {wallets.map((w) => (
                  <li key={w.id} className="flex justify-between px-4 py-2.5 text-sm">
                    <span className="font-medium">{w.name}</span>
                    <span className="font-semibold tabular-nums">{formatIDR(w.balance)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {goals.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#8e8e93]">Progres Target Menabung</p>
              <ul className="divide-y divide-black/[0.06] rounded-2xl border border-black/[0.06]">
                {goals.map((g) => (
                  <li key={g.id} className="flex justify-between px-4 py-2.5 text-sm">
                    <span className="font-medium">{g.name}</span>
                    <span className="font-semibold tabular-nums">
                      {formatIDR(g.savedAmount)} / {formatIDR(g.targetAmount)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
