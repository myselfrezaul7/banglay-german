<!-- tracked-sources: src/app/globals.css, src/app/layout.tsx, src/components/layout/BottomNav.tsx, src/components/layout/Header.tsx, src/components/ui/WordCard.tsx, src/components/ui/LevelUpModal.tsx, src/components/ui/GlassFrame.tsx, src/lib/glass-preference.ts, src/components/shared/PronunciationCoach.tsx, src/components/animations/ScrollReveal.tsx -->
# Mobile & UI Guidelines Reference

**Primary audience is mobile users (`375px`–`428px` viewports).** Build mobile layouts first, then scale up with `sm:`, `md:`, and `lg:` breakpoints.

## Viewport, Safe Areas & Navigation Shell
- `src/app/globals.css` locks horizontal overflow (`overflow-x: hidden; width: 100%;` on `html` and `body`), suppresses mobile tap flash (`-webkit-tap-highlight-color: transparent`), and defines `@utility scrollbar-hide`, `@utility pb-safe`, `@utility pt-safe`.
- `src/app/layout.tsx` configures `viewportFit: 'cover'` and reserves header/nav space on `<main>`: `pt-20 md:pt-24 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] lg:pb-0`. Pages must not duplicate bottom nav voids.
- **Breakpoint contract (Phase 7):** the full desktop header nav (`hidden lg:flex` in `Header.tsx`) and `<Footer />` (`hidden lg:block`) switch on at `lg` (1024px); below that — phones *and* tablets — the compact header pill + `BottomNav` pill (`lg:hidden`) are the chrome. The old `md` switch-on crowded/clipped the header at 768–1023px (measured at 938px: nav pill touching the logo with actions pushed off-edge). Do not reintroduce `md:` desktop chrome.
- `src/components/layout/BottomNav.tsx` uses a floating Dynamic Island pill anchored at `bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))]` (`lg:hidden`) with 5 flex tabs (`flex-1 min-w-0 max-w-[64px]`) so labels fit cleanly down to 320px/375px.
- `src/components/layout/Header.tsx` clamps iOS negative bounce scroll (`Math.max(0, window.scrollY)`) before toggling visibility on scroll.

## Sticky Positioning vs. Framer Motion
- CSS `transform` creates a new containing block that disables `position: sticky` inside descendants.
- `src/components/animations/ScrollReveal.tsx` transforms elements into view, so **never** wrap sticky filter/search bars (`src/app/vocabulary/[level]/page.tsx`, `src/app/grammar/page.tsx`) or sticky status headers inside `<ScrollReveal>`.

## Liquid Glass (WebGL2)
- Real WebGL2 glass mounts only via the `src/components/ui/Glass*.tsx` wrappers (vendored verbatim MIT source in `src/components/liquid-glass/`; see its `README.md`). Tinted surfaces need a solid host background (a gradient host background is unpaintable upstream). Current surfaces: home Word of the Day shell (behind the opaque flip faces), the `LevelUpModal` panel, the home hero primary CTA (`GlassButtonLink`: tinted `GlassButton` at `size="lg"`, `pull={false}`, one glass action per screen), the practice/grammar level selectors (`GlassSegmentedControl`: `GlassTabs` inside the existing scroll/sticky containers, which themselves stay CSS glass), the `Header` pill and `BottomNav` pill (`GlassChromeLayer`: clear glass, `live={false}`), the vocabulary search field (`GlassSearchField`: `GlassInput` at `size="lg"` inside the sticky bar, which itself stays CSS glass), and — Phase 6 — the practice Start Challenge / Play Again buttons (`GlassButtonAction`: tinted `GlassButton`, solid-blue hosts only), the quiz-complete panel, and the home Spotlight/level cards (all `GlassFrame` tinted), and — Phase 10 — the login panel/fields/submit (`GlassFrame` + `GlassTextField` + `GlassButtonAction type="submit"`), profile hero/stat cards (`GlassFrame`), the Sentence Builder action hub (`GlassActionHub`: lazy `GlassButtonGroup`), and the pronunciation-coach panel (`GlassFrame`).
- The only fixed-chrome exception is those two pills via `GlassChromeLayer`. Never add glass to sticky filter bars themselves, inside `<ScrollReveal>`, or per item in lists (`WordCard`) — those need per-frame snapshots or one canvas each and stay on CSS `.glass-*` classes. Clear chrome glass repaints its backdrop at upstream's throttled rate (≤ every 120ms while scrolling), never per frame.
- `GlassFrame`/`GlassButtonLink`/`GlassButtonAction`/`GlassSegmentedControl`/`GlassChromeLayer`/`GlassSearchField`/`GlassTextField` paint the CSS look first, then swap in the WebGL layer on idle (`useDeferredGlassMount`), and only when `useGlassAllowed()` (`src/lib/glass-preference.ts`) passes: reduced-motion, low-end hardware (`deviceMemory`/`hardwareConcurrency` ≤ 2), Save-Data, or missing WebGL2 all keep CSS glass permanently. Heavy optional glass (button group/popup) loads via `next/dynamic` inside that gate (`GlassActionHub`), measuring 15KB separate chunk. Segmented controls keep labels short enough to fit one row — the lens pins `touch-action: pan-y`, blocking horizontal scroll gestures that start on the control — and their items are raised to 44px (upstream `lg` is 40px). The vocabulary search field keeps a `min-w-[200px]` floor and its chip row `min-w-0`, or flex min-content squeezes the field shut at desktop widths.

