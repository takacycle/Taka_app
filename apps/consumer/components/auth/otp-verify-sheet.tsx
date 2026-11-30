/**
 * OtpVerifySheet — the SMS-OTP bottom sheet, now a standalone overlay.
 *
 * RISES over whatever page opens it (sign-up flow / sign-in) — there is no
 * separate verify route anymore. SpringSheet provides the dim + spring-rise;
 * this adds the sheet chrome: drag handle (no close button — the page's own
 * back chevron is the exit), pale phone circle, "Enter OTP Code", contained
 * digit boxes, resend countdown, Verify pill.
 *
 * Behaviour: same auth-context calls as the old verify screen. A fullName
 * param is applied to the profile after a successful verify; the root
 * layout's session guards then route onward automatically.
 */
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet,  View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "./../ui/app-text";
import { useAuth } from "../../lib/auth-context";
import { colors, layout, radii, spacing, type } from "../../lib/theme";
import { SpringSheet } from "../ui/spring-sheet";
import { OtpCodeInput } from "../ui/otp-input";
import PhoneIcon from "../../assets/auth/phone.svg";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 59;

export function OtpVerifySheet({
  phone,
  fullName,
  accountType,
  onDismiss,
  /** Called after a successful verify — the parent decides the next screen. */
  onVerified,
}: {
  phone: string;
  fullName?: string;
  accountType?: string;
  /** swipe-down-to-dismiss (no close button — the gesture is the exit) */
  onDismiss?: () => void;
  onVerified?: () => void;
}) {
  const { verifyOtp, signInWithOtp } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);

  useEffect(() => {
    setResendIn(RESEND_SECONDS);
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
    setIsSubmitting(false);
    if (verifyError) {
      setError(verifyError);
      return;
    }
    // success: hand off to the parent (sign-up → pick-avatar inline; sign-in → home)
    onVerified?.();
  }

  return (
    <SpringSheet onDismissed={onDismiss}>
      {/* drag handle + close button */}
      <View style={styles.sheetTopRow}>
        <View style={styles.dragHandle} />
        <Pressable
          onPress={onDismiss}
          hitSlop={10}
          style={styles.closeBtn}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Ionicons name="close" size={18} color={colors.textStrong} />
        </Pressable>
      </View>

      <View style={styles.iconCircle}>
        <PhoneIcon width={24} height={24} color={colors.primary} />
      </View>

      <Text style={styles.heading}>Enter OTP Code</Text>
      <Text style={styles.sub}>We've sent you a 6-digit code to {phone}</Text>

      {/* contained digit boxes — always exactly the sheet width */}
      <OtpCodeInput
        value={code}
        onChange={(v) => {
          setCode(v);
          if (error) setError(null);
        }}
        length={OTP_LENGTH}
        status={error ? "error" : "idle"}
        autoFocus
        style={styles.otpRow}
      />

      <Pressable onPress={() => void resend()} hitSlop={8}>
        <Text style={styles.resendLine}>
          {resendIn > 0 ? (
            <>
              <Text style={styles.resendGreen}>Resend code in </Text>
              <Text style={styles.resendTimer}>0:{String(resendIn).padStart(2, "0")}</Text>
            </>
          ) : (
            <Text style={styles.resendGreen}>Send code again</Text>
          )}
        </Text>
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        style={styles.cta}
        onPress={() => {
          if (code.length !== OTP_LENGTH) {
            setError("Enter all six digits.");
            return;
          }
          void handleVerify();
        }}
      >
        {isSubmitting ? (
          <ActivityIndicator color={colors.surface} />
        ) : (
          <Text style={styles.ctaText}>Verify</Text>
        )}
      </Pressable>
    </SpringSheet>
  );
}

const styles = StyleSheet.create({
  sheetTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 24,
    paddingTop: spacing(3),
  },
  dragHandle: {
    width: 56,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.ozoneGray,
  },
  closeBtn: {
    position: "absolute" as const,
    right: layout.screenPaddingH,
    top: spacing(3),
    width: 32,
    height: 32,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center" as const,
    justifyContent: "center" as const,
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
    alignSelf: "center" as const,
  },
  heading: {
    ...type.screenTitle,
    textAlign: "center" as const,
    marginBottom: spacing(1),
    paddingHorizontal: layout.screenPaddingH,
  },
  sub: {
    ...type.body,
    textAlign: "center" as const,
    marginBottom: spacing(5),
    paddingHorizontal: layout.screenPaddingH,
  },
  otpRow: {
    paddingHorizontal: layout.screenPaddingH,
    marginBottom: spacing(4),
    minHeight: 72,
  },
  resendLine: {
    textAlign: "center" as const,
    marginBottom: spacing(4),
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
    textAlign: "center" as const,
    marginBottom: spacing(3),
  },
  /* standard button height per the app-wide token (42pt);
     verify CTAs no longer override to 56/58pt unless a specific screen needs it */
  cta: {
    minHeight: layout.buttonHeight,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    marginTop: spacing(2),
    marginBottom: spacing(6),
    marginHorizontal: layout.screenPaddingH,
  },
  ctaText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "600" as const,
  },
});
