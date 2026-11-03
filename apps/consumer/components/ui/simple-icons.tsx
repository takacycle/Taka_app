/**
 * Simple stroke icons drawn to match the Figma line style (round caps,
 * ~1.6 stroke). Used where the design needs tinted line icons before the
 * icon-pack vectors land: header (chat/bell), pickup meta (clock/sack),
 * address (pin), chevrons, plus.
 * All tint via `color` — never hardcode colors here.
 */
import Svg, { Circle, Path } from "react-native-svg";

interface IconProps {
  color: string;
  size?: number;
}

const STROKE = 1.7;

export function ChatBubbleIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 4.2c4.5 0 7.9 2.9 7.9 6.6 0 3.7-3.4 6.6-7.9 6.6-.9 0-1.8-.1-2.6-.34L5.1 19.4l.9-3.2C4.6 15.1 4.1 13.6 4.1 11.9 4.1 7.9 7.5 4.2 12 4.2Z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function BellIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3.4c-3 0-4.9 2.2-4.9 4.9v3.1L5.6 14c-.3.5 0 1.1.6 1.1h11.6c.6 0 .9-.6.6-1.1l-1.5-2.6v-3c0-2.7-1.9-5-4.9-5Z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M10 17.9c.4.9 1.1 1.4 2 1.4s1.6-.5 2-1.4" stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
    </Svg>
  );
}

export function MapPinIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 21.2s6.3-5.5 6.3-10.4a6.3 6.3 0 1 0-12.6 0c0 4.9 6.3 10.4 6.3 10.4Z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="10.7" r="2.5" stroke={color} strokeWidth={STROKE} />
    </Svg>
  );
}

export function ClockIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="8.2" stroke={color} strokeWidth={STROKE} />
      <Path d="M12 7.4V12l3 1.9" stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
    </Svg>
  );
}

export function SackBagIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8.6 9.2h6.8l1.1 9.6a1.9 1.9 0 0 1-1.9 2.1H9.4a1.9 1.9 0 0 1-1.9-2.1L8.6 9.2Z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M9.7 9V7.7a2.3 2.3 0 0 1 4.6 0V9" stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
    </Svg>
  );
}

export function ChevronRightIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="m9.5 6.5 5.2 5.5-5.2 5.5"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function PlusIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5.6v12.8M5.6 12h12.8" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function FlameIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12.6 3.8c.3 2-.3 3.4-1.5 4.7-.9 1-1.9 1.7-2.4 3-.2.6-.3 1.2-.2 1.7-1 .7-1.5 1.7-1.2 3 .4 2 2.3 3.4 4.7 3.4 2.4 0 4.3-1.5 4.7-3.5.3-1.6-.4-3.1-1.6-4.2-1-1-1.5-2.4-1.5-4.3 0-1.3-.3-2.7-1-3.8Z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CrownIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 8.5 7 15h10l2-6.5-3.8 2.2L12 6.5 8.8 10.7 5 8.5Z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
