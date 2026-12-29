"use client";

import { useState, type FormEvent } from "react";
import { ArrowRightLeft, X } from "lucide-react";
import { BankLogo } from "@/components/bank-logo";
import { formatIDR, todayLocal, type Wallet } from "@/lib/store";

interface Props {
  wallets: Wallet[];
  onSubmit: (payload: {
    fromWalletId: string;
    toWalletId: string;
    amount: number;
    date: string;
    note: string;
  }) => Promise<void>;
  onClose: () => void;
}

/** Sheet transfer saldo antar rekening bank dan e-wallet. */
export function TransferSheet({ wallets, onSubmit, onClose }: Props) {
  const [fromId, setFromId] = useState(wallets[0]?.id ?? "");
  const [toId, setToId] = useState(wallets[1]?.id ?? wallets[0]?.id ?? "");
  const [digits, setDigits] = useState("");
  const [date, setDate] = useState(todayLocal());
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function swapWallets() {
    setFromId(toId);
    setToId(fromId);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const amount = Number(digits);
    if (!fromId || !toId) return setError("Pilih dompet asal dan tujuan.");
    if (fromId === toId) return setError("Dompet asal dan tujuan tidak boleh sama.");
    if (!amount) return setError("Masukkan nominal transfer yang valid.");
    setError(null);
    setBusy(true);
    await onSubmit({ fromWalletId: fromId, toWalletId: toId, amount, date, note: note.trim() });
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
          <h2 className="text-lg font-bold tracking-tight text-[#1c1c1e]">Transfer Antar Akun</h2>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] transition hover:bg-[#e5e5ea] hover:text-[#1c1c1e]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-2xl border border-black/[0.06] bg-[#f2f2f7]/70 p-3">
            <div className="space-y-2.5">
              <div>
                <p className="mb-1.5 text-[11px] font-medium text-[#8e8e93]">Dari Rekening / E-Wallet</p>
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
                  {wallets.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setFromId(w.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition ${
                        fromId === w.id
                          ? "border-[#007AFF] bg-[#007AFF]/10 text-[#007AFF]"
                          : "border-black/[0.06] bg-white text-[#1c1c1e]"
                      }`}
                    >
                      <BankLogo provider={w.provider} className="h-4 w-4 rounded-[4px]" />
                      <span>{w.name}</span>
                      <span className="text-[10px] font-normal opacity-70">{formatIDR(w.balance)}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={swapWallets}
                  aria-label="Tukar asal dan tujuan"
                  className="rounded-full border border-black/[0.08] bg-white p-1.5 text-[#007AFF] shadow-sm transition hover:scale-105 active:scale-95"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                </button>
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-medium text-[#8e8e93]">Ke Rekening / E-Wallet</p>
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
                  {wallets.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setToId(w.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition ${
                        toId === w.id
                          ? "border-[#34C759] bg-[#34C759]/12 text-[#248A3D]"
                          : "border-black/[0.06] bg-white text-[#1c1c1e]"
                      }`}
                    >
                      <BankLogo provider={w.provider} className="h-4 w-4 rounded-[4px]" />
                      <span>{w.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-black/[0.06] bg-[#f2f2f7]/60 py-4 text-center">
            <p className="text-xs font-medium text-[#8e8e93]">Nominal Transfer</p>
            <div className="mt-1 flex items-baseline justify-center gap-1.5 px-4">
              <span className="text-base font-medium text-[#8e8e93]">Rp</span>
              <input
                inputMode="numeric"
                placeholder="0"
                value={digits ? Number(digits).toLocaleString("id-ID") : ""}
                onChange={(e) => setDigits(e.target.value.replace(/\D/g, ""))}
                className="w-full min-w-0 max-w-[14rem] bg-transparent text-center text-3xl font-bold tabular-nums text-[#1c1c1e] outline-none placeholder:text-[#c7c7cc]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-medium text-[#8e8e93]">Tanggal</p>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} required />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-medium text-[#8e8e93]">Catatan</p>
              <input
                placeholder="Misal: Topup GoPay"
                value={note}
                maxLength={120}
                onChange={(e) => setNote(e.target.value)}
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
            {busy ? "Memproses..." : "Transfer Sekarang"}
          </button>
        </form>
      </div>
    </div>
  );
}
