'use client';

import { GlassTabs, type GlassTabOption } from '@/components/liquid-glass/glass-tabs';
import { useDeferredGlassMount } from '@/lib/glass-preference';

/**
 * A segmented (radiogroup) level selector that upgrades to upstream
 * `GlassTabs` — a sliding liquid-glass lens — once the page is idle.
 *
 * First paint is a CSS-only radiogroup mirroring the glass markup (track,
 * pill highlight, selected text), so there is no visual jump when the lens
 * takes over, and reduced-motion / low-end devices keep the CSS control
 * permanently. Keyboard behaviour comes from UI SDK's segmented control
 * once mounted (one tab stop, arrow keys move the selection).
 *
 * Items are bumped from the upstream `lg` 40px to 44px to meet the app's
 * touch-target floor. Labels must stay short enough to fit the row without
 * horizontal scrolling: the lens pins `touch-action: pan-y` on the root,
 * so a sideways scroll gesture starting on the control would be blocked.
 */

export type GlassSegmentedOption<T extends string> = GlassTabOption<T>;

interface GlassSegmentedControlProps<T extends string> {
    options: readonly GlassSegmentedOption<T>[];
    value: T;
    onValueChange: (value: T) => void;
    /** Accessible name of the radiogroup (e.g. "Select level"). */
    ariaLabel: string;
    /** Extra classes for the root track (layout, `[&>button]:px-3`, …). */
    className?: string;
    /** Selected-pill colour; also the lens colour once glass mounts. */
    highlightClassName?: string;
}

/** Raise the upstream 40px `lg` items to the 44px touch-target floor (both axes). */
const ITEM_BUMP = '[&>button]:h-11 [&>button]:min-w-11 [&>button]:touch-manipulation [&>button]:focus-visible:ring-[#c47e2e]!';

const TRACK =
    'relative isolate inline-flex items-center gap-1 rounded-full bg-black/[0.05] p-1 dark:bg-white/[0.08]';

const ITEM =
    'relative inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-200 outline-none select-none touch-manipulation focus-visible:ring-2 focus-visible:ring-[#c47e2e] [&_svg]:size-4 [&_svg]:shrink-0';

export default function GlassSegmentedControl<T extends string>({
    options,
    value,
    onValueChange,
    ariaLabel,
    className = '',
    highlightClassName = 'bg-white dark:bg-neutral-700',
}: GlassSegmentedControlProps<T>) {
    const mounted = useDeferredGlassMount();

    if (!mounted) {
        return (
            <div role="radiogroup" aria-label={ariaLabel} className={`${TRACK} ${className}`}>
                {options.map((option) => {
                    const selected = option.value === value;
                    return (
                        <button
                            key={option.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            aria-label={option['aria-label']}
                            onClick={() => onValueChange(option.value)}
                            className={`${ITEM} ${
                                selected
                                    ? 'text-neutral-900 dark:text-white'
                                    : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                            }`}
                        >
                            {selected && (
                                <span
                                    aria-hidden
                                    data-glass-highlight=""
                                    className={`absolute inset-0 rounded-full ${highlightClassName}`}
                                />
                            )}
                            {option.icon && <span className="relative z-20 flex">{option.icon}</span>}
                            {option.label !== undefined && option.label !== null && option.label !== '' && (
                                <span className="relative z-20">{option.label}</span>
                            )}
                        </button>
                    );
                })}
            </div>
        );
    }

    return (
        <GlassTabs
            aria-label={ariaLabel}
            options={options}
            value={value}
            onValueChange={onValueChange}
            size="lg"
            highlightClassName={highlightClassName}
            className={`${ITEM_BUMP} ${className}`}
        />
    );
}
