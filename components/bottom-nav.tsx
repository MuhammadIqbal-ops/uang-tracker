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
      <div className="liquid-glass pointer-events-auto mx-auto flex max-w-[340px] items-center justify-between gap-1 rounded-full p-1.5">
        {items.slice(0, 2).map((it) => (
          <NavButton key={it.id} active={tab === it.id} label={it.label} onClick={() => onTab(it.id)}>
            <it.icon className="h-[18px] w-[18px]" strokeWidth={tab === it.id ? 2.2 : 1.8} />
          </NavButton>
        ))}

        {/* Centered Add Button */}
        <button
          onClick={onAdd}
          aria-label="Tambah transaksi"
          className="mx-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#062870] text-white shadow-[0_6px_18px_-3px_rgba(6,40,112,0.55)] ring-1 ring-white/40 transition hover:brightness-110 active:scale-95"
        >
          <Plus className="h-5 w-5" strokeWidth={2.5} />
        </button>

        {items.slice(2).map((it) => (
          <NavButton key={it.id} active={tab === it.id} label={it.label} onClick={() => onTab(it.id)}>
            <it.icon className="h-[18px] w-[18px]" strokeWidth={tab === it.id ? 2.2 : 1.8} />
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
      title={label}
      aria-current={active ? "page" : undefined}
      className={`flex h-11 flex-1 items-center justify-center rounded-full transition-all active:scale-95 ${
        active
          ? "bg-[#111318] text-white shadow-[0_4px_14px_rgba(17,19,24,0.3)] dark:bg-white dark:text-[#111318]"
          : "text-[#636366] hover:text-[#1c1c1e] dark:text-[#aeaeb2] dark:hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}
