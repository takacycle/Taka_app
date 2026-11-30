/**
 * Onboarding 01–03 (Figma frames: Onboarding 01/02/03) — REAL art build.
 * Each slide carries its full-bleed photo asset (extracted from the
 * Figma renders; text-free bands), with wordmark, skip, copy, dots and
 * CTA as fixed chrome above the pager.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  View,
  Pressable,
  StyleSheet,
  ScrollView,
  type ImageSourcePropType,
  useWindowDimensions,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
  type ScrollViewInstance,
} from "react-native";
import { Text } from "./../../components/ui/app-text";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { markIntroComplete } from "../../lib/onboarding-settings";
import { colors, layout, spacing, type } from "../../lib/theme";
import { PhotoBackdrop } from "../../components/intro/photo-backdrop";
import { IntroTopBar } from "../../components/intro/intro-top-bar";
import { IntroDots } from "../../components/intro/intro-dots";
import { PillButton } from "../../components/ui/pill-button";
import { PopIn } from "../../components/ui/pop-in";

/* Copy — exact from the Figma frames (frame names don't match dot order;
 * the visual run order is authoritative). */
const SLIDES: Array<{ headline: string; body: string; photo: ImageSourcePropType }> = [
  {
    headline: "Collect your plastics",
    body: "Gather clean PET plastic bottles in your TakaCycle sack. Every bottle counts towards a cleaner Ghana.",
    photo: require("../../assets/intro/onboarding-collect.jpg"),
  },
  {
    headline: "Earn rewards for every kilogram",
    body: "Get Taka Points for verified plastic weight. Redeem for airtime, data bundles, and more!",
    photo: require("../../assets/intro/onboarding-rewards.jpg"),
  },
  {
    headline: "We come to your doorstep",
    body: "Schedule a pickup and our verified agents will collect your plastics right from your doorstep.",
    photo: require("../../assets/intro/onboarding-doorstep.jpg"),
  },
];

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { width: pageWidth, height: pageHeight } = useWindowDimensions();
  const pager = useRef<ScrollViewInstance | null>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const pageCount = SLIDES.length;

  /* live scroll position → photo parallax + slide pop (native driven) */
  const scrollX = useRef(new Animated.Value(0)).current;

  const finish = () => {
    void markIntroComplete();
    router.replace("/(intro)/get-started");
  };

  const goNext = () => {
    if (index >= pageCount - 1) return finish();
    pager.current?.scrollTo({ x: (index + 1) * pageWidth, animated: true });
  };

  /* JS-side: updates headline/dots/CTA the moment the rounded page changes.
   * GUARDED — setState only fires on an actual page change, not on every
   * scroll event (60 wakeups/sec starves the JS thread on Android dev and
   * stutters the whole screen). The Animated.event itself is memoized once
   * so the ScrollView's native event mapping is never re-attached mid-drag
   * (re-attach = one-frame jump = visible glitch). */
  const onScroll = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
        useNativeDriver: true,
        listener: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
          const next = Math.min(
            pageCount - 1,
            Math.max(0, Math.round(e.nativeEvent.contentOffset.x / Math.max(1, pageWidth))),
          );
          if (next !== indexRef.current) {
            indexRef.current = next;
            setIndex(next);
          }
        },
      }),
    [scrollX, pageCount, pageWidth],
  );

  return (
    <View style={styles.screen}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {/* Slides get explicit dims — a flex quirk inside horizontal pagers
            on Android leaves flex-children heightless and jumpy. Each slide
            pops (scale) and parallaxes (translateX) toward/away from center
            while scrolling — the deliberate "lift" from the design language. */}
        {SLIDES.map((slide, i) => (
          <AnimatedSlide
            key={i}
            slide={slide}
            index={i}
            scrollX={scrollX}
            pageWidth={pageWidth}
            pageHeight={pageHeight}
          />
        ))}
      </ScrollView>

      {/* fixed chrome over the sliding photos */}
      <View
        style={[
          styles.chrome,
          {
            position: "absolute",
            top: insets.top,
            bottom: insets.bottom + spacing(6),
            left: 0,
            right: 0,
          },
        ]}
      >
        <IntroTopBar onSkip={finish} />

        <View style={{ flex: 1 }} />

        <SlideCopy key={index} headline={SLIDES[index].headline} body={SLIDES[index].body} />

        <IntroDots count={SLIDES.length} active={index} />

        <Pressable
          onPress={goNext}
          style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
        >
          <Text style={styles.ctaLabel}>{index >= SLIDES.length - 1 ? "Get Started" : "Next"}</Text>
          {index < SLIDES.length - 1 && (
            <Ionicons name="chevron-forward" size={20} color={colors.primary} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

/* ---------------- motion pieces ---------------- */

/** One pager page: pops toward focus (scale/opacity) and drifts slower
 * than the pager (parallax translateX) — the deliberate spring lift. */
function AnimatedSlide({
  slide,
  index,
  scrollX,
  pageWidth,
  pageHeight,
}: {
  slide: { headline: string; body: string; photo: ImageSourcePropType };
  index: number;
  scrollX: Animated.Value;
  pageWidth: number;
  pageHeight: number;
}) {
  const range = [(index - 1) * pageWidth, index * pageWidth, (index + 1) * pageWidth];

  const scale = scrollX.interpolate({
    inputRange: range,
    outputRange: [0.94, 1.05, 0.94],
    extrapolate: "clamp",
  });
  const opacity = scrollX.interpolate({
    inputRange: range,
    outputRange: [0.55, 1, 0.55],
    extrapolate: "clamp",
  });
  const parallax = scrollX.interpolate({
    inputRange: range,
    outputRange: [14, 0, -14],
    extrapolate: "clamp",
  });

  return (
    <Animated.View
      style={{
        width: pageWidth,
        height: pageHeight,
        opacity,
        transform: [{ scale }, { translateX: parallax }],
      }}
    >
      <PhotoBackdrop source={slide.photo} style={{ flex: 1 }} />
    </Animated.View>
  );
}

/** The bottom copy band — typed from the shared PopIn (same spring family
 * as the tab bar content): rises + pops on every slide change. */
function SlideCopy({ headline, body }: { headline: string; body: string }) {
  return (
    <PopIn>
      <Text style={styles.headline}>{headline}</Text>
      <Text style={styles.body}>{body}</Text>
    </PopIn>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    /* All slides share one white base — the design's page background.
     * The slide pops (scale dips <1) reveal it cleanly at the edges. */
    backgroundColor: colors.surface,
  },
  chrome: {
    paddingHorizontal: layout.screenPaddingH,
  },
  headline: {
    ...type.heroOnPhoto,
    textAlign: "center",
    marginBottom: spacing(2),
  },
  body: {
    ...type.bodyOnPhoto,
    textAlign: "center",
    marginBottom: spacing(5),
  },
  cta: {
    height: 52,
    borderRadius: 999,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    columnGap: 10,
    shadowColor: colors.scrim,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 8,
  },
  ctaPressed: {
    opacity: 0.85,
  },
  ctaLabel: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: "600",
    fontFamily: "DMSans_600SemiBold",
  },
});
