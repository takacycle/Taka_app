# TAKACYCLE DESIGN CONTRACT — every screen, no exceptions

Source of truth: `design-exports/v11/*.png` (Figma `TakaCycle` → 🔥 Mobile app → Consumer App Version 1.1).
If your screen's render disagrees with this file, THE RENDER WINS.

## 0. Colors — NEVER write a hex
Import tokens: `import { colors } from "<rel>/lib/theme";`
NativeWind classes (tailwind.config.js): `bg-primary bg-primary-soft bg-primary-dark bg-primary-deep bg-surface bg-surface-alt bg-ozone bg-splash bg-warn-soft bg-info-soft bg-danger-soft bg-gold-soft bg-lime bg-neon bg-scrim bg-row-highlight text-strong text-body text-muted text-on-photo text-warn text-info text-danger text-gold border-ozone` (+ medal-gold/silver/bronze, gold-laurel, info-fg, success-soft, success-fg, splash-watermark, accent).
Key values: primary #3EA35F · primarySoft #F0FFF5 · surface #FFFFFF · surfaceAlt #FAFAFA · ozone #E5E5E5 · strong #272727 · body #515050 · muted #868686 · warn #FF8800 / warn-soft #FFCA90 · info #2972FE / info-soft #E5EEFF · danger #DC2626 / danger-soft #FFEBEB · gold-soft #FFF3DC / gold #FFA700 · lime #F6FF00 · neon #0DFF00 · scrim #0C2A40.

## 1. Layout rhythm (from renders — 2x px ÷ 2 = pt)
- Screen edge padding: **20pt** (`px-[20px]`); header row padding: **12pt** (`px-[12px]`).
- Section gap: **16pt** vertical between cards/sections.
- Cards: white `bg-surface`, radius **16**, padding **16**, NO border (bg contrast does the work; screen bg is `bg-surface-alt` `#FAFAFA` for tab pages, `bg-surface` for detail pages with gray cards on white).
- Inner tiles / info tiles (DATE/ZONE/ADDRESS/SACKS grid, field rows): `bg-surface-alt` radius **12**, padding **12–16**.
- Icon circles: 44pt circle `bg-primary-soft` (or `bg-surface-alt` neutral), centered 20–22pt glyph.

## 2. Headers
- Tab screens: **centered 18pt semibold title** on white bar, no back button (Home keeps its avatar header).
- Detail screens: left circular back button (36pt circle `bg-surface-alt`, chevron 20pt `colors.textStrong`) + **centered 18pt semibold title** + right 36pt spacer (or action). Bar height ~56pt on white.
- Use `<CenterHeader title="..." />` from `components/ui/center-header.tsx` (create it; include `useSafeAreaInsets` paddingTop).

## 3. Buttons
- Primary pill: `bg-primary`, height **42**, radius 999, label 15 semibold white, icon-label gap 10. Disabled: `bg-muted`.
- Soft/secondary pill: `bg-surface-alt` (or `bg-primary-soft` with `text-strong`), same geometry, dark label.
- Full-width bottom CTA sits in safe-area padding, `px-[20px]`, `pb-[24px]`.
- White-on-green hero card button: `bg-surface`, dark text, full width.

## 4. Chips (status + meta)
Pill radius 999, `px-[12px] py-[6px]`, 13pt label + 6pt dot. Map: Schedule→bg-info-soft text-info • In Transit→bg-warn-soft text-warn • Completed→bg-success-soft text-primary • Cancelled/neutral→bg-surface-alt text-muted. White-on-photo chips: `bg-surface/95 text-strong` (Active, +500, 6d left).

## 5. Typography (system font, no custom fonts yet)
- Screen title 18/600 centered · Section heading 16/700 · Card title 16/600 · Big number 40/700 (points card) · Body 15/400 `text-body` · Caption/sub 13/400 `text-muted` · Caps label 12/500 `text-muted` `tracking-wide` uppercase.
- Green amounts `text-primary`, red spends `text-danger`.

