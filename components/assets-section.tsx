"use client";

import { useState, type FormEvent } from "react";
import { Coins, Plus, Trash2, X } from "lucide-react";
import { formatIDR, type AssetItem } from "@/lib/store";

const ASSET_KINDS = ["Reksadana", "Emas", "Saham", "Deposito", "Kripto", "Properti", "Lainnya"];

/** Daftar Investasi & Aset Non-Kas bergaya iOS. */
export function AssetsSection({
  assets,
  privateMode,
  onAdd,
  onDelete,
}: {
  assets: AssetItem[];
  privateMode?: boolean;
  onAdd: () => void;
  onDelete: (id: string) => void;
}) {
  const total = assets.reduce((s, a) => s + a.amount, 0);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#1c1c1e]">Investasi &amp; Aset</h2>
          <p className="text-xs text-[#8e8e93]">
            Total {privateMode ? "Rp ••••••" : formatIDR(total)}
          </p>
        </div>
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-1 rounded-full bg-[#007AFF]/10 px-3 py-1.5 text-xs font-semibold text-[#007AFF] transition hover:bg-[#007AFF]/15"
        >
          <Plus className="h-3.5 w-3.5" />
          Aset
        </button>
      </div>

      {assets.length === 0 ? (
        <div className="surface flex items-center gap-3 rounded-[22px] p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FF9500]/12 text-[#C93400]">
            <Coins className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#1c1c1e]">Belum ada aset investasi</p>
            <p className="text-xs text-[#8e8e93]">Catat Reksadana, Emas, Saham, atau Deposito Anda.</p>
          </div>
        </div>
      ) : (
        <ul className="stagger-children space-y-2.5">
          {assets.map((a) => (
            <li key={a.id} className="surface flex flex-wrap items-center justify-between gap-2.5 rounded-[20px] p-3.5 sm:flex-nowrap">
              <div className="flex min-w-0 flex-1 basis-44 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FF9500]/12 text-[#C93400]">
                  <Coins className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#1c1c1e]">{a.name}</p>
                  <p className="mt-0.5 truncate text-xs text-[#8e8e93]">{a.kind}</p>
                </div>
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-2">
                <p className="text-sm font-bold text-[#1c1c1e] tabular-nums">
                  {privateMode ? "Rp ••••••" : formatIDR(a.amount)}
                </p>
                <button
                  onClick={() => onDelete(a.id)}
                  aria-label={`Hapus ${a.name}`}
                  className="rounded-full p-1 text-[#8e8e93] transition hover:bg-[#FF3B30]/10 hover:text-[#FF3B30]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Modal untuk menambah Investasi / Aset baru. */
export function AssetSheet({
  onSubmit,
  onClose,
}: {
  onSubmit: (payload: { name: string; kind: string; amount: number }) => Promise<void>;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState(ASSET_KINDS[0]);
  const [digits, setDigits] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const amount = Number(digits);
    if (!name.trim()) return setError("Nama aset wajib diisi.");
    if (!amount) return setError("Masukkan nilai aset yang valid.");
    setError(null);
    setBusy(true);
    await onSubmit({ name: name.trim(), kind, amount });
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
          <h2 className="text-lg font-bold tracking-tight">Tambah Investasi / Aset</h2>
          <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-medium text-[#8e8e93]">Jenis Aset</p>
            <div className="flex flex-wrap gap-2">
              {ASSET_KINDS.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKind(k)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    kind === k ? "border-[#007AFF] bg-[#007AFF]/10 text-[#007AFF]" : "border-black/[0.06] bg-[#f2f2f7] text-[#1c1c1e]"
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Nama Aset</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} placeholder="Misal: Bibit RDPU, Antam 5g" className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Nilai Saat Ini (Rp)</label>
              <input
                inputMode="numeric"
                value={digits ? Number(digits).toLocaleString("id-ID") : ""}
                onChange={(e) => setDigits(e.target.value.replace(/\D/g, ""))}
                required
                placeholder="5.000.000"
                className={inputClass}
              />
            </div>
          </div>

          {error && <p className="text-sm font-medium text-[#FF3B30]">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-2xl bg-[#007AFF] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? "Menyimpan..." : "Simpan Aset"}
          </button>
        </form>
      </div>
    </div>
  );
}
