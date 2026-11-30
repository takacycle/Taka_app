/**
 * Home (Figma: "home page for existing user" — design-exports/home.png).
 *
 * Section order + components are exact from the render:
 *   header (avatar, greeting, zone, chat/bell) → Total Taka Points card
 *   (tier pill, neon stat row, Request Pickup pill) → Upcoming Pickup card
 *   (status chip, soft-mint address bar) → Active challenge (photo card
 *   with neon progress) → Zone Leaderboard (gold banner, medal rows,
 *   "You" highlight).
 *
 * All values pixel-sampled from the 2x render (design-exports/scan-home.js);
 * colors live in lib/theme.ts only. Fonts pending API — system weight match.
 */
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator, Image, ImageBackground, Pressable, ScrollView, StyleSheet,  View,
} from "react-native";
import { Text } from "./../../../components/ui/app-text";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../../lib/auth-context";
import type { PickupStatus } from "@takacycle/types";
import { getPointsSummary, type PointsSummary } from "../../../lib/points";
import { listMyPickups, findUpcomingPickup, type MyPickup } from "../../../lib/my-pickups";
import { getBadgeProgress, currentTier, type BadgeProgress } from "../../../lib/badges";
import { getActiveChallenge, type ActiveChallenge } from "../../../lib/challenges";
import { getZoneLeaderboard, type LeaderboardEntry } from "../../../lib/leaderboard";
import { getZone } from "../../../lib/zones";
import { colors, spacing, radii, layout } from "../../../lib/theme";
import { Ionicons } from "@expo/vector-icons";
import { getAvatarSeed } from "../../../lib/avatar-settings";
import { getUnreadCount, subscribeNotifs } from "../../../lib/notifications";
import { Blobatar } from "../../../components/ui/blobatar";
import BellIcon from "../../../assets/icons/home/bell.svg";
import ChatIcon from "../../../assets/icons/home/chat.svg";
import {
  ChevronRightIcon, ClockIcon,
  CrownIcon, FlameIcon, MapPinIcon, PlusIcon, SackBagIcon,
} from "../../../components/ui/simple-icons";

const avatarUser = require("../../../assets/home/avatar-user.png");
const avatarKwesi = require("../../../assets/home/avatar-kwesi.png");
const avatarAma = require("../../../assets/home/avatar-ama.png");
const avatarDavid = require("../../../assets/home/avatar-david.png");
const avatarYou = require("../../../assets/home/avatar-you.png");
const avatarAbena = require("../../../assets/home/avatar-abena.png");
const medalGold = require("../../../assets/home/medal-gold.png");
const medalSilver = require("../../../assets/home/medal-silver.png");
const medalBronze = require("../../../assets/home/medal-bronze.png");
const laurel = require("../../../assets/home/laurel.png");
const challengePhoto = require("../../../assets/challenges/plastic-free-april.jpg");

const MEDAL_BY_RANK = [medalGold, medalSilver, medalBronze];
const PLACE_AVATARS = [avatarAma, avatarDavid, avatarAbena];

type ChipKind = "warn" | "info" | "success";
const CHIP_STYLE: Record<ChipKind, { bg: string; fg: string }> = {
  warn: { bg: colors.chipWarnBg, fg: colors.chipWarnFg },
  info: { bg: colors.chipInfoBg, fg: colors.chipInfoFg },
  success: { bg: colors.chipSuccessBg, fg: colors.chipSuccessFg },
};
const CHIP_LABEL: Partial<Record<PickupStatus, string>> = {
  requested: "Schedule",
  assigned: "Agent assigned",
  en_route: "In Transit",
  completed: "Completed",
};

function chipFor(status: PickupStatus): ChipKind {
  if (status === "requested") return "info";
  if (status === "completed") return "success";
  return "warn";
}

