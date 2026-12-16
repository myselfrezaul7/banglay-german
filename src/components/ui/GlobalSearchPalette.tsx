'use client';

import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { LoaderCircle, Search } from 'lucide-react';
import {
    getFallbackSearchIndex,
    loadSearchIndex,
    type SearchIndex,
    type SearchItemData,
    type SearchLayerId,
} from '@/lib/search-index';
import GlobalSearchFallback from './GlobalSearchFallback';

/**
 * The global search palette controller (Phase 15).
 *
 * Summoned from the Header trigger or Ctrl/⌘K. It sits over a dimmed overlay
 * with its own `role="dialog"`, locks body scroll, closes on Escape or a
 * backdrop press, and restores focus to the trigger afterwards.
 *
 * On devices where `useGlassAllowed()` passes, it lazy-loads the vendored
 * `GlassSearch` palette (prefetched after idle by the Header) and mounts it
 * with `arrive tempo="quick"`. Gated devices never fetch that chunk — they
 * stay on `GlobalSearchFallback`. Both share the same lazily loaded index and
 * deep-link targets.
 */

type GlassPaletteComponent = ComponentType<{
    index: SearchIndex;
    onAction: (item: SearchItemData, layer: SearchLayerId) => void;
}>;

let glassModulePromise: Promise<GlassPaletteComponent> | null = null;

function loadGlassPalette(): Promise<GlassPaletteComponent> {
    if (!glassModulePromise) {
        glassModulePromise = import('./GlobalSearchGlass')
            .then((mod) => mod.default)
            .catch((error) => {
                glassModulePromise = null;
                throw error;
            });
    }
    return glassModulePromise;
}

/** Called by the Header after idle on glass-capable devices only. */
export function prefetchGlassSearch(): void {
    loadGlassPalette().catch(() => {});
}

interface GlobalSearchPaletteProps {
    onClose: () => void;
    glassAllowed: boolean;
}

export default function GlobalSearchPalette({ onClose, glassAllowed }: GlobalSearchPaletteProps) {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [index, setIndex] = useState<SearchIndex | null>(null);
    const [GlassKit, setGlassKit] = useState<GlassPaletteComponent | null>(null);
    const [kitFailed, setKitFailed] = useState(false);
    const restoreFocus = useRef<HTMLElement | null>(null);
    const dialogRef = useRef<HTMLDivElement>(null);

    // Body scroll lock + focus restoration for the summoned palette.
    useEffect(() => {
        setMounted(true);
        restoreFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
            restoreFocus.current?.focus({ preventScroll: true });
        };
    }, []);

    // Lazy search index (vocabulary, sentences, grammar, builder challenges).
    useEffect(() => {
        let live = true;
        loadSearchIndex().then(
            (loaded) => {
                if (live) setIndex(loaded);
            },
            () => {
                if (live) setIndex(getFallbackSearchIndex());
            },
        );
        return () => {
            live = false;
        };
    }, []);

    // WebGL palette chunk: only fetched when glass is allowed on this device.
    useEffect(() => {
        if (!glassAllowed) return;
        let live = true;
        loadGlassPalette().then(
            (component) => {
                if (live) setGlassKit(() => component);
            },
            () => {
                if (live) setKitFailed(true);
            },
        );
        return () => {
            live = false;
        };
    }, [glassAllowed]);

    // Escape closes the palette unless the search field already consumed it
    // (the kit clears a non-empty query first). Tab stays inside the modal.
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !event.defaultPrevented) {
                onClose();
                return;
            }
            if (event.key !== 'Tab') return;
            const dialog = dialogRef.current;
            if (!dialog) return;
            const focusables = Array.from(
                dialog.querySelectorAll<HTMLElement>(
                    'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
                ),
            ).filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0);
            if (!focusables.length) {
                event.preventDefault();
                dialog.focus();
                return;
            }
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            const active = document.activeElement;
            const outside = !active || !dialog.contains(active);
            if (event.shiftKey && (active === first || outside)) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (active === last || outside)) {
                event.preventDefault();
                first.focus();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [onClose]);

    const glassActive = Boolean(glassAllowed && !kitFailed && GlassKit && index);

    useEffect(() => {
        if (!glassActive) return;
        const raf = requestAnimationFrame(() => {
            const input = document.querySelector<HTMLInputElement>('[data-global-search] input');
            input?.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(raf);
    }, [glassActive]);

    const runAction = useCallback(
        (item: SearchItemData) => {
            onClose();
            router.push(item.href);
        },
        [onClose, router],
    );

    if (!mounted) return null;

    let content;
    if (index && glassActive && GlassKit) {
        content = <GlassKit index={index} onAction={runAction} />;
    } else if (index && (!glassAllowed || kitFailed)) {
        content = <GlobalSearchFallback index={index} onAction={runAction} onClose={onClose} />;
    } else {
        content = (
            <div
                role="status"
                aria-live="polite"
                className="mx-auto flex h-14 w-full items-center gap-3 rounded-[28px] border border-black/10 bg-white/90 px-4 text-sm font-medium text-neutral-600 shadow-2xl shadow-black/15 backdrop-blur-xl dark:border-white/15 dark:bg-[#221a15]/90 dark:text-neutral-300"
            >
                <Search aria-hidden className="size-[18px] shrink-0 opacity-60" />
                <span className="flex-1">Loading search…</span>
                <LoaderCircle aria-hidden className="size-4 shrink-0 animate-spin opacity-60" />
            </div>
        );
    }

    return createPortal(
        <div className="fixed inset-0 z-[100]">
            <div
                aria-hidden
                className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px] dark:bg-black/60"
                onMouseDown={onClose}
            />
            <div className="pointer-events-none relative flex min-h-full items-start justify-center px-3 pt-[10vh] pb-8 sm:px-6 sm:pt-[12vh]">
                <div
                    ref={dialogRef}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Search Banglay German"
                    tabIndex={-1}
                    data-global-search=""
                    className="pointer-events-auto w-full max-w-xl outline-none"
                >
                    {content}
                </div>
            </div>
        </div>,
        document.body,
    );
}
