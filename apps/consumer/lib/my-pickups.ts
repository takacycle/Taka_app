import type { PickupStatus } from "@takacycle/types";
import { supabase } from "./supabase";
import { db } from "./db";

export interface MyPickup {
  id: string;
  status: PickupStatus;
  requestedAt: string;
  scheduledAt: string | null;
  addressText: string;
  sackCount: number;
  pointsAwarded: number | null;
  kgVerified: number | null;
  location: { lat: number; lng: number } | null;
  /** Agent display name when known (demo mode / future agent join). */
  agentName?: string;
  /** Human code shown in the UI (PKP-2841). Derived from the id for now. */
  code: string;
}

const ACTIVE_STATUSES: PickupStatus[] = ["requested", "assigned", "en_route"];
const SELECT_FIELDS =
  "id, status, requested_at, scheduled_at, address_text, sack_count, pickup_lat, pickup_lng, points_ledger(points_awarded, kg_verified)";

/** Front-end-only demo mode (mirrors lib/supabase.ts). */
const OFFLINE = !process.env.EXPO_PUBLIC_SUPABASE_URL || !process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Demo set — coherent with lib/points.ts, lib/ledger.ts and the Figma renders. */
const todayAt = (h: number) => {
  const d = new Date();
  d.setHours(h, 0, 0, 0);
  return d.toISOString();
};
const daysAgoAt = (days: number, h = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(h, 0, 0, 0);
  return d.toISOString();
};

const DEMO_PICKUPS: MyPickup[] = [
  {
    id: "demo-pkp-2841",
    status: "en_route",
    requestedAt: daysAgoAt(2),
    scheduledAt: todayAt(16),
    addressText: "House 14, Ring Rd East, Cape Coast",
    sackCount: 3,
    pointsAwarded: null,
    kgVerified: null,
    location: { lat: 5.1315, lng: -1.2795 },
    agentName: "Kwesi Owusu",
    code: "PKP-2841",
  },
  {
    id: "demo-pkp-2812",
    status: "assigned",
    requestedAt: daysAgoAt(4),
    scheduledAt: todayAt(9),
    addressText: "Kakumdo Estate, Blk 21",
    sackCount: 2,
    pointsAwarded: null,
    kgVerified: null,
    location: null,
    agentName: "Kwesi Owusu",
    code: "PKP-2812",
  },
  {
    id: "demo-pkp-2799",
    status: "completed",
    requestedAt: daysAgoAt(9),
    scheduledAt: daysAgoAt(8),
    addressText: "House 14, Ring Rd East, Cape Coast",
    sackCount: 2,
    pointsAwarded: 50,
    kgVerified: 2.5,
    location: { lat: 5.1315, lng: -1.2795 },
    agentName: "Akwasi Boateng",
    code: "PKP-2799",
  },
  {
    id: "demo-pkp-2756",
    status: "completed",
    requestedAt: daysAgoAt(16),
    scheduledAt: daysAgoAt(15),
    addressText: "Kakumdo Estate, Blk 21",
    sackCount: 1,
    pointsAwarded: 40,
    kgVerified: 1.8,
    location: null,
    agentName: "Akwasi Boateng",
    code: "PKP-2756",
  },
  {
    id: "demo-pkp-2702",
    status: "completed",
    requestedAt: daysAgoAt(23),
    scheduledAt: daysAgoAt(22),
    addressText: "House 14, Ring Rd East, Cape Coast",
    sackCount: 3,
    pointsAwarded: 62,
    kgVerified: 3.1,
    location: null,
    agentName: "Kwesi Owusu",
    code: "PKP-2702",
  },
  {
    id: "demo-pkp-2688",
    status: "cancelled",
    requestedAt: daysAgoAt(30),
    scheduledAt: null,
    addressText: "Kakumdo Estate, Blk 21",
    sackCount: 1,
    pointsAwarded: null,
    kgVerified: null,
    location: null,
    code: "PKP-2688",
  },
];

function mapRow(row: {
  id: string;
  status: string;
  requested_at: string;
  scheduled_at: string | null;
  address_text: string;
  sack_count: number;
  pickup_lat: number | null;
  pickup_lng: number | null;
  points_ledger: { points_awarded: number; kg_verified: number }[] | { points_awarded: number; kg_verified: number } | null;
}): MyPickup {
  const ledgerEntry = Array.isArray(row.points_ledger) ? row.points_ledger[0] : row.points_ledger;
  const hasCoords = row.pickup_lat != null && row.pickup_lng != null;
  return {
    id: row.id,
    status: row.status as PickupStatus,
    requestedAt: row.requested_at,
    scheduledAt: row.scheduled_at,
    addressText: row.address_text,
    sackCount: row.sack_count,
    pointsAwarded: ledgerEntry?.points_awarded ?? null,
    kgVerified: ledgerEntry?.kg_verified ?? null,
    location: hasCoords ? { lat: row.pickup_lat as number, lng: row.pickup_lng as number } : null,
    code: `PKP-${row.id.slice(-4).toUpperCase()}`,
  };
}

export async function listMyPickups(userId: string): Promise<MyPickup[]> {
  if (OFFLINE) return DEMO_PICKUPS;

  const { data, error } = await supabase
    .from("pickups")
    .select(SELECT_FIELDS)
    .eq("user_id", userId)
    .order("requested_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function getMyPickup(pickupId: string): Promise<MyPickup | null> {
  if (OFFLINE) return DEMO_PICKUPS.find((p) => p.id === pickupId) ?? DEMO_PICKUPS[0];

  const { data, error } = await supabase.from("pickups").select(SELECT_FIELDS).eq("id", pickupId).maybeSingle();

  if (error) throw error;
  return data ? mapRow(data) : null;
}

export function findUpcomingPickup(pickups: MyPickup[]): MyPickup | null {
  return pickups.find((p) => ACTIVE_STATUSES.includes(p.status)) ?? null;
}

export interface CreatePickupInput {
  userId: string;
  addressText: string;
  scheduledFor: string | null; // ISO
  sackCount: number;
  notes?: string;
  pickupLat?: number | null;
  pickupLng?: number | null;
}

/**
 * Creates a pickup request (status "requested"). In demo mode no row is
 * written — we resolve to the seeded demo pickup id so the track / chat /
 * completion screens have data to show immediately.
 */
export async function createPickup(input: CreatePickupInput): Promise<{ id: string; code: string }> {
  if (OFFLINE) {
    return { id: "demo-pkp-2841", code: "PKP-2841" };
  }

  // INSERT INTO pickups (user_id, status, address_text, …) VALUES (…)
  const rows = await db.insertInto("pickups", {
    user_id: input.userId,
    status: "requested",
    address_text: input.addressText,
    scheduled_at: input.scheduledFor,
    sack_count: input.sackCount,
    notes: input.notes ?? null,
    pickup_lat: input.pickupLat ?? null,
    pickup_lng: input.pickupLng ?? null,
  });
  const id = rows[0]?.id as string;
  return { id, code: `PKP-${id.slice(-4).toUpperCase()}` };
}
