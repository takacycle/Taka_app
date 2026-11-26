import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, Image, ImageSourcePropType } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

type PlasticCategory = {
  id: string;
  title: string;
  points: string;
  description: string;
  image?: ImageSourcePropType;
};

const ACCEPTED_PLASTICS: PlasticCategory[] = [
  {
    id: "pet",
    title: "PET bottles",
    points: "100 points / kg",
    description: "Water bottles, soft drink bottles, juice bottles",
  },
  {
    id: "hdpe",
    title: "HDPE Containers",
    points: "80 points / kg",
    description: "Water bottles, soft drink bottles, juice bottles",
  },
  {
    id: "sachet",
    title: "Sachet water bags",
    points: "60 points / kg",
    description: "Water bottles, soft drink bottles, juice bottles",
  },
  {
    id: "mixed",
    title: "Mixed plastics",
    points: "50 points / kg",
    description: "Water bottles, soft drink bottles, juice bottles",
  },
];

export default function RequestPickupStep2Screen({
  onBack,
  onNext,
}: {
  onBack?: () => void;
  onNext?: (payload: { sackCount: number; qualityConfirmed: boolean }) => void;
}) {
  const [sackCount, setSackCount] = useState(2);
  const [qualityConfirmed, setQualityConfirmed] = useState(true);

  const decrementSacks = () => setSackCount((prev) => Math.max(1, prev - 1));
  const incrementSacks = () => setSackCount((prev) => Math.min(10, prev + 1));

  return (
    <SafeAreaView className="flex-1 bg-[#F9FAFB]" edges={["top", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between bg-white px-5 pt-3 pb-4">
        <Pressable
          onPress={onBack}
          hitSlop={12}
          className="w-8 h-8 items-start justify-center"
        >
          <Ionicons name="chevron-back" size={24} color="#111827" />
        </Pressable>

        <Text className="text-[18px] font-semibold text-[#111827]">
          Request Pickup
        </Text>

        <View className="w-8" />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="px-[20px] pt-4 pb-8 gap-[14px]"
        showsVerticalScrollIndicator={false}
      >
        {/* Step Progress Card (Step 2 Active) */}
        <View className="bg-white rounded-[14px] p-4 gap-3">
          <Text className="text-[11px] font-semibold tracking-wider text-[#2E9E5B] text-center">
            SACK CONFIRMATION
          </Text>

          <View className="flex-row items-center">
            {/* Step 1 (Completed) */}
            <View className="w-6 h-6 rounded-full bg-[#38A158] items-center justify-center">
              <Text className="text-[12px] font-semibold text-white">1</Text>
            </View>

            {/* Active Connector */}
            <View className="flex-1 h-[3px] bg-[#38A158] mx-1.5 rounded-full" />

            {/* Step 2 (Active) */}
            <View className="w-6 h-6 rounded-full bg-[#38A158] items-center justify-center">
              <Text className="text-[12px] font-semibold text-white">2</Text>
            </View>

            {/* Inactive Connector */}
            <View className="flex-1 h-[2px] bg-[#E5E7EB] mx-1.5 rounded-full" />

            {/* Step 3 */}
            <View className="w-6 h-6 rounded-full bg-[#F3F4F6] items-center justify-center">
              <Text className="text-[12px] font-medium text-[#9CA3AF]">3</Text>
            </View>
          </View>
        </View>

        {/* Accepted Plastics Card (Radius 14px, Padding 15px, Gap 10px) */}
        <View className="bg-white rounded-[14px] p-[15px] gap-[10px]">
          <View className="flex-row items-center gap-1.5 mb-1">
            <Ionicons name="sync-circle-outline" size={16} color="#9CA3AF" />
            <Text className="text-[11px] font-semibold tracking-wider text-[#9CA3AF]">
              ACCEPTED PLASTICS
            </Text>
          </View>

          {ACCEPTED_PLASTICS.map((item) => (
            <View
              key={item.id}
              className="flex-row bg-[#FAFAFA] rounded-[10px] p-[10px] gap-[10px]"
            >
              {/* Image Container (120x100, Radius 10px, Fill #FFFFFF) */}
              <View className="w-[120px] h-[100px] bg-white rounded-[10px] items-center justify-center overflow-hidden">
                {item.image ? (
                  <Image
                    source={item.image}
                    className="w-full h-full"
                    resizeMode="contain"
                  />
                ) : (
                  <MaterialCommunityIcons
                    name="bottle-soda-classic-outline"
                    size={42}
                    color="#0EA5E9"
                  />
                )}
              </View>

              {/* Text Details */}
              <View className="flex-1 justify-between py-0.5">
                <View className="gap-0.5">
                  <Text className="text-[14px] font-semibold text-[#111827]">
                    {item.title}
                  </Text>
                  <Text className="text-[11px] text-[#6B7280]">
                    {item.points}
                  </Text>
                </View>

                <Text className="text-[11px] leading-[15px] text-[#6B7280]">
                  {item.description}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Sack Counter & Quality Multiplier Card (Radius 14px) */}
        <View className="bg-white rounded-[14px] p-[15px] gap-4">
          <View className="gap-1">
            <View className="flex-row items-center gap-1.5">
              <MaterialCommunityIcons
                name="sack-outline"
                size={15}
                color="#9CA3AF"
              />
              <Text className="text-[11px] font-semibold tracking-wider text-[#9CA3AF]">
                HOW MANY SACKS ARE READY?
              </Text>
            </View>
            <Text className="text-[11px] text-[#6B7280] text-center mt-1">
              Min 1 · Max 10 (pilot phase)
            </Text>
          </View>

          {/* Counter Controls */}
          <View className="flex-row items-center justify-center gap-7 py-2">
            <Pressable
              onPress={decrementSacks}
              disabled={sackCount <= 1}
              className={`w-[44px] h-[44px] rounded-full bg-[#F9FAFB] border border-[#E5E7EB] items-center justify-center ${
                sackCount <= 1 ? "opacity-40" : "active:opacity-75"
              }`}
            >
              <Ionicons name="remove" size={22} color="#111827" />
            </Pressable>

            <Text className="text-[36px] font-semibold text-[#111827] min-w-[44px] text-center">
              {sackCount}
            </Text>

            <Pressable
              onPress={incrementSacks}
              disabled={sackCount >= 10}
              className={`w-[44px] h-[44px] rounded-full bg-[#38A158] items-center justify-center ${
                sackCount >= 10 ? "opacity-40" : "active:opacity-85"
              }`}
            >
              <Ionicons name="add" size={22} color="#FFFFFF" />
            </Pressable>
          </View>

          {/* Divider */}
          <View className="h-[1px] bg-[#F3F4F6] w-full" />

          {/* Quality Multiplier Section */}
          <View className="gap-[10px]">
            <Text className="text-[11px] font-semibold tracking-wider text-[#9CA3AF]">
              QUALITY MULTIPLIER
            </Text>

            <View className="flex-row gap-2">
              {/* Clean PET */}
              <View className="flex-1 bg-[#F0FDF4] rounded-[10px] p-2.5 justify-between min-h-[72px]">
                <Text className="text-[9px] font-semibold text-[#2E9E5B]">
                  CLEAN PET (POINTS)
                </Text>
                <Text className="text-[20px] font-semibold text-[#2E9E5B]">
                  1.0x
                </Text>
              </View>

              {/* Mixed */}
              <View className="flex-1 bg-[#FFFBEB] rounded-[10px] p-2.5 justify-between min-h-[72px]">
                <Text className="text-[9px] font-semibold text-[#D97706]">
                  MIXED (POINTS)
                </Text>
                <Text className="text-[20px] font-semibold text-[#D97706]">
                  0.7x
                </Text>
              </View>

              {/* Contaminated */}
              <View className="flex-1 bg-[#FEF2F2] rounded-[10px] p-2.5 justify-between min-h-[72px]">
                <Text className="text-[9px] font-semibold text-[#DC2626]">
                  CONTAMINATED (POINTS)
                </Text>
                <Text className="text-[20px] font-semibold text-[#DC2626]">
                  0.3x
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quality Reminders Card (Padding 16px, Gap 11px) */}
        <View className="bg-white rounded-[14px] p-[16px] gap-[11px]">
          <Text className="text-[11px] font-semibold tracking-wider text-[#9CA3AF]">
            QUALITY REMINDERS
          </Text>

          <Pressable
            onPress={() => setQualityConfirmed((prev) => !prev)}
            className={`flex-row items-center gap-3 p-3.5 rounded-[12px] border ${
              qualityConfirmed
                ? "bg-[#F0FDF4] border-[#38A158]"
                : "bg-[#FAFAFA] border-[#E5E7EB]"
            }`}
          >
            <View
              className={`w-6 h-6 rounded-full items-center justify-center ${
                qualityConfirmed
                  ? "bg-[#38A158]"
                  : "border border-[#D1D5DB] bg-white"
              }`}
            >
              {qualityConfirmed && (
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              )}
            </View>

            <Text className="flex-1 text-[13px] font-medium leading-[18px] text-[#111827]">
              I confirm my plastics meet quality requirements
            </Text>
          </Pressable>
        </View>

        {/* Bottom Action Row (Gap 8px, Height 42px+) */}
        <View className="flex-row items-center gap-[8px] pt-1">
          <Pressable
            onPress={onBack}
            className="flex-row items-center justify-center bg-[#F3F4F6] h-[44px] px-6 rounded-full gap-1 active:opacity-80"
          >
            <Ionicons name="chevron-back" size={16} color="#111827" />
            <Text className="text-[14px] font-medium text-[#111827]">Back</Text>
          </Pressable>

          <Pressable
            onPress={() => onNext?.({ sackCount, qualityConfirmed })}
            disabled={!qualityConfirmed}
            className={`flex-1 flex-row items-center justify-center bg-[#38A158] h-[44px] rounded-full gap-1 ${
              qualityConfirmed ? "active:opacity-85" : "opacity-50"
            }`}
          >
            <Text className="text-[14px] font-semibold text-white">Next</Text>
            <Ionicons name="chevron-forward" size={16} color="#FFFFFF" />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
