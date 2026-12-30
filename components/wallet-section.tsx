"use client";

import { useState, type FormEvent } from "react";
import { ArrowRightLeft, Check, Copy, Eye, EyeOff, Pencil, Plus, Trash2, Wifi, X } from "lucide-react";
import { BankLogo } from "@/components/bank-logo";
import { formatIDR, getWalletProvider, WALLET_PROVIDERS, type CardNetwork, type Wallet } from "@/lib/store";

function maskAccount(acc: string): string {
  const clean = acc.replace(/\s+/g, "").trim();
  if (!clean) return "•••• •••• ••••";
  if (clean.length <= 4) return `•••• ${clean}`;
  return `•••• •••• ${clean.slice(-4)}`;
}

function formatFullAccount(acc: string): string {
  const clean = acc.replace(/\s+/g, "").trim();
  if (!clean) return "Belum diisi";
  return clean.replace(/(.{4})/g, "$1 ").trim();
}

/** Chip EMV metalik khas kartu debit/kredit bank. */
function CardChip({ compact = false }: { compact?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[5px] border border-amber-200/60 bg-gradient-to-br from-amber-100 via-amber-300/90 to-yellow-500/80 shadow-inner ${
        compact ? "h-5 w-7" : "h-6 w-8"
      }`}
    >
      <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-amber-900/25" />
      <span className="absolute inset-y-0 left-1/3 w-px bg-amber-900/25" />
      <span className="absolute inset-y-0 right-1/3 w-px bg-amber-900/25" />
    </span>
  );
}

/** Logo jaringan kartu asli (GPN, Mastercard, Visa, QRIS). */
function CardNetworkMark({ network, compact = false }: { network: CardNetwork; compact?: boolean }) {
  if (network === "gpn") {
    return (
      <span
        className="inline-flex items-center gap-1 rounded border border-white/35 bg-white/95 px-1.5 py-0.5 text-[9px] font-black tracking-wider text-[#003D79] shadow-sm"
        aria-label="GPN"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
        GPN
      </span>
    );
  }
  if (network === "mastercard") {
    return (
      <span className="inline-flex items-center" aria-label="Mastercard">
        <span className={`${compact ? "h-4 w-4" : "h-5 w-5"} rounded-full bg-[#EB001B]/90`} />
        <span className={`${compact ? "-ml-1.5 h-4 w-4" : "-ml-2 h-5 w-5"} rounded-full bg-[#F79E1B]/90 mix-blend-screen`} />
      </span>
    );
  }
  if (network === "visa") {
    return (
      <span className={`font-black italic tracking-tighter text-white/95 ${compact ? "text-xs" : "text-sm"}`} aria-label="Visa">
        VISA
      </span>
    );
  }
  if (network === "qris") {
    return (
      <span className="rounded border border-white/30 bg-white/15 px-1.5 py-0.5 text-[9px] font-extrabold tracking-widest text-white backdrop-blur-sm">
        QRIS
      </span>
    );
  }
  return (
    <span className="rounded border border-white/30 bg-white/15 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white">
      TUNAI
    </span>
  );
}

/** Pola garis gelombang halus khas kartu debit bank Indonesia. */
function CardWavePattern() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 180"
      fill="none"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
      preserveAspectRatio="none"
    >
      <path d="M-20 130 C 60 60, 150 180, 340 70" stroke="white" strokeWidth="1.5" />
      <path d="M-20 150 C 80 80, 170 195, 340 95" stroke="white" strokeWidth="1.2" />
      <path d="M-20 170 C 100 100, 190 210, 340 120" stroke="white" strokeWidth="1" />
    </svg>
  );
}

