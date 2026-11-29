# Takacycle — Product & Work Record

Last updated: 2026-11-30 (overnight UI completion run)

---

## Product Overview

A user-centric mobile application that gamifies plastic waste collection with weight-based verification, fraud prevention, and a circular economy ecosystem in Ghana.

## Core Features

### 1. Smart Pickup Request System with Verification
- Users register on the app and receive reusable branded collection sacks (deposit-based system)
- When sacks are full, users request pickup with a single tap
- Real-time tracking of tricycle collection agents via GPS
- Scheduled and on-demand pickup options
- Push notifications for pickup confirmations and agent arrival
- Agent app with mandatory photo evidence + GPS timestamp for every pickup

### 2. Taka Points Reward System (Verified Weight-Based)
**CRITICAL: This is a loyalty points system, not a currency**
- 200 Taka Points = 10 kg of verified acceptable PET plastic
- Points awarded ONLY after agent weighs and verifies plastic quality
- Quality multipliers: Clean PET 1.0x · Mixed recyclables 0.7x · Contaminated 0.3x (or rejected)
- Verification: digital scale + photo + GPS + timestamp; 10% random audits
- Anti-fraud: review holds, agent reputation scoring, immutable scale logs, forfeiture + 30-day suspension for confirmed fraud

### 3. Gamification & Community
- Zone leaderboards (verified kg), achievement badges (Bronze 50 kg / Silver 200 kg / Gold 500 kg lifetime)
- Streaks + special achievements, community challenges, social sharing
- Impact dashboard with verified stats

### 4. Dispatcher Console (backend, separate)
- Live pickup view, route optimization, agent assignment, QC dashboard, support tickets

---

# WORK RECORD — Consumer App v1.1 UI (this repo)

## Where things live
- App: `apps/consumer/` (Expo SDK 58, expo-router v58, NativeWind v4 + Tailwind, React 19, TypeScript strict)
- Design source of truth: Figma file **TakaCycle → 🔥 Mobile app → Consumer App Version 1.1** (file key `b9WZLUCLnCzqUOwZYINvke`)
- Design renders (2x PNG, all 51 screens): `../design-exports/v11/` (one row per screen, named `points-b.png`, `track-pickup-1.png`, …)
- Figma token: `../design-exports/.figma-token` (works; account: Reubenson Adat)
- AI-agent rules: `apps/consumer/MOBILE_RULES.md` + `apps/consumer/DESIGN_CONTRACT.md`

## Design system (single source of truth)
- **Colors**: `apps/consumer/lib/tailwind-palette.js` — consumed BOTH by `lib/theme.ts` (`colors` object) and `tailwind.config.js` (semantic NativeWind classes). **No raw hex is allowed anywhere in app code** (enforced by `apps/consumer/scripts/color-sweep.mjs`, a re-runnable codemod).
  - Key tokens: primary `#3EA35F` · primarySoft `#F0FFF5` · primaryDeep `#369655` · surface `#FFFFFF` · surfaceAlt `#FAFAFA` · ozone `#E5E5E5` · textStrong `#272727` · textBody `#515050` · textMuted `#868686` · warn `#FF8800`/`#FFCA90` · info `#2972FE`/`#E5EEFF` · danger `#DC2626`/`#FFEBEB` · gold `#FFA700`/`#FFF3DC` · lime `#F6FF00` · neon `#0DFF00` · chartTeal `#3FC9BE` · scrim `#0C2A40`
  - Classes: `bg-primary bg-primary-soft bg-surface bg-surface-alt text-strong text-body text-muted text-warn text-info text-danger border-ozone …`
- **Spacing rhythm** (from renders): 20pt screen edge padding (`px-[20px]`), 12pt header padding, 16pt card padding, card radius 16, tiles radius 12, section gap 16
- **Headers**: detail screens = `components/ui/center-header.tsx` (36pt circular back button + centered 18pt semibold title); tab screens = plain centered title, no back
- **Tab bar**: `components/ui/tab-bar.tsx` — flat white v1.1 bar (filled green glyph + green label active), replaced the old floating spring pill (deleted)
- **Buttons**: 42pt pill, radius 999, 10px label gap; **inputs**: 56pt min, 1.6pt ozone border, 12pt radius (`components/ui/text-field.tsx`)
- **Emoji as assets**: 👑 🔥 🏆 ⭐ 📅 ♻️ 💰 🚀 🤝 are native emoji rendered as `<Text>` — no image files needed
- Image assets extracted from Figma renders: `assets/challenges/plastic-free-april.jpg`, `assets/challenges/school-drive.jpg` (mirrored), `assets/rewards/{mtn,shoprite,tshirt,tote-bag}.png`
- Impact math (lib/impact.ts): 1 bottle ≈ 25 g PET → bottles = kg ÷ 0.025; CO₂ avoided = kg × 2.0 — all derived from verified ledger weight only

