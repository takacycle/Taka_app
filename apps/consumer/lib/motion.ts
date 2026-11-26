/**
 * Spring vocabulary — one shared physics language for every surface,
 * from the bottom nav to the OTP sheet to the onboarding slides.
 *
 * RN `Animated.spring` translation of the framer-motion params the design
 * language references (Kola bottom nav + the web OTP component's presets):
 *
 *   SPRING_GLIDE → SPRING_SWAP  (stiffness 460 / damping 30)  — tab pill glide
 *   SPRING_POP   → SPRING_PRESS (stiffness 500 / damping 30)  — squish/pop
 *   SPRING_SHEET → SPRING_PANEL(stiffness 420 / damping 40)  — slide-up panels
 *
 * Usage: Animated.spring(value, { ...SPRING_SHEET, toValue, useNativeDriver: true })
 * Tokens only — nothing here knows any colors.
 */

export const SPRING_GLIDE = {
  stiffness: 460,
  damping: 30,
  mass: 1,
} as const;

/** Slightly bouncier — intentional pop for content reveals. */
export const SPRING_POP = {
  stiffness: 500,
  damping: 30,
  mass: 1,
} as const;

/** Panels and sheets — softer catch, no jiggle on settle. */
export const SPRING_SHEET = {
  stiffness: 420,
  damping: 40,
  mass: 1,
} as const;

/** Error shake — same keyframes as the web OTP's x: [0,-5,5,-3,3,-1,0]. */
export const SHAKE_KEYFRAMES = [0, -5, 5, -3, 3, -1, 0] as const;
export const SHAKE_STEP_MS = 75; // 450ms total / 6 steps
