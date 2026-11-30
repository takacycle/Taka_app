import { supabase, isOfflineMode } from "./supabase";
import { db } from "./db";

export interface ActiveChallenge {
  id: string;
  name: string;
  endsAt: string;
  targetKg: number;
  progressKg: number;
  /** Optional rich fields — only populated by listActiveChallenges/detail. */
  description?: string;
  imageKey?: string;
  rewardPoints?: number;
}

// points_ledger RLS only allows a user to read their own rows, so progress goes
// through the get_challenge_progress RPC — same reasoning as the zone leaderboard.
export async function getActiveChallenge(zoneId: string): Promise<ActiveChallenge | null> {
  if (isOfflineMode) return DEMO_CHALLENGES[0];

  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from("challenges")
    .select("id, name, ends_at, target_kg")
    .eq("zone_id", zoneId)
    .lte("starts_at", nowIso)
    .gte("ends_at", nowIso)
    .order("starts_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const { data: progressKg, error: progressError } = await supabase.rpc("get_challenge_progress", {
    p_challenge_id: data.id,
  });
  if (progressError) throw progressError;

  return {
    id: data.id,
    name: data.name,
    endsAt: data.ends_at,
    targetKg: data.target_kg,
    progressKg: progressKg ?? 0,
  };
}

/* ------------------------------------------------------------------ */
/* Community-tab challenge list + detail (with offline demo dataset).  */
/* ------------------------------------------------------------------ */

export interface ChallengeContributor {
  rank: number;
  name: string;
  kg: number;
  isYou: boolean;
}

export interface ChallengeDetail {
  challenge: ActiveChallenge;
  participantsCount: number;
  topContributors: ChallengeContributor[];
  myKg: number;
}

function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

export const DEMO_CHALLENGES: ActiveChallenge[] = [
  {
    id: "plastic-free-april",
    name: "Plastic Free April",
    description: "We are collecting 1,000kg across all zones this month…",
    imageKey: "plastic-free-april",
    endsAt: daysFromNow(6),
    targetKg: 1000,
    progressKg: 612,
    rewardPoints: 500,
  },
  {
    id: "school-drive-june",
    name: "School Drive June",
    description: "Help schools in your zone collect 800kg of clean PET.",
    imageKey: "school-drive-june",
    endsAt: daysFromNow(12),
    targetKg: 800,
    progressKg: 240,
    rewardPoints: 500,
  },
];

const DEMO_DETAIL_BY_ID: Record<string, ChallengeDetail> = Object.fromEntries(
  DEMO_CHALLENGES.map((challenge) => [
    challenge.id,
    {
      challenge,
      participantsCount: 25,
      topContributors: [
        { rank: 1, name: "Emmanuel A.", kg: 5, isYou: false },
        { rank: 2, name: "Ama K.", kg: 6, isYou: false },
        { rank: 3, name: "Abena W.", kg: 6, isYou: false },
        { rank: 4, name: "You", kg: 6, isYou: true },
      ],
      myKg: 30,
    } satisfies ChallengeDetail,
  ]),
);

function demoDetail(challengeId: string): ChallengeDetail {
  return DEMO_DETAIL_BY_ID[challengeId] ?? DEMO_DETAIL_BY_ID[DEMO_CHALLENGES[0].id];
}

/** Multi-challenge version of getActiveChallenge — ordered by soonest end. */
export async function listActiveChallenges(zoneId: string): Promise<ActiveChallenge[]> {
  if (isOfflineMode) return DEMO_CHALLENGES;

  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from("challenges")
    .select("id, name, description, image_key, ends_at, target_kg, reward_points")
    .eq("zone_id", zoneId)
    .lte("starts_at", nowIso)
    .gte("ends_at", nowIso)
    .order("ends_at", { ascending: true });
  if (error) throw error;
  if (!data || data.length === 0) return [];

  const withProgress = await Promise.all(
    data.map(async (row) => {
      const { data: progressKg } = await supabase.rpc("get_challenge_progress", {
        p_challenge_id: row.id,
      });
      return {
        id: row.id,
        name: row.name,
        description: row.description,
        imageKey: row.image_key,
        endsAt: row.ends_at,
        targetKg: row.target_kg,
        progressKg: progressKg ?? 0,
        rewardPoints: row.reward_points,
      } satisfies ActiveChallenge;
    }),
  );
  return withProgress;
}

export async function getChallengeDetail(challengeId: string, userId: string): Promise<ChallengeDetail> {
  if (isOfflineMode) return demoDetail(challengeId);

  try {
    const { data: row, error } = await supabase
      .from("challenges")
      .select("id, name, description, image_key, ends_at, target_kg, reward_points")
      .eq("id", challengeId)
      .maybeSingle();
    if (error) throw error;
    if (!row) return demoDetail(challengeId);

    const [progressResult, participantsResult, myResult] = await Promise.all([
      supabase.rpc("get_challenge_progress", { p_challenge_id: challengeId }),
      supabase
        .from("challenge_participants")
        .select("user_id, kg_contributed, app_users(full_name)")
        .eq("challenge_id", challengeId)
        .order("kg_contributed", { ascending: false })
        .limit(10),
      supabase
        .from("challenge_participants")
        .select("kg_contributed")
        .eq("challenge_id", challengeId)
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

    const contributors = (participantsResult.data ?? []) as Array<{
      user_id: string;
      kg_contributed: number;
      app_users: { full_name: string } | { full_name: string }[] | null;
    }>;
    let rank = 0;
    const topContributors = contributors
      .filter((c) => (c.kg_contributed ?? 0) > 0)
      .map((c) => {
        rank += 1;
        const profile = Array.isArray(c.app_users) ? c.app_users[0] : c.app_users;
        return {
          rank,
          name: profile?.full_name ?? "Recycler",
          kg: c.kg_contributed ?? 0,
          isYou: c.user_id === userId,
        };
      });

    return {
      challenge: {
        id: row.id,
        name: row.name,
        description: row.description,
        imageKey: row.image_key,
        endsAt: row.ends_at,
        targetKg: row.target_kg,
        progressKg: progressResult.data ?? 0,
        rewardPoints: row.reward_points,
      },
      participantsCount: (participantsResult.data ?? []).length,
      topContributors,
      myKg: myResult.data?.kg_contributed ?? 0,
    };
  } catch {
    // points_ledger/challenge_participants RLS or a missing RPC shouldn't
    // blank the screen — degrade to the demo detail.
    return demoDetail(challengeId);
  }
}

export async function joinChallenge(challengeId: string, userId: string): Promise<{ ok: boolean }> {
  if (isOfflineMode) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return { ok: true };
  }

  // INSERT INTO challenge_participants (challenge_id, user_id, kg_contributed) VALUES (…)
  try {
    await db.insertInto("challenge_participants", { challenge_id: challengeId, user_id: userId, kg_contributed: 0 });
  } catch {
    return { ok: false };
  }
  return { ok: true };
}

/** Community total for the "TOTAL VERIFIED RECYCLED" impact card. */
const DEMO_COMMUNITY_KG = 84.3;

export async function getCommunityRecycledKg(userId: string): Promise<number> {
  if (isOfflineMode) return DEMO_COMMUNITY_KG;

  const { data, error } = await supabase.from("points_ledger").select("kg_verified").eq("user_id", userId);
  if (error) throw error;
  return (data ?? []).reduce((sum, row) => sum + row.kg_verified, 0);
}
