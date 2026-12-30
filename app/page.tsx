"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowRightLeft,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  ListChecks,
  Lock,
  LogOut,
  Moon,
  Pencil,
  Percent,
  PieChart,
  Plus,
  Search,
  Split,
  Sun,
  Upload,
  Users,
  X,
} from "lucide-react";
import { AssetSheet, AssetsSection } from "@/components/assets-section";
import { BalanceCard } from "@/components/balance-card";
import { BankLogo } from "@/components/bank-logo";
import { BottomNav, type Tab } from "@/components/bottom-nav";
import { BudgetList, type BudgetItem } from "@/components/budget-list";
import { DailyAllowanceCard } from "@/components/daily-allowance-card";
import { DebtSheet, DebtsSection } from "@/components/debts-section";
import { EmergencyCalculator } from "@/components/emergency-calc";
import { ExpenseBubbles } from "@/components/expense-bubbles";
import { ExpenseChart } from "@/components/expense-chart";
import { FavoritesSheet, type FavoriteTx } from "@/components/favorites-sheet";
import { ConfirmDialog, ToastAlert, type ConfirmState, type ToastState, type ToastTone } from "@/components/feedback";
import { GoalSheet, GoalsSection, TopupGoalSheet } from "@/components/goals-section";
import { HealthCard } from "@/components/health-card";
import { ImportSheet } from "@/components/import-sheet";
import { InstallmentSheet } from "@/components/installment-sheet";
import { PaydaySheet } from "@/components/payday-sheet";
import { PinLockScreen, PinSetupSheet } from "@/components/pin-lock";
import { ProfileSheet } from "@/components/profile-sheet";
import { RecurringSheet, RecurringSection } from "@/components/recurring-section";
import { RemindersBanner } from "@/components/reminders-banner";
import { ReportSheet } from "@/components/report-sheet";
import { ShoppingListSheet, type ShoppingItem } from "@/components/shopping-list-sheet";
import { SpendingCalendar } from "@/components/spending-calendar";
import { SplitBillSheet } from "@/components/split-bill-sheet";
import { TransactionList } from "@/components/transaction-list";
import { MonthComparisonCard } from "@/components/month-comparison-card";
import { SavingsChallenge } from "@/components/savings-challenge";
import { TransactionSheet, type TxPayload } from "@/components/transaction-sheet";
import { TransferSheet } from "@/components/transfer-sheet";
import { WalletSheet, WalletStrip, WalletsView } from "@/components/wallet-section";
import { WishlistSheet, WishlistSection } from "@/components/wishlist-section";
import {
  formatIDR,
  formatMonth,
  shiftMonth,
  thisMonthLocal,
  todayLocal,
  type AssetItem,
  type CategoryTotal,
  type CurrencyCode,
  type DebtItem,
  type Goal,
  type RecurringItem,
  type Summary,
  type Transaction,
  type TxType,
  type Wallet,
  type WishlistItem,
} from "@/lib/store";

interface ApiResponse {
  items: Transaction[];
  summary: Summary;
  prevSummary?: { income: number; expense: number };
  prevCategories?: CategoryTotal[];
  categories: CategoryTotal[];
}

const EMPTY: ApiResponse = {
  items: [],
  summary: { income: 0, expense: 0, balance: 0 },
  prevSummary: { income: 0, expense: 0 },
  prevCategories: [],
  categories: [],
};

const QUICK_FAVORITES = [
  { label: "Kopi", amount: 25000, category: "Makan" },
  { label: "Makan Siang", amount: 35000, category: "Makan" },
  { label: "Ojek", amount: 15000, category: "Transportasi" },
  { label: "Parkir", amount: 5000, category: "Transportasi" },
];

const CURRENCIES: CurrencyCode[] = ["IDR", "USD", "SGD", "JPY"];

type SheetState = { tx: Transaction | null; type: TxType; nonce: number } | null;
type WalletSheetState = { wallet?: Wallet | null; provider?: string; nonce: number } | null;

