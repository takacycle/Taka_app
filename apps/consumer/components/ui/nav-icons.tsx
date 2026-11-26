/**
 * Tab bar icons — clean semantic SVG icons for the bottom navigation.
 *
 * All icons use `stroke` only (rock-solid in react-native-svg).
 * Outline state = strokeWidth 1.5   Fill state = strokeWidth 3
 * Tint via `color` prop; never hardcode colors — pass theme tokens.
 * Clean 0 0 24 24 viewBox so they scale predictably.
 *
 * Requires react-native-svg (Expo-supported, Expo Go compatible).
 */
import Svg, { Path, Circle, Line, Polyline, Polygon, Rect } from "react-native-svg";

export interface NavIconProps {
  color: string;
  size?: number;
}

/* ---------------- Home (house) ---------------- */

export function HomeOutline({ color, size = 24 }: NavIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Polyline points="9 22 9 12 15 12 15 22" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function HomeFill({ color, size = 24 }: NavIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Polyline points="9 22 9 12 15 12 15 22" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/* ---------------- Pickups (truck) ---------------- */

export function PickupsOutline({ color, size = 24 }: NavIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 17h14v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v1zM1 19h2v-2a2 2 0 0 1 2-2h2M17 19h2v-2a2 2 0 0 0-2-2h-2M5 17l2-6h10l2 6z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function PickupsFill({ color, size = 24 }: NavIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 17h14v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v1zM1 19h2v-2a2 2 0 0 1 2-2h2M17 19h2v-2a2 2 0 0 0-2-2h-2M5 17l2-6h10l2 6z"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/* ---------------- Points (star) ---------------- */

export function PointsOutline({ color, size = 24 }: NavIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21.02L12 17.77L5.82 21.02L7 14.14 2 9.27l5-4.87L12 2z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function PointsFill({ color, size = 24 }: NavIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21.02L12 17.77L5.82 21.02L7 14.14 2 9.27l5-4.87L12 2z"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/* ---------------- Community (three people stacked) ---------------- */

export function CommunityOutline({ color, size = 24 }: NavIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="9" cy="7" r="4" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      <Path d="M5 21v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx="19" cy="7" r="4" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
    </Svg>
  );
}

export function CommunityFill({ color, size = 24 }: NavIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="9" cy="7" r="4" stroke={color} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M5 21v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx="19" cy="7" r="4" stroke={color} strokeWidth={3} strokeLinejoin="round" />
    </Svg>
  );
}

/* ---------------- Profile (single person) ---------------- */

export function ProfileOutline({ color, size = 24 }: NavIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="5" r="3" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      <Path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <Line x1="12" y1="7" x2="12" y2="11" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

export function ProfileFill({ color, size = 24 }: NavIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="5" r="3" stroke={color} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      <Line x1="12" y1="7" x2="12" y2="11" stroke={color} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}
