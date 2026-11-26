import "../global.css";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "../lib/auth-context";

function RootNavigator() {
  const { session, profile, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  const isSignedIn = !!session;
  const hasCompletedProfile = !!profile?.fullName;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Splash shows on every cold start, then routes onward. */}
      <Stack.Screen name="index" />

      {/* Intro stays available until sign-in. Do NOT guard it on the
       * intro-completed flag: returning users get sent to get-started by
       * the splash — a screen the old !introSeen guard had removed, so
       * the router had nowhere to take them (stuck splash). Which intro
       * screen opens (onboarding vs get-started) is decided by the
       * splash's own flag check, not by this guard. */}
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(intro)" />
      </Stack.Protected>

      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={isSignedIn && !hasCompletedProfile}>
        <Stack.Screen name="complete-profile" />
      </Stack.Protected>

      <Stack.Protected guard={isSignedIn && hasCompletedProfile}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
