import { colors } from "./../../lib/theme";
import React, { useMemo, useState } from "react";
import {
  View,
  
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Text } from "./../../components/ui/app-text";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { nextPickupDates } from "../../lib/dates";

/** Zone pickup days Tue & Fri → the next 5 real calendar options (24h notice). */
const AVAILABLE_DATES = nextPickupDates([2, 5], 5).map((d, i) => ({
  id: String(i + 1),
  day: d.weekdayLabel.toUpperCase(),
  date: String(d.dayOfMonth),
  isoDate: d.isoDate,
}));

export default function RequestPickupScreen() {
  const router = useRouter();
  const [address, setAddress] = useState("House 14, Ring Rd East, Cape Coast");
  const [selectedDateId, setSelectedDateId] = useState(AVAILABLE_DATES[0]?.id ?? "1");
  const [notes, setNotes] = useState("");

  const handleNext = () => {
    const date = AVAILABLE_DATES.find((d) => d.id === selectedDateId) ?? AVAILABLE_DATES[0];
    router.push({
      pathname: "/request-pickup-step-2",
      params: {
        address,
        dateLabel: date ? `${date.day}, ${date.date}` : "",
        dateIso: date?.isoDate ?? "",
        notes,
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

        {/* Spacer to keep title centered */}
        <View className="w-8" />
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="w-full self-center max-w-[560px] px-[20px] pt-4 pb-8 gap-[14px]"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Step Progress Card */}
          <View className="bg-surface rounded-[16px] p-4 gap-3">
            <Text className="text-[11px] font-semibold tracking-wider text-primary">
              CONFIRM DETAILS
            </Text>

            <View className="flex-row items-center">
              {/* Step 1 (Active) */}
              <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
                <Text className="text-[12px] font-semibold text-white">1</Text>
              </View>

              <View className="flex-1 h-[2px] bg-ozone mx-2" />

              {/* Step 2 */}
              <View className="w-6 h-6 rounded-full bg-surface-alt items-center justify-center">
                <Text className="text-[12px] font-medium text-muted">
                  2
                </Text>
              </View>

              <View className="flex-1 h-[2px] bg-ozone mx-2" />

              {/* Step 3 */}
              <View className="w-6 h-6 rounded-full bg-surface-alt items-center justify-center">
                <Text className="text-[12px] font-medium text-muted">
                  3
                </Text>
              </View>
            </View>
          </View>

          {/* Your Zone Card */}
          <View className="bg-surface rounded-[16px] p-4 gap-3">
            <View className="flex-row items-center gap-1.5">
              <Ionicons name="map-outline" size={14} color={colors.textMuted} />
              <Text className="text-[11px] font-semibold tracking-wider text-muted">
                YOUR ZONE
              </Text>
            </View>

            <View className="flex-row items-center justify-between gap-2">
              <Text className="text-[15px] font-semibold text-strong flex-1">
                Zone 1, Ring Rd East
              </Text>

              <Pressable
                onPress={() => router.push("/(app)/select-zone")}
                className="flex-row items-center bg-primary-soft px-3 py-1.5 rounded-full gap-1 active:opacity-80"
              >
                <Feather name="edit-2" size={12} color={colors.primary} />
                <Text className="text-[12px] font-medium text-primary">
                  Edit
                </Text>
              </Pressable>
            </View>

            <View className="bg-surface-alt rounded-[8px] px-3 py-2">
              <Text className="text-[11px] text-body">
                PICKUPS: Tuesday & Friday
              </Text>
            </View>
          </View>

          {/* Pickup Address Card */}
          <View className="bg-surface rounded-[16px] p-4 gap-3">
            <View className="flex-row items-center gap-1.5">
              <Ionicons name="location-outline" size={14} color={colors.textMuted} />
              <Text className="text-[11px] font-semibold tracking-wider text-muted">
                PICKUP ADDRESS
              </Text>
            </View>

            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Enter your pickup address"
              placeholderTextColor={colors.textMuted}
              className="bg-surface-alt border border-surface-alt rounded-[10px] px-3.5 py-3 text-[14px] text-strong"
            />

            <Pressable
              onPress={async () => {
                const { getCurrentCoordinates } = await import("../../lib/location");
                const result = await getCurrentCoordinates();
                if (result.coords) {
                  setAddress(`${result.coords.lat.toFixed(5)}, ${result.coords.lng.toFixed(5)}`);
                } else if (result.error) {
                  const warning = result.error;
                  setNotes((n) => n || warning);
                }
              }}
              className="flex-row items-center gap-1.5 self-start active:opacity-75"
            >
              <Ionicons name="locate-outline" size={15} color={colors.primary} />
              <Text className="text-[12px] font-medium text-primary">
                Use Current Location
              </Text>
            </Pressable>
          </View>

          {/* Select Date Card */}
          <View className="bg-surface rounded-[16px] p-4 gap-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-1.5">
                <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
                <Text className="text-[11px] font-semibold tracking-wider text-muted">
                  SELECT DATE
                </Text>
              </View>

              <Text className="text-[10px] font-medium text-muted">
                MIN. 24H NOTICE
              </Text>
            </View>

            {/* Date Pills Row */}
            <View className="flex-row items-center justify-between gap-2">
              {AVAILABLE_DATES.map((item) => {
                const isSelected = item.id === selectedDateId;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setSelectedDateId(item.id)}
                    className={`flex-1 items-center justify-center py-2.5 rounded-[12px] ${
                      isSelected
                        ? "bg-primary"
                        : "bg-surface-alt border border-surface-alt"
                    }`}
                  >
                    <Text
                      className={`text-[10px] font-medium mb-0.5 ${
                        isSelected ? "text-white/90" : "text-muted"
                      }`}
                    >
                      {item.day}
                    </Text>
                    <Text
                      className={`text-[16px] font-semibold ${
                        isSelected ? "text-white" : "text-strong"
                      }`}
                    >
                      {item.date}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View className="flex-row items-center gap-1.5">
              <Ionicons
                name="information-circle-outline"
                size={13}
                color={colors.textMuted}
              />
              <Text className="text-[10px] text-muted flex-1">
                ONLY YOUR ZONE&apos;S PICKUP DAYS ARE AVAILABLE
              </Text>
            </View>
          </View>

          {/* Notes for Agent Card */}
          <View className="bg-surface rounded-[16px] p-4 gap-3">
            <View className="flex-row items-center gap-1.5">
              <Ionicons
                name="document-text-outline"
                size={14}
                color={colors.textMuted}
              />
              <Text className="text-[11px] font-semibold tracking-wider text-muted">
                NOTES FOR AGENT (OPTIONAL)
              </Text>
            </View>

            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Give your agent further info..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              className="bg-surface-alt border border-surface-alt rounded-[10px] px-3.5 py-3 text-[14px] text-strong min-h-[96px]"
            />
          </View>
        </ScrollView>

        {/* Bottom CTA */}
        <View className="w-full self-center max-w-[560px] px-[20px] pt-2 pb-4 bg-surface-alt">
          <Pressable
            onPress={handleNext}
            className="flex-row items-center justify-center bg-primary h-[50px] rounded-full gap-1.5 active:opacity-85"
          >
            <Text className="text-[15px] font-semibold text-white">Next</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.surface} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
