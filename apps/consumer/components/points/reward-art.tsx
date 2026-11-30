/**
 * RewardArt — the image area for reward cards. Uses the bundled RewardImage
 * assets when `imageKey` maps to one (mtn / shoprite / tshirt / tote-bag);
 * otherwise renders the reward's big category emoji centered on the same
 * surface-alt area — the design renders ship no photography for airtime,
 * caps or bottles.
 */
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { RewardImage } from "../reward-image";
import { colors } from "../../lib/theme";

/** Keys bundled in components/reward-image.tsx. */
const BUNDLED_IMAGE_KEYS = new Set(["mtn", "shoprite", "tote-bag", "tshirt"]);

export function RewardArt({
  imageKey,
  emoji,
  style,
  emojiSize = 56,
}: {
  imageKey: string | null;
  emoji?: string | null;
  style?: StyleProp<ViewStyle>;
  emojiSize?: number;
}) {
  const hasImage = !!imageKey && BUNDLED_IMAGE_KEYS.has(imageKey);
  return (
    <View style={[styles.area, style]}>
      {hasImage ? (
        <RewardImage imageKey={imageKey} style={styles.image} />
      ) : (
        <Ionicons name="gift-outline" size={emojiSize} color={colors.textMuted} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  area: {
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
});
