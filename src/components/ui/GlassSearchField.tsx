'use client';

import { useRef } from 'react';
import { Search, X } from 'lucide-react';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { useDeferredGlassMount } from '@/lib/glass-preference';

/**
 * The vocabulary search field. First paint is a plain CSS input mirroring
 * `GlassInput`'s own fallback look (frosted pill, 48px, 16px text so iOS
 * Safari never zooms on focus) with a manual clear button; once the page
 * is idle it swaps to the real `GlassInput` at `size="lg"`, whose clear
 * button pinches off the field's end as a glass droplet.
 *
 * Lives inside the sticky vocabulary bar, which itself stays CSS glass —
 * the field's clear backdrop repaints at upstream's throttled rate while
 * the word list scrolls behind the bar, exactly like the Header pill.
 */

interface GlassSearchFieldProps {
    value: string;
    onValueChange: (value: string) => void;
    placeholder: string;
    /** Accessible name of the input and the clear button's name. */
    ariaLabel: string;
}

const FALLBACK_INPUT =
    'w-full min-h-[48px] rounded-full border border-black/10 bg-white/70 pl-11 pr-4 text-base text-neutral-900 shadow-sm backdrop-blur-md outline-none transition-colors placeholder:text-sm placeholder:text-slate-400 hover:bg-white/80 focus:bg-white/90 focus:border-honey-500 focus:ring-4 focus:ring-honey-500/10 dark:border-white/15 dark:bg-neutral-900/70 dark:text-white dark:placeholder:text-slate-500 dark:hover:bg-neutral-900/80 dark:focus:bg-neutral-900/90';

export default function GlassSearchField({ value, onValueChange, placeholder, ariaLabel }: GlassSearchFieldProps) {
    const mounted = useDeferredGlassMount();
    const inputRef = useRef<HTMLInputElement>(null);

    if (!mounted) {
        return (
            <div className="relative flex-1 min-w-[200px] group">
                <div className="absolute inset-y-0 left-3.5 sm:left-4 flex items-center pointer-events-none text-slate-400 transition-colors group-focus-within:text-honey-500">
                    <Search className="w-[18px] h-[18px]" aria-hidden />
                </div>
                <input
                    ref={inputRef}
                    type="text"
                    value={value}
                    onChange={(e) => onValueChange(e.target.value)}
                    placeholder={placeholder}
                    aria-label={ariaLabel}
                    className={`${FALLBACK_INPUT} ${value ? 'pr-12' : ''}`}
                />
                {value && (
                    <button
                        type="button"
                        aria-label={`Clear ${ariaLabel.toLowerCase()}`}
                        onClick={() => {
                            onValueChange('');
                            inputRef.current?.focus();
                        }}
                        className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 grid place-items-center rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 active:scale-95 transition-all touch-manipulation"
                    >
                        <X className="w-[18px] h-[18px]" aria-hidden />
                    </button>
                )}
            </div>
        );
    }

    return (
        <div className="flex-1 min-w-[200px]">
            <GlassInput
                size="lg"
                value={value}
                onValueChange={(next) => onValueChange(next)}
                placeholder={placeholder}
                aria-label={ariaLabel}
                clearLabel={`Clear ${ariaLabel.toLowerCase()}`}
                start={<Search className="text-slate-500 dark:text-slate-400" aria-hidden />}
                className="w-full"
            />
        </div>
    );
}
