---
name: sync-context-docs
description: >-
  Use this skill after adding routes, changing auth/Firestore schemas, altering
  stack architecture, or updating UI conventions to keep the 5-layer context docs
  fresh.
---

# Sync 5-Layer Context Documentation

Consult `docs/context/INDEX.md` to see how Layers 1–5 fit together.

## Steps
1. **Identify affected layers:**
   - **Routes, layouts, components, dependency versions, dataset counts:** Regenerate automatically with `npm run docs:sync` (`scripts/sync-context-map.mjs` -> `docs/context/repo-map.generated.md`). Do NOT hardcode volatile counts in hand-written markdown.
   - **New/removed route:** Document it in `docs/context/architecture.md` (and `src/app/sitemap.ts` / `src/app/robots.ts` if applicable).
   - **Subtree invariant change:** Update the concise scoped `AGENTS.md` (`src/app/AGENTS.md`, `src/components/AGENTS.md`, `src/data/AGENTS.md`, or `src/contexts/AGENTS.md`, staying ≤ 60 lines).
   - **Deep domain change:** Update the relevant file in `docs/context/` (`architecture.md`, `firebase-and-auth.md`, `mobile-and-ui.md`, or `data-and-content.md`) and verify its `<!-- tracked-sources: ... -->` header lists the authoritative files.
   - **Architectural trade-off:** Append a short ADR to `docs/context/decisions.md`.
   - **New global command or non-negotiable Turn-1 invariant only:** Update root `AGENTS.md` (must remain ≤ 120 lines and ≤ 6,000 bytes).
2. **Validate freshness & budgets:**
   - Run `npm run docs:sync; npm run docs:check` (add `-- --git` when reviewing git diffs).
   - Ensure zero broken paths, zero budget overflows, and zero undocumented routes.
3. **Run full project verification:**
   - `npx tsc --noEmit; npm run lint; npm run build`
