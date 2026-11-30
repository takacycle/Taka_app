/**
 * My Achievements (design-exports/v11/achievements-1.png + -2.png) — gold
 * unlock banner (5/9, trophy, white progress bar) over WEIGHT MILESTONES /
 * STREAKS / SPECIAL card grids; tapping any card opens the detail bottom
 * sheet (big crown circle, HOW TO EARN box, UNLOCKED/LOCKED row, X close).
 */
import React, { useCallback, useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Text } from "./../../components/ui/app-text";
import { useFocusEffect } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../lib/auth-context";
import { colors } from "../../lib/theme";
import {
  getAchievements,
  type Achievement,
  type AchievementGroup,
  type AchievementsSummary,
} from "../../lib/achievements";
import { getProfileStats, DEMO_PROFILE, type ProfileStats } from "../../lib/profile";
import { CenterHeader } from "../../components/ui/center-header";
import { PopIn } from "../../components/ui/pop-in";

const GROUP_LABEL: Record<AchievementGroup, string> = {
  milestones: "WEIGHT",
  streaks: "STREAK",
  special: "SPECIAL",
};

const TIER_CHIP_CLASS: Record<string, string> = {
  bronze: "bg-warn-soft text-warn",
  silver: "bg-surface-alt text-muted",
  gold: "bg-gold-soft text-gold",
};

/** Earned crown-circle fill per tier; unearned falls back to gray. */
const TIER_CIRCLE_CLASS: Record<string, string> = {
  bronze: "bg-warn-soft",
  silver: "bg-surface-alt",
  gold: "bg-gold-soft",
};

function pct(progress: number | undefined): string {
  const p = Math.round((progress ?? 0) * 100);
  return `${Math.min(100, Math.max(4, p))}%`;
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <Text className="text-[12px] font-medium text-muted tracking-wide">{children}</Text>;
}

function AchievementCard({
  a,
  onPress,
  widthClass,
  withChip,
  withCircle,
  showBar,
}: {
  a: Achievement;
  onPress: () => void;
  /** "flex-1" for full 3-across rows, "w-[31%]" when the row has a empty slot. */
  widthClass: string;
  withChip: boolean;
  withCircle: boolean;
  showBar: boolean;
}) {
  const locked = !a.earned;
  return (
    <Pressable onPress={onPress} className={`${widthClass} bg-surface rounded-[16px] p-[10px] items-center active:opacity-80`}>
      {withChip && (
        <View className="w-full flex-row justify-end">
          <Text
            className={`${locked ? "opacity-55 " : ""}${TIER_CHIP_CLASS[a.tier ?? "silver"]} text-[10px] font-semibold tracking-wide rounded-full px-[8px] py-[3px]`}
          >
            {(a.tier ?? "silver").toUpperCase()}
          </Text>
        </View>
      )}

      <View className={`relative ${withChip ? "mt-[2px]" : "mt-[6px]"}`}>
        {withCircle ? (
          <View
            className={`w-[56px] h-[56px] rounded-full items-center justify-center ${locked ? "bg-surface-alt" : TIER_CIRCLE_CLASS[a.tier ?? "silver"]}`}
          >
            <MaterialCommunityIcons
              name={a.icon as never}
              size={26}
              color={colors.textStrong}
              style={locked ? { opacity: 0.35 } : null}
            />
          </View>
        ) : (
          <View className="h-[56px] items-center justify-center">
            <MaterialCommunityIcons
              name={a.icon as never}
              size={32}
              color={colors.textStrong}
              style={locked ? { opacity: 0.35 } : null}
            />
          </View>
        )}
        {locked && (
          <View className="absolute -bottom-[2px] -right-[8px]">
            <Ionicons name="lock-closed" size={12} color={colors.textMuted} />
          </View>
        )}
      </View>

      <Text className={`text-[15px] font-semibold text-strong text-center mt-[10px] ${locked ? "opacity-60" : ""}`}>
        {a.name}
      </Text>

      {a.earned ? (
        <Text className="text-[12px] text-primary text-center mt-[3px]">Earned on {a.earnedAt}</Text>
      ) : showBar ? (
        <>
          <View className="w-full h-[6px] rounded-full bg-surface-alt mt-[8px] overflow-hidden">
            <View className="h-full rounded-full bg-primary" style={{ width: pct(a.progress) }} />
          </View>
          <Text className="text-[12px] text-strong text-center mt-[4px]">{a.progressLabel}</Text>
        </>
      ) : (
        <Text className="text-[12px] text-primary text-center mt-[3px] opacity-80">{a.progressLabel}</Text>
      )}
    </Pressable>
  );
}

