/**
 * Intro group: onboarding pager + get-started. Only reachable before the
 * onboarding-completed flag is set (returning users skip to get-started
 * or straight home — see app/index.tsx routing).
 */
import { Stack } from "expo-router";
import { colors } from "../../lib/theme";

export default function IntroLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="get-started" />
    </Stack>
  );
}
