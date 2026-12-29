"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Circle, ListChecks, Plus, Trash2, X } from "lucide-react";
import { formatIDR } from "@/lib/store";

export interface ShoppingItem {
  id: string;
  name: string;
  price: number;
  checked: boolean;
}

/** Modal Daftar Belanja (Shopping Checklist) dengan kalkulasi otomatis ke transaksi. */
export function ShoppingListSheet({
  items,
  onChange,
  onCheckout,
  onClose,
}: {
  items: ShoppingItem[];
  onChange: (next: ShoppingItem[]) => void;
  onCheckout: (total: number, summaryNote: string) => Promise<void>;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [digits, setDigits] = useState("");
  const [busy, setBusy] = useState(false);

  const checkedItems = items.filter((i) => i.checked);
  const checkedTotal = checkedItems.reduce((s, i) => s + i.price, 0);
  const allTotal = items.reduce((s, i) => s + i.price, 0);

  function addItem(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return;
    const price = Number(digits) || 0;
    onChange([...items, { id: String(Date.now()), name: name.trim(), price, checked: false }]);
    setName("");
    setDigits("");
  }

  function toggle(id: string) {
    onChange(items.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i)));
  }

  function remove(id: string) {
    onChange(items.filter((i) => i.id !== id));
  }

  async function handleCheckout() {
    const target = checkedItems.length > 0 ? checkedItems : items;
    const total = target.reduce((s, i) => s + i.price, 0);
    if (total <= 0) return;
    setBusy(true);
    const summaryNote = target.map((i) => i.name).join(", ").slice(0, 200);
    await onCheckout(total, summaryNote);
    onChange(items.filter((i) => !target.some((t) => t.id === i.id)));
    setBusy(false);
    onClose();
  }

  const inputClass =
    "w-full rounded-2xl border border-black/[0.08] bg-[#f2f2f7] px-3.5 py-2.5 text-sm text-[#1c1c1e] placeholder:text-[#8e8e93] outline-none focus:border-[#007AFF] focus:bg-white";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] border border-black/[0.06] bg-white p-5 text-[#1c1c1e] shadow-2xl sm:rounded-[2rem] sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF9500]/12 text-[#C93400]">
              <ListChecks className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Daftar Belanja</h2>
              <p className="text-[11px] text-[#8e8e93]">Estimasi total {formatIDR(allTotal)}</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={addItem} className="mb-4 flex flex-col gap-2 sm:flex-row">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Barang (misal: Beras)"
            required
            className={`${inputClass} min-w-0 flex-1`}
          />
          <div className="flex gap-2 sm:shrink-0">
            <input
              inputMode="numeric"
              value={digits ? Number(digits).toLocaleString("id-ID") : ""}
              onChange={(e) => setDigits(e.target.value.replace(/\D/g, ""))}
              placeholder="Harga (Rp)"
              className="min-w-0 flex-1 rounded-2xl border border-black/[0.08] bg-[#f2f2f7] px-3.5 py-2.5 text-right text-sm text-[#1c1c1e] placeholder:text-[#8e8e93] outline-none focus:border-[#007AFF] focus:bg-white sm:w-28 sm:flex-initial"
            />
            <button
              type="submit"
              aria-label="Tambah barang"
              className="flex shrink-0 items-center justify-center gap-1 rounded-2xl bg-[#007AFF] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 active:scale-95 sm:px-3.5"
            >
              <Plus className="h-4 w-4" />
              <span className="sm:hidden">Tambah</span>
            </button>
          </div>
        </form>

        {items.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#8e8e93]">Belum ada barang di daftar belanja.</p>
        ) : (
          <ul className="mb-4 max-h-60 space-y-2 overflow-y-auto">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#f2f2f7]/80 px-3.5 py-2.5 sm:flex-nowrap">
                <button type="button" onClick={() => toggle(item.id)} className="flex min-w-0 flex-1 basis-40 items-center gap-2.5 text-left">
                  {item.checked ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#34C759]" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-[#c7c7cc]" />
                  )}
                  <span className={`truncate text-sm font-medium ${item.checked ? "line-through opacity-55" : ""}`}>
                    {item.name}
                  </span>
                </button>
                <div className="ml-auto flex shrink-0 items-center gap-2">
                  <span className="text-xs font-semibold tabular-nums text-[#1c1c1e]">
                    {formatIDR(item.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    aria-label="Hapus barang"
                    className="rounded-full p-1 text-[#8e8e93] hover:text-[#FF3B30]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {allTotal > 0 && (
          <button
            type="button"
            disabled={busy}
            onClick={handleCheckout}
            className="w-full rounded-2xl bg-[#007AFF] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
          >
            {busy
              ? "Mencatat..."
              : checkedItems.length > 0
                ? `Catat yang Dicentang (${formatIDR(checkedTotal)})`
                : `Catat Semua (${formatIDR(allTotal)})`}
          </button>
        )}
      </div>
    </div>
  );
}
