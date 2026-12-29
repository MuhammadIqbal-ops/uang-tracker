"use client";

import { useState, type FormEvent } from "react";
import { PiggyBank, Plus, Sparkles, Trash2, X } from "lucide-react";
import { formatDate, formatIDR, todayLocal, type Goal } from "@/lib/store";

/** Daftar Target Menabung (Savings Goals) bergaya Apple Card. */
export function GoalsSection({
  goals,
  onAddGoal,
  onTopup,
  onDelete,
}: {
  goals: Goal[];
  onAddGoal: () => void;
  onTopup: (goal: Goal) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#1c1c1e]">Target Menabung</h2>
          <p className="text-xs text-[#8e8e93]">Sisihkan dana untuk tujuan finansial Anda.</p>
        </div>
        <button
          onClick={onAddGoal}
          className="inline-flex items-center gap-1 rounded-full bg-[#007AFF]/10 px-3 py-1.5 text-xs font-semibold text-[#007AFF] transition hover:bg-[#007AFF]/15"
        >
          <Plus className="h-3.5 w-3.5" />
          Target Baru
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="surface flex flex-col items-center gap-2 rounded-[22px] px-4 py-8 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#34C759]/12 text-[#248A3D]">
            <PiggyBank className="h-5 w-5" />
          </span>
          <p className="text-sm font-semibold text-[#1c1c1e]">Belum ada target tabungan</p>
          <p className="text-xs text-[#8e8e93]">Misal: Dana Darurat, Liburan, atau Gadget Baru.</p>
          <button
            onClick={onAddGoal}
            className="mt-1 rounded-full bg-[#007AFF] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
          >
            Buat Target Pertama
          </button>
        </div>
      ) : (
        <ul className="stagger-children space-y-3">
          {goals.map((g) => {
            const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.savedAmount / g.targetAmount) * 100)) : 0;
            const done = g.savedAmount >= g.targetAmount;
            const remaining = Math.max(0, g.targetAmount - g.savedAmount);

            let paceText: string | null = null;
            let paceBadge: { label: string; cls: string } | null = null;
            if (!done && g.deadline) {
              const daysLeft = Math.ceil(
                (new Date(g.deadline).getTime() - new Date(todayLocal()).getTime()) / 86400000,
              );
              if (daysLeft <= 0) {
                paceText = "Target tanggal sudah terlewat";
                paceBadge = { label: "Lewat Deadline", cls: "bg-[#FF3B30]/12 text-[#FF3B30]" };
              } else {
                const daily = Math.ceil(remaining / daysLeft);
                const weekly = Math.ceil(remaining / Math.max(1, daysLeft / 7));
                paceText = `Sisihkan ${formatIDR(daily)}/hari (${formatIDR(weekly)}/mgg) · ${daysLeft} hari lagi`;
                paceBadge =
                  daysLeft <= 7 && pct < 75
                    ? { label: "Perlu Dikebut", cls: "bg-[#FF9500]/15 text-[#C93400]" }
                    : { label: "On Track", cls: "bg-[#34C759]/12 text-[#248A3D]" };
              }
            }

            return (
              <li key={g.id} className="surface rounded-[22px] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2.5 sm:flex-nowrap">
                  <div className="flex min-w-0 flex-1 basis-52 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                        done ? "bg-[#34C759]/15 text-[#248A3D]" : "bg-[#007AFF]/10 text-[#007AFF]"
                      }`}
                    >
                      {done ? <Sparkles className="h-5 w-5" /> : <PiggyBank className="h-5 w-5" />}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-sm font-semibold text-[#1c1c1e]">{g.name}</p>
                        {paceBadge && (
                          <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${paceBadge.cls}`}>
                            {paceBadge.label}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#8e8e93] tabular-nums">
                        {formatIDR(g.savedAmount)} dari {formatIDR(g.targetAmount)}
                        {g.deadline ? ` · ${formatDate(g.deadline)}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="ml-auto flex shrink-0 items-center gap-1.5">
                    {!done && (
                      <button
                        onClick={() => onTopup(g)}
                        className="rounded-full bg-[#34C759]/15 px-3 py-1.5 text-xs font-semibold text-[#248A3D] transition hover:bg-[#34C759]/25"
                      >
                        + Nabung
                      </button>
                    )}
                    <button
                      onClick={() => onDelete(g.id)}
                      aria-label={`Hapus ${g.name}`}
                      className="rounded-full p-1.5 text-[#8e8e93] transition hover:bg-[#FF3B30]/10 hover:text-[#FF3B30]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2.5">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#f2f2f7]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${done ? "bg-[#34C759]" : "bg-[#007AFF]"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-[#1c1c1e] tabular-nums">{pct}%</span>
                </div>

                {done ? (
                  <p className="mt-2 text-xs font-semibold text-[#248A3D]">Target tercapai!</p>
                ) : (
                  <div className="mt-1.5 space-y-0.5">
                    <p className="text-[11px] text-[#8e8e93] tabular-nums">Kurang {formatIDR(remaining)}</p>
                    {paceText && <p className="text-[11px] font-medium text-[#007AFF] tabular-nums">{paceText}</p>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** Modal untuk membuat Target Menabung baru. */
export function GoalSheet({
  onSubmit,
  onClose,
}: {
  onSubmit: (payload: { name: string; targetAmount: number; savedAmount: number; deadline: string | null }) => Promise<void>;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [targetDigits, setTargetDigits] = useState("");
  const [savedDigits, setSavedDigits] = useState("");
  const [deadline, setDeadline] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const targetAmount = Number(targetDigits);
    if (!name.trim()) return setError("Nama target wajib diisi.");
    if (!targetAmount) return setError("Masukkan target nominal yang valid.");
    setError(null);
    setBusy(true);
    await onSubmit({
      name: name.trim(),
      targetAmount,
      savedAmount: Number(savedDigits) || 0,
      deadline: deadline || null,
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
          <h2 className="text-lg font-bold tracking-tight">Target Menabung Baru</h2>
          <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Nama Target</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              required
              placeholder="Misal: Dana Darurat, Liburan Bali"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Target (Rp)</label>
              <input
                inputMode="numeric"
                value={targetDigits ? Number(targetDigits).toLocaleString("id-ID") : ""}
                onChange={(e) => setTargetDigits(e.target.value.replace(/\D/g, ""))}
                placeholder="10.000.000"
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Tabungan Awal (Rp)</label>
              <input
                inputMode="numeric"
                value={savedDigits ? Number(savedDigits).toLocaleString("id-ID") : ""}
                onChange={(e) => setSavedDigits(e.target.value.replace(/\D/g, ""))}
                placeholder="0"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Target Tanggal (Opsional)</label>
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className={inputClass} />
          </div>

          {error && <p className="text-sm font-medium text-[#FF3B30]">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-2xl bg-[#007AFF] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? "Menyimpan..." : "Simpan Target"}
          </button>
        </form>
      </div>
    </div>
  );
}

/** Modal cepat untuk menambah tabungan ke target yang sudah ada. */
export function TopupGoalSheet({
  goal,
  onSubmit,
  onClose,
}: {
  goal: Goal;
  onSubmit: (addAmount: number) => Promise<void>;
  onClose: () => void;
}) {
  const [digits, setDigits] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const amount = Number(digits);
    if (!amount) return setError("Masukkan nominal tabungan.");
    setError(null);
    setBusy(true);
    await onSubmit(amount);
    setBusy(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up w-full max-w-sm rounded-t-[2rem] border border-black/[0.06] bg-white p-5 text-[#1c1c1e] shadow-2xl sm:rounded-[2rem] sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight">Nabung ke {goal.name}</h2>
            <p className="text-xs text-[#8e8e93]">Terkumpul {formatIDR(goal.savedAmount)}</p>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-2xl border border-black/[0.06] bg-[#f2f2f7]/60 py-4 text-center">
            <p className="text-xs font-medium text-[#8e8e93]">Nominal Tambahan</p>
            <div className="mt-1 flex items-baseline justify-center gap-1.5 px-4">
              <span className="text-base font-medium text-[#8e8e93]">Rp</span>
              <input
                inputMode="numeric"
                placeholder="0"
                autoFocus
                value={digits ? Number(digits).toLocaleString("id-ID") : ""}
                onChange={(e) => setDigits(e.target.value.replace(/\D/g, ""))}
                className="w-full min-w-0 max-w-[12rem] bg-transparent text-center text-3xl font-bold tabular-nums text-[#1c1c1e] outline-none placeholder:text-[#c7c7cc]"
              />
            </div>
          </div>

          <div className="flex justify-center gap-2">
            {[50000, 100000, 500000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setDigits(String(preset))}
                className="rounded-full bg-[#f2f2f7] px-3 py-1.5 text-xs font-semibold text-[#1c1c1e] transition hover:bg-[#e5e5ea]"
              >
                +{preset / 1000}rb
              </button>
            ))}
          </div>

          {error && <p className="text-sm font-medium text-[#FF3B30]">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-2xl bg-[#34C759] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#34C759]/25 transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? "Menyimpan..." : "Simpan Tabungan"}
          </button>
        </form>
      </div>
    </div>
  );
}
