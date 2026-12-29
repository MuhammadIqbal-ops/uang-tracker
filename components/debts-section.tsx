"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Circle, HandCoins, Plus, Trash2, X } from "lucide-react";
import { formatDate, formatIDR, type DebtItem } from "@/lib/store";

/** Daftar Catatan Hutang & Piutang bergaya iOS. */
export function DebtsSection({
  debts,
  onAdd,
  onTogglePaid,
  onDelete,
}: {
  debts: DebtItem[];
  onAdd: () => void;
  onTogglePaid: (item: DebtItem) => void;
  onDelete: (id: string) => void;
}) {
  const unpaidDebt = debts.filter((d) => d.kind === "debt" && !d.paid).reduce((s, d) => s + d.amount, 0);
  const unpaidRec = debts.filter((d) => d.kind === "receivable" && !d.paid).reduce((s, d) => s + d.amount, 0);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[#1c1c1e]">Hutang &amp; Piutang</h2>
          <p className="truncate text-xs text-[#8e8e93]">
            Hutang {formatIDR(unpaidDebt)} · Piutang {formatIDR(unpaidRec)}
          </p>
        </div>
        <button
          onClick={onAdd}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#007AFF]/10 px-3 py-1.5 text-xs font-semibold text-[#007AFF] transition hover:bg-[#007AFF]/15"
        >
          <Plus className="h-3.5 w-3.5" />
          Catat
        </button>
      </div>

      {debts.length === 0 ? (
        <div className="surface flex items-center justify-between gap-3 rounded-[22px] p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FF9500]/12 text-[#C93400]">
              <HandCoins className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#1c1c1e]">Tidak ada hutang/piutang</p>
              <p className="text-xs text-[#8e8e93]">Catat pinjaman teman atau cicilan agar tidak lupa.</p>
            </div>
          </div>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {debts.map((d) => {
            const isDebt = d.kind === "debt";
            return (
              <li
                key={d.id}
                className={`surface flex flex-wrap items-center justify-between gap-2.5 rounded-[20px] p-3.5 transition sm:flex-nowrap ${d.paid ? "opacity-60" : ""}`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <button
                    onClick={() => onTogglePaid(d)}
                    aria-label={d.paid ? "Tandai belum lunas" : "Tandai lunas"}
                    className="shrink-0 text-[#007AFF] transition hover:scale-110"
                  >
                    {d.paid ? (
                      <CheckCircle2 className="h-5 w-5 text-[#34C759]" />
                    ) : (
                      <Circle className="h-5 w-5 text-[#c7c7cc]" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className={`truncate text-sm font-semibold text-[#1c1c1e] ${d.paid ? "line-through" : ""}`}>
                        {d.person}
                      </p>
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                          isDebt ? "bg-[#FF3B30]/10 text-[#FF3B30]" : "bg-[#34C759]/12 text-[#248A3D]"
                        }`}
                      >
                        {isDebt ? "Hutang" : "Piutang"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#8e8e93]">
                      {d.note || (d.paid ? "Sudah lunas" : "Belum lunas")}
                      {d.dueDate ? ` · Jatuh tempo ${formatDate(d.dueDate)}` : ""}
                    </p>
                  </div>
                </div>

                <div className="ml-auto flex shrink-0 items-center gap-1.5">
                  <p className={`text-sm font-bold tabular-nums ${isDebt ? "text-[#FF3B30]" : "text-[#248A3D]"}`}>
                    {formatIDR(d.amount)}
                  </p>
                  <button
                    onClick={() => onDelete(d.id)}
                    aria-label="Hapus catatan"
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

/** Modal untuk mencatat Hutang atau Piutang baru. */
export function DebtSheet({
  onSubmit,
  onClose,
}: {
  onSubmit: (payload: { kind: "debt" | "receivable"; person: string; amount: number; dueDate: string | null; note: string }) => Promise<void>;
  onClose: () => void;
}) {
  const [kind, setKind] = useState<"debt" | "receivable">("debt");
  const [person, setPerson] = useState("");
  const [digits, setDigits] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const amount = Number(digits);
    if (!person.trim()) return setError("Nama pihak wajib diisi.");
    if (!amount) return setError("Masukkan nominal yang valid.");
    setError(null);
    setBusy(true);
    await onSubmit({ kind, person: person.trim(), amount, dueDate: dueDate || null, note: note.trim() });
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
          <h2 className="text-lg font-bold tracking-tight">Catat Hutang / Piutang</h2>
          <button onClick={onClose} aria-label="Tutup" className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] hover:text-[#1c1c1e]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#f2f2f7] p-1">
            {(["debt", "receivable"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={`rounded-xl py-2.5 text-sm font-semibold transition ${
                  kind === k ? "bg-[#1c1c1e] text-white shadow-sm" : "text-[#8e8e93] hover:text-[#1c1c1e]"
                }`}
              >
                {k === "debt" ? "Saya Berhutang" : "Orang Berhutang"}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Nama Orang / Pihak</label>
              <input value={person} onChange={(e) => setPerson(e.target.value)} required maxLength={80} placeholder="Misal: Budi" className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Nominal (Rp)</label>
              <input
                inputMode="numeric"
                value={digits ? Number(digits).toLocaleString("id-ID") : ""}
                onChange={(e) => setDigits(e.target.value.replace(/\D/g, ""))}
                required
                placeholder="250.000"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Jatuh Tempo (Opsional)</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8e8e93]">Catatan</label>
              <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={255} placeholder="Opsional" className={inputClass} />
            </div>
          </div>

          {error && <p className="text-sm font-medium text-[#FF3B30]">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-2xl bg-[#007AFF] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? "Menyimpan..." : "Simpan Catatan"}
          </button>
        </form>
      </div>
    </div>
  );
}
