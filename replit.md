# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### Circle App (`artifacts/circle-app`)

An Expo mobile app — **Circle** — a structured, activity-based social platform connecting seniors and college student volunteers through shared interests to reduce social isolation.

**Tech**: Expo (React Native), expo-router, AsyncStorage, expo-haptics, Ionicons

**Design**: Cream background (#FAF8F5), coral primary (#E8622A), warm amber accent (#F2A96A), 56px+ tap targets, no emojis

**Tab navigation** (5 tabs):
1. **Circles** (`index.tsx`) — Activities needing student volunteers; recommendations section; tag + language filters
2. **Friends** (`friends.tsx`) — Peer-to-peer social Circles (no volunteer requirement); warm amber accent
3. **My Circles** (`my-circles.tsx`) — Upcoming schedule merged with joined circles
4. **Chats** (`chats.tsx`) — iMessage-style chat list with unread badges
5. **Profile** (`profile.tsx`) — Stats, My Impact/Activity analytics, credentials (students), font size settings (seniors)

**Key screens:**
- `app/index.tsx` — redirect to onboarding or tabs
- `app/onboarding.tsx` — multi-step: role → interests → availability → languages → profile → .edu verification
- `app/(tabs)/index.tsx` — Circles feed (needs volunteers): recommendations + tag filter + language filter
- `app/(tabs)/friends.tsx` — Friends feed (peer-to-peer): tag filter + language filter
- `app/(tabs)/my-circles.tsx` — Upcoming + All My Circles merged
- `app/(tabs)/chats.tsx` — Conversation list with unread badges
- `app/(tabs)/profile.tsx` — Impact analytics (bar chart), credentials section, language pills, accessibility settings
- `app/circle/[id].tsx` — Circle detail: join/leave, student volunteer info, language badge, group chat
- `app/create-circle.tsx` — Create Circle: needsVolunteers toggle (routes to Circles or Friends tab), duration, language
- `app/chat/[id].tsx` — Full chat screen with mark-as-read on mount
- `app/hours-log.tsx` — Screenshot-ready volunteer hours log with Share button (students only)
- `app/font-size.tsx` — Text size accessibility setting: Default/Larger/Largest with live preview (seniors)

**Key components:**
- `components/CircleCard.tsx` — Activity card with tag, participants, host badge, language badge
- `components/HelpButton.tsx` — Persistent help/FAQ button
- `components/InterestTile.tsx` — Tappable interest selection tiles
- `components/AttendancePrompt.tsx` — Dual verification: student confirms attendance; senior confirms volunteer showed up + session review (Great/Okay/Not great)
- `components/TabTooltip.tsx` — One-time tooltip shown to seniors per tab

**AppContext state** (`contexts/AppContext.tsx`):
- `User`: id, name, role, bio, interests, availability, languages, isStudent, eduEmail, joinedCircles, attendedCircles, attendancePromptsSeen, tooltipsSeen, lastSeenMessages, dismissedRecommendations, credentials, receivedReviews, seniorConfirmationsGiven, fontSizeLevel
- `Circle`: id, title, description, activityType, tag, date, time, duration, language, needsVolunteers, volunteerMinimum, participants, chatMessages, etc.
- Functions: join/leave circle, create circle, send message, recommendations, credentials CRUD, font size, languages, session reviews, volunteer hours/attendance history

**Features implemented:**
1. Recommended Activities section (horizontal scroll, based on interests, "Looks good"/"Not for me")
2. My Impact (students) / My Activity (seniors) analytics with bar chart + stats
3. Dual attendance verification: student confirms + senior confirms; senior gets session review prompt after
4. Volunteer Hours Log page (screenshot-ready, shareable, white background)
5. Credentials section for students (add/remove, badge tiles, self-reported disclaimer)
6. Circles/Friends tab split (needsVolunteers toggle in create-circle)
7. Language selection in onboarding + language filter on both feeds + language badges on profiles
8. Font size accessibility: Default/Larger/Largest with live preview + persist to AsyncStorage
