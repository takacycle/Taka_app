/**
 * A single onboarding slide's copy pair — headline + supporting body,
 * exactly the Figma hierarchy. The wrapping screen positions it
 * bottom-anchored above the dots/button chrome.
 */
import { spacing, type } from "../../lib/theme";
import { Text } from "../ui/app-text";

export interface IntroSlideData {
  headline: string;
  body: string;
}

export function IntroSlide({ slide }: { slide: IntroSlideData }) {
  return (
    <>
      <Text style={[type.heroOnPhoto, { textAlign: "center" as const, marginBottom: spacing(2) }]}>
        {slide.headline}
      </Text>
      <Text style={[type.bodyOnPhoto, { textAlign: "center" as const, marginBottom: spacing(5) }]}>
        {slide.body}
      </Text>
    </>
  );
}