/** Strip kartu bank & e-wallet horizontal di Beranda bergaya kartu rekening asli. */
export function WalletStrip({
  wallets,
  onAdd,
  onManage,
}: {
  wallets: Wallet[];
  onAdd: (presetProvider?: string) => void;
  onManage: () => void;
}) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight text-[#1c1c1e]">Kartu Rekening &amp; Dompet</h2>
        <button onClick={onManage} className="text-xs font-semibold text-[#007AFF] hover:underline">
          {wallets.length > 0 ? "Kelola" : "Tambah"}
        </button>
      </div>

      {wallets.length === 0 ? (
        <div className="surface rounded-[22px] p-4">
          <p className="text-xs text-[#8e8e93]">Tambahkan kartu rekening bank atau e-wallet Indonesia:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {["BCA", "Mandiri", "GoPay", "OVO", "DANA", "Tunai"].map((p) => (
              <button
                key={p}
                onClick={() => onAdd(p)}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-[#f2f2f7] px-2.5 py-1.5 text-xs font-semibold text-[#1c1c1e] transition hover:bg-[#e5e5ea]"
              >
                <BankLogo provider={p} className="h-4 w-4 rounded-[4px]" />
                <span>{p}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1.5">
          {wallets.map((w) => {
            const meta = getWalletProvider(w.provider);
            return (
              <button
                key={w.id}
                onClick={onManage}
                className={`group relative flex min-h-[10.25rem] w-[76vw] max-w-[17rem] shrink-0 flex-col justify-between overflow-hidden rounded-[22px] bg-gradient-to-br ${meta.gradient} p-4 text-left text-white shadow-lg ring-1 ring-white/15 transition duration-200 hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98] sm:w-[16.5rem]`}
              >
                <CardWavePattern />
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/15 blur-xl" />
                <div className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-black/15 blur-xl" />

                <div className="relative flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <BankLogo provider={w.provider} className="h-7 w-7 shrink-0 rounded-lg ring-1 ring-white/30" />
                    <span className="truncate text-[11px] font-bold tracking-wide text-white/95">{meta.cardName}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 text-white/80">
                    <Wifi className="h-3.5 w-3.5 rotate-90" />
                    <CardNetworkMark network={meta.network} compact />
                  </div>
                </div>

                <div className="relative mt-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-white/70">Saldo</p>
                    <p className="mt-0.5 truncate text-base font-bold tracking-tight tabular-nums">{formatIDR(w.balance)}</p>
                  </div>
                  {meta.kind !== "cash" && <CardChip compact />}
                </div>

                <div className="relative mt-3.5 flex items-center justify-between gap-2 border-t border-white/15 pt-2.5 text-[11px]">
                  <span className="truncate font-medium text-white/90">{w.name}</span>
                  <span className="shrink-0 font-mono tracking-wider text-white/80">{maskAccount(w.accountNumber)}</span>
                </div>
              </button>
            );
          })}

          <button
            onClick={() => onAdd()}
            className="surface flex min-h-[10.25rem] w-[7.25rem] shrink-0 flex-col items-center justify-center gap-1.5 rounded-[22px] border-dashed border-slate-300 p-4 text-xs font-semibold text-[#8e8e93] transition hover:border-[#007AFF] hover:text-[#007AFF]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f2f2f7] text-[#1c1c1e]">
              <Plus className="h-4 w-4" />
            </span>
            <span className="text-center">Tambah Kartu</span>
          </button>
        </div>
      )}
    </section>
  );
}

/** Halaman kelola seluruh kartu rekening bank & e-wallet Indonesia. */
export function WalletsView({
  wallets,
  onAdd,
  onEdit,
  onTransfer,
  onDelete,
}: {
  wallets: Wallet[];
  onAdd: (presetProvider?: string) => void;
  onEdit: (wallet: Wallet) => void;
  onTransfer: () => void;
  onDelete: (id: string) => void;
}) {
  const totalWallets = wallets.reduce((acc, w) => acc + w.balance, 0);
  const [revealedId, setRevealedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copyAccount(id: string, accountNumber: string) {
    const clean = accountNumber.trim();
    if (!clean) return;
    try {
      await navigator.clipboard.writeText(clean);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {}
  }

  return (
    <div className="space-y-6">
      <div className="fintech-hero relative overflow-hidden rounded-[28px] p-5 text-white sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-blue-400/15 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-100/75">
              Kartu Rekening &amp; Dompet · {wallets.length} aktif
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
              {formatIDR(totalWallets)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {wallets.length >= 2 && (
              <button
                onClick={onTransfer}
                className="glass-circle-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition active:scale-95"
              >
                <ArrowRightLeft className="h-3.5 w-3.5" />
                Transfer
              </button>
            )}
            <button
              onClick={() => onAdd()}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#062870] shadow-sm transition hover:bg-blue-50 active:scale-95"
            >
              <Plus className="h-4 w-4" />
              Tambah Kartu
            </button>
          </div>
        </div>
      </div>

      {/* Quick presets */}
      <div className="surface rounded-[22px] p-4">
        <p className="text-xs font-semibold text-[#1c1c1e]">Tambah cepat Bank &amp; E-Wallet Indonesia</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {WALLET_PROVIDERS.map((p) => (
            <button
              key={p.id}
              onClick={() => onAdd(p.id)}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-[#f2f2f7] px-3 py-1.5 text-xs font-semibold text-[#1c1c1e] transition hover:bg-[#e5e5ea]"
            >
              <BankLogo provider={p.id} className="h-4 w-4 rounded-[4px]" />
              <span>{p.id}</span>
            </button>
          ))}
        </div>
      </div>

      {wallets.length === 0 ? (
        <div className="surface rounded-[24px] px-4 py-12 text-center text-sm text-[#8e8e93]">
          Belum ada kartu rekening bank atau e-wallet. Pilih salah satu preset di atas untuk mulai mencatat saldo per akun.
        </div>
      ) : (
        <div className="stagger-children grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wallets.map((w) => {
            const meta = getWalletProvider(w.provider);
            const isRevealed = revealedId === w.id;
            const isCopied = copiedId === w.id;
            const hasAcc = Boolean(w.accountNumber.trim());

            return (
              <div
                key={w.id}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-[24px] bg-gradient-to-br ${meta.gradient} p-4 text-white shadow-xl ring-1 ring-white/20 transition duration-200 hover:-translate-y-0.5 sm:p-5`}
              >
                <CardWavePattern />
                <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/15 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-12 -left-10 h-28 w-28 rounded-full bg-black/20 blur-2xl" />

                <div className="relative flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <BankLogo provider={w.provider} className="h-8 w-8 shrink-0 rounded-xl ring-1 ring-white/30" />
                    <div className="min-w-0">
                      <span className="block truncate text-xs font-bold tracking-wide text-white/95">{meta.cardName}</span>
                      <span className="block truncate text-[10px] font-medium text-white/70">{meta.label}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <CardNetworkMark network={meta.network} />
                    <button
                      onClick={() => onEdit(w)}
                      aria-label={`Edit ${w.name}`}
                      className="rounded-full bg-white/15 p-1.5 text-white/85 backdrop-blur-sm transition hover:bg-white/30 hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(w.id)}
                      aria-label={`Hapus ${w.name}`}
                      className="rounded-full bg-white/15 p-1.5 text-white/80 backdrop-blur-sm transition hover:bg-rose-500 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="relative mt-4 flex items-center justify-between gap-3 sm:mt-5">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-white/70">Saldo Tersedia</p>
                    <p className="mt-0.5 break-words text-xl font-bold tracking-tight tabular-nums sm:text-2xl">{formatIDR(w.balance)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Wifi className="h-4 w-4 rotate-90 text-white/75" />
                    {meta.kind !== "cash" && <CardChip />}
                  </div>
                </div>

                <div className="relative mt-4 flex flex-wrap items-end justify-between gap-2 border-t border-white/15 pt-3 sm:mt-5 sm:pt-3.5">
                  <div className="min-w-0 flex-1 basis-36">
                    <p className="truncate text-xs font-semibold text-white/90">{w.name}</p>
                    <p className="mt-0.5 break-all font-mono text-xs tracking-wider text-white/80">
                      {isRevealed ? formatFullAccount(w.accountNumber) : maskAccount(w.accountNumber)}
                    </p>
                  </div>

                  {hasAcc && (
                    <div className="ml-auto flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setRevealedId(isRevealed ? null : w.id)}
                        aria-label={isRevealed ? "Sembunyikan nomor rekening" : "Tampilkan nomor rekening"}
                        className="rounded-full bg-white/15 p-1.5 text-white/85 backdrop-blur-sm transition hover:bg-white/25"
                      >
                        {isRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => copyAccount(w.id, w.accountNumber)}
                        aria-label="Salin nomor rekening"
                        className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1.5 text-[10px] font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
                      >
                        {isCopied ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
                        <span>{isCopied ? "Tersalin" : "Salin"}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Modal untuk menambah atau mengedit kartu rekening bank / e-wallet & saldo. */
export function WalletSheet({
  initial,
  defaultProvider = "BCA",
  onSubmit,
  onClose,
}: {
  initial?: Wallet | null;
  defaultProvider?: string;
  onSubmit: (payload: { name: string; provider: string; accountNumber: string; initialBalance: number; balance?: number }) => Promise<void>;
  onClose: () => void;
}) {
  const isEdit = Boolean(initial);
  const rawProvider = initial?.provider ?? defaultProvider;
  const [, initialTierRaw] = rawProvider.split(":");
  const initialMeta = getWalletProvider(rawProvider);
  const [provider, setProvider] = useState(initialMeta.id);
  const [tierId, setTierId] = useState(initialTierRaw ?? initialMeta.tiers?.[0]?.id ?? "");
  const [name, setName] = useState(initial?.name ?? initialMeta.label);
  const [accountNumber, setAccountNumber] = useState(initial?.accountNumber ?? "");
  const [balanceDigits, setBalanceDigits] = useState(
    initial ? String(Math.max(0, Math.round(initial.balance))) : "",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedMeta = getWalletProvider(provider);

  function selectProvider(id: string) {
    const prevMeta = getWalletProvider(provider);
    const nextMeta = getWalletProvider(id);
    setProvider(id);
    setTierId(nextMeta.tiers?.[0]?.id ?? "");
    if (!name.trim() || name === prevMeta.label) {
      setName(nextMeta.label);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return setError("Nama akun wajib diisi.");
    setError(null);
    setBusy(true);
    const numBal = Number(balanceDigits) || 0;
    await onSubmit({
      name: name.trim(),
      provider: tierId ? `${provider}:${tierId}` : provider,
      accountNumber: accountNumber.trim(),
      initialBalance: numBal,
      balance: isEdit ? numBal : undefined,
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
          <h2 className="text-lg font-bold tracking-tight text-[#1c1c1e]">
            {isEdit ? "Edit Kartu & Saldo" : "Tambah Bank / E-Wallet"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-full bg-[#f2f2f7] p-2 text-[#8e8e93] transition hover:bg-[#e5e5ea] hover:text-[#1c1c1e]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-medium text-[#8e8e93]">Pilih Penyedia</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {WALLET_PROVIDERS.map((p) => {
                const active = p.id === provider;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectProvider(p.id)}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-[11px] font-semibold transition ${
                      active ? "border-[#007AFF] bg-[#007AFF]/10 text-[#007AFF]" : "border-black/[0.06] bg-[#f2f2f7]/60 text-[#1c1c1e] hover:bg-[#f2f2f7]"
                    }`}
                  >
                    <BankLogo provider={p.id} className="h-6 w-6 rounded-lg" />
                    <span className="w-full truncate text-center">{p.id}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedMeta.tiers && selectedMeta.tiers.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-[#8e8e93]">Tipe / Level Kartu</p>
              <div className="grid grid-cols-2 gap-2">
                {selectedMeta.tiers.map((t) => {
                  const active = t.id === tierId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTierId(t.id)}
                      className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-left transition ${
                        active
                          ? "border-[#007AFF] bg-[#007AFF]/10 text-[#007AFF]"
                          : "border-black/[0.06] bg-[#f2f2f7]/60 text-[#1c1c1e] hover:bg-[#f2f2f7]"
                      }`}
                    >
                      <span className={`h-4 w-6 shrink-0 rounded bg-gradient-to-br ${t.gradient} shadow-sm`} />
                      <span className="min-w-0 flex-1 truncate text-xs font-semibold">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">Nama Rekening / Dompet</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={50}
              required
              placeholder="Misal: BCA Utama, GoPay Harian"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">No. Rekening / HP</label>
              <input
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                maxLength={30}
                placeholder="Opsional (4 digit akhir)"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">
                {isEdit ? "Saldo Saat Ini (Rp)" : "Saldo Awal (Rp)"}
              </label>
              <input
                inputMode="numeric"
                value={balanceDigits ? Number(balanceDigits).toLocaleString("id-ID") : ""}
                onChange={(e) => setBalanceDigits(e.target.value.replace(/\D/g, ""))}
                placeholder="0"
                className={inputClass}
              />
            </div>
          </div>

          {error && <p className="text-sm font-medium text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-2xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 active:scale-[0.99] disabled:opacity-60"
          >
            {busy ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Simpan Akun"}
          </button>
        </form>
      </div>
    </div>
  );
}
