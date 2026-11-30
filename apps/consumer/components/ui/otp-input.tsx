/**
 * OtpCodeInput — standalone 6-digit entry used by the OTP sheet.
 *
 * Translated from the design language's web OTP reference (be-ui-otp-input):
 *  - individual digit slots, responsive: N boxes always fill exactly the row
 *    width (the fixed-width version overflowed the S21 screen to the right)
 *  - filled digits POP in on a spring (y 14→0 + scale 0.6→1, stiffness 500)
 *  - active empty slot shows a blinking caret
 *  - `status` drives border color: error shakes the whole row once,
 *    success tints green
 *  - a single invisible TextInput drives the digits (same UX as before:
 *    tap anywhere on the row, type, autofocus optional)
 *
 * API mirrors the reference: value/onChange/onComplete/status/hint props.
 */
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  
  TextInput,
  View,
  type TextInputInstance,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { Text } from "./app-text";
import { useEffect, useRef } from "react";
import { colors, radii } from "../../lib/theme";
import { SPRING_POP, SHAKE_KEYFRAMES, SHAKE_STEP_MS } from "../../lib/motion";

const DIGIT_IN_MS = 220; // web EASE_OUT 0.22s

export function OtpCodeInput({
  value,
  onChange,
  onComplete,
  length = 6,
  status = "idle",
  autoFocus = false,
  boxStyle,
  style,
}: {
  value: string;
  onChange: (code: string) => void;
  onComplete?: (code: string) => void;
  length?: number;
  status?: "idle" | "error" | "success";
  autoFocus?: boolean;
  boxStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}) {
  const inputRef = useRef<TextInputInstance | null>(null);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");
  const activeIndex = Math.min(value.length, length - 1);

  /* Autofocus — deliberately NOT the TextInput's autoFocus prop. Android
   * swallows focus while the host view is still animating in (and loses
   * zero-height inputs entirely), so focus is scheduled after the sheet's
   * entrance spring has landed. */
  useEffect(() => {
    if (!autoFocus) return;
    const delay = Platform.OS === "android" ? 700 : 50;
    const t = setTimeout(() => inputRef.current?.focus(), delay);
    return () => clearTimeout(t);
  }, [autoFocus]);

  /* error shake — one pass of the web keyframes */
  const isError = status === "error";
  const shake = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!isError) {
      shake.setValue(0);
      return;
    }
    const steps: Animated.CompositeAnimation[] = [];
    for (let i = 0; i < SHAKE_KEYFRAMES.length - 1; i++) {
      steps.push(
        Animated.timing(shake, {
          toValue: SHAKE_KEYFRAMES[i + 1],
          duration: SHAKE_STEP_MS,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
    }
    Animated.sequence(steps).start();
  }, [isError, shake]);

  const commit = (raw: string) => {
    const code = raw.replace(/\D/g, "").slice(0, length);
    onComplete?.(code); // cheap notify; callers track completeness off value
    onChange(code);
  };

  return (
    <Animated.View
      style={[
        styles.row,
        style,
        { transform: [{ translateX: shake }] },
      ]}
    >
      <Pressable
        onTouchStart={() => {
          // Reliable keyboard reopen: focus the hidden TextInput on any tap
          // of the digit slots. onTouchStart fires before onPress for
          // faster keyboard response on both iOS and Android.
          inputRef.current?.focus();
        }}
        onStartShouldSetResponder={() => true}
        style={styles.slots}
      >
        {digits.map((digit, i) => (
          <DigitSlot
            key={i}
            digit={digit}
            active={status === "idle" && i === activeIndex}
            popKey={`${i}:${digit}`} // remount only when THIS slot's char changes
            boxStyle={boxStyle}
            status={status}
            showCaret={status === "idle" && digit === "" && i === activeIndex}
          />
        ))}
      </Pressable>
      <TextInput
        ref={inputRef}
        style={styles.hiddenInput}
        pointerEvents="none"
        value={value}
        onChangeText={commit}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        maxLength={length}
        returnKeyType="done"
        blurOnSubmit={false}
        selectTextOnFocus={false}
        accessibilityLabel="One-time passcode"
      />
    </Animated.View>
  );
}

/* ---------------- single slot ---------------- */

function DigitSlot({
  digit,
  active,
  showCaret,
  popKey,
  boxStyle,
  status,
}: {
  digit: string;
  active: boolean;
  showCaret: boolean;
  popKey: string;
  boxStyle?: StyleProp<ViewStyle>;
  status: "idle" | "error" | "success";
}) {
  const boarderColor =
    status === "success"
      ? colors.primary
      : status === "error"
        ? colors.statusDanger
        : active
          ? colors.textStrong
          : digit !== ""
            ? colors.textStrong
            : colors.ozoneGray;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.box,
        { borderColor: boarderColor },
        boxStyle,
      ]}
    >
      {digit !== "" ? (
        <AnimatedDigit key={popKey} char={digit} />
      ) : showCaret ? (
        <Caret />
      ) : null}
    </View>
  );
}

function AnimatedDigit({ char }: { char: string }) {
  const y = useRef(new Animated.Value(14)).current;
  const scale = useRef(new Animated.Value(0.6)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(y, { toValue: 0, ...SPRING_POP, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, ...SPRING_POP, useNativeDriver: true }),
      Animated.timing(fade, {
        toValue: 1,
        duration: DIGIT_IN_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [y, scale, fade]);

  return (
    <Animated.View
      style={[styles.digitWrap, { opacity: fade, transform: [{ translateY: y }, { scale }] }]}
    >
      <Text style={styles.digit}>{char}</Text>
    </Animated.View>
  );
}

function Caret() {
  const blink = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blink, { toValue: 0, duration: 500, useNativeDriver: true }),
        Animated.timing(blink, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [blink]);
  return <Animated.View style={[styles.caret, { opacity: blink }]} />;
}

const styles = StyleSheet.create({
  row: {
    width: "100%",
  },
  /* flex:1 — Pressable fills the entire row so any tap focuses the input;
   * boxes center themselves once they hit their 64pt cap on wide screens */
  slots: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  /* flex:1 — boxes always sum exactly to row width, can never overflow */
  box: {
    flex: 1,
    minHeight: 56, /* guaranteed tall enough on narrow screens */
    maxWidth: 64,
    aspectRatio: 3 / 4,
    borderRadius: radii.otpBox,
    backgroundColor: colors.ozoneGray,
    borderWidth: 1.6,
    alignItems: "center",
    justifyContent: "center",
  },
  digitWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  digit: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.textStrong,
  },
  caret: {
    width: 2,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  /* The invisible digits driver. Android CANNOT focus a zero-height input —
   * the keyboard silently never opens — so this keeps a real (1pt) layout
   * under the slots and is tap-transparent (taps reach the Pressable row,
   * which focuses it programmatically). */
  hiddenInput: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: 1,
    opacity: 0,
  },
});