function DetailSheet({
  a,
  onClose,
  bottomInset,
}: {
  a: Achievement;
  onClose: () => void;
  bottomInset: number;
}) {
  const locked = !a.earned;
  const circleClass = locked
    ? "bg-surface-alt"
    : a.tier
      ? TIER_CIRCLE_CLASS[a.tier]
      : "bg-primary-soft";

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View className="flex-1 justify-end">
        <Pressable
          className="flex-1"
          style={{ backgroundColor: colors.scrim, opacity: 0.6 }}
          onPress={onClose}
        />
        <View className="w-full self-center max-w-[560px] bg-surface rounded-t-[24px] px-[20px] pt-[20px]" style={{ paddingBottom: bottomInset + 24 }}>
          <View className="flex-row items-start justify-between gap-[12px]">
            <View className="flex-row items-center gap-[14px] flex-1">
              <View className={`w-[72px] h-[72px] rounded-full items-center justify-center ${circleClass}`}>
                <MaterialCommunityIcons
                  name={a.icon as never}
                  size={34}
                  color={colors.textStrong}
                  style={locked ? { opacity: 0.35 } : null}
                />
              </View>
              <View className="flex-1">
                <Text className="text-[22px] font-bold text-strong">{a.name}</Text>
                <Text className="text-[13px] text-muted tracking-wide mt-[2px]">
                  {GROUP_LABEL[a.group]}
                  {a.tier ? ` • ${a.tier.toUpperCase()}` : ""}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              className="w-[36px] h-[36px] rounded-full bg-surface-alt items-center justify-center active:opacity-70"
            >
              <Ionicons name="close" size={18} color={colors.textStrong} />
            </Pressable>
          </View>

          <Text className="text-[16px] text-body mt-[16px] leading-[23px]">{a.description}</Text>

          <View className="bg-surface-alt rounded-[12px] p-[14px] mt-[16px] gap-[6px]">
            <Text className="text-[12px] font-medium text-muted tracking-wide">HOW TO EARN</Text>
            <Text className="text-[15px] text-strong">{a.howToEarn}</Text>
          </View>

          {a.earned ? (
            <View className="bg-success-soft rounded-[12px] px-[16px] py-[14px] mt-[12px] flex-row items-center justify-between">
              <Text className="text-[13px] font-semibold text-primary tracking-wide">UNLOCKED</Text>
              <Text className="text-[14px] font-semibold text-strong">{a.earnedAt}</Text>
            </View>
          ) : (
            <>
              {/* PROGRESS bar row (achievements-3 render) */}
              <View className="mt-[16px]">
                <View className="flex-row items-center justify-between">
                  <Text className="text-[12px] font-medium tracking-widest text-muted">PROGRESS</Text>
                  <Text className="text-[15px] font-semibold text-strong">{a.progressLabel ?? ""}</Text>
                </View>
                <View className="mt-[8px] h-[8px] overflow-hidden rounded-full bg-primary-soft">
                  <View
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.round((a.progress ?? 0) * 100)}%` }}
                  />
                </View>
              </View>
              <View className="bg-surface-alt rounded-[12px] px-[16px] py-[14px] mt-[12px] flex-row items-center justify-between">
                <Text className="text-[13px] font-semibold text-muted tracking-wide">LOCKED</Text>
                <Text className="text-[14px] text-muted">Keep going</Text>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

export default function AchievementsScreen() {
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const [summary, setSummary] = useState<AchievementsSummary | null>(null);
  const [active, setActive] = useState<Achievement | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const userId = session?.user.id ?? DEMO_PROFILE.id;

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      void getProfileStats(userId)
        .catch(() => null)
        .then((stats: ProfileStats | null) =>
          getAchievements(userId, stats?.kgRecycled ?? 0, (stats?.pickups ?? 0) % 12),
        )
        .then(setSummary)
        .catch(() => setSummary(null))
        .finally(() => setIsLoading(false));
    }, [userId]),
  );

  const unlocked = summary?.unlocked ?? 0;
  const total = summary?.total ?? 9;
  const groupOf = (g: AchievementGroup) => (summary?.items ?? []).filter((a) => a.group === g);

  return (
    <View className="flex-1 bg-surface-alt">
      <CenterHeader title="My Achievements" />

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <ScrollView contentContainerClassName="w-full self-center max-w-[560px]" showsVerticalScrollIndicator={false}>
          <View className="px-[20px] pt-[16px] gap-[16px]" style={{ paddingBottom: insets.bottom + 24 }}>
            <PopIn>
              <View className="rounded-[24px] p-[5px]" style={{ backgroundColor: colors.bannerGoldBg }}>
                <View className="overflow-hidden rounded-[20px] p-[16px]">
                  <LinearGradient
                    colors={["#FEA804", "#EDFC7D"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0.6 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <View className="flex-row items-start justify-between">
                    <View className="flex-1">
                      <Text className="text-[12px] font-semibold text-on-photo opacity-90 tracking-wide">
                        ACHIEVEMENTS UNLOCKED
                      </Text>
                      <View className="flex-row items-baseline mt-[2px]">
                        <Text className="text-[40px] font-bold text-surface">{unlocked}</Text>
                        <Text className="text-[20px] font-semibold text-surface opacity-90">/{total}</Text>
                      </View>
                    </View>
                    <MaterialCommunityIcons name="trophy" size={44} color={colors.surface} />
                  </View>
                  <View className="h-[8px] rounded-full bg-surface/30 mt-[10px] overflow-hidden">
                    <View
                      className="h-full rounded-full bg-surface"
                      style={{ width: pct(total > 0 ? unlocked / total : 0) }}
                    />
                  </View>
                </View>
              </View>
            </PopIn>

            <PopIn delay={60}>
              <View className="gap-[10px]">
                <SectionLabel>WEIGHT MILESTONES</SectionLabel>
                <View className="flex-row gap-[10px]">
                  {groupOf("milestones").map((a) => (
                    <AchievementCard
                      key={a.id}
                      a={a}
                      onPress={() => setActive(a)}
                      widthClass="flex-1"
                      withChip
                      withCircle
                      showBar={false}
                    />
                  ))}
                </View>
              </View>
            </PopIn>

            <PopIn delay={120}>
              <View className="gap-[10px]">
                <SectionLabel>STREAKS</SectionLabel>
                <View className="flex-row gap-[10px]">
                  {groupOf("streaks").map((a) => (
                    <AchievementCard
                      key={a.id}
                      a={a}
                      onPress={() => setActive(a)}
                      widthClass="w-[31%]"
                      withChip={false}
                      withCircle={false}
                      showBar
                    />
                  ))}
                </View>
              </View>
            </PopIn>

            <PopIn delay={180}>
              <View className="gap-[10px]">
                <SectionLabel>SPECIAL</SectionLabel>
                <View className="flex-row gap-[10px]">
                  {groupOf("special").map((a) => (
                    <AchievementCard
                      key={a.id}
                      a={a}
                      onPress={() => setActive(a)}
                      widthClass="flex-1"
                      withChip={false}
                      withCircle={false}
                      showBar
                    />
                  ))}
                </View>
              </View>
            </PopIn>
          </View>
        </ScrollView>
      )}

      {active && (
        <DetailSheet a={active} onClose={() => setActive(null)} bottomInset={insets.bottom} />
      )}
    </View>
  );
}
