'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { GlassButton } from '@/components/liquid-glass/glass-button';
import { useDeferredGlassMount } from '@/lib/glass-preference';

/**
 * A primary call-to-action link that upgrades to a real WebGL2 `GlassButton`
 * once the page is idle. Until then — and permanently on devices where
 * {@link useDeferredGlassMount} never fires — it renders as a plain CSS link,
 * so the hero never waits on the engine and keeps its press feedback
 * (`hover:scale-105` / `active:scale-95`) in CSS-only mode. Once glass is
 * mounted the engine owns the press swell, so those classes drop off.
 *
 * Tinted glass at `size="lg"` (48px): it paints the host's own solid
 * background, which is what makes a dark primary button survive the swap
 * unchanged. One glass action per screen — never pair two of these.
 */

interface GlassButtonLinkProps {
    href: string;
    /** The link's full look in both states: layout, padding, radius, colours. */
    className?: string;
    /** Decorative icon rendered after the label (e.g. an arrow). */
    icon?: ReactNode;
    children: ReactNode;
}

/** CSS-only press feedback, removed once the glass engine drives the swell. */
const CSS_PRESS_FEEDBACK = 'transition-transform duration-150 hover:scale-105 active:scale-95';

export default function GlassButtonLink({ href, className = '', icon, children }: GlassButtonLinkProps) {
    const mounted = useDeferredGlassMount();

    if (!mounted) {
        return (
            <Link href={href} className={`${className} ${CSS_PRESS_FEEDBACK}`}>
                {children}
                {icon}
            </Link>
        );
    }

    return (
        <GlassButton asChild material="tinted" size="lg" pull={false} icon={icon} className={className}>
            <Link href={href} className={className}>
                {children}
            </Link>
        </GlassButton>
    );
}
