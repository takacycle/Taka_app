/**
 * Challenge Detail — v1.1: big photo card with overlaid chips, description,
 * participant avatar cluster, contribution split (community vs mine) with a
 * green progress bar, top contributors list and the Join/Share pair pinned
 * to the bottom. Detail data comes from lib/challenges.ts (demo offline).
 */
import { colors } from "../../../lib/theme";
import { useEffect, useState } from "react";
import {
  Alert,
  ImageBackground,
  Pressable,
  ScrollView,
  Share,
  
  View,
  type ImageSourcePropType,
} from "react-native";
import { Text } from "./../../../components/ui/app-text";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { CenterHeader } from "../../../components/ui/center-header";
import { Blobatar } from "../../../components/ui/blobatar";
import { PopIn } from "../../../components/ui/pop-in";
import { useAuth } from "../../../lib/auth-context";
import { getChallengeDetail, joinChallenge, type ChallengeDetail } from "../../../lib/challenges";

const PLASTIC_FREE_APRIL_IMAGE = require("../../../assets/challenges/plastic-free-april.jpg");
const DEFAULT_CHALLENGE_IMAGE = require("../../../assets/challenges/school-drive.jpg");

const PARTICIPANT_NAMES = ["Ama K.", "Kwesi O.", "Abena W.", "David O.", "Esi M."];

function challengeImage(imageKey?: string): ImageSourcePropType {
  return imageKey === "plastic-free-april" ? PLASTIC_FREE_APRIL_IMAGE : DEFAULT_CHALLENGE_IMAGE;
}

function formatKg(n: number): string {
  return n.toLocaleString("en-US", { maximumFractionDigits: 1 });
}

