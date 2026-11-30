/**
 * Rewards catalog (design-exports/v11/rewards-1.png).
 *
 * CenterHeader → search pill → "Redeem your points" heading + ⭐ balance
 * pill → category pills (selected = primary-soft + green label) → FEATURED
 * PARTNERS horizontal cards → CATALOGUE (N) 2-column grid. Tap any card →
 * /(app)/reward-detail?rewardId=xxx.
 *
 * Data via lib/rewards.ts (listActiveRewards) + lib/ledger.ts (balance) —
 * demo data flips on automatically in offline mode.
 */
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  
  View,
} from "react-native";
import { Text } from "./../../components/ui/app-text";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../lib/auth-context";
import { listActiveRewards, type Reward } from "../../lib/rewards";
import { getPointsOverview } from "../../lib/ledger";
import { RewardArt } from "../../components/points/reward-art";
import { RewardImage } from "../../components/reward-image";
import { CenterHeader } from "../../components/ui/center-header";
import { PopIn } from "../../components/ui/pop-in";
import { AppTextField } from "../../components/ui/text-field";
import { colors } from "../../lib/theme";

const CATEGORIES = ["All", "Food & Drink", "Shopping", "Services"] as const;
type Category = (typeof CATEGORIES)[number];

/** Partner logo line: bundled brand art when the reward has one, else an emoji glyph. */
function PartnerMark({ reward }: { reward: Reward }) {
  if (reward.imageKey === "mtn" || reward.imageKey === "shoprite") {
    return <RewardImage imageKey={reward.imageKey} style={{ width: 16, height: 16 }} />;
  }
  return <Ionicons name="leaf-outline" size={12} color={colors.primary} />;
}

function CostPill({ cost }: { cost: number }) {
  return (
    <View className="flex-row items-center gap-[4px] self-start rounded-full bg-gold-soft px-[10px] py-[5px]">
      <Ionicons name="star" size={12} color={colors.bannerGoldFg} />
      <Text className="text-[12px] font-semibold text-strong">{cost.toLocaleString("en-US")}</Text>
    </View>
  );
}

