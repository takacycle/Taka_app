/**
 * TabBar — the v1.1 bottom nav: flat white bar, five tabs, active = filled
 * green glyph + green label, inactive = outline gray glyph + gray label.
 * (Replaces the floating spring pill — the v1.1 renders show this flat bar.)
 */
import { Pressable, Text, View } from "react-native";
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
    <View
      className="bg-surface border-t border-ozone"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
    >
      <View className="flex-row items-start justify-around px-[8px] pt-[10px]">
        {items.map((item) => (
          <Pressable
            key={item.key}
            onPress={item.onPress}
            className="flex-1 items-center gap-[4px] active:opacity-70"
            hitSlop={8}
          >
            {item.icon}
            <Text
              className="text-[12px]"
              style={{
                color: item.focused ? colors.primary : colors.textMuted,
                fontWeight: item.focused ? "600" : "400",
              }}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
