/**
 * Points ledger — merged earn/spend history + a Points-tab overview.
 *
 * Earn rows come from points_ledger (verified pickups), spend rows from
 * redemptions; merged newest-first and filterable by month + kind.
 * Real Supabase shapes everywhere; DEMO_HISTORY mirrors the v11 renders
 * (design-exports/v11/points-b.png + points-history-1.png) when
 * isOfflineMode, flipping to live data automatically once env keys land.
 */
import { BADGE_THRESHOLD_KG, type BadgeTier } from "@takacycle/types";
import { supabase, isOfflineMode } from "./supabase";
import { getPointsSummary, type PointsSummary } from "./points";
import { monthOf } from "./demo-format";

export type PointsHistoryFilter = "all" | "earned" | "redeemed";

export interface PointsHistoryRow {
  id: string;
  /** "2.5 kg pickup" (earn) / "Redeemed MTN Airtime" (spend). */
  title: string;
  /** "PKP-2799" (earn) / redemption code (spend). */
  pickupCode: string | null;
  kind: "earned" | "spent";
  /** ISO datetime. */
  createdAt: string;
  /** Positive for earned, negative for spent. */
  amount: number;
}

export interface PointsOverview extends PointsSummary {
  /** Consecutive weeks with a verified pickup, counted back from the latest. */
  streakWeeks: number;
  /** Highest tier threshold reached by lifetime kg. */
  tier: BadgeTier;
}

/** Render-mirroring demo balance — shared by the points + rewards screens. */
export const DEMO_POINTS_BALANCE = 4840;

/** Highest tier whose threshold the user's lifetime kg has reached. */
export function tierForKg(kg: number): BadgeTier {
  if (kg >= BADGE_THRESHOLD_KG.gold) return "gold";
  if (kg >= BADGE_THRESHOLD_KG.silver) return "silver";
  return "bronze";
}

/* ------------------------------- demo data ------------------------------- */

const DEMO_DAY = "2026-03-24"; // every render row sits on March 24, 2026

function demoIso(hour: number): string {
  return `${DEMO_DAY}T${String(hour).padStart(2, "0")}:00:00.000Z`;
}

export const DEMO_HISTORY: PointsHistoryRow[] = [
  { id: "h1", title: "2.5 kg pickup", pickupCode: "PKP-2799", kind: "earned", createdAt: demoIso(18), amount: 50 },
  { id: "h2", title: "Redeemed MTN Airtime", pickupCode: "PKP-2799", kind: "spent", createdAt: demoIso(17), amount: -500 },
  { id: "h3", title: "2.5 kg pickup", pickupCode: "PKP-2799", kind: "earned", createdAt: demoIso(16), amount: 50 },
  { id: "h4", title: "Redeemed MTN Airtime", pickupCode: "PKP-2799", kind: "spent", createdAt: demoIso(15), amount: -500 },
  { id: "h5", title: "1.8 kg pickup", pickupCode: "PKP-2799", kind: "earned", createdAt: demoIso(14), amount: 40 },
  { id: "h6", title: "Redeemed MTN Airtime", pickupCode: "PKP-2799", kind: "spent", createdAt: demoIso(13), amount: -500 },
  { id: "h7", title: "Redeemed MTN Airtime", pickupCode: "PKP-2799", kind: "spent", createdAt: demoIso(12), amount: -500 },
  { id: "h8", title: "1.8 kg pickup", pickupCode: "PKP-2799", kind: "earned", createdAt: demoIso(11), amount: 40 },
  { id: "h9", title: "Redeemed MTN Airtime", pickupCode: "PKP-2799", kind: "spent", createdAt: demoIso(10), amount: -500 },
  { id: "h10", title: "2.5 kg pickup", pickupCode: "PKP-2799", kind: "earned", createdAt: demoIso(9), amount: 50 },
];

