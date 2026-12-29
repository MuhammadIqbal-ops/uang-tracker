"use client";

import { useState, type FormEvent } from "react";
import { PiggyBank, X, Trash2 } from "lucide-react";
import { BankLogo } from "@/components/bank-logo";
import { CategoryIcon } from "@/components/category-icon";
import { CATEGORIES, formatIDR, todayLocal, type Goal, type Transaction, type TxType, type Wallet } from "@/lib/store";

export type TxPayload = {
  type: TxType;
  amount: number;
  category: string;
  note: string;
  date: string;
  walletId: string | null;
  roundup?: { goalId: string; amount: number } | null;
};

interface Props {
  /** null = tambah baru, isi = edit */
  initial: Transaction | null;
  defaultType: TxType;
  defaultDate: string;
  wallets: Wallet[];
  goals?: Goal[];
  onSubmit: (payload: TxPayload) => Promise<void>;
  onDelete?: () => Promise<void>;
  onClose: () => void;
}

export function TransactionSheet({ initial, defaultType, defaultDate, wallets, goals = [], onSubmit, onDelete, onClose }: Props) {
  const [type, setType] = useState<TxType>(initial?.type ?? defaultType);
  const [digits, setDigits] = useState(initial ? String(initial.amount) : "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [walletId, setWalletId] = useState<string | null>(initial?.walletId ?? wallets[0]?.id ?? null);
  const [note, setNote] = useState(initial?.note ?? "");
  const [date, setDate] = useState(initial?.date ?? (defaultDate || todayLocal()));
  const [roundupEnabled, setRoundupEnabled] = useState(false);
  const [roundupGoalId, setRoundupGoalId] = useState(goals[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const categories = CATEGORIES[type];
  const selectedCategory = categories.includes(category) ? category : categories[0];
  const isEdit = initial !== null;

  const numAmount = Number(digits) || 0;
  const roundupStep = numAmount >= 20000 ? 10000 : 5000;
  const roundupDiff =
    !isEdit && type === "expense" && numAmount > 0 && numAmount % roundupStep !== 0
      ? roundupStep - (numAmount % roundupStep)
      : 0;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const amount = Number(digits);
    if (!amount) return setLocalError("Masukkan jumlah yang valid.");
    setLocalError(null);
    setBusy(true);
    const activeGoalId = roundupGoalId || goals[0]?.id;
    await onSubmit({
      type,
      amount,
      category: selectedCategory,
      note: note.trim(),
      date,
      walletId,
      roundup: roundupEnabled && roundupDiff > 0 && activeGoalId ? { goalId: activeGoalId, amount: roundupDiff } : null,
    });
    setBusy(false);
  }

  async function handleDelete() {
    if (!onDelete) return;
    setBusy(true);
    await onDelete();
    setBusy(false);
  }

  const inputClass =
    "w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] border border-black/[0.06] bg-white p-5 text-[#1c1c1e] shadow-2xl sm:rounded-[2rem] sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{isEdit ? "Ubah transaksi" : "Transaksi baru"}</h2>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-full border border-slate-200 bg-slate-50 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Jenis */}
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
            {(["expense", "income"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`rounded-xl py-2.5 text-sm font-semibold transition ${
                  type === t ? "bg-slate-900 text-white shadow-sm" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {t === "income" ? "Pemasukan" : "Pengeluaran"}
              </button>
            ))}
          </div>

          {/* Jumlah */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 py-4 text-center">
            <p className="text-xs font-medium text-slate-500">Jumlah</p>
            <div className="mt-1 flex items-baseline justify-center gap-1.5 px-4">
              <span className="text-base font-medium text-slate-400 sm:text-lg">Rp</span>
              <input
                inputMode="numeric"
                placeholder="0"
                value={digits ? Number(digits).toLocaleString("id-ID") : ""}
                onChange={(e) => setDigits(e.target.value.replace(/\D/g, ""))}
                className="w-full min-w-0 max-w-[14rem] bg-transparent text-center text-3xl font-bold tabular-nums text-slate-900 outline-none placeholder:text-slate-300 sm:text-4xl"
              />
            </div>
          </div>

          {/* Kategori */}
          <div>
            <p className="mb-2 text-xs font-medium text-slate-500">Kategori</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {categories.map((c) => {
                const active = c === selectedCategory;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`flex min-w-0 flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-[11px] transition ${
                      active
                        ? "border-blue-600 bg-blue-50 font-semibold text-blue-700"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <CategoryIcon category={c} className="h-5 w-5 shrink-0" />
                    <span className="w-full truncate text-center">{c}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dompet / Sumber Dana */}
          {wallets.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-[#8e8e93]">Sumber Dana / Bank</p>
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setWalletId(null)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    walletId === null
                      ? "border-[#1c1c1e] bg-[#1c1c1e] text-white"
                      : "border-black/[0.08] bg-[#f2f2f7] text-[#1c1c1e] hover:bg-[#e5e5ea]"
                  }`}
                >
                  Umum
                </button>
                {wallets.map((w) => {
                  const active = walletId === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setWalletId(w.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border-[#007AFF] bg-[#007AFF]/10 text-[#007AFF]"
                          : "border-black/[0.08] bg-[#f2f2f7] text-[#1c1c1e] hover:bg-[#e5e5ea]"
                      }`}
                    >
                      <BankLogo provider={w.provider} className="h-4 w-4 shrink-0 rounded-[4px]" />
                      <span>{w.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-medium text-slate-500">Tanggal</p>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} required />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-medium text-slate-500">Catatan</p>
              <input
                placeholder="Opsional"
                value={note}
                maxLength={255}
                onChange={(e) => setNote(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {roundupDiff > 0 && goals.length > 0 && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#34C759]/25 bg-[#34C759]/10 px-3.5 py-2.5">
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={roundupEnabled}
                  onChange={(e) => setRoundupEnabled(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#34C759]"
                />
                <PiggyBank className="h-4 w-4 shrink-0 text-[#248A3D]" />
                <span className="truncate font-semibold text-[#1c1c1e]">
                  Nabung kembalian +{formatIDR(roundupDiff)}
                </span>
              </label>
              {roundupEnabled && (
                <select
                  value={roundupGoalId || goals[0]?.id}
                  onChange={(e) => setRoundupGoalId(e.target.value)}
                  className="max-w-[7.5rem] truncate rounded-xl border border-black/[0.08] bg-white px-2 py-1 text-[11px] font-semibold text-[#1c1c1e] outline-none"
                >
                  {goals.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {localError && <p className="text-sm font-medium text-rose-600">{localError}</p>}

          <div className="flex gap-3 pt-1">
            {isEdit && onDelete && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={busy}
                aria-label="Hapus transaksi"
                className="flex items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 px-4 text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            )}
            <button
              type="submit"
              disabled={busy}
              className="flex-1 rounded-2xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 active:scale-[0.99] disabled:opacity-60"
            >
              {busy ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Simpan transaksi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
