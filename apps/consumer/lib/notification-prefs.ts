/**
 * Notification preferences — the ONLY place AsyncStorage is touched for
 * the three toggles (push / sms / email), per DESIGN_CONTRACT §6: screens
 * read and write through get/setNotificationPrefs.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";

const PREFS_KEY = "takacycle.notification.prefs";

export interface NotificationPrefs {
  push: boolean;
  sms: boolean;
  email: boolean;
}

/** Matches the v1.1 render: all three switches start OFF. */
const DEFAULTS: NotificationPrefs = { push: false, sms: false, email: false };

export async function getNotificationPrefs(): Promise<NotificationPrefs> {
  try {
    const raw = await AsyncStorage.getItem(PREFS_KEY);
    return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<NotificationPrefs>) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export async function setNotificationPrefs(prefs: NotificationPrefs): Promise<void> {
  try {
    await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // storage unavailable — toggles just reset next launch
  }
}
