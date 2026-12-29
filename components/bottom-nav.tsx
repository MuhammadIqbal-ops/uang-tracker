"use client";

import { History, LayoutGrid, PieChart, Plus, Wallet } from "lucide-react";

export type Tab = "home" | "activity" | "analytics" | "wallets";

interface Props {
  tab: Tab;
  onTab: (tab: Tab) => void;
  onAdd: () => void;
}

export function BottomNav({ tab, onTab, onAdd }: Props) {
  const items: { id: Tab; icon: typeof LayoutGrid; label: string }[] = [
    { id: "home", icon: LayoutGrid, label: "Beranda" },
    { id: "activity", icon: History, label: "Riwayat" },
    { id: "analytics", icon: PieChart, label: "Analitik" },
    { id: "wallets", icon: Wallet, label: "Dompet" },
  ];

  return (
    <nav
      aria-label="Navigasi utama"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="liquid-glass pointer-events-auto mx-auto flex max-w-md items-center justify-between gap-1 rounded-full p-1.5">
        {items.slice(0, 2).map((it) => (
          <NavButton key={it.id} active={tab === it.id} label={it.label} onClick={() => onTab(it.id)}>
            <it.icon className="h-[18px] w-[18px]" strokeWidth={tab === it.id ? 2.3 : 1.9} />
            <span className="text-[10px] font-semibold leading-none">{it.label}</span>
          </NavButton>
        ))}

        {/* Centered Liquid Glass Add Button */}
        <button
          onClick={onAdd}
          aria-label="Tambah transaksi"
          className="mx-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#007AFF] text-white shadow-[0_6px_18px_-3px_rgba(0,122,255,0.5),inset_0_1px_1px_rgba(255,255,255,0.45)] ring-1 ring-white/50 transition hover:brightness-110 active:scale-95"
        >
          <Plus className="h-6 w-6" strokeWidth={2.5} />
        </button>

        {items.slice(2).map((it) => (
          <NavButton key={it.id} active={tab === it.id} label={it.label} onClick={() => onTab(it.id)}>
            <it.icon className="h-[18px] w-[18px]" strokeWidth={tab === it.id ? 2.3 : 1.9} />
            <span className="text-[10px] font-semibold leading-none">{it.label}</span>
          </NavButton>
        ))}
      </div>
    </nav>
  );
}

function NavButton({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-full py-2 transition-all ${
        active
          ? "bg-white/90 text-[#007AFF] shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
          : "text-[#3a3a3c]/75 hover:text-[#1c1c1e]"
      }`}
    >
      {children}
    </button>
  );
}
