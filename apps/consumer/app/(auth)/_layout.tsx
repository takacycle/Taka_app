import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="verify" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="account-type" />
      <Stack.Screen name="collection-sack" />
    </Stack>
  );
}
