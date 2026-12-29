"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Flame, RotateCcw } from "lucide-react";
import { formatIDR, type Goal } from "@/lib/store";

type ChallengeMode = "30d" | "52w";

const CHALLENGE_30D = [
  10000, 15000, 20000, 25000, 30000, 50000,
  10000, 15000, 20000, 25000, 30000, 50000,
  10000, 15000, 20000, 25000, 30000, 50000,
  10000, 15000, 20000, 25000, 30000, 50000,
  15000, 20000, 25000, 30000, 40000, 50000,
];

const CHALLENGE_52W = Array.from({ length: 52 }, (_, i) => (i + 1) * 10000);

function formatCompact(amount: number): string {
  if (amount >= 1000000) {
    const jt = amount / 1000000;
    return `${Number.isInteger(jt) ? jt : jt.toFixed(1)}jt`;
  }
  return `${Math.round(amount / 1000)}rb`;
}

/** Widget Tantangan Menabung 30 Hari & 52 Minggu terhubung ke Target Menabung. */
export function SavingsChallenge({
  goals,
  onAddToGoal,
}: {
  goals: Goal[];
  onAddToGoal: (goalId: string, amount: number, goalName: string) => Promise<void>;
}) {
  const [mode, setMode] = useState<ChallengeMode>("30d");
  const [checked30, setChecked30] = useState<number[]>([]);
  const [checked52, setChecked52] = useState<number[]>([]);
  const [goalId, setGoalId] = useState<string>("");
  const [busyIdx, setBusyIdx] = useState<number | null>(null);

  useEffect(() => {
    try {
      const s30 = localStorage.getItem("uang_challenge_30d");
      const s52 = localStorage.getItem("uang_challenge_52w");
      if (s30) setChecked30(JSON.parse(s30));
      if (s52) setChecked52(JSON.parse(s52));
    } catch {
      // Abaikan jika localStorage tidak valid
    }
  }, []);

  useEffect(() => {
    if (!goalId && goals.length > 0) {
      setGoalId(goals[0].id);
    }
  }, [goals, goalId]);

  const boxes = mode === "30d" ? CHALLENGE_30D : CHALLENGE_52W;
  const checked = mode === "30d" ? checked30 : checked52;
  const setChecked = mode === "30d" ? setChecked30 : setChecked52;
  const storageKey = mode === "30d" ? "uang_challenge_30d" : "uang_challenge_52w";

  const { totalTarget, totalSaved } = useMemo(() => {
    const target = boxes.reduce((s, v) => s + v, 0);
    const saved = checked.reduce((s, idx) => s + (boxes[idx] ?? 0), 0);
    return { totalTarget: target, totalSaved: saved };
  }, [boxes, checked]);

  const pct = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;

  async function toggleBox(idx: number) {
    if (busyIdx !== null) return;
    const isChecked = checked.includes(idx);
    const next = isChecked ? checked.filter((i) => i !== idx) : [...checked, idx];
    setChecked(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}

    if (!isChecked && goalId) {
      const goal = goals.find((g) => g.id === goalId);
      if (goal) {
        setBusyIdx(idx);
        await onAddToGoal(goalId, boxes[idx], goal.name);
        setBusyIdx(null);
      }
    }
  }

  function resetChallenge() {
    setChecked([]);
    try {
      localStorage.setItem(storageKey, JSON.stringify([]));
    } catch {}
  }

  return (
    <section className="surface rounded-[24px] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FF9500]/15 text-[#C93400]">
            <Flame className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#1c1c1e]">Tantangan Menabung</h2>
            <p className="text-[11px] text-[#8e8e93]">
              {checked.length}/{boxes.length} kotak · {formatIDR(totalSaved)} dari {formatIDR(totalTarget)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="grid grid-cols-2 rounded-full bg-[#f2f2f7] p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setMode("30d")}
              className={`rounded-full px-2.5 py-1 transition ${
                mode === "30d" ? "bg-white text-[#1c1c1e] shadow-sm" : "text-[#8e8e93]"
              }`}
            >
              30 Hari
            </button>
            <button
              type="button"
              onClick={() => setMode("52w")}
              className={`rounded-full px-2.5 py-1 transition ${
                mode === "52w" ? "bg-white text-[#1c1c1e] shadow-sm" : "text-[#8e8e93]"
              }`}
            >
              52 Minggu
            </button>
          </div>
          {checked.length > 0 && (
            <button
              type="button"
              onClick={resetChallenge}
              aria-label="Reset tantangan"
              title="Reset tantangan"
              className="rounded-full bg-[#f2f2f7] p-1.5 text-[#8e8e93] transition hover:text-[#FF3B30]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#f2f2f7]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#FF9500] to-[#34C759] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {goals.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#f2f2f7]/80 px-3 py-2">
          <span className="text-[11px] font-medium text-[#636366]">Otomatis masuk ke Target:</span>
          <select
            value={goalId}
            onChange={(e) => setGoalId(e.target.value)}
            className="min-w-0 max-w-full rounded-xl border border-black/[0.08] bg-white px-2.5 py-1 text-xs font-semibold text-[#1c1c1e] outline-none"
          >
            <option value="">Tanpa target (checklist saja)</option>
            {goals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="mt-3 grid grid-cols-5 gap-1.5 sm:grid-cols-6">
        {boxes.map((amount, idx) => {
          const done = checked.includes(idx);
          const loading = busyIdx === idx;
          return (
            <button
              key={`${mode}-${idx}`}
              type="button"
              disabled={loading}
              onClick={() => toggleBox(idx)}
              className={`flex flex-col items-center justify-center rounded-xl border py-2 text-[11px] font-bold tabular-nums transition active:scale-95 ${
                done
                  ? "border-[#34C759]/40 bg-[#34C759]/15 text-[#248A3D]"
                  : "border-black/[0.06] bg-[#f2f2f7]/70 text-[#1c1c1e] hover:border-[#007AFF]/40 hover:bg-[#007AFF]/5"
              }`}
            >
              <span className="flex items-center gap-0.5">
                {done && <Check className="h-3 w-3 shrink-0" />}
                {formatCompact(amount)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
