"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2, X, Zap } from "lucide-react";
import { CATEGORIES, formatIDR } from "@/lib/store";

export interface FavoriteTx {
  label: string;
  amount: number;
  category: string;
}

/** Modal untuk mengelola tombol Catat Cepat kustom. */
export function FavoritesSheet({
  favorites,
  onSave,
  onClose,
}: {
  favorites: FavoriteTx[];
  onSave: (next: FavoriteTx[]) => void;
  onClose: () => void;
}) {
  const [list, setList] = useState<FavoriteTx[]>(favorites);
  const [label, setLabel] = useState("");
  const [digits, setDigits] = useState("");
  const [category, setCategory] = useState(CATEGORIES.expense[0]);

  function addItem(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const amount = Number(digits);
    if (!label.trim() || !amount) return;
    const next = [...list, { label: label.trim().slice(0, 30), amount, category }];
    setList(next);
    onSave(next);
    setLabel("");
    setDigits("");
  }

  function removeItem(idx: number) {
    const next = list.filter((_, i) => i !== idx);
    setList(next);
    onSave(next);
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
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#007AFF]/10 text-[#007AFF]">
              <Zap className="h-4 w-4" />
            </span>
            <h2 className="text-lg font-bold tracking-tight">Atur Catat Cepat</h2>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="mb-4 space-y-2">
          {list.map((f, i) => (
            <li key={`${f.label}-${i}`} className="flex items-center justify-between rounded-2xl bg-[#f2f2f7]/80 px-3.5 py-2.5 text-xs">
              <div className="min-w-0">
                <p className="truncate font-semibold text-[#1c1c1e]">{f.label}</p>
                <p className="text-[#8e8e93]">
                  {f.category} · {formatIDR(f.amount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeItem(i)}
                aria-label={`Hapus ${f.label}`}
                className="rounded-full p-1.5 text-[#8e8e93] transition hover:bg-[#FF3B30]/10 hover:text-[#FF3B30]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={addItem} className="space-y-2.5 border-t border-black/[0.08] pt-4">
          <p className="text-xs font-semibold text-[#8e8e93]">Tambah Tombol Baru</p>
          <div className="grid grid-cols-2 gap-2">
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Misal: Kopi" required className={inputClass} />
            <input
              inputMode="numeric"
              value={digits ? Number(digits).toLocaleString("id-ID") : ""}
              onChange={(e) => setDigits(e.target.value.replace(/\D/g, ""))}
              placeholder="25.000"
              required
              className={inputClass}
            />
          </div>
          <div className="flex gap-2">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
              {CATEGORIES.expense.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1 rounded-2xl bg-[#007AFF] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              Tambah
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
