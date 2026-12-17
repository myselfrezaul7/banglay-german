'use client';

import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type ComponentType,
    type KeyboardEvent,
    type PointerEvent,
} from 'react';
import { Moon, Sun } from 'lucide-react';
import { useDeferredGlassMount } from '@/lib/glass-preference';
import { useTheme, type Theme } from '@/contexts/ThemeContext';
import type { GlassTabsProps } from '@/components/liquid-glass/glass-tabs';

/**
 * The warm liquid-glass theme switch (Phase 14).
 *
 * Two 44×44 icon options in a 98×48 pill:
 *  - light: dark-ink sun under a clear frosted lens on the left, outline moon dim on the right;
 *  - dark: dim outline sun on the left, white crescent moon under a smoked clear lens on the right.
 *
 * First paint (and gated devices) is a CSS-only radiogroup whose knob and icon
 * colours are driven purely by the `.dark` class, so the saved theme is correct
 * before React hydrates. Once the page is idle and glass is allowed, the kit's
 * `GlassTabs` takes over: its sliding `GlassLens` swells into real liquid glass
 * while travelling between the two options (lazy chunk; reduced-motion / low-end
 * / no-WebGL2 devices keep the CSS toggle permanently).
 */

const KIT_TRACK =
    'h-12! w-[98px]! shrink-0 gap-1! rounded-full! border border-white/70 bg-[#efe2cf]/70! p-0.5! shadow-[inset_0_1px_0_rgba(255,255,255,0.85),inset_0_-2px_6px_rgba(120,90,60,0.14),0_6px_18px_rgba(90,65,40,0.16)]! backdrop-blur-xl dark:border-white/15 dark:bg-black/40! dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),inset_0_-2px_8px_rgba(0,0,0,0.5),0_10px_24px_rgba(0,0,0,0.4)]! [&>button]:h-11! [&>button]:w-11! [&>button]:min-h-11 [&>button]:min-w-11 [&>button]:px-0! [&>button]:touch-manipulation [&_svg]:size-[18px]';

const KIT_HIGHLIGHT =
    'border border-white/70 bg-[#fdf8f0]/65 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-3px_6px_rgba(140,110,80,0.16),0_4px_10px_rgba(80,55,35,0.18)] dark:border-white/25 dark:bg-white/15 dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),inset_0_-4px_10px_rgba(0,0,0,0.4),0_6px_14px_rgba(0,0,0,0.45)]';

function SunIcon() {
    return <Sun aria-hidden className="size-[18px]" strokeWidth={2} />;
}

function MoonIcon() {
    return (
        <span className="relative grid place-items-center">
            <Moon aria-hidden className="size-[18px] dark:hidden" strokeWidth={2} />
            <Moon aria-hidden className="hidden size-[18px] fill-current dark:block" strokeWidth={2} />
        </span>
    );
}

const FALLBACK_OPTIONS: Array<{ value: Theme; label: string }> = [
    { value: 'light', label: 'Light theme' },
    { value: 'dark', label: 'Dark theme' },
];

export default function MagicThemeToggle() {
    const { theme, setTheme } = useTheme();
    const mounted = useDeferredGlassMount();
    const [KitTabs, setKitTabs] = useState<ComponentType<GlassTabsProps<Theme>> | null>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    const lightRef = useRef<HTMLButtonElement>(null);
    const darkRef = useRef<HTMLButtonElement>(null);
    const pointerRef = useRef<{ x: number; y: number } | null>(null);

    useEffect(() => {
        if (!mounted) {
            setKitTabs(null);
            return;
        }
        let live = true;
        import('@/components/liquid-glass/glass-tabs').then(
            (mod) => {
                if (live) setKitTabs(() => mod.GlassTabs as ComponentType<GlassTabsProps<Theme>>);
            },
            () => {},
        );
        return () => {
            live = false;
        };
    }, [mounted]);

    const centerOf = useCallback((el: HTMLElement | null) => {
        if (!el) return undefined;
        const rect = el.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }, []);

    const pick = useCallback(
        (next: Theme, origin?: { x: number; y: number }) => {
            if (next === theme) return;
            setTheme(next, origin ?? centerOf(rootRef.current));
        },
        [centerOf, setTheme, theme],
    );

    const onPointerDown = useCallback((event: PointerEvent<HTMLDivElement>) => {
        pointerRef.current = { x: event.clientX, y: event.clientY };
    }, []);

    const focusOption = useCallback((next: Theme) => {
        const el = next === 'light' ? lightRef.current : darkRef.current;
        el?.focus();
    }, []);

    const onFallbackKeyDown = useCallback(
        (event: KeyboardEvent<HTMLDivElement>) => {
            if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
            event.preventDefault();
            const next: Theme = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? 'light' : 'dark';
            pick(next, centerOf(next === 'light' ? lightRef.current : darkRef.current));
            focusOption(next);
        },
        [centerOf, focusOption, pick],
    );

    if (KitTabs) {
        const options: GlassTabsProps<Theme>['options'] = [
            { value: 'light', label: '', icon: <SunIcon />, 'aria-label': 'Light theme' },
            { value: 'dark', label: '', icon: <MoonIcon />, 'aria-label': 'Dark theme' },
        ];
        return (
            <div
                ref={rootRef}
                onPointerDown={onPointerDown}
                className="relative inline-flex shrink-0"
            >
                <KitTabs
                    aria-label="Color theme"
                    options={options}
                    value={theme}
                    size="lg"
                    onValueChange={(next) => {
                        const origin = pointerRef.current ?? centerOf(rootRef.current);
                        pointerRef.current = null;
                        pick(next, origin);
                    }}
                    highlightClassName={KIT_HIGHLIGHT}
                    className={KIT_TRACK}
                />
            </div>
        );
    }

    return (
        <div
            ref={rootRef}
            role="radiogroup"
            aria-label="Color theme"
            className="theme-toggle"
            onPointerDown={onPointerDown}
            onKeyDown={onFallbackKeyDown}
        >
            <span aria-hidden className="theme-toggle-knob" />
            {FALLBACK_OPTIONS.map((option) => {
                const selected = option.value === theme;
                return (
                    <button
                        key={option.value}
                        ref={option.value === 'light' ? lightRef : darkRef}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={option.label}
                        tabIndex={selected ? 0 : -1}
                        onClick={(event) => pick(option.value, { x: event.clientX, y: event.clientY })}
                        className={`relative z-10 grid h-11 w-11 cursor-pointer place-items-center rounded-full outline-none transition-transform duration-150 active:scale-90 focus-visible:ring-2 focus-visible:ring-[#b07b45] focus-visible:ring-offset-2 touch-manipulation ${
                            option.value === 'light'
                                ? 'text-[#2a2118] dark:text-white/35'
                                : 'text-[#2a2118]/50 dark:text-white'
                        }`}
                    >
                        {option.value === 'light' ? <SunIcon /> : <MoonIcon />}
                    </button>
                );
            })}
        </div>
    );
}
