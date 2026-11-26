/**
 * App group layout: the persistent Home/Pickups/Community/Points/Profile
 * tabs, with detail flows pushed on the enclosing stack (request pickup,
 * zone modal, tracking, support).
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
    </Stack>
  );
}
