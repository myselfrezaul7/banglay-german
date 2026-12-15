# App Router Scope (`src/app/`)

Deep references: `docs/context/architecture.md`, `docs/context/mobile-and-ui.md`, `docs/context/repo-map.generated.md`.

## Route & Metadata Conventions
- Pages (`page.tsx`) needing hooks, Framer Motion, Web Speech, or `useAuth()` use `'use client'`.
- Sibling `layout.tsx` files stay **Server Components** exporting Next.js `Metadata` (`grammar`, `leaderboard`, `practice`, `profile`, `progress`, `sentence-builder`, `sentences`, `vocabulary`, `vocabulary/[level]`).
- Dynamic SSG route `src/app/vocabulary/[level]/layout.tsx` exports `generateStaticParams()` for `a1`–`b2`; Next.js 16 passes `params` as a `Promise<{ level: string }>` (must `await params`).

## Layout Shell & Safe Areas
- `src/app/layout.tsx` owns global `<main>` spacing: `pt-20 md:pt-24 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] lg:pb-0`.
- Do NOT add redundant `pb-24` or `pb-32` bottom padding voids to individual pages.
- Root viewport sets `viewportFit: 'cover'` and `<Footer />` renders only at `lg:` and above (`BottomNav` handles below `lg`, including tablets).

## Security Headers & CSP Synchronization
- CSP and security headers are configured in BOTH `next.config.ts` (`headers()`) and `src/middleware.ts`.
- Keep external font, Google OAuth, Analytics, and Firebase domains (`*.firebase.com`, `*.firebaseio.com`, `*.googleapis.com`) synchronized if you modify CSP in either file.
- `next build` logs Next.js 16's `"middleware" file convention is deprecated` notice; do not break matcher/headers carelessly when migrating to `proxy`.

## Sticky Filters & Route Registration
- Never wrap `position: sticky` filter/search bars (`src/app/vocabulary/[level]/page.tsx`, `src/app/grammar/page.tsx`) inside `ScrollReveal`.
- Whenever adding a new route under `src/app/`, update `src/app/sitemap.ts` (and `src/app/robots.ts` if disallowed), document the route in `docs/context/architecture.md`, and run `npm run docs:sync`.
