<!-- tracked-sources: next.config.ts, eslint.config.mjs, src/app/globals.css, src/lib/firebase.ts, src/components/animations/ScrollReveal.tsx -->
# Architecture Decision Records (ADRs)

## ADR-001: Client-Only Firebase Auth & Firestore (No API Routes)
- **Context:** Banglay German is a predominantly static educational app hosted for Vercel/SSG with lightweight user progress sync.
- **Decision:** Run Firebase Auth and Firestore directly on the client (`src/lib/firebase.ts`, `src/contexts/AuthContext.tsx`) paired with optimistic `localStorage` caching and `firestore.rules` ownership checks, rather than maintaining Next.js `/api` routes or Firebase Admin SDK secrets.
- **Consequences:** Minimal operational overhead and instant local UI responsiveness; requires keeping `/users/{userId}` free of sensitive PII because `allow read: if true` powers `src/app/leaderboard/page.tsx`.

## ADR-002: Static TypeScript Curriculum Modules
- **Context:** Vocabulary (~4,000+ words), sentences, sentence challenges, and grammar guides rarely change at runtime and need instant client filtering/search.
- **Decision:** Store curriculum datasets in typed modules (`src/data/vocabulary/`, `src/data/sentences.ts`, `src/data/sentence-challenges.ts`) and `src/app/grammar/page.tsx` instead of querying Firestore per page load.
- **Consequences:** Zero database read cost for curriculum browsing, offline-friendly client search, and static SSG via `generateStaticParams` (`src/app/vocabulary/[level]/layout.tsx`).

## ADR-003: Tailwind CSS v4 CSS-First Configuration
- **Context:** The project uses Tailwind CSS v4 (`@tailwindcss/postcss`) without a legacy `tailwind.config.js`.
- **Decision:** Define `@import "tailwindcss";`, `@variant dark (&:where(.dark, .dark *));`, and `@utility` rules (`scrollbar-hide`, `pb-safe`, `pt-safe`) directly in `src/app/globals.css`.
- **Consequences:** Any new third-party UI registry (such as Tailwind v4 Glass components) should target CSS-first utilities and `@/*` aliases in `tsconfig.json`.

## ADR-004: ScrollReveal Sticky Exclusion & Coarse-Pointer Tilt Bypass
- **Context:** Wrapping sticky filter toolbars in `<ScrollReveal>` (Framer Motion `transform`) disabled CSS `position: sticky`, and 3D tilt hover handlers caused mobile cards to freeze tilted during touch scroll.
- **Decision:** Never wrap sticky elements in `src/components/animations/ScrollReveal.tsx`, and bypass Framer Motion tilt transforms in `src/components/ui/WordCard.tsx` when `window.matchMedia('(pointer: coarse)').matches`.
- **Consequences:** Reliable sticky toolbars and jitter-free mobile scrolling across Android and iOS Safari.

## ADR-005: Legacy Root Generator Scripts Excluded From ESLint & Runtime
- **Context:** Root `*.js` files (`generate_words.js`, `gen_challenges.js`, `gen_grammar.js`, `gen_sentences.js`, `clean_data.js`, `fix.js`) are historical content-generation helpers referencing `common-words.txt` and packages like `@vitalets/google-translate-api`.
- **Decision:** Keep `*.js` in `eslint.config.mjs` `globalIgnores` and isolate them from runtime `src/` imports.
- **Consequences:** Runtime bundles stay lean and strict ESLint checks apply cleanly to `src/` and `scripts/*.mjs`.

## ADR-006: Vendored WebGL2 Liquid Glass, Phased & CSS-First
- **Context:** Optional liquid-glass surfaces from the public MIT registry (`bilalgursen/liquid-glass`) are copy-verbatim upstream files; this repo has no shadcn CLI scaffolding (no components config or generated cn utility), and the app is mobile-first with a strict ≤~16 WebGL2-context-per-tab ceiling.
- **Decision:** Vendor only the minimal `GlassCard` closure (`engine.ts`, `dom-snapshot.ts`, `glass-layer.tsx`, `glass-card.tsx`) into `src/components/liquid-glass/` unedited, and mount it solely through `GlassFrame` (`material="tinted"`, solid host background) on static surfaces — the home Word of the Day shell behind its opaque flip faces and the scroll-locked `LevelUpModal` panel. The CSS look paints first; WebGL swaps in on idle only when `useGlassAllowed()` passes (reduced-motion, low-end hardware, Save-Data, or no WebGL2 keep CSS). `Header`/`BottomNav`, sticky bars, `ScrollReveal` subtrees, and list items remain CSS `.glass-*`.
- **Consequences:** Phases 0–1 add no npm dependencies and need no CSP changes (injected `<style>` is covered by existing `style-src 'unsafe-inline'`); one shared WebGL2 context serves at most two surfaces. Vendored code required `target: ES2020` (dotAll regex) and a scoped `prefer-const` ESLint exemption instead of edits. Later phases (`GlassButton`/`GlassTabs`) require pinned `@ui-sdk/*` beta packages and separate measurement/approval.

