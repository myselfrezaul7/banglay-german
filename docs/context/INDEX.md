<!-- tracked-sources: AGENTS.md, package.json, scripts/sync-context-map.mjs, scripts/check-context-freshness.mjs -->
# Banglay German Context Index

Start at `AGENTS.md` for Turn-1 rules and the progressive-disclosure routing table. Read the focused documents below only when your task needs deep context.

## Layer 1 & 2 Entry Points
- `AGENTS.md` — Canonical Turn-1 router, commands, global invariants, routing table
- `src/app/AGENTS.md` — App Router routes, metadata layouts, SSG, CSP
- `src/components/AGENTS.md` — UI/layout components, mobile touch, modals, speech API
- `src/data/AGENTS.md` — Curriculum TS datasets, `src/types/index.ts`, grammar guides
- `src/contexts/AGENTS.md` — `AuthContext`, `src/lib/firebase.ts`, `firestore.rules`

## Layer 3 Deep Reference (`docs/context/`)
| Document | Read When |
| :--- | :--- |
| `docs/context/repo-map.generated.md` | Needing exact live route list, component inventory, dependency versions, or word/sentence/challenge counts |
| `docs/context/architecture.md` | Working on routing, root shell, Tailwind CSS v4 utilities, SEO (`sitemap.ts`, `robots.ts`, `JsonLd`), or CSP/headers |
| `docs/context/firebase-and-auth.md` | Touching authentication, Firestore sync, `localStorage` fallback, `firestore.rules`, or leaderboard queries |
| `docs/context/mobile-and-ui.md` | Editing layout spacing, safe areas, `BottomNav`, `Header`, `WordCard`, modals, iOS inputs, SVG rings, or Bengali text |
| `docs/context/data-and-content.md` | Working on `Word`/`Sentence`/`SentenceChallenge`/`GrammarGuide` schemas, CEFR levels, quiz modes, or gamification rules |
| `docs/context/decisions.md` | Checking *why* deliberate architectural choices were made before proposing a major refactor |

## Layer 4 Task Runbooks (`.agents/skills/`)
- `.agents/skills/add-learning-content/SKILL.md` — Adding or modifying vocabulary, sentences, sentence-builder challenges, or grammar guides
- `.agents/skills/ui-mobile-change/SKILL.md` — Making mobile-safe UI, Liquid Glass, animation, or typography updates
- `.agents/skills/sync-context-docs/SKILL.md` — Updating context docs and ADRs when architecture changes

## Layer 5 Anti-Staleness Commands
- `npm run docs:sync` — Runs `scripts/sync-context-map.mjs` to regenerate `docs/context/repo-map.generated.md`
- `npm run docs:check` — Runs `scripts/check-context-freshness.mjs` (map sync, budgets, path links, route coverage, skill frontmatter, tracked sources)
- `npm run hooks:install` — Configures `git config core.hooksPath .githooks` to enable `.githooks/pre-commit`
