/**
 * Sign Up — Collection Sack (Figma frame " Collection Sack").
 * Informational screen introducing the branded reusable sack + deposit,
 * ending the pre-auth flow: "Let's Go!" triggers the SMS OTP send and
 * routes into the verify step (using the existing auth-context).
 *
 * Sack glyph / icons placeholder pending custom-icons.tsx.
 */
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../lib/auth-context";
import { colors, helperText, layout, radii, spacing, type } from "../../lib/theme";
import BackChevronIcon from "../../assets/request-pickup/back-chevron.svg";
import { ActivityIndicator } from "react-native";

const STEPS = [
  "Collect your sack at registration point",
  "Fill with clean PET plastics",
  "Request pickup when full",
] as const;

export default function CollectionSack() {
  const insets = useSafeAreaInsets();
  const { phone, fullName } = useLocalSearchParams<{ phone: string; fullName: string }>();
  const { signInWithOtp } = useAuth();
  const [sending, setSending] = useState(false);

  const letsGo = async () => {
    if (!phone) {
      Alert.alert("Missing phone", "Go back and re-enter your phone number.");
      return;
    }
    setSending(true);
    const { error } = await signInWithOtp(phone);
    setSending(false);
    if (error) {
      Alert.alert("Could not send code", error);
      return;
    }
    router.replace({
      pathname: "/(auth)/verify",
      params: { phone, fullName: fullName ?? "" },
    });
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.body, { paddingTop: insets.top }]}>
        <View style={styles.headerRow}>
          <Pressable hitSlop={12} style={styles.backCircle} onPress={() => router.back()}>
            <BackChevronIcon width={20} height={20} color={colors.textStrong} />
          </Pressable>
          <Text style={styles.screenTitle}>Collection Sack</Text>
          <View style={styles.backCircle} />
        </View>

        {/* sack glyph in pale circle — placeholder glyph pending icons */}
        <View style={styles.sackHero}>
          <Text style={styles.sackGlyph}>🛍️</Text>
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

        <Pressable style={styles.cta} onPress={() => void letsGo()}>
          {sending ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <Text style={styles.ctaText}>Let's Go!</Text>
          )}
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
    justifyContent: "space-between",
    marginBottom: spacing(4),
  },
  backCircle: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  screenTitle: {
    ...type.screenTitle,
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
  sackGlyph: {
    fontSize: 64,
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