function formatKg(n: number): string {
  return n % 1 === 0 ? String(n) : n.toFixed(1);
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function daysLeft(iso: string): string {
  const ms = new Date(iso).getTime() - Date.now();
  return `${Math.max(0, Math.ceil(ms / 86_400_000))}d left`;
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { profile, session } = useAuth();
  const [summary, setSummary] = useState<PointsSummary | null>(null);
  const [upcoming, setUpcoming] = useState<MyPickup | null>(null);
  const [challenge, setChallenge] = useState<ActiveChallenge | null>(null);
  const [board, setBoard] = useState<LeaderboardEntry[]>([]);
  const [badges, setBadges] = useState<BadgeProgress[]>([]);
  const [zoneLabel, setZoneLabel] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  /* Blobatar seed chosen during sign-up — null falls back to the PNG */
  const [avatarSeed, setAvatarSeed] = useState<string | null>(null);

  useEffect(() => {
    void getAvatarSeed().then(setAvatarSeed);
  }, []);

  /* home bell dot — unread notifications (same store the page uses) */
  const [bellDot, setBellDot] = useState(false);
  useFocusEffect(
    useCallback(() => {
      void getUnreadCount().then((c) => setBellDot(c > 0));
      return subscribeNotifs(() => void getUnreadCount().then((c) => setBellDot(c > 0)));
    }, []),
  );

  const load = useCallback(() => {
    let active = true;
    setIsLoading(true);
    (async () => {
      try {
        if (!session) {
          if (active) setIsLoading(false);
          return;
        }
        const pointsSummary = await getPointsSummary(session.user.id);
        const [pickups, zone,
          badgeProgress,
          activeChallenge,
          entries,
        ] = await Promise.all([
          listMyPickups(session.user.id),
          getZone(profile?.zoneId ?? "demo-zone"),
          getBadgeProgress(session.user.id, pointsSummary.kgRecycled),
          getActiveChallenge(profile?.zoneId ?? "demo-zone"),
          getZoneLeaderboard(profile?.zoneId ?? "demo-zone", "all_time"),
        ]);
        if (!active) return;
        setSummary(pointsSummary);
        setUpcoming(findUpcomingPickup(pickups));
        setBadges(badgeProgress);
        setChallenge(activeChallenge);
        setBoard(entries);
        setZoneLabel(zone ? `${zone.city}, ${zone.name}` : "");
      } catch (err) {
        console.warn("[home] load failed", err);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, [session, profile?.zoneId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const myRank = board.find((e) => e.userId === session?.user.id)?.rank;
  const tier = currentTier(badges);
  const challengePercent = challenge
    ? Math.min(100, Math.round((challenge.progressKg / Math.max(1, challenge.targetKg)) * 100))
    : 0;

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: layout.screenPaddingH,
          paddingBottom: spacing(24),
          paddingTop: insets.top + spacing(2),
          alignSelf: "center",
          width: "100%",
          maxWidth: 560,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* header */}
        <View style={styles.header}>
          {/* Left: avatar + name + zone */}
          <View style={styles.headerLeft}>
            {avatarSeed ? (
              <Blobatar name={avatarSeed} animate="hover" size={44} />
            ) : (
              <Image source={avatarUser} style={styles.headerAvatar} />
            )}
            <View style={styles.headerName}>
              <Text style={styles.headerGreeting} numberOfLines={1} ellipsizeMode="tail">
                Hello {(profile?.fullName ?? "there").split(" ")[0]},
              </Text>
              <Text style={styles.headerSub} numberOfLines={1} ellipsizeMode="tail">
                {zoneLabel || (profile?.zoneId ? "Your zone" : "Set up your zone")}
              </Text>
            </View>
          </View>
          {/* Right: message + notification icons */}
          <View style={styles.headerRight}>
            <Pressable style={styles.headerIcon} onPress={() => router.push("/(app)/support")} accessibilityLabel="Messages">
              <ChatIcon width={22} height={22} style={{ color: colors.textStrong } as never} />
            </Pressable>
            <Pressable style={styles.headerIcon} onPress={() => router.push("/(app)/notifications")} accessibilityLabel="Notifications">
              <BellIcon width={22} height={22} style={{ color: colors.textStrong } as never} />
              {bellDot && <View style={styles.bellDot} />}
            </Pressable>
          </View>
        </View>

        {isLoading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
        ) : (
          <>
            {/* ---- Total Taka Points card (two-layer depth, no absolute/zIndex) ---- */}
            <View style={styles.pointsWrapper}>
              {/* PEEKING BACK LAYER — rendered FIRST */}
              <View style={styles.pointsBackLip} />
              {/* MAIN FRONT CARD — rendered SECOND, paints on top naturally */}
              <ImageBackground
                source={require("../../../assets/home/card-watermark.png")}
                style={styles.pointsCard}
                resizeMode="repeat"
                imageStyle={{ opacity: 0.06 }}
              >
                <View style={styles.pointsTopRow}>
                  <Text style={styles.pointsLabel}>TOTAL TAKA POINTS</Text>
                  {tier && (
                    <View style={styles.tierPill}>
                      <View style={styles.tierPillIcon}>
                        <CrownIcon color={colors.textMuted} size={10} />
                      </View>
                      <Text style={styles.tierPillText}>{tier.toUpperCase()}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.pointsBalance}>
                  {summary ? summary.balance.toLocaleString("en-US") : "0"}
                </Text>
                <Text style={styles.pointsLifetime}>
                  Lifetime earned: {summary ? summary.totalEarned.toLocaleString("en-US") : "0"}
                </Text>

                <View style={styles.statRow}>
                  <Stat value={summary ? formatKg(summary.kgRecycled) : "0.0"} label="KG RECYCLED" />
                  <View style={styles.statDivider} />
                  <Stat value={String(summary?.verifiedPickupCount ?? 0)} label="PICKUPS" />
                  <View style={styles.statDivider} />
                  <Stat value={summary ? `${summary.streakWeeks} wk` : "0 wk"} label="STREAK" />
                </View>

                <Pressable
                  style={styles.requestPill}
                  onPress={() => router.push("/(app)/request-pickup")}
                >
                  <PlusIcon color={colors.textStrong} size={15} />
                  <Text style={styles.requestPillText}> Request Pickup</Text>
                </Pressable>
              </ImageBackground>
            </View>

            {/* ---- Upcoming Pickup ---- */}
            <View style={styles.sectionHead}>
              <Text style={styles.sectionHeading}>Upcoming Pickup</Text>
              <Pressable style={styles.viewAllBtn} onPress={() => router.push("/(app)/(tabs)/pickups")}>
                <Text style={styles.viewAllText}>View all</Text>
                <ChevronRightIcon color={colors.primary} size={13} />
              </Pressable>
            </View>
            <View style={styles.pickupCard}>
              <View style={styles.pickupTop}>
                <Image source={avatarKwesi} style={styles.pickupAvatar} />
                <View style={styles.pickupMiddle}>
                  <Text style={styles.pickupName} numberOfLines={1}>
                    {/* MyPickup.agentName is set in demo mode; real mode falls
                        back to "Rider" until the agent join lands. */}
                    {upcoming?.agentName ?? "Rider"}
                  </Text>
                  <View style={styles.pickupMeta}>
                    <ClockIcon color={colors.primary} size={13} />
                    <Text numberOfLines={1} style={styles.pickupMetaText}>
                      {upcoming?.scheduledAt ? formatTime(upcoming.scheduledAt) : "Awaiting schedule"}
                    </Text>
                    <View style={{ width: spacing(2) }} />
                    <SackBagIcon color={colors.primary} size={13} />
                    <Text numberOfLines={1} style={styles.pickupMetaText}>
                      {`${upcoming ? upcoming.sackCount : 3} sacks`}
                    </Text>
                  </View>
                </View>
                {upcoming && (
                  <View style={[styles.chip, { backgroundColor: CHIP_STYLE[chipFor(upcoming.status)].bg }]}>
                    <View style={[styles.chipDot, { backgroundColor: CHIP_STYLE[chipFor(upcoming.status)].fg }]} />
                    <Text numberOfLines={1} style={[styles.chipText, { color: CHIP_STYLE[chipFor(upcoming.status)].fg }]}>
                      {CHIP_LABEL[upcoming.status]}
                    </Text>
                  </View>
                )}
              </View>
              {upcoming && (
                <Pressable
                  style={styles.pickupAddressBar}
                  onPress={() => router.push(`/pickup/${upcoming.id}/track`)}
                >
                  <MapPinIcon color={colors.primary} size={15} />
                  <Text style={styles.pickupAddressText} numberOfLines={1}>{upcoming.addressText}</Text>
                  <ChevronRightIcon color={colors.primary} size={13} />
                </Pressable>
              )}
              {!upcoming && (
                <Pressable
                  style={styles.pickupAddressBar}
                  onPress={() => router.push("/(app)/request-pickup")}
                >
                  <MapPinIcon color={colors.primary} size={15} />
                  <Text style={styles.pickupAddressText} numberOfLines={1}>No pickup in progress — request one now</Text>
                  <ChevronRightIcon color={colors.primary} size={13} />
                </Pressable>
              )}
            </View>

            {/* ---- Active challenge ---- */}
            <View style={styles.sectionHead}>
              <Text style={styles.sectionHeading}>Active Challenge</Text>
              <Pressable style={styles.viewAllBtn} onPress={() => router.push("/(app)/(tabs)/leaderboard")}>
                <Text style={styles.viewAllText}>View all</Text>
                <ChevronRightIcon color={colors.primary} size={13} />
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {challenge ? (
                <View style={styles.challengeCard}>
                  <ImageBackground source={challengePhoto} style={styles.challengePhoto}>
                    <View style={styles.challengeShade} />
                  </ImageBackground>
                  <View style={styles.challengeChips}>
                    <View style={styles.chipOnPhoto}>
                      <FlameIcon color={colors.primary} size={12} />
                      <Text style={styles.chipOnPhotoText}>Active</Text>
                    </View>
                    <View style={styles.chipOnPhoto}>
                      <Ionicons name="star" size={12} color={colors.bannerGoldFg} />
                      <Text style={styles.chipOnPhotoText}>+500</Text>
                    </View>
                    <View style={styles.chipOnPhoto}>
                      <ClockIcon color={colors.textBody} size={12} />
                      <Text style={styles.chipOnPhotoText}>{daysLeft(challenge.endsAt)}</Text>
                    </View>
                  </View>
                  <View style={styles.challengeBody}>
                    <Text style={styles.challengeName} numberOfLines={1}>{challenge.name}</Text>
                    <Text style={styles.challengeMeta} numberOfLines={1}>
                      {`We are collecting ${formatKg(challenge.targetKg)}kg across all zones this month…`}
                    </Text>
                    <View style={styles.challengeMetaRow}>
                      <Text style={styles.challengeKg}>{`${formatKg(challenge.progressKg)}/${formatKg(challenge.targetKg)} kg`}</Text>
                      <Text style={styles.challengeKg}>{`${challengePercent}%`}</Text>
                    </View>
                    <View style={styles.challengeTrack}>
                      <View style={[styles.challengeFill, { width: `${challengePercent}%` }]} />
                    </View>
                  </View>
                </View>
              ) : (
                <Pressable style={styles.challengeCardEmpty} onPress={() => router.push("/(app)/(tabs)/leaderboard")}>
                  <Text style={styles.challengeEmptyText}>No challenge yet — check back soon!</Text>
                </Pressable>
              )}
            </ScrollView>

            {/* ---- Zone Leaderboard ---- */}
            <View style={styles.sectionHead}>
              <Text style={styles.sectionHeading}>Zone Leaderboard</Text>
              <Pressable style={styles.viewAllBtn} onPress={() => router.push("/(app)/(tabs)/leaderboard")}>
                <Text style={styles.viewAllText}>Full Board</Text>
                <ChevronRightIcon color={colors.primary} size={13} />
              </Pressable>
            </View>
            <View style={styles.boardCard}>
              {typeof myRank === "number" && (
                <View style={styles.boardBanner}>
                  <Image source={laurel} style={styles.boardLaurel} />
                  <Text style={styles.boardBannerText} numberOfLines={1}>
                    You're <Text style={styles.boardRank}>{`#${myRank}`}</Text> on the zone leaderboard
                  </Text>
                  <Image source={laurel} style={[styles.boardLaurel, styles.boardLaurelFlip]} />
                </View>
              )}
              {board.slice(0, 4).map((entry, i) => {
                const isMe = entry.userId === session?.user.id;
                const medal = entry.rank <= 3 ? MEDAL_BY_RANK[entry.rank - 1] : null;
                return (
                  <View key={entry.userId} style={[styles.boardRow, isMe && styles.boardRowMe]}>
                    {medal ? (
                      <Image source={medal} style={styles.boardMedal} />
                    ) : (
                      <Text style={styles.boardPlainRank}>{`#${entry.rank}`}</Text>
                    )}
                    <Image
                      source={isMe ? avatarYou : PLACE_AVATARS[(entry.rank - 1) % PLACE_AVATARS.length]}
                      style={styles.boardAvatar}
                    />
                    <Text style={styles.boardName} numberOfLines={1}>
                      {isMe ? "You" : entry.fullName}
                    </Text>
                    <Text style={styles.boardKg}>{`${formatKg(entry.totalKg)} kg`}</Text>
                  </View>
                );
              })}
              {board.length === 0 && (
                <Text style={styles.boardEmpty}>Be the first to log verified pickups in your zone.</Text>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
  },
  content: { paddingHorizontal: layout.screenPaddingH },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: spacing(3),
    paddingBottom: spacing(3.5),
  },
  headerLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(3),
    marginRight: spacing(2),
  },
  headerName: {
    flex: 1,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(3),
  },
  headerAvatar: { width: 44, height: 44 },
  headerText: { marginLeft: 0 },
  headerGreeting: { fontSize: 20, fontWeight: "700", color: colors.textStrong },
  headerSub: { fontSize: 13, fontWeight: "500", color: colors.textMuted, marginTop: 2 },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: spacing(1.5),
  },
  bellDot: {
    position: "absolute" as const,
    top: 3,
    right: 3,
    width: 7,
    height: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },

  /* points card — two-layer depth, no absolute/zIndex */
  pointsWrapper: {
    alignItems: "center" as const,
    width: "100%",
  },
  pointsBackLip: {
    /* PEEKING BACK LAYER — rendered FIRST */
    width: "90%",
    height: 20,
    marginBottom: -11,
    backgroundColor: "rgba(48, 168, 86, 0.35)",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  pointsCard: {
    /* MAIN FRONT CARD — rendered SECOND, paints on top naturally */
    width: "100%",
    backgroundColor: colors.primary,
    borderRadius: 24,
    padding: 20,
    overflow: "hidden",
  },
  pointsTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  pointsLabel: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: "600" as const,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  tierPill: {
    backgroundColor: colors.surface,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  tierPillIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  tierPillText: { color: colors.textBody, fontSize: 13, fontWeight: "600" as const },
  pointsBalance: {
    color: colors.surface,
    fontSize: 44,
    fontWeight: "700" as const,
    lineHeight: 50,
    marginVertical: 2,
  },
  pointsLifetime: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
    fontWeight: "400" as const,
  },
  statRow: {
    marginTop: spacing(3.5),
    backgroundColor: "rgba(0, 0, 0, 0.12)",
    borderRadius: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  statItem: { flex: 1, alignItems: "center" },
  statValue: { color: colors.surface, fontSize: 20, fontWeight: "700" as const },
  statLabel: { color: colors.surface, fontSize: 10, fontWeight: "600" as const, opacity: 0.85, textTransform: "uppercase" },
  statDivider: { width: 1.5, height: 24, backgroundColor: colors.accentLime },
  requestPill: {
    marginTop: spacing(3.5),
    backgroundColor: colors.surface,
    height: 52,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  requestPillText: { color: colors.textStrong, fontSize: 16, fontWeight: "600" as const },

  /* section heading row */
  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing(5),
    marginBottom: spacing(2.5),
  },
  sectionHeading: { fontSize: 16, fontWeight: "700", color: colors.textStrong },
  viewAllBtn: { flexDirection: "row", alignItems: "center", gap: 1 },
  viewAllText: { color: colors.primary, fontSize: 13, fontWeight: "700" },

  /* upcoming pickup */
  pickupCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing(3),
  },
  pickupTop: { flexDirection: "row", alignItems: "center" },
  pickupAvatar: { width: 49, height: 49 },
  pickupMiddle: { flex: 1, marginLeft: spacing(2.5) },
  pickupName: { fontSize: 16, fontWeight: "700", color: colors.textStrong },
  pickupMeta: { flexDirection: "row", alignItems: "center", marginTop: spacing(1), flexShrink: 1 },
  pickupMetaText: { fontSize: 12.5, fontWeight: "500", color: colors.textBody, marginLeft: 3 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radii.pill,
    paddingVertical: 4,
    paddingHorizontal: 8,
    gap: 4,
    flexShrink: 1,
  },
  chipDot: { width: 6, height: 6, borderRadius: 3 },
  chipText: { fontSize: 11, fontWeight: "700" },
  pickupAddressBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(1.5),
    backgroundColor: colors.primarySoft,
    borderRadius: radii.input,
    paddingVertical: spacing(2.5),
    paddingHorizontal: spacing(3),
    marginTop: spacing(3),
  },
  pickupAddressText: { flex: 1, color: colors.textBody, fontSize: 12.5, fontWeight: "600" },

  /* challenge card */
  challengeCard: {
    width: 280,
    height: 244,
    borderRadius: radii.card,
    overflow: "hidden",
    justifyContent: "flex-end",
    marginRight: spacing(3),
  },
  challengeCardEmpty: {
    width: 280,
    height: 120,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  challengeEmptyText: { color: colors.textMuted, fontSize: 13, textAlign: "center", padding: spacing(3) },
  challengePhoto: {
    position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: "flex-end",
  },
  challengeShade: {
    position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(12, 42, 64, 0.35)",
  },
  challengeChips: {
    flexDirection: "row",
    gap: spacing(1.5),
    position: "absolute",
    top: spacing(2.5),
    left: spacing(2.5),
  },
  chipOnPhoto: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    paddingVertical: 4,
    paddingHorizontal: 9,
    gap: 4,
  },
  chipOnPhotoText: { fontSize: 11, fontWeight: "700", color: colors.textStrong },
  challengeBody: { position: "relative", padding: spacing(3.5) },
  challengeName: { color: colors.surface, fontSize: 17, fontWeight: "800" },
  challengeMeta: {
    color: colors.surface,
    fontSize: 12.5,
    fontWeight: "500",
    marginTop: spacing(1),
    marginBottom: spacing(1),
  },
  challengeMetaRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
    marginBottom: spacing(1.5),
  },
  challengeKg: {
    color: colors.surface,
    fontSize: 12.5,
    fontWeight: "700" as const,
  },
  challengeTrack: {
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: "rgba(255,255,255,0.35)",
  },
  challengeFill: { height: "100%", borderRadius: radii.pill, backgroundColor: colors.progressNeon },

  /* leaderboard */
  boardCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing(2.5),
  },
  boardBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing(2),
    backgroundColor: colors.bannerGoldBg,
    borderRadius: radii.pill,
    paddingVertical: spacing(2),
    paddingHorizontal: spacing(3),
    marginBottom: spacing(2.5),
  },
  boardLaurel: { width: 13, height: 17 },
  boardLaurelFlip: { transform: [{ scaleX: -1 }] },
  boardBannerText: { color: colors.textBody, fontSize: 12.5, fontWeight: "600" },
  boardRank: { color: colors.bannerGoldFg, fontWeight: "800" },
  boardRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.input,
    paddingVertical: spacing(2),
    paddingHorizontal: spacing(3),
    marginBottom: spacing(1.5),
  },
  boardRowMe: { backgroundColor: colors.rowHighlight },
  boardMedal: { width: 22, height: 23 },
  boardPlainRank: { width: 22, color: colors.textMuted, fontSize: 13, fontWeight: "700", textAlign: "center" },
  boardAvatar: { width: 31, height: 34, marginLeft: spacing(1.5) },
  boardName: { flex: 1, color: colors.textStrong, fontSize: 14, fontWeight: "600", marginLeft: spacing(2) },
  boardKg: { color: colors.textStrong, fontSize: 14, fontWeight: "700" },
  boardEmpty: { color: colors.textMuted, fontSize: 13, textAlign: "center", padding: spacing(3) },
});
