import { CategoryIcon } from "@/components/category-icon";
import { formatIDR, type CategoryTotal } from "@/lib/store";

interface Props {
  items: CategoryTotal[];
  total: number;
}

const SEGMENT_COLORS = [
  "bg-blue-600",
  "bg-sky-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-violet-500",
  "bg-slate-400",
];

/** Ringkasan kategori pengeluaran dengan bar tersegmentasi dan daftar persentase. */
export function ExpenseBubbles({ items, total }: Props) {
  return (
    <div className="surface rounded-3xl p-5">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-xs font-medium text-slate-500">Total Pengeluaran</p>
        <p className="text-xs font-medium text-slate-400">{items.length} kategori</p>
      </div>
      <p className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
        {formatIDR(total)}
      </p>

      {/* Segmented horizontal bar */}
      <div className="mt-4 flex h-3.5 w-full gap-1 overflow-hidden rounded-full bg-slate-100 p-0.5">
        {items.map((c, idx) => {
          const pct = total ? (c.total / total) * 100 : 0;
          if (pct <= 0) return null;
          return (
            <div
              key={c.category}
              style={{ width: `${Math.max(pct, 4)}%` }}
              className={`h-full rounded-full ${SEGMENT_COLORS[idx % SEGMENT_COLORS.length]}`}
              title={`${c.category}: ${pct.toFixed(1)}%`}
            />
          );
        })}
      </div>

      {/* Category legend */}
      <ul className="mt-5 space-y-3">
        {items.map((c, idx) => {
          const pct = total ? (c.total / total) * 100 : 0;
          const color = SEGMENT_COLORS[idx % SEGMENT_COLORS.length];
          return (
            <li key={c.category} className="flex items-center justify-between gap-3 text-sm">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${color}`} />
                <CategoryIcon category={c.category} className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="truncate font-medium text-slate-700">{c.category}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 tabular-nums">
                  {pct.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">{formatIDR(c.total)}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
