/**
 * OTP Verify — restyle of the old plain verify screen to the Figma bottom
 * sheet: "Sign Up" header, sheet with drag handle + close, pale phone
 * circle, "Enter OTP Code", 6 digit boxes, resend countdown (0:59), green
 * Verify pill.
 *
 * Behaviour preserved: same auth-context calls. NEW: a fullName param from
 * the onboarding sign-up flow is applied to the profile right after a
 * successful verify, letting users skip straight into the app.
 */
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  TextInput,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../lib/auth-context";
import { colors, layout, radii, spacing, type } from "../../lib/theme";
import BackChevronIcon from "../../assets/request-pickup/back-chevron.svg";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 59;

export default function VerifyScreen() {
  const { phone, fullName } = useLocalSearchParams<{ phone: string; fullName?: string }>();
  const { verifyOtp, signInWithOtp, completeProfile } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);
  const inputRef = useRef<TextInput>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const t = setInterval(() => setResendIn((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  const resend = async () => {
    if (resendIn > 0) return;
    setError(null);
    setResendIn(RESEND_SECONDS);
    const { error: resendError } = await signInWithOtp(phone);
    if (resendError) setError(resendError);
  };

  async function handleVerify() {
    setError(null);
    if (code.length !== OTP_LENGTH) {
      setError("Enter all six digits.");
      return;
    }
    setIsSubmitting(true);
    const { error: verifyError } = await verifyOtp(phone, code);
    // Name collected during onboarding → profile, then the root guards take
    // straight to the app home. Errors here are non-fatal: complete-profile
    // still catches the fallback case.
    if (!verifyError && fullName) {
      await completeProfile(fullName);
    }
    setIsSubmitting(false);
    if (verifyError) setError(verifyError);
    // success: session guard in root layout routes onward
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <Pressable hitSlop={12} style={styles.backCircle} onPress={() => router.back()}>
          <BackChevronIcon width={20} height={20} color={colors.textStrong} />
        </Pressable>
        <Text style={styles.screenTitle}>Sign Up</Text>
        <View style={styles.backCircle} />
      </View>

      {/* bottom sheet */}
      <View style={styles.sheet}>
        <View style={styles.sheetTopRow}>
          <View style={styles.dragHandle} />
          <Pressable hitSlop={12} style={styles.closeCircle} onPress={() => router.back()}>
            <Text style={styles.closeX}>✕</Text>
          </Pressable>
        </View>

        <View style={styles.iconCircle}>
          <Text style={styles.iconPhone}>📱</Text>
        </View>

        <Text style={styles.heading}>Enter OTP Code</Text>
        <Text style={styles.sub}>
          We've sent you a 6-digit code to {phone}. Enter it below.
        </Text>

        {/* 6-digit boxes */}
        <Pressable onPress={() => inputRef.current?.focus()} style={styles.boxesRow}>
          {Array.from({ length: OTP_LENGTH }, (_, i) => {
            const digit = code[i] ?? "";
            const isCaret = code.length === i;
            return (
              <View key={i} style={[styles.box, isCaret && styles.boxActive]}>
                {digit === "" && isCaret ? <View style={styles.caret} /> : (
                  <Text style={styles.boxDigit}>{digit}</Text>
                )}
              </View>
            );
          })}
        </Pressable>

        {/* invisible input drives the boxes */}
        <TextInput
          ref={inputRef}
          style={styles.hiddenInput}
          value={code}
          onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, OTP_LENGTH))}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          maxLength={OTP_LENGTH}
          autoFocus
        />

        <Pressable onPress={() => void resend()} hitSlop={8}>
          <Text style={styles.resendLine}>
            {resendIn > 0 ? (
              <>
                <Text style={{ ...styles.resendGreen }}>Resend code in </Text>
                <Text style={{ ...styles.resendTimer }}>0:{String(resendIn).padStart(2, "0")}</Text>
              </>
            ) : (
              <Text style={{ ...styles.resendGreen }}>Send code again</Text>
            )}
          </Text>
        </Pressable>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={styles.cta} onPress={() => void handleVerify()}>
          {isSubmitting ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <Text style={styles.ctaText}>Verify</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

export type { OTP_LENGTH };

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: layout.screenPaddingH,
    paddingBottom: spacing(4),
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
  sheet: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.card * 2,
    borderTopRightRadius: radii.card * 2,
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: spacing(3),
    // subtle elevation separates the sheet from the header area behind it
    shadowColor: colors.textStrong,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
  },
  sheetTopRow: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative" as const,
    height: 24,
  },
  dragHandle: {
    width: 56,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.ozoneGray,
    alignSelf: "center" as const,
    position: "absolute" as const,
    left: "50%" as unknown as number,
    marginLeft: -28,
  },
  closeCircle: {
    marginLeft: "auto" as const,
    width: 32,
    height: 32,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  closeX: {
    color: colors.textBody,
    fontSize: 14,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    marginTop: spacing(5),
    marginBottom: spacing(3),
  },
  iconPhone: {
    fontSize: 24,
  },
  heading: {
    ...type.screenTitle,
    marginBottom: spacing(1),
  },
  sub: {
    ...type.body,
    marginBottom: spacing(5),
  },
  boxesRow: {
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    marginBottom: spacing(4),
  },
  box: {
    width: 92,
    height: 92,
    borderRadius: radii.otpBox,
    backgroundColor: colors.ozoneGray,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  boxActive: {},
  boxDigit: {
    fontSize: 32,
    fontWeight: "700" as const,
    color: colors.textStrong,
  },
  caret: {
    width: 2,
    height: 36,
    backgroundColor: colors.primary,
  },
  hiddenInput: {
    opacity: 0,
    height: 0,
    position: "absolute" as const,
  },
  resendLine: {
    textAlign: "center" as const,
    marginBottom: spacing(3),
  },
  resendGreen: {
    color: colors.primary,
    fontWeight: "600" as const,
    fontSize: 15,
  },
  resendTimer: {
    color: colors.textMuted,
    fontWeight: "600" as const,
    fontSize: 15,
  },
  error: {
    color: colors.statusDanger,
    marginBottom: spacing(2),
  },
  cta: {
    marginTop: "auto" as const,
    minHeight: layout.buttonHeight,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    marginBottom: spacing(4),
  },
  ctaText: {
    color: colors.surface,
    fontSize: 20,
    fontWeight: "600" as const,
  },
});
