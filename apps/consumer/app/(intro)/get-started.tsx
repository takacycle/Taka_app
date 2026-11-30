/**
 * Get Started (Figma: "Get Started") — REAL photo build.
 */
import { View,  StyleSheet, Pressable } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing, layout, type } from "../../lib/theme";
import { PhotoBackdrop } from "../../components/intro/photo-backdrop";
import { IntroTopBar } from "../../components/intro/intro-top-bar";
import { PillButton } from "../../components/ui/pill-button";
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

        {/* staggered arrival: headline → CTA → login line */}
        <PopIn>
          <Text style={styles.headline}>{"Turn your plastic into points,\nand points into power."}</Text>
        </PopIn>

        <PopIn delay={90}>
          <PillButton
            label="Get Started"
            chevron
            variant="photo"
            onPress={() => router.push("/(auth)/account-type")}
            style={styles.cta}
          />
        </PopIn>

        <PopIn delay={160}>
          <Text style={styles.loginLine}>
            Already have an account?{" "}
            <Text style={styles.loginLink} onPress={() => router.push("/(auth)/sign-in")}>
              Login
            </Text>
          </Text>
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
    textAlign: "center",
    marginBottom: spacing(8),
  },
  cta: {
    marginBottom: spacing(4),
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
