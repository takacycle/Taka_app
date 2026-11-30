/**
 * Achievements — 9 achievements in three groups (weight milestones,
 * streaks, special) for the My Achievements screen.
 *
 * Real mode: weight milestones derive from lib/badges.ts (badges table +
 * BADGE_THRESHOLD_KG: bronze 50 kg / silver 200 kg / gold 500 kg); streaks
 * derive from the passed pickup streak; First Sack from the sacks table.
 * Offline mode: a fixed DEMO dataset mirrors the v1.1 render exactly
 * (5/9 unlocked, "116.5 kg to go", "2 weeks to go", "2 referrals to go").
 */
import type { BadgeTier } from "@takacycle/types";
import { supabase, isOfflineMode } from "./supabase";
import { getBadgeProgress } from "./badges";

export type AchievementGroup = "milestones" | "streaks" | "special";

export interface Achievement {
  id: string;
  icon: string;
  name: string;
  description: string;
  howToEarn: string;
  group: AchievementGroup;
  tier?: BadgeTier;
  earned: boolean;
  /** Display date, e.g. "2 Apr 2026". */
  earnedAt?: string;
  /** 0..1 — drives the progress bar on locked cards. */
  progress?: number;
  progressLabel?: string;
}

export interface AchievementsSummary {
  unlocked: number;
  total: number;
  items: Achievement[];
}

/** "2026-04-02" → "2 Apr 2026" */
function formatDay(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function milestone(tier: BadgeTier, targetKg: number, earned: boolean, earnedAt: string | null, lifetimeKg: number): Achievement {
  const names: Record<BadgeTier, string> = {
    bronze: "50 kg Hero",
    silver: "200 kg Champion",
    gold: "500 kg Club",
  };
  return {
    id: `weight-${tier}`,
    icon: "crown",
    name: names[tier],
    description: `You've kept ${targetKg} kg of PET out of landfill.`,
    howToEarn: `Recycle ${targetKg} kg of verified PET`,
    group: "milestones",
    tier,
    earned,
    earnedAt: earned ? (earnedAt ? formatDay(earnedAt) : undefined) : undefined,
    progress: earned ? 1 : Math.min(1, lifetimeKg / targetKg),
    progressLabel: earned ? undefined : `${Math.max(0, targetKg - lifetimeKg).toFixed(1)} kg to go`,
  };
}

function streakAchievement(target: number, streak: number): Achievement {
  const earned = streak >= target;
  const weeksLeft = Math.max(1, Math.ceil((target - streak) / 2));
  return {
    id: `streak-${target}`,
    icon: "fire",
    name: `Streak x${target}`,
    description: `${target} verified pickups in a row — without missing a window.`,
    howToEarn: `Complete ${target} pickups without missing your pickup window`,
    group: "streaks",
    earned,
    progress: earned ? 1 : Math.min(1, streak / target),
    progressLabel: earned ? undefined : `${weeksLeft} weeks to go`,
  };
}

async function firstSackEarned(userId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase.from("sacks").select("id").eq("consumer_id", userId);
    return !error && (data?.length ?? 0) > 0;
  } catch {
    return false;
  }
}

async function buildLive(userId: string, lifetimeKg: number, pickupStreak?: number): Promise<AchievementsSummary> {
  const badges = await getBadgeProgress(userId, lifetimeKg).catch(() => []);
  const byTier = new Map(badges.map((b) => [b.tier, b]));
  const streak = pickupStreak ?? 0;

  const items: Achievement[] = [
    milestone("bronze", 50, byTier.get("bronze")?.earned ?? lifetimeKg >= 50, byTier.get("bronze")?.awardedAt ?? null, lifetimeKg),
    milestone("silver", 200, byTier.get("silver")?.earned ?? lifetimeKg >= 200, byTier.get("silver")?.awardedAt ?? null, lifetimeKg),
    milestone("gold", 500, byTier.get("gold")?.earned ?? lifetimeKg >= 500, byTier.get("gold")?.awardedAt ?? null, lifetimeKg),
    streakAchievement(3, streak),
    streakAchievement(10, streak),
  ];

  const hasSack = await firstSackEarned(userId);
  items.push({
    id: "first-sack",
    icon: "cash",
    name: "First Sack",
    description: "Your first collection sack, assigned and ready to fill.",
    howToEarn: "Receive your first collection sack",
    group: "special",
    earned: hasSack,
    progress: hasSack ? 1 : 0,
  });
  items.push({
    id: "early-adopter",
    icon: "rocket-launch",
    name: "Early Adopter",
    description: "You joined Takacycle in its very first season.",
    howToEarn: "Join during the Cape Coast pilot season",
    group: "special",
    earned: false,
    progress: 0,
  });
  items.push({
    id: "referral-champion",
    icon: "handshake",
    name: "Referral Champion",
    description: "Bring the neighbourhood on board.",
    howToEarn: "Refer 3 friends who complete their first pickup",
    group: "special",
    earned: false,
    progress: 0,
  });

  return { unlocked: items.filter((i) => i.earned).length, total: items.length, items };
}

