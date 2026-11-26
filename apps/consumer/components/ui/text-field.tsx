/**
 * AppTextField — THE standard input, used everywhere in the app.
 *
 * Minimum standard lives in the theme token (`textField`: 56pt tall,
 * 1.6pt ozone border, 12pt radius); this component adds the wake-up:
 * border snaps brand-green + fill goes white while focused, so the
 * active field is obvious at a glance. Small details, standardized:
 * any future screen reaches for THIS, never a bare TextInput.
 *
 * No password variants — the app has no password auth (phone + OTP).
 */
import { useState } from "react";
import {
  StyleSheet,
  TextInput,
  type StyleProp,
  type TextStyle,
  type TextInputProps,
} from "react-native";
import { colors, textField } from "../../lib/theme";

export function AppTextField({
  style,
  onFocus,
  onBlur,
  placeholderTextColor,
  ...rest
}: TextInputProps & { style?: StyleProp<TextStyle> }) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      {...rest}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      placeholderTextColor={placeholderTextColor ?? colors.textMuted}
      style={[styles.base, focused && styles.focused, style]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    ...textField,
  },
  focused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
});
