# Data & Curriculum Scope (`src/data/` & `src/types/`)

Deep references: `docs/context/data-and-content.md`, `docs/context/repo-map.generated.md`, `.agents/skills/add-learning-content/SKILL.md`.

## Module Map
- `src/types/index.ts` — Shared TypeScript interfaces (`Level`, `Category`, `Word`, `WordBreakdown`, `Sentence`, `QuizQuestion`, `UserProgress`, `User`, `UserSettings`).
- `src/data/vocabulary/{a1,a2,b1,b2}.ts` — Level-partitioned `Word[]` arrays (`a1Words`, `a2Words`, `b1Words`, `b2Words`).
- `src/data/vocabulary/index.ts` — Barrel exporting `allWords` and helpers (`getWordsByLevel`, `getWordsByCategory`, `searchWords`, `getAllCategories`).
- `src/data/sentences.ts` — `Sentence[]` with optional `wordBreakdown` tokens.
- `src/data/sentence-challenges.ts` — `SentenceChallenge[]` (`correctOrder`, `shuffledWords`) for `src/app/sentence-builder/page.tsx`.
- Note: `grammarGuides` (`GrammarGuide[]`) is defined inline inside `src/app/grammar/page.tsx`, not under `src/data/`.

## Content & Integrity Rules
- Active curriculum levels are `a1`, `a2`, `b1`, and `b2` (`Level` type also includes `c1` | `c2` for future expansion, not yet wired in `getWordsByLevel` or `generateStaticParams`).
- Every `Word`, `Sentence`, `SentenceChallenge`, and `GrammarGuide` must have a unique `id` within its dataset and valid UTF-8 German (`äöüß`) and Bengali strings.
- Never import root `*.js` generator scripts (`generate_words.js`, `gen_*.js`, `clean_data.js`, `fix.js`) into `src/`.
- After adding or removing entries, run `npm run docs:sync` to update live counts in `docs/context/repo-map.generated.md`.
