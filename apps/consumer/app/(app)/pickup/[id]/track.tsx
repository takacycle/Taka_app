/**
 * Track Pickup — the v1.1 rebuild: full-bleed map under a CenterHeader,
 * rounded detail sheet overlapping the map (PKP row, 2×2 details grid,
 * agent card with chat/call, status timeline, cancel CTA), plus the
 * agent-details / chat / call / in-app-call sheet suite.
 */
import { colors } from "../../../../lib/theme";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  useWindowDimensions,
  Pressable,
  ScrollView,
  
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "./../../../../components/ui/app-text";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../../../lib/auth-context";
import { CenterHeader } from "../../../../components/ui/center-header";
import { Blobatar } from "../../../../components/ui/blobatar";
import { PickupMap } from "../../../../components/pickup-map";
import { AgentDetailsSheet } from "../../../../components/pickup/agent-details-sheet";
import { ChatSheet } from "../../../../components/pickup/chat-sheet";
import { CallSheet } from "../../../../components/pickup/call-sheet";
import { getMyPickup, type MyPickup } from "../../../../lib/my-pickups";
import { getPickupAgentLocation, type AgentTrackingInfo } from "../../../../lib/tracking";
import { cancelMyPickup, getPickupNotes } from "../../../../lib/pickup-actions";
import { getZone } from "../../../../lib/zones";

const AGENT_POLL_INTERVAL_MS = 15_000;

/** Timeline stages — done-count derived from pickup.status. */
const STAGES: { key: string; label: string }[] = [
  { key: "requested", label: "Requested" },
  { key: "assigned", label: "Agent Assigned" },
  { key: "en_route", label: "Agent En Route" },
  { key: "arrived", label: "Arrived" },
  { key: "completed", label: "Completed" },
];

function stageCountFor(status: string): number {
  switch (status) {
    case "requested":
      return 1;
    case "assigned":
      return 2;
    case "en_route":
      return 3;
    case "arrived":
      return 4;
    case "completed":
    case "verified":
      return 5;
    default:
      return 0;
  }
}

type ChipTone = { bg: string; text: string; dot: string; label: string };

function statusChip(status: string): ChipTone {
  switch (status) {
    case "requested":
      return { bg: "bg-info-soft", text: "text-info", dot: "bg-info", label: "Schedule" };
    case "assigned":
    case "en_route":
    case "arrived":
      return { bg: "bg-warn-soft", text: "text-warn", dot: "bg-warn", label: "In Transit" };
    case "completed":
    case "verified":
      return { bg: "bg-success-soft", text: "text-primary", dot: "bg-primary", label: "Completed" };
    default:
      return { bg: "bg-surface-alt", text: "text-muted", dot: "bg-muted", label: "Cancelled" };
  }
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
  const day = d.getDate();
  const month = d.toLocaleDateString("en-US", { month: "short" });
  return `${weekday}, ${day} ${month}`;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const period = hours >= 12 ? "PM" : "AM";
  const display = hours % 12 === 0 ? 12 : hours % 12;
  return `${display}:${String(minutes).padStart(2, "0")} ${period}`;
}

function formatLongDate(iso: string): string {
  const d = new Date(iso);
  const day = d.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";
  const month = d.toLocaleDateString("en-US", { month: "long" });
  const year = d.getFullYear();
  return `${day}${suffix} ${month} ${year}, ${formatTime(iso)}`;
}

function pickupCode(pickup: MyPickup): string {
  const tail = pickup.id.slice(-4).toUpperCase().replace(/[^0-9A-Z]/g, "");
  return `PKP-${tail.length === 4 ? tail : "0000"}`;
}

