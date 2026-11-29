/**
 * App group layout: the persistent Home/Pickups/Community/Points/Profile
 * tabs, with detail flows pushed on the enclosing stack (request pickup,
 * zone modal, tracking, support, points suite, profile suite, challenges).
 */
import { Stack } from "expo-router";

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="request-pickup" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="select-zone" options={{ presentation: "modal" }} />
      <Stack.Screen name="pickup/[id]" />
      <Stack.Screen name="support" />

      {/* Points suite */}
      <Stack.Screen name="points-history" />
      <Stack.Screen name="rewards-catalog" />
      <Stack.Screen name="reward-detail" />
      <Stack.Screen name="redemption-success" />
      <Stack.Screen name="achievements" />

      {/* Profile suite */}
      <Stack.Screen name="profile/edit" />
      <Stack.Screen name="profile/sacks" />
      <Stack.Screen name="profile/request-sacks" />
      <Stack.Screen name="profile/notification-prefs" />
      <Stack.Screen name="about" />

      {/* Community suite */}
      <Stack.Screen name="challenge/[id]" />
      <Stack.Screen name="impact" />

      {/* Pickup suite */}
      <Stack.Screen name="pickup-completion" />
    </Stack>
  );
}
