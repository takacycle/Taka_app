/**
 * Sign In — phone → OTP. The OTP sheet now rises over this page (no
 * separate verify route). Restyled to tokens (was littered with raw hexes)
 * with the big full-pill CTA used across the auth flow.
 */
import { useState } from "react";
import {
  ActivityIndicator,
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
  const [phone, setPhone] = useState("+233");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);

  async function handleSendCode() {
    setError(null);

    const normalized = phone.trim();
    if (!/^\+\d{9,15}$/.test(normalized)) {
      setError("Enter a full phone number in international format, e.g. +233241234567");
      return;
    }

    setIsSubmitting(true);
    const { error: otpError } = await signInWithOtp(normalized);
    setIsSubmitting(false);

    if (otpError) {
      setError(otpError);
      return;
    }

    // OTP sheet rises over THIS page — there is no separate verify route.
    setOtpOpen(true);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.body, { paddingTop: insets.top + spacing(3) }]}>
        <PopIn>
          <Text style={styles.title}>Takacycle</Text>
          <Text style={styles.subtitle}>
            Enter your phone number to request pickups and earn Taka Points.
          </Text>

          <AppTextField
            value={phone}
            onChangeText={setPhone}
            placeholder="+233241234567"
            keyboardType="phone-pad"
            autoComplete="tel"
            style={styles.input}
            autoFocus
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            style={[styles.button, { marginBottom: spacing(6) + insets.bottom }]}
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
          onVerified={() => router.replace("/(app)")}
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
    justifyContent: "center" as const,
    paddingHorizontal: layout.screenPaddingH,
    gap: spacing(3),
  },
  title: {
    ...type.screenTitle,
    fontSize: 28,
    fontWeight: "700" as const,
  },
  subtitle: {
    ...type.body,
    marginBottom: spacing(3),
  },
  input: {
    ...textField, // app-wide input standard (min height, border, focus)
  },
  error: {
    color: colors.statusDanger,
  },
  /* standard button height per the app-wide token (42pt);
     auth CTAs no longer override to 58pt unless a specific screen needs it */
  button: {
    minHeight: layout.buttonHeight,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    marginBottom: spacing(6),
  },
  buttonText: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: "600" as const,
  },
});
