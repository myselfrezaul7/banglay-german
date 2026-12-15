'use client';

import { useEffect, useState } from 'react';

/**
 * Decides whether this device should mount a WebGL2 Liquid Glass surface at all.
 *
 * Kept deliberately narrow: a static, non-`live` GlassCard costs one snapshot
 * repaint per ~120 ms while visible, which almost any phone can afford. The
 * gates here exist to protect the three cases that genuinely hurt:
 *   - `prefers-reduced-motion: reduce` (we owe these users CSS glass only),
 *   - very low-end hardware (`deviceMemory <= 2`, `hardwareConcurrency <= 2`),
 *   - clients that opted into `Save-Data`,
 * plus a hard capability probe for WebGL2.
 *
 * `false` on the server and on first paint, so hydration always matches and the
 * CSS fallback is what renders before the glass is allowed to mount.
 */

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

type NetworkInformation = { saveData?: boolean };

type NavigatorWithHints = Navigator & {
    deviceMemory?: number;
    connection?: NetworkInformation;
};

function isLowEndDevice(): boolean {
    if (typeof navigator === 'undefined') return true;
    const nav = navigator as NavigatorWithHints;

    if (nav.connection?.saveData) return true;
    if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return true;
    if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2) return true;

    return false;
}

let webgl2Support: boolean | undefined;

/** One throwaway context, released immediately so it never counts against the tab's limit. */
function hasWebGL2(): boolean {
    if (webgl2Support !== undefined) return webgl2Support;

    try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl2');
        webgl2Support = gl !== null;
        if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
        webgl2Support = false;
    }

    return webgl2Support;
}

export function useGlassAllowed(): boolean {
    const [allowed, setAllowed] = useState(false);

    useEffect(() => {
        const media = window.matchMedia(REDUCED_MOTION);

        const decide = () => {
            setAllowed(!media.matches && !isLowEndDevice() && hasWebGL2());
        };

        decide();
        media.addEventListener('change', decide);

        return () => media.removeEventListener('change', decide);
    }, []);

    return allowed;
}
