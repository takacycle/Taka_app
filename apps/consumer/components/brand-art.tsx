/**
 * Brand art — REAL assets extracted from the Figma v1.1 renders
 * (apps/consumer/assets/intro/*, see design-exports/extract-assets.js).
 * The wordmark remains typographic until the crisp vector lands from the
 * API/manual export; everything else is the actual design pixels.
 */
import { Image, Text, View, type ImageStyle, type StyleProp, type ViewStyle } from "react-native";
import { colors } from "../lib/theme";

const logoMark = require("../assets/intro/logo-mark.png");

/** The real Takacycle leaf-t logo mark (splash, headers). */
export function LogoMark({ size = 96, style }: { size?: number; style?: StyleProp<ImageStyle> }) {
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
