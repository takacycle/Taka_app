/**
 * The design system's single pill button (Figma: fully-rounded pills on
 * every CTA). `variant="photo"` = white pill with green label, used on
 * photo screens — carries a soft drop shadow so it reads on bright photo
 * areas. `variant="solid"` = green pill with white label.
 */
import { Ionicons } from "@expo/vector-icons";
import { Pressable, PressableStateCallbackType, StyleProp, ViewStyle, StyleSheet, View } from "react-native";
import { colors, pillButton, pillButtonText, radii } from "../../lib/theme";
import { Text } from "./app-text";

export function PillButton({
  label,
  onPress,
  variant = "solid",
  disabled,
  chevron = false,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: "solid" | "photo";
  disabled?: boolean;
  chevron?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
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
      <Text style={[pillButtonText, variant === "photo" && styles.photoLabel]}>{label}</Text>
      {chevron && (
        <View style={styles.chevron}>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={variant === "photo" ? colors.primary : colors.surface}
          />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  photoVariant: {
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    shadowColor: colors.scrim,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 8,
  },
  photoLabel: {
    color: colors.primary,
  },
  chevron: {
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.85,
  },
});
