<!-- tracked-sources: src/types/index.ts, src/data/vocabulary/index.ts, src/data/sentences.ts, src/data/sentence-challenges.ts, src/lib/search-index.ts, src/components/shared/SearchParamSync.tsx, src/app/grammar/page.tsx, src/app/practice/page.tsx, src/app/sentence-builder/page.tsx, src/app/profile/page.tsx -->
# Data, Curriculum & Gamification Reference

Exact live counts of vocabulary entries, sentences, challenges, and grammar guides live in `docs/context/repo-map.generated.md` (updated via `npm run docs:sync`).

## TypeScript Domain Models (`src/types/index.ts`)
- **`Level`:** `'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2'` — active routes, SSG params (`src/app/vocabulary/[level]/layout.tsx`), and `getWordsByLevel()` (`src/data/vocabulary/index.ts`) currently support `a1`–`b2`.
- **`Category`:** Union of 23 semantic topic slugs (`greetings`, `numbers`, `food`, `family`, `shopping`, `transport`, `time`, `colors`, `work`, `home`, `health`, `travel`, `weather`, `animals`, `clothing`, `academic`, `abstract`, `verbs`, `adjectives`, `society`, `technology`, `media`, `connectors`) plus open `string`.
- **`Word`:** `{ id, german, english, bangla, level, category, article?: 'der'|'die'|'das', plural?, example?, audioUrl?, isFavorite?, isLearned? }`.
- **`Sentence`:** `{ id, german, english, bangla, level, category?, wordBreakdown?: WordBreakdown[], audioUrl? }`.
- **`SentenceChallenge` (`src/data/sentence-challenges.ts`):** `{ id, english, bangla, correctOrder: string[], shuffledWords: string[], level: 'a1'|'a2'|'b1'|'b2' }`.
- **`GrammarGuide` (`src/app/grammar/page.tsx`):** `{ id, level, title, titleBn, description, structure?, points: string[], tip?, examples: { german, english, bangla }[] }`.

## Datasets & Consumption
- `src/data/vocabulary/a1.ts`, `a2.ts`, `b1.ts`, `b2.ts` are aggregated in `src/data/vocabulary/index.ts` (`allWords`, `getWordsByLevel`, `getWordsByCategory`, `searchWords`, `getAllCategories`).
- `src/app/vocabulary/[level]/page.tsx` filters words locally by the category `GlassSelect` (`all` ↔ `null`) and substring match against `german`, `english`, and `bangla`.
- `src/app/practice/page.tsx` builds randomized quizzes (`de-to-en`, `en-to-de`, `de-to-bn`, `bn-to-de`, and `speaking` via `PronunciationCoach`) directly from `filteredWords` (`allWords` fallback for distractors).
- `src/app/sentences/page.tsx` renders `sentences` with expandable word breakdowns.
- `src/app/sentence-builder/page.tsx` compares `selectedTokens.map(t => t.text).join(' ')` against `current.correctOrder.join(' ')`.

## Global Search & Deep Links
- `src/lib/search-index.ts` lazily imports vocabulary, sentences, grammar guides, and sentence challenges only when the global search palette first opens (module-level cache thereafter), building five layers: `vocabulary`, `sentences`, `grammar`, `builder`, and static `pages` quick links. Both `GlobalSearchGlass` and `GlobalSearchFallback` use the same index and `href`s so deep links behave identically.
- Deep-link query params are consumed by `SearchParamSync` (`src/components/shared/SearchParamSync.tsx`): vocabulary `/vocabulary/{level}?q={german}` prefills the local search box; sentences `/sentences?open={id}` expands the word breakdown; grammar `/grammar?guide={id}` expands and scrolls to the guide; builder `/sentence-builder?challenge={id}` jumps to that challenge. Same-route palette navigations still update because `SearchParamSync` reacts to the param value.

## Gamification & Achievements
- **XP & Levels (`src/contexts/AuthContext.tsx`):** `level = Math.floor(xp / 100) + 1`.
  - Practice (`src/app/practice/page.tsx`): `10` XP per correct MCQ (`+5` streak bonus when `streakCount > 2`), `20` XP per speaking match, `+50` XP + `incrementStreak()` on completion.
  - Sentence Builder (`src/app/sentence-builder/page.tsx`): `10` XP per solved sentence (`+5` combo bonus when `combo >= 2`), `2` XP if hint was used, plus `incrementStreak()`.
- **Auto-unlocked achievements in `AuthContext.tsx`:** `first-login` (signup/first sync), `first-word` (>=1 learned), `ten-words` (>=10), `fifty-words` (>=50), `hundred-words` (>=100), `streak-3`, `streak-7`, `streak-30`.
- **Profile trophy definitions (`achievementsData` in `src/app/profile/page.tsx`):** Also defines `first-quiz`, `perfect-quiz`, `a1-complete`, `a2-complete`, `b1-complete`, `b2-complete` (available to wire via `addAchievement(id)` on `AuthContext`).
