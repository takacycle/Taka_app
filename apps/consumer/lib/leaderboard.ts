import { supabase, isOfflineMode } from "./supabase";

export interface LeaderboardEntry {
  userId: string;
  fullName: string;
  totalKg: number;
  totalPoints: number;
  rank: number;
}

export type LeaderboardWindow = "all_time" | "this_week";

/**
 * Demo zone board (offline mode) — mirrors the v1.1 render: Ama K. leads,
 * David O. second, and "You" ride the rest of the table. `userId: "me"` is
 * how screens spot the current user in demo data.
 */
export const DEMO_BOARD: LeaderboardEntry[] = [
  { userId: "demo-1", fullName: "Ama K.", totalKg: 14, totalPoints: 2800, rank: 1 },
  { userId: "demo-2", fullName: "David O.", totalKg: 10, totalPoints: 2000, rank: 2 },
  { userId: "demo-3", fullName: "Abena W.", totalKg: 10, totalPoints: 2000, rank: 3 },
  { userId: "me", fullName: "You", totalKg: 6, totalPoints: 1200, rank: 4 },
  { userId: "demo-5", fullName: "Kwesi O.", totalKg: 5, totalPoints: 1000, rank: 5 },
  { userId: "demo-6", fullName: "Yaw D.", totalKg: 4, totalPoints: 800, rank: 6 },
  { userId: "demo-7", fullName: "Esi M.", totalKg: 4, totalPoints: 800, rank: 7 },
  { userId: "demo-8", fullName: "Kojo B.", totalKg: 3, totalPoints: 600, rank: 8 },
  { userId: "demo-9", fullName: "Adjoa F.", totalKg: 3, totalPoints: 600, rank: 9 },
  { userId: "demo-10", fullName: "Nana T.", totalKg: 2, totalPoints: 400, rank: 10 },
];

interface LeaderboardRpcRow {
  user_id: string;
  full_name: string;
  total_kg: number;
  total_points: number;
  rank: number;
}

function windowStart(window: LeaderboardWindow): string | null {
  if (window === "all_time") return null;
  const now = new Date();
  const start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  return start.toISOString();
}

// Goes through the get_zone_leaderboard RPC — points_ledger RLS only allows a user
// to read their own rows, so a direct cross-user aggregate query isn't possible from
// the client (see the leaderboard-rpc migration for why this is a SECURITY DEFINER
// function instead of widened RLS).
// Offline demo mode (or an RPC error while offline) resolves DEMO_BOARD so the
// Community tab and the home widget always have a board to render.
export async function getZoneLeaderboard(zoneId: string, window: LeaderboardWindow): Promise<LeaderboardEntry[]> {
  try {
    const { data, error } = await supabase.rpc("get_zone_leaderboard", {
      p_zone_id: zoneId,
      p_since: windowStart(window),
    });
    if (error) throw error;

    const entries = ((data ?? []) as LeaderboardRpcRow[]).map((row) => ({
      userId: row.user_id,
      fullName: row.full_name,
      totalKg: row.total_kg,
      totalPoints: row.total_points,
      rank: row.rank,
    }));
    if (isOfflineMode && entries.length === 0) return DEMO_BOARD;
    return entries;
  } catch (err) {
    if (isOfflineMode) return DEMO_BOARD;
    throw err;
  }
}
