import { useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { Text } from "./../../components/ui/app-text";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../lib/auth-context";
import { colors, layout, radii, spacing, textField, type } from "../../lib/theme";
import { OtpVerifySheet } from "../../components/auth/otp-verify-sheet";
import { PopIn } from "../../components/ui/pop-in";
import { AppTextField } from "../../components/ui/text-field";

export default function SignInScreen() {
  const { signInWithOtp } = useAuth();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);

  /** 0241234567 → +233241234567 (already-international input passes through). */
  function normalizePhone(raw: string): string | null {
    const digits = raw.replace(/\D/g, "");
    if (digits.length < 9 || digits.length > 12) return null;
    if (digits.startsWith("0")) return `+233${digits.slice(1)}`;
    if (digits.startsWith("233")) return `+${digits}`;
    return `+${digits}`;
  }

  async function handleSendCode() {
    setError(null);

    const normalized = normalizePhone(phone);
    if (!normalized) {
      setError("Enter a valid phone number, e.g. 0241234567");
      return;
    }

    setIsSubmitting(true);
    const { error: otpError } = await signInWithOtp(normalized);
    setIsSubmitting(false);

    if (otpError) {
      setError(otpError);
      return;
    }

    // Same contract as sign-up: drop the keyboard before the OTP sheet
    // mounts so its keyboardDidShow listener catches the fresh show event
    // from the OTP boxes' autoFocus instead of missing it.
    Keyboard.dismiss();
    setOtpOpen(true);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View className="w-full self-center max-w-[560px]" style={[styles.body, { paddingTop: insets.top + spacing(3) }]}>
        <PopIn>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>
            Enter your phone number to request pickups and earn Taka Points.
          </Text>
        </PopIn>

        <PopIn delay={80}>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Phone number</Text>
            <AppTextField
              value={phone}
              onChangeText={setPhone}
              placeholder="0241234567"
              keyboardType="phone-pad"
              autoComplete="tel"
              style={styles.input}
            />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}
        </PopIn>

        <PopIn delay={150}>
          <Pressable
            style={[styles.button, { marginTop: spacing(6), marginBottom: spacing(6) + insets.bottom }]}
            onPress={() => void handleSendCode()}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.surface} />
            ) : (
              <Text style={styles.buttonText}>Send code</Text>
            )}
          </Pressable>
        </PopIn>
      </View>

      {otpOpen ? (
        <OtpVerifySheet
          phone={phone.trim()}
          onDismiss={() => setOtpOpen(false)}
          // no manual navigation — the root session guards route onward
          onVerified={() => setOtpOpen(false)}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  body: {
    flex: 1,
    paddingHorizontal: layout.screenPaddingH,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700",
    color: colors.textStrong,
    marginBottom: spacing(2),
  },
  subtitle: {
    ...type.body,
    marginBottom: spacing(6),
  },
  fieldGroup: {
    gap: spacing(2),
  },
  fieldLabel: {
    fontSize: 16,
    color: colors.textBody,
    fontFamily: "DMSans_500Medium",
  },
  input: {
    ...textField,
  },
  error: {
    color: colors.statusDanger,
    fontSize: 13,
    fontFamily: "DMSans_400Regular",
  },
  button: {
    minHeight: layout.buttonHeight + 6,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "DMSans_600SemiBold",
  },
});