/** Offline dataset — mirrors design-exports/v11/achievements-1.png exactly. */
function demoSummary(): AchievementsSummary {
  const items: Achievement[] = [
    {
      id: "weight-bronze",
      icon: "crown",
      name: "50 kg Hero",
      description: "You've kept 50 kg of PET out of landfill.",
      howToEarn: "Recycle 50 kg of verified PET",
      group: "milestones",
      tier: "bronze",
      earned: true,
      earnedAt: "2 Apr 2026",
      progress: 1,
    },
    {
      id: "weight-silver",
      icon: "crown",
      name: "200 kg Champion",
      description: "You've kept 200 kg of PET out of landfill.",
      howToEarn: "Recycle 200 kg of verified PET",
      group: "milestones",
      tier: "silver",
      earned: true,
      earnedAt: "10 June 2026",
      progress: 1,
    },
    {
      id: "weight-gold",
      icon: "crown",
      name: "500 kg Club",
      description: "You've kept 500 kg of PET out of landfill.",
      howToEarn: "Recycle 500 kg of verified PET",
      group: "milestones",
      tier: "gold",
      earned: false,
      progress: 383.5 / 500,
      progressLabel: "116.5 kg to go",
    },
    {
      id: "streak-3",
      icon: "fire",
      name: "Streak x3",
      description: "3 verified pickups in a row — that's a habit.",
      howToEarn: "Complete 3 pickups without missing your pickup window",
      group: "streaks",
      earned: true,
      earnedAt: "2 Apr 2026",
      progress: 1,
    },
    {
      id: "streak-10",
      icon: "fire",
      name: "Streak x10",
      description: "10 verified pickups in a row. Zone legend status.",
      howToEarn: "Complete 10 pickups without missing your pickup window",
      group: "streaks",
      earned: false,
      progress: 0.6,
      progressLabel: "2 weeks to go",
    },
    {
      id: "first-sack",
      icon: "cash",
      name: "First Sack",
      description: "Your first collection sack, assigned and ready to fill.",
      howToEarn: "Receive your first collection sack",
      group: "special",
      earned: true,
      earnedAt: "2 Apr 2026",
      progress: 1,
    },
    {
      id: "early-adopter",
      icon: "rocket-launch",
      name: "Early Adopter",
      description: "You joined Takacycle in its very first season.",
      howToEarn: "Join during the Cape Coast pilot season",
      group: "special",
      earned: true,
      earnedAt: "2 Apr 2026",
      progress: 1,
    },
    {
      id: "referral-champion",
      icon: "handshake",
      name: "Referral Champion",
      description: "Bring the neighbourhood on board.",
      howToEarn: "Refer 3 friends who complete their first pickup",
      group: "special",
      earned: false,
      progress: 1 / 3,
      progressLabel: "2 referrals to go",
    },
  ];
  return { unlocked: items.filter((i) => i.earned).length, total: items.length, items };
}

export async function getAchievements(userId: string, lifetimeKg: number, pickupStreak?: number): Promise<AchievementsSummary> {
  if (isOfflineMode) return demoSummary();
  return buildLive(userId, lifetimeKg, pickupStreak);
}