## Every screen (all built; ✅ = rebuilt overnight to match renders)

### Tabs
| Screen | File | Render |
|---|---|---|
| Home | `app/(app)/(tabs)/index.tsx` | home.png — points card (tier pill, stat row + streak, Request Pickup), Upcoming Pickup (agent, In Transit chip, address bar), Active challenge (photo cards), Zone Leaderboard (gold banner + medals) |
| My Pickups ✅ | `app/(app)/(tabs)/pickups.tsx` | pickups.png — Request pill, filter pills, pickup cards → tracking |
| Points ✅ | `app/(app)/(tabs)/rewards.tsx` | points-b.png — green balance card, Redeem/Earn more, TierCard, ledger preview |
| Community ✅ | `app/(app)/(tabs)/leaderboard.tsx` | community-1/3.png — segmented Challenges/Leaderboard, blue impact card, challenge photo cards, achievements banner, podium, rank rows |
| Profile ✅ | `app/(app)/(tabs)/settings.tsx` | profile-a.png — avatar card + stats, ACCOUNT/SUPPORT/ACTIONS menu, version footer |

### Points suite
| Screen | File | Render |
|---|---|---|
| Points History ✅ | `app/(app)/points-history.tsx` | points-history-1.png — All/Earned/Redeemed pills, month selector, ledger |
| Rewards catalog ✅ | `app/(app)/rewards-catalog.tsx` | rewards-1.png — search, category pills, featured partners, catalogue grid |
| Reward detail ✅ | `app/(app)/reward-detail.tsx` | rewards-2.png — balance/after-redeem, how-to-use, terms, Redeem CTA |
| Redemption success ✅ | `app/(app)/redemption-success.tsx` | confirmation.png — code box, copy, expiry, CTAs |
| Achievements ✅ | `app/(app)/achievements.tsx` | achievements-1/2.png — 5/9 gold banner, milestone/streak/special grids, detail sheet |
| Tier card | `components/points/tier-card.tsx` | tier-2.png — bronze/silver/gold states |

### Profile suite
| Screen | File | Render |
|---|---|---|
| Edit Profile ✅ | `app/(app)/profile/edit.tsx` | edit-profile-1.png — avatar change/remove, name/phone/zone/area/landmark, Save |
| My Sacks ✅ | `app/(app)/profile/sacks.tsx` | my-sacks-1.png — green hero (assigned/paid/pending/waived), inventory, how-to, report lost |
| Notification prefs ✅ | `app/(app)/profile/notification-prefs.tsx` | notification-prefs.png — Push/SMS/Email switches |
| About ✅ | `app/(app)/about.tsx` | (no render) — logo, mission, legal rows |

### Tracking suite
| Screen | File | Render |
|---|---|---|
| Track Pickup ✅ | `app/(app)/pickup/[id]/track.tsx` | track-pickup-1.png — map, detail sheet, agent card, 5-stage timeline, cancel |
| Agent details ✅ | `components/pickup/agent-details-sheet.tsx` | agent-details.png — rating, stat tiles, Message/Call |
| Chat ✅ | `components/pickup/chat-sheet.tsx` + `lib/chat.ts` | chat.png — bubbles, input, send |
| Call ✅ | `components/pickup/call-sheet.tsx` + `in-app-call.tsx` | call/when-selected/in-app-call.png — in-app (timer, hang-up) or tel: |
| Pickup completion ✅ | `app/(app)/pickup-completion.tsx` | pickup-completion.png — check rings, +points, running total, share |

### Community suite
| Screen | File | Render |
|---|---|---|
| Challenge detail ✅ | `app/(app)/challenge/[id].tsx` | community-2.png — photo, participants, contribution bars, top contributors, join/share |
| My Impact ✅ | `app/(app)/impact.tsx` | community-4.png — blue impact card (kg/bottles/CO₂), monthly bar chart (chartTeal token), UN SDG tiles, community tonnes banner, share. Reached from the Community tab's impact card chevron |

