const palette = {
  /* Brand */
  primary: "#3EA35F", // action green: buttons, selected states, badges
  primaryDark: "#1E4520", // logo dark green, deep surfaces
  primarySoft: "#F0FFF5", // tinted fills: icon circles, selected cards
  primaryDeep: "#369655", // darker green fill of the points-card stat row

  /* Splash */
  splashBg: "#E9FCCF",
  splashWatermark: "#E3F6C9",

  /* Surfaces */
  surface: "#FFFFFF",
  surfaceAlt: "#FAFAFA", // cards + text-field fills
  ozoneGray: "#E5E5E5", // borders, OTP digit boxes

  /* Text */
  textStrong: "#272727", // headings
  textBody: "#515050", // labels
  textMuted: "#868686", // helper text
  textOnPhoto: "#FAFAFA", // headings on full-bleed photos

  /* Statuses */
  statusInfo: "#2972FE",
  statusSuccess: "#3EA35F",
  statusDanger: "#DC2626",
  statusNeutral: "#868686",
  accentHighlight: "#F3D413", // yellow "Login" link on Get Started

  /* Status chips */
  chipWarnBg: "#FFCA90",
  chipWarnFg: "#FF8800",
  chipInfoBg: "#E5EEFF",
  chipInfoFg: "#005BE4",
  chipSuccessBg: "#F0FFF5",
  chipSuccessFg: "#3EA35F",
  chipDangerBg: "#FFEBEB",

  /* Home widgets */
  accentLime: "#F6FF00", // neon stat dividers inside the points card
  chartTeal: "#3FC9BE", // My Impact monthly bar chart fill
  progressNeon: "#0DFF00", // challenge progress-bar fill
  bannerGoldBg: "#FFF3DC",
  bannerGoldFg: "#FFA700",
  bannerLaurel: "#FFBA57",
  rowHighlight: "#F1FFF6", // "You" row tint in the leaderboard
  medalGold: "#FFD700",
  medalSilver: "#C0C0C0",
  medalBronze: "#CD7F32",
  scrim: "#0C2A40", // dim layer behind sheets/photo overlays
};

/**
 * Export BOTH shapes so every consumer interops correctly:
 *  - `import { palette } from "./tailwind-palette"` (theme.ts, TS named import)
 *  - `require("./lib/tailwind-palette.js")` (tailwind.config.js — flat keys)
 * Without the `palette` key on module.exports, the TS named import is
 * `undefined` at runtime (Metro/CJS interop) — that was the startup crash.
 */
module.exports = { ...palette, palette, default: palette };

