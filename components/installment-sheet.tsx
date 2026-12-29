"use client";

import { useState } from "react";
import { CalendarClock, Percent, X } from "lucide-react";
import { formatIDR } from "@/lib/store";

interface Props {
  onCreateRecurring: (title: string, monthlyAmount: number) => Promise<void>;
  onClose: () => void;
}

/** Kalkulator Cicilan / Kredit (DP, Tenor, Bunga) dengan tombol simpan ke Tagihan Rutin. */
export function InstallmentSheet({ onCreateRecurring, onClose }: Props) {
  const [title, setTitle] = useState("");
  const [priceDigits, setPriceDigits] = useState("10000000");
  const [dpDigits, setDpDigits] = useState("2000000");
  const [months, setMonths] = useState(12);
  const [ratePct, setRatePct] = useState("1.5");
  const [busy, setBusy] = useState(false);

  const price = Number(priceDigits) || 0;
  const dp = Math.min(price, Number(dpDigits) || 0);
  const principal = Math.max(0, price - dp);
  const monthlyRate = Math.max(0, Number(ratePct) || 0) / 100;
  const totalInterest = Math.round(principal * monthlyRate * months);
  const totalPayable = principal + totalInterest;
  const monthlyInstallment = months > 0 ? Math.ceil(totalPayable / months) : 0;

  async function handleSaveRecurring() {
    if (monthlyInstallment <= 0) return;
    setBusy(true);
    await onCreateRecurring(title.trim() || "Cicilan", monthlyInstallment);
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
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#5856D6]/12 text-[#5856D6]">
              <Percent className="h-4 w-4" />
            </span>
            <h2 className="text-lg font-bold tracking-tight">Simulasi Cicilan</h2>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#8e8e93]">Nama Barang / Kredit</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Misal: Cicilan Motor, HP, KPR" className={inputClass} />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#8e8e93]">Harga (Rp)</label>
              <input
                inputMode="numeric"
                value={priceDigits ? Number(priceDigits).toLocaleString("id-ID") : ""}
                onChange={(e) => setPriceDigits(e.target.value.replace(/\D/g, ""))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#8e8e93]">Uang Muka / DP (Rp)</label>
              <input
                inputMode="numeric"
                value={dpDigits ? Number(dpDigits).toLocaleString("id-ID") : ""}
                onChange={(e) => setDpDigits(e.target.value.replace(/\D/g, ""))}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#8e8e93]">Tenor (Bulan)</label>
              <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className={inputClass}>
                {[3, 6, 12, 18, 24, 36].map((m) => (
                  <option key={m} value={m}>
                    {m} bulan
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#8e8e93]">Bunga Flat (%/bln)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="20"
                value={ratePct}
                onChange={(e) => setRatePct(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#f2f2f7]/80 p-4">
            <p className="text-[11px] font-medium text-[#8e8e93]">Estimasi Cicilan per Bulan</p>
            <p className="mt-0.5 text-2xl font-bold text-[#007AFF] tabular-nums">{formatIDR(monthlyInstallment)}</p>
            <div className="mt-2.5 flex justify-between border-t border-black/[0.06] pt-2.5 text-[11px] text-[#636366]">
              <span>Pokok: {formatIDR(principal)}</span>
              <span>Total Bunga: {formatIDR(totalInterest)}</span>
            </div>
          </div>

          {monthlyInstallment > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={handleSaveRecurring}
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[#007AFF] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
            >
              <CalendarClock className="h-4 w-4" />
              {busy ? "Menyimpan..." : "Jadikan Tagihan Rutin"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
