/**
 * Points History (design-exports/v11/points-history-1.png).
 *
 * CenterHeader → All/Earned/Redeemed filter pills (selected = surface-alt
 * pill with green label) → month selector card (📅 month, prev/next
 * chevrons) → one continuous ledger card of rows identical to the Points
 * tab. Data via lib/ledger.ts only.
 *
 * The month opens on the latest month with activity (the render's ledger
 * rows all sit on March 24, 2026), then steps one month per chevron.
 */
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable,  View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "./../../components/ui/app-text";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../lib/auth-context";
import {
  getPointsHistory,
  type PointsHistoryFilter,
  type PointsHistoryRow,
} from "../../lib/ledger";
import { getRedeemedRewards, type RedeemedReward } from "../../lib/rewards";
import { RewardArt } from "../../components/points/reward-art";
import { LedgerRow, LedgerDivider } from "../../components/points/ledger-row";
import { CenterHeader } from "../../components/ui/center-header";
import { colors } from "../../lib/theme";
import { currentMonth, formatMonthLabel, monthOf, shiftMonth } from "../../lib/demo-format";

const FILTERS: { key: PointsHistoryFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "earned", label: "Earned" },
  { key: "redeemed", label: "Redeemed" },
];

export default function PointsHistoryScreen() {
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<PointsHistoryFilter>("all");
  /** "YYYY-MM"; null until the first load pins it to the latest activity month. */
  const [monthIso, setMonthIso] = useState<string | null>(null);
  const [rows, setRows] = useState<PointsHistoryRow[]>([]);
  const [redeemed, setRedeemed] = useState<RedeemedReward[]>([]);
  const [redeemedStatus, setRedeemedStatus] = useState<"Active" | "Expired">("Active");
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    if (!session) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const history = await getPointsHistory(session.user.id, monthIso, filter);
      setRows(history);
      if (filter === "redeemed") {
        setRedeemed(await getRedeemedRewards(session.user.id));
      }
      if (!monthIso && history.length > 0) {
        setMonthIso(monthOf(history[0].createdAt));
        return; // re-runs the effect with the pinned month
      }
    } catch (err) {
      console.warn("[points-history] load failed", err);
    } finally {
      setIsLoading(false);
    }
  }, [session, monthIso, filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const thisMonth = currentMonth();
  const canGoNext = monthIso !== null && monthIso < thisMonth;
  const monthLabel = monthIso ? formatMonthLabel(monthIso) : "All months";

  return (
    <View className="flex-1 bg-surface-alt">
      <CenterHeader title="Points History" />

      {/* filter pills */}
      <View className="px-[20px] pt-[16px]">
        <View className="flex-row rounded-full bg-surface p-[4px]">
          {FILTERS.map((option) => {
            const selected = filter === option.key;
            return (
              <Pressable
                key={option.key}
                onPress={() => setFilter(option.key)}
                className={`h-[36px] flex-1 items-center justify-center rounded-full active:opacity-80 ${
                  selected ? "bg-surface-alt" : ""
                }`}
              >
                <Text className={`text-[14px] font-semibold ${selected ? "text-primary" : "text-strong"}`}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* month selector card */}
      <View className="px-[20px] pt-[12px]">
        <View className="flex-row items-center justify-between rounded-[16px] bg-surface px-[10px] py-[10px]">
          <Pressable
            onPress={() => monthIso && setMonthIso(shiftMonth(monthIso, -1))}
            disabled={!monthIso}
            hitSlop={10}
            className="h-[32px] w-[32px] items-center justify-center active:opacity-70"
          >
            <Ionicons name="chevron-back" size={18} color={monthIso ? colors.textStrong : colors.textMuted} />
          </Pressable>

          <Pressable onPress={() => monthIso && setMonthIso(currentMonth())} className="flex-row items-center gap-[8px]">
            <Ionicons name="calendar-outline" size={16} color={colors.textMuted} />
            <Text className="text-[15px] font-semibold text-strong">{monthLabel}</Text>
            <Ionicons name="chevron-down" size={16} color={colors.textMuted} />
          </Pressable>

          <Pressable
            onPress={() => monthIso && canGoNext && setMonthIso(shiftMonth(monthIso, 1))}
            disabled={!canGoNext}
            hitSlop={10}
            className="h-[32px] w-[32px] items-center justify-center active:opacity-70"
          >
            <Ionicons name="chevron-forward" size={18} color={canGoNext ? colors.textStrong : colors.textMuted} />
          </Pressable>
        </View>
      </View>

      {/* Redeemed filter → "My Redeemed Rewards" cards with codes (points-history-2) */}
      {filter === "redeemed" ? (
        <View className="w-full self-center max-w-[560px] mx-[20px] mb-[24px] mt-[16px] flex-1">
          <View className="mb-[12px] flex-row items-center justify-between">
            <Text className="text-[17px] font-bold text-strong">My Redeemed Rewards</Text>
            <View className="flex-row items-center gap-[4px] rounded-full bg-surface px-[12px] py-[8px]">
              <Text className="text-[13px] font-medium text-strong">{redeemedStatus}</Text>
              <Ionicons name="chevron-down" size={13} color={colors.textMuted} />
            </View>
          </View>

          {isLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : (
            <FlatList
              data={redeemed.filter((r) => redeemedStatus === "Active" || isExpired(r.expiresAt))}
              keyExtractor={(r) => r.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ alignSelf: "center", width: "100%", maxWidth: 560, paddingBottom: 24 + insets.bottom }}
              renderItem={({ item }) => <RedeemedCard reward={item} />}
              ListEmptyComponent={
                <View className="items-center rounded-[16px] bg-surface py-[40px]">
                  <Ionicons name="gift-outline" size={32} color={colors.textMuted} />
                  <Text className="mt-[10px] px-[24px] text-center text-[13px] text-muted">
                    No redeemed rewards yet — spend points in the Rewards catalog.
                  </Text>
                </View>
              }
            />
          )}
        </View>
      ) : (
        // ledger card
        <View className="w-full self-center max-w-[560px] mx-[20px] mb-[24px] mt-[16px] flex-1 overflow-hidden rounded-[16px] bg-surface">
          {isLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : (
            <FlatList
              data={rows}
              keyExtractor={(row) => row.id}
              renderItem={({ item }) => <LedgerRow row={item} />}
              ItemSeparatorComponent={LedgerDivider}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ alignSelf: "center", width: "100%", maxWidth: 560, paddingBottom: 24 + insets.bottom }}
              ListEmptyComponent={
                <View className="items-center py-[40px]">
                  <Ionicons name="calendar-outline" size={32} color={colors.textMuted} />
                  <Text className="mt-[10px] px-[24px] text-center text-[13px] text-muted">
                    {monthIso ? `No points activity in ${monthLabel}.` : "No points activity yet."}
                  </Text>
                </View>
              }
            />
          )}
        </View>
      )}
    </View>
  );
}