export default function RewardsCatalogScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [balance, setBalance] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category>("All");

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setIsLoading(true);
      (async () => {
        try {
          const [list, overview] = await Promise.all([
            listActiveRewards(),
            session ? getPointsOverview(session.user.id) : Promise.resolve(null),
          ]);
          if (!active) return;
          setRewards(list);
          if (overview) setBalance(overview.balance);
        } catch (err) {
          console.warn("[rewards-catalog] load failed", err);
        } finally {
          if (active) setIsLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [session]),
  );

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rewards.filter((reward) => {
      const matchesCategory = category === "All" || reward.category === category;
      const matchesSearch = !query || reward.name.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [rewards, search, category]);

  const featured = useMemo(() => rewards.filter((reward) => reward.category === "Merch"), [rewards]);

  const openReward = (rewardId: string) => router.push(`/(app)/reward-detail?rewardId=${rewardId}`);

  return (
    <View className="flex-1 bg-surface-alt">
      <CenterHeader title="Rewards" />

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={{ paddingBottom: 40, alignSelf: "center", width: "100%", maxWidth: 560 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* search pill */}
            <View className="mx-[20px] mt-[16px] flex-row items-center rounded-full bg-surface px-[16px]">
              <Ionicons name="search" size={20} color={colors.textMuted} />
              <AppTextField
                value={search}
                onChangeText={setSearch}
                placeholder="Search Rewards"
                returnKeyType="search"
                className="flex-1"
                style={{
                  borderWidth: 0,
                  backgroundColor: "transparent",
                  minHeight: 48,
                  paddingVertical: 0,
                  paddingHorizontal: 10,
                  fontSize: 15,
                }}
              />
            </View>

            {/* heading + balance pill */}
            <View className="mt-[16px] flex-row items-center justify-between px-[20px]">
              <View className="flex-1">
                <Text className="text-[20px] font-bold text-strong">Redeem your points</Text>
                <Text className="mt-[2px] text-[13px] text-muted">Turn plastic into perks</Text>
              </View>
              <View className="flex-row items-center gap-[5px] rounded-full bg-surface px-[12px] py-[8px]">
                <Ionicons name="star" size={13} color={colors.bannerGoldFg} />
                <Text className="text-[13px] font-semibold text-strong">{`${balance.toLocaleString("en-US")} pts`}</Text>
              </View>
            </View>

            {/* category pills */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 12, gap: 4 }}
            >
              <View className="flex-row gap-[4px] rounded-full bg-surface p-[4px]">
                {CATEGORIES.map((option) => {
                  const selected = category === option;
                  return (
                    <Pressable
                      key={option}
                      onPress={() => setCategory(option)}
                      className={`rounded-full px-[14px] py-[8px] active:opacity-80 ${selected ? "bg-primary-soft" : ""}`}
                    >
                      <Text className={`text-[14px] font-semibold ${selected ? "text-primary" : "text-strong"}`}>
                        {option}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            {/* featured partners */}
            <View className="mb-[10px] mt-[6px] flex-row items-center justify-between px-[20px]">
              <Text className="text-[12px] font-medium uppercase tracking-wide text-muted">Featured partners</Text>
              <Pressable
                onPress={() => {
                  setCategory("All");
                  setSearch("");
                }}
                className="flex-row items-center active:opacity-70"
                hitSlop={8}
              >
                <Text className="text-[13px] font-semibold text-primary">View all</Text>
                <Ionicons name="chevron-forward" size={13} color={colors.primary} />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
            >
              {featured.map((reward) => (
                <Pressable
                  key={reward.id}
                  onPress={() => openReward(reward.id)}
                  className="w-[150px] rounded-[16px] bg-surface p-[10px] active:opacity-80"
                >
                  <RewardArt imageKey={reward.imageKey} emoji={reward.emoji} style={{ height: 110, borderRadius: 12 }} emojiSize={40} />
                  <Text className="mt-[10px] text-[15px] font-semibold text-strong" numberOfLines={1}>
                    {reward.name}
                  </Text>
                  <View className="mt-[8px]">
                    <View className="flex-row items-center gap-[4px] self-start rounded-full bg-surface-alt px-[10px] py-[5px]">
                      <Text className="text-[12px]">⭐</Text>
                      <Text className="text-[12px] font-semibold text-strong">
                        {reward.pointsCost.toLocaleString("en-US")}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              ))}
              {featured.length === 0 && (
                <Text className="py-[24px] text-[13px] text-muted">No featured rewards yet.</Text>
              )}
            </ScrollView>

            {/* catalogue grid */}
            <Text className="mb-[10px] mt-[20px] px-[20px] text-[12px] font-medium uppercase tracking-wide text-muted">
              {`Catalogue (${visible.length})`}
            </Text>
            <PopIn delay={60}>
              <View className="flex-row flex-wrap justify-between px-[20px]">
                {visible.map((reward) => (
                  <Pressable
                    key={reward.id}
                    onPress={() => openReward(reward.id)}
                    className="mb-[12px] w-[48.5%] rounded-[16px] bg-surface p-[10px] active:opacity-80"
                  >
                    <RewardArt imageKey={reward.imageKey} emoji={reward.emoji} style={{ height: 130, borderRadius: 12 }} emojiSize={44} />
                    <Text className="mt-[10px] text-[15px] font-semibold text-strong" numberOfLines={2}>
                      {reward.name}
                    </Text>
                    <View className="mt-[6px] flex-row items-center gap-[6px]">
                      <PartnerMark reward={reward} />
                      <Text className="flex-1 text-[13px] text-muted" numberOfLines={1}>
                        {reward.partnerName ?? "Takacycle"}
                      </Text>
                    </View>
                    <View className="mt-[10px] flex-row items-center justify-between">
                      <CostPill cost={reward.pointsCost} />
                      <Text className="text-[12px] text-muted">
                        {reward.stockLeft != null ? `${reward.stockLeft} left` : null}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
              {visible.length === 0 && (
                <Text className="px-[20px] pb-[16px] text-[13px] text-muted">
                  No rewards match your search — try another category.
                </Text>
              )}
            </PopIn>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}
