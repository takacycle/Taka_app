import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";

type PickupStatus = "Scheduled" | "In Transit" | "Completed" | "Cancelled";

type PickupItem = {
  id: string;
  code: string;
  date: string;
  time: string;
  location: string;
  status: PickupStatus;
  badgeLabel: string;
};

const TABS: PickupStatus[] = [
  "Scheduled",
  "In Transit",
  "Completed",
  "Cancelled",
];

const INITIAL_PICKUPS: PickupItem[] = [
  {
    id: "1",
    code: "PKP-2841",
    date: "Tue, 14 Jul",
    time: "10:30 AM",
    location: "Kakumdo Estate, Blk 21",
    status: "Scheduled",
    badgeLabel: "Schedule",
  },
];

const STATUS_STYLES: Record<
  PickupStatus,
  { bg: string; dot: string; text: string }
> = {
  Scheduled: {
    bg: "bg-[#EFF6FF]",
    dot: "bg-[#3B82F6]",
    text: "text-[#3B82F6]",
  },
  "In Transit": {
    bg: "bg-[#FFF7ED]",
    dot: "bg-[#F97316]",
    text: "text-[#F97316]",
  },
  Completed: {
    bg: "bg-[#ECFDF5]",
    dot: "bg-[#2E9E5B]",
    text: "text-[#2E9E5B]",
  },
  Cancelled: {
    bg: "bg-[#FEF2F2]",
    dot: "bg-[#EF4444]",
    text: "text-[#EF4444]",
  },
};

export default function PickupsScreen({
  onRequestPickup,
  onSelectPickup,
}: {
  onRequestPickup?: () => void;
  onSelectPickup?: (pickup: PickupItem) => void;
}) {
  const [activeTab, setActiveTab] = useState<PickupStatus>("Scheduled");

  const filteredPickups = INITIAL_PICKUPS.filter(
    (item) => item.status === activeTab
  );

  return (
    <SafeAreaView className="flex-1 bg-[#F9FAFB]" edges={["top"]}>
      {/* Top Header */}
      <View className="bg-white pt-3 pb-4 items-center justify-center">
        <Text className="text-[18px] font-semibold text-[#111827]">
          My Pickups
        </Text>
      </View>

      {/* Main Content */}
      <ScrollView
        className="flex-1"
        contentContainerClassName="pt-4 pb-10"
        showsVerticalScrollIndicator={false}
      >
        {/* Sub-header Row (Left/Right 20px) */}
        <View className="flex-row items-center justify-between px-[20px] mb-4">
          <Text className="text-[15px] font-medium text-[#111827]">
            Your Takacycle Pickups
          </Text>

          <Pressable
            onPress={onRequestPickup}
            className="flex-row items-center bg-[#38A158] h-[32px] px-4 rounded-full gap-1.5 active:opacity-85"
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text className="text-[13px] font-semibold text-white">
              Request
            </Text>
          </Pressable>
        </View>

        {/* Filter Tabs (Horizontal Scroll so it never clips on smaller screens) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-[20px] mb-5"
        >
          <View className="flex-row items-center bg-white rounded-[26px] p-[6px] gap-[1px]">
            {TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <Pressable
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  className={`rounded-[26px] py-[6px] px-[16px] ${
                    isActive ? "bg-[#F8FAFC]" : "bg-transparent"
                  }`}
                >
                  <Text
                    className={`text-[13px] ${
                      isActive
                        ? "font-semibold text-[#2E9E5B]"
                        : "font-medium text-[#4B5563]"
                    }`}
                  >
                    {tab}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {/* Pickup Cards List */}
        <View className="px-[20px] gap-4">
          {filteredPickups.length > 0 ? (
            filteredPickups.map((item) => {
              const badge = STATUS_STYLES[item.status];
              return (
                <Pressable
                  key={item.id}
                  onPress={() => onSelectPickup?.(item)}
                  className="bg-white rounded-[14px] p-[16px] gap-[14px]"
                >
                  {/* Top Row: Icon + Code/Date + Status Pill */}
                  <View className="flex-row items-center justify-between gap-2">
                    <View className="flex-row items-center gap-3 flex-1">
                      <View className="w-[50px] h-[50px] rounded-full bg-[#EAF7EE] items-center justify-center">
                        <Feather name="box" size={22} color="#2E9E5B" />
                      </View>

                      <View className="flex-1 gap-1">
                        <Text className="text-[16px] font-semibold text-[#111827]">
                          {item.code}
                        </Text>
                        <Text className="text-[12px] text-[#6B7280]">
                          {item.date}  •  {item.time}
                        </Text>
                      </View>
                    </View>

                    {/* Status Badge */}
                    <View
                      className={`flex-row items-center px-3 py-1.5 rounded-full gap-1.5 ${badge.bg}`}
                    >
                      <View className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                      <Text className={`text-[12px] font-medium ${badge.text}`}>
                        {item.badgeLabel}
                      </Text>
                    </View>
                  </View>

                  {/* Bottom Location Pill (Radius 30px, Padding 8px 10px, Fill #FAFAFA) */}
                  <View className="flex-row items-center justify-between bg-[#FAFAFA] rounded-[30px] py-[8px] px-[10px]">
                    <View className="flex-row items-center gap-2 flex-1">
                      <Ionicons
                        name="location-outline"
                        size={16}
                        color="#2E9E5B"
                      />
                      <Text
                        className="text-[13px] text-[#374151] flex-1"
                        numberOfLines={1}
                      >
                        {item.location}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color="#2E9E5B"
                    />
                  </View>
                </Pressable>
              );
            })
          ) : (
            <View className="bg-white rounded-[14px] p-8 items-center justify-center">
              <Text className="text-[14px] text-[#6B7280]">
                No {activeTab.toLowerCase()} pickups yet.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
