/**
 * Sign Up — Pick Avatar component.
 *
 * Rendered inline on the sign-up page after OTP verify (no route change,
 * so no auth-layout guard issues). Your name is pre-filled — you typed it
 * on the previous screen and it is NOT asked again. An avatar is
 * auto-selected from your name; tap "Pick another" to cycle, or just
 * Continue to the sack.
 */
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet,  View } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { colors, layout, radii, spacing, type } from "../../lib/theme";
import BackChevronIcon from "../../assets/request-pickup/back-chevron.svg";
import { Blobatar } from "../../components/ui/blobatar";
import { PopIn } from "../../components/ui/pop-in";

const VARIANT_COUNT = 8;

export interface PickAvatarProps {
  fullName: string;
  phone: string;
  accountType: string;
  onComplete: () => void;
}

export default function PickAvatar({ fullName, phone, accountType, onComplete }: PickAvatarProps) {
  const insets = useSafeAreaInsets();

  /* Eight deterministic seeds derived from the user's name — same name, same
   * characters, always in the same order. Variant 1 is pre-selected. */
  const seeds = useMemo(
    () => Array.from({ length: VARIANT_COUNT }, (_, i) => `${fullName.toLowerCase() || "taka"}-${i + 1}`),
    [fullName],
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = seeds[selectedIndex];

  const pickAnother = () => {
    setSelectedIndex((i) => (i + 1) % VARIANT_COUNT);
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.body, styles.column, { paddingTop: insets.top + spacing(3) }]}
        alwaysBounceVertical={false}
      >
        <View style={styles.headerRow}>
          <Pressable hitSlop={12} style={styles.backCircle} onPress={() => router.back()}>
            <BackChevronIcon width={22} height={22} color={colors.textStrong} />
          </Pressable>
          <Text style={styles.screenTitle}>Pick Avatar</Text>
        </View>

        <PopIn>
          <Text style={styles.sectionHeading}>Your character</Text>
        </PopIn>

        {/* name pre-filled — not asked again */}
        <PopIn delay={80}>
          <View style={styles.nameCard}>
            <Text style={styles.nameLabel}>Your name</Text>
            <Text style={styles.nameText}>{fullName || "TakaCycle user"}</Text>
          </View>
        </PopIn>

        {/* big preview of the selected blob */}
        <PopIn delay={140}>
          <View style={styles.previewCard}>
            <Blobatar name={selected} animate="idle" size={112} />
          </View>
        </PopIn>

        {/* 4×2 grid */}
        <PopIn delay={200}>
          <View style={styles.grid}>
            {seeds.map((seed, i) => {
              const active = i === selectedIndex;
              return (
                <Pressable
                  key={seed}
                  style={[styles.cell, active && styles.cellActive]}
                  onPress={() => setSelectedIndex(i)}
                  hitSlop={6}
                >
                  <Blobatar name={seed} animate="hover" size={52} selected={active} />
                </Pressable>
              );
            })}
          </View>
        </PopIn>

        {/* optional: cycle to the next character */}
        <PopIn delay={240}>
          <Pressable style={styles.pickAnother} onPress={pickAnother} hitSlop={6}>
            <Text style={styles.pickAnotherText}>Pick another</Text>
          </Pressable>
        </PopIn>

        <View style={{ flex: 1 }} />

        <PopIn delay={280}>
          <Pressable
            style={[styles.cta, { marginBottom: spacing(6) + insets.bottom }]}
            onPress={onComplete}
          >
            <Text style={styles.ctaText}>Continue</Text>
          </Pressable>
        </PopIn>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
  },
  /* scroll content: grows to fill tall screens (the flex-1 spacer still
   * pins the CTA down), scrolls on short ones, caps at 560 on tablets */
  body: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPaddingH,
  },
  column: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 560,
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
  sectionHeading: {
    ...type.sectionHeading,
    marginBottom: spacing(2),
  },
  nameCard: {
    alignSelf: "center" as const,
    alignItems: "center" as const,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.card,
    paddingHorizontal: spacing(5),
    paddingVertical: spacing(2.5),
    marginBottom: spacing(5),
  },
  nameLabel: {
    fontSize: 11,
    letterSpacing: 1,
    color: colors.textMuted,
    fontWeight: "600" as const,
  },
  nameText: {
    ...type.body,
    fontWeight: "700" as const,
    color: colors.textStrong,
  },
  previewCard: {
    alignSelf: "center" as const,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    width: 152,
    height: 152,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    marginBottom: spacing(5),
  },
  grid: {
    flexDirection: "row" as const,
    flexWrap: "wrap" as const,
    gap: spacing(3),
    justifyContent: "center" as const,
  },
  cell: {
    width: 68,
    height: 68,
    borderRadius: radii.card,
    borderWidth: 1.6,
    borderColor: "transparent",
    backgroundColor: colors.surfaceAlt,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  cellActive: {
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primarySoft,
  },
  pickAnother: {
    alignSelf: "center" as const,
    marginTop: spacing(2),
    marginBottom: spacing(3),
  },
  pickAnotherText: {
    color: colors.primary,
    fontWeight: "600" as const,
    fontSize: 14,
  },
  cta: {
    minHeight: layout.buttonHeight,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  ctaText: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: "600" as const,
  },
});
