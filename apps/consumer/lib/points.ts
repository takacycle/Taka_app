import { supabase } from "./supabase";

export interface PointsSummary {
  totalEarned: number;
  totalRedeemed: number;
  balance: number;
  kgRecycled: number;
  verifiedPickupCount: number;
  /** Consecutive weeks (including this one) with a verified pickup. */
  streakWeeks: number;
}

/**
 * Front-end-only demo mode mirrors lib/supabase.ts: when env keys are absent
 * the queries resolve empty, so we return the design-matching demo summary
 * instead of zeros. The demo numbers are coherent across every screen
 * (points card, tier card, ledger, pickups list).
 */
const OFFLINE = !process.env.EXPO_PUBLIC_SUPABASE_URL || !process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const DEMO_SUMMARY: PointsSummary = {
  totalEarned: 7290, // 7,290 earned − 2,450 redeemed = 4,840 balance (Figma)
  totalRedeemed: 2450,
  balance: 4840,
  kgRecycled: 83.5,
  verifiedPickupCount: 14,
  streakWeeks: 6,
};

export async function getPointsSummary(userId: string): Promise<PointsSummary> {
  if (OFFLINE) return DEMO_SUMMARY;

  const [ledgerResult, redemptionsResult] = await Promise.all([
    supabase.from("points_ledger").select("points_awarded, kg_verified, pickup_id, created_at").eq("user_id", userId),
    supabase.from("redemptions").select("points_spent").eq("user_id", userId),
  ]);

  if (ledgerResult.error) throw ledgerResult.error;
  if (redemptionsResult.error) throw redemptionsResult.error;

  const ledger = ledgerResult.data ?? [];
  const totalEarned = ledger.reduce((sum, row) => sum + row.points_awarded, 0);
  const kgRecycled = ledger.reduce((sum, row) => sum + row.kg_verified, 0);
  const totalRedeemed = (redemptionsResult.data ?? []).reduce((sum, row) => sum + row.points_spent, 0);
  // Distinct pickups, not ledger rows — a confirmed-fraud forfeiture inserts a second
  // (negative) row against the same pickup_id, which shouldn't double-count it.
  const verifiedPickupCount = new Set(ledger.map((row) => row.pickup_id)).size;

  return {
    totalEarned,
    totalRedeemed,
    balance: totalEarned - totalRedeemed,
    kgRecycled,
    verifiedPickupCount,
    streakWeeks: computeStreakWeeks(ledger),
  };
}

/** Consecutive ISO-weeks (walking back from this week) that have ledger rows. */
function computeStreakWeeks(ledger: Array<{ created_at: string | null }>): number {
  const weeks = new Set(
    ledger
      .filter((row) => row.created_at)
      .map((row) => isoWeekKey(new Date(row.created_at as string))),
  );
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 104; i++) {
    if (weeks.has(isoWeekKey(cursor))) {
      streak += 1;
    } else if (i > 0 || !weeks.has(isoWeekKey(cursor))) {
      break;
    }
    cursor.setDate(cursor.getDate() - 7);
  }
  return streak;
}

function isoWeekKey(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}
