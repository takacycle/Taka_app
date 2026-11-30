/**
 * Pickup Completion — v1.1 celebratory screen: concentric green check hero,
 * points-earned card with bonus chips, running-total gold card, share CTA
 * and the quiet "Back to home" link. All values arrive as route params from
 * the verification flow; demo defaults match the render.
 */
import { colors } from "../../lib/theme";
import { Pressable, ScrollView, Share,  View } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

type CompletionParams = {
  kg?: string | string[];
  agentName?: string | string[];
  points?: string | string[];
  bonus?: string | string[];
  total?: string | string[];
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function PickupCompletionScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<CompletionParams>();

  const kg = firstParam(params.kg) ?? "4.6";
  const agentName = firstParam(params.agentName) ?? "Akwasi Boateng";
  const points = firstParam(params.points) ?? "223";
  const bonus = firstParam(params.bonus) ?? "1.0x";
  const total = firstParam(params.total) ?? "4,840";

  const handleShare = () => {
    Share.share({
      message: `I just recycled ${kg}kg with Takacycle and earned ${points} Taka Points. ♻️🌿`,
    }).catch(() => {});
  };

  return (
    <View
      className="flex-1 bg-surface px-[20px]"
      style={{ paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }}
    >
      {/* justify-center lives on the scroll content container (never the
       * ScrollView itself); grow keeps it centered on tall screens while a
       * short one scrolls instead of clipping both ends */}
      <ScrollView
        className="flex-1"
        contentContainerClassName="grow items-center justify-center self-center w-full max-w-[560px]"
        alwaysBounceVertical={false}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View className="h-[200px] w-[200px] items-center justify-center rounded-full bg-primary-soft">
          <View className="h-[150px] w-[150px] items-center justify-center rounded-full bg-primary-soft">
            <View className="h-[104px] w-[104px] items-center justify-center rounded-full bg-primary">
              <Ionicons name="checkmark" size={48} color={colors.surface} />
            </View>
          </View>
        </View>

        <Text className="mt-[24px] text-[24px] font-bold text-strong">Pickup Complete!</Text>
        <Text className="mt-[8px] text-[15px] text-muted">
          <Text className="font-semibold text-strong">{`${kg} kg`}</Text>
          {` verified by agent ${agentName}`}
        </Text>

        {/* Points earned card */}
        <View className="mt-[32px] w-full items-center rounded-[16px] bg-primary-soft p-[24px]">
          <Text className="text-[12px] font-semibold tracking-widest text-primary">POINTS EARNED</Text>
          <Text className="mt-[4px] text-[48px] font-bold text-primary">{`+${points}`}</Text>
          <View className="mt-[12px] flex-row items-center gap-[8px]">
            <View className="rounded-full bg-surface px-[12px] py-[6px]">
              <Text className="text-[13px] font-semibold text-primary">Clean PET</Text>
            </View>
            <View className="rounded-full bg-surface px-[12px] py-[6px]">
              <View className="flex-row items-center gap-[4px]">
                <Ionicons name="leaf-outline" size={13} color={colors.primary} />
                <Text className="text-[13px] font-semibold text-primary">{`Clean bonus : ${bonus}`}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Running total card */}
        <View
          className="mt-[16px] w-full flex-row items-center gap-[12px] rounded-[16px] border bg-gold-soft p-[16px]"
          style={{ borderColor: colors.bannerGoldFg }}
        >
          <View className="h-[44px] w-[44px] items-center justify-center rounded-full bg-surface">
            <Ionicons name="star" size={20} color={colors.bannerGoldFg} />
          </View>
          <View className="flex-1">
            <Text className="text-[11px] font-medium tracking-widest text-muted">RUNNING TOTAL</Text>
            <Text className="mt-[2px] text-[16px] font-semibold text-strong">{`You now have ${total} Taka Points`}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Actions */}
      <View className="self-center w-full max-w-[560px]">
        <Pressable
          onPress={handleShare}
          className="h-[48px] w-full flex-row items-center justify-center gap-[10px] rounded-full bg-primary active:opacity-80"
          accessibilityRole="button"
          accessibilityLabel="Share my recycling win"
        >
          <Ionicons name="share-outline" size={18} color={colors.surface} />
          <Text className="text-[15px] font-semibold text-surface">Share my recycling win</Text>
        </Pressable>
        <Pressable onPress={() => router.replace("/(app)")} hitSlop={12} className="mt-[16px] self-center active:opacity-70">
          <Text className="text-[15px] font-semibold text-muted">Back to home</Text>
        </Pressable>
      </View>
    </View>
  );
}
