/**
 * Tab bar icons — exact vectors from the Figma file (solar / fluent icon
 * sets, exported as SVG from the "Bottom Nav" component set). All fills and
 * strokes use currentColor, so the tint comes from the `color` prop.
 */
import Svg, { type SvgProps } from "react-native-svg";
import HomeBoldSrc from "../../assets/icons/nav/home-bold.svg";
import HomeLinearSrc from "../../assets/icons/nav/home-linear.svg";
import PickupsBoldSrc from "../../assets/icons/nav/pickups-bold.svg";
import PickupsLinearSrc from "../../assets/icons/nav/pickups-linear.svg";
import PointsBoldSrc from "../../assets/icons/nav/points-bold.svg";
import PointsLinearSrc from "../../assets/icons/nav/points-linear.svg";
import CommunitySrc from "../../assets/icons/nav/community.svg";
import ProfileBoldSrc from "../../assets/icons/nav/profile-bold.svg";
import ProfileLinearSrc from "../../assets/icons/nav/profile-linear.svg";
import { colors } from "../../lib/theme";

export interface NavIconProps {
  color: string;
  size?: number;
}

function Tinted({ size = 24, color, Src }: NavIconProps & { Src: React.ComponentType<SvgProps> }) {
  return <Src width={size} height={size} fill="currentColor" style={{ color } as never} />;
}

export function HomeOutline({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={HomeLinearSrc} />;
}

export function HomeFill({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={HomeBoldSrc} />;
}

export function PickupsOutline({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={PickupsLinearSrc} />;
}

export function PickupsFill({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={PickupsBoldSrc} />;
}

export function PointsOutline({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={PointsLinearSrc} />;
}

export function PointsFill({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={PointsBoldSrc} />;
}

export function CommunityOutline({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={CommunitySrc} />;
}

export function CommunityFill({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={CommunitySrc} />;
}

export function ProfileOutline({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={ProfileLinearSrc} />;
}

export function ProfileFill({ color, size }: NavIconProps) {
  return <Tinted size={size} color={color} Src={ProfileBoldSrc} />;
}

// keep tree-shaking honest — colors re-exported for consumers that tint by state
export const NAV_TINT = { active: colors.primary, inactive: colors.textMuted };
