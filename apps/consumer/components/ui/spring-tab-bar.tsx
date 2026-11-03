/**
 * Spring Tab Bar — RN-native translation of the Kola bottom-nav physics:
 *
 *  - Floating container: rounded 20, padding 6; inner bar height 56.
 *  - Active pill GLIDES between tabs on a bouncy spring
 *    (framer-motion bounce 0.25 @ 0.5s ≈ RN stiffness 400 / damping 30).
 *  - Tab content squish-scales 0.95 → 1.0 (stiffness 500 / damping 30)
 *    and unclarifies (opacity 0.8 → 1).
 *  - Active label stretches in: width + fade (easeOut 200ms).
 *
 * Simplification vs Kola: all tabs share equal flex width, so the pill is
 * a segment that springs by index — same bounce, simpler math. Icons are
 * exact Figma vectors (components/ui/nav-icons.tsx), passed per tab.
 *
 * Tokens only — zero raw colors (see lib/theme.ts).
 */
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useEffect, useRef } from "react";
import { colors, radii, spacing } from "../../lib/theme";

export interface SpringTabItem {
  name: string;
  label: string;
  icon?: React.ReactNode;
  onPress: () => void;
}

export function SpringTabBar({
  items,
  activeIndex,
  barWidth,
  containerStyle,
}: {
  items: SpringTabItem[];
  activeIndex: number;
  barWidth: number;
  containerStyle?: StyleProp<ViewStyle>;
}) {
  const segment = barWidth / Math.max(items.length, 1);

  const pillX = useRef(new Animated.Value(activeIndex * segment)).current;
  const pillW = useRef(new Animated.Value(segment)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(pillX, {
        toValue: activeIndex * segment,
        stiffness: 400, // Kola bounce 0.25 ≈ soft overshoot
        damping: 30,
        mass: 1,
        useNativeDriver: true,
      }),
      Animated.spring(pillW, {
        toValue: segment,
        stiffness: 400,
        damping: 30,
        mass: 1,
        useNativeDriver: true,
      }),
    ]).start();
  }, [activeIndex, segment, pillX, pillW]);

  return (
    <View style={[styles.barWrap, containerStyle]}>
      <View onLayout={undefined} style={[styles.barInner, barWidth ? { width: barWidth } : undefined]}>
        {/* Active pill — springs between segments */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.activePill,
            {
              width: segment,
              transform: [{ translateX: pillX }],
            },
          ]}
        />
        {items.map((item, i) => (
          <TabItem key={item.name} item={item} active={i === activeIndex} />
        ))}
      </View>
    </View>
  );
}

/* ---------------- single tab ---------------- */

function TabItem({ item, active }: { item: SpringTabItem; active: boolean }) {
  const squish = useRef(new Animated.Value(active ? 1 : 0.95)).current;
  const fade = useRef(new Animated.Value(active ? 1 : 0.8)).current;
  const reveal = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(squish, {
        toValue: active ? 1 : 0.95,
        stiffness: 500,
        damping: 30,
        useNativeDriver: true,
      }),
      Animated.spring(fade, {
        toValue: active ? 1 : 0.8,
        stiffness: 500,
        damping: 30,
        useNativeDriver: true,
      }),
    ]).start();
    Animated.timing(reveal, {
      toValue: active ? 1 : 0,
      duration: 200,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [active, squish, fade, reveal]);

  const tint = active ? colors.primary : colors.textMuted;

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={item.onPress}
      style={styles.tab}
    >
      <Animated.View style={[styles.tabInner, { transform: [{ scale: squish }], opacity: fade }]}>
        {item.icon ? (
          <View style={styles.icon}>{item.icon}</View>
        ) : (
          <Text style={[styles.labelFallback, { color: tint }]}>●</Text>
        )}
        {/* stretchy label reveal (width 0 → measured content) */}
        <Animated.View
          style={{
            height: 16,
            opacity: reveal,
            transform: [
              {
                scaleX: reveal.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }),
              },
            ],
            maxWidth: reveal.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 160],
            }),
            overflow: "hidden",
          }}
        >
          <Text numberOfLines={1} style={[styles.label, { color: tint }]}>
            {item.label}
          </Text>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  barWrap: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 12,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
    elevation: 6,
    shadowColor: colors.textStrong,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    alignSelf: "center",
  },
  barInner: {
    flexDirection: "row",
    alignItems: "stretch",
    borderRadius: radii.card,
    padding: spacing(1.5),
    height: 56,
    width: "100.1%",
  },
  activePill: {
    position: "absolute",
    top: spacing(1.5),
    bottom: spacing(1.5),
    left: spacing(1.5),
    borderRadius: radii.input,
    backgroundColor: colors.primarySoft,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  tabInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing(1),
    height: 44,
  },
  icon: {
    justifyContent: "center",
    alignItems: "center",
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
  },
  labelFallback: {
    fontSize: 14,
  },
});
