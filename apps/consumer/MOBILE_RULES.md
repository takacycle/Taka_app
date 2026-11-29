# React Native + Expo + NativeWind UI Constraints

You are a Senior React Native & Expo UI Engineer. You MUST strictly obey mobile layout rules. Never write web HTML or web-only CSS.

## 1. Core Component Rules
- NEVER use HTML tags (`<div>`, `<span>`, `<p>`, `<button>`, ``, `<input>`).
- ALWAYS use React Native primitives: `<View>`, `<Text>`, `<Pressable>` / `<TouchableOpacity>`, `<Image>`, `<TextInput>`, `<ScrollView>`, `<FlatList>`.
- EVERY string of text MUST be wrapped inside a `<Text>` component. Bare text inside a `<View>` crashes the app.
- Use `SafeAreaProvider` from `react-native-safe-area-context` for top-level screens so content does not overlap the notch, status bar, or dynamic island.

## 2. Layout & Flexbox Rules (Critical)
- Default `flexDirection` in React Native is `column` (NOT `row`). Always explicitly add `flex-row` when placing items side-by-side.
- NEVER use `display: grid` or Tailwind `grid` / `grid-cols-*` classes. Use nested Flexbox (`flex-row`, `flex-wrap`, `gap-*`) instead.
- NEVER use `100vh`, `100vw`, `calc()`, `position: fixed`, or `z-index` hacks that rely on web stacking contexts. Use `flex-1` for full-height containers. `absolute` positioning is allowed only within a `relative` parent for overlays.
- When using `<ScrollView>`, NEVER put `justify-center` or `items-center` on `className` directly—put layout alignment on `contentContainerStyle` (or `contentContainerClassName` in NativeWind).
- Never nest a `<FlatList>` inside a `<ScrollView>` with the same scroll direction.
- Avoid `aspectRatio` on digit boxes or small components on narrow screens — it can collapse to near-zero height. Use explicit `minHeight` instead.

## 3. Styling & NativeWind Rules
- Use NativeWind (`className`) as the primary styling method.
- NO CSS cascade: styles on a `<View>` (like `text-white` or `font-bold`) DO NOT inherit down to child `<Text>` components. Always apply text color, font size, and font weight directly on `<Text>`.
- Avoid `space-x-*` and `space-y-*` if they behave inconsistently; prefer `gap-*` on flex containers.
- Borders require explicit width and color (e.g., `border border-ozone`).
- Shadows differ between iOS and Android. For cross-platform elevation, combine Tailwind shadow classes with `elevation` or keep borders crisp (`border border-ozone`).
- Every input minimum 56pt tall, 1.6pt ozone border, 12pt radius — via shared `AppTextField` token. Never a bare `TextInput` (request-pickup inline inputs are grandfathered).
- Buttons: `layout.buttonHeight` = 42pt, radius 30, 10px label gap. All CTAs use this unless a specific screen overrides.
- Header pattern: detail screens use `CenterHeader` (36pt circular back button + centered 18pt semibold title, `components/ui/center-header.tsx`); tab screens use a plain centered title, no back button.
- Auth pages: `paddingTop: insets.top + spacing(3)` (+12pt below status bar).
- SVG icons: `stroke="currentColor"`.
- No duplicate steps: name asked once, avatar chosen once.
- COLORS: never write a hex anywhere. One source of truth: `lib/tailwind-palette.js` (imported by `lib/theme.ts` as `colors` AND by `tailwind.config.js`, which exposes semantic classes: `bg-primary bg-primary-soft bg-surface bg-surface-alt bg-ozone bg-warn-soft bg-info-soft bg-danger-soft bg-gold-soft bg-row-highlight text-strong text-body text-muted text-warn text-info text-danger text-gold border-ozone …`). StyleSheet styles use `colors.token`; classNames use the semantic classes. Enforced by `scripts/color-sweep.mjs` (re-runnable codemod).
- Screen rhythm: 20pt screen edge padding (`px-[20px]`), 12pt header padding, 16pt card padding, card radius 16, inner tiles radius 12, section gap 16.
- Data layer: screens NEVER call Supabase/AsyncStorage directly. Screens import lib functions (`lib/*.ts`); every lib keeps real Supabase shapes and flips to demo data automatically when env keys are absent (pattern: `lib/notifications.tsx`, `lib/my-pickups.ts`).
- Emoji are assets: designs use native emoji (👑 🔥 🏆 ⭐ 📅 ♻️) — render as `<Text>` emoji, no image files.
- Phone + SMS-OTP only. No passwords anywhere.

## 4. Output Discipline
- Do NOT rewrite entire files unless explicitly asked. Return only the modified component or style block.
- When fixing a visual bug, briefly state *why* the previous mobile layout failed (e.g., missing `flex-1` on parent, text style placed on `<View>`) before giving the fix.
- Do NOT use `position: 'absolute'` or `zIndex` for stacked card effects. Build stacked effects using normal vertical column wrapper (`alignItems: 'center'`, `width: '100%'`) with sibling Views — React Native paints siblings in order, second renders on top.
