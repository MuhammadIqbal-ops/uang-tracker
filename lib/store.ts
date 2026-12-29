export type TxType = "income" | "expense";

export interface Transaction {
  id: string;
  type: TxType;
  amount: number; // Rupiah, bilangan bulat
  category: string;
  note: string;
  date: string; // YYYY-MM-DD
  walletId?: string | null;
  walletName?: string | null;
  walletProvider?: string | null;
}

export interface Wallet {
  id: string;
  name: string;
  provider: string;
  accountNumber: string;
  initialBalance: number;
  balance: number;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string | null;
}

export interface DebtItem {
  id: string;
  kind: "debt" | "receivable";
  person: string;
  amount: number;
  dueDate: string | null;
  note: string;
  paid: boolean;
}

export interface RecurringItem {
  id: string;
  walletId: string | null;
  walletName: string | null;
  walletProvider: string | null;
  type: TxType;
  title: string;
  amount: number;
  category: string;
  dayOfMonth: number;
}

export interface AssetItem {
  id: string;
  name: string;
  kind: string;
  amount: number;
}

export interface WishlistItem {
  id: string;
  name: string;
  price: number;
  priority: "low" | "medium" | "high";
  note: string;
  createdAt: string;
}

export type CurrencyCode = "IDR" | "USD" | "SGD" | "JPY";

const CURRENCY_RATES: Record<CurrencyCode, { rate: number; locale: string }> = {
  IDR: { rate: 1, locale: "id-ID" },
  USD: { rate: 1 / 16000, locale: "en-US" },
  SGD: { rate: 1 / 11850, locale: "en-SG" },
  JPY: { rate: 1 / 105, locale: "ja-JP" },
};

export function formatCurrency(idr: number, currency: CurrencyCode = "IDR"): string {
  const { rate, locale } = CURRENCY_RATES[currency];
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
  }).format(idr * rate);
}

export type CardNetwork = "gpn" | "mastercard" | "visa" | "qris" | "cash";

export interface CardTier {
  id: string;
  label: string;
  network: CardNetwork;
  gradient: string;
}

export interface WalletProviderMeta {
  id: string;
  label: string;
  cardName: string;
  kind: "bank" | "ewallet" | "cash";
  network: CardNetwork;
  badge: string;
  gradient: string;
  pillClass: string;
  tiers?: CardTier[];
}

