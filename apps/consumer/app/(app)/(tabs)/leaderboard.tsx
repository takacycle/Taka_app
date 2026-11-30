/**
 * Community tab — v1.1 rebuild with the Challenges / Leaderboard segmented
 * control:
 *   • Challenges: blue "TOTAL VERIFIED RECYCLED" impact card + horizontally
 *     scrolling active-challenge photo cards (chips, scrim copy, progress).
 *   • Leaderboard: achievements banner, zone/week pills, 3-person podium,
 *     "You're #N" gold banner and rank rows (You highlighted).
 * Data lives in lib/challenges.ts + lib/leaderboard.ts (offline demo data
 * resolves there — the screen only imports lib functions).
 */
import { colors } from "../../../lib/theme";
import { useCallback, useMemo, useState } from "react";
import { Image, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  ActivityIndicator,
  useWindowDimensions,
  ImageBackground,
  Pressable,
  ScrollView,
  Text,
  View,
  type ImageSourcePropType,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { CenterHeader } from "../../../components/ui/center-header";
import { Blobatar } from "../../../components/ui/blobatar";
import { SackBagIcon } from "../../../components/ui/simple-icons";
import { PopIn } from "../../../components/ui/pop-in";

const medalGold = require("../../../assets/home/medal-gold.png");
const medalSilver = require("../../../assets/home/medal-silver.png");
const medalBronze = require("../../../assets/home/medal-bronze.png");
const laurel = require("../../../assets/home/laurel.png");
import { useAuth } from "../../../lib/auth-context";
import {
  listActiveChallenges,
  getCommunityRecycledKg,
  type ActiveChallenge,
} from "../../../lib/challenges";
import {
  getZoneLeaderboard,
  DEMO_BOARD,
  type LeaderboardEntry,
  type LeaderboardWindow,
} from "../../../lib/leaderboard";
import { getZone } from "../../../lib/zones";
import { getAchievements } from "../../../lib/achievements";

const PLASTIC_FREE_APRIL_IMAGE = require("../../../assets/challenges/plastic-free-april.jpg");
const DEFAULT_CHALLENGE_IMAGE = require("../../../assets/challenges/school-drive.jpg");

function challengeImage(challenge: ActiveChallenge): ImageSourcePropType {
  return challenge.imageKey === "plastic-free-april" ? PLASTIC_FREE_APRIL_IMAGE : DEFAULT_CHALLENGE_IMAGE;
}

function formatKg(n: number): string {
  return n.toLocaleString("en-US", { maximumFractionDigits: 1 });
}

function daysLeft(endsAt: string): number {
  return Math.max(1, Math.ceil((new Date(endsAt).getTime() - Date.now()) / 86_400_000));
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <View className="flex-row items-center gap-[6px] rounded-full bg-surface/95 px-[12px] py-[6px]">
      {children}
    </View>
  );
}

type Segment = "challenges" | "leaderboard";

