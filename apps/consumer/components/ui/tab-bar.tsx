/**
 * TabBar — the v1.1 bottom nav: flat white bar, five tabs, active = filled
 * green glyph + green label, inactive = outline gray glyph + gray label.
 *
 * Deliberately styled with a plain StyleSheet (not NativeWind classes) —
 * this bar must render correctly even if class compilation hiccups.
 */
import { Pressable, StyleSheet,  View } from "react-native";
import { Text } from "./app-text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../lib/theme";
import type { ReactNode } from "react";

export interface FlatTabItem {
  key: string;
  label: string;
  icon: ReactNode;
  focused: boolean;
  onPress: () => void;
}

export function FlatTabBar({ items }: { items: FlatTabItem[] }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.row}>
        {items.map((item) => (
          <Pressable
            key={item.key}
            onPress={item.onPress}
            hitSlop={8}
            style={styles.tab}
            accessibilityRole="button"
            accessibilityState={item.focused ? { selected: true } : {}}
          >
            <View style={styles.iconWrap}>{item.icon}</View>
            <Text
              style={[
                styles.label,
                {
                  color: item.focused ? colors.primary : colors.textMuted,
                  fontWeight: item.focused ? "600" : "400",
                },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.ozoneGray,
    paddingTop: 8,
    paddingHorizontal: 8,
    /* soft lift above content — Android + iOS */
    elevation: 12,
    shadowColor: colors.scrim,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },
  row: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 560, // tablets center the tab row instead of stretching full width
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-around",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 2,
    minHeight: 48,
  },
  iconWrap: {
    height: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 4,
  },
});
