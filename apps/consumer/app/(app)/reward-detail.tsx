/**
 * Reward details (design-exports/v11/rewards-2.png).
 *
 * CenterHeader → big image card (partner row + category chip, name, ⭐ cost
 * pill + stock) → YOUR BALANCE / AFTER REDEEM card → ABOUT THIS REWARD →
 * HOW TO USE (numbered) → TERMS & EXPIRY (clock rows) → sticky bottom
 * "Redeem for N" CTA. Redeeming calls lib/rewards.ts redeemReward and
 * replaces to the confirmation screen with the code + expiry.
 */
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView,  View } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../lib/auth-context";
import { getReward, redeemReward, type Reward } from "../../lib/rewards";
import { getPointsOverview } from "../../lib/ledger";
import { RewardArt } from "../../components/points/reward-art";
import { RewardImage } from "../../components/reward-image";
import { CenterHeader } from "../../components/ui/center-header";
import { PopIn } from "../../components/ui/pop-in";
import { colors, spacing } from "../../lib/theme";

const HOW_TO_USE = [
  "Tap 'Redeem' below to spend your Taka Points.",
  "You'll get a unique code on the next screen — save it or screenshot it.",
  "Show the code at any Takacycle outlet or enter it at checkout.",
  "Code is single-use and non-transferable.",
];

function PartnerMark({ reward }: { reward: Reward }) {
  if (reward.imageKey === "mtn" || reward.imageKey === "shoprite") {
    return <RewardImage imageKey={reward.imageKey} style={{ width: 16, height: 16 }} />;
  }
  return <Ionicons name="leaf-outline" size={13} color={colors.primary} />;
}

