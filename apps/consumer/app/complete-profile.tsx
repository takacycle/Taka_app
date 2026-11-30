/**
 * Complete Profile — post-auth fallback (root guard: signed in but the
 * profile still has no name). Normally sign-up already collected the name
 * AND the avatar (pick-avatar), so this screen only appears when that
 * write failed or a returning user's profile row lacks a name — it is NOT
 * a duplicate step in the happy path.
 *
 * App standard: header pattern, PopIn stagger, theme tokens, 42pt CTA.
 * On save, a blobatar seed is auto-derived from the entered name (same
 * deterministic renderer — no second picker here).
 */
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet,  View } from "react-native";
import { Text } from "./../components/ui/app-text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../lib/auth-context";
import { getAvatarSeed, saveAvatarSeed } from "../lib/avatar-settings";
import { colors, helperText, layout, radii, spacing, type } from "../lib/theme";
import BackChevronIcon from "../assets/request-pickup/back-chevron.svg";
import { PopIn } from "../components/ui/pop-in";
import { AppTextField } from "../components/ui/text-field";
import { Blobatar } from "../components/ui/blobatar";

export default function CompleteProfileScreen() {
  const insets = useSafeAreaInsets();
  const { completeProfile } = useAuth();
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSave() {
    setError(null);
    if (fullName.trim().length < 2) {
      setError("Enter your full name.");
      return;
    }

    setIsSubmitting(true);
    const { error: saveError } = await completeProfile(fullName.trim());
    // Avatar: only auto-seed if the user never picked one (sign-up path).
    const seed = `${fullName.trim().split(/\s+/)[0].toLowerCase()}-1`;
    if (!(await getAvatarSeed())) {
      await saveAvatarSeed(seed);
    }
    setIsSubmitting(false);

    if (saveError) {
      setError(saveError);
    }
    // On success, profile updates and the root layout routes to the app home.
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.body, { paddingTop: insets.top + spacing(3) }]}>
        {/* this screen is guarded at root level — nothing behind it to go
            back to, so the pill is pattern-consistent chrome only */}
        <View style={styles.headerRow}>
          <Pressable hitSlop={12} style={styles.backCircle}>
            <BackChevronIcon width={22} height={22} color={colors.textStrong} />
          </Pressable>
          <Text style={styles.screenTitle}>Profile</Text>
        </View>

        <PopIn>
          <Text style={styles.sectionHeading}>Welcome to Takacycle</Text>
        </PopIn>

        <PopIn delay={80}>
          <Text style={styles.subtitle}>What should we call you?</Text>
        </PopIn>

        {/* preview of the blobatar this name will seed */}
        <PopIn delay={140}>
          <View style={styles.previewCard}>
            <Blobatar
              name={`${(fullName.trim().split(/\s+/)[0] || "taka").toLowerCase()}-1`}
              animate="idle"
              size={104}
            />
          </View>
        </PopIn>

        <PopIn delay={200}>
          <AppTextField
            value={fullName}
            onChangeText={setFullName}
            placeholder="Full name"
            autoCapitalize="words"
            autoComplete="name"
          />
        </PopIn>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={{ flex: 1 }} />

        <PopIn delay={260}>
          <Pressable
            style={[styles.button, { marginBottom: spacing(6) + insets.bottom }]}
            onPress={() => void handleSave()}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.surface} />
            ) : (
              <Text style={styles.buttonText}>Continue</Text>
            )}
          </Pressable>
        </PopIn>
      </View>
    </KeyboardAvoidingView>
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
    ...type.screenTitle,
    marginBottom: spacing(2),
  },
  subtitle: {
    ...type.body,
    marginBottom: spacing(5),
  },
  previewCard: {
    alignSelf: "center" as const,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    width: 144,
    height: 144,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    marginBottom: spacing(5),
  },
  error: {
    ...helperText,
    color: colors.statusDanger,
    marginTop: spacing(2),
  },
  button: {
    minHeight: layout.buttonHeight,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    marginTop: spacing(4),
  },
  buttonText: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: "600" as const,
  },
});
