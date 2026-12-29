"use client";

import { useState, type FormEvent } from "react";
import { Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatIDR, type WishlistItem } from "@/lib/store";

const PRIORITY_META = {
  high: { label: "Prioritas Tinggi", cls: "bg-[#FF3B30]/10 text-[#FF3B30]" },
  medium: { label: "Sedang", cls: "bg-[#FF9500]/12 text-[#C93400]" },
  low: { label: "Santai", cls: "bg-[#8e8e93]/15 text-[#636366]" },
};

/** Daftar Smart Wishlist untuk mencegah belanja impulsif. */
export function WishlistSection({
  items,
  balance,
  onAdd,
  onBuy,
  onDelete,
}: {
  items: WishlistItem[];
  balance: number;
  onAdd: () => void;
  onBuy: (item: WishlistItem) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#1c1c1e]">Smart Wishlist</h2>
          <p className="text-xs text-[#8e8e93]">Tahan belanja impulsif, beli saat dana siap.</p>
        </div>
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-1 rounded-full bg-[#007AFF]/10 px-3 py-1.5 text-xs font-semibold text-[#007AFF] transition hover:bg-[#007AFF]/15"
        >
          <Plus className="h-3.5 w-3.5" />
          Keinginan
        </button>
      </div>

      {items.length === 0 ? (
        <div className="surface flex items-center gap-3 rounded-[22px] p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#AF52DE]/12 text-[#AF52DE]">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#1c1c1e]">Wishlist masih kosong</p>
            <p className="text-xs text-[#8e8e93]">Simpan barang yang ingin dibeli agar bisa dipertimbangkan.</p>
          </div>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {items.map((w) => {
            const affordable = balance >= w.price;
            const pMeta = PRIORITY_META[w.priority];
            return (
              <li key={w.id} className="surface flex flex-wrap items-center justify-between gap-2.5 rounded-[20px] p-3.5 sm:flex-nowrap">
                <div className="min-w-0 flex-1 basis-48">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate text-sm font-semibold text-[#1c1c1e]">{w.name}</p>
                    <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${pMeta.cls}`}>
                      {pMeta.label}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#8e8e93] tabular-nums">
                    {formatIDR(w.price)} ·{" "}
                    <span className={affordable ? "font-semibold text-[#248A3D]" : "text-[#FF9500]"}>
                      {affordable ? "Saldo cukup" : "Belum cukup"}
                    </span>
                    {w.note ? ` · ${w.note}` : ""}
                  </p>
                </div>

                <div className="ml-auto flex shrink-0 items-center gap-1.5">
                  <button
                    onClick={() => onBuy(w)}
                    className="rounded-full bg-[#007AFF] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 active:scale-95"
                  >
                    Beli
                  </button>
                  <button
                    onClick={() => onDelete(w.id)}
                    aria-label={`Hapus ${w.name}`}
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

/** Modal untuk menambahkan barang ke Smart Wishlist. */
export function WishlistSheet({
  onSubmit,
  onClose,
}: {
  onSubmit: (payload: { name: string; price: number; priority: "low" | "medium" | "high"; note: string }) => Promise<void>;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [digits, setDigits] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const price = Number(digits);
    if (!name.trim()) return setError("Nama barang wajib diisi.");
    if (!price) return setError("Masukkan perkiraan harga yang valid.");
    setError(null);
    setBusy(true);
    await onSubmit({ name: name.trim(), price, priority, note: note.trim() });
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
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight">Tambah Wishlist</h2>
          <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Nama Barang</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} placeholder="Misal: Sepatu Lari" className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Harga (Rp)</label>
              <input
                inputMode="numeric"
                value={digits ? Number(digits).toLocaleString("id-ID") : ""}
                onChange={(e) => setDigits(e.target.value.replace(/\D/g, ""))}
                required
                placeholder="850.000"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-[#8e8e93]">Prioritas</p>
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-[#f2f2f7] p-1 text-xs font-semibold">
              {(["low", "medium", "high"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`rounded-xl py-2 transition ${
                    priority === p ? "bg-[#1c1c1e] text-white shadow-sm" : "text-[#8e8e93] hover:text-[#1c1c1e]"
                  }`}
                >
                  {p === "high" ? "Tinggi" : p === "medium" ? "Sedang" : "Santai"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Catatan (Opsional)</label>
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={255} placeholder="Tunggu diskon / gajian" className={inputClass} />
          </div>

          {error && <p className="text-sm font-medium text-[#FF3B30]">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-2xl bg-[#007AFF] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? "Menyimpan..." : "Simpan ke Wishlist"}
          </button>
        </form>
      </div>
    </div>
  );
}
