/**
 * Full-bleed photo backdrop used across photo screens (onboarding slides,
 * get-started). When `source` is provided the dark-green tint from the
 * design is already baked into the asset — no extra overlay. Children
 * render above the photo. Falls back to the token deep-green when no
 * asset is available.
 *
 * RN 0.88: ImageBackground is deprecated — this is the recommended
 * View + absolutely-positioned Image composition instead (also avoids
 * the Android re-measure flicker when the image finishes decoding).
 */
import {
  View,
  Image,
  StyleSheet,
  type ViewStyle,
  type StyleProp,
  type ImageSourcePropType,
} from "react-native";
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
    <View style={[{ flex: 1, backgroundColor: colors.primaryDark, overflow: "hidden" }, style]}>
      <Image
        source={source}
        style={styles.fill}
        resizeMode="cover"
        fadeDuration={0}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
});
