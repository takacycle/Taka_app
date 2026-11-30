/**
 * Notifications page (Figma: notifications.png — design-exports/v11).
 * Read-state lives in lib/notifications (same store as the home bell dot),
 * so marking read here clears the bell badge in the same tick.
 */
import React, { useCallback, useState } from "react";
import { Pressable, ScrollView,  View } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { colors } from "../../lib/theme";
import {
  getNotifs, markAllRead, markRead, subscribeNotifs,
  KIND_STYLE, type Notif,
} from "../../lib/notifications";

type NotifRow = Notif & { unread: boolean };

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState<NotifRow[]>([]);

  const refresh = useCallback(() => {
    void getNotifs().then(setNotifications);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
      return subscribeNotifs(refresh);
    }, [refresh]),
  );

  const handleMarkAllRead = () => void markAllRead();

  return (
    <SafeAreaView className="flex-1 bg-surface" edges={["top"]}>
      {/* Header: back circle + centered title + green "Mark all read" */}
      <View className="flex-row items-center justify-between px-[12px] pt-3 pb-5">
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          className="w-[36px] h-[36px] items-center justify-center rounded-full bg-surface-alt"
        >
          <Ionicons name="chevron-back" size={20} color={colors.textStrong} />
        </Pressable>

        <Text className="text-[18px] font-semibold text-strong">Notifications</Text>

        <Pressable onPress={handleMarkAllRead} hitSlop={8}>
          <Text className="text-[13px] font-medium text-primary">Mark all read</Text>
        </Pressable>
      </View>

      {/* Feed: flat rows with hairline dividers between them (Figma frame
       * 1171279007 — gap 14, rows separated by a line, no card borders).
       * Unread rows keep the soft surface-alt fill. */}
      <ScrollView
        className="flex-1"
        contentContainerClassName="w-full self-center max-w-[560px] px-[20px]"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {notifications.length === 0 && (
          <Text className="mt-10 text-center text-[13px] text-muted">
            You're all caught up.
          </Text>
        )}
        {notifications.map((item, index) => {
          const style = KIND_STYLE[item.kind];
          const Icon = style.Icon;
          return (
            <View key={item.id}>
              {index > 0 && <View className="h-px bg-ozone" />}
              <Pressable
                onPress={() => void markRead(item.id)}
                className={`flex-row items-start py-[14px] gap-3 ${
                  item.unread ? "bg-surface-alt" : "bg-surface"
                }`}
              >
                <View
                  className="w-[44px] h-[44px] rounded-full items-center justify-center"
                  style={{ backgroundColor: style.bg }}
                >
                  <Icon color={style.fg} size={22} />
                </View>

                <View className="flex-1 gap-1">
                  <View className="flex-row items-center justify-between gap-2">
                    <Text className="flex-1 text-[15px] font-semibold text-strong" numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text className="text-[11px] text-muted">{item.time}</Text>
                  </View>
                  <Text className="text-[13px] leading-[18px] text-body">{item.body}</Text>
                </View>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
