/**
 * Splash screen (Figma: "Splash Screen").
 *
 * Light-green tiled watermark background + centered leaf-t logo mark.
 * Shows once on every cold start, then routes onward: returning users
 * (intro flag + session) go straight home; otherwise through the onboarding
 * flow (intro → get-started → auth).
 *
 * Real brand art: logo mark + wallpaper tile extracted from the Figma
 * renders (assets/intro/*). Crisp vector logo swaps in when exported.
 */
import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ImageBackground } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { hasCompletedIntro } from "../lib/onboarding-settings";
import { useAuth } from "../lib/auth-context";
import { colors } from "../lib/theme";
import { LogoMark } from "../components/brand-art";

const SPLASH_MS = 1600;

/* Watermark tiles — rows of the leaf-t glyph, staggered like the Figma bg. */
const WATERMARK_ROWS: number[][] = [
  [0, 1, 2, 3, 4, 5, 6, 7],
  [0, 1, 2, 3, 4, 5, 6],
  [0, 1, 2, 3, 4, 5, 6, 7],
  [0, 1, 2, 3, 4, 5, 6],
  [0, 1, 2, 3, 4, 5, 6, 7],
  [0, 1, 2, 3, 4, 5, 6],
];

export default function SplashScreen() {
  const { session, profile, isLoading } = useAuth();
  const insets = useSafeAreaInsets();
  const [elapsed, setElapsed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setElapsed(true), SPLASH_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!elapsed || isLoading) return;
    (async () => {
      const seenIntro = await hasCompletedIntro();
      if (session && profile?.fullName) {
        router.replace("/(app)");
      } else if (session) {
        router.replace("/complete-profile");
      } else if (!seenIntro) {
        router.replace("/(intro)/onboarding");
      } else {
        router.replace("/(intro)/get-started");
      }
    })();
  }, [elapsed, isLoading, session, profile?.fullName]);

  return (
    <View style={[styles.bg, { paddingTop: insets.top }]}>
      {/* real wallpaper tile, repeat mode */}
      <View pointerEvents="none" style={styles.watermark}>
        <ImageBackground
          source={require("../assets/intro/splash-tile.png")}
          style={StyleSheet.absoluteFill}
          imageStyle={{ resizeMode: "repeat" }}
        />
      </View>
      <View style={styles.logoWrap}>
        <LogoMark size={210} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: colors.splashBg,
  },
  watermark: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  logoWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
