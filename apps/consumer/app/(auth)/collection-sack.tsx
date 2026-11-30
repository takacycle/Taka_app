/**
 * Sign Up — Collection Sack (Figma frame " Collection Sack").
 * Informational screen introducing the branded reusable sack + deposit,
 * shown after OTP verify. "Let's Go!" takes you straight home — no second
 * OTP, no repeated steps.
 *
 * Flow: Pick Avatar → Collection Sack → Home.
 *
 * Sack glyph uses the real sack icon (assets/auth/sack.svg).
 */
import { Pressable, StyleSheet,  View } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, helperText, layout, radii, spacing, type } from "../../lib/theme";
import BackChevronIcon from "../../assets/request-pickup/back-chevron.svg";
import SackIcon from "../../assets/auth/sack.svg";

const STEPS = [
  "Collect your sack at registration point",
  "Fill with clean PET plastics",
  "Request pickup when full",
] as const;

export default function CollectionSack() {
  const insets = useSafeAreaInsets();

  const letsGo = () => {
    router.replace("/(app)");
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.body, { paddingTop: insets.top + spacing(3) }]}>
        <View style={styles.headerRow}>
          <Pressable hitSlop={12} style={styles.backCircle} onPress={() => router.back()}>
            <BackChevronIcon width={22} height={22} color={colors.textStrong} />
          </Pressable>
          <Text style={styles.screenTitle}>Collection Sack</Text>
        </View>

        {/* hero — sack glyph in a pale green circle */}
        <View style={styles.sackHero}>
          <SackIcon width={64} height={64} color={colors.primary} />
        </View>

        <Text style={styles.heading}>Your Takacycle Sack</Text>
        <Text style={styles.sub}>
          Your branded collection sack is reusable and durable. Collect it in person at your registration point.
        </Text>

        <View style={styles.howCard}>
          <Text style={styles.howLabel}>HOW TO USE YOUR SACKS</Text>
          <View style={{ gap: spacing(3) }}>
            {STEPS.map((step, i) => (
              <View key={i} style={styles.stepRow}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.infoBanner}>
          <Text style={styles.infoText}>₵20 DEPOSIT SECURES EACH SACK</Text>
        </View>

        <View style={{ flex: 1 }} />

        <Pressable style={[styles.cta, { marginBottom: spacing(2) + insets.bottom }]} onPress={() => void letsGo()}>
          <Text style={styles.ctaText}>Let's Go!</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  body: {
    flex: 1,
    paddingHorizontal: layout.screenPaddingH,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start" as const,
    gap: spacing(4),
    marginBottom: spacing(6),
  },
  backCircle: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    backgroundColor: colors.surfaceAlt,
  },
  screenTitle: {
    ...type.screenTitle,
    fontSize: 28,
    fontWeight: "700" as const,
  },
  sackHero: {
    width: 168,
    height: 168,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    alignSelf: "center" as const,
    marginVertical: spacing(4),
  },
  heading: {
    ...type.screenTitle,
    textAlign: "center" as const,
    marginBottom: spacing(2),
  },
  sub: {
    ...type.body,
    textAlign: "center" as const,
    marginBottom: spacing(5),
  },
  howCard: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.card,
    padding: spacing(4),
    gap: spacing(2),
  },
  howLabel: {
    fontSize: 12,
    letterSpacing: 1,
    color: colors.textMuted,
  },
  stepRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: spacing(3),
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: colors.primary,
  },
  stepText: {
    ...type.body,
  },
  infoBanner: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.input,
    padding: spacing(3),
    alignItems: "center" as const,
    marginTop: spacing(4),
  },
  infoText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "700" as const,
    letterSpacing: 0.5,
  },
  cta: {
    minHeight: layout.buttonHeight,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    marginBottom: spacing(2),
  },
  ctaText: {
    color: colors.surface,
    fontSize: 20,
    fontWeight: "600" as const,
  },
});
