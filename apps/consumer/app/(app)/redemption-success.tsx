/**
 * Redemption confirmation (design-exports/v11/confirmation.png).
 *
 * Concentric primary-soft rings around a green check → "Reward Redeemed!"
 * → body naming the reward → REDEMPTION CODE with a Copy Code pill →
 * dashed-border box with the big green TKC code → red-soft expiry banner
 * → "View all my rewards" CTA + "Back to home" link.
 *
 * expo-clipboard isn't installed — Copy Code is a pressable that flips to
 * "Copied!" (state only, no new deps). Code/expiry arrive as params from
 * reward-detail; a deep link without them gets a fresh demo code.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView,  View } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../lib/theme";
import { daysUntil, formatExpiryDate, generateRedemptionCode } from "../../lib/demo-format";

/** Fresh fallback expiry (30 days out) when no param landed. */
function fallbackExpiry(): string {
  return new Date(Date.now() + 30 * 86_400_000).toISOString();
}

export default function RedemptionSuccessScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ rewardName?: string; code?: string; expiresAt?: string }>();

  const rewardName = params.rewardName ?? "your reward";
  const [code] = useState(() => (params.code ? params.code : generateRedemptionCode()));
  const expiresAt = useMemo(() => (params.expiresAt ? params.expiresAt : fallbackExpiry()), [params.expiresAt]);
  const days = daysUntil(expiresAt);

  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  function handleCopy() {
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1500);
  }

  return (
    <View className="flex-1 bg-surface" style={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 20 }}>
      {/* grow keeps the mt-auto CTA pinned on tall screens; scrolls when a
       * short phone can't fit the rings + code + banner; 560 column on tablets */}
      <ScrollView
        className="flex-1"
        contentContainerClassName="grow items-center self-center w-full max-w-[560px] px-[20px]"
        alwaysBounceVertical={false}
        showsVerticalScrollIndicator={false}
      >
        {/* concentric rings + check */}
        <View
          className="h-[210px] w-[210px] items-center justify-center rounded-full"
          style={{ backgroundColor: "rgba(240, 255, 245, 0.55)" }} // primarySoft at ~55%
        >
          <View className="h-[150px] w-[150px] items-center justify-center rounded-full bg-primary-soft">
            <View className="h-[110px] w-[110px] items-center justify-center rounded-full bg-primary">
              <Ionicons name="checkmark" size={48} color={colors.surface} />
            </View>
          </View>
        </View>

        <Text className="mt-[28px] text-[24px] font-bold text-strong">Reward Redeemed!</Text>
        <Text className="mt-[10px] max-w-[320px] text-center text-[15px] leading-[21px] text-muted">
          You&apos;re redeemed a <Text className="font-semibold text-strong">{rewardName}</Text> from
          Takacycle. This can&apos;t be undone.
        </Text>

        {/* redemption code */}
        <View className="mt-[26px] w-full flex-row items-center justify-between">
          <Text className="text-[12px] font-medium uppercase tracking-wide text-muted">Redemption code</Text>
          <Pressable
            onPress={handleCopy}
            hitSlop={8}
            className="flex-row items-center gap-[6px] rounded-full bg-surface-alt px-[12px] py-[7px] active:opacity-80"
          >
            <Ionicons name={copied ? "checkmark" : "copy-outline"} size={14} color={colors.primary} />
            <Text className="text-[13px] font-medium text-body">{copied ? "Copied!" : "Copy Code"}</Text>
          </Pressable>
        </View>

        <View
          className="mt-[10px] w-full items-center rounded-[16px] bg-primary-soft py-[22px]"
          style={{ borderWidth: 1.6, borderStyle: "dashed", borderColor: colors.primary }}
        >
          <Text className="text-[28px] font-bold tracking-[2px] text-primary">{code}</Text>
        </View>

        {/* expiry banner — wraps instead of spilling off narrow phones */}
        <View className="mt-[16px] max-w-full flex-row flex-wrap items-center justify-center gap-[6px] rounded-full bg-danger-soft px-[16px] py-[9px]">
          <Ionicons name="time-outline" size={14} color={colors.statusDanger} />
          <Text className="text-[13px] text-muted">Code Expires on</Text>
          <Text numberOfLines={1} className="shrink text-[13px] font-semibold text-danger">
            {`${formatExpiryDate(expiresAt)} (In ${days} day${days === 1 ? "" : "s"})`}
          </Text>
        </View>

        {/* CTAs */}
        <View className="mt-auto w-full" style={{ paddingTop: 32 }}>
          <Pressable
            onPress={() => router.replace("/(app)/rewards-catalog")}
            className="h-[54px] flex-row items-center justify-center gap-[8px] rounded-full bg-primary active:opacity-80"
          >
            <Text className="text-[15px] font-semibold text-surface">View all my rewards</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.surface} />
          </Pressable>
          <Pressable onPress={() => router.replace("/(app)")} className="mt-[16px] items-center py-[6px] active:opacity-70">
            <Text className="text-[15px] font-semibold text-strong">Back to home</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