### Sacks & verification extras ✅
| Screen | File | Render |
|---|---|---|
| Request Sacks | `app/(app)/profile/request-sacks.tsx` | my-sacks-2/3.png — counter, ₵20 deposit math, delivery address + current location, notes, "Requested sent!" sheet |
| Phone verification sheet | inside `app/(app)/profile/edit.tsx` | edit-profile-3/4.png — pencil → phone sheet → OTP stage (6 boxes + resend + Verify) |
| Redeemed rewards view | inside `app/(app)/points-history.tsx` (Redeemed filter) | points-history-2.png — "My Redeemed Rewards", Active chip, dashed CODE boxes |
| Verified agent badge | inside `components/pickup/agent-details-sheet.tsx` | frame-agent-x.png |
| Deposit-refund notice | inside `app/(app)/profile/sacks.tsx` | frame-sacks-x.png |
| Locked-achievement progress bar | inside `app/(app)/achievements.tsx` detail sheet | achievements-3.png |

### Flows (already existed, now fully wired)
- Splash → Onboarding 01–03 → Get Started → Sign-in (phone + SMS OTP, drag-to-dismiss sheet) → Account Type → Sign-up → Pick Avatar → Collection Sack → Home
- Request Pickup 1→2→3 ✅ (real router params between steps; confirm calls `createPickup`; success modal → Track Pickup or Home)
- Notifications ✅ (rewired to shared lib; matches render; home bell dot agrees)
- Select Zone (modal), Support, Complete Profile (fallback)

## Data layer (front-end first, backend-ready)
- **Rule**: screens NEVER touch Supabase or AsyncStorage directly — only `lib/*` functions.
- **Demo mode**: when `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are absent, every lib function returns design-matching demo data (pattern: `lib/notifications.tsx`, `lib/my-pickups.ts`). Drop real keys into `.env` and every screen runs against Supabase with **zero code changes**.
- Demo dataset is coherent across screens: Emmanuel Adindaa, Cape Coast Zone 1, 4,840 pts balance (7,290 earned − 2,450 redeemed), 83.5 kg, 14 pickups, 6-wk streak, Silver tier (83.5/200 kg), PKP-2841 in transit (Kwesi Owusu), PKP-2799 completed 2.5 kg +50, Plastic Free April 612/1000 kg, board: Ama K. 14 kg / David O. 10 kg / You 6 kg.
- Supabase tables used: pickups, points_ledger, redemptions, rewards, challenges, challenge_participants, badges, sacks, app_users, pickup_chat_messages (+ RPCs get_zone_leaderboard, get_challenge_progress, get_pickup_agent_location; Edge Functions redeem-reward, delete-account)
- Libs: auth-context, supabase/offline-supabase, points, ledger, my-pickups, challenges, leaderboard, badges, achievements, sacks, profile, notification-prefs, notifications, rewards, support, tracking, chat, pickup-actions, zones, dates, location, push-notifications, onboarding-settings, avatar-settings, motion, theme

## Quality gates (all green)
- `npx tsc --noEmit` — **zero errors**
- Metro bundle (iOS platform) — builds, 12.8 MB, no unresolved modules
- Hex audit — **zero raw hex** in app/components (only code comments)
- `scripts/color-sweep.mjs` — the codemod that tokenized 240+ hardcoded colors (re-runnable)

## Store prerequisites (unchanged)
- Apple Developer Program ($99/yr, org needs D-U-N-S; can take days), Google Play Console ($25 one-time)
- Before submission: privacy policy (location + camera disclosure), data-safety forms, in-app account deletion (already built on Profile tab)

## Run it
```bash
cd Taka_app/apps/consumer
npx expo start            # then Expo Go on device (Android: port 8082 if 8081 busy)
npx tsc --noEmit          # type gate
node scripts/color-sweep.mjs  # token audit/codemod
```
Demo mode runs with NO env keys. For live backend: create `.env` with `EXPO_PUBLIC_SUPABASE_URL` + `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

## Known honest deviations (renders vs data reality)
- Profile tab shows no back button (tab screens never do; the Figma frame was drawn as a detail page)
- Points-tab tier pill shows Silver at 83.5 kg to mirror the render; live mode derives tier from real thresholds (bronze 50/silver 200/gold 500)
- Achievements banner count is static 5/9 in demo (no referral/early-adopter tables in schema yet)
- Agent metadata (vehicle code GT-4821-22, rating 4.5, stats) is static demo content; the agent NAME comes from the tracking RPC
- Track "Pickup not found" only if data is truly missing; demo pickups are seeded so it never happens in demo mode
