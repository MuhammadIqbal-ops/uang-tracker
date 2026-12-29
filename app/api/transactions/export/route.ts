import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { currentUserId, unauthorized } from "@/lib/session";
import { txWhere } from "@/lib/tx-query";

export const dynamic = "force-dynamic";

// Cegah CSV injection: nilai yang diawali = + - @ diberi apostrof di depan
function csvCell(value: string | number): string {
  let s = String(value);
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

// GET /api/transactions/export?month=YYYY-MM -> file CSV
export async function GET(req: Request) {
  const uid = await currentUserId();
  if (!uid) return unauthorized();

  const month = new URL(req.url).searchParams.get("month");
  if (month !== null && !/^\d{4}-\d{2}$/.test(month)) {
    return NextResponse.json({ error: "Format month harus YYYY-MM" }, { status: 400 });
  }

  const w = txWhere(uid, { month });
  const [rows] = await getPool().query<RowDataPacket[]>(
    `SELECT tx_date, type, category, amount, note
       FROM transactions WHERE ${w.sql}
      ORDER BY tx_date ASC, created_at ASC`,
    w.params,
  );

  const header = ["Tanggal", "Jenis", "Kategori", "Jumlah", "Catatan"].map(csvCell).join(",");
  const lines = rows.map((r) =>
    [
      csvCell(String(r.tx_date)),
      csvCell(r.type === "income" ? "Pemasukan" : "Pengeluaran"),
      csvCell(r.category),
      csvCell(Number(r.amount)),
      csvCell(r.note),
    ].join(","),
  );

  const filename = month ? `transaksi-${month}.csv` : "transaksi-semua.csv";
  return new NextResponse("\uFEFF" + [header, ...lines].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
