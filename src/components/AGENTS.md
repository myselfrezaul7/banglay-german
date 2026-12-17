# Components Scope (`src/components/`)

Deep references: `docs/context/mobile-and-ui.md`, `.agents/skills/ui-mobile-change/SKILL.md`.

## Subdirectory Structure
- `src/components/layout/` — `Header.tsx`, `BottomNav.tsx`, `Footer.tsx`
- `src/components/ui/` — `WordCard.tsx`, `LevelUpModal.tsx`, `MagicThemeToggle.tsx`, `Glass*` wrappers, `GlobalSearch*` (palette/glass/fallback)
- `src/components/liquid-glass/` — vendored verbatim upstream WebGL2 glass (MIT); never edit, see its `README.md`
- `src/components/shared/` — `PronunciationCoach.tsx`, `SearchParamSync.tsx`
- `src/components/animations/` — `ScrollReveal.tsx`, `PageTransition.tsx`, `TextReveal.tsx`
- `src/components/seo/` — `JsonLd.tsx`

## Liquid Glass & Controls
- **Vendored kit:** `src/components/liquid-glass/` files are copy-verbatim MIT source — never edit engine/shader/kit files; customise via props, `className`, `optics`, or `--glass-tint`. Keep `@ui-sdk/*` pinned at `0.1.0-beta.13` (subpath imports); no `three` runtime, no CSP changes.
- **Hybrid controls:** primary/standalone actions and lazy popovers use `ui/Glass*.tsx` wrappers (`GlassButton*`, `GlassIconButton`, `GlassDropdownMenu`, `GlassSelect`, `GlassSegmentedControl`, `GlassSearch`); repeated/inline/sticky controls use CSS `.glass-control`, `.glass-control-primary`, `.glass-icon-control`, `.glass-chip` (`src/app/globals.css`). Tinted hosts need a solid bg. Sticky bars, lists, and `<ScrollReveal>` subtrees stay CSS `.glass-*`; fixed chrome glass only via `GlassChromeLayer`. Avoid extra-context/continuous kit pieces (`RangeSlider`, `Switch`, `Checkbox`, looping `GlassBadge`).
- **44px floor & focus:** kit items/triggers are bumped to ≥44×44px with `touch-manipulation`; `GlassSelect` portaled options via the unlayered `[data-glass-popup] [role="option"]` rule in `src/app/globals.css`. Focus rings use `#c47e2e`.
- **Gating:** CSS fallbacks paint first; `useDeferredGlassMount`/`useGlassAllowed` (`src/lib/glass-preference.ts`) keep reduced-motion, low-end, Save-Data, and no-WebGL2 devices on CSS permanently without loading popup/search/select kit chunks.
- **Theme & search:** `ThemeProvider` (`src/contexts/ThemeContext.tsx`) persists `theme` and toggles `.dark`; `MagicThemeToggle` is a 98×48 pill (two 44×44 options) with CSS fallback, lazy `GlassTabs` lens, and View Transitions reveal. `GlobalSearchPalette` (Header trigger + Ctrl/⌘K) mounts `GlobalSearchGlass` or `GlobalSearchFallback` in a scroll-locked, focus-trapped portal dialog; `src/lib/search-index.ts` supplies five layers and deep links (`?q=`, `?open=`, `?guide=`, `?challenge=`) via `SearchParamSync`.
- **Account menu:** two `GlassDropdownMenu` triggers (compact below `lg`, 44px avatar chip at `lg+`) share Profile/Progress/Sign out; logged-out CTA uses `.glass-control-primary`.

## Mobile & Touch Invariants
- Minimum `44x44px` interactive hitboxes with `touch-manipulation`; pair `:hover` feedback with `:active` states.
- `WordCard.tsx` bypasses 3D Framer Motion tilt transforms on coarse pointers (`window.matchMedia('(pointer: coarse)').matches`) so cards never stick tilted on touch scroll.
- Framer Motion honors `prefers-reduced-motion` via `MotionConfig reducedMotion="user"` (`src/app/layout.tsx`); `ScrollReveal` travel: 24/36/48px by breakpoint.
- Modals (e.g., `LevelUpModal.tsx`) constrain height (`max-h-[90dvh] overflow-y-auto`), lock `document.body.style.overflow = 'hidden'`, and clean up scroll locks/frames on unmount.
- `Header.tsx` clamps `Math.max(0, window.scrollY)` for iOS bounce scroll; theme state lives in `ThemeContext` (`theme` key).

## Web Speech API & SVG Scaling
- Hold active `SpeechSynthesisUtterance` instances in a `useRef`, call `window.speechSynthesis.cancel()` before speaking, and use `lang = 'de-DE'`.
- Clean up `SpeechRecognition` instances (`PronunciationCoach.tsx`) and `requestAnimationFrame` loops on unmount.
- Circular/custom SVG progress rings need an explicit `viewBox` to scale without clipping.
