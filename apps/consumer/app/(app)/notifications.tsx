import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";

type NotificationItem = {
  id: string;
  title: string;
  description: string;
  time: string;
  type: "location" | "pickup" | "challenge";
  unread: boolean;
};

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "1",
    title: "The rider is at your location",
    description: "The rider, Kofi Manu, is here to pick up your plastic waste",
    time: "2 min ago",
    type: "location",
    unread: true,
  },
  {
    id: "2",
    title: "Pick up completed",
    description: "Your pick up has been successfully completed",
    time: "10 min ago",
    type: "pickup",
    unread: true,
  },
  {
    id: "3",
    title: "Join the new challenge",
    description:
      "There's a new challenge near you. Join to compete and save the earth.",
    time: "2 hr ago",
    type: "challenge",
    unread: false,
  },
];

export default function NotificationsScreen({
  onBack,
}: {
  onBack?: () => void;
}) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );

  const handleMarkAllRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, unread: false }))
    );
  };

  const renderIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "location":
        return (
          <View className="w-11 h-11 rounded-full bg-[#EAF7EE] items-center justify-center">
            <Ionicons name="location-outline" size={22} color="#2E9E5B" />
          </View>
        );
      case "pickup":
        return (
          <View className="w-11 h-11 rounded-full bg-[#FFF3E6] items-center justify-center">
            <MaterialCommunityIcons
              name="truck-outline"
              size={22}
              color="#E68A2E"
            />
          </View>
        );
      case "challenge":
        return (
          <View className="w-11 h-11 rounded-full bg-[#EAF7EE] items-center justify-center">
            <Ionicons name="people-outline" size={22} color="#2E9E5B" />
          </View>
        );
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-[12px] pt-3 pb-5">
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          className="w-8 h-8 items-start justify-center"
        >
          <Ionicons name="chevron-back" size={24} color="#111827" />
        </Pressable>

        <Text className="text-[18px] font-semibold text-[#111827]">
          Notifications
        </Text>

        <Pressable onPress={handleMarkAllRead} hitSlop={8}>
          <Text className="text-[13px] font-medium text-[#2E9E5B]">
            Mark all read
          </Text>
        </Pressable>
      </View>

      {/* Notification List (Left/Right 20px, Vertical Gap 14px) */}
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-[20px] pb-8 gap-[14px]"
        showsVerticalScrollIndicator={false}
      >
        {notifications.map((item, index) => (
          <View key={item.id} className="gap-[14px]">
            {/* Card: Padding 10px, Radius 14px, Fill #FAFAFA when unread */}
            <Pressable
              onPress={() =>
                setNotifications((prev) =>
                  prev.map((n) =>
                    n.id === item.id ? { ...n, unread: false } : n
                  )
                )
              }
              className={`flex-row items-start p-[10px] rounded-[14px] gap-3 ${
                item.unread ? "bg-[#FAFAFA]" : "bg-white"
              }`}
            >
              {/* Left Icon */}
              {renderIcon(item.type)}

              {/* Right Content: flex-1 is required so text wraps instead of overflowing */}
              <View className="flex-1 gap-1">
                <View className="flex-row items-center justify-between gap-2">
                  <Text
                    className="flex-1 text-[14px] font-semibold text-[#111827]"
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Text className="text-[11px] text-[#9CA3AF]">
                    {item.time}
                  </Text>
                </View>

                <Text className="text-[13px] leading-[18px] text-[#6B7280]">
                  {item.description}
                </Text>
              </View>
            </Pressable>

            {/* Divider Line (Line 19 / Line 20 from Figma) */}
            {index < notifications.length - 1 && (
              <View className="h-[1px] bg-[#F0F0F0] w-full" />
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
