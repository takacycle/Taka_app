/**
 * Notification Preferences (design-exports/v11/notification-prefs.png) —
 * three white toggle cards (push / SMS / email). Toggles persist through
 * lib/notification-prefs.ts only; turning push ON also runs
 * registerForPushNotifications (no-ops safely in Expo Go).
 */
import React, { useCallback, useState } from "react";
import { ScrollView, Switch,  View } from "react-native";
import { Text } from "./../../../components/ui/app-text";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../../lib/auth-context";
import { colors } from "../../../lib/theme";
import { getNotificationPrefs, setNotificationPrefs, type NotificationPrefs } from "../../../lib/notification-prefs";
import { registerForPushNotifications } from "../../../lib/push-notifications";
import { CenterHeader } from "../../../components/ui/center-header";
import { PopIn } from "../../../components/ui/pop-in";

const ROWS: Array<{ key: keyof NotificationPrefs; title: string; sub: string }> = [
  { key: "push", title: "Push notifications", sub: "Enable or disable push notifications" },
  { key: "sms", title: "SMS notifications", sub: "Enable or disable SMS notifications" },
  { key: "email", title: "Email notifications", sub: "Enable or disable email notifications" },
];

export default function NotificationPrefsScreen() {
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const [prefs, setPrefs] = useState<NotificationPrefs>({ push: false, sms: false, email: false });

  useFocusEffect(
    useCallback(() => {
      void getNotificationPrefs().then(setPrefs);
    }, []),
  );

  function handleToggle(key: keyof NotificationPrefs, value: boolean) {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    void setNotificationPrefs(next);
    if (key === "push" && value && session) {
      void registerForPushNotifications(session.user.id).catch(() => {});
    }
  }

  return (
    <View className="flex-1 bg-surface-alt">
      <CenterHeader title="Notification Preferences" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="w-full self-center max-w-[560px] px-[20px] pt-[16px] gap-[16px]" style={{ paddingBottom: insets.bottom + 24 }}>
          {ROWS.map((row, i) => (
            <PopIn key={row.key} delay={i * 60}>
              <View className="bg-surface rounded-[16px] p-[16px] flex-row items-center justify-between gap-[12px]">
                <View className="flex-1">
                  <Text className="text-[16px] font-semibold text-strong">{row.title}</Text>
                  <Text className="text-[13px] text-muted mt-[2px]">{row.sub}</Text>
                </View>
                <Switch
                  value={prefs[row.key]}
                  onValueChange={(v) => handleToggle(row.key, v)}
                  trackColor={{ false: colors.ozoneGray, true: colors.primary }}
                  thumbColor={colors.surface}
                  ios_backgroundColor={colors.ozoneGray}
                />
              </View>
            </PopIn>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