## ADR-007: GlassButton on the Home Hero CTA (Phase 2)
- **Context:** The home hero's single primary action is the one surface where a glass button earns its cost. `GlassButton` sizes `sm`/`md` are 32/40px — below the app's 44px touch floor — and the component depends on the `@ui-sdk` beta packages.
- **Decision:** Vendor `glass-button.tsx` verbatim and exact-pin `@ui-sdk/react` + `@ui-sdk/core` at `0.1.0-beta.13` (subpath imports only, so the bundle takes just the button primitive). Mount it exclusively through `GlassButtonLink`: a plain CSS `<Link>` first (with CSS press feedback), swapping on idle to tinted `size="lg"` (48px) `pull={false}` via `asChild`. The solid dark/light host background lets tinted glass preserve the existing look; the old hover gradient overlay gave way to a `hover:` background the engine cross-fades. Idle gating is shared via `useDeferredGlassMount` in `src/lib/glass-preference.ts`.
- **Consequences:** Exactly one glass action on the home screen; the secondary CTA stays CSS (glass buttons must sit ≥8px apart, and a navigation link should not gel-drag under the finger). `GlassTabs` remains unvendored pending Phase 3.

## ADR-008: GlassTabs Level Selectors on Practice & Grammar (Phase 3)
- **Context:** The practice level chips and grammar level filter are in-page view switches — exactly what `GlassTabs` (a radiogroup lens) is for, unlike page navigation. Upstream `lg` items are 40px (below the 44px floor), and `GlassLens` pins `touch-action: pan-y` on the root, so the row must fit without horizontal scrolling. On grammar the control lives inside the existing sticky CSS-glass bar; the bar itself does not become glass.
- **Decision:** Vendor `glass-tabs.tsx` and `glass-lens.tsx` verbatim (`glass-counter.tsx` is not imported by anything and stays unvendored), and mount them only through `GlassSegmentedControl`: a CSS radiogroup fallback mirroring the track/pill markup first, idle swap to `GlassTabs size="lg"`. Items are raised to 44px via a root `[&>button]:h-11` override; visible labels are shortened (`All`, `A1`…, full names in `aria-label`) with `px-3` so all five options fit a 320px row. Browser-verified on the production build: lens canvas mounts in both controls, items measure 44px, selection/aria-checked moves correctly, no console errors.
- **Consequences:** The per-level active colours (blue pill on practice, level gradients on grammar) give way to one uniform glass highlight — the upstream look. Keyboard arrow-key selection comes from UI SDK's segmented control once glass mounts; the CSS fallback is plain radiogroup buttons. Header/BottomNav WebGL (Phase 4) remains rejected by default: fixed chrome over scrolling content would need per-frame snapshots.

## ADR-009: Clear WebGL Glass on Header & BottomNav Pills (Phase 4)
- **Context:** ADR-008 left fixed chrome on CSS glass because clear glass over scrolling content appeared to require per-frame DOM snapshots. Phases 1–3 shipped cleanly, and upstream's non-live clear mode repaints the backdrop at a throttled rate (≤ every 120ms) while content scrolls behind it — no per-frame cost.
- **Decision:** Mount clear `GlassLayer` (non-live, `GlassCard` optics with the engine shadow left enabled, no swell/pull) as the first child of the existing Header pill (`src/components/layout/Header.tsx`) and BottomNav pill (`src/components/layout/BottomNav.tsx`) via `GlassChromeLayer`, gated by the same idle + `useGlassAllowed()` rules as every other surface. The pills' existing CSS classes remain the fallback look when glass is absent or the context is lost.
- **Consequences:** Verified on the production build in Chromium: both hosts reach `data-glass-ready`, canvases paint at correct size (including BottomNav forced visible at mobile geometry), and a 4s programmatic scroll with the glass BottomNav visible held ~61fps with zero long tasks (desktop evidence; mid-range mobile remains protected by the non-live throttle and the low-end gate). The one console error seen during testing was the test harness's own iframe being blocked by the app's `frame-ancestors 'none'` CSP. Sticky filter bars, `ScrollReveal` subtrees, and list items remain CSS-only.

## ADR-010: GlassInput Vocabulary Search Field (Phase 5)
- **Context:** `/vocabulary/[level]` is the core learning loop (up to 1,175 words per level) with a plain search `<input>` — no clear button — and category chips measured ~32–36px tall, below the 44px touch floor. Upstream `GlassInput` at `size="lg"` is 48px with 16px text at every width (iOS zoom-safe) and a droplet clear button.
- **Decision:** Vendor `glass-input.tsx` verbatim and mount it only through `GlassSearchField` inside the existing sticky bar (which stays CSS glass): the CSS fallback mirrors upstream's own frosted-pill look and gains a manual clear button; glass swaps in on idle to `size="lg"` clear glass. Category chips stay CSS but gain `min-h-[44px]`. The field wrapper carries a `min-w-[200px]` floor and the chip row `min-w-0` — without them flex min-content collapses the shrink-0 glass host to a circle at desktop widths (caught in browser screenshots).
- **Consequences:** Browser-verified on `/vocabulary/a1`: glass ready, 48px field at 16px font, typing filters (1,175 → 3 for "hund"), droplet clear resets the query, chips measure 44px, no console errors. Programmatic-scroll measurements on this page are dominated by the pre-existing 1,175-card list (baseline with the field hidden: ~27fps; with glass: ~25fps and occasional snapshot long tasks ≤108ms — flaky under forced `scrollTo` thrash, but the field itself is small and non-live). The vendored ESLint exemption gained `react-hooks/refs: off` for `GlassInputError`'s latest-ref pattern.
