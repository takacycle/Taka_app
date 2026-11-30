/**
 * Brand art — REAL assets extracted from the Figma v1.1 renders
 * (apps/consumer/assets/intro/*, see design-exports/extract-assets.js).
 * The wordmark remains typographic until the crisp vector lands from the
 * API/manual export; everything else is the actual design pixels.
 */
import { Image,  View, type ImageStyle, type StyleProp, type ViewStyle } from "react-native";
import { Text } from "./ui/app-text";
import { colors } from "../lib/theme";

const logoMark = require("../assets/intro/logo-mark.png");

/** The real Takacycle leaf-t logo mark (splash, headers).
 * `size` is the MARK width in pt; display is capped so the tender never
 * exceeds ~900 device px on the tallest-density screens (up to 3x). */
export function LogoMark({ size: requested = 96, style }: { size?: number; style?: StyleProp<ImageStyle> }) {
  const size = Math.min(requested, 240); // 240pt × 1.255 aspect ≈ 300pt tall ≈ 900px @3x
  return (
    <Image
      source={logoMark}
      style={[{ width: size, height: size * (256 / 204), resizeMode: "contain" }, style]}
    />
  );
}

/** Wordmark for photo-screen headers ("Takacycle / innovations"). */
export function LogoWordmark({ light = true }: { light?: boolean }) {
  return (
    <View style={{ alignItems: "center" }}>
      <Text
        style={{
          fontSize: 40,
          fontWeight: "800",
          color: light ? colors.textOnPhoto : colors.primaryDark,
        }}
      >
        Takacycle
      </Text>
      <Text
        style={{
          fontSize: 12,
          letterSpacing: 6,
          color: light ? colors.textOnPhoto : colors.primaryDark,
        }}
      >
        INNOVATIONS
      </Text>
    </View>
  );
}
