/**
 * Dot pagination for the intro pager — active dot is a wide green capsule
 * (exact Figma: inactive small white dots, active wide #3EA35F capsule).
 */
import { View, StyleSheet } from "react-native";
import { colors, radii, spacing } from "../../lib/theme";

export function IntroDots({ count, active }: { count: number; active: number }) {
  return (
    <View style={styles.row}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.dot, i === active && styles.active]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing(1.5),
    marginBottom: spacing(6),
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    opacity: 0.4,
  },
  active: {
    width: 28,
    opacity: 1,
    backgroundColor: colors.primary,
  },
});
