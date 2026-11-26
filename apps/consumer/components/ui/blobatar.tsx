/**
 * Blobatar — app wrapper around `@blobatar/react-native` (the official
 * Expo adapter; draws `<Path>`/`<Circle>` through react-native-svg).
 *
 * Same determinism contract as the web library: same seed → same
 * character. Persist just the seed ("ama-2") and render identically on
 * home, profile, leaderboard.
 *
 * Motion is plain React Native Animated (spring press-wobble, idle float
 * loop) — no reanimated babel plugin needed, works in Expo Go out of the
 * box.
 */
import { memo, useRef } from "react";
import { Animated, Easing, Pressable, type StyleProp, type ViewStyle } from "react-native";
import { Blobatar as StillBlobatar } from "@blobatar/react-native";

export interface BlobatarProps {
  /** Seed string — same name, same character, forever. */
  name: string;
  /** "hover" = press wobble. "idle" = gentle float loop. "none" = still. */
  animate?: "hover" | "idle" | "none";
  size?: number;
  onPress?: () => void;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

function BlobatarApp({
  name,
  animate = "hover",
  size = 64,
  onPress,
  selected = false,
  style,
  accessibilityLabel,
}: BlobatarProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const float = useRef(new Animated.Value(0)).current;

  /* idle float loop — standard Animated, no reanimated */
  const idleLoopRef = useRef<ReturnType<typeof Animated.loop> | null>(null);
  if (animate === "idle" && !idleLoopRef.current) {
    idleLoopRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    idleLoopRef.current.start();
  }

  const wobbleIn = () => {
    if (animate === "none") return;
    Animated.timing(scale, {
      toValue: 1.12,
      duration: 110,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };
  const wobbleOut = () => {
    if (animate === "none") return;
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 4 }).start();
  };

  const floatY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -3] });

  const art = (
    <Animated.View
      style={[
        { width: size, height: size, transform: [{ scale }, { translateY: floatY }] },
        style,
      ]}
    >
      <StillBlobatar name={name} size={size} title={accessibilityLabel} background={false} />
    </Animated.View>
  );

  if (!onPress) return art;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={wobbleIn}
      onPressOut={wobbleOut}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      hitSlop={6}
    >
      {art}
    </Pressable>
  );
}

export const Blobatar = memo(BlobatarApp);
