'use client';

import type { ReactNode } from 'react';
import { GlassButton } from '@/components/liquid-glass/glass-button';
import { useDeferredGlassMount } from '@/lib/glass-preference';

/**
 * A primary in-page action button that upgrades to a real WebGL2
 * `GlassButton` once the page is idle. Until then — and permanently where
 * {@link useDeferredGlassMount} never fires — it renders as a plain CSS
 * button with its own press feedback. Once glass mounts the engine owns
 * the press swell, so the CSS feedback classes drop off.
 *
 * Tinted glass paints the host's own solid background, so `material="tinted"`
 * callers must supply their own solid `bg-*` colour (a gradient host is
 * unpaintable upstream and would silently stay CSS). `material="clear"`
 * supplies the kit's frosted pill look itself; callers add layout classes
 * such as `w-full` only. `size="md"` is held to the 44px touch floor by a
 * `min-h-11` bump over the kit's 40px default; `size="lg"` is the kit's 48px.
 */

type GlassButtonMaterial = 'tinted' | 'clear';
type GlassButtonSizeToken = 'md' | 'lg';

interface GlassButtonActionProps {
    onClick?: () => void;
    /** Native button type. `submit` inside a form works in both states. */
    type?: 'button' | 'submit' | 'reset';
    /** Tinted: the button's full look in both states. Clear: extra layout classes only. */
    className?: string;
    /** Decorative icon rendered before or after the label. */
    icon?: ReactNode;
    iconPosition?: 'start' | 'end';
    disabled?: boolean;
    ariaLabel?: string;
    /** `tinted` (default) paints the caller's own solid background. `clear` frosts the backdrop. */
    material?: GlassButtonMaterial;
    /** `lg` = 48px (default), `md` = 44px minimum (kit 40px bumped to the touch floor). */
    size?: GlassButtonSizeToken;
    children: ReactNode;
}

/** CSS-only press feedback, removed once the glass engine drives the swell. */
const CSS_PRESS_FEEDBACK =
    'outline-none transition-transform duration-150 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#c47e2e] focus-visible:ring-offset-2 disabled:opacity-50 touch-manipulation';

/** Mirrors the kit's own clear fallback look so the CSS state and glass state match. */
const CLEAR_LOOK =
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 font-semibold whitespace-nowrap text-neutral-900 shadow-sm outline-none backdrop-blur-md transition-transform duration-150 active:scale-[0.97] touch-manipulation focus-visible:ring-2 focus-visible:ring-[#c47e2e] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white [&_svg]:shrink-0';

const CLEAR_SIZES: Record<GlassButtonSizeToken, string> = {
    md: 'min-h-[44px] gap-2 px-5 text-sm [&_svg]:size-4',
    lg: 'min-h-[48px] gap-2 px-6 text-[15px] [&_svg]:size-[18px]',
};

export default function GlassButtonAction({
    onClick,
    type = 'button',
    className = '',
    icon,
    iconPosition = 'end',
    disabled = false,
    ariaLabel,
    material = 'tinted',
    size = 'lg',
    children,
}: GlassButtonActionProps) {
    const mounted = useDeferredGlassMount();

    if (!mounted) {
        if (material === 'clear') {
            return (
                <button
                    type={type}
                    onClick={onClick}
                    disabled={disabled}
                    aria-label={ariaLabel}
                    className={`${CLEAR_LOOK} ${CLEAR_SIZES[size]} ${className}`}
                >
                    {iconPosition === 'start' && icon}
                    {children}
                    {iconPosition === 'end' && icon}
                </button>
            );
        }
        return (
            <button
                type={type}
                onClick={onClick}
                disabled={disabled}
                aria-label={ariaLabel}
                className={`${className} ${CSS_PRESS_FEEDBACK}`}
            >
                {iconPosition === 'start' && icon}
                {children}
                {iconPosition === 'end' && icon}
            </button>
        );
    }

    return (
        <GlassButton
            type={type}
            material={material}
            size={size}
            pull={false}
            icon={icon}
            iconPosition={iconPosition}
            onClick={onClick}
            disabled={disabled}
            aria-label={ariaLabel}
            className={`touch-manipulation focus-visible:ring-[#c47e2e]! ${size === 'md' ? 'min-h-11' : ''} ${className}`}
        >
            {children}
        </GlassButton>
    );
}