function isExpired(expiresAt: string | null): boolean {
  return !!expiresAt && new Date(expiresAt).getTime() < Date.now();
}

function daysLeft(expiresAt: string | null): number {
  if (!expiresAt) return 30;
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86_400_000));
}

function formatDateLong(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function RedeemedCard({ reward }: { reward: RedeemedReward }) {
  const active = !isExpired(reward.expiresAt);
  return (
    <View className="mb-[14px] rounded-[16px] bg-surface p-[12px]">
      <View className="flex-row gap-[12px]">
        {/* image area */}
        <RewardArt imageKey={reward.imageKey} emoji={reward.emoji} emojiSize={40} style={{ width: 110, height: 96, borderRadius: 10 }} />

        <View className="flex-1">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-[6px] rounded-full bg-success-soft px-[10px] py-[4px]">
              <View className="h-[6px] w-[6px] rounded-full bg-primary" />
              <Text className="text-[12px] font-semibold text-primary">
                {active ? `Active • ${daysLeft(reward.expiresAt)} Days` : "Expired"}
              </Text>
            </View>
              <View className="flex-row items-center gap-[4px] rounded-full bg-gold-soft px-[10px] py-[4px]">
                <Ionicons name="star" size={12} color={colors.bannerGoldFg} />
                <Text className="text-[12px] font-semibold text-body">{reward.pointsSpent.toLocaleString("en-US")}</Text>
              </View>
          </View>

          <Text className="mt-[6px] text-[15px] font-semibold text-strong">{reward.rewardName}</Text>
          {reward.partnerName && (
            <Text className="mt-[2px] text-[12px] text-muted">{reward.partnerName}</Text>
          )}
          <Text className="mt-[2px] text-[12px] text-muted">
            {`${formatDateLong(reward.redeemedAt)} • ${formatTime(reward.redeemedAt)}`}
          </Text>
        </View>
      </View>

      {/* dashed code box */}
      <View
        className="mt-[10px] items-center rounded-[12px] bg-primary-soft py-[10px]"
        style={{ borderWidth: 1.6, borderStyle: "dashed", borderColor: colors.primary }}
      >
        <Text className="text-[11px] font-medium tracking-wide text-muted">CODE</Text>
        <Text className="text-[20px] font-bold tracking-[2px] text-primary">{reward.code}</Text>
      </View>
    </View>
  );
}
