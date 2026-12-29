import { CATEGORIES, type TxType } from "@/lib/store";

export interface TxInput {
  type: TxType;
  amount: number;
  category: string;
  note: string;
  date: string;
  walletId: string | null;
}

type ParseResult<T = TxInput> = { ok: true; data: T } | { ok: false; error: string };

const fail = <T>(error: string): ParseResult<T> => ({ ok: false, error });

/** Validasi body untuk POST dan PUT transaksi. */
export function parseTxInput(body: unknown): ParseResult<TxInput> {
  if (!body || typeof body !== "object") return fail("Body tidak valid");
  const { type, amount, category, note, date, walletId } = body as Record<string, unknown>;

  if (type !== "income" && type !== "expense") return fail("type harus income atau expense");
  if (typeof amount !== "number" || !Number.isInteger(amount) || amount <= 0) {
    return fail("amount harus bilangan bulat > 0");
  }
  if (typeof category !== "string" || !CATEGORIES[type].includes(category)) {
    return fail("kategori tidak valid");
  }
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return fail("date harus YYYY-MM-DD");
  }
  if (note !== undefined && typeof note !== "string") return fail("note harus teks");
  if (walletId !== undefined && walletId !== null && typeof walletId !== "string") {
    return fail("walletId tidak valid");
  }

  return {
    ok: true,
    data: {
      type,
      amount,
      category,
      note: typeof note === "string" ? note.trim().slice(0, 255) : "",
      date,
      walletId: typeof walletId === "string" && walletId.trim() ? walletId.trim().slice(0, 36) : null,
    },
  };
}

export interface WalletInput {
  name: string;
  provider: string;
  accountNumber: string;
  initialBalance: number;
}

/** Validasi body untuk POST dompet/rekening. */
export function parseWalletInput(body: unknown): ParseResult<WalletInput> {
  if (!body || typeof body !== "object") return fail("Body tidak valid");
  const { name, provider, accountNumber, initialBalance } = body as Record<string, unknown>;

  if (typeof name !== "string" || !name.trim()) return fail("Nama dompet wajib diisi");
  if (typeof provider !== "string" || !provider.trim()) return fail("Penyedia bank/e-wallet wajib diisi");
  if (accountNumber !== undefined && typeof accountNumber !== "string") return fail("Nomor rekening tidak valid");
  const bal = initialBalance === undefined ? 0 : Number(initialBalance);
  if (!Number.isInteger(bal) || bal < 0) return fail("Saldo awal harus bilangan bulat >= 0");

  return {
    ok: true,
    data: {
      name: name.trim().slice(0, 50),
      provider: provider.trim().slice(0, 30),
      accountNumber: typeof accountNumber === "string" ? accountNumber.trim().slice(0, 30) : "",
      initialBalance: bal,
    },
  };
}
