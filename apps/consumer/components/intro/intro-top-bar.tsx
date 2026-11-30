/**
 * Wordmark + Skip row used at the top of photo screens.
 */
import { View,  Pressable, StyleSheet } from "react-native";
import { Text } from "./../ui/app-text";
import { colors, radii, spacing, type } from "../../lib/theme";
import { LogoWordmark } from "../brand-art";

export function IntroTopBar({ onSkip }: { onSkip?: () => void }) {
  return (
    <View style={styles.row}>
      <View style={styles.mark}>
        <LogoWordmark light />
      </View>
      {onSkip && (
        <Pressable hitSlop={12} onPress={onSkip}>
          <Text style={styles.skip}>Skip</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginTop: spacing(6),
  },
  mark: { flex: 1, alignItems: "center" },
  skip: {
    color: colors.textOnPhoto,
    fontSize: 16,
    fontWeight: "500",
  },
});
