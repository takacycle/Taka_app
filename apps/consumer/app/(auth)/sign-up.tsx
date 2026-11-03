/**
 * Sign Up — Personal Details (Figma: "Personal Details").
 * First screen of the new-user flow after Get Started. Collects full name
 * + phone (E.164), then continues through Account Type and Collection Sack
 * before the OTP send (backend auth is SMS-OTP only — passwords dropped for
 * v1.1 by product decision; see docs/consumer-v1.1-requirements.md Q1).
 *
 * Icon note: back chevron reuses the existing bundled asset; the exact Figma
 * icon swaps in via custom-icons.tsx once exported.
 */
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, helperText, layout, radii, spacing, textField, fieldLabel, type } from "../../lib/theme";
import BackChevronIcon from "../../assets/request-pickup/back-chevron.svg";

export default function SignUpPersonalDetails() {
  const insets = useSafeAreaInsets();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+233");
  const [error, setError] = useState<string | null>(null);

  const isValidPhone = (p: string) => /^\+\d{10,14}$/.test(p.trim());

  const createAccount = () => {
    if (fullName.trim().length < 2) {
      setError("Enter your full name to continue.");
      return;
    }
    if (!isValidPhone(phone)) {
      setError("Enter a full phone number in international format, e.g. +233241234567");
      return;
    }
    setError(null);
    router.push({
      pathname: "/(auth)/account-type",
      params: { fullName: fullName.trim(), phone: phone.trim() },
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.body, { paddingTop: insets.top }]}>
        {/* header: back circle + centered title */}
        <View style={styles.headerRow}>
          <Pressable hitSlop={12} style={styles.backCircle} onPress={() => router.back()}>
            <BackChevronIcon width={20} height={20} color={colors.textStrong} />
          </Pressable>
          <Text style={styles.screenTitle}>Sign Up</Text>
          {/* spacer keeps the title optically centered */}
          <View style={styles.backCircle} />
        </View>

        <Text style={styles.sectionHeading}>Personal Details</Text>

        <Text style={fieldLabel}>Full name</Text>
        <TextCField
          placeholder="Enter full name"
          value={fullName}
          onChangeText={setFullName}
          autoCapitalize="words"
          autoComplete="name"
        />

        <Text style={fieldLabel}>Phone number</Text>
        <TextCField
          placeholder="+233241234567"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          autoComplete="tel"
        />

        {error && <Text style={styles.errorText}>{error}</Text>}

        <View style={{ flex: 1 }} />

        {/* green pill CTA */}
        <Pressable
          style={styles.cta}
          onPress={createAccount}
        >
          <Text style={styles.ctaText}>Create Account</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

/* Shared styled TextField until the real Figma field component is exported. */
function TextCField({
  placeholder,
  value,
  onChangeText,
  keyboardType,
  autoCapitalize,
  autoComplete,
}: {
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  keyboardType?: "phone-pad" | "default";
  autoCapitalize?: "none" | "words";
  autoComplete?: string;
}) {
  return (
    <TextInputCpp
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      autoComplete={autoComplete as never}
      style={styles.field}
      placeholderTextColor={colors.textMuted}
    />
  );
}

import { TextInput as TextInputCpp } from "react-native";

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
  field: {
    ...textField,
  },
  errorText: {
    ...helperText,
    color: colors.statusDanger,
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
