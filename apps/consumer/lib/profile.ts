/**
 * Profile store — app_users reads/writes for the Profile suite.
 *
 * Real mode: supabase `.from("app_users")` (columns per DESIGN_CONTRACT §6:
 * id, full_name, phone, zone_id, area, landmark_notes). Offline mode
 * (front-end-only, see lib/supabase.ts): persists edits to AsyncStorage
 * under "takacycle.demo.profile" over the DEMO profile so the UI updates
 * live. Screens import these functions only — never AsyncStorage, never
 * offline branches.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { BadgeTier } from "@takacycle/types";
import { supabase, isOfflineMode } from "./supabase";
import { getZone } from "./zones";
import { getPointsSummary } from "./points";
import { getBadgeProgress, currentTier } from "./badges";

export interface MyProfile {
  id: string;
  fullName: string;
  phone: string;
  zoneId: string | null;
  /** Display label for the edit ZONE row, e.g. "Zone 1, Ring Rd East". */
  zoneLabel: string;
  /** City shown on the profile card, e.g. "Cape Coast". */
  city: string;
  area: string;
  landmarkNotes: string;
  /** Highest earned badge tier — drives the profile-card tier pill. */
  tier: BadgeTier | null;
}

export interface ProfilePatch {
  fullName?: string;
  phone?: string;
  area?: string;
  landmarkNotes?: string;
  zoneId?: string;
}

export interface ProfileStats {
  kgRecycled: number;
  pickups: number;
  points: number;
}

export const DEMO_PROFILE: MyProfile = {
  id: "00000000-0000-4000-8000-000000000001",
  fullName: "Emmanuel Adindaa",
  phone: "0241234567",
  zoneId: "zone-1",
  zoneLabel: "Zone 1, Ring Rd East",
  city: "Cape Coast",
  area: "",
  landmarkNotes: "",
  tier: "silver",
};

/** Render-exact demo stats (profile card: 83.5 KG RECYCLED · 14 PICKUPS · 4,840 pts). */
export const DEMO_PROFILE_STATS: ProfileStats = { kgRecycled: 83.5, pickups: 14, points: 4840 };

const DEMO_KEY = "takacycle.demo.profile";

async function loadDemoProfile(): Promise<MyProfile> {
  try {
    const raw = await AsyncStorage.getItem(DEMO_KEY);
    return raw ? { ...DEMO_PROFILE, ...(JSON.parse(raw) as Partial<MyProfile>) } : DEMO_PROFILE;
  } catch {
    return DEMO_PROFILE;
  }
}

/** Column sets tried in order — the live table may predate some v1.1
 * columns (e.g. area); a schema gap must never blank the whole read. */
const PROFILE_COLS_FULL = "id, full_name, phone, zone_id, area, landmark_notes";
const PROFILE_COLS_SAFE = "id, full_name, phone, zone_id, landmark_notes";
const PROFILE_COLS_MIN = "id, full_name, phone";

export async function getMyProfile(userId: string): Promise<MyProfile> {
  if (isOfflineMode) return loadDemoProfile();

  let data: Record<string, unknown> | null = null;
  let lastError: unknown = null;
  for (const cols of [PROFILE_COLS_FULL, PROFILE_COLS_SAFE, PROFILE_COLS_MIN]) {
    const { data: row, error } = await supabase.from("app_users").select(cols).eq("id", userId).maybeSingle();
    if (!error) {
      data = row as Record<string, unknown> | null;
      break;
    }
    lastError = error;
  }
  if (!data) {
    if (lastError) throw lastError;
    return { ...DEMO_PROFILE, id: userId };
  }

  let zoneLabel = "";
  let city = "";
  if (data.zone_id) {
    const zone = await getZone(data.zone_id as string).catch(() => null);
    zoneLabel = zone?.name ?? "";
    city = zone?.city ?? "";
  }

  let tier: BadgeTier | null = null;
  try {
    tier = currentTier(await getBadgeProgress(userId, 0));
  } catch {
    tier = null;
  }

  return {
    id: data.id as string,
    fullName: (data.full_name as string) ?? "",
    phone: (data.phone as string) ?? "",
    zoneId: (data.zone_id as string) ?? null,
    zoneLabel,
    city,
    area: (data.area as string) ?? "",
    landmarkNotes: (data.landmark_notes as string) ?? "",
    tier,
  };
}

export async function updateMyProfile(userId: string, patch: ProfilePatch): Promise<MyProfile> {
  if (isOfflineMode) {
    const current = await loadDemoProfile();
    const merged: MyProfile = {
      ...current,
      fullName: patch.fullName ?? current.fullName,
      phone: patch.phone ?? current.phone,
      area: patch.area ?? current.area,
      landmarkNotes: patch.landmarkNotes ?? current.landmarkNotes,
      zoneId: patch.zoneId ?? current.zoneId,
    };
    try {
      await AsyncStorage.setItem(DEMO_KEY, JSON.stringify(merged));
    } catch {
      // storage unavailable — the edit just won't survive a relaunch
    }
    return merged;
  }

  const update: Record<string, string> = {};
  if (patch.fullName !== undefined) update.full_name = patch.fullName;
  if (patch.phone !== undefined) update.phone = patch.phone;
  if (patch.area !== undefined) update.area = patch.area;
  if (patch.landmarkNotes !== undefined) update.landmark_notes = patch.landmarkNotes;
  if (patch.zoneId !== undefined) update.zone_id = patch.zoneId;

  // upsert — a brand-new signup may have no app_users row yet. If the
  // live table predates optional columns (area/landmark_notes), retry with
  // narrower writes so the essential fields (name, phone) always stick.
  const attempt = (cols: Record<string, string>) =>
    supabase.from("app_users").upsert({ id: userId, ...cols }, { onConflict: "id" });

  let { error } = await attempt(update);
  if (error && (update.area !== undefined || update.landmark_notes !== undefined)) {
    const trimmed: Record<string, string> = { ...update };
    delete trimmed.area;
    delete trimmed.landmark_notes;
    ({ error } = await attempt(trimmed));
  }
  if (error) {
    const core: Record<string, string> = {};
    if (update.full_name !== undefined) core.full_name = update.full_name;
    if (update.phone !== undefined) core.phone = update.phone;
    ({ error } = await attempt(core));
  }
  if (error) throw error;
  return getMyProfile(userId);
}

/**
 * Profile-card stats (KG RECYCLED / PICKUPS / TAKA POINTS) — a thin
 * projection of lib/points.ts getPointsSummary so screens don't have to
 * map it themselves.
 */
export async function getProfileStats(userId: string): Promise<ProfileStats> {
  if (isOfflineMode) return DEMO_PROFILE_STATS;
  const summary = await getPointsSummary(userId);
  return {
    kgRecycled: summary.kgRecycled,
    pickups: summary.verifiedPickupCount,
    points: summary.balance,
  };
}
