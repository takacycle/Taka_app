/**
 * Full-bleed photo backdrop used across photo screens (onboarding slides,
 * get-started). When `source` is provided the dark-green tint from the
 * design is already baked into the asset — no extra overlay. Children
 * render above the photo. Falls back to the token deep-green when no
 * asset is available.
 */
import { View, ImageBackground, StyleSheet, type ViewStyle, type StyleProp, type ImageSourcePropType } from "react-native";
import { colors } from "../../lib/theme";

export function PhotoBackdrop({
  source,
  style,
  children,
}: {
  source?: ImageSourcePropType | null;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  if (!source) {
    return (
      <View style={[{ flex: 1, backgroundColor: colors.primaryDark }, style]}>
        {children}
      </View>
    );
  }
  return (
    <ImageBackground
      source={source}
      style={[{ flex: 1, backgroundColor: colors.primaryDark }, style]}
      imageStyle={{ resizeMode: "cover" }}
    >
      {children}
    </ImageBackground>
  );
}
