import React, { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Modal, Pressable, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../../lib/auth-context";
import { getPointsSummary } from "../../../lib/points";
import { listActiveRewards, redeemReward, type Reward } from "../../../lib/rewards";
import { RewardImage } from "../../../components/reward-image";
import { colors } from "../../../lib/theme";


const CATEGORY_LABEL: Record<string, string> = {
  airtime: "Airtime",
  shopping: "Shopping",
  merch: "Merch",
};

export default function RewardsScreen() {
  const { session } = useAuth();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [balance, setBalance] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const [selected, setSelected] = useState<Reward | null>(null);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successReward, setSuccessReward] = useState<Reward | null>(null);

  const load = useCallback(() => {
    if (!session) return;
    setIsLoading(true);
    Promise.all([listActiveRewards(), getPointsSummary(session.user.id)])
      .then(([rewardList, summary]) => {
        setRewards(rewardList);
        setBalance(summary.balance);
      })
      .finally(() => setIsLoading(false));
  }, [session]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const categories = useMemo(
    () => [...new Set(rewards.map((r) => r.category).filter((c): c is string => !!c))],
    [rewards],
  );
  const visibleRewards = activeCategory ? rewards.filter((r) => r.category === activeCategory) : rewards;

  async function handleConfirmRedeem() {
    if (!selected) return;
    setIsRedeeming(true);
    setError(null);
    try {
      const result = await redeemReward(selected.id);
      setBalance(result.newBalance);
      setSuccessReward(selected);
      setSelected(null);
      setIsRedeeming(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to redeem reward");
      setIsRedeeming(false);
    }
  }

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center py-20">
        <ActivityIndicator className="self-center" color="#3EA35F" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#F9FAFB]">
      <View className="flex-row items-center justify-between px-[12px] pt-3 pb-5 bg-white">
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          className="w-8 h-8 items-center justify-center"
        >
          <Ionicons name="chevron-back" size={24} color="#111827" />
        </Pressable>
        <Text className="text-[18px] font-semibold text-[#111827]">Rewards</Text>
        <View className="w-8 h-8" />
      </View>

      <View className="px-[12px] py-4">
        <View className="bg-white rounded-[16px] p-4 shadow-sm mb-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-[14px] font-semibold text-[#111827]">Your Balance</Text>
            <Text className="text-[18px] font-bold text-[#111827]">{balance.toLocaleString("en-US")}</Text>
          </View>
        </View>

        <View className="flex-row gap-2 mb-4 overflow-x-auto pb-2">
          <Pressable
            onPress={() => setActiveCategory(null)}
            className={`px-4 py-2 rounded-full border border-[#3EA35F] text-[#3EA35F] text-xs font-semibold ${activeCategory === null ? "bg-[#3EA35F] text-white" : ""}`}
          >
            All
          </Pressable>
          {categories.map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full border border-[#3EA35F] text-[#3EA35F] text-xs font-semibold ${activeCategory === cat ? "bg-[#3EA35F] text-white" : ""}`}
            >
              {CATEGORY_LABEL[cat]}
            </Pressable>
          ))}
        </View>

        <FlatList
          data={visibleRewards}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 20 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setSelected(item)}
              className="bg-white rounded-[14px] p-4 shadow-sm flex-row gap-3 mb-2"
            >
              <RewardImage imageKey={item.imageKey} />
              <View className="flex-1">
                <Text className="text-[14px] font-semibold text-[#111827]">{item.name}</Text>
                <Text className="text-[12px] text-[#6B7280]">{item.description}</Text>
                <View className="flex-row items-center justify-between mt-2">
                  <Text className="text-[13px] font-semibold text-[#111827]">{item.pointsCost} pts</Text>
                </View>
              </View>
            </Pressable>
          )}
        />
      </View>

      {/* Redeem Modal */}
      {selected && (
        <Modal visible={!isRedeeming} onRequestClose={() => setSelected(null)} transparent={true}>
          <View className="flex-1 items-center justify-center bg-black/40">
            <View className="bg-white rounded-[16px] p-6 w-[300px]">
              <Text className="text-[18px] font-bold text-[#111827] mb-2">Redeem Reward?</Text>
              <Text className="text-[14px] text-[#6B7280] mb-4">{selected.name}</Text>
              <View className="flex-row items-center justify-between mb-6">
                <Text className="text-[14px] text-[#6B7280]">Cost:</Text>
                <Text className="text-[18px] font-bold text-[#111827]">{selected.pointsCost} pts</Text>
              </View>
              <View className="flex-row gap-2">
                <Pressable
                  onPress={() => setSelected(null)}
                  className="flex-1 bg-[#F3F4F6] rounded-[12px] p-3 items-center"
                >
                  <Text className="text-[13px] font-semibold text-[#6B7280]">Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleConfirmRedeem}
                  disabled={isRedeeming}
                  className="flex-1 bg-[#3EA35F] rounded-[12px] p-3 items-center"
                >
                  <Text className="text-[13px] font-semibold text-white">
                    {isRedeeming ? "Redeeming…" : "Confirm"}
                  </Text>
                </Pressable>
              </View>
              {error && (
                <Text className="text-[12px] text-[#DC2626] mt-3">{error}</Text>
              )}
            </View>
          </View>
        </Modal>
      )}

      {successReward && (
        <Modal visible={!isRedeeming} onRequestClose={() => setSuccessReward(null)} transparent={true}>
          <View className="flex-1 items-center justify-center bg-black/40">
            <View className="bg-white rounded-[16px] p-6 w-[300px] items-center">
              <Ionicons name="checkmark-circle" size={48} color="#3EA35F" className="mb-4" />
              <Text className="text-[18px] font-bold text-[#111827] mb-2">Redeemed!</Text>
              <Text className="text-[14px] text-[#6B7280] text-center mb-4">
                You redeemed {successReward.name}.
              </Text>
              <Pressable
                onPress={() => setSuccessReward(null)}
                className="bg-[#3EA35F] rounded-[12px] p-3 items-center"
              >
                <Text className="text-[13px] font-semibold text-white">Done</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}
