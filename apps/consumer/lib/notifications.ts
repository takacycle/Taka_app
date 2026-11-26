/**
 * Notifications store (offline demo) — the demo feed + unread state live
 * here so the home bell dot and the notifications page agree. Persists
 * read-state in AsyncStorage; the feed content itself is demo data until
 * the notifications backend lands.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ComponentType } from "react";
import { colors } from "./theme";
import { ChatBubbleIcon, CrownIcon, FlameIcon, MapPinIcon, SackBagIcon } from "../components/ui/simple-icons";

const READ_KEY = "takacycle.notifications.readIds";

export type NotifKind = "pickup" | "points" | "challenge" | "tip" | "system";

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
    title: "Agent on the way",
    body: "Kwesi is en route to collect your sack at East Legon.",
    time: "12 min ago",
    group: "today",
  },
  {
    id: "2",
    kind: "points",
    title: "+120 Taka Points earned",
    body: "4.0 kg of clean PET verified at the weighing station.",
    time: "1 h ago",
    group: "today",
  },
  {
    id: "3",
    kind: "challenge",
    title: "Zone challenge: 2 days left",
    body: "Osu zone is 78% to the 500 kg goal. Your next sack gets you closer.",
    time: "3 h ago",
    group: "today",
  },
  {
    id: "4",
    kind: "tip",
    title: "Rinse before you fill",
    body: "Clean, dry bottles earn 1.0× points. Rinsed PET, higher tier.",
    time: "Yesterday",
    group: "earlier",
  },
  {
    id: "5",
    kind: "pickup",
    title: "Pickup completed",
    body: "Your sack reached the Mankessim hub. Receipt in Pickups.",
    time: "Yesterday",
    group: "earlier",
  },
  {
    id: "6",
    kind: "system",
    title: "You moved up to Sprout",
    body: "New tier unlocked — 200 lifetime kg. Keep going.",
    time: "2 d ago",
    group: "earlier",
  },
];

export type IconComponent = ComponentType<{ color: string; size?: number }>;

/** One tinted icon circle per type — all tints from the Figma chip set. */
export const KIND_STYLE: Record<NotifKind, { bg: string; fg: string; Icon: IconComponent }> = {
  pickup: { bg: colors.chipInfoBg, fg: colors.chipInfoFg, Icon: MapPinIcon },
  points: { bg: colors.chipSuccessBg, fg: colors.chipSuccessFg, Icon: SackBagIcon },
  challenge: { bg: colors.chipWarnBg, fg: colors.chipWarnFg, Icon: FlameIcon },
  tip: { bg: colors.primarySoft, fg: colors.primary, Icon: ChatBubbleIcon },
  system: { bg: colors.primarySoft, fg: colors.primary, Icon: CrownIcon },
};

/* demo "unread" ids — ids 1 and 2 start unread until marked read */
const DEFAULT_UNREAD = ["1", "2"];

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
    readIds = raw ? (JSON.parse(raw) as string[]) : DEFAULT_UNREAD;
  } catch {
    readIds = DEFAULT_UNREAD;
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

export async function getNotifs(): Promise<Array<Notif & { unread: boolean }>> {
  const ids = await loadReadIds();
  return DEMO_NOTIFS.map((n) => ({ ...n, unread: !ids.includes(n.id) }));
}
