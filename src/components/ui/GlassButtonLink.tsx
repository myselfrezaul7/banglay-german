'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { GlassButton } from '@/components/liquid-glass/glass-button';
import { useDeferredGlassMount } from '@/lib/glass-preference';

/**
 * A primary call-to-action link that upgrades to a real WebGL2 `GlassButton`
 * once the page is idle. Until then — and permanently on devices where
 * {@link useDeferredGlassMount} never fires — it renders as a plain CSS link,
 * so the hero never waits on the engine and keeps its press feedback in
 * CSS-only mode. Once glass is mounted the engine owns the press swell, so
 * those classes drop off.
 *
 * Tinted glass paints the host's own solid `bg-*` colour, which is what makes
 * a dark primary button survive the swap unchanged. `material="clear"` supplies
 * the kit's frosted pill look itself; callers add layout classes only.
 * `size="md"` keeps the 44px touch floor; `size="lg"` is the kit's 48px.
 */

type GlassButtonMaterial = 'tinted' | 'clear';
type GlassButtonSizeToken = 'md' | 'lg';

interface GlassButtonLinkProps {
    href: string;
    /** Tinted: the link's full look in both states. Clear: extra layout classes only. */
    className?: string;
    /** Decorative icon rendered before or after the label. */
    icon?: ReactNode;
    iconPosition?: 'start' | 'end';
    material?: GlassButtonMaterial;
    /** `lg` = 48px (default), `md` = 44px minimum (kit 40px bumped to the touch floor). */
    size?: GlassButtonSizeToken;
    ariaLabel?: string;
    children: ReactNode;
}

/** CSS-only press feedback, removed once the glass engine drives the swell. */
const CSS_PRESS_FEEDBACK =
    'outline-none transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-[#c47e2e] focus-visible:ring-offset-2 touch-manipulation';

const CLEAR_LOOK =
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 font-semibold whitespace-nowrap text-neutral-900 shadow-sm outline-none backdrop-blur-md transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] touch-manipulation focus-visible:ring-2 focus-visible:ring-[#c47e2e] focus-visible:ring-offset-2 dark:border-white/15 dark:bg-white/10 dark:text-white [&_svg]:shrink-0';

const CLEAR_SIZES: Record<GlassButtonSizeToken, string> = {
    md: 'min-h-[44px] gap-2 px-5 text-sm [&_svg]:size-4',
    lg: 'min-h-[48px] gap-2 px-6 text-[15px] [&_svg]:size-[18px]',
};

export default function GlassButtonLink({
    href,
    className = '',
    icon,
    iconPosition = 'end',
    material = 'tinted',
    size = 'lg',
    ariaLabel,
    children,
}: GlassButtonLinkProps) {
    const mounted = useDeferredGlassMount();

    if (!mounted) {
        if (material === 'clear') {
            return (
                <Link href={href} aria-label={ariaLabel} className={`${CLEAR_LOOK} ${CLEAR_SIZES[size]} ${className}`}>
                    {iconPosition === 'start' && icon}
                    {children}
                    {iconPosition === 'end' && icon}
                </Link>
            );
        }
        return (
            <Link href={href} aria-label={ariaLabel} className={`${className} ${CSS_PRESS_FEEDBACK}`}>
                {iconPosition === 'start' && icon}
                {children}
                {iconPosition === 'end' && icon}
            </Link>
        );
    }

    return (
        <GlassButton
            asChild
            material={material}
            size={size}
            pull={false}
            icon={icon}
            iconPosition={iconPosition}
            className={`touch-manipulation focus-visible:ring-[#c47e2e]! ${size === 'md' ? 'min-h-11' : ''} ${className}`}
        >
            {/* The kit injects `icon` via GlassSwap inside the cloned child. */}
            <Link href={href} aria-label={ariaLabel}>
                {children}
            </Link>
        </GlassButton>
    );
}
