"use client";

import { useState } from "react";
import { PiggyBank, Split, X } from "lucide-react";
import { formatIDR } from "@/lib/store";

interface Props {
  onSaveSavingsGoal: (amount: number) => Promise<void>;
  onClose: () => void;
}

/** Pembagi Gaji Otomatis (Payday 50/30/20 Rule). */
export function PaydaySheet({ onSaveSavingsGoal, onClose }: Props) {
  const [digits, setDigits] = useState("8000000");
  const [needsPct, setNeedsPct] = useState(50);
  const [wantsPct, setWantsPct] = useState(30);
  const savePct = Math.max(0, 100 - needsPct - wantsPct);

  const salary = Number(digits) || 0;
  const needsAmount = Math.round((salary * needsPct) / 100);
  const wantsAmount = Math.round((salary * wantsPct) / 100);
  const saveAmount = Math.max(0, salary - needsAmount - wantsAmount);

  function applyPreset(n: number, w: number) {
    setNeedsPct(n);
    setWantsPct(w);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] border border-black/[0.06] bg-white p-5 text-[#1c1c1e] shadow-2xl sm:rounded-[2rem] sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#34C759]/12 text-[#248A3D]">
              <Split className="h-4 w-4" />
            </span>
            <h2 className="text-lg font-bold tracking-tight">Bagi Gaji (Payday)</h2>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-black/[0.06] bg-[#f2f2f7]/60 py-3.5 text-center">
            <p className="text-xs font-medium text-[#8e8e93]">Nominal Pemasukan / Gaji</p>
            <div className="mt-1 flex items-baseline justify-center gap-1.5 px-4">
              <span className="text-base font-medium text-[#8e8e93]">Rp</span>
              <input
                inputMode="numeric"
                value={digits ? Number(digits).toLocaleString("id-ID") : ""}
                onChange={(e) => setDigits(e.target.value.replace(/\D/g, ""))}
                className="w-full min-w-0 max-w-[14rem] bg-transparent text-center text-3xl font-bold tabular-nums text-[#1c1c1e] outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {[
              { label: "50 / 30 / 20 (Standar)", n: 50, w: 30 },
              { label: "40 / 20 / 40 (Nabung Ekstra)", n: 40, w: 20 },
              { label: "60 / 20 / 20 (Keluarga)", n: 60, w: 20 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p.n, p.w)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                  needsPct === p.n && wantsPct === p.w
                    ? "bg-[#1c1c1e] text-white"
                    : "bg-[#f2f2f7] text-[#1c1c1e] hover:bg-[#e5e5ea]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between rounded-2xl bg-[#007AFF]/10 px-4 py-3">
              <div>
                <p className="text-xs font-bold text-[#007AFF]">Kebutuhan Pokok ({needsPct}%)</p>
                <p className="text-[11px] text-[#636366]">Makan, tagihan, transport, kos</p>
              </div>
              <p className="text-sm font-bold text-[#1c1c1e] tabular-nums">{formatIDR(needsAmount)}</p>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-[#FF9500]/12 px-4 py-3">
              <div>
                <p className="text-xs font-bold text-[#C93400]">Keinginan ({wantsPct}%)</p>
                <p className="text-[11px] text-[#636366]">Hiburan, nongkrong, belanja</p>
              </div>
              <p className="text-sm font-bold text-[#1c1c1e] tabular-nums">{formatIDR(wantsAmount)}</p>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-[#34C759]/12 px-4 py-3">
              <div>
                <p className="text-xs font-bold text-[#248A3D]">Tabungan &amp; Investasi ({savePct}%)</p>
                <p className="text-[11px] text-[#636366]">Dana darurat, reksadana, target</p>
              </div>
              <p className="text-sm font-bold text-[#1c1c1e] tabular-nums">{formatIDR(saveAmount)}</p>
            </div>
          </div>

          {saveAmount > 0 && (
            <button
              type="button"
              onClick={async () => {
                await onSaveSavingsGoal(saveAmount);
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#34C759] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#34C759]/25 transition hover:brightness-105 active:scale-[0.99]"
            >
              <PiggyBank className="h-4 w-4" />
              Buat Target Tabungan ({formatIDR(saveAmount)})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
