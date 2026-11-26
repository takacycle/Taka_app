import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";

type PickupSummary = {
  date: string;
  zone: string;
  address: string;
  sacksLabel: string;
  notes: string;
  estimatedPoints: number;
};

const DEFAULT_SUMMARY: PickupSummary = {
  date: "Tue, 14 Jul",
  zone: "Zone 1 · Ring Rd East",
  address: "House 14, Ring Rd East, Cape Coast",
  sacksLabel: "2 · ~5kg",
  notes: "Gate is blue. Call on arrival.",
  estimatedPoints: 300,
};

export default function RequestPickupStep3Screen({
  summary = DEFAULT_SUMMARY,
  onBack,
  onEdit,
  onConfirm,
  onTrackPickup,
  onBackToHome,
}: {
  summary?: PickupSummary;
  onBack?: () => void;
  onEdit?: () => void;
  onConfirm?: () => void;
  onTrackPickup?: () => void;
  onBackToHome?: () => void;
}) {
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleConfirm = () => {
    onConfirm?.();
    setShowSuccessModal(true);
  };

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
        contentContainerClassName="px-[20px] pt-4 pb-8 gap-[20px]"
        showsVerticalScrollIndicator={false}
      >
        {/* Step Progress Card (Step 3 Active) */}
        <View className="bg-white rounded-[14px] p-4 gap-3">
          <Text className="text-[11px] font-semibold tracking-wider text-[#2E9E5B] text-right">
            REVIEW & CONFIRM
          </Text>

          <View className="flex-row items-center">
            {/* Step 1 */}
            <View className="w-6 h-6 rounded-full bg-[#38A158] items-center justify-center">
              <Text className="text-[12px] font-semibold text-white">1</Text>
            </View>

            <View className="flex-1 h-[3px] bg-[#38A158] mx-1.5 rounded-full" />

            {/* Step 2 */}
            <View className="w-6 h-6 rounded-full bg-[#38A158] items-center justify-center">
              <Text className="text-[12px] font-semibold text-white">2</Text>
            </View>

            <View className="flex-1 h-[3px] bg-[#38A158] mx-1.5 rounded-full" />

            {/* Step 3 */}
            <View className="w-6 h-6 rounded-full bg-[#38A158] items-center justify-center">
              <Text className="text-[12px] font-semibold text-white">3</Text>
            </View>
          </View>
        </View>

        {/* Review Summary Card */}
        <View className="bg-white rounded-[14px] p-4 gap-4">
          <View className="gap-2">
            <View className="flex-row items-center gap-1.5">
              <Ionicons
                name="document-text-outline"
                size={15}
                color="#9CA3AF"
              />
              <Text className="text-[11px] font-semibold tracking-wider text-[#9CA3AF]">
                REVIEW YOUR REQUEST
              </Text>
            </View>

            <Text className="text-[11px] text-[#6B7280]">
              Confirming submits this pickup — please double-check the details.
            </Text>

            <View className="self-start bg-[#EAF7EE] px-2.5 py-1 rounded-full">
              <Text className="text-[11px] font-medium text-[#2E9E5B]">
                +{summary.estimatedPoints} points estimated
              </Text>
            </View>
          </View>

          {/* Pickup Details Grid (Row Gap 9px) */}
          <View className="gap-[9px]">
            <Text className="text-[14px] font-semibold text-[#111827] mb-0.5">
              Pickup details
            </Text>

            {/* Row 1: Date & Zone */}
            <View className="flex-row gap-[9px]">
              <View className="flex-1 bg-[#FAFAFA] rounded-[10px] p-3 gap-1">
                <Text className="text-[9px] font-semibold tracking-wider text-[#9CA3AF]">
                  DATE
                </Text>
                <Text className="text-[13px] font-medium text-[#111827]">
                  {summary.date}
                </Text>
              </View>

              <View className="flex-1 bg-[#FAFAFA] rounded-[10px] p-3 gap-1">
                <Text className="text-[9px] font-semibold tracking-wider text-[#9CA3AF]">
                  ZONE
                </Text>
                <Text className="text-[13px] font-medium text-[#111827]">
                  {summary.zone}
                </Text>
              </View>
            </View>

            {/* Row 2: Address & Sacks */}
            <View className="flex-row gap-[9px]">
              <View className="flex-1 bg-[#FAFAFA] rounded-[10px] p-3 gap-1">
                <Text className="text-[9px] font-semibold tracking-wider text-[#9CA3AF]">
                  ADDRESS
                </Text>
                <Text className="text-[13px] font-medium leading-[18px] text-[#111827]">
                  {summary.address}
                </Text>
              </View>

              <View className="flex-1 bg-[#FAFAFA] rounded-[10px] p-3 gap-1">
                <Text className="text-[9px] font-semibold tracking-wider text-[#9CA3AF]">
                  SACKS
                </Text>
                <Text className="text-[13px] font-medium text-[#111827]">
                  {summary.sacksLabel}
                </Text>
              </View>
            </View>

            {/* Row 3: Notes */}
            {summary.notes ? (
              <View className="bg-[#FAFAFA] rounded-[10px] p-3 gap-1">
                <Text className="text-[9px] font-semibold tracking-wider text-[#9CA3AF]">
                  NOTES
                </Text>
                <Text className="text-[13px] font-medium leading-[18px] text-[#111827]">
                  {summary.notes}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Info Banners (#FFC889 at 10% opacity, Radius 10px) */}
        <View className="gap-2.5">
          <View className="flex-row items-start bg-[#FFC889]/15 rounded-[10px] py-[8px] pl-[10px] pr-[23px] gap-2">
            <Ionicons
              name="information-circle-outline"
              size={16}
              color="#D97706"
              style={{ marginTop: 1 }}
            />
            <Text className="flex-1 text-[11px] leading-[16px] text-[#D97706]">
              Points will be awarded after your agent verifies the weight and
              quality of your plastics.
            </Text>
          </View>

          <View className="flex-row items-start bg-[#FFC889]/15 rounded-[10px] py-[8px] pl-[10px] pr-[23px] gap-2">
            <Ionicons
              name="information-circle-outline"
              size={16}
              color="#D97706"
              style={{ marginTop: 1 }}
            />
            <Text className="flex-1 text-[11px] leading-[16px] text-[#D97706]">
              By confirming, an agent will be assigned for this pickup and you
              will be notified once they are on their way.
            </Text>
          </View>
        </View>

        {/* Bottom Action Row */}
        <View className="flex-row items-center gap-3 pt-1">
          <Pressable
            onPress={onEdit}
            className="w-[120px] h-[44px] flex-row items-center justify-center bg-[#F9FAFB] border border-[#E9E9E9] rounded-[30px] gap-2 active:opacity-80"
          >
            <Feather name="edit-2" size={14} color="#4B5563" />
            <Text className="text-[14px] font-medium text-[#374151]">Edit</Text>
          </Pressable>

          <Pressable
            onPress={handleConfirm}
            className="flex-1 h-[44px] flex-row items-center justify-center bg-[#38A158] rounded-[30px] gap-2 active:opacity-85"
          >
            <Ionicons name="checkmark" size={18} color="#FFFFFF" />
            <Text className="text-[14px] font-semibold text-white">
              Confirm Request
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Pickup Requested Confirmation Sheet */}
      <Modal
        visible={showSuccessModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View className="flex-1 bg-black/40 justify-end">
          <View className="bg-white rounded-t-[28px] px-6 pt-8 pb-10 items-center gap-5">
            <View className="w-[72px] h-[72px] rounded-full bg-[#EAF7EE] items-center justify-center">
              <View className="w-[54px] h-[54px] rounded-full bg-[#22C55E] items-center justify-center">
                <Ionicons name="checkmark" size={30} color="#FFFFFF" />
              </View>
            </View>

            <View className="items-center gap-1.5">
              <Text className="text-[20px] font-semibold text-[#111827]">
                Pickup requested
              </Text>
              <Text className="text-[13px] text-[#6B7280] text-center">
                Your request has been sent to your zone agent.
              </Text>
            </View>

            <View className="w-full gap-3 pt-2">
              <Pressable
                onPress={() => {
                  setShowSuccessModal(false);
                  onTrackPickup?.();
                }}
                className="w-full h-[48px] flex-row items-center justify-center bg-[#38A158] rounded-full gap-1.5 active:opacity-85"
              >
                <Text className="text-[15px] font-semibold text-white">
                  Track Pickup
                </Text>
                <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
              </Pressable>

              <Pressable
                onPress={() => {
                  setShowSuccessModal(false);
                  onBackToHome?.();
                }}
                className="w-full py-2.5 items-center justify-center active:opacity-70"
              >
                <Text className="text-[14px] font-medium text-[#4B5563]">
                  Back to home
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
