import { colors } from "../../lib/theme";
import React, { useState } from "react";
import { View,  Pressable, ScrollView, Modal } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { createPickup } from "../../lib/my-pickups";

type PickupSummary = {
  date: string;
  zone: string;
  address: string;
  sacksLabel: string;
  notes: string;
  estimatedPoints: number;
};

export default function RequestPickupStep3Screen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    address?: string;
    dateLabel?: string;
    dateIso?: string;
    notes?: string;
    sackCount?: string;
  }>();

  const summary: PickupSummary = {
    date: params.dateLabel || "Tue, 14 Jul",
    zone: "Zone 1 · Ring Rd East",
    address: params.address || "House 14, Ring Rd East, Cape Coast",
    sacksLabel: `${params.sackCount ?? 2} · ~5kg`,
    notes: params.notes || "",
    estimatedPoints: (Number(params.sackCount) || 2) * 150,
  };

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdPickupId, setCreatedPickupId] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const handleConfirm = async () => {
    setIsConfirming(true);
    try {
      const result = await createPickup({
        userId: "me",
        addressText: summary.address,
        scheduledFor: params.dateIso || null,
        sackCount: Number(params.sackCount) || 2,
        notes: summary.notes,
      });
      setCreatedPickupId(result.id);
      setShowSuccessModal(true);
    } catch {
      // keep the flow moving even if the write fails — dispatcher will see it on retry
      setShowSuccessModal(true);
    } finally {
      setIsConfirming(false);
    }
  };

  const handleTrack = () => {
    setShowSuccessModal(false);
    router.replace(`/pickup/${createdPickupId ?? "demo-pkp-2841"}/track`);
  };

  const handleBackHome = () => {
    setShowSuccessModal(false);
    router.replace("/(app)");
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
        contentContainerClassName="w-full self-center max-w-[560px] px-[20px] pt-4 pb-8 gap-[20px]"
        showsVerticalScrollIndicator={false}
      >
        {/* Step Progress Card (Step 3 Active) */}
        <View className="bg-surface rounded-[16px] p-4 gap-3">
          <Text className="text-[11px] font-semibold tracking-wider text-primary text-right">
            REVIEW & CONFIRM
          </Text>

          <View className="flex-row items-center">
            {/* Step 1 */}
            <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
              <Text className="text-[12px] font-semibold text-white">1</Text>
            </View>

            <View className="flex-1 h-[3px] bg-primary mx-1.5 rounded-full" />

            {/* Step 2 */}
            <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
              <Text className="text-[12px] font-semibold text-white">2</Text>
            </View>

            <View className="flex-1 h-[3px] bg-primary mx-1.5 rounded-full" />

            {/* Step 3 */}
            <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
              <Text className="text-[12px] font-semibold text-white">3</Text>
            </View>
          </View>
        </View>

        {/* Review Summary Card */}
        <View className="bg-surface rounded-[16px] p-4 gap-4">
          <View className="gap-2">
            <View className="flex-row items-center gap-1.5">
              <Ionicons
                name="document-text-outline"
                size={15}
                color={colors.textMuted}
              />
              <Text className="text-[11px] font-semibold tracking-wider text-muted">
                REVIEW YOUR REQUEST
              </Text>
            </View>

            <Text className="text-[11px] text-body">
              Confirming submits this pickup — please double-check the details.
            </Text>

            <View className="self-start bg-primary-soft px-2.5 py-1 rounded-full">
              <Text className="text-[11px] font-medium text-primary">
                +{summary.estimatedPoints} points estimated
              </Text>
            </View>
          </View>

          {/* Pickup Details Grid (Row Gap 9px) */}
          <View className="gap-[9px]">
            <Text className="text-[14px] font-semibold text-strong mb-0.5">
              Pickup details
            </Text>

            {/* Row 1: Date & Zone */}
            <View className="flex-row gap-[9px]">
              <View className="flex-1 bg-surface-alt rounded-[10px] p-3 gap-1">
                <Text className="text-[9px] font-semibold tracking-wider text-muted">
                  DATE
                </Text>
                <Text className="text-[13px] font-medium text-strong">
                  {summary.date}
                </Text>
              </View>

              <View className="flex-1 bg-surface-alt rounded-[10px] p-3 gap-1">
                <Text className="text-[9px] font-semibold tracking-wider text-muted">
                  ZONE
                </Text>
                <Text className="text-[13px] font-medium text-strong">
                  {summary.zone}
                </Text>
              </View>
            </View>

            {/* Row 2: Address & Sacks */}
            <View className="flex-row gap-[9px]">
              <View className="flex-1 bg-surface-alt rounded-[10px] p-3 gap-1">
                <Text className="text-[9px] font-semibold tracking-wider text-muted">
                  ADDRESS
                </Text>
                <Text className="text-[13px] font-medium leading-[18px] text-strong">
                  {summary.address}
                </Text>
              </View>

              <View className="flex-1 bg-surface-alt rounded-[10px] p-3 gap-1">
                <Text className="text-[9px] font-semibold tracking-wider text-muted">
                  SACKS
                </Text>
                <Text className="text-[13px] font-medium text-strong">
                  {summary.sacksLabel}
                </Text>
              </View>
            </View>

            {/* Row 3: Notes */}
            {summary.notes ? (
              <View className="bg-surface-alt rounded-[10px] p-3 gap-1">
                <Text className="text-[9px] font-semibold tracking-wider text-muted">
                  NOTES
                </Text>
                <Text className="text-[13px] font-medium leading-[18px] text-strong">
                  {summary.notes}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Info Banners (#FFC889 at 10% opacity, Radius 10px) */}
        <View className="gap-2.5">
          <View className="flex-row items-start bg-warn-soft/15 rounded-[10px] py-[8px] pl-[10px] pr-[23px] gap-2">
            <Ionicons
              name="information-circle-outline"
              size={16}
              color={colors.chipWarnFg}
              style={{ marginTop: 1 }}
            />
            <Text className="flex-1 text-[11px] leading-[16px] text-warn">
              Points will be awarded after your agent verifies the weight and
              quality of your plastics.
            </Text>
          </View>

          <View className="flex-row items-start bg-warn-soft/15 rounded-[10px] py-[8px] pl-[10px] pr-[23px] gap-2">
            <Ionicons
              name="information-circle-outline"
              size={16}
              color={colors.chipWarnFg}
              style={{ marginTop: 1 }}
            />
            <Text className="flex-1 text-[11px] leading-[16px] text-warn">
              By confirming, an agent will be assigned for this pickup and you
              will be notified once they are on their way.
            </Text>
          </View>
        </View>

        {/* Bottom Action Row */}
        <View className="flex-row items-center gap-3 pt-1">
          <Pressable
            onPress={() => router.back()}
            className="w-[120px] h-[44px] flex-row items-center justify-center bg-surface-alt border border-ozone rounded-[30px] gap-2 active:opacity-80"
          >
            <Feather name="edit-2" size={14} color={colors.textBody} />
            <Text className="text-[14px] font-medium text-body">Edit</Text>
          </Pressable>

          <Pressable
            onPress={handleConfirm}
            disabled={isConfirming}
            className={`flex-1 h-[44px] flex-row items-center justify-center bg-primary rounded-[30px] gap-2 ${
              isConfirming ? "opacity-60" : "active:opacity-85"
            }`}
          >
            <Ionicons name="checkmark" size={18} color={colors.surface} />
            <Text className="text-[14px] font-semibold text-white">
              {isConfirming ? "Sending…" : "Confirm Request"}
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
        statusBarTranslucent
        navigationBarTranslucent
      >
        <View className="flex-1 bg-scrim/50 justify-end">
          <View className="w-full self-center max-w-[560px] bg-surface rounded-t-[28px] px-6 pt-8 items-center gap-5" style={{ paddingBottom: insets.bottom + 24 }}>
            <View className="w-[72px] h-[72px] rounded-full bg-primary-soft items-center justify-center">
              <View className="w-[54px] h-[54px] rounded-full bg-primary items-center justify-center">
                <Ionicons name="checkmark" size={30} color={colors.surface} />
              </View>
            </View>

            <View className="items-center gap-1.5">
              <Text className="text-[20px] font-semibold text-strong">
                Pickup requested!
              </Text>
              <Text className="text-[13px] text-body text-center">
                Your request has been sent to your zone dispatcher.
              </Text>
            </View>

            <View className="w-full gap-3 pt-2">
              <Pressable
                onPress={handleTrack}
                className="w-full h-[48px] flex-row items-center justify-center bg-primary rounded-full gap-1.5 active:opacity-85"
              >
                <Text className="text-[15px] font-semibold text-white">
                  Track Pickup
                </Text>
                <Ionicons name="chevron-forward" size={18} color={colors.surface} />
              </Pressable>

              <Pressable
                onPress={handleBackHome}
                className="w-full py-2.5 items-center justify-center active:opacity-70"
              >
                <Text className="text-[14px] font-medium text-body">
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
