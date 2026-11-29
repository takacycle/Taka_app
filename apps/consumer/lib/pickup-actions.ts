/**
 * Consumer pickup mutations + the one extra read the tracking screen needs
 * (landmark notes are not part of lib/my-pickups.ts's MyPickup shape, so the
 * NOTES tile fetches them separately).
 */
import { supabase, isOfflineMode } from "./supabase";

function demoDelay(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 400));
}

export async function cancelMyPickup(pickupId: string): Promise<{ ok: boolean }> {
  if (isOfflineMode) {
    await demoDelay();
    return { ok: true };
  }

  const { error } = await supabase.from("pickups").update({ status: "cancelled" }).eq("id", pickupId);
  if (error) throw error;
  return { ok: true };
}

export async function getPickupNotes(pickupId: string): Promise<string | null> {
  if (isOfflineMode) return null;

  const { data, error } = await supabase
    .from("pickups")
    .select("landmark_notes")
    .eq("id", pickupId)
    .maybeSingle();
  if (error) throw error;
  return data?.landmark_notes ?? null;
}