export default function RewardDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const params = useLocalSearchParams<{ rewardId?: string }>();

  const [reward, setReward] = useState<Reward | null>(null);
  const [balance, setBalance] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [loadedReward, overview] = await Promise.all([
        params.rewardId
          ? getReward(params.rewardId)
          : Promise.resolve(null),
        session ? getPointsOverview(session.user.id) : Promise.resolve(null),
      ]);
      setReward(loadedReward);
      if (overview) setBalance(overview.balance);
    } catch (err) {
      console.warn("[reward-detail] load failed", err);
    } finally {
      setIsLoading(false);
    }
  }, [params.rewardId, session]);

  useEffect(() => {
    void load();
  }, [load]);

  const cost = reward?.pointsCost ?? 0;
  const afterBalance = Math.max(0, balance - cost);
  const insufficient = balance < cost;
  const stockLeft = reward?.stockLeft;
  const soldOut = stockLeft != null && stockLeft <= 0;

  async function handleRedeem() {
    if (!reward || insufficient || soldOut || isRedeeming) return;
    setIsRedeeming(true);
    setError(null);
    try {
      const result = await redeemReward(reward.id);
      router.replace({
        pathname: "/(app)/redemption-success",
        params: {
          rewardName: reward.name,
          code: result.code ?? "",
          expiresAt: result.expiresAt ?? "",
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to redeem reward — try again.");
      setIsRedeeming(false);
    }
  }

  if (isLoading) {
    return (
      <View className="flex-1 bg-surface-alt">
        <CenterHeader title="Reward details" />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      </View>
    );
  }

  if (!reward) {
    return (
      <View className="flex-1 bg-surface-alt">
        <CenterHeader title="Reward details" />
        <View className="flex-1 items-center justify-center px-[32px]">
          <Ionicons name="gift-outline" size={32} color={colors.textMuted} />
          <Text className="mt-[10px] text-center text-[13px] text-muted">
            This reward isn&apos;t available anymore — browse the catalogue for more perks.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-surface-alt">
      <CenterHeader title="Reward details" />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing(5), paddingBottom: 140, alignSelf: "center", width: "100%", maxWidth: 560 }}
        showsVerticalScrollIndicator={false}
      >
        {/* image + identity card */}
        <PopIn>
          <View className="rounded-[16px] bg-surface p-[16px]">
            <RewardArt
              imageKey={reward.imageKey}
              emoji={reward.emoji}
              style={{ height: 230, borderRadius: 12 }}
              emojiSize={90}
            />
            <View className="mt-[12px] flex-row items-center justify-between">
              <View className="flex-row items-center gap-[6px]">
                <PartnerMark reward={reward} />
                <Text className="text-[13px] text-muted">{reward.partnerName ?? "Takacycle"}</Text>
              </View>
              {!!reward.category && (
                <View className="rounded-full bg-primary-soft px-[10px] py-[4px]">
                  <Text className="text-[11px] font-bold uppercase tracking-wide text-primary">
                    {reward.category}
                  </Text>
                </View>
              )}
            </View>
            <Text className="mt-[8px] text-[22px] font-bold text-strong">{reward.name}</Text>
            <View className="mt-[10px] flex-row items-center justify-between">
              <View className="flex-row items-center gap-[5px] rounded-full bg-gold-soft px-[12px] py-[7px]">
                <Ionicons name="star" size={13} color={colors.bannerGoldFg} />
                <Text className="text-[13px] font-semibold text-strong">
                  {cost.toLocaleString("en-US")}
                </Text>
              </View>
              <Text className="text-[13px] text-muted">
                {stockLeft != null ? `${stockLeft} left` : null}
              </Text>
            </View>
          </View>
        </PopIn>

        {/* balance / after redeem */}
        <PopIn delay={60} style={{ marginTop: spacing(4) }}>
          <View className="flex-row items-center justify-between rounded-[16px] bg-surface px-[16px] py-[16px]">
            <View>
              <Text className="text-[12px] font-medium uppercase tracking-wide text-muted">Your balance</Text>
              <Text className="mt-[6px] text-[22px] font-bold text-strong">
                {`${balance.toLocaleString("en-US")} pts`}
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-[12px] font-medium uppercase tracking-wide text-primary">After redeem</Text>
              <Text className={`mt-[6px] text-[22px] font-bold ${insufficient ? "text-danger" : "text-primary"}`}>
                {`${afterBalance.toLocaleString("en-US")} pts`}
              </Text>
            </View>
          </View>
        </PopIn>

        {/* about */}
        <PopIn delay={120} style={{ marginTop: spacing(4) }}>
          <View className="rounded-[16px] bg-surface p-[16px]">
            <Text className="text-[12px] font-medium uppercase tracking-wide text-muted">About this reward</Text>
            <Text className="mt-[10px] text-[15px] leading-[22px] text-body">{reward.description}</Text>
          </View>
        </PopIn>

        {/* how to use */}
        <PopIn delay={180} style={{ marginTop: spacing(4) }}>
          <View className="rounded-[16px] bg-surface p-[16px]">
            <Text className="text-[12px] font-medium uppercase tracking-wide text-muted">How to use</Text>
            <View className="mt-[12px] gap-[14px]">
              {HOW_TO_USE.map((step, index) => (
                <View key={step} className="flex-row items-start gap-[12px]">
                  <View className="h-[24px] w-[24px] items-center justify-center rounded-full bg-primary-soft">
                    <Text className="text-[13px] font-bold text-primary">{index + 1}</Text>
                  </View>
                  <Text className="flex-1 text-[15px] leading-[20px] text-body">{step}</Text>
                </View>
              ))}
            </View>
          </View>
        </PopIn>

        {/* terms & expiry */}
        <PopIn delay={240} style={{ marginTop: spacing(4) }}>
          <View className="rounded-[16px] bg-surface p-[16px]">
            <Text className="text-[12px] font-medium uppercase tracking-wide text-muted">Terms &amp; expiry</Text>
            <View className="mt-[12px] gap-[12px]">
              <View className="flex-row items-start gap-[10px]">
                <Text className="text-[15px] leading-[20px]">🕐</Text>
                <Text className="flex-1 text-[15px] leading-[20px] text-body">
                  Code valid for <Text className="font-bold text-strong">30 days</Text> from redemption date.
                </Text>
              </View>
              <View className="flex-row items-start gap-[10px]">
                <Text className="text-[15px] leading-[20px]">🕐</Text>
                <Text className="flex-1 text-[15px] leading-[20px] text-body">
                  Cannot be combined with other promotions. Subject to partner availability.
                </Text>
              </View>
              <View className="flex-row items-start gap-[10px]">
                <Text className="text-[15px] leading-[20px]">🕐</Text>
                <Text className="flex-1 text-[15px] leading-[20px] text-body">
                  Once redeemed, Taka Points cannot be refunded to your wallet.
                </Text>
              </View>
            </View>
          </View>
        </PopIn>
      </ScrollView>

      {/* sticky bottom CTA */}
      <View
        className="absolute bottom-0 left-0 right-0 bg-surface pt-[12px]"
        style={{ paddingBottom: insets.bottom + 12, borderTopWidth: 1, borderTopColor: colors.ozoneGray }}
      >
        <View className="w-full self-center max-w-[560px] px-[20px]">
        {insufficient && (
          <Text className="mb-[8px] text-center text-[12px] font-medium text-danger">
            {`You need ${(cost - balance).toLocaleString("en-US")} more points to redeem this reward.`}
          </Text>
        )}
        {soldOut && (
          <Text className="mb-[8px] text-center text-[12px] font-medium text-danger">
            This reward is out of stock — check back soon.
          </Text>
        )}
        {error && (
          <Text className="mb-[8px] text-center text-[12px] font-medium text-danger">{error}</Text>
        )}
        <Pressable
          onPress={handleRedeem}
          disabled={insufficient || soldOut || isRedeeming}
          className={`h-[54px] flex-row items-center justify-center gap-[8px] rounded-full ${
            insufficient || soldOut || isRedeeming ? "bg-muted" : "bg-primary active:opacity-80"
          }`}
        >
          {isRedeeming ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <>
              <Ionicons name="star-outline" size={18} color={colors.surface} />
              <Text className="text-[15px] font-semibold text-surface">
                {`Redeem for ${cost.toLocaleString("en-US")}`}
              </Text>
            </>
          )}
        </Pressable>
        </View>
      </View>
    </View>
  );
}
