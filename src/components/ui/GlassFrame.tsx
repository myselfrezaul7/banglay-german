'use client';

import type { ReactNode } from 'react';
import { GlassCard } from '@/components/liquid-glass/glass-card';
import { useDeferredGlassMount } from '@/lib/glass-preference';

/**
 * Renders a CSS-glass frame immediately, then swaps in a real WebGL2 `GlassCard`
 * once the page is idle. Same classes either way, so the swap is invisible and the
 * LCP/layout never depends on the engine starting up.
 *
 * Only ever wrap a *static* surface: something in normal flow, or a panel whose
 * backdrop does not move (a modal that has locked body scroll). Fixed and sticky
 * chrome must stay on `.glass-*` CSS — it would need per-frame snapshots.
 */

interface GlassFrameProps {
    children: ReactNode;
    /**
     * The frame's full look: background, radius, border, shadow, padding, layout.
     * Must include `relative` — the glass canvas is positioned against it.
     */
    className?: string;
    onClick?: () => void;
}

export default function GlassFrame({ children, className = '', onClick }: GlassFrameProps) {
    const mounted = useDeferredGlassMount();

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
