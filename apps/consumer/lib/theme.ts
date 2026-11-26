/**
 * Takacycle design tokens + shared styles — consumer app.
 *
 * Values are pixel-sampled from the Figma v1.1 design renders (source of truth:
 * Figma file `TakaCycle` → 🔥 Mobile app → Consumer App Version 1.1). Reference
 * renders + sampling history: ../../design-exports/ (at repo parent level).
 *
 * Fonts: TODO exact family/weights pending Figma text-node export (rate limit);
 * until then system fonts match the existing screens.
 */

export const colors = {
  /* Brand */
  primary: "#3EA35F", // action green: buttons, selected states, badges
  primaryDark: "#1E4520", // logo dark green, deep surfaces
  primarySoft: "#F0FFF5", // tinted fills: icon circles, selected cards
  primaryBorder: "#3EA35F", // selected card border (same as primary)

  /* Splash */
  splashBg: "#E9FCCF",
  splashWatermark: "#E3F6C9",

  /* Surfaces */
  surface: "#FFFFFF",
  surfaceAlt: "#FAFAFA", // cards + text-field fills
  ozoneGray: "#E5E5E5", // OTP digit boxes

  /* Text */
  textStrong: "#272727", // headings
  textBody: "#515050", // labels
  textMuted: "#868686", // helper text
  textOnPhoto: "#FAFAFA", // white headings on full-bleed photos

  /* Statuses (carried from existing screens) */
  statusInfo: "#2972FE",
  statusSuccess: "#3EA35F",
  statusDanger: "#DC2626",
  statusNeutral: "#868686",
  accentHighlight: "#F3D413", // yellow "Login" link on Get Started — TBD exact hex

  /* Status chips (sampled from the Figma Status component-set render) */
  chipWarnBg: "#FFCA90", // "In Transit" — sampled from home render chip pill
  chipWarnFg: "#FF8800",
  chipWarnDot: "#FF8800",
  chipInfoBg: "#E5EEFF", // "Schedule"
  chipInfoFg: "#005BE4",
  chipInfoDot: "#0062FF",
  chipSuccessBg: "#F0FFF5", // "Completed" (= primarySoft family)
  chipSuccessFg: "#3EA35F",
  chipSuccessDot: "#3EA35F",
  chipDangerBg: "#FFEBEB", // "Under review" / danger tints (no Figma sample — tint of statusDanger)

  /* Home widgets (sampled from the 2x home render) */
  primaryDeep: "#369655", // darker green fill of the points-card stat row
  accentLime: "#F6FF00", // neon stat dividers inside the points card
  progressNeon: "#0DFF00", // challenge progress-bar fill
  bannerGoldBg: "#FFF3DC", // "You're #N" leaderboard banner
  bannerGoldFg: "#FFA700",
  bannerLaurel: "#FFBA57",
  rowHighlight: "#F1FFF6", // "You" row tint in the leaderboard
  medalGold: "#FFD700", // leaderboard podium / rank 1
  medalSilver: "#C0C0C0", // rank 2
  medalBronze: "#CD7F32", // rank 3
  scrim: "#0C2A40", // dim layer behind sheets/photo overlays (challenge shade, spring sheet)
} as const;

/** Spacing scale (4pt grid). */
export const spacing = (n: number) => n * 4;

/** Border radii */
export const radii = {
  pill: 999, // buttons are fully-rounded pills
  card: 16,
  input: 12,
  otpBox: 12,
} as const;

export const layout = {
  screenPaddingH: 24,
  /** Figma "Button" component: Fill 353 × Hug 42, radius 30, 12px v-padding,
   * 10px gap between label and trailing icon. Big action CTAs override
   * taller (58) per the flow's primary-action decision. */
  buttonHeight: 42,
  fieldHeight: 56, // input standard minimum — matches textField token
} as const;

/* ---------- Shared building blocks (extend as screens arrive) ---------- */

export const pillButton = (disabled?: boolean) =>
  ({
    minHeight: layout.buttonHeight,
    borderRadius: radii.pill,
    backgroundColor: disabled ? colors.textMuted : colors.primary,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    paddingHorizontal: spacing(6),
    columnGap: 10, // Figma Button: 10px between label and trailing icon
  });

export const pillButtonText = {
  color: colors.surface,
  fontSize: 15,
  fontWeight: "600" as const,
};

/**
 * TextInput standard (app-wide minimum) — sampled from the Figma v1.1
 * input spec + the user's "fuller and richer" direction:
 *   minHeight 56, 1.6pt border in ozone gray, 12pt radius.
 * Even untouched usages of this token meet the standard; the shared
 * <AppTextField /> component (components/ui/text-field.tsx) adds the
 * focus wake-up (green border, white fill) on top. NO password fields
 * anywhere — auth is phone + SMS-OTP only.
 */
export const textField = {
  minHeight: 56,
  borderRadius: radii.input,
  backgroundColor: colors.surfaceAlt,
  borderWidth: 1.6,
  borderColor: colors.ozoneGray,
  paddingHorizontal: spacing(4),
  paddingVertical: spacing(3.5),
  fontSize: 16,
  color: colors.textStrong,
} as const;

export const fieldLabel = {
  fontSize: 17,
  color: colors.textBody,
  marginBottom: spacing(2),
};

export const helperText = {
  fontSize: 13,
  color: colors.textMuted,
  marginTop: spacing(1.5),
};

/* ---------- Typography (until fonts land) ---------- */

export const type = {
  screenTitle: { fontSize: 24, fontWeight: "600" as const, color: colors.textStrong },
  sectionHeading: { fontSize: 20, fontWeight: "600" as const, color: colors.textStrong },
  cardHeading: { fontSize: 18, fontWeight: "600" as const, color: colors.textStrong },
  body: { fontSize: 16, color: colors.textBody },
  bodyOnPhoto: { fontSize: 16, color: colors.textOnPhoto },
  heroOnPhoto: { fontSize: 34, fontWeight: "700" as const, color: colors.textOnPhoto },
  labelSmall: { fontSize: 13, color: colors.textMuted },
};
