'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { GlassCard } from '@/components/liquid-glass/glass-card';
import { useGlassAllowed } from '@/lib/glass-preference';

/**
 * Renders a CSS-glass frame immediately, then swaps in a real WebGL2 `GlassCard`
 * once the page is idle. Same classes either way, so the swap is invisible and the
 * LCP/layout never depends on the engine starting up.
 *
 * Only ever wrap a *static* surface: something in normal flow, or a panel whose
 * backdrop does not move (a modal that has locked body scroll). Fixed and sticky
 * chrome must stay on `.glass-*` CSS — it would need per-frame snapshots.
 */

type IdleWindow = Window & {
    requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
    cancelIdleCallback?: (handle: number) => void;
};

interface GlassFrameProps {
    children: ReactNode;
    /**
     * The frame's full look: background, radius, border, shadow, padding, layout.
     * Must include `relative` — the glass canvas is positioned against it.
     */
    className?: string;
    onClick?: () => void;
}

/** Give up waiting for an idle slot on a busy page. */
const IDLE_TIMEOUT_MS = 1200;
/** Browsers without `requestIdleCallback` (Safari < 17). */
const FALLBACK_DELAY_MS = 300;

export default function GlassFrame({ children, className = '', onClick }: GlassFrameProps) {
    const allowed = useGlassAllowed();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        if (!allowed) {
            setMounted(false);
            return;
        }

        const idle = window as IdleWindow;

        if (typeof idle.requestIdleCallback === 'function') {
            const handle = idle.requestIdleCallback(() => setMounted(true), { timeout: IDLE_TIMEOUT_MS });
            return () => idle.cancelIdleCallback?.(handle);
        }

        const timer = window.setTimeout(() => setMounted(true), FALLBACK_DELAY_MS);
        return () => window.clearTimeout(timer);
    }, [allowed]);

    if (!mounted) {
        return (
            <div className={className} onClick={onClick}>
                {children}
            </div>
        );
    }

    return (
        <GlassCard material="tinted" className={className} onClick={onClick}>
            {children}
        </GlassCard>
    );
}
