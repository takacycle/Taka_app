/**
 * The design system's single pill button (Figma: fully-rounded pills on
 * every CTA, ~56px). `variant="photo"` = white pill with green label (used
 * on photo screens); `variant="solid"` = green pill with white label.
 */
import { Pressable,  PressableStateCallbackType, StyleProp, ViewStyle, StyleSheet } from "react-native";
import { Text } from "./app-text";
import { colors, layout, pillButton, pillButtonText, radii, spacing } from "../../lib/theme";

export function PillButton({
  label,
  onPress,
  variant = "solid",
  disabled,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: "solid" | "photo";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const isSolid = variant === "solid" && !disabled;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }: PressableStateCallbackType) => [
        pillButton(disabled),
        variant === "photo" && styles.photoVariant,
        style,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[
          pillButtonText,
          variant === "photo" && styles.photoLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  photoVariant: {
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
  },
  photoLabel: {
    color: colors.primary,
  },
  pressed: {
    opacity: 0.85,
  },
});
