/**
 * Sign Up — Account Type (Figma: "Who are you recycling for?").
 *
 * Own page again (user decision: it comes BEFORE personal details, as its
 * own screen): Get Started → Who-for → Personal Details → Sack → OTP sheet.
 *
 * Icons: school.svg is the user-supplied building icon
 * (design-exports/school-01.svg) with strokes optimized to
 * stroke="currentColor" so the token color drives the active/inactive
 * states. Individual uses the Figma "Group 20226" icon
 * (assets/auth/individual.svg — the user confirmed it belongs to the
 * Individual/Household card); person.svg is retired from this page.
 *
 * Selection isn't persisted for v1.1 (no schema change — requirements Q2);
 * it travels as a route param and gates the flow.
 */
import { useState } from "react";
import { Pressable, StyleSheet,  View } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, layout, radii, spacing, type } from "../../lib/theme";
import BackChevronIcon from "../../assets/request-pickup/back-chevron.svg";
import SchoolIcon from "../../assets/auth/school.svg";
import IndividualIcon from "../../assets/auth/individual.svg";
import { PopIn } from "../../components/ui/pop-in";

type AccountKind = "individual" | "institution";

const OPTIONS: Array<{ key: AccountKind; title: string; sub: string; icon: "individual" | "school" }> = [
  {
    key: "individual",
    title: "Individual / Household",
    sub: "I recycle for myself or for my home",
    icon: "individual",
  },
  {
    key: "institution",
    title: "School / Office / Institution",
    sub: "I recycle for my School / Office / Institution",
    icon: "school",
  },
];

export default function AccountType() {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<AccountKind>("individual");

  const continueFlow = () => {
    router.push({
      pathname: "/(auth)/sign-up",
      params: { accountType: selected },
    });
  };

  return (
    <View style={styles.screen}>
      <View className="w-full self-center max-w-[560px]" style={[styles.body, { paddingTop: insets.top + spacing(3) }]}>
        <View style={styles.headerRow}>
          <Pressable hitSlop={12} style={styles.backCircle} onPress={() => router.back()}>
            <BackChevronIcon width={22} height={22} color={colors.textStrong} />
          </Pressable>
          <Text style={styles.screenTitle}>Sign Up</Text>
        </View>

        {/* staggered arrival: heading → cards → CTA */}
        <PopIn>
          <Text style={styles.sectionHeading}>Who are you recycling for?</Text>
        </PopIn>

        <PopIn delay={80}>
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
                    {opt.icon === "school" ? (
                      <SchoolIcon
                        width={28}
                        height={28}
                        color={active ? colors.primary : colors.textBody}
                      />
                    ) : (
                      <IndividualIcon
                        width={28}
                        height={28}
                        color={active ? colors.primary : colors.textBody}
                      />
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.optionTitle, active ? styles.optionTitleActive : null]}>
                      {opt.title}
                    </Text>
                    <Text style={styles.optionSub}>{opt.sub}</Text>
                  </View>
                  <View style={[styles.radioDot, active ? styles.radioDotActive : null]}>
                    {active ? <View style={styles.radioDotInner} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </PopIn>

        <View style={{ flex: 1 }} />

        <PopIn delay={150}>
          <Pressable
            style={[styles.cta, { marginBottom: spacing(6) + insets.bottom }]}
            onPress={continueFlow}
          >
            <Text style={styles.ctaText}>Continue</Text>
          </Pressable>
        </PopIn>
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
  sectionHeading: {
    ...type.sectionHeading,
    marginBottom: spacing(5),
  },
  option: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: spacing(3),
    borderRadius: radii.input,
    padding: spacing(3),
  },
  optionActive: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1.6,
    borderColor: colors.primaryBorder,
  },
  optionInactive: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1.6,
    borderColor: colors.ozoneGray,
  },
  glyphCircle: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  glyphActive: {
    backgroundColor: colors.surface,
  },
  glyphMuted: {
    backgroundColor: colors.ozoneGray,
  },
  optionTitle: {
    ...type.cardHeading,
    fontSize: 16,
  },
  optionTitleActive: {
    color: colors.primary,
  },
  optionSub: {
    ...type.labelSmall,
    marginTop: spacing(0.5),
  },
  radioDot: {
    width: 20,
    height: 20,
    borderRadius: radii.pill,
    borderWidth: 1.6,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  radioDotActive: {
    borderColor: colors.primary,
  },
  radioDotInner: {
    width: 10,
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  /* big, full pill — standard button height per the app-wide token (42pt);
     auth CTAs no longer override to 58pt unless a specific screen needs it */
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