export default function Home() {
  const router = useRouter();
  const { data: session, update: updateSession } = useSession();
  const [profileName, setProfileName] = useState<string | null>(null);
  const [profileAvatar, setProfileAvatar] = useState<string | null>(null);
  const userName = profileName ?? session?.user?.name ?? "";
  const userEmail = session?.user?.email ?? "";
  const initials = userName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "UT";

  const [tab, setTab] = useState<Tab>("home");
  const [month, setMonth] = useState(thisMonthLocal());
  const [filter, setFilter] = useState<"all" | TxType>("all");
  const [walletFilter, setWalletFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<ApiResponse>(EMPTY);
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [debts, setDebts] = useState<DebtItem[]>([]);
  const [recurring, setRecurring] = useState<RecurringItem[]>([]);
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [wishlists, setWishlists] = useState<WishlistItem[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [privateMode, setPrivateMode] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [savedPin, setSavedPin] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(true);
  const [favorites, setFavorites] = useState<FavoriteTx[]>(QUICK_FAVORITES);
  const [currency, setCurrency] = useState<CurrencyCode>("IDR");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sheet, setSheet] = useState<SheetState>(null);
  const [walletSheet, setWalletSheet] = useState<WalletSheetState>(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [goalSheetOpen, setGoalSheetOpen] = useState(false);
  const [topupGoalTarget, setTopupGoalTarget] = useState<Goal | null>(null);
  const [debtSheetOpen, setDebtSheetOpen] = useState(false);
  const [recurringSheetOpen, setRecurringSheetOpen] = useState(false);
  const [assetSheetOpen, setAssetSheetOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [paydayOpen, setPaydayOpen] = useState(false);
  const [shoppingOpen, setShoppingOpen] = useState(false);
  const [installmentOpen, setInstallmentOpen] = useState(false);
  const [splitBillOpen, setSplitBillOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [pinSetupOpen, setPinSetupOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const notify = useCallback((tone: ToastTone, title: string, description?: string) => {
    setToast({ id: Date.now(), tone, title, description });
  }, []);

  useEffect(() => {
    try {
      setPrivateMode(localStorage.getItem("ut_private") === "1");
      const isDark = localStorage.getItem("ut_theme") === "dark";
      setDarkMode(isDark);
      document.documentElement.classList.toggle("dark", isDark);

      const pin = localStorage.getItem("ut_pin");
      if (pin && /^\d{4}$/.test(pin)) {
        setSavedPin(pin);
        setUnlocked(false);
      }

      const rawFav = localStorage.getItem("ut_favorites");
      if (rawFav) {
        const parsed = JSON.parse(rawFav);
        if (Array.isArray(parsed)) setFavorites(parsed);
      }

      const rawShop = localStorage.getItem("ut_shopping");
      if (rawShop) {
        const parsed = JSON.parse(rawShop);
        if (Array.isArray(parsed)) setShoppingList(parsed);
      }
    } catch {}
  }, []);

  function saveShoppingList(next: ShoppingItem[]) {
    setShoppingList(next);
    try {
      localStorage.setItem("ut_shopping", JSON.stringify(next));
    } catch {}
  }

  function toggleDarkMode() {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      try {
        localStorage.setItem("ut_theme", next ? "dark" : "light");
      } catch {}
      return next;
    });
  }

  function savePin(pin: string) {
    setSavedPin(pin);
    setUnlocked(true);
    try {
      localStorage.setItem("ut_pin", pin);
    } catch {}
    notify("success", "PIN 4 digit diaktifkan");
  }

  function removePin() {
    setSavedPin(null);
    setUnlocked(true);
    try {
      localStorage.removeItem("ut_pin");
    } catch {}
    notify("info", "PIN dinonaktifkan");
  }

  function saveFavorites(next: FavoriteTx[]) {
    setFavorites(next);
    try {
      localStorage.setItem("ut_favorites", JSON.stringify(next));
    } catch {}
  }

  function togglePrivateMode() {
    setPrivateMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("ut_private", next ? "1" : "0");
      } catch {}
      return next;
    });
  }

  function cycleCurrency() {
    setCurrency((prev) => CURRENCIES[(CURRENCIES.indexOf(prev) + 1) % CURRENCIES.length]);
  }

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Cek respons: kalau sesi habis, kembali ke halaman login
  const handleAuthError = useCallback(
    (res: Response) => {
      if (res.status === 401) {
        router.replace("/login");
        return true;
      }
      return false;
    },
    [router],
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const cacheKey = `uang_dash_${month}`;
      if (!search) {
        try {
          const cached = sessionStorage.getItem(cacheKey);
          if (cached) {
            const c = JSON.parse(cached);
            if (c.transactions) setData(c.transactions);
            if (c.budgets) setBudgets(c.budgets);
            if (c.wallets) setWallets(c.wallets);
            if (c.goals) setGoals(c.goals);
            if (c.debts) setDebts(c.debts);
            if (c.recurring) setRecurring(c.recurring);
            if (c.assets) setAssets(c.assets);
            if (c.wishlists) setWishlists(c.wishlists);
          }
        } catch {}
      }

      const q = search ? `&q=${encodeURIComponent(search)}` : "";
      const res = await fetch(`/api/dashboard?month=${month}${q}`, { cache: "no-store" });
      if (handleAuthError(res)) return;
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Gagal memuat data");

      const dash = await res.json();
      setData(dash.transactions);
      setBudgets(dash.budgets);
      setWallets(dash.wallets);
      setGoals(dash.goals);
      setDebts(dash.debts);
      setRecurring(dash.recurring);
      setAssets(dash.assets);
      setWishlists(dash.wishlists);
      if (dash.profile) {
        if (dash.profile.name) setProfileName(dash.profile.name);
        setProfileAvatar(dash.profile.avatar ?? null);
      }
      if (!search) {
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify({
            transactions: dash.transactions,
            budgets: dash.budgets,
            wallets: dash.wallets,
            goals: dash.goals,
            debts: dash.debts,
            recurring: dash.recurring,
            assets: dash.assets,
            wishlists: dash.wishlists,
          }));
        } catch {}
      }
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }, [month, search, handleAuthError]);

  useEffect(() => {
    load();
  }, [load]);

  // Deep link: /?tab=activity, /?tab=analytics, atau /?tab=wallets
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t === "activity" || t === "analytics" || t === "wallets") setTab(t);
  }, []);

  // Debounce pencarian
  useEffect(() => {
    const id = setTimeout(() => setSearch(query.trim()), 300);
    return () => clearTimeout(id);
  }, [query]);

  function openSheet(tx: Transaction | null, type: TxType = "expense") {
    setSheet((prev) => ({ tx, type, nonce: (prev?.nonce ?? 0) + 1 }));
  }

  async function saveTransaction(payload: TxPayload) {
    const id = sheet?.tx?.id;
    const { roundup, ...txBody } = payload;
    const res = await fetch(id ? `/api/transactions/${id}` : "/api/transactions", {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(txBody),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      const msg = (await res.json().catch(() => ({}))).error ?? "Gagal menyimpan";
      setError(msg);
      notify("error", "Gagal menyimpan transaksi", msg);
      return;
    }
    if (roundup && roundup.amount > 0) {
      await fetch(`/api/goals/${roundup.goalId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addAmount: roundup.amount }),
      });
    }
    setSheet(null);
    notify(
      "success",
      id ? "Transaksi diperbarui" : "Transaksi ditambahkan",
      roundup
        ? `${payload.category} · ${formatIDR(payload.amount)} (+${formatIDR(roundup.amount)} ditabung)`
        : `${payload.category} · ${formatIDR(payload.amount)}`,
    );
    // Pindah ke bulan transaksi kalau berada di luar bulan yang dilihat
    if (!payload.date.startsWith(month)) setMonth(payload.date.slice(0, 7));
    else await load();
  }

  function deleteTransaction() {
    const id = sheet?.tx?.id;
    if (!id) return;
    setConfirmState({
      title: "Hapus Transaksi?",
      message: "Transaksi yang dihapus tidak dapat dikembalikan dan saldo akan diperbarui.",
      confirmLabel: "Hapus",
      onConfirm: async () => {
        const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
        if (handleAuthError(res)) return;
        if (!res.ok) {
          notify("error", "Gagal menghapus transaksi");
          return;
        }
        setSheet(null);
        notify("success", "Transaksi dihapus");
        await load();
      },
    });
  }

  async function saveBudget(category: string, limit: number) {
    const res = await fetch("/api/budgets", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, limit }),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      const msg = (await res.json().catch(() => ({}))).error ?? "Gagal menyimpan anggaran";
      notify("error", "Gagal menyimpan anggaran", msg);
      return;
    }
    notify("success", limit > 0 ? `Anggaran ${category} disimpan` : `Batas ${category} dihapus`, limit > 0 ? formatIDR(limit) : undefined);
    await load();
  }

  function openWalletSheet(provider?: string, wallet?: Wallet | null) {
    setWalletSheet((prev) => ({ wallet: wallet ?? null, provider, nonce: (prev?.nonce ?? 0) + 1 }));
  }

  async function saveWallet(payload: {
    name: string;
    provider: string;
    accountNumber: string;
    initialBalance: number;
    balance?: number;
  }) {
    const editing = walletSheet?.wallet;
    const url = editing ? `/api/wallets/${editing.id}` : "/api/wallets";
    const res = await fetch(url, {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      const msg = (await res.json().catch(() => ({}))).error ?? "Gagal menyimpan dompet";
      notify("error", editing ? "Gagal memperbarui akun" : "Gagal menambah akun", msg);
      return;
    }
    setWalletSheet(null);
    notify(
      "success",
      editing ? `${payload.name} diperbarui` : `${payload.name} ditambahkan`,
      formatIDR(payload.balance ?? payload.initialBalance),
    );
    await load();
  }

  function deleteWallet(id: string) {
    const w = wallets.find((item) => item.id === id);
    setConfirmState({
      title: `Hapus ${w?.name ?? "Akun"}?`,
      message: "Riwayat transaksi lama tetap tersimpan, namun tidak lagi terhubung ke akun ini.",
      confirmLabel: "Hapus",
      onConfirm: async () => {
        const res = await fetch(`/api/wallets/${id}`, { method: "DELETE" });
        if (handleAuthError(res)) return;
        if (!res.ok) {
          notify("error", "Gagal menghapus dompet");
          return;
        }
        if (walletFilter === id) setWalletFilter("all");
        notify("success", `${w?.name ?? "Akun"} dihapus`);
        await load();
      },
    });
  }

  async function transferBalance(payload: {
    fromWalletId: string;
    toWalletId: string;
    amount: number;
    date: string;
    note: string;
  }) {
    const res = await fetch("/api/wallets/transfer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      const msg = (await res.json().catch(() => ({}))).error ?? "Gagal memproses transfer";
      notify("error", "Transfer gagal", msg);
      return;
    }
    setTransferOpen(false);
    notify("success", "Transfer berhasil", formatIDR(payload.amount));
    if (!payload.date.startsWith(month)) setMonth(payload.date.slice(0, 7));
    else await load();
  }

  async function createGoal(payload: { name: string; targetAmount: number; savedAmount: number; deadline: string | null }) {
    const res = await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      const msg = (await res.json().catch(() => ({}))).error ?? "Gagal menambah target";
      notify("error", "Gagal menambah target", msg);
      return;
    }
    setGoalSheetOpen(false);
    notify("success", `Target "${payload.name}" dibuat`, formatIDR(payload.targetAmount));
    await load();
  }

  async function topupGoal(addAmount: number) {
    if (!topupGoalTarget) return;
    const res = await fetch(`/api/goals/${topupGoalTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ addAmount }),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      notify("error", "Gagal menabung");
      return;
    }
    const gName = topupGoalTarget.name;
    setTopupGoalTarget(null);
    notify("success", `Berhasil menabung ke ${gName}`, `+${formatIDR(addAmount)}`);
    await load();
  }

  function deleteGoal(id: string) {
    const g = goals.find((item) => item.id === id);
    setConfirmState({
      title: `Hapus Target "${g?.name ?? ""}"?`,
      message: "Progres target tabungan ini akan dihapus.",
      confirmLabel: "Hapus",
      onConfirm: async () => {
        const res = await fetch(`/api/goals/${id}`, { method: "DELETE" });
        if (handleAuthError(res)) return;
        if (!res.ok) {
          notify("error", "Gagal menghapus target");
          return;
        }
        notify("success", "Target tabungan dihapus");
        await load();
      },
    });
  }

  async function createDebt(payload: { kind: "debt" | "receivable"; person: string; amount: number; dueDate: string | null; note: string }) {
    const res = await fetch("/api/debts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      const msg = (await res.json().catch(() => ({}))).error ?? "Gagal mencatat hutang/piutang";
      notify("error", "Gagal menyimpan", msg);
      return;
    }
    setDebtSheetOpen(false);
    notify("success", payload.kind === "debt" ? `Hutang ke ${payload.person} dicatat` : `Piutang dari ${payload.person} dicatat`, formatIDR(payload.amount));
    await load();
  }

  async function toggleDebtPaid(item: DebtItem) {
    const res = await fetch(`/api/debts/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paid: !item.paid }),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      notify("error", "Gagal memperbarui status");
      return;
    }
    notify("success", !item.paid ? `${item.person} ditandai lunas` : `${item.person} ditandai belum lunas`);
    await load();
  }

  function deleteDebt(id: string) {
    const item = debts.find((d) => d.id === id);
    setConfirmState({
      title: `Hapus Catatan ${item?.person ?? ""}?`,
      message: "Catatan hutang/piutang ini akan dihapus permanen.",
      confirmLabel: "Hapus",
      onConfirm: async () => {
        const res = await fetch(`/api/debts/${id}`, { method: "DELETE" });
        if (handleAuthError(res)) return;
        if (!res.ok) {
          notify("error", "Gagal menghapus catatan");
          return;
        }
        notify("success", "Catatan dihapus");
        await load();
      },
    });
  }

  async function createRecurring(payload: {
    type: TxType;
    title: string;
    amount: number;
    category: string;
    dayOfMonth: number;
    walletId: string | null;
  }) {
    const res = await fetch("/api/recurring", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      const msg = (await res.json().catch(() => ({}))).error ?? "Gagal menambah template";
      notify("error", "Gagal menyimpan", msg);
      return;
    }
    setRecurringSheetOpen(false);
    notify("success", `Template "${payload.title}" disimpan`, `Setiap tgl ${payload.dayOfMonth}`);
    await load();
  }

  async function runRecurring(item: RecurringItem) {
    const res = await fetch(`/api/recurring/${item.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: todayLocal() }),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      notify("error", "Gagal mencatat transaksi rutin");
      return;
    }
    notify("success", `"${item.title}" dicatat`, formatIDR(item.amount));
    await load();
  }

  function deleteRecurring(id: string) {
    const item = recurring.find((r) => r.id === id);
    setConfirmState({
      title: `Hapus Template "${item?.title ?? ""}"?`,
      message: "Transaksi yang sudah pernah dicatat tetap tersimpan.",
      confirmLabel: "Hapus",
      onConfirm: async () => {
        const res = await fetch(`/api/recurring/${id}`, { method: "DELETE" });
        if (handleAuthError(res)) return;
        if (!res.ok) {
          notify("error", "Gagal menghapus template");
          return;
        }
        notify("success", "Template rutin dihapus");
        await load();
      },
    });
  }

  async function createAsset(payload: { name: string; kind: string; amount: number }) {
    const res = await fetch("/api/assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      notify("error", "Gagal menambah aset");
      return;
    }
    setAssetSheetOpen(false);
    notify("success", `Aset "${payload.name}" ditambahkan`, formatIDR(payload.amount));
    await load();
  }

  function deleteAsset(id: string) {
    const item = assets.find((a) => a.id === id);
    setConfirmState({
      title: `Hapus Aset "${item?.name ?? ""}"?`,
      message: "Catatan aset ini akan dihapus.",
      confirmLabel: "Hapus",
      onConfirm: async () => {
        const res = await fetch(`/api/assets/${id}`, { method: "DELETE" });
        if (handleAuthError(res)) return;
        if (!res.ok) {
          notify("error", "Gagal menghapus aset");
          return;
        }
        notify("success", "Aset dihapus");
        await load();
      },
    });
  }

  async function handleSplitBill(payload: {
    title: string;
    totalAmount: number;
    friends: string[];
    walletId: string | null;
    date: string;
  }) {
    const count = payload.friends.length + 1;
    const share = Math.round(payload.totalAmount / count);
    const txRes = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "expense",
        amount: share,
        category: "Makan",
        note: `Split Bill: ${payload.title}`,
        date: payload.date,
        walletId: payload.walletId,
      }),
    });
    if (handleAuthError(txRes)) return;
    await Promise.all(
      payload.friends.map((person) =>
        fetch("/api/debts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: "receivable",
            person,
            amount: share,
            dueDate: null,
            note: `Patungan: ${payload.title}`,
          }),
        }),
      ),
    );
    setSplitBillOpen(false);
    notify("success", "Split Bill dicatat", `${formatIDR(share)}/orang · ${payload.friends.length} piutang dibuat`);
    await load();
  }

  async function handleImport(
    rows: { date: string; note: string; amount: number; type: TxType; category: string }[],
    walletId: string | null,
  ) {
    let count = 0;
    for (const r of rows) {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...r, walletId }),
      });
      if (handleAuthError(res)) return;
      if (res.ok) count++;
    }
    setImportOpen(false);
    notify("success", `${count} transaksi diimpor`);
    await load();
  }

  async function handleQuickFavorite(fav: { label: string; amount: number; category: string }) {
    const res = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "expense",
        amount: fav.amount,
        category: fav.category,
        note: fav.label,
        date: todayLocal(),
        walletId: wallets[0]?.id ?? null,
      }),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      notify("error", "Gagal mencatat");
      return;
    }
    notify("success", `${fav.label} dicatat`, formatIDR(fav.amount));
    await load();
  }

  async function createWishlist(payload: { name: string; price: number; priority: "low" | "medium" | "high"; note: string }) {
    const res = await fetch("/api/wishlists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      notify("error", "Gagal menambah wishlist");
      return;
    }
    setWishlistOpen(false);
    notify("success", `"${payload.name}" masuk Wishlist`, formatIDR(payload.price));
    await load();
  }

  async function buyWishlist(item: WishlistItem) {
    const res = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "expense",
        amount: item.price,
        category: "Belanja",
        note: `Wishlist: ${item.name}`,
        date: todayLocal(),
        walletId: wallets[0]?.id ?? null,
      }),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      notify("error", "Gagal mencatat pembelian");
      return;
    }
    await fetch(`/api/wishlists/${item.id}`, { method: "DELETE" });
    notify("success", `"${item.name}" dibeli!`, formatIDR(item.price));
    await load();
  }

  function deleteWishlist(id: string) {
    const item = wishlists.find((w) => w.id === id);
    setConfirmState({
      title: `Hapus "${item?.name ?? ""}"?`,
      message: "Barang ini akan dihapus dari daftar Wishlist.",
      confirmLabel: "Hapus",
      onConfirm: async () => {
        const res = await fetch(`/api/wishlists/${id}`, { method: "DELETE" });
        if (handleAuthError(res)) return;
        if (!res.ok) {
          notify("error", "Gagal menghapus wishlist");
          return;
        }
        notify("success", "Wishlist dihapus");
        await load();
      },
    });
  }

  async function checkoutShopping(total: number, summaryNote: string) {
    const res = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "expense",
        amount: total,
        category: "Belanja",
        note: `Belanja: ${summaryNote}`,
        date: todayLocal(),
        walletId: wallets[0]?.id ?? null,
      }),
    });
    if (handleAuthError(res)) return;
    if (!res.ok) {
      notify("error", "Gagal mencatat belanja");
      return;
    }
    notify("success", "Belanja dicatat", formatIDR(total));
    await load();
  }

  const visible = useMemo(
    () =>
      data.items.filter(
        (t) =>
          (filter === "all" || t.type === filter) &&
          (walletFilter === "all" || t.walletId === walletFilter) &&
          (categoryFilter === "all" || t.category === categoryFilter),
      ),
    [data.items, filter, walletFilter, categoryFilter],
  );

  async function saveProfile(payload: { name: string; avatar?: string | null; currentPassword?: string; newPassword?: string }): Promise<boolean> {
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (handleAuthError(res)) return false;
    if (!res.ok) {
      const msg = (await res.json().catch(() => ({}))).error ?? "Gagal memperbarui profil";
      notify("error", "Gagal memperbarui profil", msg);
      return false;
    }
    const updated = await res.json().catch(() => ({}));
    setProfileName(payload.name);
    if ("avatar" in updated) setProfileAvatar(updated.avatar ?? null);
    await updateSession({ name: payload.name }).catch(() => {});
    notify("success", "Profil diperbarui", payload.newPassword ? "Nama dan password tersimpan" : payload.name);
    return true;
  }

  const expenseTotal = data.summary.expense;

  if (savedPin && !unlocked) {
    return <PinLockScreen expectedPin={savedPin} onUnlock={() => setUnlocked(true)} />;
  }

  return (
    <>
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => setProfileOpen(true)}
          className={`group min-w-0 max-w-full items-center gap-3 rounded-full pr-2 text-left transition hover:bg-black/[0.04] active:scale-[0.98] sm:max-w-xs ${
            tab === "home" ? "hidden md:flex" : "flex"
          }`}
        >
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#062870] text-sm font-semibold text-white shadow-sm shadow-[#062870]/25">
            {profileAvatar ? (
              <img src={profileAvatar} alt={userName || "Profil"} className="h-full w-full rounded-full object-cover" />
            ) : (
              initials
            )}
            <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[#062870] shadow ring-1 ring-black/5">
              <Pencil className="h-2.5 w-2.5" />
            </span>
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#8e8e93]">Selamat datang</p>
            <p className="truncate text-sm font-semibold text-[#1c1c1e] group-hover:text-[#062870]">{userName || "Uang Tracker"}</p>
          </div>
        </button>

        {/* Desktop navigation tabs */}
        <nav aria-label="Navigasi desktop" className="surface hidden items-center justify-center gap-1 rounded-full p-1 md:order-3 md:flex md:w-full lg:order-none lg:w-auto">
          {(
            [
              { id: "home", label: "Beranda" },
              { id: "activity", label: "Riwayat" },
              { id: "analytics", label: "Analitik" },
              { id: "wallets", label: "Dompet" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex-1 rounded-full px-4 py-1.5 text-xs font-semibold transition lg:flex-initial ${
                tab === item.id ? "bg-[#111318] text-white shadow-sm" : "text-[#8e8e93] hover:text-[#1c1c1e]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
          <div className="surface flex min-w-0 flex-1 items-center justify-between gap-1 rounded-full p-1 sm:flex-initial">
            <button
              onClick={() => setMonth((m) => shiftMonth(m, -1))}
              aria-label="Bulan sebelumnya"
              className="shrink-0 rounded-full p-1.5 text-[#8e8e93] transition hover:bg-[#f2f2f7] hover:text-[#1c1c1e]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-0 flex-1 truncate px-1 text-center text-xs font-semibold text-[#1c1c1e] sm:min-w-[7.5rem] sm:flex-initial">
              {formatMonth(month)}
            </span>
            <button
              onClick={() => setMonth((m) => shiftMonth(m, 1))}
              aria-label="Bulan berikutnya"
              className="shrink-0 rounded-full p-1.5 text-[#8e8e93] transition hover:bg-[#f2f2f7] hover:text-[#1c1c1e]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={() => openSheet(null, "expense")}
            className="hidden items-center gap-1.5 rounded-full bg-[#062870] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-[#062870]/25 transition hover:brightness-110 active:scale-[0.98] md:inline-flex"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah</span>
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? "Mode terang" : "Mode gelap"}
            className="surface shrink-0 rounded-full p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 active:scale-95"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setPinSetupOpen(true)}
            aria-label="Kunci PIN"
            className={`surface shrink-0 rounded-full p-2.5 transition active:scale-95 ${
              savedPin ? "text-[#007AFF]" : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Lock className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() =>
              setConfirmState({
                title: "Keluar dari Akun?",
                message: "Anda perlu masuk kembali untuk melihat catatan keuangan Anda.",
                confirmLabel: "Keluar",
                busyLabel: "Keluar...",
                onConfirm: async () => {
                  try {
                    await signOut({ redirect: false });
                  } catch {}
                  notify("info", "Berhasil keluar", "Sampai jumpa lagi!");
                  window.location.href = "/login";
                },
              })
            }
            aria-label="Keluar"
            className="surface shrink-0 rounded-full p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 active:scale-95"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {error && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span className="min-w-0 flex-1 font-medium">{error}</span>
          <button onClick={() => setError(null)} className="shrink-0 font-semibold hover:underline">
            Tutup
          </button>
        </div>
      )}

      {toast && <ToastAlert toast={toast} onDismiss={() => setToast(null)} />}

      <div className={`mt-6 transition md:mt-8 ${loading && data.items.length > 0 ? "opacity-70" : ""}`}>
        {loading && data.items.length === 0 && wallets.length === 0 ? (
          <div className="animate-fade-up space-y-5 md:grid md:grid-cols-12 md:gap-8 md:space-y-0">
            <div className="space-y-4 md:col-span-5">
              <div className="skeleton h-48 rounded-3xl" />
              <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="skeleton h-20 rounded-2xl" />
                ))}
              </div>
              <div className="skeleton h-16 rounded-[20px]" />
            </div>
            <div className="space-y-4 md:col-span-7">
              <div className="skeleton h-36 rounded-[22px]" />
              <div className="skeleton h-16 rounded-[20px]" />
              <div className="skeleton h-16 rounded-[20px]" />
              <div className="skeleton h-16 rounded-[20px]" />
            </div>
          </div>
        ) : (
          <>
            {tab === "home" && (
          <div key="home" className="animate-fade-up space-y-7 md:grid md:grid-cols-12 md:items-start md:gap-8 md:space-y-0">
            <div className="min-w-0 space-y-4 md:col-span-5">
              <BalanceCard
                balance={data.summary.balance}
                income={data.summary.income}
                expense={data.summary.expense}
                month={month}
                privateMode={privateMode}
                currency={currency}
                onTogglePrivate={togglePrivateMode}
                onCycleCurrency={cycleCurrency}
                wallets={wallets}
                userInitials={initials}
                profileAvatar={profileAvatar}
                onOpenProfile={() => setProfileOpen(true)}
                onOpenWallets={() => setTab("wallets")}
                hasReminders={debts.some((d) => !d.paid) || recurring.length > 0}
              />

              {/* Primary Action Row: Deposit / Transfer / Withdraw ala fintech reference */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openSheet(null, "income")}
                  className="surface flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-xs font-semibold text-[#1c1c1e] transition hover:bg-white/90 active:scale-[0.98]"
                >
                  <ArrowUp className="h-4 w-4 rotate-45 text-emerald-600" />
                  <span>Pemasukan</span>
                </button>

                <button
                  type="button"
                  aria-label="Transfer antar dompet"
                  onClick={() => {
                    if (wallets.length < 2) {
                      notify("info", "Minimal 2 akun diperlukan", "Tambahkan bank atau e-wallet terlebih dahulu.");
                      setTab("wallets");
                    } else {
                      setTransferOpen(true);
                    }
                  }}
                  className="surface flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#1c1c1e] transition hover:bg-white/90 active:scale-95"
                >
                  <ArrowRightLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => openSheet(null, "expense")}
                  className="surface flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-xs font-semibold text-[#1c1c1e] transition hover:bg-white/90 active:scale-[0.98]"
                >
                  <ArrowDown className="h-4 w-4 -rotate-45 text-rose-600" />
                  <span>Pengeluaran</span>
                </button>
              </div>

              <DailyAllowanceCard
                income={data.summary.income}
                expense={data.summary.expense}
                month={month}
                privateMode={privateMode}
              />

              <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                <button
                  onClick={() => setSplitBillOpen(true)}
                  className="surface flex flex-col items-center justify-center gap-1 rounded-2xl px-1.5 py-2.5 text-[11px] font-semibold text-[#1c1c1e] transition hover:bg-[#e5e5ea]/50 active:scale-[0.98]"
                >
                  <Users className="h-3.5 w-3.5 shrink-0 text-[#007AFF]" />
                  <span className="truncate">Patungan</span>
                </button>
                <button
                  onClick={() => setPaydayOpen(true)}
                  className="surface flex flex-col items-center justify-center gap-1 rounded-2xl px-1.5 py-2.5 text-[11px] font-semibold text-[#1c1c1e] transition hover:bg-[#e5e5ea]/50 active:scale-[0.98]"
                >
                  <Split className="h-3.5 w-3.5 shrink-0 text-[#34C759]" />
                  <span className="truncate">Bagi Gaji</span>
                </button>
                <button
                  onClick={() => setShoppingOpen(true)}
                  className="surface flex flex-col items-center justify-center gap-1 rounded-2xl px-1.5 py-2.5 text-[11px] font-semibold text-[#1c1c1e] transition hover:bg-[#e5e5ea]/50 active:scale-[0.98]"
                >
                  <ListChecks className="h-3.5 w-3.5 shrink-0 text-[#FF9500]" />
                  <span className="truncate">Belanja{shoppingList.length > 0 ? ` (${shoppingList.length})` : ""}</span>
                </button>
                <button
                  onClick={() => setInstallmentOpen(true)}
                  className="surface flex flex-col items-center justify-center gap-1 rounded-2xl px-1.5 py-2.5 text-[11px] font-semibold text-[#1c1c1e] transition hover:bg-[#e5e5ea]/50 active:scale-[0.98]"
                >
                  <Percent className="h-3.5 w-3.5 shrink-0 text-[#5856D6]" />
                  <span className="truncate">Cicilan</span>
                </button>
              </div>

              <RemindersBanner debts={debts} recurring={recurring} onOpenWallets={() => setTab("wallets")} />
            </div>

            <div className="min-w-0 space-y-6 md:col-span-7">
              <WalletStrip wallets={wallets} onAdd={(p) => openWalletSheet(p)} onManage={() => setTab("wallets")} />

              {/* Transaksi Favorit 1-Tap */}
              <section>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#8e8e93]">Catat Cepat</p>
                  <button onClick={() => setFavoritesOpen(true)} className="text-xs font-semibold text-[#007AFF] hover:underline">
                    Atur
                  </button>
                </div>
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                  {favorites.map((fav, idx) => (
                    <button
                      key={`${fav.label}-${idx}`}
                      onClick={() => handleQuickFavorite(fav)}
                      className="surface inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[#1c1c1e] transition hover:bg-[#e5e5ea]/50 active:scale-95"
                    >
                      <span>{fav.label}</span>
                      <span className="text-[#007AFF] tabular-nums">{formatIDR(fav.amount)}</span>
                    </button>
                  ))}
                  {favorites.length === 0 && (
                    <button
                      onClick={() => setFavoritesOpen(true)}
                      className="surface rounded-full px-3.5 py-2 text-xs font-semibold text-[#007AFF]"
                    >
                      + Tambah Catat Cepat
                    </button>
                  )}
                </div>
              </section>

              <section>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#1c1c1e]">Transaksi terbaru</h2>
                  <button onClick={() => setTab("activity")} className="text-xs font-semibold text-[#007AFF] hover:underline">
                    Lihat semua
                  </button>
                </div>
                <TransactionList
                  items={data.items.slice(0, 5)}
                  onSelect={(tx) => openSheet(tx)}
                  emptyText="Belum ada transaksi bulan ini. Tekan + untuk menambah."
                />
              </section>
            </div>
          </div>
        )}

        {tab === "activity" && (
          <div key="activity" className="animate-fade-up space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#1c1c1e]">Riwayat</h2>
                <p className="text-xs text-[#8e8e93]">{visible.length} dari {data.items.length} transaksi</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setImportOpen(true)}
                  className="surface flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-[#1c1c1e] transition hover:bg-black/[0.03]"
                >
                  <Upload className="h-3.5 w-3.5 text-[#007AFF]" />
                  Impor
                </button>
                <button
                  onClick={() => setReportOpen(true)}
                  className="surface flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-[#1c1c1e] transition hover:bg-black/[0.03]"
                >
                  <FileText className="h-3.5 w-3.5 text-[#5856D6]" />
                  PDF
                </button>
                <a
                  href={`/api/transactions/export?month=${month}`}
                  className="surface flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-[#1c1c1e] transition hover:bg-black/[0.03]"
                >
                  <Download className="h-3.5 w-3.5 text-[#007AFF]" />
                  CSV
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="surface flex flex-1 items-center gap-2 rounded-2xl px-4 py-2.5 focus-within:border-[#007AFF] focus-within:ring-4 focus-within:ring-[#007AFF]/10">
                <Search className="h-4 w-4 shrink-0 text-[#8e8e93]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari catatan atau kategori"
                  className="min-w-0 flex-1 bg-transparent text-sm text-[#1c1c1e] outline-none placeholder:text-[#8e8e93]"
                />
                {query && (
                  <button onClick={() => setQuery("")} aria-label="Hapus pencarian" className="text-[#8e8e93] hover:text-[#1c1c1e]">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="surface grid grid-cols-3 gap-1 rounded-2xl p-1 text-xs font-semibold md:w-72 md:shrink-0">
                {(["all", "income", "expense"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`rounded-xl py-2 transition ${filter === f ? "bg-[#1c1c1e] text-white shadow-sm" : "text-[#8e8e93] hover:text-[#1c1c1e]"}`}
                  >
                    {f === "all" ? "Semua" : f === "income" ? "Masuk" : "Keluar"}
                  </button>
                ))}
              </div>
            </div>

            {wallets.length > 0 && (
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                <button
                  onClick={() => setWalletFilter("all")}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    walletFilter === "all"
                      ? "border-[#1c1c1e] bg-[#1c1c1e] text-white"
                      : "border-black/[0.08] bg-white text-[#1c1c1e] hover:bg-[#e5e5ea]/50"
                  }`}
                >
                  Semua Akun
                </button>
                {wallets.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => setWalletFilter(w.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition ${
                      walletFilter === w.id
                        ? "border-[#007AFF] bg-[#007AFF]/10 text-[#007AFF]"
                        : "border-black/[0.08] bg-white text-[#1c1c1e] hover:bg-[#e5e5ea]/50"
                    }`}
                  >
                    <BankLogo provider={w.provider} className="h-4 w-4 rounded-[4px]" />
                    <span>{w.name}</span>
                  </button>
                ))}
              </div>
            )}

            {data.items.length > 0 && (
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
                {["all", ...Array.from(new Set(data.items.map((t) => t.category)))].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      categoryFilter === cat
                        ? "bg-[#007AFF] text-white shadow-sm"
                        : "bg-[#f2f2f7] text-[#636366] hover:bg-[#e5e5ea] hover:text-[#1c1c1e]"
                    }`}
                  >
                    {cat === "all" ? "Semua Kategori" : cat}
                  </button>
                ))}
              </div>
            )}

            <TransactionList
              items={visible}
              onSelect={(tx) => openSheet(tx)}
              onAdd={() => openSheet(null, "expense")}
              emptyText={search ? `Tidak ada hasil untuk "${search}".` : "Belum ada transaksi."}
            />
          </div>
        )}

        {tab === "analytics" && (
          <div key="analytics" className="animate-fade-up space-y-6 md:grid md:grid-cols-12 md:items-start md:gap-8 md:space-y-0">
            <div className="min-w-0 space-y-4 md:col-span-5">
              <div>
                <h2 className="text-xl font-bold text-[#1c1c1e]">Statistik Pengeluaran</h2>
                <p className="text-xs text-[#8e8e93]">{formatMonth(month)}</p>
              </div>

              {data.categories.length === 0 ? (
                <div className="surface rounded-[24px] px-4 py-10 text-center text-sm text-[#8e8e93]">Belum ada pengeluaran bulan ini.</div>
              ) : (
                <ExpenseBubbles
                  items={data.categories.slice(0, 6)}
                  total={expenseTotal}
                  month={month}
                  onBack={() => setTab("home")}
                  onViewAll={() => setTab("activity")}
                />
              )}

              <ExpenseChart items={data.items} month={month} />

              <HealthCard
                income={data.summary.income}
                expense={data.summary.expense}
                prevExpense={data.prevSummary?.expense ?? 0}
                balance={data.summary.balance}
                goals={goals}
                debts={debts}
                assets={assets}
                privateMode={privateMode}
              />

              <MonthComparisonCard
                income={data.summary.income}
                expense={data.summary.expense}
                prevIncome={data.prevSummary?.income ?? 0}
                prevExpense={data.prevSummary?.expense ?? 0}
                categories={data.categories}
                prevCategories={data.prevCategories ?? []}
              />

              <SpendingCalendar items={data.items} month={month} />
            </div>

            <div className="min-w-0 space-y-8 md:col-span-7">
              <EmergencyCalculator
                monthlyExpense={data.summary.expense}
                onCreateEmergencyGoal={(targetAmount) =>
                  createGoal({ name: "Dana Darurat", targetAmount, savedAmount: 0, deadline: null })
                }
              />

              <GoalsSection
                goals={goals}
                onAddGoal={() => setGoalSheetOpen(true)}
                onTopup={(g) => setTopupGoalTarget(g)}
                onDelete={deleteGoal}
              />

              <SavingsChallenge
                goals={goals}
                onAddToGoal={async (goalId, amount, goalName) => {
                  const res = await fetch(`/api/goals/${goalId}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ addAmount: amount }),
                  });
                  if (handleAuthError(res)) return;
                  if (!res.ok) {
                    notify("error", "Gagal menabung ke target");
                    return;
                  }
                  notify("success", `Tantangan menabung +${formatIDR(amount)}`, `Masuk ke ${goalName}`);
                  await load();
                }}
              />

              <section className="space-y-3">
                <div>
                  <h2 className="text-base font-bold text-[#1c1c1e]">Anggaran bulanan</h2>
                  <p className="text-xs text-[#8e8e93]">Atur batas per kategori. Kosongkan untuk menghapus.</p>
                </div>
                <BudgetList items={budgets} onSave={saveBudget} />
              </section>
            </div>
          </div>
        )}

        {tab === "wallets" && (
          <div key="wallets" className="animate-fade-up space-y-8">
            <WalletsView
              wallets={wallets}
              onAdd={(p) => openWalletSheet(p)}
              onEdit={(w) => openWalletSheet(undefined, w)}
              onTransfer={() => setTransferOpen(true)}
              onDelete={deleteWallet}
            />

            <AssetsSection
              assets={assets}
              privateMode={privateMode}
              onAdd={() => setAssetSheetOpen(true)}
              onDelete={deleteAsset}
            />

            <WishlistSection
              items={wishlists}
              balance={data.summary.balance}
              onAdd={() => setWishlistOpen(true)}
              onBuy={buyWishlist}
              onDelete={deleteWishlist}
            />

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <RecurringSection
                items={recurring}
                onAdd={() => setRecurringSheetOpen(true)}
                onRun={runRecurring}
                onDelete={deleteRecurring}
              />
              <DebtsSection
                debts={debts}
                onAdd={() => setDebtSheetOpen(true)}
                onTogglePaid={toggleDebtPaid}
                onDelete={deleteDebt}
              />
            </div>
          </div>
        )}
          </>
        )}
      </div>

      <BottomNav tab={tab} onTab={setTab} onAdd={() => openSheet(null, "expense")} />

      {sheet && (
        <TransactionSheet
          key={sheet.nonce}
          initial={sheet.tx}
          defaultType={sheet.type}
          defaultDate={sheet.tx?.date ?? (month === thisMonthLocal() ? todayLocal() : `${month}-01`)}
          wallets={wallets}
          goals={goals}
          onSubmit={saveTransaction}
          onDelete={sheet.tx ? async () => deleteTransaction() : undefined}
          onClose={() => setSheet(null)}
        />
      )}

      {installmentOpen && (
        <InstallmentSheet
          onCreateRecurring={async (title, monthlyAmount) => {
            await createRecurring({
              type: "expense",
              title,
              amount: monthlyAmount,
              category: "Tagihan",
              dayOfMonth: new Date().getDate(),
              walletId: wallets[0]?.id ?? null,
            });
          }}
          onClose={() => setInstallmentOpen(false)}
        />
      )}

      {walletSheet && (
        <WalletSheet
          key={walletSheet.nonce}
          initial={walletSheet.wallet}
          defaultProvider={walletSheet.provider}
          onSubmit={saveWallet}
          onClose={() => setWalletSheet(null)}
        />
      )}

      {transferOpen && (
        <TransferSheet
          wallets={wallets}
          onSubmit={transferBalance}
          onClose={() => setTransferOpen(false)}
        />
      )}

      {goalSheetOpen && (
        <GoalSheet
          onSubmit={createGoal}
          onClose={() => setGoalSheetOpen(false)}
        />
      )}

      {debtSheetOpen && (
        <DebtSheet
          onSubmit={createDebt}
          onClose={() => setDebtSheetOpen(false)}
        />
      )}

      {recurringSheetOpen && (
        <RecurringSheet
          wallets={wallets}
          onSubmit={createRecurring}
          onClose={() => setRecurringSheetOpen(false)}
        />
      )}

      {assetSheetOpen && (
        <AssetSheet
          onSubmit={createAsset}
          onClose={() => setAssetSheetOpen(false)}
        />
      )}

      {wishlistOpen && (
        <WishlistSheet
          onSubmit={createWishlist}
          onClose={() => setWishlistOpen(false)}
        />
      )}

      {paydayOpen && (
        <PaydaySheet
          onSaveSavingsGoal={async (amount) => {
            await createGoal({ name: "Tabungan Gajian", targetAmount: amount, savedAmount: 0, deadline: null });
          }}
          onClose={() => setPaydayOpen(false)}
        />
      )}

      {shoppingOpen && (
        <ShoppingListSheet
          items={shoppingList}
          onChange={saveShoppingList}
          onCheckout={checkoutShopping}
          onClose={() => setShoppingOpen(false)}
        />
      )}

      {splitBillOpen && (
        <SplitBillSheet
          wallets={wallets}
          onSubmit={handleSplitBill}
          onClose={() => setSplitBillOpen(false)}
        />
      )}

      {importOpen && (
        <ImportSheet
          wallets={wallets}
          onImport={handleImport}
          onClose={() => setImportOpen(false)}
        />
      )}

      {reportOpen && (
        <ReportSheet
          month={month}
          userName={userName}
          summary={data.summary}
          categories={data.categories}
          wallets={wallets}
          goals={goals}
          onClose={() => setReportOpen(false)}
        />
      )}

      {profileOpen && (
        <ProfileSheet
          initialName={userName}
          initialAvatar={profileAvatar}
          email={userEmail}
          onSubmit={saveProfile}
          onClose={() => setProfileOpen(false)}
        />
      )}

      {pinSetupOpen && (
        <PinSetupSheet
          hasPin={Boolean(savedPin)}
          onSavePin={savePin}
          onRemovePin={removePin}
          onClose={() => setPinSetupOpen(false)}
        />
      )}

      {favoritesOpen && (
        <FavoritesSheet
          favorites={favorites}
          onSave={saveFavorites}
          onClose={() => setFavoritesOpen(false)}
        />
      )}

      {topupGoalTarget && (
        <TopupGoalSheet
          goal={topupGoalTarget}
          onSubmit={topupGoal}
          onClose={() => setTopupGoalTarget(null)}
        />
      )}

      {confirmState && (
        <ConfirmDialog
          state={confirmState}
          busy={confirmBusy}
          onCancel={() => !confirmBusy && setConfirmState(null)}
          onConfirm={async () => {
            setConfirmBusy(true);
            try {
              await confirmState.onConfirm();
            } finally {
              setConfirmBusy(false);
              setConfirmState(null);
            }
          }}
        />
      )}
    </>
  );
}

function QuickAction({
  label,
  tone,
  onClick,
  children,
}: {
  label: string;
  tone: "emerald" | "rose" | "sky";
  onClick: () => void;
  children: React.ReactNode;
}) {
  const toneClass =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-600"
      : tone === "rose"
        ? "bg-rose-50 text-rose-600"
        : "bg-blue-50 text-blue-600";

  return (
    <button
      onClick={onClick}
      className="surface flex min-w-0 flex-col items-center gap-1.5 rounded-2xl px-1 py-3 text-[11px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50/70 active:scale-[0.98] sm:gap-2 sm:px-2 sm:py-3.5 sm:text-xs"
    >
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${toneClass}`}>{children}</span>
      <span className="w-full truncate text-center">{label}</span>
    </button>
  );
}