## 6. Data layer rules (CRITICAL)
- Screens NEVER call AsyncStorage or branch on offline mode. Screens import lib functions only.
- Each lib file: real Supabase shapes (`.from("table").select/insert/update`, rpc) + a `DEMO_*` dataset used when `isOfflineMode` (import from `./supabase`). Pattern to copy: `lib/notifications.ts` (DEMO feed + AsyncStorage persistence + subscribe).
- Supabase tables/columns (use exactly): pickups(id, consumer_id, status requested|assigned|en_route|arrived|completed|cancelled, requested_at, scheduled_at, address_text, area, landmark_notes, sack_count, pickup_lat, pickup_lng) · points_ledger(id, user_id, pickup_id, points_awarded, kg_verified, created_at) · redemptions(id, user_id, reward_id, points_spent, code, expires_at, created_at) · rewards(id, name, description, points_cost, category, image_key, partner_name, stock_left, is_active) · challenges(id, zone_id, name, description, image_key, starts_at, ends_at, target_kg, reward_points) · badges(user_id, tier, awarded_at) · sacks(id, consumer_id, code, status paid|pending|waived, assigned_at) · app_users(id, full_name, phone, zone_id, area, landmark_notes, avatar_seed) · pickup_chat_messages(id, pickup_id, sender_role consumer|agent, body, created_at) · challenge_participants(challenge_id, user_id, kg_contributed).
- lib function shapes:
  - `getPointsHistory(userId, monthIso| null, filter: "all"|"earned"|"redeemed")` → rows {id, title, pickupCode, kind earned|spent, createdAt, amount} (merge points_ledger + redemptions; demo when offline).
  - `listSacks(userId)` → {id, code, status, assignedAt}; `requestSacks(userId, count)`; `reportLostSack(userId, sackId)`.
  - `getAchievements(userId, lifetimeKg, pickupStreak)` → {unlocked, total, groups: milestones/streaks/special[]} — tiers bronze 50kg, silver 200kg, gold 500kg.
  - `updateMyProfile(userId, patch)` → app_users update; `getNotificationPrefs()/setNotificationPrefs()` → AsyncStorage ONLY via this lib.
  - `listChallenges(zoneId)` (active now, order ends_at), `getChallengeDetail(id, userId)` → {challenge, participantsCount, topContributors, myKg}, `joinChallenge(challengeId, userId)`.
  - `getPickupChat(pickupId)` / `sendPickupChatMessage(pickupId, body)` → pickup_chat_messages.
  - `cancelMyPickup(pickupId)` → update status cancelled.

## 7. Motion & feel
- Wrap section cards in `<PopIn delay={i * 60}>` (components/ui/pop-in.tsx).
- Springs from lib/motion.ts. Pressables: `activeOpacity`-style scale via Pressable + `className="active:opacity-80"`.
- KeyboardAvoidingView (behavior Platform.OS === "ios" ? "padding" : undefined) on any screen with a text input.

## 8. Tab bar (already rebuilt for you — do NOT edit (tabs)/_layout.tsx or components/ui/tab-bar.tsx)
Flat white bar: 5 tabs Home/Pickups/Points/Community/Profile, active = filled green glyph + green label, inactive = outline gray. Icons from components/ui/nav-icons.tsx.

## 9. Emoji = assets
The designs use native emoji for achievement/tier icons (🏆 👑 🔥 💰 🚀 🤝 ⭐ ♻️ 📦 ⏱ 🌿 🔥 flame). Render them as `<Text>` emoji, no image assets.

## 10. Quality bar ( Definition of Done )
- `npx tsc --noEmit` passes.
- No raw hex anywhere in your files (`grep -E "#[0-9A-Fa-f]{6}"` returns nothing).
- Every render element present: chips, pills, icon circles, tiles, banners, progress bars, empty states.
- Safe areas respected (no content under notch/home bar). Lists use FlatList/ScrollView with `contentContainerStyle` bottom padding 120 (clears tab bar).
- Type-check, then STOP — do not git commit (integrator handles it).
