// Jalankan: npm run db:init
// 1. Menjalankan db/schema.sql (aman dijalankan berulang)
// 2. Menambahkan kolom user_id ke tabel transactions jika database lama belum memilikinya
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import mysql from "mysql2/promise";

const __dirname = dirname(fileURLToPath(import.meta.url));
const sql = readFileSync(join(__dirname, "..", "db", "schema.sql"), "utf8");
const dbName = process.env.DB_NAME ?? "uang_tracker";

const conn = await mysql.createConnection({
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  multipleStatements: true,
});

await conn.query(sql);

const [cols] = await conn.query(
  `SELECT COLUMN_NAME FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'transactions' AND COLUMN_NAME = 'user_id'`,
  [dbName],
);
if (cols.length === 0) {
  await conn.query(`
    ALTER TABLE transactions
      ADD COLUMN user_id CHAR(36) NULL AFTER id,
      ADD INDEX idx_user_date (user_id, tx_date),
      ADD CONSTRAINT fk_tx_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  `);
  console.log("↳ Kolom user_id ditambahkan ke transactions (data lama belum punya pemilik).");
}

const [walletCols] = await conn.query(
  `SELECT COLUMN_NAME FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'transactions' AND COLUMN_NAME = 'wallet_id'`,
  [dbName],
);
if (walletCols.length === 0) {
  await conn.query(`
    ALTER TABLE transactions
      ADD COLUMN wallet_id CHAR(36) NULL AFTER user_id,
      ADD INDEX idx_tx_wallet (wallet_id),
      ADD CONSTRAINT fk_tx_wallet FOREIGN KEY (wallet_id) REFERENCES wallets (id) ON DELETE SET NULL
  `);
  console.log("↳ Kolom wallet_id ditambahkan ke transactions.");
}

const [avatarCols] = await conn.query(
  `SELECT COLUMN_NAME FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'avatar'`,
  [dbName],
);
if (avatarCols.length === 0) {
  await conn.query(`ALTER TABLE users ADD COLUMN avatar TEXT NULL AFTER password_hash`);
  console.log("↳ Kolom avatar ditambahkan ke users.");
}

await conn.end();
console.log("✓ Database dan tabel siap.");
