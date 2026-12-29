"use client";

import { useState } from "react";
import { Delete, Lock, ShieldCheck, X } from "lucide-react";

/** Layar kunci PIN 4 digit bergaya iOS Lock Screen. */
export function PinLockScreen({
  expectedPin,
  onUnlock,
}: {
  expectedPin: string;
  onUnlock: () => void;
}) {
  const [digits, setDigits] = useState("");
  const [shake, setShake] = useState(false);

  function press(num: string) {
    if (digits.length >= 4) return;
    const next = digits + num;
    setDigits(next);
    if (next.length === 4) {
      if (next === expectedPin) {
        setTimeout(onUnlock, 120);
      } else {
        setShake(true);
        setTimeout(() => {
          setShake(false);
          setDigits("");
        }, 450);
      }
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#f2f2f7] px-6 text-[#1c1c1e]">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#007AFF]/12 text-[#007AFF]">
        <Lock className="h-6 w-6" />
      </span>
      <h1 className="mt-4 text-lg font-bold tracking-tight">Masukkan PIN Uang Tracker</h1>
      <p className="mt-1 text-xs text-[#8e8e93]">
        {shake ? "PIN salah, coba lagi" : "Masukkan 4 digit PIN Anda"}
      </p>

      <div className={`mt-6 flex gap-3.5 ${shake ? "animate-bounce" : ""}`}>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-3.5 w-3.5 rounded-full border transition-all ${
              i < digits.length
                ? "scale-110 border-[#007AFF] bg-[#007AFF]"
                : "border-[#c7c7cc] bg-transparent"
            }`}
          />
        ))}
      </div>

      <div className="mt-8 grid w-full max-w-[16.5rem] grid-cols-3 gap-3.5">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => press(n)}
            className="surface flex h-16 w-16 items-center justify-center justify-self-center rounded-full text-xl font-semibold transition active:scale-90"
          >
            {n}
          </button>
        ))}
        <div />
        <button
          type="button"
          onClick={() => press("0")}
          className="surface flex h-16 w-16 items-center justify-center justify-self-center rounded-full text-xl font-semibold transition active:scale-90"
        >
          0
        </button>
        <button
          type="button"
          onClick={() => setDigits((d) => d.slice(0, -1))}
          aria-label="Hapus digit"
          className="flex h-16 w-16 items-center justify-center justify-self-center rounded-full text-[#8e8e93] transition hover:text-[#1c1c1e] active:scale-90"
        >
          <Delete className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

/** Modal untuk mengatur atau menonaktifkan PIN 4 digit. */
export function PinSetupSheet({
  hasPin,
  onSavePin,
  onRemovePin,
  onClose,
}: {
  hasPin: boolean;
  onSavePin: (pin: string) => void;
  onRemovePin: () => void;
  onClose: () => void;
}) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSave() {
    if (!/^\d{4}$/.test(pin)) return setError("PIN harus 4 digit angka.");
    onSavePin(pin);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up w-full max-w-sm rounded-t-[2rem] border border-black/[0.06] bg-white p-5 text-[#1c1c1e] shadow-2xl sm:rounded-[2rem] sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#007AFF]/10 text-[#007AFF]">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <h2 className="text-lg font-bold tracking-tight">Kunci Aplikasi (PIN)</h2>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-[#8e8e93]">
          {hasPin
            ? "PIN 4 digit saat ini aktif di perangkat ini. Anda bisa mengganti atau menonaktifkannya."
            : "Aktifkan PIN 4 digit agar aplikasi terkunci setiap kali dibuka."}
        </p>

        <input
          type="password"
          inputMode="numeric"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
          placeholder="Masukkan 4 digit PIN baru"
          className="mt-4 w-full rounded-2xl border border-black/[0.08] bg-[#f2f2f7] px-4 py-3 text-center text-lg font-bold tracking-[0.5em] text-[#1c1c1e] outline-none focus:border-[#007AFF] focus:bg-white"
        />

        {error && <p className="mt-2 text-xs font-medium text-[#FF3B30]">{error}</p>}

        <div className="mt-4 flex gap-2.5">
          {hasPin && (
            <button
              type="button"
              onClick={() => {
                onRemovePin();
                onClose();
              }}
              className="rounded-2xl border border-[#FF3B30]/30 bg-[#FF3B30]/10 px-4 py-3 text-xs font-semibold text-[#FF3B30] transition hover:bg-[#FF3B30]/15"
            >
              Nonaktifkan
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 rounded-2xl bg-[#007AFF] py-3 text-sm font-semibold text-white shadow-md shadow-[#007AFF]/25 transition hover:brightness-110"
          >
            Simpan PIN
          </button>
        </div>
      </div>
    </div>
  );
}
