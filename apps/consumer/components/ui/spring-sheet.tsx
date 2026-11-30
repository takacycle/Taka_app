/**
 * SpringSheet — the design-language bottom sheet (verify screen, signup, etc.).
 *
 * Mount animation: the panel rises from below on SPRING_SHEET physics
 * (420/40 ≈ the web language's SPRING_PANEL) while a sibling dim layer
 * fades in behind it. Pure Entry only — screens that contain the sheet
 * statically (like OTP verify) simply keep it mounted.
 *
 * Keyboard contract: on iOS the screen's KeyboardAvoidingView lifts the
 * sheet (the overlay lives inside it), so the sheet adds nothing there.
 * Android is different — with edge-to-edge enabled the window does NOT
 * resize for the keyboard, so nothing else lifts the sheet and it must
 * raise itself by the measured keyboard height. The keyboard is dismissed
 * before the sheet mounts (call sites), so keyboardDidShow always fires
 * fresh from the OTP input's autoFocus — a sheet mounted under an
 * already-open keyboard would miss the event entirely (the old blank-panel
 * bug). Content lays out top-down from the panel's top edge.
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
  /** Android-only: keyboard height. Edge-to-edge means the window never
   * resizes for the keyboard, so the panel pads itself above the keys.
   * iOS stays at 0 — the mounting screen's KeyboardAvoidingView lifts it. */
  const [kbLift, setKbLift] = useState(0);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const show = Keyboard.addListener("keyboardDidShow", (e) =>
      setKbLift(e.endCoordinates.height),
    );
    const hide = Keyboard.addListener("keyboardDidHide", () => setKbLift(0));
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
            /* white runs edge-to-edge behind the system nav bar; the content
             * is padded above it so the CTA and inputs always get space.
             * kbLift raises the content above the keyboard on Android —
             * iOS gets its lift from the screen's KeyboardAvoidingView. */
            { paddingBottom: insets.bottom + kbLift },
            {
              transform: [{ translateY: rise }, { translateY: dragY }],
            },
          ]}
          {...showPanHandlers}
        >
          {children}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  /* dock: full-width anchor that pins the panel to the container's bottom —
   * phones fill the width, tablets cap the sheet at 560 and center it */
  dock: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    top: 96, // design: content chrome stays visible above the sheet
    alignItems: "center",
    justifyContent: "flex-end",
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
