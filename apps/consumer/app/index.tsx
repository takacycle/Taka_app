/**
 * Splash screen — fully code-driven scene (no bitmap splash art, no
 * Continue button; the splash auto-advances exactly like before).
 *
 * Background: TopographicFlow (RN port of ReactDrops "Topographic Flow",
 * brand-token colors, evolving contour field). Foreground: the real brand
 * wordmark (assets/brand/logo.png) pops in centered on a morphing spring
 * and stays — the contours keep flowing behind it.
 *
 * Routing (unchanged contract): an auto-advance timer routes —
 * session+profile → (app), session → complete-profile, intro flag decides
 * onboarding vs get-started.
 */
import { useCallback, useEffect, useRef } from "react";
import { Animated, Image, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { hasCompletedIntro } from "../lib/onboarding-settings";
import { useAuth } from "../lib/auth-context";
import { colors } from "../lib/theme";
import { SPRING_POP } from "../lib/motion";
import { TopographicFlow } from "../components/intro/topographic-flow";

/* The real brand wordmark (user-supplied logo.png, 160×48). */
const logo = require("../assets/brand/logo.png");

const LOGO_SETTLE_MS = 4600; // idle auto-advance (kept from the old splash)

export default function SplashScreen() {
  const { session, profile, isLoading } = useAuth();
  const insets = useSafeAreaInsets();

  /* centered pop-in — one morphing spring */
  const logoIn = useRef(new Animated.Value(0)).current;

  const routedRef = useRef(false);
  const isLoadingRef = useRef(isLoading);
  isLoadingRef.current = isLoading;

  const go = useCallback(async () => {
    if (routedRef.current) return;
    routedRef.current = true;
    const seenIntro = await hasCompletedIntro();
    if (session && profile?.fullName && profile?.area) {
      router.replace("/(app)");
    } else if (session) {
      router.replace("/complete-profile");
    } else if (!seenIntro) {
      router.replace("/(intro)/onboarding");
    } else {
      router.replace("/(intro)/get-started");
    }
  }, [session, profile?.fullName, profile?.area]);

  /* entrance */
  useEffect(() => {
    Animated.spring(logoIn, { ...SPRING_POP, toValue: 1, useNativeDriver: true }).start();
  }, [logoIn]);

  /* auto-advance (waits for the auth context to finish resolving) */
  useEffect(() => {
    let alive = true;
    let retry: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      if (!alive || routedRef.current) return;
      if (isLoadingRef.current) {
        retry = setTimeout(tick, 400);
        return;
      }
      void go();
    };
    const timer = setTimeout(tick, LOGO_SETTLE_MS);
    return () => {
      alive = false;
      clearTimeout(timer);
      if (retry) clearTimeout(retry);
    };
  }, [go]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* animated topographic contour field — brand tokens */}
      <TopographicFlow
        scale={480}
        density={5}
        speed={1.5}
        distortion={2.4}
        lineWidth={1}
        dashLength={7}
        dashGap={8}
        seed={42}
        lineColor={colors.primaryDark}
        accentColor={colors.primary}
        backgroundColor={colors.splashBg}
      />

      {/* the real wordmark, centered, morphs in and stays */}
      <View style={styles.logoWrap} pointerEvents="none">
        <Animated.View
          style={{
            opacity: logoIn,
            transform: [
              { scale: logoIn.interpolate({ inputRange: [0, 1], outputRange: [0.72, 1] }) },
            ],
          }}
        >
          <Image source={logo} style={{ width: 180, height: 180, resizeMode: "contain" }} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.splashBg,
  },
  logoWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
