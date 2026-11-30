/**
 * My Pickups tab (Figma: pickups.png — design-exports/v11/pickups.png).
 * Filter pills (Scheduled / In Transit / Completed / Cancelled) over the
 * real pickups list from lib/my-pickups (demo data flows in offline mode).
 * Card tap → tracking; Request pill → request flow.
 */
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView,  View } from "react-native";
import { Text } from "./../../../components/ui/app-text";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import type { PickupStatus } from "@takacycle/types";
import { colors } from "../../../lib/theme";
import { listMyPickups, type MyPickup } from "../../../lib/my-pickups";

type FilterTab = "Scheduled" | "In Transit" | "Completed" | "Cancelled";

const TABS: FilterTab[] = ["Scheduled", "In Transit", "Completed", "Cancelled"];

const FILTER_OF_STATUS: Record<PickupStatus, FilterTab> = {
  requested: "Scheduled",
  assigned: "In Transit",
  en_route: "In Transit",
  completed: "Completed",
  verified: "Completed",
  flagged: "Cancelled",
  cancelled: "Cancelled",
};

const CHIP_OF_FILTER: Record<FilterTab, { label: string; bg: string; dot: string; text: string }> = {
  Scheduled: { label: "Schedule", bg: "bg-info-soft", dot: "bg-info", text: "text-info" },
  "In Transit": { label: "In Transit", bg: "bg-warn-soft", dot: "bg-warn", text: "text-warn" },
  Completed: { label: "Completed", bg: "bg-success-soft", dot: "bg-primary", text: "text-primary" },
  Cancelled: { label: "Cancelled", bg: "bg-danger-soft", dot: "bg-danger", text: "text-danger" },
};

function formatDate(iso: string | null): string {
  if (!iso) return "Awaiting schedule";
  return new Date(iso).toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" });
}

function formatTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export default function PickupsScreen() {
  const [activeTab, setActiveTab] = useState<FilterTab>("Scheduled");
  const [pickups, setPickups] = useState<MyPickup[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setIsLoading(true);
      (async () => {
        try {
          // user id is irrelevant in demo mode; real mode uses the session
          const rows = await listMyPickups("me");
          if (active) setPickups(rows);
        } finally {
          if (active) setIsLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, []),
  );

  const filteredPickups = pickups.filter((p) => FILTER_OF_STATUS[p.status] === activeTab);

  return (
    <SafeAreaView className="flex-1 bg-surface-alt" edges={["top"]}>
      {/* Centered title header */}
      <View className="bg-surface pt-3 pb-4 items-center justify-center">
        <Text className="text-[18px] font-semibold text-strong">My Pickups</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="pt-4 pb-[120px] w-full self-center max-w-[560px]"
        showsVerticalScrollIndicator={false}
      >
        {/* Sub-header row */}
        <View className="flex-row items-center justify-between px-[20px] mb-4">
          <Text className="text-[17px] font-bold text-strong">Your Takacycle Pickups</Text>

          <Pressable
            onPress={() => router.push("/(app)/request-pickup")}
            className="flex-row items-center bg-primary h-[36px] px-[16px] rounded-full gap-[6px] active:opacity-85"
          >
            <Ionicons name="add" size={16} color={colors.surface} />
            <Text className="text-[13px] font-semibold" style={{ color: colors.surface }}>
              Request
            </Text>
          </Pressable>
        </View>

        {/* Filter pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-[20px] mb-5"
        >
          <View className="flex-row items-center bg-surface rounded-[26px] p-[6px]">
            {TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <Pressable
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  className={`rounded-[26px] py-[6px] px-[16px] ${
                    isActive ? "bg-surface-alt" : "bg-transparent"
                  }`}
                >
                  <Text
                    className={`text-[13px] ${
                      isActive ? "font-semibold text-primary" : "font-medium text-body"
                    }`}
                  >
                    {tab}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {isLoading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 32 }} />
        ) : (
          <View className="px-[20px] gap-4">
            {filteredPickups.length > 0 ? (
              filteredPickups.map((item) => {
                const chip = CHIP_OF_FILTER[FILTER_OF_STATUS[item.status]];
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => router.push(`/pickup/${item.id}/track`)}
                    className="bg-surface rounded-[16px] p-[16px] gap-[14px] active:opacity-85"
                  >
                    {/* Top row: icon + code/date + status chip */}
                    <View className="flex-row items-center justify-between gap-2">
                      <View className="flex-row items-center gap-3 flex-1">
                        <View className="w-[50px] h-[50px] rounded-full bg-primary-soft items-center justify-center">
                          <Feather name="box" size={22} color={colors.primary} />
                        </View>
                        <View className="flex-1 gap-1">
                          <Text className="text-[16px] font-semibold text-strong">{item.code}</Text>
                          <Text className="text-[12px] text-body">
                            {formatDate(item.scheduledAt)} • {formatTime(item.scheduledAt)}
                          </Text>
                        </View>
                      </View>

                      <View className={`flex-row items-center px-3 py-1.5 rounded-full gap-[6px] ${chip.bg}`}>
                        <View className={`w-[6px] h-[6px] rounded-full ${chip.dot}`} />
                        <Text className={`text-[12px] font-medium ${chip.text}`}>{chip.label}</Text>
                      </View>
                    </View>

                    {/* Address pill */}
                    <View className="flex-row items-center justify-between bg-surface-alt rounded-[30px] py-[10px] px-[12px]">
                      <View className="flex-row items-center gap-2 flex-1">
                        <Ionicons name="location-outline" size={16} color={colors.primary} />
                        <Text className="text-[13px] text-body flex-1" numberOfLines={1}>
                          {item.addressText}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={colors.primary} />
                    </View>
                  </Pressable>
                );
              })
            ) : (
              <View className="bg-surface rounded-[16px] p-8 items-center justify-center gap-2">
                <Text className="text-[14px] text-body">No {activeTab.toLowerCase()} pickups yet.</Text>
                <Pressable onPress={() => router.push("/(app)/request-pickup")}>
                  <Text className="text-[13px] font-semibold text-primary">Request a pickup →</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
