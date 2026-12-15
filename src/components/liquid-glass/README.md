# Liquid Glass (vendored)

Source: https://github.com/bilalgursen/liquid-glass — MIT.
Registry: https://liquidglass.onemorethink.dev/r/liquid-glass.json

These files are **copied verbatim** from the upstream registry. Do not edit them:
customise through props, `optics`, and `className` only. Never touch shader or engine
constants — upstream fixes land by re-copying the file.

## Files kept here

| File | Size | Why |
| :--- | :--- | :--- |
| `engine.ts` | ~177 KB | The single shared WebGL2 engine + shaders |
| `dom-snapshot.ts` | ~46 KB | Paints the DOM behind the glass into a texture |
| `glass-layer.tsx` | ~73 KB | The canvas layer, CSS fallback, `GlassStyles`; also mounted directly by `GlassChromeLayer` on the Header/BottomNav pills (Phase 4) |
| `glass-card.tsx` | ~6 KB | `GlassCard` (Phases 0–1) |
| `glass-button.tsx` | ~5 KB | `GlassButton` (Phase 2); needs the pinned `@ui-sdk/react` + `@ui-sdk/core` beta packages in `package.json` — subpath imports only, never bump without re-checking |
| `glass-tabs.tsx` | ~4 KB | `GlassTabs` (Phase 3); same `@ui-sdk` pins via its segmented-control subpath |
| `glass-lens.tsx` | ~28 KB | The sliding lens `GlassTabs` renders; paints its backdrop snapshot via `dom-snapshot` |
| `glass-input.tsx` | ~22 KB | `GlassInput` (Phase 5); same `@ui-sdk` pins via its input/field subpaths |
| `glass-button-group.tsx` | ~14 KB | `GlassButtonGroup` (Phase 10); same pins via toolbar subpath |
| `glass-popup.tsx` | ~97 KB | Popup machinery `GlassButtonGroup` imports; tree-shaken/lazy — measured 15 KB chunk via `GlassActionHub` |

Not vendored on purpose: `glass-counter` (nothing imports it — the registry
bundles it without a consumer) and everything requiring a second WebGL context
(`range-slider`, `switch`, `checkbox`). Add them only when a phase calls for them.

## How it degrades

1. `GlassLayer` calls `getGlassEngine()`; `null` means no WebGL2, so the host keeps
   its plain CSS look (`data-glass-ready` is never set).
2. A lost context marks the engine dead and every surface falls back to CSS.
3. We gate mounting ourselves in `src/lib/glass-preference.ts` so reduced-motion
   users and very low-end devices never pay for a context at all.

The upstream contract worth remembering: the host needs `data-glass-host`, and
`<GlassLayer>` must be its **first** child. `GlassCard` already handles both.
