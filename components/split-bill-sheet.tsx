"use client";

import { useState, type FormEvent } from "react";
import { Users, X } from "lucide-react";
import { formatIDR, todayLocal, type Wallet } from "@/lib/store";

interface Props {
  wallets: Wallet[];
  onSubmit: (payload: {
    title: string;
    totalAmount: number;
    friends: string[];
    walletId: string | null;
    date: string;
  }) => Promise<void>;
  onClose: () => void;
}

/** Modal Split Bill (Patungan): bagi rata tagihan & catat piutang teman otomatis. */
export function SplitBillSheet({ wallets, onSubmit, onClose }: Props) {
  const [title, setTitle] = useState("");
  const [digits, setDigits] = useState("");
  const [friendsText, setFriendsText] = useState("");
  const [walletId, setWalletId] = useState<string | null>(wallets[0]?.id ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const friends = friendsText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const totalAmount = Number(digits) || 0;
  const peopleCount = friends.length + 1;
  const perPerson = peopleCount > 0 ? Math.round(totalAmount / peopleCount) : 0;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim()) return setError("Nama tagihan wajib diisi.");
    if (!totalAmount) return setError("Masukkan total tagihan yang valid.");
    if (friends.length === 0) return setError("Masukkan minimal 1 nama teman (pisahkan dengan koma).");
    setError(null);
    setBusy(true);
    await onSubmit({
      title: title.trim(),
      totalAmount,
      friends,
      walletId,
      date: todayLocal(),
    });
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
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#5856D6]/12 text-[#5856D6]">
              <Users className="h-4 w-4" />
            </span>
            <h2 className="text-lg font-bold tracking-tight">Split Bill (Patungan)</h2>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Keterangan</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Misal: Makan malam, Nonton" className={inputClass} />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Total Tagihan (Rp)</label>
            <input
              inputMode="numeric"
              value={digits ? Number(digits).toLocaleString("id-ID") : ""}
              onChange={(e) => setDigits(e.target.value.replace(/\D/g, ""))}
              required
              placeholder="300.000"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Nama Teman (pisahkan koma)</label>
            <input
              value={friendsText}
              onChange={(e) => setFriendsText(e.target.value)}
              required
              placeholder="Budi, Ani, Dimas"
              className={inputClass}
            />
          </div>

          {wallets.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Dibayar Pakai</label>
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

          {totalAmount > 0 && (
            <div className="rounded-2xl bg-[#f2f2f7] p-3.5 text-xs">
              <div className="flex justify-between text-[#8e8e93]">
                <span>Total orang (termasuk Anda)</span>
                <span className="font-semibold text-[#1c1c1e]">{peopleCount} orang</span>
              </div>
              <div className="mt-1.5 flex justify-between text-sm font-bold text-[#007AFF]">
                <span>Patungan per orang</span>
                <span className="tabular-nums">{formatIDR(perPerson)}</span>
              </div>
              <p className="mt-1.5 text-[11px] text-[#8e8e93]">
                Bagian Anda dicatat sebagai pengeluaran, bagian {friends.length} teman dicatat ke Piutang.
              </p>
            </div>
          )}

          {error && <p className="text-sm font-medium text-[#FF3B30]">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-2xl bg-[#007AFF] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? "Memproses..." : "Bagi Rata & Catat"}
          </button>
        </form>
      </div>
    </div>
  );
}
