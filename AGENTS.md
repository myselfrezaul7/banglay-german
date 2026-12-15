# Banglay German — AI Agent Context Router

Bilingual **German-to-Bangla** (CEFR `A1`–`B2`) learning web app.
**Stack:** `Next.js 16.1.6` (App Router, Turbopack), `React 19.2`, `TypeScript 5` (`@/*` -> `./src/*`), `Tailwind CSS v4`, `Framer Motion 12`, `Lucide React`, client-side `Firebase 12` (Auth + Cloud Firestore; no `/api` routes). Live codebase counts & inventory: `docs/context/repo-map.generated.md`.

## Essential Commands (Windows PowerShell: use `;`, not `&&`)

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js dev server (`http://localhost:3000`) |
| `npm run docs:sync` | Regenerate `docs/context/repo-map.generated.md` from live files |
| `npm run docs:check` | Validate freshness, links, routes, skills, and token budgets |
| `npx tsc --noEmit` | Strict TypeScript check |
| `npm run lint` | ESLint (`eslint.config.mjs`) |
| `npm run build` | Production build + SSG verification |
| `npm run hooks:install` | Point local git hooks to `.githooks/` (`pre-commit` doc check) |

## Non-Negotiable Global Invariants

1. **Mobile-first ergonomics:** Design for `375px`–`428px` first; minimum `44x44px` touch targets (`touch-manipulation`); always pair hover states with `:active`; respect `prefers-reduced-motion`; `BottomNav` is primary mobile nav.
2. **Sticky vs. `<ScrollReveal>`:** NEVER wrap any `position: sticky` element inside `ScrollReveal` (`src/components/animations/ScrollReveal.tsx`) — CSS `transform` creates a containing block that breaks sticky positioning.
3. **iOS Safari zoom prevention:** Every `<input>` must have computed font-size ≥ `16px` (`text-base`).
4. **Bengali typography (`font-bengali`):** Always use `leading-relaxed`, `tracking-normal` (NEVER `tracking-widest` or `uppercase`), and at least `py-1` so `Noto Sans Bengali` conjuncts and vowel matras never break or clip.
5. **Firebase schema parity:** Whenever changing `User` fields, keep `src/types/index.ts`, `src/contexts/AuthContext.tsx` (`normalizeUser`), and `firestore.rules` synchronized.
6. **Legacy root scripts:** Root `*.js` files (`generate_words.js`, `gen_challenges.js`, `gen_grammar.js`, `gen_sentences.js`, `clean_data.js`, `fix.js`) are one-off historical content generators ignored by `eslint.config.mjs` — NEVER import them in `src/`.
7. **Verification before commit:** Run `npm run docs:check`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`. Also follow `.agents/rules/workflow-standards.md`.

## Progressive-Disclosure Routing (Read Only What Your Task Touches)

| Task Domain | Layer 2 (Scoped Rules) | Layer 3 (Deep Reference) & Layer 4 (Skills) |
| :--- | :--- | :--- |
| App routes, layouts, SEO, CSP, middleware | `src/app/AGENTS.md` | `docs/context/architecture.md`, `docs/context/repo-map.generated.md` |
| UI components, mobile layout, Glass, speech | `src/components/AGENTS.md` | `docs/context/mobile-and-ui.md`, `.agents/skills/ui-mobile-change/SKILL.md` |
| Vocabulary, sentences, challenges, grammar | `src/data/AGENTS.md` | `docs/context/data-and-content.md`, `.agents/skills/add-learning-content/SKILL.md` |
| Auth, Firestore, XP/streaks, leaderboard | `src/contexts/AGENTS.md` | `docs/context/firebase-and-auth.md` |
| Why past design decisions were made | — | `docs/context/decisions.md` |
| Updating context docs after major changes | — | `.agents/skills/sync-context-docs/SKILL.md`, `docs/context/INDEX.md` |
