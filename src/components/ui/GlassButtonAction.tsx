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
 * Tinted glass at `size="lg"` (48px): it paints the host's own solid
 * background, so callers must use a solid `bg-*` colour (a gradient host
 * is unpaintable upstream and would silently stay CSS). One glass action
 * per screen.
 */

interface GlassButtonActionProps {
    onClick?: () => void;
    /** Native button type. `submit` inside a form works in both states. */
    type?: 'button' | 'submit';
    /** The button's full look in both states: layout, padding, radius, colours. */
    className?: string;
    /** Decorative icon rendered before or after the label. */
    icon?: ReactNode;
    iconPosition?: 'start' | 'end';
    disabled?: boolean;
    ariaLabel?: string;
    children: ReactNode;
}

/** CSS-only press feedback, removed once the glass engine drives the swell. */
const CSS_PRESS_FEEDBACK = 'transition-transform duration-150 active:scale-[0.98] disabled:opacity-50';

export default function GlassButtonAction({
    onClick,
    type = 'button',
    className = '',
    icon,
    iconPosition = 'end',
    disabled = false,
    ariaLabel,
    children,
}: GlassButtonActionProps) {
    const mounted = useDeferredGlassMount();

    if (!mounted) {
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
            material="tinted"
            size="lg"
            pull={false}
            icon={icon}
            iconPosition={iconPosition}
            onClick={onClick}
            disabled={disabled}
            aria-label={ariaLabel}
            className={className}
        >
            {children}
        </GlassButton>
    );
}
