/**
 * SpringSheet — the design-language bottom sheet (verify screen, signup, etc.).
 *
 * Mount animation: the panel rises from below on SPRING_SHEET physics
 * (420/40 ≈ the web language's SPRING_PANEL) while a sibling dim layer
 * fades in behind it. Pure Entry only — screens that contain the sheet
 * statically (like OTP verify) simply keep it mounted.
 *
 * Dismiss-by-gesture: with no close button, a downward fling (enough
 * velocity) or a drag past ~30% of the panel height dismisses it — the
 * panel follows the finger (dim fading with it) and, on release,
 * either animates out and reports onDismissed() (parent unmounts) or
 * springs back up. Pass `dismissible={false}` to lock a sheet.
 *
 * Tokens only — see lib/theme.ts.
 */
import { Animated, Easing, Keyboard, PanResponder, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useEffect, useRef, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { radii, colors } from "../../lib/theme";
import { SPRING_SHEET } from "../../lib/motion";

/** px/ms — a deliberate, forceful downward flick (~1100px/s on a phone). */
const FLING_VELOCITY = 1.1;
/** Drag travel past this fraction of the panel height also dismisses. */
const DISMISS_RATIO = 0.3;

export function SpringSheet({
  children,
  style,
  dismissible = true,
  onDismissed,
}: {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** enables drag-to-dismiss (default true) */
  dismissible?: boolean;
  /** fires once, after the exit animation, so the parent can unmount */
  onDismissed?: () => void;
}) {
  const rise = useRef(new Animated.Value(360)).current; // off-screen bottom
  const dim = useRef(new Animated.Value(0)).current;
  /** finger-follow offset; >0 while the user drags the panel down */
  const dragY = useRef(new Animated.Value(0)).current;
  const panelHeight = useRef(600);
  const exitingRef = useRef(false);
  const insets = useSafeAreaInsets();
  /** Keyboard height — content sits above it while an input is focused. */
  const [kbHeight, setKbHeight] = useState(0);

  useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (e) => setKbHeight(e.endCoordinates.height),
    );
    const hide = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setKbHeight(0),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(rise, {
        toValue: 0,
        ...SPRING_SHEET,
        useNativeDriver: true,
      }),
      Animated.timing(dim, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, [rise, dim]);

  const requestDismiss = () => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    Animated.parallel([
      Animated.timing(dragY, {
        toValue: panelHeight.current + 120, // fully off-screen
        duration: 240,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(dim, {
        toValue: 0,
        duration: 240,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(() => onDismissed?.());
  };

  const pan = useRef(
    PanResponder.create({
      /* claim vertical drags — the handle area and any non-input whitespace */
      onMoveShouldSetPanResponder: (_e, g) =>
        g.dy > 10 && Math.abs(g.dy) > Math.abs(g.dx) * 1.2,
      onPanResponderMove: (_e, g) => {
        if (exitingRef.current) return;
        const dy = Math.max(0, g.dy);
        dragY.setValue(dy);
        /* dim fades with the drag, in step with the panel */
        dim.setValue(Math.min(1, Math.max(0.25, 1 - dy / (panelHeight.current * 0.5))));
      },
      onPanResponderRelease: (_e, g) => {
        if (exitingRef.current || g.dy <= 0) return; // upward — nothing to do
        const flung = g.vy >= FLING_VELOCITY;
        const past = g.dy > panelHeight.current * DISMISS_RATIO;
        if (flung || past) {
          requestDismiss();
        } else {
          /* not enough force — the panel catches back onto SPRING_SHEET */
          Animated.spring(dragY, { toValue: 0, ...SPRING_SHEET, useNativeDriver: true }).start();
          Animated.timing(dim, {
            toValue: 1,
            duration: 160,
            useNativeDriver: true,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(dragY, { toValue: 0, ...SPRING_SHEET, useNativeDriver: true }).start();
      },
    }),
  ).current;

  const showPanHandlers = dismissible && !exitingRef.current ? pan.panHandlers : {};

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* dims the screen area behind/above the panel */}
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim, opacity: dim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }) }]} />
      <View pointerEvents="box-none" style={styles.dock}>
        <Animated.View
          pointerEvents="auto"
          onLayout={(e) => (panelHeight.current = e.nativeEvent.layout.height)}
          style={[
            styles.panel,
            style,
            /* white runs edge-to-edge behind the system nav bar, but the
             * content is padded above it — CTA and inputs always get space
             * before the bottom navigation bar. Keyboard height joins so a
             * focused input lifts everything above the keys. */
            { paddingBottom: insets.bottom + kbHeight },
            {
              transform: [{ translateY: rise }, { translateY: dragY }],
            },
          ]}
          {...showPanHandlers}
        >
          {/* while the keyboard is up, the whole block slides to sit on it —
           * otherwise the Verify CTA stays buried under the keys */}
          <View style={{ flex: 1, justifyContent: kbHeight > 0 ? "flex-end" : "flex-start" }}>
            {children}
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  /* dock: full-width anchor that centers the panel — phones fill the width,
   * tablets cap the sheet at 560 and center it */
  dock: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    top: 96, // design: content chrome stays visible above the sheet
    alignItems: "center",
  },
  panel: {
    width: "100%",
    maxWidth: 560,
    // Design's sheet fill — opaque so the dimmed screen never bleeds through
    // (the verify sheet was transparent and rendered the wrong colour).
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.card * 2,
    borderTopRightRadius: radii.card * 2,
    overflow: "hidden",
  },
});
