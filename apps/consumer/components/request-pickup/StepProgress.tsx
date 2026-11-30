import { colors } from "../../lib/theme";
import { StyleSheet,  View } from "react-native";
import { Text } from "./../ui/app-text";

interface StepProgressProps {
  label: string;
  currentStep: 1 | 2 | 3;
}

const STEPS = [1, 2, 3] as const;

export function StepProgress({ label, currentStep }: StepProgressProps) {
  const fillWidth = currentStep === 1 ? "0%" : currentStep === 2 ? "50%" : "100%";

  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.track}>
        <View style={styles.trackBg} />
        <View style={[styles.trackFill, { width: fillWidth }]} />
        <View style={styles.badgeRow}>
          {STEPS.map((step) => (
            <View key={step} style={[styles.badge, step <= currentStep && styles.badgeActive]}>
              <Text style={[styles.badgeText, step <= currentStep && styles.badgeTextActive]}>{step}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  label: { fontSize: 12, fontWeight: "600", color: colors.primary, textTransform: "uppercase" },
  track: { height: 20, justifyContent: "center" },
  trackBg: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 6,
    borderRadius: 80,
    backgroundColor: colors.surfaceAlt,
  },
  trackFill: {
    position: "absolute",
    left: 0,
    height: 6,
    borderRadius: 80,
    backgroundColor: colors.primary,
  },
  badgeRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  badge: {
    width: 20,
    height: 20,
    borderRadius: 12,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeActive: { backgroundColor: colors.primary },
  badgeText: { fontSize: 12, fontWeight: "600", color: colors.ozoneGray },
  badgeTextActive: { color: colors.surface },
});
