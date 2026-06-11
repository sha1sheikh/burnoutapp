# CLAUDE.md

Standing context for this project. Read this before making any change.

## What this app is

A **native mobile app** (iOS + Android) — a burnout **forecaster and coach** for Muslim community leaders, volunteers, and social activists (charity workers, society leads, organisers). It predicts burnout risk and prescribes one small, meaningful action at a time.

## Non-negotiable principles

These shape every screen and every feature. Do not violate them, even when adding new functionality.

1. **Radically low friction.** The daily interaction must take under 10 seconds. Never add required daily data entry beyond a one-tap energy rating and a challenge yes/no.
2. **Every interaction gives something back.** No dead-end screens. The user always leaves with one concrete next action.
3. **One active challenge at a time.** This is a hard rule enforced in logic, not a guideline. Surface it in the UI: *"Don't overcommit — resilience grows from consistency in small steps."*
4. **The forecast is the hook, not the product.** The product is behaviour change — one small antidote at a time.
5. **Calm over dense.** This is an anti-overwhelm app. Whitespace, few elements per screen, no clutter.
6. **Faith framing is default but optional.** All Islamic content sits behind a `values_mode` toggle (default ON) with neutral fallbacks, so the app can serve a general audience too.

## Tech stack & conventions

- **React Native via Expo** + TypeScript
- **Expo Router** for file-based navigation
- **NativeWind** (Tailwind for React Native) for styling — calm, uncluttered, lots of whitespace
- **Supabase** for auth (email OTP — a 6-digit code, lowest friction on mobile) and Postgres (RLS so users only see their own rows). Persist the session with `@react-native-async-storage/async-storage`.
- **expo-notifications** for local reminders (daily check-in nudge, challenge reminder, tech-free-zone alerts)
- Charts: **react-native-gifted-charts** for the forecast line; a small **custom radar built with react-native-svg** for the resilience view (RN has no good off-the-shelf radar)
- Env vars via Expo: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Keep `.env.example` current. Never hard-code keys.
- Mirror all DB changes in `supabase/schema.sql`.
- The forecast logic lives in `lib/forecast.ts` and must stay transparent and commented — no ML, no black box.
- Test on device via **Expo Go**; ship via **EAS Build** → TestFlight (iOS) / Play Store internal testing. (No web deploy — this is not a website.)

## Screen time data — important constraint

Automated screen-time tracking is NOT in scope for v1. iOS (DeviceActivity / Screen Time API) and Android (UsageStats) are heavily restricted, permission-gated, and complex. Screen time stays a **manual, low-fidelity, weekly** self-report (3-tier slider). Treat native screen-time capture as a future enhancement only.

## Data model

- `profiles` — id, display_name, values_mode (default true), created_at
- `trap_scores` — user_id, taken_at, score 0–5 per trap
- `checkins` — user_id, date, energy 1–5, challenge_completed
- `weekly_proxies` — user_id, week_start, sleep_tier, screen_tier (light/moderate/heavy)
- `active_challenge` — user_id, challenge_id, dimension, started_at, streak_count, status
- `tech_reset` — user_id, item_key, completed
- `tech_free_zones` — user_id, label, recurrence, time_window
- `commitments` — user_id, label, created_at

## Core features (what exists / should exist)

1. **Trap diagnostic** — quiz mapping the user to their dominant 1–3 of the 7 traps; re-takeable weekly; detects "trap stacking."
2. **Antidote / micro-challenge engine** — one challenge at a time, chosen from the trap's matching dimension, rotating toward the user's weakest dimension.
3. **Frictionless daily check-in** — one-tap energy (1–5) + challenge done (y/n). Sleep/screen are optional, weekly, low-fidelity (3-tier slider only).
4. **Forecast engine** — 14-day risk score, transparent heuristic (see below). Always contextualised with the driving trap + an antidote, never a bare warning.
5. **Resilience radar** — Physical / Emotional / Spiritual / Team balance; drives the next challenge choice.
6. **Tech / dopamine reset toolkit** — one-time setup checklist + recurring tech-free zones (with notification reminders).
7. **Opportunity-cost helper** — reflection prompt when a new commitment is logged + a hard-decision checklist.

