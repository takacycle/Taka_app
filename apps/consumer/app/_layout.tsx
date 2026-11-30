import "../global.css";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ActivityIndicator, View } from "react-native";
import { useFonts } from "@expo-google-fonts/dm-sans";
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
} from "@expo-google-fonts/dm-sans";
import { AuthProvider, useAuth } from "../lib/auth-context";
import { colors } from "../lib/theme";

function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
  const { session, profile, isLoading } = useAuth();

  if (isLoading || !fontsReady) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.splashBg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const isSignedIn = !!session;
  // profile complete = name AND area collected (setup step between OTP and home)
  const hasCompletedProfile = !!profile?.fullName && !!profile?.area;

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
  const [fontsLoaded] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
  });

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigator fontsReady={fontsLoaded} />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
