# TakaCycle Consumer App — v1.1 Requirements & Build Plan

Source of truth: Figma file `TakaCycle` (key `b9WZLUCLnCzqUOwZYINvke`), page **🔥 Mobile app → Consumer App Version 1.1**.
Reference renders exported to `design-exports/` (outside the repo, one level up from `Taka_app/`).
Status date: 2026-11-02.

---

## 1. What already exists in code (audited)

The app under `apps/consumer` is functionally complete against the v1.0 backend
(Supabase OTP auth, RLS, 4 edge functions). Every flow talks to real data. The gap
to Figma v1.1 is therefore mostly **new screens + restyling**, not plumbing.

| Figma screen (v1.1) | Code today | Verdict |
|---|---|---|
| Splash Screen | none | 🆕 build |
| Onboarding 01–03 | none | 🆕 build |
| Get Started | none | 🆕 build (entry to sign up / login) |
| Personal Details (Sign Up) | sign-in is phone-OTP only | ⚠️ see Open Questions #1 |
| Account Type | none | ⚠️ see Open Questions #2 |
| Collection Sack | none | 🆕 build (mostly informational) |
| Phone Verification (OTP as bottom sheet, 6 boxes, resend countdown) | `app/(auth)/verify.tsx` exists | 🎨 restyle |
| home page for existing user | `(app)/index.tsx` | 🎨 restyle + add bottom nav |
| Pickups | `pickups.tsx` | 🎨 restyle |
| Request Pickup ×4 (wizard steps) | `request-pickup.tsx` (3-step wizard) | 🎨 restyle to match 4-step design |
| Track Pickup (map) | `pickup/[id]/track.tsx` | 🎨 restyle — **MapLibre, not Google Maps** (parked) |
| In-app call / Call / Chat / Agent details | none | 🆕 build (scope: see OQ #4) |
| points (main page + home widget), Points History ×2, Rewards ×3, Pickup Completion, Confirmation | points widget on home; `rewards.tsx`; no points page/history page | 🆕 points page + history 🎨 restyle rewards 🆕 pickup completion + confirmation |
| Community ×5, My Achievements ×3, champion | `leaderboard.tsx` + challenge widget on home | 🆕 challenges/achievements pages 🎨 restyle leaderboard |
| profile ×2, Edit Profile ×3, My Sacks ×3, Notification Preferences, Phone Verification (settings), share | `settings.tsx` (rows only, no profile page) | 🆕 profile/edit/sacks pages 🎨 restyle settings |
| Bottom Nav (component set) | no tab bar (push navigation only) | 🆕 add tab bar |
| notifications ×2 | push registration only, no inbox | 🆕 notification inbox |

**Known styling debt to fix globally:** two clashing greens in code (`#1f9d55` old
auth screens vs `#3ea35f` newer screens), no theme/token file, no custom fonts,
no shared components — each screen re-implements cards/buttons.

## 2. Sprint roadmap (agile, consumer first)

- **Sprint 0 (assets & foundations)** — design tokens doc, theme file
  (`lib/theme.ts`), font loading, `custom-icons.tsx` (SVG icon set exported from
  Figma), splash asset, onboarding illustrations. *No screens yet.*
- **Sprint 1 (first-run experience)** — Splash → Onboarding 01–03 (swipeable,
  skippable) → Get Started → auth screens restyled (OTP-verify bottom sheet) →
  Collection Sack intro → hands users to existing home dashboard.
- **Sprint 2 (home & navigation)** — bottom tab bar, home dashboard restyle,
  points page + points history, notification preferences.
- **Sprint 3 (pickup)** — request wizard 4-step restyle, pickups list, track
  pickup (MapLibre), agent details screen.
- **Sprint 4 (community & profile)** — leaderboard restyle, challenges +
  achievements pages, profile / edit profile / my sacks, notifications inbox.
- **Sprint 5 (polish)** — pickup completion & confirmation celebration screens,
  in-app call/chat scope decision, share, empty states.

## 3. Sprint 1 screen specification (exact Figma copy)

Design language: full-bleed photos with dark-green-tinted overlay on marketing
screens (splash/logo/static texts), clean white `#FFFFFF` surfaces + one
confidence-green on forms; large pill buttons (fully rounded); cards ~16px
radius; field inputs on `#F3F4F6`-style gray fill, no borders; helper text small
gray; success/selection = light-green tint + green border + check badge.

Onboarding actual run order (from dot indicators on frames, not frame names):

1. **Collect your plastics** — "Gather clean PET plastic bottles in your TakaCycle sack. Every bottle counts towards a cleaner Ghana."
2. **Earn rewards for every kilogram** — "Get Taka Points for verified plastic weight. Redeem for airtime, data bundles, and more!"
3. **We come to your doorstep** — "Schedule a pickup and our verified agents will collect your plastics right from your doorstep."

Each: photo background, logo top-center, `Skip` top-right (frames 2–3), white
pill `Next ›` button, 3-dot pagination (active dot = wide green capsule).

- **Splash Screen**: light-green tiled watermark of the leaf-t logo pattern, one
  large centered dark-green leaf-t logo. No text, no button.
- **Get Started**: photo background, headline "Turn your plastic into points,
  and points into power.", white pill `Get Started ›`, below it
  "Already have an account? **Login**". ⚠️ No `Skip` button on this frame.
- **Personal Details (Sign Up)**: white bg; circular back button; title `Sign Up`;
  heading `Personal Details`; fields Full name / Phone number (`+233`) /
  Password ("Password must be at least 8 characters") / Confirm Password ("Must
  be same as password above."); green pill `Create Account`.
- **Account Type**: white bg; back + `Sign Up`; heading "Who are you recycling
  for?"; two radio cards: `Individual / Household` — "I recycle for myself or
  for my home" (selected state: light-green bg, green border, green filled
  check) and `School / Office / Institution` — "I recycle for myself or for my
  School / Office / Institution"; green pill `Continue`.
- **Collection Sack**: white bg; back + title `Collection Sack`; big centered
  sack icon in pale-green circle; heading `Your Takacycle Sack`; sub "Your
  branded collection sack is reusable and durable. Collect it in person at your
  registration point."; gray card `HOW TO USE YOUR SACKS` with numbered steps
  1 Collect your sack at registration point, 2 Fill with clean PET plastics,
  3 Request pickup when full; info banner `ⓘ ₵20 DEPOSIT SECURES EACH SACK`;
  green pill `Let's Go! ›`.
- **Phone Verification (Sign Up)**: rendered as bottom sheet with drag handle +
  circular close; pale-green rounded phone icon; `Enter OTP Code`; sub "We've
  sent you a 6-digit code to +233 XX XXX XXXX. Enter it below."; 6 rounded gray
  digit boxes; counter "Resend code in 0:59" (resend = green, timer = gray);
  green pill `Verify`.

## 4. Open questions / requirements decisions (NEED ANSWERS)

1. **Password signup (OQ):** Figma shows Password + Confirm password fields, and
   the backend auth is **phone-OTP-only** (Supabase + mNotify SMS hook; no
   password ever set, sign-in via OTP). Options:
   a. Keep OTP-only and drop the password fields for v1.1 (fastest, matches
      backend) → collects full name + phone, then OTP.
   b. Hybrid: collect details in design order, OTP verifies, password optional
      later in profile (Supabase supports adding password to OTP accounts).
   *Recommend (a) now, (b) as a v1.2 note.*
2. **Account Type (OQ):** no matching column. `app_users` has no
   account-type/organization link in the flow (`organizations` table exists,
   but there's no join/schema for "recycling for school/office"). Options:
   a. Store as a string tag (`account_type: individual | institution`) — schema
      migration needed (we are NOT pushing to their Supabase; a local-only
      decision is fine since team owns migrations).
   b. Screen-only for now, choose Individual silently for all users.
   *Recommend (b) for v1.1 unless the team confirms, (a) later.*
3. **Onboarding skip for returning users** *(still awaiting user decision —
   recommended: show onboarding once, AsyncStorage `seen-onboarding` flag;
   splash auto-routes to home if session + flag exist).*
4. **In-app call / chat (OQ):** no backend at all for chat (no table) and
   "in-app call" is likely `tel:` link today. Scope: keep `Call` as native
   call prompt, build the Agent Details screen, defer Chat to Sprint 5 +
   backend decision.
5. **Maps:** Google Maps APIs parked — replace `react-native-maps` track screen
   with **MapLibre (`@maplibre/maplibre-react-native`)**, free tiles (Protomaps
   raster or OSM), no API key. Requires a dev build (no Expo Go for that screen).
6. **Notification inbox:** design has 2 notification frames; backend stores push
   tokens but no notification history table. Build inbox UI reading… nothing?
   Recommend deferring functionality, building UI with empty state, or adding a
   local notification log.

## 5. Asset needs for Sprint 1 (from Figma) — STATUS

**Delivered locally (no API / via the unthrottled render endpoint):**

- splash wallpaper tile + leaf-t logo mark → `assets/intro/splash-tile.png`,
  `logo-mark.png` (cropped from the 2× Splash render)
- onboarding photos ×3 + Get Started photo → `assets/intro/*.jpg` (text-free
  bands cropped from the 2× renders; re-export at full res if originals land)
- Bottom Nav component set → `assets/design/nav.png` + vectors extracted:
  10 exact tab icon states (Outline inactive / Fill active, per label:
  Home, Pickups, Points, Community, Profile) →
  `components/ui/nav-icons.tsx` (react-native-svg; tint via `color` prop,
  tokens only). Extraction pipeline: `design-exports/extract-icons.mjs`
  + `gen-nav-icons.mjs`; QA renders in `design-exports/icons/qa-*.png`
- Button component set → `assets/design/button.png`: variants + leading
  icons (+, gift, star, check, X, share-arrow) — spec for pill-button
  variants and Sprint 3 action icons
- **Tier** component → `assets/design/tier-a.png` (SILVER/GOLD/BRONZE crown
  chips) + `tier-b.png` (progress card states): labels "CURRENT TIER" /
  "NEXT TIER: GOLD", crown avatar, "*116.5 kg to go*" pill, progress bar
  with markers, footnote banner "POINTS CANNOT BE TRANSFERRED OR CONVERTED
  TO CASH". Values from design: Bronze→(Silver at 200 kg tier shows
  83.5/200 kg), states Bronze/Silver/Gold with orange/gold/gray rails
- **Status** chips → `assets/design/status.png`: `In Transit` (amber dot /
  soft amber bg), `Schedule` (blue dot / soft blue bg), `Completed`
  (green dot / soft green bg)

**Still needing the API (rate-limit pending, single call each):**

- exact font family/weights (screen text suggests a geometric sans,
  Gilroy-like); target: bundle 2 weights max (regular + semibold)
- crisp SVG for the wordmark text ("Takacycle / INNOVATIONS") if it is a
  styled logo lockup rather than plain type

## 6. Working rules for this project

- **Design tokens only:** `apps/consumer/lib/theme.ts` is the single source of
  truth for all colors, spacing, radii, and text styles (the StyleSheet
  equivalent of an `index.css`). No screen/component may hardcode hex values.
  Existing screens are migrated to tokens as they are restyled, Sprint by
  Sprint, until the legacy hex count is zero.

- All edits stay local to this clone on the Mac; **nothing is pushed** to the
  team's remote or their Supabase project without explicit instruction.
- Build with Tailwind-free `StyleSheet` to match the existing codebase; put all
  shared values in `lib/theme.ts` going forward.
- New screens live under `apps/consumer/app/` using expo-router conventions.
- AGENTS.md rule: consult Expo SDK 57 versioned docs before writing code that
  touches Expo APIs.