export default function ChallengeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const insets = useSafeAreaInsets();

  const [detail, setDetail] = useState<ChallengeDetail | null>(null);
  const [joined, setJoined] = useState(false);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getChallengeDetail(id, session?.user.id ?? "")
      .then((d) => {
        if (!cancelled) setDetail(d);
      })
      .catch(() => {
        if (!cancelled) setDetail(null);
      });
    return () => {
      cancelled = true;
    };
  }, [id, session?.user.id]);

  if (!detail) {
    return (
      <View className="flex-1 bg-surface">
        <CenterHeader title="Challenge Detail" />
        <View className="flex-1 items-center justify-center px-[20px]">
          <Text className="text-[15px] text-body">Challenge not found.</Text>
        </View>
      </View>
    );
  }

  const challenge = detail.challenge;
  const pct = Math.min(100, Math.round((challenge.progressKg / Math.max(1, challenge.targetKg)) * 100));
  const myPct = Math.min(100, Math.round((detail.myKg / Math.max(1, challenge.targetKg)) * 100));
  const days = Math.max(1, Math.ceil((new Date(challenge.endsAt).getTime() - Date.now()) / 86_400_000));
  const extraParticipants = Math.max(0, detail.participantsCount - PARTICIPANT_NAMES.length);

  const handleJoin = async () => {
    if (joined || joining) return;
    setJoining(true);
    try {
      const result = await joinChallenge(id, session?.user.id ?? "");
      if (result.ok) setJoined(true);
    } catch {
      // Join failed — leave the button enabled so it can be retried.
    } finally {
      setJoining(false);
    }
  };

  const handleShare = () => {
    Share.share({
      message: `I'm taking part in ${challenge.name} on Takacycle — ${formatKg(
        challenge.progressKg,
      )}kg of ${formatKg(challenge.targetKg)}kg collected so far. Join me! ♻️`,
    }).catch(() => {});
  };

  const chip = (children: React.ReactNode) => (
    <View className="flex-row items-center gap-[6px] rounded-full bg-surface/95 px-[12px] py-[6px]">{children}</View>
  );

  return (
    <View className="flex-1 bg-surface">
      <CenterHeader title="Challenge Detail" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 140, alignSelf: "center", width: "100%", maxWidth: 560 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Photo card */}
        <PopIn delay={0}>
          <View className="overflow-hidden rounded-[20px]">
            <ImageBackground source={challengeImage(challenge.imageKey)} style={{ height: 280 }}>
              <View className="absolute bottom-[12px] left-[12px] right-[12px] flex-row items-center justify-between">
                {chip(
                  <>
                    <Ionicons name="leaf-outline" size={13} color={colors.primary} />
                    <Text className="text-[13px] text-strong">Active</Text>
                  </>,
                )}
                <View className="flex-row gap-[6px]">
                  {chip(
                    <>
                      <Ionicons name="star" size={13} color={colors.bannerGoldFg} />
                      <Text className="text-[13px] text-strong">{`+${challenge.rewardPoints ?? 500}`}</Text>
                    </>
                  )}
                  {chip(
                    <>
                      <Ionicons name="time-outline" size={13} color={colors.textMuted} />
                      <Text className="text-[13px] text-strong">{`${days}d left`}</Text>
                    </>,
                  )}
                </View>
              </View>
            </ImageBackground>
          </View>
        </PopIn>

        {/* Title + description */}
        <PopIn delay={60}>
          <Text className="mt-[16px] text-[20px] font-bold text-strong">{challenge.name}</Text>
          <Text className="mt-[8px] text-[15px] leading-[22px] text-body">{challenge.description}</Text>
        </PopIn>

        {/* Participants */}
        <PopIn delay={120}>
          <Text className="mt-[16px] text-[12px] font-medium tracking-widest text-muted">PARTICIPANTS</Text>
          <View className="mt-[8px] flex-row items-center">
            {PARTICIPANT_NAMES.map((name, i) => (
              <View
                key={name}
                className="h-[32px] w-[32px] items-center justify-center rounded-full border-2 border-surface bg-surface"
                style={{ marginLeft: i === 0 ? 0 : -8 }}
              >
                <Blobatar name={name} size={26} animate="none" />
              </View>
            ))}
            <View
              className="h-[32px] items-center justify-center rounded-full bg-surface-alt px-[10px]"
              style={{ marginLeft: -8 }}
            >
              <Text className="text-[12px] font-semibold text-muted">{`${extraParticipants}+`}</Text>
            </View>
          </View>
        </PopIn>

        {/* Contribution */}
        <PopIn delay={180}>
          <View className="mt-[16px] flex-row items-start justify-between">
            <View>
              <Text className="text-[12px] font-medium tracking-widest text-muted">CONTRIBUTION</Text>
              <Text className="mt-[4px] text-[15px] font-semibold text-strong">
                {`${formatKg(challenge.progressKg)}/${formatKg(challenge.targetKg)} kg `}
                <Text className="text-primary">{`(${pct}%)`}</Text>
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-[12px] font-medium tracking-widest text-muted">MY CONTRIBUTION</Text>
              <Text className="mt-[4px] text-[15px] font-semibold text-strong">
                {`${formatKg(detail.myKg)} kg `}
                <Text className="text-primary">{`(${myPct}%)`}</Text>
              </Text>
            </View>
          </View>
          <View className="mt-[8px] h-[8px] rounded-full bg-primary-soft">
            <View className="h-[8px] rounded-full bg-primary" style={{ width: `${pct}%` }} />
          </View>
        </PopIn>

        {/* Top contributors */}
        <PopIn delay={240}>
          <View className="mt-[16px] flex-row items-center justify-between">
            <Text className="text-[12px] font-medium tracking-widest text-muted">TOP CONTRIBUTORS</Text>
            <Pressable
              onPress={() => Alert.alert("Leaderboard", "The full contributor list is coming soon.")}
              hitSlop={8}
              className="active:opacity-70"
            >
              <Text className="text-[13px] font-semibold text-primary underline">See full list</Text>
            </Pressable>
          </View>
          <View className="mt-[8px] gap-[10px]">
            {detail.topContributors.map((contributor) => (
              <View
                key={`${contributor.rank}-${contributor.name}`}
                className={`h-[56px] flex-row items-center gap-[10px] rounded-[12px] px-[12px] ${
                  contributor.isYou ? "bg-row-highlight" : "bg-surface-alt"
                }`}
              >
                <Text className="w-[30px] text-[14px] text-muted">{`#${contributor.rank}`}</Text>
                <Blobatar name={contributor.name} size={36} animate="none" />
                <Text className="flex-1 text-[15px] font-semibold text-strong" numberOfLines={1}>
                  {contributor.name}
                </Text>
                <Text className="text-[15px] font-semibold text-strong">{`${formatKg(contributor.kg)} kg`}</Text>
              </View>
            ))}
          </View>
        </PopIn>
      </ScrollView>

      {/* Bottom actions */}
      <View
        className="absolute bottom-0 left-0 right-0 bg-surface pt-[12px]"
        style={{ paddingBottom: insets.bottom + 16 }}
      >
        <View className="self-center w-full max-w-[560px] flex-row items-center gap-[12px] px-[20px]">
          <Pressable
            onPress={() => void handleJoin()}
            disabled={joined}
            className={`h-[48px] flex-1 items-center justify-center rounded-full active:opacity-80 ${
              joined ? "bg-muted" : "bg-primary"
            }`}
            accessibilityRole="button"
            accessibilityLabel="Join challenge"
          >
            <Text className="text-[15px] font-semibold text-surface">{joined ? "Joined ✓" : "Join Challenge"}</Text>
          </Pressable>
          <Pressable
            onPress={handleShare}
            className="h-[48px] flex-row items-center justify-center gap-[10px] rounded-full bg-surface-alt px-[22px] active:opacity-80"
            accessibilityRole="button"
            accessibilityLabel="Share challenge"
          >
            <Ionicons name="share-outline" size={18} color={colors.textStrong} />
            <Text className="text-[15px] font-semibold text-strong">Share</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
