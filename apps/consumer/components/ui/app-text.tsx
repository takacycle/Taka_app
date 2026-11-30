/**
 * App-wide Text — applies DM Sans (the Figma font) to every text node.
 * The codemod (scripts/font-swap.mjs) points every screen's `Text` import
 * here; a style that already sets fontFamily is respected as-is.
 */
import { Text as RNText, StyleSheet, type TextProps } from "react-native";

const FAMILIES: Record<string, string> = {
  "100": "DMSans_400Regular",
  "200": "DMSans_400Regular",
  "300": "DMSans_400Regular",
  "400": "DMSans_400Regular",
  "500": "DMSans_500Medium",
  "600": "DMSans_600SemiBold",
  "700": "DMSans_700Bold",
  "800": "DMSans_700Bold",
  "900": "DMSans_700Bold",
  bold: "DMSans_700Bold",
};

export function Text({ style, ...rest }: TextProps) {
  const flat = style ? (StyleSheet.flatten(style) as Record<string, unknown> | undefined) : undefined;
  if (flat && typeof flat.fontFamily === "string") {
    return <RNText style={style} {...rest} />;
  }
  const weight = flat && flat.fontWeight != null ? String(flat.fontWeight) : "400";
  const fontFamily = FAMILIES[weight] ?? "DMSans_400Regular";
  return <RNText style={[style, { fontFamily }]} {...rest} />;
}

export default Text;
