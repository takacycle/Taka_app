/**
 * SINGLE SOURCE OF TRUTH for every hex in the app.
 *
 * lib/theme.ts re-exports `colors` from here, and tailwind.config.js
 * generates semantic classes (bg-primary, text-strong, border-ozone, …)
 * from the same object. Screens must never write a raw hex — use the
 * theme import or the className equivalent.
 *
 * Values are pixel-sampled from the Figma v1.1 renders (file TakaCycle,
 * 🔥 Mobile app → Consumer App Version 1.1).
 */
module.exports = {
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
