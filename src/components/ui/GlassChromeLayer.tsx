'use client';

import { GlassLayer, type GlassOptics } from '@/components/liquid-glass/glass-layer';
import { useDeferredGlassMount } from '@/lib/glass-preference';

/**
 * The Phase 4 exception to "no WebGL glass on fixed chrome": a clear-glass
 * layer for the two sanctioned fixed surfaces — the Header pill and the
 * BottomNav pill. It must be the **first child** of a host carrying
 * `data-glass-host` (both pills already have the radius/border/shadow look
 * in CSS, which is the fallback before mount and on glass-less devices).
 *
 * Deliberately `live={false}`: the backdrop behind fixed chrome repaints at
 * upstream's throttled rate (≤ every 120ms while scrolling) instead of a
 * per-frame DOM snapshot, so scrolling never pays for the glass. Optics
 * mirror `GlassCard`'s, except the drop shadow is left enabled — the engine
 * draws it in-canvas (`GlassCard` disables it because it draws its own CSS
 * shadow span; chrome has no such span).
 */

const CHROME_OPTICS: GlassOptics = {
    bendMode: 'radial',
    borderColor: '#000000',
    borderAlpha: 0,
    borderWidth: 0.95,
    outlineColor: '#000000',
    outlineAlpha: 0,
    outlineWidth: 0.1,
    frostMix: 1,
    frostEdge: 1,
    saturation: 1.5,
    refraction: 1,
    bendDepth: 0.7,
    bendCurve: 12,
    dispersion: 0,
    magnify: 0,
    light: 0,
    cursorLight: false,
    dark: {
        tintColor: '#2a211b',
        tint: 0.62,
        borderColor: '#ffffff',
        borderAlpha: 0.45,
        outlineColor: '#000000',
        outlineAlpha: 0.17,
    },
};

export default function GlassChromeLayer() {
    const mounted = useDeferredGlassMount();

    if (!mounted) return null;

    return (
        <GlassLayer
            material="clear"
            tint={0.85}
            blur={3}
            live={false}
            swell={false}
            pull={false}
            optics={CHROME_OPTICS}
        />
    );
}
