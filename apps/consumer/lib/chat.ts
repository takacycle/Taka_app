/**
 * Pickup chat — consumer ⇄ agent messages on `pickup_chat_messages`
 * (sender_role consumer | agent). When the app runs in offline demo mode
 * (no Supabase URL configured — same detection as lib/supabase.ts) the
 * thread resolves to a canned two-message exchange so the chat sheet reads
 * exactly like the v1.1 render.
 */
import { supabase, isOfflineMode } from "./supabase";
import { db } from "./db";

export interface ChatMessage {
  id: string;
  senderRole: "consumer" | "agent";
  body: string;
  createdAt: string;
}

function todayAt(hours: number, minutes: number): string {
  const d = new Date();
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

export const DEMO_CHAT: ChatMessage[] = [
  {
    id: "demo-agent-1",
    senderRole: "agent",
    body: "I'll be there within the pickup window.",
    createdAt: todayAt(9, 41),
  },
  {
    id: "demo-consumer-1",
    senderRole: "consumer",
    body: "Okay, I'm waiting",
    createdAt: todayAt(9, 41),
  },
];

function mapRow(row: { id: string; sender_role: string; body: string; created_at: string }): ChatMessage {
  return {
    id: row.id,
    senderRole: row.sender_role === "agent" ? "agent" : "consumer",
    body: row.body,
    createdAt: row.created_at,
  };
}

export async function getPickupChat(pickupId: string): Promise<ChatMessage[]> {
  if (isOfflineMode) return DEMO_CHAT;

  const { data, error } = await supabase
    .from("pickup_chat_messages")
    .select("id, sender_role, body, created_at")
    .eq("pickup_id", pickupId)
    .order("created_at", { ascending: true });
  if (error) throw error;

  return (data ?? []).map(mapRow);
}

export async function sendPickupChatMessage(pickupId: string, body: string): Promise<ChatMessage> {
  if (isOfflineMode) {
    return { id: `demo-${Date.now()}`, senderRole: "consumer", body, createdAt: new Date().toISOString() };
  }

  // INSERT INTO pickup_chat_messages (pickup_id, sender_role, body) VALUES (…)
  const rows = await db.insertInto("pickup_chat_messages", { pickup_id: pickupId, sender_role: "consumer", body });
  return mapRow(rows[0] as { id: string; sender_role: string; body: string; created_at: string });
}
