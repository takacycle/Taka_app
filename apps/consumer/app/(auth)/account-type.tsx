/**
 * Sign Up — Account Type (Figma: "Who are you recycling for?").
 * Radio cards: Individual/Household vs School/Office/Institution.
 * UI-only for v1.1 (product decision: no schema change — see requirements
 * Q2); selection currently isn't persisted, it just gates the flow.
 *
 * Icons: circle glyphs (⌂ building) are placeholders pending
 * custom-icons.tsx.
 */
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, layout, radii, spacing, type } from "../../lib/theme";
import BackChevronIcon from "../../assets/request-pickup/back-chevron.svg";

type AccountKind = "individual" | "institution";

const OPTIONS: Array<{ key: AccountKind; title: string; sub: string; glyph: string }> = [
  {
    key: "individual",
    title: "Individual / Household",
    sub: "I recycle for myself or for my home",
    glyph: "⌂", // TODO custom-icons.tsx: home glyph
  },
  {
    key: "institution",
    title: "School / Office / Institution",
    sub: "I recycle for myself or for my School / Office / Institution",
    glyph: "🏢", // TODO custom-icons.tsx: building glyph
  },
];

export default function AccountType() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ fullName: string; phone: string }>();
  const [selected, setSelected] = useState<AccountKind>("individual");

  const continueFlow = () => {
    router.push({
      pathname: "/(auth)/collection-sack",
      params: { ...params, accountType: selected },
    });
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.body, { paddingTop: insets.top }]}>
        <View style={styles.headerRow}>
          <Pressable hitSlop={12} style={styles.backCircle} onPress={() => router.back()}>
            <BackChevronIcon width={20} height={20} color={colors.textStrong} />
          </Pressable>
          <Text style={styles.screenTitle}>Sign Up</Text>
          <View style={styles.backCircle} />
        </View>

        <Text style={styles.sectionHeading}>Who are you recycling for?</Text>

        <View style={{ gap: spacing(3) }}>
          {OPTIONS.map((opt) => {
            const active = selected === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => setSelected(opt.key)}
                style={[styles.option, active ? styles.optionActive : styles.optionInactive]}
              >
                <View style={[styles.glyphCircle, active ? styles.glyphActive : styles.glyphMuted]}>
                  <Text style={styles.glyphText}>{opt.glyph}</Text>
                </View>
                <View style={styles.optionCopy}>
                  <Text style={styles.optionTitle}>{opt.title}</Text>
                  <Text style={styles.optionSub}>{opt.sub}</Text>
                </View>
                {/* radio indicator: filled check badge vs empty ring */}
                <View style={active ? styles.radioCheck : styles.radioEmpty}>
                  {active && <Text style={styles.radioCheckMark}>✓</Text>}
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={{ flex: 1 }} />

        <Pressable style={styles.cta} onPress={continueFlow}>
          <Text style={styles.ctaText}>Continue</Text>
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
    marginBottom: spacing(5),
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
  sectionHeading: {
    ...type.sectionHeading,
    marginBottom: spacing(4),
  },
  option: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: spacing(3),
    borderRadius: radii.card,
    borderWidth: 1,
    padding: spacing(3.5),
  },
  optionActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
  },
  optionInactive: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.surfaceAlt,
  },
  glyphCircle: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  glyphActive: {
    backgroundColor: colors.primary,
  },
  glyphMuted: {
    backgroundColor: colors.surfaceAlt,
  },
  glyphText: {
    fontSize: 22,
    color: colors.surface,
  },
  optionCopy: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    ...type.cardHeading,
  },
  optionSub: {
    ...type.body,
    fontSize: 14,
  },
  radioCheck: {
    width: 28,
    height: 28,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  radioCheckMark: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: "700" as const,
  },
  radioEmpty: {
    width: 28,
    height: 28,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.textMuted,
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