export const WALLET_PROVIDERS: WalletProviderMeta[] = [
  {
    id: "BCA",
    label: "Bank BCA",
    cardName: "Paspor BCA",
    kind: "bank",
    network: "mastercard",
    badge: "BCA",
    gradient: "from-[#0060AF] via-[#004481] to-[#00224A]",
    pillClass: "bg-blue-50 text-blue-700",
    tiers: [
      { id: "gpn", label: "Paspor GPN", network: "gpn", gradient: "from-[#0060AF] via-[#004481] to-[#00224A]" },
      { id: "mastercard", label: "Paspor Mastercard", network: "mastercard", gradient: "from-[#00529C] via-[#003B73] to-[#1E293B]" },
      { id: "xpresi", label: "Tahapan Xpresi", network: "mastercard", gradient: "from-[#06B6D4] via-[#2563EB] to-[#7C3AED]" },
      { id: "prioritas", label: "BCA Prioritas", network: "mastercard", gradient: "from-[#18181B] via-[#27272A] to-[#A16207]" },
    ],
  },
  {
    id: "Mandiri",
    label: "Bank Mandiri",
    cardName: "Mandiri Debit Gold",
    kind: "bank",
    network: "visa",
    badge: "MDR",
    gradient: "from-[#002B5C] via-[#003D79] to-[#B9912E]",
    pillClass: "bg-indigo-50 text-indigo-700",
    tiers: [
      { id: "gpn", label: "Mandiri GPN", network: "gpn", gradient: "from-[#003D79] via-[#002B5C] to-[#001A3A]" },
      { id: "gold", label: "Debit Gold Visa", network: "visa", gradient: "from-[#002B5C] via-[#003D79] to-[#B9912E]" },
      { id: "platinum", label: "Debit Platinum", network: "visa", gradient: "from-[#1E293B] via-[#334155] to-[#0F172A]" },
      { id: "prioritas", label: "Mandiri Prioritas", network: "visa", gradient: "from-[#111827] via-[#1F2937] to-[#B45309]" },
    ],
  },
  {
    id: "BRI",
    label: "Bank BRI",
    cardName: "BRI BritAma",
    kind: "bank",
    network: "mastercard",
    badge: "BRI",
    gradient: "from-[#00529C] via-[#006CB5] to-[#003566]",
    pillClass: "bg-sky-50 text-sky-700",
    tiers: [
      { id: "gpn", label: "Simpedes GPN", network: "gpn", gradient: "from-[#00529C] via-[#006CB5] to-[#003566]" },
      { id: "britama", label: "BritAma Mastercard", network: "mastercard", gradient: "from-[#004A8F] via-[#0284C7] to-[#1E3A8A]" },
      { id: "prioritas", label: "BRI Prioritas", network: "mastercard", gradient: "from-[#171717] via-[#262626] to-[#CA8A04]" },
    ],
  },
  {
    id: "BNI",
    label: "Bank BNI",
    cardName: "BNI Taplus",
    kind: "bank",
    network: "mastercard",
    badge: "BNI",
    gradient: "from-[#005E6A] via-[#007582] to-[#E55300]",
    pillClass: "bg-orange-50 text-orange-700",
    tiers: [
      { id: "gpn", label: "BNI Debit GPN", network: "gpn", gradient: "from-[#E55300] via-[#C2410C] to-[#005E6A]" },
      { id: "taplus", label: "Taplus Mastercard", network: "mastercard", gradient: "from-[#005E6A] via-[#007582] to-[#E55300]" },
      { id: "emerald", label: "BNI Emerald", network: "mastercard", gradient: "from-[#064E3B] via-[#047857] to-[#B45309]" },
    ],
  },
  {
    id: "BSI",
    label: "Bank BSI",
    cardName: "BSI Debit Hasanah",
    kind: "bank",
    network: "visa",
    badge: "BSI",
    gradient: "from-[#00A39D] via-[#007E79] to-[#004F4B]",
    pillClass: "bg-teal-50 text-teal-700",
    tiers: [
      { id: "gpn", label: "BSI Debit GPN", network: "gpn", gradient: "from-[#00A39D] via-[#007E79] to-[#004F4B]" },
      { id: "hasanah", label: "BSI Visa Hasanah", network: "visa", gradient: "from-[#007E79] via-[#0D9488] to-[#B45309]" },
      { id: "prioritas", label: "BSI Prioritas", network: "visa", gradient: "from-[#0F172A] via-[#064E3B] to-[#D97706]" },
    ],
  },
  { id: "SeaBank", label: "SeaBank", cardName: "SeaBank Digital", kind: "bank", network: "qris", badge: "SEA", gradient: "from-[#FF6B00] via-[#FF5000] to-[#C93600]", pillClass: "bg-orange-50 text-orange-600" },
  {
    id: "Jago",
    label: "Bank Jago",
    cardName: "Kartu Debit Jago",
    kind: "bank",
    network: "visa",
    badge: "JAGO",
    gradient: "from-[#FFB800] via-[#F59E0B] to-[#C2410C]",
    pillClass: "bg-amber-50 text-amber-700",
    tiers: [
      { id: "visa", label: "Jago Debit Visa", network: "visa", gradient: "from-[#FFB800] via-[#F59E0B] to-[#C2410C]" },
      { id: "syariah", label: "Jago Syariah", network: "visa", gradient: "from-[#059669] via-[#10B981] to-[#F59E0B]" },
    ],
  },
  { id: "GoPay", label: "GoPay", cardName: "GoPay Saldo", kind: "ewallet", network: "qris", badge: "GOPAY", gradient: "from-[#00AED6] via-[#0095B6] to-[#00AA13]", pillClass: "bg-cyan-50 text-cyan-700" },
  { id: "OVO", label: "OVO", cardName: "OVO Cash", kind: "ewallet", network: "qris", badge: "OVO", gradient: "from-[#4C3494] via-[#3B237A] to-[#21104C]", pillClass: "bg-purple-50 text-purple-700" },
  { id: "DANA", label: "DANA", cardName: "DANA Balance", kind: "ewallet", network: "qris", badge: "DANA", gradient: "from-[#118EEA] via-[#0C74C4] to-[#074E88]", pillClass: "bg-sky-50 text-sky-700" },
  { id: "ShopeePay", label: "ShopeePay", cardName: "ShopeePay", kind: "ewallet", network: "qris", badge: "SPAY", gradient: "from-[#EE4D2D] via-[#D93819] to-[#A8240C]", pillClass: "bg-rose-50 text-rose-700" },
  { id: "Tunai", label: "Tunai / Cash", cardName: "Dompet Tunai", kind: "cash", network: "cash", badge: "CASH", gradient: "from-[#0F766E] to-[#115E59]", pillClass: "bg-emerald-50 text-emerald-700" },
];

export function getWalletProvider(provider: string): WalletProviderMeta {
  const [baseRaw, tierRaw] = provider.split(":");
  const base = WALLET_PROVIDERS.find((p) => p.id.toLowerCase() === baseRaw.toLowerCase());
  if (!base) {
    return {
      id: provider,
      label: provider,
      cardName: provider,
      kind: "bank",
      network: "mastercard",
      badge: provider.slice(0, 4).toUpperCase(),
      gradient: "from-slate-700 to-slate-900",
      pillClass: "bg-slate-100 text-slate-700",
    };
  }
  const tier = tierRaw ? base.tiers?.find((t) => t.id.toLowerCase() === tierRaw.toLowerCase()) : undefined;
  if (!tier) return base;
  return {
    ...base,
    cardName: tier.label,
    network: tier.network,
    gradient: tier.gradient,
  };
}

export interface Summary {
  income: number;
  expense: number;
  balance: number;
}

export interface CategoryTotal {
  category: string;
  total: number;
}

export const CATEGORIES: Record<TxType, string[]> = {
  income: ["Gaji", "Bonus", "Investasi", "Lainnya"],
  expense: ["Makan", "Transportasi", "Tagihan", "Belanja", "Hiburan", "Kesehatan", "Lainnya"],
};

export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Tanggal lokal hari ini, YYYY-MM-DD. */
export function todayLocal(): string {
  return toDateKey(new Date());
}

/** Bulan lokal ini, YYYY-MM. */
export function thisMonthLocal(): string {
  return todayLocal().slice(0, 7);
}

/** Geser bulan YYYY-MM sebanyak delta bulan. */
export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function formatMonth(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" });
}

export function formatDate(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatIDR(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}
