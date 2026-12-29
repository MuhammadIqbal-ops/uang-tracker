/** Membangun klausa WHERE untuk tabel transactions milik satu pengguna. */
export function txWhere(
  userId: string,
  opts: { month?: string | null; q?: string | null; type?: "income" | "expense" | null } = {},
) {
  const clauses = ["user_id = ?"];
  const params: unknown[] = [userId];

  if (opts.month) {
    clauses.push("DATE_FORMAT(tx_date, '%Y-%m') = ?");
    params.push(opts.month);
  }
  if (opts.type) {
    clauses.push("type = ?");
    params.push(opts.type);
  }
  if (opts.q) {
    const like = `%${opts.q.replace(/[\\%_]/g, "\\$&")}%`;
    clauses.push("(note LIKE ? OR category LIKE ?)");
    params.push(like, like);
  }
  return { sql: clauses.join(" AND "), params };
}
