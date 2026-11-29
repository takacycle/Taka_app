/**
 * Notifications store (offline demo) — the demo feed + unread state live
 * here so the home bell dot and the notifications page agree. Persists
 * read-state in AsyncStorage; the feed content itself is demo data until
 * the notifications backend lands.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ComponentType } from "react";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "./theme";
import { ChatBubbleIcon, CrownIcon, MapPinIcon, SackBagIcon } from "../components/ui/simple-icons";

const READ_KEY = "takacycle.notifications.readIds";

export type NotifKind = "pickup" | "transit" | "points" | "challenge" | "tip" | "system";

export interface Notif {
  id: string;
  kind: NotifKind;
  title: string;
  body: string;
  time: string;
  group: "today" | "earlier";
}

export const DEMO_NOTIFS: Notif[] = [
  {
    id: "1",
    kind: "pickup",
    title: "The rider is at your location",
    body: "The rider, Kofi Manu, is here to pick up your plastic waste",
    time: "2 min ago",
    group: "today",
  },
  {
    id: "2",
    kind: "transit",
    title: "Pick up completed",
    body: "Your pick up has been successfully completed",
    time: "10 min ago",
    group: "today",
  },
  {
    id: "3",
    kind: "challenge",
    title: "Join the new challenge",
    body: "There's a new challenge near you. Join to compete and save the earth.",
    time: "2 hr ago",
    group: "today",
  },
];

export type IconComponent = ComponentType<{ color: string; size?: number }>;

function TruckIcon({ color, size }: { color: string; size?: number }) {
  return <MaterialCommunityIcons name="truck-outline" size={size ?? 22} color={color} />;
}

function PeopleIcon({ color, size }: { color: string; size?: number }) {
  return <Ionicons name="people-outline" size={size ?? 22} color={color} />;
}

/** One tinted icon circle per type — all tints from the Figma chip set. */
export const KIND_STYLE: Record<NotifKind, { bg: string; fg: string; Icon: IconComponent }> = {
  pickup: { bg: colors.primarySoft, fg: colors.primary, Icon: MapPinIcon },
  transit: { bg: colors.chipWarnBg, fg: colors.chipWarnFg, Icon: TruckIcon },
  points: { bg: colors.chipSuccessBg, fg: colors.chipSuccessFg, Icon: SackBagIcon },
  challenge: { bg: colors.primarySoft, fg: colors.primary, Icon: PeopleIcon },
  tip: { bg: colors.primarySoft, fg: colors.primary, Icon: ChatBubbleIcon },
  system: { bg: colors.primarySoft, fg: colors.primary, Icon: CrownIcon },
};

/* ids already read at first launch — the two newest stay unread (Figma) */
const DEFAULT_READ = ["3"];

const listeners = new Set<() => void>();
let readIds: string[] | null = null;

export function subscribeNotifs(fn: () => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

function notify() {
  for (const fn of listeners) fn();
}

async function loadReadIds(): Promise<string[]> {
  if (readIds) return readIds;
  try {
    const raw = await AsyncStorage.getItem(READ_KEY);
    readIds = raw ? (JSON.parse(raw) as string[]) : DEFAULT_READ;
  } catch {
    readIds = DEFAULT_READ;
  }
  return readIds;
}

export async function getUnreadCount(): Promise<number> {
  const ids = await loadReadIds();
  return DEMO_NOTIFS.filter((n) => !ids.includes(n.id)).length;
}

export async function isUnread(n: Notif): Promise<boolean> {
  const ids = await loadReadIds();
  return !ids.includes(n.id);
}

export async function markAllRead(): Promise<void> {
  readIds = DEMO_NOTIFS.map((n) => n.id);
  try {
    await AsyncStorage.setItem(READ_KEY, JSON.stringify(readIds));
  } catch {
    // storage unavailable — unread just resets next launch
  }
  notify();
}

/** Mark a single notification read (tap on its card). */
export async function markRead(id: string): Promise<void> {
  const ids = await loadReadIds();
  if (ids.includes(id)) return;
  readIds = [...ids, id];
  try {
    await AsyncStorage.setItem(READ_KEY, JSON.stringify(readIds));
  } catch {
    // storage unavailable — unread just resets next launch
  }
  notify();
}

export async function getNotifs(): Promise<Array<Notif & { unread: boolean }>> {
  const ids = await loadReadIds();
  return DEMO_NOTIFS.map((n) => ({ ...n, unread: !ids.includes(n.id) }));
}
