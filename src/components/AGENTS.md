# Components Scope (`src/components/`)

Deep references: `docs/context/mobile-and-ui.md`, `.agents/skills/ui-mobile-change/SKILL.md`.

## Subdirectory Structure
- `src/components/layout/` — `Header.tsx`, `BottomNav.tsx`, `Footer.tsx`
- `src/components/ui/` — `WordCard.tsx`, `LevelUpModal.tsx`, `GlassFrame.tsx`, `GlassButtonLink.tsx`, `GlassButtonAction.tsx`, `GlassSegmentedControl.tsx`, `GlassChromeLayer.tsx`, `GlassSearchField.tsx`, `GlassTextField.tsx`, `GlassActionHub.tsx`
- `src/components/liquid-glass/` — vendored verbatim upstream WebGL2 glass (MIT); never edit, see its `README.md`
- `src/components/shared/` — `PronunciationCoach.tsx`
- `src/components/animations/` — `ScrollReveal.tsx`, `PageTransition.tsx`, `TextReveal.tsx`
- `src/components/seo/` — `JsonLd.tsx`

## Mobile & Touch Invariants
- Minimum `44x44px` interactive hitboxes with `touch-manipulation`; pair `:hover` visual feedback with `:active` states.
- `WordCard.tsx` uses `window.matchMedia('(pointer: coarse)').matches` to bypass 3D Framer Motion tilt transforms on touch screens so cards never stick tilted during scroll.
- Framer Motion honors `prefers-reduced-motion` globally via `MotionConfig reducedMotion="user"` (`src/app/layout.tsx`); `ScrollReveal` travel scales 24/36/48px by breakpoint.
- Modals (e.g., `LevelUpModal.tsx`) must constrain height (`max-h-[90dvh] overflow-y-auto`), lock `document.body.style.overflow = 'hidden'`, and clean up scroll locks & animation frames on unmount.
- WebGL2 Liquid Glass only via `ui/Glass*.tsx` wrappers on sanctioned surfaces (Word of the Day shell, `LevelUpModal` panel, hero CTA, practice/grammar level selectors, Header pill, BottomNav pill, vocabulary search field, practice actions/panel, home Spotlight/level cards, login panel/fields/submit, profile cards, sentence-builder hub, pronunciation coach panel); sticky bars and list items stay CSS `.glass-*`.
- `Header.tsx` clamps `Math.max(0, window.scrollY)` for iOS bounce scroll and keeps dark mode state in `localStorage` (`theme` key) toggling `.dark` on `documentElement` (`@variant dark` in `src/app/globals.css`).

## Web Speech API & SVG Scaling
- Hold active `SpeechSynthesisUtterance` instances in a `useRef` (prevents premature Chrome garbage collection), call `window.speechSynthesis.cancel()` before speaking, and use `lang = 'de-DE'`.
- Clean up `SpeechRecognition` instances (`PronunciationCoach.tsx`) and `requestAnimationFrame` loops on unmount.
- Every circular/custom inline SVG progress ring must define an explicit `viewBox` so it scales cleanly across viewports without clipping.
