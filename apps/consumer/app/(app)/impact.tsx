/**
 * My Impact (Figma: community-4.png — design-exports/v11).
 *
 * Blue impact card (verified kg, bottles, CO₂) → Monthly contribution bar
 * chart → UN SDG tiles → community tonnage banner → Share CTA. Reached
 * from the Community tab's impact card chevron.
 */
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Share, StyleSheet, View } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { CenterHeader } from "../../components/ui/center-header";
import { PopIn } from "../../components/ui/pop-in";
import { colors } from "../../lib/theme";
import { getImpactSummary, type ImpactSummary } from "../../lib/impact";

const SDGS = [
  { n: 11, label: "Sustainable Cities", icon: "business-outline", bg: "bg-warn" },
  { n: 13, label: "Climate Action", icon: "earth-outline", bg: "bg-primary-dark" },
  { n: 12, label: "Responsible Consumption", icon: "repeat-outline", bg: "bg-gold" },
  { n: 14, label: "Life Below Water", icon: "water-outline", bg: "bg-info" },
] as const;

function formatKg(n: number): string {
  return n % 1 === 0 ? String(n) : n.toFixed(1);
}

export default function ImpactScreen() {
  const [impact, setImpact] = useState<ImpactSummary | null>(null);
  const insets = useSafeAreaInsets();

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void getImpactSummary("me").then((data) => {
        if (active) setImpact(data);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const peak = impact?.peakMonthKg ?? 1;

  const handleShare = () => {
    const kg = impact ? formatKg(impact.kgRecycled) : "0";
    void Share.share({
      message: `I've recycled ${kg} kg of verified PET with Takacycle — diverting ${
        impact?.bottlesDiverted.toLocaleString("en-US") ?? "0"
      } bottles from landfill. ♻️`,
    });
  };

  return (
    <View className="flex-1 bg-surface">
      <CenterHeader title="My Impact" />

      {!impact ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <ScrollView
          className="flex-1 bg-surface-alt"
          contentContainerClassName="px-[20px] pt-4 w-full self-center max-w-[560px]"
          contentContainerStyle={{ paddingBottom: 24 + insets.bottom }}
          showsVerticalScrollIndicator={false}
        >
          {/* ---- Blue impact card ---- */}
          <PopIn>
            <View className="overflow-hidden rounded-[20px]" >
              <LinearGradient
                colors={["#5BACD6", "#469FC6"]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View className="p-[16px]">
              <View className="flex-row items-start justify-between">
                <Text className="text-[12px] font-semibold uppercase tracking-wide text-surface">
                  Total verified recycled
                </Text>
                <Ionicons name="refresh-outline" size={24} color={colors.surface} />
              </View>
              <View className="mt-[2px] flex-row items-baseline gap-[6px]">
                <Text className="text-[32px] font-bold leading-[38px] text-surface">
                  {formatKg(impact.kgRecycled)}
                </Text>
                <Text className="text-[15px] font-semibold text-surface">kg</Text>
              </View>
              <Text className="mt-[2px] text-[13px] text-surface opacity-90">
                of PET plastic diverted from landfill
              </Text>

              {/* inner darker stat row */}
              <View className="mt-[14px] flex-row items-center rounded-[16px] py-[14px]" style={{ backgroundColor: "rgba(0, 0, 0, 0.16)" }}>
                <View className="flex-1 items-center gap-[2px]">
                  <Text className="text-[18px] font-bold text-surface">
                    {impact.bottlesDiverted.toLocaleString("en-US")}
                  </Text>
                  <Text className="text-[10px] font-semibold uppercase text-surface opacity-85">
                    Bottles diverted
                  </Text>
                </View>
                <View className="h-[24px] w-[1.5px] bg-surface opacity-40" />
                <View className="flex-1 items-center gap-[2px]">
                  <View className="flex-row items-baseline gap-[3px]">
                    <Text className="text-[18px] font-bold text-surface">{formatKg(impact.co2AvoidedKg)}</Text>
                    <Text className="text-[11px] font-semibold text-surface">/kg CO₂</Text>
                  </View>
                  <Text className="text-[10px] font-semibold uppercase text-surface opacity-85">
                    Emissions avoided
                  </Text>
                </View>
              </View>

              <View className="mt-[12px] flex-row items-center gap-[6px] rounded-full px-[12px] py-[8px]" style={{ backgroundColor: "rgba(0, 0, 0, 0.16)" }}>
                <Ionicons name="information-circle-outline" size={13} color={colors.surface} />
                <Text className="flex-1 text-[10px] font-semibold uppercase tracking-wide text-surface">
                  All stats derived from verified weight only
                </Text>
              </View>
              </View>
            </View>
          </PopIn>

          {/* ---- Monthly contribution (bar chart) ---- */}
          <PopIn delay={60}>
            <View className="mt-[16px] rounded-[16px] bg-surface p-[16px]">
              <View className="flex-row items-center justify-between">
                <Text className="text-[16px] font-bold text-strong">Monthly contribution</Text>
                <View className="flex-row items-center gap-[4px] rounded-full bg-surface-alt px-[12px] py-[6px]">
                  <Text className="text-[13px] font-medium text-strong">2026</Text>
                  <Ionicons name="chevron-down" size={13} color={colors.textMuted} />
                </View>
              </View>
              <Text className="mt-[2px] text-[12px] text-muted">
                Verified kg per month • <Text className="font-semibold text-primary">PEAK {formatKg(impact.peakMonthKg)}KG</Text>
              </Text>

              {/* chart: y-axis labels + bars */}
              <View className="mt-[12px] flex-row">
                <View className="justify-between py-[2px]">
                  {[300, 250, 200, 150, 100, 50, 0].map((v) => (
                    <Text key={v} className="text-[10px] leading-[14px] text-muted">
                      {v}
                    </Text>
                  ))}
                </View>
                <View className="flex-1 flex-row items-end justify-between pl-[8px]">
                  {impact.monthlyKg.slice(0, 7).map((m) => {
                    const height = Math.max(6, Math.round((m.kg / Math.max(peak, 300)) * 240));
                    return (
                      <View key={m.label} className="items-center gap-[4px]">
                        <View className="w-[26px] items-center justify-end" style={{ height: 244 }}>
                          <View
                            className="w-[26px] rounded-t-[6px]"
                            style={{ height, backgroundColor: colors.chartTeal }}
                          />
                        </View>
                        <Text className="text-[10px] text-muted">{m.label}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            </View>
          </PopIn>

          {/* ---- UN SDGs ---- */}
          <PopIn delay={120}>
            <View className="mt-[16px] rounded-[16px] bg-surface p-[16px]">
              <Text className="text-[16px] font-bold text-strong">Aligned to UN SDGs</Text>
              <Text className="mt-[2px] text-[12px] text-muted">
                Your recycling contributes to these Sustainable Development Goals.
              </Text>
              <View className="mt-[12px] flex-row gap-[8px]">
                {SDGS.map((sdg) => (
                  <View key={sdg.n} className="flex-1 items-center gap-[6px]">
                    <View className={`h-[64px] w-full items-center justify-center rounded-[12px] ${sdg.bg}`}>
                      <Text className="absolute left-[5px] top-[3px] text-[16px] font-bold text-surface">
                        {sdg.n}
                      </Text>
                      <Ionicons name={sdg.icon as never} size={24} color={colors.surface} />
                    </View>
                    <Text className="text-center text-[10px] font-medium leading-[13px] text-body">
                      {sdg.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </PopIn>

          {/* ---- Community tonnage banner ---- */}
          <PopIn delay={180}>
            <View className="mt-[16px] rounded-[16px] bg-surface p-[16px]">
              <View className="flex-row items-center gap-[6px]">
                <Ionicons name="people-outline" size={15} color={colors.primary} />
                <Text className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Together, Cape Coast has recycled
                </Text>
              </View>
              <View className="mt-[10px] items-center rounded-[12px] bg-primary-soft py-[14px]">
                <Text className="text-[28px] font-bold text-primary">
                  {impact.communityTonnes.toFixed(1)} TONNES
                </Text>
              </View>
              <Text className="mt-[10px] text-[12px] leading-[16px] text-body">
                With {impact.communityHouseholds.toLocaleString("en-US")} active households this season.
                Every sack you send adds to this total.
              </Text>
            </View>
          </PopIn>

          {/* ---- Share CTA ---- */}
          <Pressable
            onPress={handleShare}
            className="mt-[16px] h-[48px] flex-row items-center justify-center gap-[8px] rounded-full bg-primary active:opacity-85"
          >
            <Ionicons name="share-outline" size={17} color={colors.surface} />
            <Text className="text-[15px] font-semibold text-surface">Share your Impact</Text>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}
