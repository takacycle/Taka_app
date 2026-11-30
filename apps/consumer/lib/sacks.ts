/**
 * Sacks store — the consumer's collection sacks (DESIGN_CONTRACT §6:
 * sacks(id, consumer_id, code, status paid|pending|waived, assigned_at)).
 *
 * Offline mode: the DEMO inventory (5 sacks mirroring the v1.1 render)
 * lives in AsyncStorage under "takacycle.demo.sacks", so requests and
 * lost-sack reports persist across launches. Screens import these
 * functions only.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase, isOfflineMode } from "./supabase";
import { db } from "./db";

export type SackStatus = "paid" | "pending" | "waived";

/** Refundable deposit per sack, ₵ (Figma my-sacks-2: ₵20/sack, collected on delivery). */
export const DEPOSIT_PER_SACK = 20;

export interface Sack {
  id: string;
  code: string;
  status: SackStatus;
  assignedAt: string; // ISO date
}

const DEMO_KEY = "takacycle.demo.sacks";

const DEMO_SACKS: Sack[] = [
  { id: "sack-001", code: "SACK-001", status: "paid", assignedAt: "2025-03-10" },
  { id: "sack-002", code: "SACK-002", status: "paid", assignedAt: "2025-03-10" },
  { id: "sack-003", code: "SACK-003", status: "paid", assignedAt: "2025-03-10" },
  { id: "sack-004", code: "SACK-004", status: "waived", assignedAt: "2025-03-10" },
  { id: "sack-005", code: "SACK-005", status: "pending", assignedAt: "2025-03-10" },
];

async function loadDemoSacks(): Promise<Sack[]> {
  try {
    const raw = await AsyncStorage.getItem(DEMO_KEY);
    return raw ? (JSON.parse(raw) as Sack[]) : DEMO_SACKS;
  } catch {
    return DEMO_SACKS;
  }
}

async function saveDemoSacks(sacks: Sack[]): Promise<void> {
  try {
    await AsyncStorage.setItem(DEMO_KEY, JSON.stringify(sacks));
  } catch {
    // storage unavailable — inventory just resets to the demo set next launch
  }
}

/** Next sequential sack code, e.g. "SACK-006". */
function nextCodes(existing: Sack[], count: number): string[] {
  let max = existing.reduce((acc, s) => {
    const n = Number.parseInt(s.code.replace(/\D/g, ""), 10);
    return Number.isNaN(n) ? acc : Math.max(acc, n);
  }, 0);
  return Array.from({ length: count }, () => {
    max += 1;
    return `SACK-${String(max).padStart(3, "0")}`;
  });
}

export async function listSacks(userId: string): Promise<Sack[]> {
  if (isOfflineMode) return loadDemoSacks();

  const { data, error } = await supabase
    .from("sacks")
    .select("id, code, status, assigned_at")
    .eq("consumer_id", userId)
    .order("assigned_at", { ascending: true });
  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    code: row.code,
    status: row.status as SackStatus,
    assignedAt: row.assigned_at,
  }));
}

/** Requests `count` new sacks; resolves with the full updated inventory. */
export async function requestSacks(userId: string, count: number): Promise<Sack[]> {
  if (isOfflineMode) {
    const sacks = await loadDemoSacks();
    const codes = nextCodes(sacks, count);
    const today = new Date().toISOString();
    const created = codes.map((code, i) => ({
      id: `sack-${String(sacks.length + i + 1).padStart(3, "0")}-${Date.now()}`,
      code,
      status: "pending" as SackStatus,
      assignedAt: today,
    }));
    const updated = [...sacks, ...created];
    await saveDemoSacks(updated);
    return updated;
  }

  const existing = await listSacks(userId);
  const codes = nextCodes(existing, count);
  // INSERT INTO sacks (consumer_id, code, status) VALUES (…)
  await db.insertInto("sacks", codes.map((code) => ({ consumer_id: userId, code, status: "pending" })));
  return listSacks(userId);
}

/**
 * Flags a sack as lost. The contract's status enum has no "lost" value
 * (paid|pending|waived), so the sack is moved back to "pending" — i.e.
 * awaiting review/replacement — which is what the My Sacks UI reflects.
 */
export async function reportLostSack(userId: string, sackId: string): Promise<void> {
  if (isOfflineMode) {
    const sacks = await loadDemoSacks();
    await saveDemoSacks(sacks.map((s) => (s.id === sackId ? { ...s, status: "pending" as SackStatus } : s)));
    return;
  }

  // UPDATE sacks SET status = 'pending' WHERE id = … AND consumer_id = …
  await db.updateSet("sacks", { id: sackId, consumer_id: userId }, { status: "pending" });
}
