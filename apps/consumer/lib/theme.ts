/**
 * Takacycle design tokens + shared styles — consumer app.
 *
 * Colors live in tailwind-palette.js (single source of truth shared with
 * tailwind.config.js, which turns them into semantic classes like
 * `bg-primary` / `text-strong`). Values are pixel-sampled from the Figma
 * v1.1 design renders (source of truth: Figma file `TakaCycle` →
 * 🔥 Mobile app → Consumer App Version 1.1). Reference renders + sampling
 * history: ../../design-exports/ (at repo parent level).
 *
 * Fonts: TODO exact family/weights pending Figma text-node export;
 * until then system fonts match the existing screens.
 */
import { palette } from "./tailwind-palette";

export const colors = { ...palette, primaryBorder: palette.primary } as typeof palette & {
  primaryBorder: string;
};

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
  screenPaddingH: 20,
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
