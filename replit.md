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

**Tech**: Expo (React Native), expo-router, AsyncStorage, Tanstack Query, expo-haptics

**Key screens:**
- `app/index.tsx` — redirect to onboarding or tabs
- `app/onboarding.tsx` — multi-step onboarding (role → interests → availability → profile → .edu verification)
- `app/(tabs)/index.tsx` — Home: activity feed with filter pills
- `app/(tabs)/my-circles.tsx` — Joined circles
- `app/(tabs)/schedule.tsx` — Chronological upcoming sessions with cancel option
- `app/(tabs)/profile.tsx` — User profile, stats, interests, safety info
- `app/circle/[id].tsx` — Circle detail: join/leave, guidelines banner, group chat
- `app/create-circle.tsx` — Create a new Circle

**Key components:**
- `components/CircleCard.tsx` — Activity card with tag, participants, host badge
- `components/HelpButton.tsx` — Persistent help/FAQ button (bottom right)
- `components/InterestTile.tsx` — Tappable interest selection tiles

**State:**
- `contexts/AppContext.tsx` — Global state: user, circles (8 seed Circles), join/leave, chat, create

**Design:**
- Color palette: warm cream background (#FAF8F5), coral primary (#E8622A)
- Accessibility-first: 18px+ body text, 56px tap targets, single-tap only
- Bottom tab navigation: Home, My Circles, Schedule, Profile
