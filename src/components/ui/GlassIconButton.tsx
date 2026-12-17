'use client';

import type { MouseEvent, ReactNode } from 'react';
import { GlassButton } from '@/components/liquid-glass/glass-button';
import { useDeferredGlassMount } from '@/lib/glass-preference';

/**
 * An icon-only action that upgrades to a real WebGL2 `GlassButton` once the
 * page is idle. First paint (and gated devices) render a CSS frosted circle
 * mirroring the kit's own fallback look; both states keep a 44×44px minimum
 * (`lg` = 48×48) and `touch-manipulation`.
 *
 * `material="tinted"` paints the caller's solid `bg-*`/`text-*` classes;
 * `material="clear"` supplies the frosted look itself. `ariaLabel` is
 * required because the button has no text.
 */

interface GlassIconButtonProps {
    ariaLabel: string;
    children: ReactNode;
    onClick?: (event: MouseEvent<HTMLElement>) => void;
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    title?: string;
    /** `md` = 44×44 minimum (default), `lg` = 48×48. */
    size?: 'md' | 'lg';
    material?: 'clear' | 'tinted';
    /** Extra layout/colour classes (tinted: full look; clear: layout extras). */
    className?: string;
}

const CSS_PRESS =
    'outline-none transition-transform duration-150 active:scale-90 focus-visible:ring-2 focus-visible:ring-[#c47e2e] focus-visible:ring-offset-2 disabled:opacity-40 disabled:active:scale-100 touch-manipulation';

const CLEAR_LOOK =
    'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/60 text-neutral-900 shadow-sm outline-none backdrop-blur-md focus-visible:ring-2 focus-visible:ring-[#c47e2e] focus-visible:ring-offset-2 disabled:cursor-not-allowed dark:border-white/15 dark:bg-white/10 dark:text-white';

const SIZES = {
    md: 'h-11 w-11 min-h-11 min-w-11',
    lg: 'h-12 w-12 min-h-12 min-w-12',
} as const;

export default function GlassIconButton({
    ariaLabel,
    children,
    onClick,
    type = 'button',
    disabled = false,
    title,
    size = 'md',
    material = 'clear',
    className = '',
}: GlassIconButtonProps) {
    const mounted = useDeferredGlassMount();

    if (!mounted) {
        const look = material === 'clear' ? CLEAR_LOOK : '';
        return (
            <button
                type={type}
                onClick={onClick}
                disabled={disabled}
                aria-label={ariaLabel}
                title={title}
                className={`${look} ${SIZES[size]} ${material === 'tinted' ? CSS_PRESS : `${CSS_PRESS} [&_svg]:shrink-0`} ${className}`}
            >
                {children}
            </button>
        );
    }

    const bump = size === 'md' ? 'h-11! w-11! min-h-11 min-w-11' : 'h-12! w-12! min-h-12 min-w-12';
    return (
        <GlassButton
            type={type}
            material={material}
            size={size === 'lg' ? 'lg' : 'md'}
            pull={false}
            icon={children}
            iconPosition="start"
            onClick={onClick}
            disabled={disabled}
            aria-label={ariaLabel}
            title={title}
            className={`px-0! ${bump} touch-manipulation focus-visible:ring-[#c47e2e]! ${className}`}
        >
            {null}
        </GlassButton>
    );
}
