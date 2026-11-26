import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";

type DateOption = {
  id: string;
  day: string;
  date: string;
};

const AVAILABLE_DATES: DateOption[] = [
  { id: "1", day: "TUE", date: "24" },
  { id: "2", day: "FRI", date: "27" },
  { id: "3", day: "TUE", date: "01" },
  { id: "4", day: "FRI", date: "04" },
  { id: "5", day: "TUE", date: "08" },
];

export default function RequestPickupScreen({
  onBack,
  onEditZone,
  onUseCurrentLocation,
  onNext,
}: {
  onBack?: () => void;
  onEditZone?: () => void;
  onUseCurrentLocation?: () => void;
  onNext?: (payload: {
    address: string;
    selectedDateId: string;
    notes: string;
  }) => void;
}) {
  const [address, setAddress] = useState("House 14, Ring Rd East, Cape Coast");
  const [selectedDateId, setSelectedDateId] = useState(AVAILABLE_DATES[0].id);
  const [notes, setNotes] = useState("");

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

        {/* Spacer to keep title centered */}
        <View className="w-8" />
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="px-[20px] pt-4 pb-8 gap-[14px]"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Step Progress Card */}
          <View className="bg-white rounded-[14px] p-4 gap-3">
            <Text className="text-[11px] font-semibold tracking-wider text-[#2E9E5B]">
              CONFIRM DETAILS
            </Text>

            <View className="flex-row items-center">
              {/* Step 1 (Active) */}
              <View className="w-6 h-6 rounded-full bg-[#38A158] items-center justify-center">
                <Text className="text-[12px] font-semibold text-white">1</Text>
              </View>

              <View className="flex-1 h-[2px] bg-[#E5E7EB] mx-2" />

              {/* Step 2 */}
              <View className="w-6 h-6 rounded-full bg-[#F3F4F6] items-center justify-center">
                <Text className="text-[12px] font-medium text-[#9CA3AF]">
                  2
                </Text>
              </View>

              <View className="flex-1 h-[2px] bg-[#E5E7EB] mx-2" />

              {/* Step 3 */}
              <View className="w-6 h-6 rounded-full bg-[#F3F4F6] items-center justify-center">
                <Text className="text-[12px] font-medium text-[#9CA3AF]">
                  3
                </Text>
              </View>
            </View>
          </View>

          {/* Your Zone Card */}
          <View className="bg-white rounded-[14px] p-4 gap-3">
            <View className="flex-row items-center gap-1.5">
              <Ionicons name="map-outline" size={14} color="#9CA3AF" />
              <Text className="text-[11px] font-semibold tracking-wider text-[#9CA3AF]">
                YOUR ZONE
              </Text>
            </View>

            <View className="flex-row items-center justify-between gap-2">
              <Text className="text-[15px] font-semibold text-[#111827] flex-1">
                Zone 1, Ring Rd East
              </Text>

              <Pressable
                onPress={onEditZone}
                className="flex-row items-center bg-[#EAF7EE] px-3 py-1.5 rounded-full gap-1 active:opacity-80"
              >
                <Feather name="edit-2" size={12} color="#2E9E5B" />
                <Text className="text-[12px] font-medium text-[#2E9E5B]">
                  Edit
                </Text>
              </Pressable>
            </View>

            <View className="bg-[#FAFAFA] rounded-[8px] px-3 py-2">
              <Text className="text-[11px] text-[#6B7280]">
                PICKUPS: Tuesday & Friday
              </Text>
            </View>
          </View>

          {/* Pickup Address Card */}
          <View className="bg-white rounded-[14px] p-4 gap-3">
            <View className="flex-row items-center gap-1.5">
              <Ionicons name="location-outline" size={14} color="#9CA3AF" />
              <Text className="text-[11px] font-semibold tracking-wider text-[#9CA3AF]">
                PICKUP ADDRESS
              </Text>
            </View>

            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Enter your pickup address"
              placeholderTextColor="#9CA3AF"
              className="bg-[#FAFAFA] border border-[#F0F0F0] rounded-[10px] px-3.5 py-3 text-[14px] text-[#111827]"
            />

            <Pressable
              onPress={onUseCurrentLocation}
              className="flex-row items-center gap-1.5 self-start active:opacity-75"
            >
              <Ionicons name="locate-outline" size={15} color="#2E9E5B" />
              <Text className="text-[12px] font-medium text-[#2E9E5B]">
                Use Current Location
              </Text>
            </Pressable>
          </View>

          {/* Select Date Card */}
          <View className="bg-white rounded-[14px] p-4 gap-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-1.5">
                <Ionicons name="calendar-outline" size={14} color="#9CA3AF" />
                <Text className="text-[11px] font-semibold tracking-wider text-[#9CA3AF]">
                  SELECT DATE
                </Text>
              </View>

              <Text className="text-[10px] font-medium text-[#9CA3AF]">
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
                        ? "bg-[#38A158]"
                        : "bg-[#FAFAFA] border border-[#F0F0F0]"
                    }`}
                  >
                    <Text
                      className={`text-[10px] font-medium mb-0.5 ${
                        isSelected ? "text-white/90" : "text-[#9CA3AF]"
                      }`}
                    >
                      {item.day}
                    </Text>
                    <Text
                      className={`text-[16px] font-semibold ${
                        isSelected ? "text-white" : "text-[#111827]"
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
                color="#9CA3AF"
              />
              <Text className="text-[10px] text-[#9CA3AF] flex-1">
                ONLY YOUR ZONE&apos;S PICKUP DAYS ARE AVAILABLE
              </Text>
            </View>
          </View>

          {/* Notes for Agent Card */}
          <View className="bg-white rounded-[14px] p-4 gap-3">
            <View className="flex-row items-center gap-1.5">
              <Ionicons
                name="document-text-outline"
                size={14}
                color="#9CA3AF"
              />
              <Text className="text-[11px] font-semibold tracking-wider text-[#9CA3AF]">
                NOTES FOR AGENT (OPTIONAL)
              </Text>
            </View>

            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Give your agent further info..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              className="bg-[#FAFAFA] border border-[#F0F0F0] rounded-[10px] px-3.5 py-3 text-[14px] text-[#111827] min-h-[96px]"
            />
          </View>
        </ScrollView>

        {/* Bottom CTA */}
        <View className="px-[20px] pt-2 pb-4 bg-[#F9FAFB]">
          <Pressable
            onPress={() => onNext?.({ address, selectedDateId, notes })}
            className="flex-row items-center justify-center bg-[#38A158] h-[50px] rounded-full gap-1.5 active:opacity-85"
          >
            <Text className="text-[15px] font-semibold text-white">Next</Text>
            <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
