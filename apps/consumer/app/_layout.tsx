import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ActivityIndicator, View } from "react-native";
import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "../lib/auth-context";
import { hasCompletedIntro } from "../lib/onboarding-settings";

function RootNavigator() {
  const { session, profile, isLoading } = useAuth();
  const [introSeen, setIntroSeen] = useState<boolean | null>(null);

  useEffect(() => {
    void hasCompletedIntro().then(setIntroSeen);
  }, []);

  if (isLoading || introSeen === null) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  const isSignedIn = !!session;
  const hasCompletedProfile = !!profile?.fullName;
  const showIntro = !isSignedIn && !introSeen;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Splaswe shows on every cold start, then routes onward. */}
      <Stack.Screen name="index" />

      <Stack.Protected guard={showIntro}>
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
