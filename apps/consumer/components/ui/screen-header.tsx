/**
 * ScreenHeader — the shared page header: a BIG back pill beside a big
 * top-left title (user's layout: title anchored left, back button beside
 * it — applied across every page).
 *
 * Uses the token chevron icon; containers keep their own page paddings by
 * passing containerStyle.
 */
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { router } from "expo-router";
import { colors, spacing, type } from "../../lib/theme";
import BackChevronIcon from "../../assets/request-pickup/back-chevron.svg";

export function ScreenHeader({
  title,
  onBack,
  containerStyle,
}: {
  title: string;
  /** defaults to router.back() */
  onBack?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.header, containerStyle]}>
      <Pressable onPress={onBack ?? (() => router.back())} hitSlop={8} style={styles.backCircle}>
        <BackChevronIcon width={22} height={22} color={colors.textStrong} />
      </Pressable>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: spacing(4),
    backgroundColor: colors.surface,
    paddingHorizontal: spacing(5),
    paddingTop: 50,
    paddingBottom: spacing(4),
  },
  backCircle: {
    width: 48,
    height: 48,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceAlt,
  },
  title: {
    ...type.screenTitle,
    fontSize: 28,
    fontWeight: "700",
  },
});
