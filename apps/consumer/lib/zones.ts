import { supabase, isOfflineMode } from "./supabase";

export interface Zone {
  id: string;
  name: string;
  city: string;
  pickupDays: number[]; // ISO weekday: 1=Monday .. 7=Sunday
}

const DEMO_ZONE: Zone = { id: "demo-zone", name: "Zone 12", city: "Cape Coast", pickupDays: [2, 5] };
const DEMO_ZONES: Zone[] = [
  DEMO_ZONE,
  { id: "demo-zone-2", name: "Zone 7, Kakumdo", city: "Cape Coast", pickupDays: [2, 5] },
  { id: "demo-zone-3", name: "Zone 4, Osu", city: "Accra", pickupDays: [1, 4] },
];

function mapZone(row: { id: string; name: string; city: string; pickup_days: number[] }): Zone {
  return { id: row.id, name: row.name, city: row.city, pickupDays: row.pickup_days };
}

export async function listZones(): Promise<Zone[]> {
  if (isOfflineMode) return DEMO_ZONES;

  const { data, error } = await supabase.from("zones").select("id, name, city, pickup_days").order("name");
  if (error) throw error;
  return (data ?? []).map(mapZone);
}

export async function getZone(zoneId: string): Promise<Zone | null> {
  if (isOfflineMode) return DEMO_ZONES.find((z) => z.id === zoneId) ?? DEMO_ZONE;

  const { data, error } = await supabase
    .from("zones")
    .select("id, name, city, pickup_days")
    .eq("id", zoneId)
    .maybeSingle();
  if (error) throw error;
  return data ? mapZone(data) : null;
}
