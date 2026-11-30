/**
 * Points tab (Figma: design-exports/v11/points-b.png).
 *
 * Section order is exact from the render: centered "Points" header on white
 * → green gradient balance card (TOTAL TAKA POINTS, big number, tier pill,
 * lifetime line, darker stat row with lime dividers, Redeem / Earn more
 * pills) → CURRENT TIER card (TierCard) → "Points History" section head
 * with a green "Last 30 days" link → ledger rows card.
 *
 * All data through lib/ledger.ts (demo flips with isOfflineMode — no
 * AsyncStorage or offline branching in the screen).
 */
import { useCallback, useState } from "react";
import { ActivityIndicator, ImageBackground, Pressable, ScrollView, View } from "react-native";
import { Text } from "./../../../components/ui/app-text";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../../lib/auth-context";
import {
  getPointsOverview,
  getPointsHistory,
  type PointsHistoryRow,
  type PointsOverview,
} from "../../../lib/ledger";
import { TierCard } from "../../../components/points/tier-card";
import { LedgerRow, LedgerDivider } from "../../../components/points/ledger-row";
import { CenterHeader } from "../../../components/ui/center-header";
import { PopIn } from "../../../components/ui/pop-in";
import { CrownIcon, PlusIcon } from "../../../components/ui/simple-icons";
import { colors, spacing } from "../../../lib/theme";

const HISTORY_PREVIEW_ROWS = 6;

export default function PointsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const [overview, setOverview] = useState<PointsOverview | null>(null);
  const [recent, setRecent] = useState<PointsHistoryRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(() => {
    let active = true;
    setIsLoading(true);
    (async () => {
      try {
        if (!session) {
          if (active) setIsLoading(false);
          return;
        }
        const [pointsOverview, history] = await Promise.all([
          getPointsOverview(session.user.id),
          getPointsHistory(session.user.id, null, "all"),
        ]);
        if (!active) return;
        setOverview(pointsOverview);
        setRecent(history.slice(0, HISTORY_PREVIEW_ROWS));
      } catch (err) {
        console.warn("[points] load failed", err);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [session]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <View className="flex-1 bg-surface-alt">
      <CenterHeader title="Points" back={false} />

      {isLoading || !overview ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: spacing(5),
            paddingBottom: 120, // clears the tab bar
            paddingTop: spacing(4),
            alignSelf: "center",
            width: "100%",
            maxWidth: 560,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* ---- Total Taka Points card (two-layer depth, same as Home) ---- */}
          <PopIn>
            <View className="items-center">
              <View className="h-[20px] w-[90%] rounded-t-[16px]" style={{ marginBottom: -11, backgroundColor: "rgba(48, 168, 86, 0.35)" }} />
              <ImageBackground
                source={require("../../../assets/home/card-watermark.png")}
                className="w-full overflow-hidden rounded-[24px] p-[20px]"
                style={{ backgroundColor: colors.primary }}
                resizeMode="repeat"
                imageStyle={{ opacity: 0.06 }}
              >
                <View className="flex-row items-start justify-between">
                  <Text className="text-[12px] font-semibold uppercase tracking-[0.5px] text-surface">
                    Total Taka Points
                  </Text>
                  <View className="flex-row items-center gap-[6px] rounded-full bg-surface px-[12px] py-[6px]">
                    <View className="h-[16px] w-[16px] items-center justify-center rounded-full bg-surface-alt">
                      <CrownIcon color={colors.textMuted} size={10} />
                    </View>
                    <Text className="text-[13px] font-semibold text-body">
                      {overview.tier.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <Text className="my-[2px] text-[44px] font-bold leading-[50px] text-surface">
                  {overview.balance.toLocaleString("en-US")}
                </Text>
                <Text style={{ color: "rgba(255, 255, 255, 0.9)" }} className="text-[13px]">
                  {`Lifetime earned: ${overview.totalEarned.toLocaleString("en-US")}`}
                </Text>

                {/* darker inner stat row — lime dividers between stats */}
                <View
                  className="mt-[14px] flex-row items-center rounded-[16px] py-[14px]"
                  style={{ backgroundColor: colors.primaryDeep }}
                >
                  <View className="flex-1 items-center">
                    <Text className="text-[20px] font-bold text-surface">
                      {overview.totalRedeemed.toLocaleString("en-US")}
                    </Text>
                    <Text className="text-[10px] font-semibold uppercase text-surface" style={{ opacity: 0.85 }}>
                      Points redeemed
                    </Text>
                  </View>
                  <View className="h-[24px] w-[1.5px] bg-lime" />
                  <View className="flex-1 items-center">
                    <Text className="text-[20px] font-bold text-surface">{overview.verifiedPickupCount}</Text>
                    <Text className="text-[10px] font-semibold uppercase text-surface" style={{ opacity: 0.85 }}>
                      Pickups
                    </Text>
                  </View>
                  <View className="h-[24px] w-[1.5px] bg-lime" />
                  <View className="flex-1 items-center">
                    <Text className="text-[20px] font-bold text-surface">{`${overview.streakWeeks} wk`}</Text>
                    <Text className="text-[10px] font-semibold uppercase text-surface" style={{ opacity: 0.85 }}>
                      Streak
                    </Text>
                  </View>
                </View>

                {/* Redeem (white) + Earn more (darker green) pills */}
                <View className="mt-[14px] flex-row gap-[12px]">
                  <Pressable
                    onPress={() => router.push("/(app)/rewards-catalog")}
                    className="h-[52px] flex-1 flex-row items-center justify-center gap-[8px] rounded-full bg-surface active:opacity-80"
                  >
                    <Ionicons name="gift-outline" size={18} color={colors.textStrong} />
                    <Text className="text-[16px] font-semibold text-strong">Redeem</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => router.push("/(app)/request-pickup")}
                    className="h-[52px] flex-1 flex-row items-center justify-center gap-[8px] rounded-full active:opacity-80"
                    style={{ backgroundColor: colors.primaryDeep }}
                  >
                    <PlusIcon color={colors.surface} size={15} />
                    <Text className="text-[16px] font-semibold text-surface">Earn more</Text>
                  </Pressable>
                </View>
              </ImageBackground>
            </View>
          </PopIn>

          {/* ---- Current tier ---- */}
          <PopIn delay={60} style={{ marginTop: spacing(4) }}>
            <TierCard lifetimeKg={overview.kgRecycled} tier={overview.tier} />
          </PopIn>

          {/* ---- Points History head + link ---- */}
          <View className="mt-[20px] mb-[10px] flex-row items-center justify-between">
            <Text className="text-[16px] font-bold text-strong">Points History</Text>
            <Pressable
              onPress={() => router.push("/(app)/points-history")}
              className="flex-row items-center active:opacity-70"
              hitSlop={8}
            >
              <Text className="text-[13px] font-semibold text-primary">Last 30 days</Text>
              <Ionicons name="chevron-forward" size={13} color={colors.primary} />
            </Pressable>
          </View>

          {/* ---- Ledger rows card ---- */}
          <PopIn delay={120}>
            <View className="overflow-hidden rounded-[16px] bg-surface">
              {recent.map((row, index) => (
                <View key={row.id}>
                  <LedgerRow row={row} />
                  {index < recent.length - 1 && <LedgerDivider />}
                </View>
              ))}
              {recent.length === 0 && (
                <Text className="py-[32px] text-center text-[13px] text-muted">
                  No points activity yet — request a pickup to earn your first points!
                </Text>
              )}
            </View>
          </PopIn>

          <View style={{ height: insets.bottom }} />
        </ScrollView>
      )}
    </View>
  );
}
