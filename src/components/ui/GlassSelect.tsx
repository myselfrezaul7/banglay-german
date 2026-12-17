'use client';

import { useEffect, useState, type ComponentType } from 'react';
import { ChevronDown } from 'lucide-react';
import { useDeferredGlassMount } from '@/lib/glass-preference';
import type { GlassSelectProps as KitGlassSelectProps } from '@/components/liquid-glass/glass-select';

/**
 * A form select that mirrors the kit's 48px frosted pill:
 *  - first paint (and permanently on gated devices) is a styled native
 *    `<select>` — 48px tall, 16px text so iOS Safari never zooms on focus —
 *    with an accessible label and chevron;
 *  - once the page is idle and glass is allowed, it lazy-loads the vendored
 *    `GlassSelect` (its list swells out of the trigger on a liquid-glass
 *    neck) inside a wrapper that owns responsive width.
 */

export interface GlassSelectOption {
    value: string;
    label: string;
    disabled?: boolean;
}

export interface GlassSelectProps {
    label: string;
    options: GlassSelectOption[];
    value?: string | null;
    defaultValue?: string | null;
    onValueChange?: (value: string | null) => void;
    placeholder?: string;
    disabled?: boolean;
    name?: string;
    /** Visually hide the label (it stays accessible). */
    hideLabel?: boolean;
    /** Outer sizing classes. Default: full width on mobile, 16rem on `sm+`. */
    className?: string;
}

const SELECT_LOOK =
    'h-12 w-full cursor-pointer appearance-none rounded-full border border-black/10 bg-white/60 pr-10 pl-5 text-base font-medium text-neutral-900 shadow-sm outline-none backdrop-blur-md transition-colors select-none touch-manipulation hover:bg-white/80 focus-visible:ring-2 focus-visible:ring-[#c47e2e] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/15';

function FallbackSelect({
    label,
    options,
    value,
    defaultValue,
    onValueChange,
    placeholder,
    disabled,
    name,
    hideLabel,
    className = 'w-full sm:w-64',
}: GlassSelectProps) {
    const controlled = value === undefined ? { defaultValue: defaultValue ?? '' } : { value: value ?? '' };
    return (
        <label className={`flex flex-col gap-2 ${className}`}>
            <span className={hideLabel ? 'sr-only' : 'text-sm font-medium text-neutral-900 dark:text-white'}>{label}</span>
            <span className="relative block">
                <select
                    {...controlled}
                    name={name}
                    disabled={disabled}
                    onChange={(e) => {
                        const next = e.target.value;
                        onValueChange?.(next === '' ? null : next);
                    }}
                    className={SELECT_LOOK}
                >
                    {placeholder !== undefined && (
                        <option value="" disabled>
                            {placeholder}
                        </option>
                    )}
                    {options.map((o) => (
                        <option key={o.value} value={o.value} disabled={o.disabled}>
                            {o.label}
                        </option>
                    ))}
                </select>
                <ChevronDown
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 opacity-60"
                />
            </span>
        </label>
    );
}

export default function GlassSelect(props: GlassSelectProps) {
    const { label, options, value, defaultValue, onValueChange, placeholder, disabled, name, hideLabel, className = 'w-full sm:w-64' } = props;
    const mounted = useDeferredGlassMount();
    const [KitSelect, setKitSelect] = useState<ComponentType<KitGlassSelectProps> | null>(null);

    useEffect(() => {
        if (!mounted) {
            setKitSelect(null);
            return;
        }
        let live = true;
        import('@/components/liquid-glass/glass-select').then(
            (mod) => {
                if (live) setKitSelect(() => mod.GlassSelect);
            },
            () => {},
        );
        return () => {
            live = false;
        };
    }, [mounted]);

    if (!KitSelect) {
        return <FallbackSelect {...props} />;
    }

    const kitProps: KitGlassSelectProps = {
        label: hideLabel ? <span className="sr-only">{label}</span> : label,
        options,
        placeholder,
        disabled,
        name,
        onValueChange,
        ...(value !== undefined ? { value } : {}),
        ...(defaultValue !== undefined ? { defaultValue } : {}),
        // Trigger focus ring. The portaled option list sits outside this root,
        // so its 40px → 44px touch bump lives in globals.css (`[data-glass-popup] [role="option"]`).
        className: 'w-full! [&_button]:focus-visible:ring-[#c47e2e]!',
    };

    return (
        <div className={className}>
            <KitSelect {...kitProps} />
        </div>
    );
}