function filterRows(
  rows: PointsHistoryRow[],
  monthIso: string | null,
  filter: PointsHistoryFilter,
): PointsHistoryRow[] {
  return rows
    .filter((row) => (filter === "all" ? true : filter === "earned" ? row.kind === "earned" : row.kind === "spent"))
    .filter((row) => (monthIso ? monthOf(row.createdAt) === monthIso : true))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/* ------------------------------- queries --------------------------------- */

interface LedgerDbRow {
  id: string;
  pickup_id: string | null;
  points_awarded: number;
  kg_verified: number;
  created_at: string;
}

interface RedemptionDbRow {
  id: string;
  points_spent: number;
  code: string | null;
  created_at: string;
  rewards: { name: string } | { name: string }[] | null;
}

function redemptionRewardName(embed: RedemptionDbRow["rewards"]): string | null {
  if (!embed) return null;
  return Array.isArray(embed) ? (embed[0]?.name ?? null) : embed.name;
}

/**
 * Merged ledger history. `monthIso` is a "YYYY-MM" bucket or null for all
 * time; `filter` picks the All/Earned/Redeemed pill.
 */
export async function getPointsHistory(
  userId: string,
  monthIso: string | null,
  filter: PointsHistoryFilter = "all",
): Promise<PointsHistoryRow[]> {
  if (isOfflineMode) {
    return filterRows(DEMO_HISTORY, monthIso, filter);
  }

  const [ledgerResult, redemptionsResult] = await Promise.all([
    supabase
      .from("points_ledger")
      .select("id, pickup_id, points_awarded, kg_verified, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("redemptions")
      .select("id, points_spent, code, created_at, rewards(name)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
  ]);
  if (ledgerResult.error) throw ledgerResult.error;
  if (redemptionsResult.error) throw redemptionsResult.error;

  const earned = ((ledgerResult.data ?? []) as LedgerDbRow[]).map<PointsHistoryRow>((row) => ({
    id: row.id,
    title: `${row.kg_verified} kg pickup`,
    // pickups carry no human code column yet — derive the PKP tag from the id
    pickupCode: row.pickup_id ? `PKP-${row.pickup_id.slice(-4).toUpperCase()}` : null,
    kind: "earned",
    createdAt: row.created_at,
    amount: row.points_awarded,
  }));

  const spent = ((redemptionsResult.data ?? []) as RedemptionDbRow[]).map<PointsHistoryRow>((row) => ({
    id: row.id,
    title: `Redeemed ${redemptionRewardName(row.rewards) ?? "reward"}`,
    pickupCode: row.code ?? null,
    kind: "spent",
    createdAt: row.created_at,
    amount: -row.points_spent,
  }));

  return filterRows([...earned, ...spent], monthIso, filter);
}

/** Monday-anchored week bucket as a day number — buckets 7 apart are adjacent weeks. */
function weekBucket(iso: string): number {
  const d = new Date(iso);
  const daysSinceMonday = (d.getDay() + 6) % 7;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - daysSinceMonday);
  return Math.floor(d.getTime() / 86_400_000);
}

/** Consecutive weeks with a verified pickup, counting back from the latest. */
function weeklyStreak(createdAts: string[]): number {
  if (createdAts.length === 0) return 0;
  const buckets = new Set(createdAts.map(weekBucket));
  const latest = Math.max(...buckets);
  let streak = 0;
  let cursor = latest;
  while (buckets.has(cursor)) {
    streak += 1;
    cursor -= 7;
  }
  return streak;
}

/**
 * Everything the Points tab renders in one call: balance, lifetime earned,
 * redeemed total, pickup count, weekly streak and the current tier.
 * Demo pins to the render values (4,840 pts · Silver · 83.5 kg · 6 wk).
 */
export async function getPointsOverview(userId: string): Promise<PointsOverview> {
  if (isOfflineMode) {
    return {
      totalEarned: 5120,
      totalRedeemed: 2450,
      balance: DEMO_POINTS_BALANCE,
      kgRecycled: 83.5,
      verifiedPickupCount: 14,
      streakWeeks: 6,
      tier: "silver",
    };
  }

  const summary = await getPointsSummary(userId);
  const { data, error } = await supabase
    .from("points_ledger")
    .select("created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;

  return {
    ...summary,
    streakWeeks: weeklyStreak(((data ?? []) as { created_at: string }[]).map((row) => row.created_at)),
    tier: tierForKg(summary.kgRecycled),
  };
}
