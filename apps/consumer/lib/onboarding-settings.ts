/**
 * Onboarding seen-flag — persists whether the user has completed the
 * intro flow (splash → onboarding 01–03 → get-started). Returning users
 * skip straight to auth or the app (decision: show once, then skip).
 */
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "takacycle.onboarding.completed";

export async function hasCompletedIntro(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(KEY)) === "1";
  } catch {
    return false;
  }
}

export async function markIntroComplete(): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, "1");
  } catch {
    // storage unavailable — non-fatal, onboarding just replays next launch
  }
}
