# Liquid Glass (vendored)

Source: https://github.com/bilalgursen/liquid-glass — MIT.
Registry: https://liquidglass.onemorethink.dev/r/liquid-glass.json

These files are **copied verbatim** from the upstream registry. Do not edit them:
customise through props, `optics`, and `className` only. Never touch shader or engine
constants — upstream fixes land by re-copying the file.

**Snapshot:** re-copied verbatim from the registry endpoints on 2026-12-16 for the
controls/search/theme rollout. `glass-popup.tsx` and `dom-snapshot.ts` were refreshed
from current upstream alongside the new popup-based components; every file in the
table is from that same upstream snapshot.

Re-sync by replacing upstream files verbatim, keeping `@ui-sdk/react` + `@ui-sdk/core`
pinned at `0.1.0-beta.13` (subpath imports only), and re-running `npx tsc --noEmit`,
`npm run lint`, and `npm run build`. Never edit engine/shader/kit code in place; app-side
touch bumps and theming live in `src/components/ui/` wrappers and `src/app/globals.css`
(e.g. the unlayered `[data-glass-popup] [role="option"]` 44px rule for portaled options).
No `three` runtime or CSP changes are introduced.

## Files kept here

| File | Size | Why |
| :--- | :--- | :--- |
| `engine.ts` | ~177 KB | The single shared WebGL2 engine + shaders |
| `dom-snapshot.ts` | ~48 KB | Paints the DOM behind the glass into a texture |
| `glass-layer.tsx` | ~72 KB | The canvas layer, CSS fallback, `GlassStyles`; also mounted directly by `GlassChromeLayer` on the Header/BottomNav pills (Phase 4) |
| `glass-card.tsx` | ~6 KB | `GlassCard` (Phases 0–1) |
| `glass-button.tsx` | ~5 KB | `GlassButton` (Phase 2); needs the pinned `@ui-sdk/react` + `@ui-sdk/core` beta packages in `package.json` — subpath imports only, never bump without re-checking |
| `glass-tabs.tsx` | ~4 KB | `GlassTabs` (Phase 3); same `@ui-sdk` pins via its segmented-control subpath |
| `glass-lens.tsx` | ~28 KB | The sliding lens `GlassTabs` renders; paints its backdrop snapshot via `dom-snapshot` |
| `glass-input.tsx` | ~22 KB | `GlassInput` (Phase 5); same `@ui-sdk` pins via its input/field subpaths |
| `glass-button-group.tsx` | ~14 KB | `GlassButtonGroup` (Phase 10); same pins via toolbar subpath |
| `glass-popup.tsx` | ~95 KB | Popup machinery used by the button group, dropdown menu and select; tree-shaken/lazy |
| `glass-dropdown-menu.tsx` | ~7 KB | `GlassDropdownMenu` family (Phase 13); `@ui-sdk/react/menu` subpath; loaded lazily via `GlassDropdownMenuKit` |
| `glass-select.tsx` | ~4 KB | `GlassSelect` (Phase 13); `@ui-sdk/react/select` subpath; loaded lazily via `GlassSelect` wrapper |
| `glass-search.tsx` | ~32 KB | `GlassSearch` (Phase 13/15); `@ui-sdk/react/command` subpath; loaded lazily only when global search opens |

Not vendored on purpose: `glass-counter` (nothing imports it — the registry bundles it
without a consumer), `glass-dialog` (global search summons `GlassSearch` directly over a
dimmed overlay, the kit's documented summon pattern, so no dialog pane is needed),
`glass-menu` / `glass-popover` (no consumer yet), and everything requiring a second WebGL
context (`range-slider`, `switch`, `checkbox`). Add them only when a phase calls for them.

## How it degrades

1. `GlassLayer` calls `getGlassEngine()`; `null` means no WebGL2, so the host keeps
   its plain CSS look (`data-glass-ready` is never set).
2. A lost context marks the engine dead and every surface falls back to CSS.
3. We gate mounting ourselves in `src/lib/glass-preference.ts` so reduced-motion
   users, low-end / Save-Data devices, and clients without WebGL2 never pay for a
   context at all. Popup-only modules (`glass-dropdown-menu`, `glass-select`,
   `glass-search`) are code-split and only fetched after that gate passes, so gated
   devices stay on the CSS wrappers (`GlobalSearchFallback`, fallback menu/select,
   CSS radiogroups). `glass-dialog` stays unvendored: the search palette summons
   `GlassSearch` directly over a dimmed `role="dialog"` overlay.

The upstream contract worth remembering: the host needs `data-glass-host`, and
`<GlassLayer>` must be its **first** child. `GlassCard` already handles both.
