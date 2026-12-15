---
name: ui-mobile-change
description: >-
  Use this skill when modifying UI components, layouts, pages, styles, Liquid
  Glass components, animations, or responsive behavior in Banglay German.
---

# UI & Mobile-First Change Checklist

Read `src/components/AGENTS.md` and `docs/context/mobile-and-ui.md` before editing UI code.

## Guardrails to Enforce
1. **375px-first spacing & safe areas:** `src/app/layout.tsx` owns `<main>` offsets (`pt-20 md:pt-24` and `pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] md:pb-0`). Never add redundant `pb-24` or `pb-32` voids on page wrappers.
2. **Touch targets & states:** Ensure clickable elements meet `44x44px` (`min-w-[44px] min-h-[44px]`) with `touch-manipulation`, pair hover styling with `:active` feedback, and respect `prefers-reduced-motion`.
3. **Sticky vs. ScrollReveal:** Never wrap any `position: sticky` element inside `src/components/animations/ScrollReveal.tsx`.
4. **iOS Safari zoom & Bengali typography:** All `<input>` fields must use `text-base` (`16px`). All `.font-bengali` elements must use `leading-relaxed`, `tracking-normal` (never `tracking-widest` or `uppercase`), and `py-1` minimum.
5. **WebGL / Heavy Effects on Mobile:** Keep heavy WebGL/canvas effects strictly limited to top-level chrome or hero surfaces (never inside 100+ repeated list items like `WordCard` lists) and provide CSS fallbacks for reduced motion or unsupported GPUs.
6. **Cleanups & SVG scaling:** Give custom progress SVGs an explicit `viewBox`; hold `SpeechSynthesisUtterance` in a `useRef`; clean up `document.body.style.overflow` and `requestAnimationFrame` on unmount.

## Verification (PowerShell: separate with `;`)
- `npm run docs:sync` (if components/routes changed)
- `npm run docs:check; npx tsc --noEmit; npm run lint; npm run build`
- Visually verify at `375px` mobile and desktop widths, light and dark mode (`.dark`).
