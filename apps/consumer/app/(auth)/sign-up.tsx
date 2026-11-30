/**
 * Sign Up — Personal Details (Figma: "Personal Details").
 *
 * Flow: Get Started → Account Type → Personal Details → Create Account
 * → OTP sheet → Pick Avatar (name pre-filled, inline) → Collection Sack → Home.
 *
 * Phone is typed raw — no fixed "233" prefix stuck in the field. You type
 * whatever digits you want; the back end normalizes/stores it. Client-side
 * we only require something was entered.
 *
 * Name is asked ONCE — on this screen. After OTP verify, Pick Avatar renders
 * inline with your name pre-filled; it is never asked again.
 */
import { useState } from "react";
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from "react-native";
import { Text } from "./../../components/ui/app-text";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../lib/auth-context";
import { colors, helperText, layout, radii, spacing, fieldLabel, type } from "../../lib/theme";
import BackChevronIcon from "../../assets/request-pickup/back-chevron.svg";
import { PopIn } from "../../components/ui/pop-in";
import { AppTextField } from "../../components/ui/text-field";
import { OtpVerifySheet } from "../../components/auth/otp-verify-sheet";

export default function SignUpPersonalDetails() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ accountType?: string }>();
  const { signInWithOtp } = useAuth();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [otpOpen, setOtpOpen] = useState(false);
  const [sending, setSending] = useState(false);

  const createAccount = async () => {
    if (fullName.trim().length < 2) {
      setError("Enter your full name to continue.");
      return;
    }
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 6) {
      setError("Enter a phone number.");
      return;
    }
    setError(null);
    setSending(true);
    const { error: otpError } = await signInWithOtp(phone.trim());
    setSending(false);
    if (otpError) {
      setError(otpError);
      return;
    }
    // OTP sheet rises over this page — name + account type travel with it.
    // Drop the keyboard first: the sheet must never mount under an
    // already-open keyboard (its keyboardDidShow listener would miss the
    // event — the old blank-panel bug). The OTP boxes' autoFocus re-raises
    // it fresh, which the sheet's listeners catch and lift for.
    Keyboard.dismiss();
    setOtpOpen(true);
  };

  const handleVerified = async () => {
    // Avatar generates from the name; next step is the guarded top-level
    // setup screen (area/zone/address → sack → home). Never navigate into
    // the (auth) group after verify — the session guards block that group
    // the moment the session lands.
    setOtpOpen(false);
    router.replace({
      pathname: "/complete-profile",
      params: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        accountType: params.accountType ?? "individual",
      },
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View className="w-full self-center max-w-[560px]" style={[styles.body, { paddingTop: insets.top + spacing(3) }]}>
        {/* header: big back button beside a big top-left title */}
        <View style={styles.headerRow}>
          <Pressable hitSlop={12} style={styles.backCircle} onPress={() => router.back()}>
            <BackChevronIcon width={22} height={22} color={colors.textStrong} />
          </Pressable>
          <Text style={styles.screenTitle}>Sign Up</Text>
        </View>

        {/* staggered arrival: heading → fields → CTA */}
        <PopIn>
          <Text style={styles.sectionHeading}>Personal Details</Text>
        </PopIn>

        <PopIn delay={80}>
          <View style={styles.fieldGroup}>
            <Text style={fieldLabel}>Full name</Text>
            <AppTextField
              placeholder="Enter full name"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
              autoComplete="name"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={fieldLabel}>Phone number</Text>
            <AppTextField
              placeholder="0241234567"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              autoComplete="tel"
            />
          </View>
        </PopIn>

        {error && <Text style={styles.errorText}>{error}</Text>}

        {/* big, full Create Account pill right after the fields */}
        <PopIn delay={150}>
          <Pressable
            style={[styles.cta, { marginTop: spacing(8), marginBottom: spacing(6) + insets.bottom }]}
            onPress={() => void createAccount()}
            disabled={sending}
          >
            {sending ? (
              <ActivityIndicator color={colors.surface} />
            ) : (
              <Text style={styles.ctaText}>Create Account</Text>
            )}
          </Pressable>
        </PopIn>
      </View>

      {/* OTP sheet rises over this page — name + account type travel with it */}
      {otpOpen ? (
        <OtpVerifySheet
          phone={phone.trim()}
          fullName={fullName.trim()}
          accountType={params.accountType ?? "individual"}
          onDismiss={() => setOtpOpen(false)}
          onVerified={handleVerified}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}

/* Inputs are the shared <AppTextField /> standard (components/ui/text-field)
 * — min 56pt, ozone border, green-white focus wake-up. No password fields
 * on this page — SMS-OTP only. */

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
    marginBottom: spacing(4),
  },
  fieldGroup: {
    marginBottom: spacing(5),
  },
  errorText: {
    ...helperText,
    color: colors.statusDanger,
  },
  /* big, full pill — standard button height per the app-wide token (42pt) */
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
