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
