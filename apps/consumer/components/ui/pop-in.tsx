/**
 * PopIn — the shared "content arrives" motion for every non-slide surface:
 * rises 18pt on a SPRING_POP overshoot while fading in over 220ms
 * (the same family as the onboarding copy band and the tab bar squish).
 *
 * `delay` staggers siblings (headline → content → CTA) without timers.
 * Pure entry animation — mounts once, no re-trigger on re-render.
 */
import { Animated, Easing, type StyleProp, type ViewStyle } from "react-native";
import { useEffect, useRef } from "react";
import { SPRING_POP } from "../../lib/motion";

const RISE_MS = 220; // matches the design language's EASE_OUT 0.22s

export function PopIn({
  children,
  style,
  delay = 0,
  offsetY = 18,
}: {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** ms to wait before springing in — staggers sections */
  delay?: number;
  offsetY?: number;
}) {
  const pop = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.parallel([
      Animated.spring(pop, { toValue: 1, ...SPRING_POP, useNativeDriver: true }),
      Animated.timing(fade, {
        toValue: 1,
        duration: RISE_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    if (delay > 0) {
      Animated.sequence([Animated.delay(delay), anim]).start();
    } else {
      anim.start();
    }
  }, [pop, fade, delay]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: fade,
          transform: [
            { translateY: pop.interpolate({ inputRange: [0, 1], outputRange: [offsetY, 0] }) },
            { scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