export default function CommunityScreen() {
  const { session, profile } = useAuth();
  const [segment, setSegment] = useState<Segment>("challenges");

  const [challenges, setChallenges] = useState<ActiveChallenge[]>([]);
  const [totalKg, setTotalKg] = useState(0);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [achievementCount, setAchievementCount] = useState(5);
  const [achievementTotal, setAchievementTotal] = useState(9);
  const [zoneLabel, setZoneLabel] = useState("Zone 12");
  const [boardWindow, setBoardWindow] = useState<LeaderboardWindow>("this_week");
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setIsLoading(true);
      const zoneId = profile?.zoneId ?? "";
      Promise.all([
        listActiveChallenges(zoneId).catch(() => []),
        getCommunityRecycledKg(session?.user.id ?? "").catch(() => 0),
        getZoneLeaderboard(zoneId, boardWindow).catch(() => []),
        getZone(zoneId).catch(() => null),
        getAchievements(session?.user.id ?? "me", 0).catch(() => null),
      ]).then(([challengeList, kg, board, zone, achievements]) => {
        if (cancelled) return;
        setChallenges(challengeList);
        setTotalKg(kg);
        setEntries(board.length > 0 ? board : DEMO_BOARD);
        setZoneLabel(zone?.name ?? "Zone 12");
        if (achievements) {
          setAchievementCount(achievements.unlocked);
          setAchievementTotal(achievements.total);
        }
        setIsLoading(false);
      });
      return () => {
        cancelled = true;
      };
    }, [session?.user.id, profile?.zoneId, boardWindow]),
  );

  const isYou = (entry: LeaderboardEntry) => entry.userId === session?.user.id || entry.userId === "me";

  const podium = useMemo(() => {
    const byRank = (rank: number) => entries.find((e) => e.rank === rank) ?? null;
    return [byRank(2), byRank(1), byRank(3)] as const;
  }, [entries]);
  const rows = useMemo(() => entries.filter((e) => e.rank >= 4), [entries]);

  const { width: screenW } = useWindowDimensions();
  const cardW = Math.min(Math.round(screenW - 76), 560);

  return (
    <View className="flex-1 bg-surface-alt">
      <CenterHeader title="Community" back={false} />

      {/* Segmented control */}
      <View className="mx-[20px] mt-[12px] flex-row self-center w-full max-w-[560px] rounded-full border border-ozone bg-surface p-[4px]">
        {(
          [
            { key: "challenges", label: "Challenges" },
            { key: "leaderboard", label: "Leaderboard" },
          ] as { key: Segment; label: string }[]
        ).map((s) => {
          const selected = segment === s.key;
          return (
            <Pressable
              key={s.key}
              onPress={() => setSegment(s.key)}
              className={`h-[40px] flex-1 items-center justify-center rounded-full active:opacity-80 ${
                selected ? "bg-primary-soft" : ""
              }`}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text className={`text-[15px] ${selected ? "font-semibold text-primary" : "text-body"}`}>
                {s.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : segment === "challenges" ? (
        <ScrollView className="flex-1" contentContainerStyle={{ alignSelf: "center", width: "100%", maxWidth: 560, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
          {/* Impact card — chevron opens My Impact */}
          <PopIn style={{ marginHorizontal: 20, marginTop: 16 }} delay={0}>
            <Pressable
              onPress={() => router.push("/(app)/impact")}
              className="overflow-hidden rounded-[20px] p-[16px] active:opacity-90"
            >
              <LinearGradient
                colors={["#5BACD6", "#469FC6"]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View className="flex-row">
                <View className="flex-1">
                  <Text className="text-[11px] font-medium tracking-widest text-white/90">
                    TOTAL VERIFIED RECYCLED
                  </Text>
                  <View className="mt-[6px] flex-row items-baseline">
                    <Text className="text-[32px] font-bold text-white">{formatKg(totalKg)}</Text>
                    <Text className="ml-[6px] text-[16px] font-semibold text-white">kg</Text>
                  </View>
                  <Text className="mt-[4px] text-[13px] text-white/90">of PET plastic diverted from landfill</Text>
                </View>
                <View className="items-end justify-between">
                  <Ionicons name="chevron-forward" size={18} color={colors.surface} />
                  <Ionicons name="refresh-outline" size={30} color={colors.surface} />
                </View>
              </View>
            </Pressable>
          </PopIn>

          {/* Active challenges */}
          {challenges.length === 0 ? (
            <View className="mx-[20px] mt-[16px] rounded-[16px] bg-surface p-[24px]">
              <Text className="text-center text-[14px] text-body">No active challenges in your zone yet.</Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mt-[16px]"
              contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
            >
              {challenges.map((challenge, i) => {
                const pct = Math.min(100, Math.round((challenge.progressKg / Math.max(1, challenge.targetKg)) * 100));
                return (
                  <PopIn key={challenge.id} delay={60 + i * 60} style={{ width: cardW }}>
                    <Pressable
                      onPress={() => router.push(`/challenge/${challenge.id}`)}
                      className="overflow-hidden rounded-[20px] active:opacity-90"
                      accessibilityRole="button"
                      accessibilityLabel={`Open challenge ${challenge.name}`}
                    >
                      <ImageBackground source={challengeImage(challenge)} style={{ height: 210 }}>
                        <View className="flex-row items-start justify-between px-[12px] pt-[12px]">
                          <Chip>
                            <Ionicons name="leaf-outline" size={13} color={colors.primary} />
                            <Text className="text-[13px] text-strong">Active</Text>
                          </Chip>
                          <View className="flex-row gap-[6px]">
                            <Chip>
                              <Ionicons name="star" size={13} color={colors.bannerGoldFg} />
                              <Text className="text-[13px] text-strong">{`+${challenge.rewardPoints ?? 500}`}</Text>
                            </Chip>
                            <Chip>
                              <Ionicons name="time-outline" size={13} color={colors.textMuted} />
                              <Text className="text-[13px] text-strong">{`${daysLeft(challenge.endsAt)}d left`}</Text>
                            </Chip>
                          </View>
                        </View>

                        <LinearGradient
                          colors={["rgba(12,42,64,0)", "rgba(12,42,64,0.72)"]}
                          locations={[0, 0.45]}
                          style={{ paddingHorizontal: 14, paddingBottom: 12, paddingTop: 40 }}
                        >
                          <Text className="text-[18px] font-bold text-white">{challenge.name}</Text>
                          <Text className="mt-[2px] text-[13px] text-white/90" numberOfLines={1}>
                            {challenge.description}
                          </Text>
                          <View className="mt-[8px] flex-row items-center justify-between">
                            <Text className="text-[13px] font-semibold text-white">
                              {`${formatKg(challenge.progressKg)}/${formatKg(challenge.targetKg)} kg`}
                            </Text>
                            <Text className="text-[13px] font-semibold text-white">{`${pct}%`}</Text>
                          </View>
                          <View className="mt-[6px] h-[6px] rounded-full bg-surface/40">
                            <View
                              className="h-[6px] rounded-full bg-surface"
                              style={{ width: `${pct}%` }}
                            />
                          </View>
                        </LinearGradient>
                      </ImageBackground>
                    </Pressable>
                  </PopIn>
                );
              })}
            </ScrollView>
          )}
        </ScrollView>
      ) : (
        <ScrollView className="flex-1" contentContainerStyle={{ alignSelf: "center", width: "100%", maxWidth: 560, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
          {/* Achievements banner */}
          <PopIn style={{ marginHorizontal: 20, marginTop: 16 }} delay={0}>
            <Pressable
              onPress={() => router.push("/(app)/achievements")}
              className="flex-row items-center justify-between overflow-hidden rounded-[20px] p-[16px] active:opacity-90"
              accessibilityRole="button"
              accessibilityLabel="View achievements"
            >
              <LinearGradient
                colors={["#FEA804", "#EDFC7D"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.6 }}
                style={StyleSheet.absoluteFill}
              />
              <View className="flex-1">
                <Text className="text-[11px] font-medium tracking-widest text-white/90">
                  ACHIEVEMENTS UNLOCKED
                </Text>
                <View className="mt-[4px] flex-row items-baseline">
                  <Text className="text-[32px] font-bold text-white">{achievementCount}</Text>
                  <Text className="ml-[2px] text-[16px] font-semibold text-white/90">/{achievementTotal}</Text>
                </View>
              </View>
              <View className="items-end justify-between self-stretch">
                <Ionicons name="chevron-forward" size={18} color={colors.surface} />
                <MaterialCommunityIcons name="trophy" size={32} color={colors.surface} />
              </View>
            </Pressable>
          </PopIn>

          {/* Board card */}
          <PopIn style={{ marginHorizontal: 20, marginTop: 16 }} delay={60}>
            <View className="rounded-[16px] bg-surface p-[16px]">
              {/* Zone / week pills */}
              <View className="flex-row items-center justify-between">
                <Pressable
                  onPress={() => router.push("/(app)/select-zone")}
                  className="flex-row items-center gap-[6px] rounded-full bg-surface-alt px-[14px] py-[8px] active:opacity-80"
                  accessibilityRole="button"
                  accessibilityLabel="Change zone"
                >
                  <Text className="text-[14px] font-semibold text-strong">My Zone</Text>
                  <Ionicons name="chevron-down" size={14} color={colors.textMuted} />
                </Pressable>
                <Pressable
                  onPress={() => setBoardWindow((w) => (w === "this_week" ? "all_time" : "this_week"))}
                  className="flex-row items-center gap-[6px] rounded-full bg-surface-alt px-[14px] py-[8px] active:opacity-80"
                  accessibilityRole="button"
                  accessibilityLabel="Toggle time window"
                >
                  <Text className="text-[14px] font-semibold text-strong">
                    {boardWindow === "this_week" ? "This Week" : "All Time"}
                  </Text>
                  <Ionicons name="chevron-down" size={14} color={colors.textMuted} />
                </Pressable>
              </View>

              {/* Podium */}
              <View className="mt-[20px] flex-row items-end justify-center gap-[10px]">
                {podium.map((entry, index) => {
                  if (!entry) return null;
                  const place = (index === 0 ? 2 : index === 1 ? 1 : 3) as 1 | 2 | 3;
                  const ringSize = place === 1 ? 88 : 72;
                  const blobSize = place === 1 ? 80 : 64;
                  const pedestalH = place === 1 ? 64 : place === 2 ? 56 : 48;
                  const medal = place === 1 ? medalGold : place === 2 ? medalSilver : medalBronze;
                  const ringClass =
                    place === 1
                      ? "border-medal-gold bg-gold-soft"
                      : place === 2
                        ? "border-medal-silver bg-surface-alt"
                        : "border-medal-bronze bg-warn-soft";
                  return (
                    <View key={entry.userId} className="flex-1 items-center" style={{ maxWidth: 108 }}>
                      <View className="relative items-center justify-center" style={{ width: ringSize, height: ringSize }}>
                        <View
                          className={`items-center justify-center rounded-full border-2 ${ringClass}`}
                          style={{ width: ringSize, height: ringSize }}
                        >
                          <Blobatar name={entry.fullName} size={blobSize} animate="none" />
                        </View>
                        <Image source={medal} style={{ width: 24, height: 25, position: "absolute", bottom: -10 }} />
                      </View>
                      <View
                        className={`mt-[8px] w-full rounded-t-[12px] ${
                          place === 1 ? "bg-gold-soft" : place === 2 ? "bg-surface-alt" : "bg-warn-soft"
                        }`}
                        style={{ height: pedestalH }}
                      />
                      <Text className="mt-[8px] text-[15px] font-semibold text-strong" numberOfLines={1}>
                        {entry.fullName}
                      </Text>
                      <View className="mt-[2px] flex-row items-center gap-[4px]">
                        <SackBagIcon color={colors.primary} size={13} />
                        <Text className="text-[13px] text-muted">{`${formatKg(entry.totalKg)} kg`}</Text>
                      </View>
                    </View>
                  );
                })}
              </View>

              {/* Gold rank banner */}
              <View className="mt-[16px] flex-row items-center justify-center gap-[8px] rounded-full bg-gold-soft px-[14px] py-[10px]">
                <Image source={laurel} style={{ width: 13, height: 17 }} />
                <Text className="text-[14px] text-strong">
                  You're <Text className="font-bold text-gold">#3</Text> on the {zoneLabel} Leaderboard
                </Text>
                <Image source={laurel} style={{ width: 13, height: 17, transform: [{ scaleX: -1 }] }} />
              </View>

              {/* Rank rows */}
              <View className="mt-[12px] gap-[10px]">
                {rows.map((entry) => (
                  <View
                    key={entry.userId}
                    className={`h-[56px] flex-row items-center gap-[10px] rounded-[12px] px-[12px] ${
                      isYou(entry) ? "bg-row-highlight" : "bg-surface-alt"
                    }`}
                  >
                    <Text className="w-[30px] text-[14px] text-muted">{`#${entry.rank}`}</Text>
                    <Blobatar name={entry.fullName} size={36} animate="none" />
                    <Text className="flex-1 text-[15px] font-semibold text-strong" numberOfLines={1}>
                      {entry.fullName}
                    </Text>
                    <Text className="text-[15px] font-semibold text-strong">{`${formatKg(entry.totalKg)} kg`}</Text>
                  </View>
                ))}
              </View>
            </View>
          </PopIn>
        </ScrollView>
      )}
    </View>
  );
}
