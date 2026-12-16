'use client';

import { useRef } from 'react';
import { X } from 'lucide-react';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { useDeferredGlassMount } from '@/lib/glass-preference';

/**
 * A form text field that upgrades to upstream `GlassInput` (frosted pill,
 * droplet clear button, shake on invalid) once the page is idle. First
 * paint is a plain CSS input mirroring the glass fallback look — 48px
 * tall, 16px text (iOS zoom-safe) — with a manual clear button when
 * `clearable`, so glass-less devices lose nothing.
 *
 * `GlassInput` shakes itself on the native `invalid` event, so form
 * validation feedback works in the glass state with no extra wiring.
 */

interface GlassTextFieldProps {
    type?: 'text' | 'email' | 'password';
    value: string;
    onValueChange: (value: string) => void;
    placeholder: string;
    ariaLabel: string;
    autoComplete?: string;
    required?: boolean;
    /** Show the clear control (droplet in glass state). Default true. */
    clearable?: boolean;
    disabled?: boolean;
}

const FALLBACK_INPUT =
    'w-full min-h-[48px] rounded-full border border-black/10 bg-white/70 px-5 text-base text-neutral-900 shadow-sm backdrop-blur-md outline-none transition-colors placeholder:text-sm placeholder:text-slate-400 hover:bg-white/80 focus:bg-white/90 focus:border-honey-500 focus:ring-2 focus:ring-honey-500/20 dark:border-white/15 dark:bg-neutral-900/70 dark:text-white dark:placeholder:text-slate-500 dark:hover:bg-neutral-900/80 dark:focus:bg-neutral-900/90';

export default function GlassTextField({
    type = 'text',
    value,
    onValueChange,
    placeholder,
    ariaLabel,
    autoComplete,
    required = false,
    clearable = true,
    disabled = false,
}: GlassTextFieldProps) {
    const mounted = useDeferredGlassMount();
    const inputRef = useRef<HTMLInputElement>(null);

    if (!mounted) {
        return (
            <div className="relative">
                <input
                    ref={inputRef}
                    type={type}
                    value={value}
                    onChange={(e) => onValueChange(e.target.value)}
                    placeholder={placeholder}
                    aria-label={ariaLabel}
                    autoComplete={autoComplete}
                    required={required}
                    disabled={disabled}
                    className={`${FALLBACK_INPUT} ${clearable && value ? 'pr-14' : ''} disabled:opacity-50`}
                />
                {clearable && value && (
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
        <GlassInput
            size="lg"
            type={type}
            value={value}
            onValueChange={(next) => onValueChange(next)}
            placeholder={placeholder}
            aria-label={ariaLabel}
            autoComplete={autoComplete}
            required={required}
            disabled={disabled}
            clearable={clearable}
            clearLabel={`Clear ${ariaLabel.toLowerCase()}`}
            className="w-full"
        />
    );
}
