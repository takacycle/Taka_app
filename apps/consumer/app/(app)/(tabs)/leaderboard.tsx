import React, { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../../lib/auth-context";
import { getZoneLeaderboard, type LeaderboardEntry, type LeaderboardWindow } from "../../../lib/leaderboard";
import { Avatar } from "../../../components/avatar";
import { colors } from "../../../lib/theme";


const MEDAL_COLOR = [colors.medalGold, colors.medalSilver, colors.medalBronze];

export default function LeaderboardScreen() {
  const { profile, session } = useAuth();
  const [window, setWindow] = useState<LeaderboardWindow>("all_time");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!profile?.zoneId) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      getZoneLeaderboard(profile.zoneId, window)
        .then(setEntries)
        .finally(() => setIsLoading(false));
    }, [profile?.zoneId, window]),
  );

  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <View className="flex-1 bg-[#F9FAFB]">
      <View className="flex-row items-center justify-between px-[12px] pt-3 pb-5 bg-white">
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          className="w-8 h-8 items-center justify-center"
        >
          <Ionicons name="chevron-back" size={24} color="#111827" />
        </Pressable>
        <Text className="text-[18px] font-semibold text-[#111827]">Community</Text>
        <View className="w-8 h-8" />
      </View>

      <View className="px-[12px] py-4 gap-3">
        <View className="flex-row items-center gap-3">
          <View className="flex-row items-center bg-[#EFF6FF] rounded-[26px] px-4 py-2 gap-1.5">
            <Text className="text-[12px] font-medium text-[#3B82F6]">My Zone</Text>
          </View>
          <Pressable
            onPress={() => setWindow((w) => (w === "all_time" ? "this_week" : "all_time"))}
            className="flex-row items-center rounded-[26px] px-4 py-2 gap-1.5 bg-transparent"
          >
            <Text className={`text-[13px] ${window === "all_time" ? "font-medium text-[#4B5563]" : "font-semibold text-[#2E9E5B]"}`}>
              {window === "all_time" ? "All Time" : "This Week"}
            </Text>
          </Pressable>
        </View>

        {!profile?.zoneId ? (
          <View className="flex-1 items-center justify-center py-20">
            <Text className="text-[14px] text-[#6B7280]">Set your zone to see your community leaderboard.</Text>
          </View>
        ) : isLoading ? (
          <ActivityIndicator className="self-center" color="#3EA35F" />
        ) : entries.length === 0 ? (
          <View className="flex-1 items-center justify-center py-20">
            <Text className="text-[14px] text-[#6B7280]">No verified pickups in your zone yet.</Text>
          </View>
        ) : (
          <FlatList
            data={rest}
            keyExtractor={(item) => item.userId}
            contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 20 }}
            ListHeaderComponent={
              <View className="flex-row justify-content-around items-center flex-end mb-4">
                {top3.map((entry, index) => (
                  <View key={entry.userId} className="items-center gap-2">
                    <View className="border-2 p-1 rounded-full items-center justify-center">
                      <Avatar userId={entry.userId} size={56} />
                    </View>
                    <Text className="text-[11px] font-semibold text-[#6B7280]">#{entry.rank}</Text>
                    <Text className="text-[12px] font-semibold text-[#111827] numberOfLines={1}">
                      {entry.fullName}
                      {entry.userId === session?.user.id ? " (You)" : ""}
                    </Text>
                    <Text className="text-[12px] font-bold text-[#111827]">{entry.totalKg.toFixed(1)} kg</Text>
                  </View>
                ))}
              </View>
            }
          />
        )}
      </View>
    </View>
  );
}
