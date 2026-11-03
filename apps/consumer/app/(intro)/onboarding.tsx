/**
 * Onboarding 01–03 (Figma frames: Onboarding 01/02/03) — REAL art build.
 * Each slide carries its full-bleed photo asset (extracted from the
 * Figma renders; text-free bands), with wordmark, skip, copy, dots and
 * CTA as fixed chrome above the pager.
 */
import { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  type ImageSourcePropType,
  useWindowDimensions,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { markIntroComplete } from "../../lib/onboarding-settings";
import { colors, layout, spacing, type } from "../../lib/theme";
import { PhotoBackdrop } from "../../components/intro/photo-backdrop";
import { IntroTopBar } from "../../components/intro/intro-top-bar";
import { IntroDots } from "../../components/intro/intro-dots";
import { PillButton } from "../../components/ui/pill-button";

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
  const { width: pageWidth } = useWindowDimensions();
  const pager = useRef<ScrollView>(null);
  const [index, setIndex] = useState(0);

  const finish = () => {
    void markIntroComplete();
    router.replace("/(intro)/get-started");
  };

  const goNext = () => {
    if (index >= SLIDES.length - 1) return finish();
    pager.current?.scrollTo({ x: (index + 1) * pageWidth, animated: true });
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(
      Math.min(
        SLIDES.length - 1,
        Math.max(0, Math.round(e.nativeEvent.contentOffset.x / pageWidth))
      )
    );
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        scrollEventThrottle={32}
      >
        {SLIDES.map((slide, i) => (
          <PhotoBackdrop key={i} source={slide.photo} style={{ width: pageWidth }} />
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

        <Text style={styles.headline}>{SLIDES[index].headline}</Text>
        <Text style={styles.body}>{SLIDES[index].body}</Text>

        <IntroDots count={SLIDES.length} active={index} />

        <PillButton
          label={index >= SLIDES.length - 1 ? "Get Started" : "Next ›"}
          variant="photo"
          onPress={goNext}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.primaryDark,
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
});
