import { colors } from "../../lib/theme";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { View,  Pressable, ScrollView, Image, ImageSourcePropType } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

type PlasticCategory = {
  id: string;
  title: string;
  points: string;
  description: string;
  image?: ImageSourcePropType;
};

const BOTTLE_IMG = require("../../assets/request-pickup/pet-bottle.jpg");

const ACCEPTED_PLASTICS: PlasticCategory[] = [
  {
    id: "pet",
    title: "PET bottles",
    points: "100 points / kg",
    description: "Water bottles, soft drink bottles, juice bottles",
    image: BOTTLE_IMG,
  },
  {
    id: "hdpe",
    title: "HDPE Containers",
    points: "80 points / kg",
    description: "Water bottles, soft drink bottles, juice bottles",
    image: BOTTLE_IMG,
  },
  {
    id: "sachet",
    title: "Sachet water bags",
    points: "60 points / kg",
    description: "Water bottles, soft drink bottles, juice bottles",
    image: BOTTLE_IMG,
  },
  {
    id: "mixed",
    title: "Mixed plastics",
    points: "50 points / kg",
    description: "Water bottles, soft drink bottles, juice bottles",
    image: BOTTLE_IMG,
  },
];

export default function RequestPickupStep2Screen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ address?: string; dateLabel?: string; dateIso?: string; notes?: string }>();
  const [sackCount, setSackCount] = useState(2);
  const [qualityConfirmed, setQualityConfirmed] = useState(true);

  const decrementSacks = () => setSackCount((prev) => Math.max(1, prev - 1));
  const incrementSacks = () => setSackCount((prev) => Math.min(10, prev + 1));

  const handleNext = () => {
    router.push({
      pathname: "/request-pickup-step-3",
      params: {
        address: params.address ?? "",
        dateLabel: params.dateLabel ?? "",
        dateIso: params.dateIso ?? "",
        notes: params.notes ?? "",
        sackCount: String(sackCount),
      },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-surface-alt" edges={["top", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between bg-surface px-5 pt-3 pb-4">
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          className="w-8 h-8 items-start justify-center"
        >
          <Ionicons name="chevron-back" size={24} color={colors.textStrong} />
        </Pressable>

        <Text className="text-[18px] font-semibold text-strong">
          Request Pickup
        </Text>

        <View className="w-8" />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="w-full self-center max-w-[560px] px-[20px] pt-4 pb-8 gap-[14px]"
        showsVerticalScrollIndicator={false}
      >
        {/* Step Progress Card (Step 2 Active) */}
        <View className="bg-surface rounded-[16px] p-4 gap-3">
          <Text className="text-[11px] font-semibold tracking-wider text-primary text-center">
            SACK CONFIRMATION
          </Text>

          <View className="flex-row items-center">
            {/* Step 1 (Completed) */}
            <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
              <Text className="text-[12px] font-semibold text-white">1</Text>
            </View>

            {/* Active Connector */}
            <View className="flex-1 h-[3px] bg-primary mx-1.5 rounded-full" />

            {/* Step 2 (Active) */}
            <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
              <Text className="text-[12px] font-semibold text-white">2</Text>
            </View>

            {/* Inactive Connector */}
            <View className="flex-1 h-[2px] bg-ozone mx-1.5 rounded-full" />

            {/* Step 3 */}
            <View className="w-6 h-6 rounded-full bg-surface-alt items-center justify-center">
              <Text className="text-[12px] font-medium text-muted">3</Text>
            </View>
          </View>
        </View>

        {/* Accepted Plastics Card (Radius 14px, Padding 15px, Gap 10px) */}
        <View className="bg-surface rounded-[16px] p-[16px] gap-[10px]">
          <View className="flex-row items-center gap-1.5 mb-1">
            <Ionicons name="sync-circle-outline" size={16} color={colors.textMuted} />
            <Text className="text-[11px] font-semibold tracking-wider text-muted">
              ACCEPTED PLASTICS
            </Text>
          </View>

          {ACCEPTED_PLASTICS.map((item) => (
            <View
              key={item.id}
              className="flex-row bg-surface-alt rounded-[10px] p-[10px] gap-[10px]"
            >
              {/* Image Container (120x100, Radius 10px, Fill #FFFFFF) */}
              <View className="w-[120px] h-[100px] bg-surface rounded-[10px] items-center justify-center overflow-hidden">
                {item.image ? (
                  <Image
                    source={item.image}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                ) : (
                  <MaterialCommunityIcons
                    name="bottle-soda-classic-outline"
                    size={42}
                    color={colors.statusInfo}
                  />
                )}
              </View>

              {/* Text Details */}
              <View className="flex-1 justify-between py-0.5">
                <View className="gap-0.5">
                  <Text className="text-[14px] font-semibold text-strong">
                    {item.title}
                  </Text>
                  <Text className="text-[11px] text-body">
                    {item.points}
                  </Text>
                </View>

                <Text className="text-[11px] leading-[15px] text-body">
                  {item.description}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Sack Counter & Quality Multiplier Card (Radius 14px) */}
        <View className="bg-surface rounded-[16px] p-[16px] gap-4">
          <View className="gap-1">
            <View className="flex-row items-center gap-1.5">
              <MaterialCommunityIcons
                name="sack-outline"
                size={15}
                color={colors.textMuted}
              />
              <Text className="text-[11px] font-semibold tracking-wider text-muted">
                HOW MANY SACKS ARE READY?
              </Text>
            </View>
            <Text className="text-[11px] text-body text-center mt-1">
              Min 1 · Max 10 (pilot phase)
            </Text>
          </View>

          {/* Counter Controls */}
          <View className="flex-row items-center justify-center gap-7 py-2">
            <Pressable
              onPress={decrementSacks}
              disabled={sackCount <= 1}
              className={`w-[44px] h-[48px] rounded-full bg-surface-alt border border-ozone items-center justify-center ${
                sackCount <= 1 ? "opacity-40" : "active:opacity-75"
              }`}
            >
              <Ionicons name="remove" size={22} color={colors.textStrong} />
            </Pressable>

            <Text className="text-[36px] font-semibold text-strong min-w-[44px] text-center">
              {sackCount}
            </Text>

            <Pressable
              onPress={incrementSacks}
              disabled={sackCount >= 10}
              className={`w-[44px] h-[48px] rounded-full bg-primary items-center justify-center ${
                sackCount >= 10 ? "opacity-40" : "active:opacity-85"
              }`}
            >
              <Ionicons name="add" size={22} color={colors.surface} />
            </Pressable>
          </View>

          {/* Divider */}
          <View className="h-[1px] bg-surface-alt w-full" />

          {/* Quality Multiplier Section */}
          <View className="gap-[10px]">
            <Text className="text-[11px] font-semibold tracking-wider text-muted">
              QUALITY MULTIPLIER
            </Text>

            <View className="flex-row gap-2">
              {/* Clean PET */}
              <View className="flex-1 bg-primary-soft rounded-[10px] p-2.5 justify-between min-h-[72px]">
                <Text className="text-[9px] font-semibold text-primary">
                  CLEAN PET (POINTS)
                </Text>
                <Text className="text-[20px] font-semibold text-primary">
                  1.0x
                </Text>
              </View>

              {/* Mixed */}
              <View className="flex-1 bg-gold-soft rounded-[10px] p-2.5 justify-between min-h-[72px]">
                <Text className="text-[9px] font-semibold text-warn">
                  MIXED (POINTS)
                </Text>
                <Text className="text-[20px] font-semibold text-warn">
                  0.7x
                </Text>
              </View>

              {/* Contaminated */}
              <View className="flex-1 bg-danger-soft rounded-[10px] p-2.5 justify-between min-h-[72px]">
                <Text className="text-[9px] font-semibold text-danger">
                  CONTAMINATED (POINTS)
                </Text>
                <Text className="text-[20px] font-semibold text-danger">
                  0.3x
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quality Reminders Card (Padding 16px, Gap 11px) */}
        <View className="bg-surface rounded-[16px] p-[16px] gap-[11px]">
          <Text className="text-[11px] font-semibold tracking-wider text-muted">
            QUALITY REMINDERS
          </Text>

          <Pressable
            onPress={() => setQualityConfirmed((prev) => !prev)}
            className={`flex-row items-center gap-3 p-3.5 rounded-[12px] border ${
              qualityConfirmed
                ? "bg-primary-soft border-primary"
                : "bg-surface-alt border-ozone"
            }`}
          >
            <View
              className={`w-6 h-6 rounded-full items-center justify-center ${
                qualityConfirmed
                  ? "bg-primary"
                  : "border border-ozone bg-surface"
              }`}
            >
              {qualityConfirmed && (
                <Ionicons name="checkmark" size={14} color={colors.surface} />
              )}
            </View>

            <Text className="flex-1 text-[13px] font-medium leading-[18px] text-strong">
              I confirm my plastics meet quality requirements
            </Text>
          </Pressable>
        </View>

        {/* Bottom Action Row (Gap 8px, Height 42px+) */}
        <View className="flex-row items-center gap-[8px] pt-1">
          <Pressable
            onPress={() => router.back()}
            className="flex-row items-center justify-center bg-surface-alt h-[44px] px-6 rounded-full gap-1 active:opacity-80"
          >
            <Ionicons name="chevron-back" size={16} color={colors.textStrong} />
            <Text className="text-[14px] font-medium text-strong">Back</Text>
          </Pressable>

          <Pressable
            onPress={handleNext}
            disabled={!qualityConfirmed}
            className={`flex-1 flex-row items-center justify-center bg-primary h-[48px] rounded-full gap-1 ${
              qualityConfirmed ? "active:opacity-85" : "opacity-50"
            }`}
          >
            <Text className="text-[14px] font-semibold text-white">Next</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.surface} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