## The forecast algorithm (keep transparent)

14-day burnout risk score, 0–100:

1. **Base:** 7-day EWMA of daily energy (recent days weighted higher). `base = (5 - ewmaEnergy) / 4 * 100`.
2. **Modifiers (additive, clamped):** sleep tier (light +12 / moderate +4 / heavy 0); screen tier (heavy +12 / moderate +4 / light 0); trap load (+4 per trap scoring ≥4, max +16); challenge adherence over last 7 days (reduces risk up to −15).
3. **Trend:** linear slope over last 14 days of energy, projected forward 14 days.
4. **Buckets:** 0–25 Low, 26–50 Moderate, 51–75 High, 76–100 Critical.
5. **Driver attribution:** identify the single largest contributor so the antidote can be targeted.

## Content reference (use this exact content — do not invent generic wellness copy)

### The 7 traps + diagnosis signals + consequences

- **Constant Hustle** — "I feel guilty for resting"; "I mistake being busy for being productive." → physical & emotional exhaustion.
- **Martyr Complex** — "If I don't do it, nobody will"; "I take on more than I can handle." → over-responsibility, resentment, ego over service.
- **Digital Overload** — "I live in a notification cycle"; "Everything feels urgent"; "Endless WhatsApp groups." → shallow work, procrastination, can't think strategically.
- **Comparison Trap** — "I always feel behind"; "I'm chasing someone else's work ethic." → envy, imposter syndrome, exhaustion from chasing.
- **Identity Trap** — "I define my whole self by my role or achievements." → can't step away without losing your sense of self.
- **Always On** — "I have no boundaries / don't switch off"; "I answer messages past sociable hours." → no true rest, spread too thin, elevated cortisol.
- **Spiritual Drift** — "Service has taken priority over worship." → loss of purpose; burnout inevitable without spiritual fuel.

### Trap → antidote

| Trap | Antidote |
|------|----------|
| Constant Hustle | Plan your rest; treat rest as ibadah |
| Martyr Complex | Delegate / shura; learn to say No; trust your team |
| Digital Overload | Pomodoro; watch your usage; schedule digital-free time |
| Comparison Trap | Stay in your lane; work with ihsan |
| Identity Trap | Your worth isn't defined by what you do — only by being a servant of Allah |
| Always On | Boundaries; give Allah, your body, family/friends their rights |
| Spiritual Drift | Salah on time; dhikr goals; treat worship as fuel |

### Challenge bank by dimension

**Physical:** no phone/social first 60 + last 30 mins of day · 60 min deep work, hardest task first · only water OR no added sugar for a week · 10-min break per 50 min work OR 10-min walk after meals.

**Emotional:** start mornings with shukr for a week · one daily joy unrelated to productivity · one phone-free meal a day with family/friends/a book · message cut-off time (e.g. no replies after 9pm).

**Spiritual:** all salah on time for a week (each a mini-reset) · 100x dhikr a day for a week · 10 min Qur'an with understanding daily · make dua your first response to obstacles.

**Team:** short non-work call/message to a teammate · one unnoticed khidmah · ask for input before a key decision · pair up with another lead for wellbeing check-ins.

### Anchor quotes (values mode only)

- "Allah does not burden a soul beyond what it can bear." — Qur'an 2:286
- "Your body has a right over you." — Hadith, Bukhari
- "In the remembrance of Allah do hearts find rest." — Qur'an 13:28
- "Give us rest with it, O Bilal." — Hadith, Abu Dawud

## When working on this repo

- Confirm each change runs (on Expo Go) before moving on.
- Keep `.env.example` and `supabase/schema.sql` in sync with any new env vars or tables.
- Don't add features that increase daily friction or break the one-challenge rule without flagging it to me first.
- Don't reach for automated screen-time capture — it's out of scope for v1 (see constraint above).
