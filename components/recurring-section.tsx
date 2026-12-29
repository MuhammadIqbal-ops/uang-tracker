"use client";

import { useState, type FormEvent } from "react";
import { CalendarClock, Play, Plus, Trash2, X } from "lucide-react";
import { BankLogo } from "@/components/bank-logo";
import { CATEGORIES, formatIDR, type RecurringItem, type TxType, type Wallet } from "@/lib/store";

/** Daftar Tagihan & Transaksi Berulang Bulanan. */
export function RecurringSection({
  items,
  onAdd,
  onRun,
  onDelete,
}: {
  items: RecurringItem[];
  onAdd: () => void;
  onRun: (item: RecurringItem) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#1c1c1e]">Tagihan &amp; Rutin Bulanan</h2>
          <p className="text-xs text-[#8e8e93]">Catat gaji, kos, internet, atau langganan dalam 1 klik.</p>
        </div>
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-1 rounded-full bg-[#007AFF]/10 px-3 py-1.5 text-xs font-semibold text-[#007AFF] transition hover:bg-[#007AFF]/15"
        >
          <Plus className="h-3.5 w-3.5" />
          Template
        </button>
      </div>

      {items.length === 0 ? (
        <div className="surface flex items-center gap-3 rounded-[22px] p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#5856D6]/12 text-[#5856D6]">
            <CalendarClock className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#1c1c1e]">Belum ada jadwal rutin</p>
            <p className="text-xs text-[#8e8e93]">Tambahkan tagihan rutin seperti WiFi, Listrik, atau Gaji.</p>
          </div>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {items.map((r) => {
            const isIncome = r.type === "income";
            return (
              <li key={r.id} className="surface flex items-center justify-between gap-3 rounded-[20px] p-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  {r.walletProvider ? (
                    <BankLogo provider={r.walletProvider} className="h-10 w-10 rounded-2xl" />
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#5856D6]/12 text-[#5856D6]">
                      <CalendarClock className="h-5 w-5" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1c1c1e]">{r.title}</p>
                    <p className="mt-0.5 truncate text-xs text-[#8e8e93]">
                      Setiap tgl {r.dayOfMonth} · {r.category}
                      {r.walletName ? ` · ${r.walletName}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <p className={`hidden text-sm font-bold tabular-nums sm:block ${isIncome ? "text-[#248A3D]" : "text-[#1c1c1e]"}`}>
                    {isIncome ? "+" : "−"}
                    {formatIDR(r.amount)}
                  </p>
                  <button
                    onClick={() => onRun(r)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#007AFF] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 active:scale-95"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    Catat
                  </button>
                  <button
                    onClick={() => onDelete(r.id)}
                    aria-label={`Hapus ${r.title}`}
                    className="rounded-full p-1 text-[#8e8e93] transition hover:bg-[#FF3B30]/10 hover:text-[#FF3B30]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** Modal untuk membuat template Transaksi Berulang. */
export function RecurringSheet({
  wallets,
  onSubmit,
  onClose,
}: {
  wallets: Wallet[];
  onSubmit: (payload: {
    type: TxType;
    title: string;
    amount: number;
    category: string;
    dayOfMonth: number;
    walletId: string | null;
  }) => Promise<void>;
  onClose: () => void;
}) {
  const [type, setType] = useState<TxType>("expense");
  const [title, setTitle] = useState("");
  const [digits, setDigits] = useState("");
  const [category, setCategory] = useState("Tagihan");
  const [dayOfMonth, setDayOfMonth] = useState("1");
  const [walletId, setWalletId] = useState<string | null>(wallets[0]?.id ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cats = CATEGORIES[type];
  const selectedCat = cats.includes(category) ? category : cats[0];

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const amount = Number(digits);
    const day = Number(dayOfMonth);
    if (!title.trim()) return setError("Nama template wajib diisi.");
    if (!amount) return setError("Masukkan nominal yang valid.");
    if (!day || day < 1 || day > 31) return setError("Tanggal harus 1–31.");
    setError(null);
    setBusy(true);
    await onSubmit({ type, title: title.trim(), amount, category: selectedCat, dayOfMonth: day, walletId });
    setBusy(false);
  }

  const inputClass =
    "w-full rounded-2xl border border-black/[0.08] bg-[#f2f2f7] px-4 py-3 text-sm text-[#1c1c1e] placeholder:text-[#8e8e93] outline-none transition focus:border-[#007AFF] focus:bg-white focus:ring-4 focus:ring-[#007AFF]/10";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] border border-black/[0.06] bg-white p-5 text-[#1c1c1e] shadow-2xl sm:rounded-[2rem] sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight">Template Transaksi Rutin</h2>
          <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#f2f2f7] p-1">
            {(["expense", "income"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`rounded-xl py-2.5 text-sm font-semibold transition ${
                  type === t ? "bg-[#1c1c1e] text-white shadow-sm" : "text-[#8e8e93] hover:text-[#1c1c1e]"
                }`}
              >
                {t === "income" ? "Pemasukan" : "Pengeluaran"}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Nama Rutin / Tagihan</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={60} placeholder="Misal: WiFi Biznet, Gaji" className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Nominal (Rp)</label>
              <input
                inputMode="numeric"
                value={digits ? Number(digits).toLocaleString("id-ID") : ""}
                onChange={(e) => setDigits(e.target.value.replace(/\D/g, ""))}
                required
                placeholder="350.000"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Kategori</label>
              <select value={selectedCat} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
                {cats.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Setiap Tanggal</label>
              <input
                type="number"
                min={1}
                max={31}
                value={dayOfMonth}
                onChange={(e) => setDayOfMonth(e.target.value)}
                required
                className={inputClass}
              />
            </div>
          </div>

          {wallets.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-medium text-[#8e8e93]">Sumber Dana / Bank</p>
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {wallets.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWalletId(w.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition ${
                      walletId === w.id ? "border-[#007AFF] bg-[#007AFF]/10 text-[#007AFF]" : "border-black/[0.08] bg-[#f2f2f7] text-[#1c1c1e]"
                    }`}
                  >
                    <BankLogo provider={w.provider} className="h-4 w-4 rounded-[4px]" />
                    <span>{w.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && <p className="text-sm font-medium text-[#FF3B30]">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-2xl bg-[#007AFF] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? "Menyimpan..." : "Simpan Template"}
          </button>
        </form>
      </div>
    </div>
  );
}
