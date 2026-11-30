/**
 * Tab bar icons — user-selected vectors (SVG Repo), one glyph per tab used
 * for BOTH states, tinted by the `color` prop: muted when inactive, primary
 * green when active — the exact contract the Community icon already had.
 * All fills and strokes use currentColor.
 */
import Svg, { type SvgProps } from "react-native-svg";
import HomeSrc from "../../assets/icons/nav/home.svg";
import PickupsSrc from "../../assets/icons/nav/pickups.svg";
import PointsSrc from "../../assets/icons/nav/points.svg";
import CommunitySrc from "../../assets/icons/nav/community.svg";
import ProfileSrc from "../../assets/icons/nav/profile.svg";
import { colors } from "../../lib/theme";

export interface NavIconProps {
  color: string;
  size?: number;
}

function Tinted({ size = 24, color, Src }: NavIconProps & { Src: React.ComponentType<SvgProps> }) {
  /* No `fill` prop here — passing one overrides each file's own `fill="none"`
   * root and floods stroke-only glyphs with an accidental solid fill (open
   * arcs auto-close into blobs). Each SVG file carries its own explicit
   * fills/strokes; this wrapper only sizes + tints. */
  return <Src width={size} height={size} style={{ color } as never} />;
}

/* One proven glyph per tab — outline/fill states come from the tint change,
 * mirroring how Community has always rendered. */
export function HomeOutline({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={HomeSrc} />;
}

export function HomeFill({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={HomeSrc} />;
}

export function PickupsOutline({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={PickupsSrc} />;
}

export function PickupsFill({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={PickupsSrc} />;
}

export function PointsOutline({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={PointsSrc} />;
}

export function PointsFill({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={PointsSrc} />;
}

export function CommunityOutline({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={CommunitySrc} />;
}

export function CommunityFill({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={CommunitySrc} />;
}

export function ProfileOutline({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={ProfileSrc} />;
}

export function ProfileFill({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={ProfileSrc} />;
}

// keep tree-shaking honest — colors re-exported for consumers that tint by state
export const NAV_TINT = { active: colors.primary, inactive: colors.textMuted };
