---
name: add-learning-content
description: >-
  Use this skill when adding or editing German vocabulary words, sentences,
  sentence-builder challenges, or grammar guides in Banglay German.
---

# Add or Edit Learning Content

Read `src/data/AGENTS.md` and `docs/context/data-and-content.md` before modifying datasets.

## Workflow
1. **Locate the target dataset:**
   - Vocabulary (`Word`): `src/data/vocabulary/a1.ts`, `a2.ts`, `b1.ts`, or `b2.ts` (exported via `src/data/vocabulary/index.ts`).
   - Example sentences (`Sentence`): `src/data/sentences.ts`.
   - Word-ordering game (`SentenceChallenge`): `src/data/sentence-challenges.ts`.
   - Grammar lessons (`GrammarGuide`): inline `grammarGuides` array in `src/app/grammar/page.tsx`.
2. **Validate data invariants:**
   - Match the TypeScript interfaces in `src/types/index.ts` (or `SentenceChallenge` / `GrammarGuide`).
   - Ensure every new `id` is unique within its dataset and `level` matches the file (`a1`–`b2`).
   - Include clean German (`äöüß`), English, and natural Bengali (`font-bengali` UTF-8) strings. For `SentenceChallenge`, ensure `shuffledWords` contains the exact multiset of tokens in `correctOrder` (shuffled).
   - Never import root `*.js` generator scripts (`generate_words.js`, `gen_*.js`) into `src/`.
3. **Sync live counts & verify (PowerShell: separate with `;`):**
   - `npm run docs:sync` (updates `docs/context/repo-map.generated.md`)
   - `npm run docs:check`
   - `npx tsc --noEmit`
   - `npm run lint`
   - `npm run build`
