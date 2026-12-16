import { neon } from "@neondatabase/serverless";

let tableEnsured = false;

export function getSql() {
  const url =
    process.env.DATABASE_URL ||
    process.env.DSAINPYTHON_DATABASE_URL ||
    process.env.DSAINPYTHON_POSTGRES_URL ||
    process.env.POSTGRES_URL;
  if (!url) return null;
  return neon(url);
}

export async function ensureProgressTable() {
  const sql = getSql();
  if (!sql) return null;
  if (!tableEnsured) {
    await sql`
      CREATE TABLE IF NOT EXISTS tracker_progress (
        sync_key TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    tableEnsured = true;
  }
  return sql;
}
