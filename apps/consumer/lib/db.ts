/**
 * db — every write in the app, declared once, in SQL shape.
 *
 *   await db.insertInto("pickups", { user_id, status: "requested", … })
 *   await db.updateSet("sacks", { id: sackId, consumer_id }, { status: "pending" })
 *   await db.upsertInto("app_users", { id, full_name })
 *   const rows = await db.selectFrom("app_users", { id })
 *
 * Table + column names ARE the real database schema (Supabase Postgres —
 * see DESIGN_CONTRACT §6). Each call reads exactly like its SQL:
 *
 *   INSERT INTO pickups (user_id, status, address_text, …) VALUES (…)
 *   UPDATE sacks SET status = 'pending' WHERE id = … AND consumer_id = …
 *   INSERT INTO app_users (id, full_name) VALUES (…) ON CONFLICT (id) DO UPDATE
 *
 * The backend is chosen once in lib/supabase.ts: with env keys present the
 * same statement is forwarded to Postgres; without them the offline
 * emulator resolves it against local storage. Pushing to the real
 * database is therefore a switch of env keys — no call-site changes,
 * because every call site already speaks insert-into-this-table.
 *
 * OPTIONAL_COLUMNS lists columns the live table may not have yet. Live
 * writes that fail retry without those columns, so a schema gap can never
 * lose the essential fields (e.g. a user's name) while the database is
 * still catching up to the v1.1 schema.
 */
import { supabase } from "./supabase";

export type DBRow = Record<string, unknown>;
export type DBMatch = Record<string, unknown>;

/** Every table the app writes, exactly as in the database. */
export const TABLES = [
  "app_users",
  "pickups",
  "points_ledger",
  "redemptions",
  "rewards",
  "challenges",
  "badges",
  "sacks",
  "support_tickets",
  "pickup_chat_messages",
  "challenge_participants",
] as const;

export type TableName = (typeof TABLES)[number];

/** Columns that may be missing on the live table during rollout. */
const OPTIONAL_COLUMNS: { table: TableName; columns: string[] }[] = [
  { table: "app_users", columns: ["area", "landmark_notes", "expo_push_token"] },
];

function optionalColumnsFor(table: TableName): string[] {
  return OPTIONAL_COLUMNS.find((e) => e.table === table)?.columns ?? [];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type ChainableQuery = any;

function eqChain(query: ChainableQuery, match: DBMatch): ChainableQuery {
  let q = query;
  for (const [key, value] of Object.entries(match)) q = q.eq(key, value);
  return q;
}

/** INSERT INTO <table> (<cols>) VALUES (…). Accepts one row or many.
 * Returns the stored rows (id/created_at included once the DB assigns them). */
export async function insertInto(table: TableName, values: DBRow | DBRow[]): Promise<DBRow[]> {
  const rows = Array.isArray(values) ? values : [values];
  const { data, error } = await supabase.from(table).insert(rows).select();
  if (error) throw error;
  return (data as DBRow[]) ?? [];
}

/** INSERT … ON CONFLICT (id) DO UPDATE — row needs its id. Retries without
 * optional columns when the live table doesn't have them yet. */
export async function upsertInto(table: TableName, values: DBRow): Promise<void> {
  const optional = optionalColumnsFor(table);
  let payload = { ...values };
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const { error } = await supabase.from(table).upsert(payload, { onConflict: "id" });
    if (!error) return;
    const droppable = optional.filter((c) => c in payload);
    if (droppable.length === 0) throw new Error(error.message);
    for (const col of droppable) delete payload[col];
  }
}

/** UPDATE <table> SET <patch> WHERE <match>. */
export async function updateSet(table: TableName, match: DBMatch, patch: DBRow): Promise<void> {
  const { error } = await eqChain(supabase.from(table).update(patch), match);
  if (error) throw error;
}

/** SELECT * FROM <table> WHERE <match> (all rows when no match). */
export async function selectFrom(table: TableName, match?: DBMatch): Promise<DBRow[]> {
  const query = match ? eqChain(supabase.from(table).select("*"), match) : supabase.from(table).select("*");
  const { data, error } = await query;
  if (error) throw error;
  return (data as DBRow[]) ?? [];
}

/** DELETE FROM <table> WHERE <match>. */
export async function deleteFrom(table: TableName, match: DBMatch): Promise<void> {
  const { error } = await eqChain(supabase.from(table).delete(), match);
  if (error) throw error;
}

export const db = { insertInto, upsertInto, updateSet, selectFrom, deleteFrom };
export default db;
