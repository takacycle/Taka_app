/**
 * Get Started (Figma: "Get Started") — full-bleed tinted photo, centered
 * headline, white pill CTA, login link.
 */
import { Pressable, StyleSheet, Text as RNText, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing, type } from "../../lib/theme";
import { PhotoBackdrop } from "../../components/intro/photo-backdrop";
import { IntroTopBar } from "../../components/intro/intro-top-bar";
import { PopIn } from "../../components/ui/pop-in";

export default function GetStarted() {
  const insets = useSafeAreaInsets();

  return (
    <PhotoBackdrop source={require("../../assets/intro/get-started.jpg")}>
      <View
        style={[
          styles.chrome,
          {
            position: "absolute",
            top: insets.top,
            bottom: insets.bottom + spacing(6),
            left: 0,
            right: 0,
          },
        ]}
      >
        <IntroTopBar />

        <View style={{ flex: 1 }} />

        <PopIn>
          <RNText style={styles.headline}>{"Turn your plastic into points,\nand points into power."}</RNText>
        </PopIn>

        <PopIn delay={90}>
          <Pressable
            onPress={() => router.push("/(auth)/account-type")}
            style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
          >
            <RNText style={styles.ctaLabel}>Get Started</RNText>
            <Ionicons name="chevron-forward" size={20} color={colors.primary} />
          </Pressable>
        </PopIn>

        <PopIn delay={160}>
          <RNText style={styles.loginLine}>
            Already have an account?{" "}
            <RNText style={styles.loginLink} onPress={() => router.push("/(auth)/sign-in")}>
              Login
            </RNText>
          </RNText>
        </PopIn>
      </View>
    </PhotoBackdrop>
  );
}

const styles = StyleSheet.create({
  chrome: {
    flex: 1,
    paddingHorizontal: 24,
  },
  headline: {
    ...type.heroOnPhoto,
    fontSize: 28,
    lineHeight: 36,
    textAlign: "center",
    marginBottom: spacing(8),
  },
  cta: {
    height: 52,
    borderRadius: 999,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    columnGap: 10,
    marginBottom: spacing(4),
    shadowColor: colors.scrim,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 8,
  },
  ctaPressed: {
    opacity: 0.85,
  },
  ctaLabel: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: "600",
    fontFamily: "DMSans_600SemiBold",
  },
  loginLine: {
    ...type.bodyOnPhoto,
    textAlign: "center",
  },
  loginLink: {
    color: colors.accentHighlight,
    fontWeight: "600",
  },
});