export default function TrackPickupScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useAuth();
  const [pickup, setPickup] = useState<MyPickup | null>(null);
  const [agent, setAgent] = useState<AgentTrackingInfo | null>(null);
  const [notes, setNotes] = useState<string | null>(null);
  const [zoneName, setZoneName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { height: winH } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [agentSheetOpen, setAgentSheetOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [callOpen, setCallOpen] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setIsLoading(true);
      getMyPickup(id)
        .then((p) => {
          if (!cancelled) setPickup(p);
        })
        .catch(() => {
          if (!cancelled) setPickup(null);
        })
        .finally(() => {
          if (!cancelled) setIsLoading(false);
        });
      getPickupNotes(id)
        .then((n) => {
          if (!cancelled) setNotes(n);
        })
        .catch(() => {});
      if (profile?.zoneId) {
        getZone(profile.zoneId)
          .then((z) => {
            if (!cancelled) setZoneName(z?.name ?? null);
          })
          .catch(() => {});
      }
      return () => {
        cancelled = true;
      };
    }, [id, profile?.zoneId]),
  );

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      try {
        const info = await getPickupAgentLocation(id);
        if (!cancelled) setAgent(info);
      } catch {
        // Best-effort — a missed poll just means a stale marker until the next tick.
      }
    }

    poll();
    const interval = setInterval(poll, AGENT_POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [id]);

  const confirmCancel = () => {
    Alert.alert("Cancel Pickup", "Your scheduled pickup will be cancelled. Continue?", [
      { text: "Keep Pickup", style: "cancel" },
      {
        text: "Cancel Pickup",
        style: "destructive",
        onPress: () => {
          cancelMyPickup(id)
            .then(() => router.back())
            .catch(() => {});
        },
      },
    ]);
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-surface">
        <CenterHeader title="Track Pickup" />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      </View>
    );
  }

  if (!pickup) {
    return (
      <View className="flex-1 bg-surface">
        <CenterHeader title="Track Pickup" />
        <View className="flex-1 items-center justify-center px-[20px]">
          <Text className="text-[15px] text-body">Pickup not found.</Text>
        </View>
      </View>
    );
  }

  const chip = statusChip(pickup.status);
  const destination = pickup.location;
  const mapHeight = Math.round(winH * 0.38);
  const agentName = agent?.fullName ?? "Your agent";
  const doneCount = stageCountFor(pickup.status);
  const scheduledDateIso = pickup.scheduledAt ?? pickup.requestedAt;
  const canCancel = !["completed", "verified", "cancelled"].includes(pickup.status);
  const region =
    agent && destination
      ? {
          latitude: (agent.lat + destination.lat) / 2,
          longitude: (agent.lng + destination.lng) / 2,
          latitudeDelta: Math.max(Math.abs(agent.lat - destination.lat) * 2.5, 0.02),
          longitudeDelta: Math.max(Math.abs(agent.lng - destination.lng) * 2.5, 0.02),
        }
      : destination
        ? { latitude: destination.lat, longitude: destination.lng, latitudeDelta: 0.02, longitudeDelta: 0.02 }
        : null;

  const tiles: { label: string; value: string }[] = [
    { label: "DATE", value: formatShortDate(scheduledDateIso) },
    { label: "ZONE", value: zoneName ?? "—" },
    { label: "ADDRESS", value: pickup.addressText },
    { label: "SACKS", value: `${pickup.sackCount} · ~5kg` },
  ];

  return (
    <View className="flex-1 bg-surface">
      <CenterHeader title="Track Pickup" />

      <View style={{ height: mapHeight }} className="overflow-hidden bg-surface-alt">
        {region ? (
          <PickupMap region={region} destination={destination} agent={agent} />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-[13px] text-muted">No location available yet.</Text>
          </View>
        )}
      </View>

      {/* Detail sheet — overlaps the map with a rounded top */}
      <ScrollView
        className="-mt-[24px] flex-1 overflow-hidden rounded-t-[24px] bg-surface"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mt-[12px] h-[4px] w-[40px] self-center rounded-full bg-ozone" />

        {/* PKP row */}
        <View className="mt-[10px] flex-row items-center gap-[12px] px-[20px]">
          <View className="h-[50px] w-[50px] items-center justify-center rounded-full bg-primary-soft">
            <Ionicons name="cube-outline" size={24} color={colors.primary} />
          </View>
          <View className="flex-1">
            <Text className="text-[20px] font-bold text-strong">{pickupCode(pickup)}</Text>
            <Text className="mt-[2px] text-[14px] text-muted">
              {`${formatShortDate(scheduledDateIso)} • ${formatTime(scheduledDateIso)}`}
            </Text>
          </View>
          <View className={`flex-row items-center gap-[6px] rounded-full px-[12px] py-[6px] ${chip.bg}`}>
            <View className={`h-[6px] w-[6px] rounded-full ${chip.dot}`} />
            <Text className={`text-[13px] ${chip.text}`}>{chip.label}</Text>
          </View>
        </View>

        {/* Pickup details */}
        <Text className="mt-[16px] px-[20px] text-[12px] font-medium tracking-widest text-muted">
          PICKUP DETAILS
        </Text>
        <View className="mt-[8px] flex-row flex-wrap gap-[10px] px-[20px]">
          {tiles.map((tile) => (
            <View
              key={tile.label}
              className="rounded-[12px] bg-surface-alt p-[12px]"
              style={{ width: "47%" }}
            >
              <Text className="text-[11px] font-medium tracking-widest text-muted">{tile.label}</Text>
              <Text className="mt-[4px] text-[15px] font-semibold text-strong">{tile.value}</Text>
            </View>
          ))}
          {notes ? (
            <View className="w-full rounded-[12px] bg-surface-alt p-[12px]">
              <Text className="text-[11px] font-medium tracking-widest text-muted">NOTES</Text>
              <Text className="mt-[4px] text-[15px] text-body">{notes}</Text>
            </View>
          ) : null}
        </View>

        {/* Agent card */}
        <View className="mx-[20px] mt-[16px] flex-row items-center gap-[12px] rounded-[16px] bg-surface-alt p-[12px]">
          <Pressable
            onPress={() => setAgentSheetOpen(true)}
            className="flex-1 flex-row items-center gap-[12px] active:opacity-80"
          >
            <Blobatar name={agentName} size={48} />
            <View className="flex-1">
              <Text className="text-[16px] font-semibold text-strong" numberOfLines={1}>
                {agentName}
              </Text>
              <Text className="mt-[2px] text-[13px] text-muted">GT-4821-22 • </Text>
              <Ionicons name="star" size={12} color={colors.bannerGoldFg} />
              <Text className="mt-[2px] text-[13px] text-muted"> 4.5</Text>
            </View>
          </Pressable>
          <Pressable
            onPress={() => setChatOpen(true)}
            hitSlop={8}
            className="h-[44px] w-[44px] items-center justify-center rounded-full bg-primary-soft active:opacity-80"
            accessibilityRole="button"
            accessibilityLabel="Message your agent"
          >
            <Ionicons name="chatbubble-outline" size={20} color={colors.primary} />
          </Pressable>
          <Pressable
            onPress={() => setCallOpen(true)}
            hitSlop={8}
            className="h-[44px] w-[44px] items-center justify-center rounded-full bg-primary active:opacity-80"
            accessibilityRole="button"
            accessibilityLabel="Call your agent"
          >
            <Ionicons name="call" size={20} color={colors.surface} />
          </Pressable>
        </View>

        {/* Pickup status timeline */}
        <Text className="mt-[16px] px-[20px] text-[12px] font-medium tracking-widest text-muted">
          PICKUP STATUS
        </Text>
        <View
          className="mx-[20px] mt-[8px] rounded-[16px] bg-surface p-[16px]"
          style={{ shadowColor: colors.scrim, shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 }}
        >
          {STAGES.map((stage, index) => {
            const done = index < doneCount;
            const isLast = index === STAGES.length - 1;
            const stamp = index === 0 ? pickup.requestedAt : scheduledDateIso;
            return (
              <View key={stage.key} className="flex-row gap-[12px]">
                <View className="items-center" style={{ width: 22 }}>
                  <View
                    className={`h-[22px] w-[22px] items-center justify-center rounded-full ${
                      done ? "bg-primary" : "bg-surface-alt"
                    }`}
                  >
                    {done ? <Ionicons name="checkmark" size={14} color={colors.surface} /> : null}
                  </View>
                  {!isLast ? (
                    <View
                      className="h-[24px] w-[2px]"
                      style={
                        done
                          ? { borderLeftWidth: 2, borderColor: colors.primary, borderStyle: "dashed" }
                          : { borderLeftWidth: 2, borderColor: colors.ozoneGray, borderStyle: "dashed" }
                      }
                    />
                  ) : null}
                </View>
                <View className="flex-1 pb-[16px]">
                  <Text
                    className="text-[16px] font-semibold text-strong"
                    style={done ? undefined : { opacity: 0.9 }}
                  >
                    {stage.label}
                  </Text>
                  <Text className="mt-[2px] text-[13px] text-muted">
                    {done ? formatLongDate(stamp) : `Expected ${formatLongDate(scheduledDateIso)}`}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Cancel pickup */}
        {canCancel ? (
          <Pressable
            onPress={confirmCancel}
            className="mx-[20px] mt-[16px] h-[48px] flex-row items-center justify-center gap-[10px] rounded-full bg-danger-soft active:opacity-80"
            accessibilityRole="button"
            accessibilityLabel="Cancel pickup"
          >
            <Ionicons name="close" size={18} color={colors.statusDanger} />
            <Text className="text-[15px] font-semibold text-danger">Cancel Pickup</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      {/* Sheet suite */}
      <AgentDetailsSheet
        visible={agentSheetOpen}
        agentName={agentName}
        onClose={() => setAgentSheetOpen(false)}
        onMessage={() => {
          setAgentSheetOpen(false);
          setChatOpen(true);
        }}
        onCall={() => {
          setAgentSheetOpen(false);
          setCallOpen(true);
        }}
      />
      <ChatSheet
        visible={chatOpen}
        pickupId={id}
        agentName={agentName}
        onClose={() => setChatOpen(false)}
      />
      <CallSheet visible={callOpen} agentName={agentName} onClose={() => setCallOpen(false)} />
    </View>
  );
}
