import mysql, { type Pool } from "mysql2/promise";

// Pool dibuat sekali dan dipakai ulang (penting saat hot-reload di dev)
const globalForDb = globalThis as unknown as { __mysqlPool?: Pool };

export function getPool(): Pool {
  if (!globalForDb.__mysqlPool) {
    globalForDb.__mysqlPool = mysql.createPool({
      host: process.env.DB_HOST ?? "127.0.0.1",
      port: Number(process.env.DB_PORT ?? 3306),
      user: process.env.DB_USER ?? "root",
      password: process.env.DB_PASSWORD ?? "",
      database: process.env.DB_NAME ?? "uang_tracker",
      waitForConnections: true,
      connectionLimit: 10,
      connectTimeout: 8000,
      charset: "utf8mb4",
      dateStrings: true, // DATE dikembalikan sebagai string YYYY-MM-DD
    });
  }
  return globalForDb.__mysqlPool;
}
