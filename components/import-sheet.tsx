"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Upload, X } from "lucide-react";
import { todayLocal, type TxType, type Wallet } from "@/lib/store";

interface ParsedRow {
  date: string;
  note: string;
  amount: number;
  type: TxType;
  category: string;
}

function guessCategory(note: string, type: TxType): string {
  const n = note.toLowerCase();
  if (type === "income") {
    if (n.includes("gaji") || n.includes("salary")) return "Gaji";
    if (n.includes("bonus")) return "Bonus";
    if (n.includes("dividen") || n.includes("bunga")) return "Investasi";
    return "Lainnya";
  }
  if (n.includes("makan") || n.includes("kopi") || n.includes("resto") || n.includes("gofood") || n.includes("grabfood")) return "Makan";
  if (n.includes("ojek") || n.includes("gojek") || n.includes("grab") || n.includes("bensin") || n.includes("parkir") || n.includes("tol")) return "Transportasi";
  if (n.includes("listrik") || n.includes("pln") || n.includes("wifi") || n.includes("pulsa") || n.includes("air")) return "Tagihan";
  if (n.includes("shopee") || n.includes("tokopedia") || n.includes("indomaret") || n.includes("alfamart")) return "Belanja";
  if (n.includes("netflix") || n.includes("spotify") || n.includes("bioskop")) return "Hiburan";
  if (n.includes("apotek") || n.includes("dokter") || n.includes("obat")) return "Kesehatan";
  return "Lainnya";
}

function parseLines(raw: string): ParsedRow[] {
  const rows: ParsedRow[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const parts = trimmed.split(/[;,]/).map((s) => s.trim());
    if (parts.length < 2) continue;

    let date = todayLocal();
    let note = "";
    let amount = 0;
    let type: TxType = "expense";

    if (/^\d{4}-\d{2}-\d{2}$/.test(parts[0])) {
      date = parts[0];
      note = parts[1] ?? "Impor CSV";
      amount = Number(String(parts[2] ?? "0").replace(/\D/g, ""));
      if (parts[3]?.toLowerCase() === "income" || parts[3]?.toLowerCase() === "masuk") type = "income";
    } else {
      note = parts[0];
      amount = Number(String(parts[1] ?? "0").replace(/\D/g, ""));
      if (parts[2]?.toLowerCase() === "income" || parts[2]?.toLowerCase() === "masuk") type = "income";
    }

    if (amount > 0) {
      rows.push({ date, note: note.slice(0, 255), amount, type, category: guessCategory(note, type) });
    }
  }
  return rows;
}

/** Modal Impor CSV / Mutasi Bank cepat. */
export function ImportSheet({
  wallets,
  onImport,
  onClose,
}: {
  wallets: Wallet[];
  onImport: (rows: ParsedRow[], walletId: string | null) => Promise<void>;
  onClose: () => void;
}) {
  const [text, setText] = useState("");
  const [walletId, setWalletId] = useState<string | null>(wallets[0]?.id ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const preview = parseLines(text);

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setText(String(reader.result ?? ""));
    reader.readAsText(file);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (preview.length === 0) return setError("Tidak ada baris transaksi valid yang terdeteksi.");
    setError(null);
    setBusy(true);
    await onImport(preview, walletId);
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
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#007AFF]/10 text-[#007AFF]">
              <Upload className="h-4 w-4" />
            </span>
            <h2 className="text-lg font-bold tracking-tight">Impor CSV / Mutasi</h2>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[#007AFF]/50 bg-[#007AFF]/5 py-3 text-xs font-semibold text-[#007AFF] transition hover:bg-[#007AFF]/10">
            <Upload className="h-4 w-4" />
            <span>Pilih file .CSV / .TXT</span>
            <input type="file" accept=".csv,.txt" onChange={handleFile} className="hidden" />
          </label>

          <div>
            <p className="mb-1.5 text-xs font-medium text-[#8e8e93]">Atau tempel daftar (format: YYYY-MM-DD, Catatan, Nominal)</p>
            <textarea
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={"2026-12-28, Kopi Kenangan, 25000\n2026-12-28, Gaji Bulanan, 8500000, income"}
              className={inputClass}
            />
          </div>

          {wallets.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Masukkan ke Akun</label>
              <select value={walletId ?? ""} onChange={(e) => setWalletId(e.target.value || null)} className={inputClass}>
                <option value="">Umum</option>
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {preview.length > 0 && (
            <p className="text-xs font-semibold text-[#248A3D]">
              ✓ {preview.length} transaksi siap diimpor (kategori terdeteksi otomatis).
            </p>
          )}

          {error && <p className="text-sm font-medium text-[#FF3B30]">{error}</p>}

          <button
            type="submit"
            disabled={busy || preview.length === 0}
            className="w-full rounded-2xl bg-[#007AFF] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? "Mengimpor..." : `Impor ${preview.length} Transaksi`}
          </button>
        </form>
      </div>
    </div>
  );
}
