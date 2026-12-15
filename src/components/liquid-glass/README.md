# Liquid Glass (vendored)

Source: https://github.com/bilalgursen/liquid-glass — MIT.
Registry: https://liquidglass.onemorethink.dev/r/liquid-glass.json

These files are **copied verbatim** from the upstream registry. Do not edit them:
customise through props, `optics`, and `className` only. Never touch shader or engine
constants — upstream fixes land by re-copying the file.

## Files kept here (Phase 0/1 subset)

| File | Size | Why |
| :--- | :--- | :--- |
| `engine.ts` | ~177 KB | The single shared WebGL2 engine + shaders |
| `dom-snapshot.ts` | ~46 KB | Paints the DOM behind the glass into a texture |
| `glass-layer.tsx` | ~73 KB | The canvas layer, CSS fallback, `GlassStyles` |
| `glass-card.tsx` | ~6 KB | `GlassCard`, the only surface we mount |

Not vendored on purpose: `glass-button`, `glass-tabs`, `glass-lens`,
`glass-counter`, and everything requiring a second WebGL context
(`range-slider`, `switch`, `checkbox`). Add them only when a phase calls for them.

## How it degrades

1. `GlassLayer` calls `getGlassEngine()`; `null` means no WebGL2, so the host keeps
   its plain CSS look (`data-glass-ready` is never set).
2. A lost context marks the engine dead and every surface falls back to CSS.
3. We gate mounting ourselves in `src/lib/glass-preference.ts` so reduced-motion
   users and very low-end devices never pay for a context at all.

The upstream contract worth remembering: the host needs `data-glass-host`, and
`<GlassLayer>` must be its **first** child. `GlassCard` already handles both.
