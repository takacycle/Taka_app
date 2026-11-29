/** @type {import('tailwindcss').Config} */
const palette = require("./lib/tailwind-palette.js");

/**
 * Palette key → Tailwind color name. Derived keys get semantic class names:
 *   bg-primary, bg-primary-soft, bg-surface-alt, text-strong, text-body,
 *   text-muted, border-ozone, bg-warn-soft, text-warn, bg-gold-soft, …
 * Everything resolves to the same hexes lib/theme.ts uses — one source of truth.
 */
const NAMES = {
  primary: "primary",
  primaryDark: "primary-dark",
  primarySoft: "primary-soft",
  primaryDeep: "primary-deep",
  splashBg: "splash",
  splashWatermark: "splash-watermark",
  surface: "surface",
  surfaceAlt: "surface-alt",
  ozoneGray: "ozone",
  textStrong: "strong",
  textBody: "body",
  textMuted: "muted",
  textOnPhoto: "on-photo",
  statusInfo: "info",
  statusSuccess: "success",
  statusDanger: "danger",
  statusNeutral: "neutral",
  accentHighlight: "accent",
  chipWarnBg: "warn-soft",
  chipWarnFg: "warn",
  chipInfoBg: "info-soft",
  chipInfoFg: "info-fg",
  chipSuccessBg: "success-soft",
  chipSuccessFg: "success-fg",
  chipDangerBg: "danger-soft",
  accentLime: "lime",
  chartTeal: "chart-teal",
  progressNeon: "neon",
  bannerGoldBg: "gold-soft",
  bannerGoldFg: "gold",
  bannerLaurel: "gold-laurel",
  rowHighlight: "row-highlight",
  medalGold: "medal-gold",
  medalSilver: "medal-silver",
  medalBronze: "medal-bronze",
  scrim: "scrim",
};

const semanticColors = Object.fromEntries(
  Object.entries(NAMES).map(([key, name]) => [name, palette[key]]),
);

module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: semanticColors,
    },
  },
  plugins: [],
};
