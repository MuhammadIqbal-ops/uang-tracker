"use client";

import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";

export type ToastTone = "success" | "error" | "info";

export interface ToastState {
  id: number;
  tone: ToastTone;
  title: string;
  description?: string;
}

/** Notifikasi mengambang bergaya iOS Dynamic Pill untuk umpan balik CRUD. */
export function ToastAlert({ toast, onDismiss }: { toast: ToastState; onDismiss: () => void }) {
  const icon =
    toast.tone === "success" ? (
      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#34C759]" />
    ) : toast.tone === "error" ? (
      <XCircle className="h-5 w-5 shrink-0 text-[#FF3B30]" />
    ) : (
      <Info className="h-5 w-5 shrink-0 text-[#007AFF]" />
    );

  return (
    <div
      role="status"
      aria-live="polite"
      key={toast.id}
      className="animate-toast-in liquid-glass fixed left-1/2 top-4 z-[70] flex w-[calc(100%-2rem)] max-w-sm items-center gap-3 rounded-2xl px-4 py-3 text-[#1c1c1e]"
    >
      {icon}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{toast.title}</p>
        {toast.description && <p className="truncate text-xs text-[#636366]">{toast.description}</p>}
      </div>
      <button
        onClick={onDismiss}
        aria-label="Tutup notifikasi"
        className="rounded-full p-1 text-[#8e8e93] transition hover:bg-black/5 hover:text-[#1c1c1e]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export interface ConfirmState {
  title: string;
  message: string;
  confirmLabel?: string;
  busyLabel?: string;
  onConfirm: () => Promise<void> | void;
}

/** Dialog konfirmasi bergaya iOS Alert menggantikan confirm() bawaan browser. */
export function ConfirmDialog({
  state,
  busy,
  onCancel,
  onConfirm,
}: {
  state: ConfirmState;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-pop-in w-full max-w-xs overflow-hidden rounded-[26px] border border-black/[0.06] bg-white/95 text-center shadow-2xl backdrop-blur-xl"
      >
        <div className="px-5 pb-4 pt-6">
          <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#FF3B30]/10 text-[#FF3B30]">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <h3 className="text-base font-bold text-[#1c1c1e]">{state.title}</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#636366]">{state.message}</p>
        </div>

        <div className="grid grid-cols-2 border-t border-black/[0.08] text-sm">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="border-r border-black/[0.08] py-3.5 font-semibold text-[#007AFF] transition hover:bg-black/[0.03] disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="py-3.5 font-semibold text-[#FF3B30] transition hover:bg-[#FF3B30]/5 disabled:opacity-50"
          >
            {busy ? (state.busyLabel ?? "Menghapus...") : (state.confirmLabel ?? "Hapus")}
          </button>
        </div>
      </div>
    </div>
  );
}
