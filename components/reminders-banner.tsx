import { BellRing, ChevronRight } from "lucide-react";
import { formatIDR, type DebtItem, type RecurringItem } from "@/lib/store";

interface Props {
  debts: DebtItem[];
  recurring: RecurringItem[];
  onOpenWallets: () => void;
}

/** Banner pengingat jatuh tempo tagihan rutin dan hutang/piutang dalam 3 hari ke depan. */
export function RemindersBanner({ debts, recurring, onOpenWallets }: Props) {
  const now = new Date();
  const todayDay = now.getDate();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(todayDay).padStart(2, "0")}`;

  const dueDebts = debts.filter((d) => {
    if (d.paid || !d.dueDate) return false;
    const diffDays = Math.ceil((new Date(d.dueDate).getTime() - new Date(todayStr).getTime()) / 86400000);
    return diffDays <= 3;
  });

  const dueRecurring = recurring.filter((r) => {
    const diff = r.dayOfMonth - todayDay;
    return diff >= 0 && diff <= 3;
  });

  if (dueDebts.length === 0 && dueRecurring.length === 0) return null;

  const firstDebt = dueDebts[0];
  const firstRec = dueRecurring[0];

  return (
    <button
      onClick={onOpenWallets}
      className="surface animate-fade-up flex w-full items-center justify-between gap-3 rounded-[20px] border-[#FF9500]/30 bg-[#FF9500]/[0.06] px-4 py-3 text-left transition hover:bg-[#FF9500]/[0.1]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FF9500]/15 text-[#C93400]">
          <BellRing className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-[#1c1c1e]">
            {dueDebts.length + dueRecurring.length} Pengingat Jatuh Tempo
          </p>
          <p className="truncate text-[11px] text-[#636366]">
            {firstDebt
              ? `${firstDebt.kind === "debt" ? "Hutang" : "Piutang"} ${firstDebt.person} (${formatIDR(firstDebt.amount)})`
              : `${firstRec?.title} tgl ${firstRec?.dayOfMonth} (${formatIDR(firstRec?.amount ?? 0)})`}
          </p>
        </div>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-[#8e8e93]" />
    </button>
  );
}