## Motion & Animation
- `src/app/layout.tsx` wraps the app in Framer Motion's `<MotionConfig reducedMotion="user">`: with `prefers-reduced-motion: reduce`, transform/layout animations are disabled globally (opacity fades remain). CSS `globals.css` reduced-motion rules cover the rest. Do not add JS animations that bypass this; confetti (`LevelUpModal`) and the `WordCard` 3D tilt additionally check the media query directly.
- `ScrollReveal` (`src/components/animations/ScrollReveal.tsx`): `once: true`, margin `-50px`, duration `0.6s`, ease `[0.25, 0.4, 0.25, 1]`. Travel distance scales by viewport: 24px below `md`, 36px at `md`, 48px at `lg` (browser-verified `translateY(24px)` at 425px).
- `PageTransition` (`src/components/animations/PageTransition.tsx`): exit `0.15s easeIn` (opacity 0, y −6, scale 0.99) then enter `0.3s easeOut` (from opacity 0, y 8, scale 0.99), `mode="wait"`. Keep page transitions in this budget — serial exit+enter is perceived latency.
- Animate `transform`/`opacity` only (glass-internal springs excepted). Press feedback stays 150ms-class CSS (`active:scale-*`); hover lifts pair with `:active` states for touch.

## Touch Ergonomics & Modals
- Enforce minimum **44×44px** touch hitboxes (`min-w-[44px] min-h-[44px]`) and add `touch-manipulation` to interactive buttons/chips to eliminate tap delay.
- Pair hover effects with visible `:active` states (e.g., `active:scale-95`). Never gate functionality on hover alone.
- `src/components/ui/WordCard.tsx` checks `window.matchMedia('(pointer: coarse)').matches` so 3D parallax tilt only runs on fine pointers and never freezes cards at an angle while scrolling on touch devices.
- Modals (`src/components/ui/LevelUpModal.tsx`) must set `max-h-[90dvh] overflow-y-auto`, lock `document.body.style.overflow = 'hidden'` while open, and clean up `requestAnimationFrame` loops and scroll locks on unmount.
- Long German compound words (`src/app/page.tsx`, `src/app/practice/page.tsx`) should include `break-words` (and `hyphens-auto` where helpful) to prevent horizontal card overflow.

## iOS Safari Input Auto-Zoom Rule
- iOS Safari automatically zooms and shifts the viewport when focusing an `<input>` whose font-size is `< 16px`.
- Always apply `text-base` (`16px`) on inputs (e.g., `src/app/login/page.tsx`, `src/app/vocabulary/[level]/page.tsx`); placeholders may stay `placeholder:text-sm`.

## SVG Progress Rings & Bengali Typography
- Inline circular SVG rings (`src/app/profile/page.tsx`, `src/app/progress/page.tsx`) must include an explicit `viewBox` (e.g., `viewBox="0 0 160 160"` or `viewBox="0 0 96 96"`) so responsive Tailwind `w-* h-*` classes scale smoothly without clipping.
- Text using `.font-bengali` (`Noto Sans Bengali`) **must never** use `tracking-widest` or `uppercase` (breaks conjunct ligatures). Always pair `.font-bengali` with `leading-relaxed`, `tracking-normal`, and at least `py-1` inside badges so top/bottom vowel matras are not clipped.
- Big headlines use `.font-display` (`Bricolage Grotesque` via `--font-display`, latin + latin-ext for German umlauts, weights 600–800, `display: swap`): all page `<h1>`s and the home footer `<h2>`. Bengali glyphs fall back per-glyph to `Noto Sans Bengali` in the stack. Poppins remains the default for h2–h6/UI headings — do not apply `font-display` to small text or Bengali-first strings.

## Web Speech API & Microphones
- `WordCard.tsx`, `src/app/grammar/page.tsx`, `src/app/sentence-builder/page.tsx`, and `src/components/shared/PronunciationCoach.tsx` use `window.speechSynthesis` with `lang = 'de-DE'`. Call `cancel()` before `speak()` and store the `SpeechSynthesisUtterance` in a `useRef` during playback so Chrome does not GC it mid-utterance.
- `PronunciationCoach.tsx` uses `SpeechRecognition`/`webkitSpeechRecognition` (`de-DE`), strips German articles (`der/die/das/ein/...`) for root matching, announces feedback with `aria-live="polite"`, and surfaces iOS Safari permission hints.
