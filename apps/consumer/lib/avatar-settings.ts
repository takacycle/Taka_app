/**
 * Chosen avatar seed — persists the user's blobatar seed ("ama-2") so any
 * screen (home header, profile, leaderboard) can re-render the exact same
 * deterministic character. Same AsyncStorage pattern as onboarding-settings.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "takacycle.avatar.seed";

export async function getAvatarSeed(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export async function saveAvatarSeed(seed: string): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, seed);
  } catch {
    // storage unavailable — non-fatal, the picker just re-asks next time
  }
}
