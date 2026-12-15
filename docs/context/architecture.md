<!-- tracked-sources: src/app/layout.tsx, src/app/globals.css, src/middleware.ts, next.config.ts, src/app/sitemap.ts, src/app/robots.ts, src/app/vocabulary/[level]/layout.tsx -->
# Architecture Reference

## Tech Stack & Rendering Model
- **Framework:** Next.js `16.1.6` (App Router with Turbopack builds) + React `19.2` + TypeScript `5`.
- **Rendering:** Static / SSG frontend with client-side Firebase Auth and Cloud Firestore persistence (`src/contexts/AuthContext.tsx`). There are **no** Next.js `/api` route handlers.
- **Metadata Pattern:** Interactive pages are `'use client'` components (`page.tsx`) wrapped by server-component `layout.tsx` files exporting Next.js `Metadata`.

## Route Inventory
Live file listing and build metrics are in `docs/context/repo-map.generated.md`:
- `/` — `src/app/page.tsx`: Marketing hero, Word of the Day 3D flip card, CEFR level cards, quick feature links.
- `/vocabulary` — `src/app/vocabulary/page.tsx` (+ `src/app/vocabulary/layout.tsx`): Overview of CEFR levels `A1`–`B2` and word progress summary.
- `/vocabulary/[level]` — `src/app/vocabulary/[level]/page.tsx` (+ `src/app/vocabulary/[level]/layout.tsx`): Dynamic SSG vocabulary explorer (`generateStaticParams` returns `a1`, `a2`, `b1`, `b2`; `params` awaited as a `Promise`).
- `/grammar` — `src/app/grammar/page.tsx` (+ `src/app/grammar/layout.tsx`): Filterable CEFR grammar accordion with inline `grammarGuides` and German pronunciation playback.
- `/sentences` — `src/app/sentences/page.tsx` (+ `src/app/sentences/layout.tsx`): Bilingual example sentences with expandable word-by-word breakdowns.
- `/sentence-builder` — `src/app/sentence-builder/page.tsx` (+ `src/app/sentence-builder/layout.tsx`): Drag/tap word-ordering game with combo streaks and hints.
- `/practice` — `src/app/practice/page.tsx` (+ `src/app/practice/layout.tsx`): Quiz engine (`de-to-en`, `en-to-de`, `de-to-bn`, `bn-to-de`, `speaking` via `PronunciationCoach`).
- `/leaderboard` — `src/app/leaderboard/page.tsx` (+ `src/app/leaderboard/layout.tsx`): Public top-50 global XP leaderboard from Firestore.
- `/profile` — `src/app/profile/page.tsx` (+ `src/app/profile/layout.tsx`): User profile, level progress ring, stats grid, and achievement trophy room.
- `/progress` — `src/app/progress/page.tsx` (+ `src/app/progress/layout.tsx`): Overall and per-CEFR-level circular mastery tracker.
- `/login` — `src/app/login/page.tsx`: Email/password + Google sign-in and signup toggle (`?action=signup`).
- `/signup` — `src/app/signup/page.tsx`: Server redirect to `/login?action=signup`.

Special Next.js files: `src/app/error.tsx`, `src/app/loading.tsx`, `src/app/not-found.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `public/manifest.json`.

## Root Layout Shell & Fonts (`src/app/layout.tsx`)
- Loads Google Fonts with CSS variables: `Inter` (`--font-inter`), `Poppins` (`--font-poppins`), and `Noto_Sans_Bengali` (`--font-bengali`).
- Wraps `{children}` in `<AuthProvider>` (`JsonLd` Organization & WebSite, `Header`, `<main>`, `<Footer />` visible at `md:block`, and mobile `BottomNav`).
- `<main>` provides `pt-20 md:pt-24 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] md:pb-0` so pages do not collide with `Header` or `BottomNav`.

## Styling System (`src/app/globals.css`)
- **Tailwind CSS v4 (`@import "tailwindcss";`)**: CSS-first configuration; dark mode uses `@variant dark (&:where(.dark, .dark *));` toggled via `.dark` class on `<html>`.
- **Custom `@utility` helpers:** `scrollbar-hide`, `pb-safe`, `pt-safe`.
- **Glass & surface classes:** `.glass-card`, `.glass-ios-premium`, `.glass-panel`, `.clean-card`, `.btn-primary`, `.btn-secondary`.
- **Motion safety:** Animation classes sit inside `@media (prefers-reduced-motion: no-preference)`, paired with a `prefers-reduced-motion: reduce` fallback.

## SEO & Security Headers
- `src/components/seo/JsonLd.tsx` renders `Organization`, `WebSite`, and `Course` JSON-LD structured data targeting `https://banglay-german.vercel.app`.
- `src/app/sitemap.ts` indexes `/`, `/vocabulary`, `/vocabulary/{a1..b2}`, `/sentence-builder`, `/sentences`, `/grammar`, `/practice`, `/leaderboard`.
- `src/app/robots.ts` disallows `/profile`, `/login`, `/signup`, `/progress`.
- Security headers & CSP exist in both `next.config.ts` (`headers()` for `/:path*`) and `src/middleware.ts` (adds per-request `x-nonce`). Keep Firebase (`*.firebase.com`, `*.firebaseio.com`, `*.googleapis.com`), Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`), and analytics origins aligned when updating either file. `next.config.ts` also enables `Permissions-Policy: microphone=(self)` for `PronunciationCoach` and `experimental.optimizePackageImports`.
