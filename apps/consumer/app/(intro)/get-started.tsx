/**
 * Get Started (Figma: "Get Started") — full-bleed tinted photo, centered
 * headline, white pill CTA, login link.
 *
 * Styled with NativeWind classes on purpose: the previous external
 * StyleSheet + PopIn + style-function combination silently failed on
 * device twice, so the CTA is deliberately plain className styling.
 */
import { Pressable, Text as RNText, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../lib/theme";
import { PhotoBackdrop } from "../../components/intro/photo-backdrop";
import { IntroTopBar } from "../../components/intro/intro-top-bar";
import { Text } from "../../components/ui/app-text";

export default function GetStarted() {
  const insets = useSafeAreaInsets();

  return (
    <PhotoBackdrop source={require("../../assets/intro/get-started-photo.jpg")}>
      <View
        className="flex-1 px-[24px]"
        style={{
          position: "absolute",
          top: insets.top,
          bottom: insets.bottom + 24,
          left: 0,
          right: 0,
        }}
      >
        <IntroTopBar />

        <View className="flex-1" />

        <Text className="w-full self-center max-w-[560px] text-center text-[28px] leading-[36px] font-bold text-on-photo mb-[32px]">
          {"Turn your plastic into points,\nand points into power."}
        </Text>

        <Pressable
          onPress={() => router.push("/(auth)/account-type")}
          className="w-full self-center max-w-[560px] h-[52px] rounded-full bg-surface flex-row items-center justify-center gap-[10px] mb-[16px] active:opacity-80"
          accessibilityRole="button"
          accessibilityLabel="Get started"
        >
          <Text className="text-[17px] font-semibold text-primary">Get Started</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.primary} />
        </Pressable>

        <Text className="w-full self-center max-w-[560px] text-center text-[16px] text-on-photo">
          Already have an account?{" "}
          <RNText
            style={{ color: colors.accentHighlight, fontWeight: "600" }}
            onPress={() => router.push("/(auth)/sign-in")}
          >
            Login
          </RNText>
        </Text>
      </View>
    </PhotoBackdrop>
  );
}
