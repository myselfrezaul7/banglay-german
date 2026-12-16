'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
    ArrowDown,
    ArrowUp,
    BookOpen,
    Compass,
    CornerDownLeft,
    GraduationCap,
    MessageSquare,
    Puzzle,
    Search,
    SearchX,
    X,
} from 'lucide-react';
import {
    foldSearchText,
    SEARCH_LAYER_IDS,
    type SearchIndex,
    type SearchItemData,
    type SearchLayerId,
} from '@/lib/search-index';

/**
 * CSS fallback for the global search palette: used on gated devices (reduced
 * motion, low-end, Save-Data, no WebGL2) and while the lazy `GlassSearch` kit
 * chunk is loading. Full keyboard support (arrows, Enter, Escape), 44px touch
 * targets, one 16px input and the same five layers + deep links as the kit.
 */

interface GlobalSearchFallbackProps {
    index: SearchIndex;
    onAction: (item: SearchItemData) => void;
    onClose: () => void;
}

const LAYER_META: Record<SearchLayerId, { label: string; icon: ReactNode }> = {
    vocabulary: { label: 'Vocabulary', icon: <BookOpen /> },
    sentences: { label: 'Sentences', icon: <MessageSquare /> },
    grammar: { label: 'Grammar', icon: <GraduationCap /> },
    builder: { label: 'Builder', icon: <Puzzle /> },
    pages: { label: 'Pages', icon: <Compass /> },
};

interface ResultRow {
    key: string;
    item: SearchItemData;
    layerId: SearchLayerId;
    score: number;
}

function scoreItem(item: SearchItemData, typed: string): number {
    if (!typed) return 1;
    const label = foldSearchText(item.label);
    if (label.startsWith(typed)) return 5;
    if (label.split(/[\s\-_./]+/).some((word) => word.startsWith(typed))) return 4;
    if (label.includes(typed)) return 3;
    if (item.keywords?.some((word) => foldSearchText(word).includes(typed))) return 2;
    if (item.description && foldSearchText(item.description).includes(typed)) return 1;
    return 0;
}

const CHIP_BASE =
    'inline-flex min-h-11 shrink-0 touch-manipulation items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors active:scale-[0.97] [&_svg]:size-4 [&_svg]:shrink-0';
const CHIP_ACTIVE = 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900';
const CHIP_IDLE =
    'bg-black/[0.05] text-neutral-700 hover:bg-black/[0.08] dark:bg-white/10 dark:text-neutral-200 dark:hover:bg-white/15';

export default function GlobalSearchFallback({ index, onAction, onClose }: GlobalSearchFallbackProps) {
    const [query, setQuery] = useState('');
    const [activeLayer, setActiveLayer] = useState<SearchLayerId | 'all'>('all');
    const [activeIndex, setActiveIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    useEffect(() => {
        setActiveIndex(0);
    }, [query, activeLayer]);

    const typed = foldSearchText(query.trim());

    const rows = useMemo<ResultRow[]>(() => {
        const build = (layerId: SearchLayerId) =>
            index[layerId].flatMap((item) => {
                const score = scoreItem(item, typed);
                return score > 0 ? [{ key: `${layerId}:${item.value}`, item, layerId, score }] : [];
            });

        if (activeLayer !== 'all') {
            const own = build(activeLayer);
            if (!typed) return own.slice(0, 20);
            return own.sort((a, b) => b.score - a.score).slice(0, 50);
        }
        if (!typed) {
            return index.pages.map((item) => ({
                key: `pages:${item.value}`,
                item,
                layerId: 'pages' as const,
                score: 1,
            }));
        }
        const found: ResultRow[] = [];
        for (const layerId of SEARCH_LAYER_IDS) found.push(...build(layerId));
        return found.sort((a, b) => b.score - a.score).slice(0, 50);
    }, [index, typed, activeLayer]);

    const clampedIndex = rows.length ? Math.min(activeIndex, rows.length - 1) : -1;

    const focusInput = () => {
        requestAnimationFrame(() => inputRef.current?.focus());
    };

    const pickLayer = (next: SearchLayerId | 'all') => {
        setActiveLayer(next);
        focusInput();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (rows.length) setActiveIndex((clampedIndex + 1) % rows.length);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            if (rows.length) setActiveIndex((clampedIndex - 1 + rows.length) % rows.length);
        } else if (event.key === 'Enter') {
            if (clampedIndex >= 0) {
                event.preventDefault();
                onAction(rows[clampedIndex].item);
            }
        } else if (event.key === 'Escape') {
            event.preventDefault();
            onClose();
        }
    };

    const heading = typed
        ? `${rows.length} result${rows.length === 1 ? '' : 's'}`
        : activeLayer === 'all'
            ? 'Quick links'
            : LAYER_META[activeLayer].label;

    return (
        <div className="flex max-h-[min(34rem,calc(100dvh-7rem))] w-full flex-col overflow-hidden rounded-[28px] border border-black/10 bg-white/90 text-neutral-900 shadow-2xl shadow-black/15 backdrop-blur-xl backdrop-saturate-150 dark:border-white/15 dark:bg-[#221a15]/90 dark:text-white">
            <div className="flex h-14 shrink-0 items-center gap-3 px-4">
                <Search aria-hidden className="size-[18px] shrink-0 opacity-60" />
                <input
                    ref={inputRef}
                    type="text"
                    role="combobox"
                    aria-expanded="true"
                    aria-controls="global-search-results"
                    aria-activedescendant={clampedIndex >= 0 ? `global-search-option-${clampedIndex}` : undefined}
                    aria-autocomplete="list"
                    aria-label="Search Banglay German"
                    placeholder="Search words, sentences, grammar, pages…"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={handleKeyDown}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="search"
                    className="h-full min-w-0 flex-1 bg-transparent text-base font-medium outline-none placeholder:text-neutral-500/70 dark:placeholder:text-white/45"
                />
                {query && (
                    <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                            setQuery('');
                            focusInput();
                        }}
                        className="-mr-2 grid size-11 shrink-0 touch-manipulation place-items-center rounded-full text-neutral-500 transition-colors hover:bg-black/[0.06] hover:text-neutral-800 active:scale-90 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                        <X className="size-[18px]" />
                    </button>
                )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5 overflow-x-auto border-t border-black/[0.06] px-3 py-1.5 scrollbar-hide dark:border-white/10">
                <button
                    type="button"
                    aria-pressed={activeLayer === 'all'}
                    onClick={() => pickLayer('all')}
                    className={`${CHIP_BASE} ${activeLayer === 'all' ? CHIP_ACTIVE : CHIP_IDLE}`}
                >
                    All
                </button>
                {SEARCH_LAYER_IDS.map((id) => (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={activeLayer === id}
                        onClick={() => pickLayer(id)}
                        className={`${CHIP_BASE} ${activeLayer === id ? CHIP_ACTIVE : CHIP_IDLE}`}
                    >
                        {LAYER_META[id].icon}
                        {LAYER_META[id].label}
                    </button>
                ))}
            </div>

            <div className="flex min-h-0 flex-1 flex-col border-t border-black/[0.06] dark:border-white/10">
                <div className="flex shrink-0 items-center justify-between px-4 pt-2.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    <span>{heading}</span>
                    {activeLayer !== 'all' && typed && (
                        <button
                            type="button"
                            onClick={() => pickLayer('all')}
                            className="min-h-9 touch-manipulation px-2 text-[11px] font-bold uppercase tracking-wider text-honey-700 hover:underline dark:text-honey-300"
                        >
                            Search all
                        </button>
                    )}
                </div>

                {clampedIndex >= 0 ? (
                    <div
                        id="global-search-results"
                        role="listbox"
                        aria-label="Search results"
                        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5"
                    >
                        {rows.map((row, i) => (
                            <div
                                key={row.key}
                                id={`global-search-option-${i}`}
                                role="option"
                                aria-selected={i === clampedIndex}
                                onMouseEnter={() => setActiveIndex(i)}
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => onAction(row.item)}
                                className={`flex min-h-11 cursor-pointer touch-manipulation select-none items-center gap-3 rounded-2xl px-2.5 py-1.5 transition-colors ${
                                    i === clampedIndex
                                        ? 'bg-black/[0.06] dark:bg-white/10'
                                        : 'hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                                }`}
                            >
                                <span aria-hidden className="grid size-7 shrink-0 place-items-center opacity-80 [&_svg]:size-5">
                                    {LAYER_META[row.layerId].icon}
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-[15px] leading-5 font-medium">{row.item.label}</span>
                                    {row.item.description && (
                                        <span className="block truncate text-xs leading-4 opacity-60">{row.item.description}</span>
                                    )}
                                </span>
                                {activeLayer === 'all' && typed && (
                                    <span className="shrink-0 pr-1 text-[11px] opacity-50">{LAYER_META[row.layerId].label}</span>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="px-4 py-8 text-center">
                        <div className="mx-auto mb-3 grid size-11 place-items-center rounded-full bg-black/5 dark:bg-white/10">
                            <SearchX className="size-5 opacity-60" />
                        </div>
                        <p className="text-sm font-semibold">No results for “{query.trim()}”</p>
                        <p className="font-bengali mt-1.5 py-1 text-sm leading-relaxed opacity-60">
                            জার্মান শব্দ, ইংরেজি অর্থ অথবা বাংলা অর্থ দিয়ে খুঁজুন।
                        </p>
                    </div>
                )}
            </div>

            <div className="hidden shrink-0 items-center gap-4 border-t border-black/[0.06] px-4 py-2.5 text-[11px] font-medium text-neutral-500 sm:flex dark:border-white/10 dark:text-neutral-400">
                <span className="inline-flex items-center gap-1.5">
                    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-black/10 bg-black/[0.04] px-1 dark:border-white/15 dark:bg-white/10">
                        <ArrowUp className="size-3" />
                    </kbd>
                    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-black/10 bg-black/[0.04] px-1 dark:border-white/15 dark:bg-white/10">
                        <ArrowDown className="size-3" />
                    </kbd>
                    to navigate
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-black/10 bg-black/[0.04] px-1 dark:border-white/15 dark:bg-white/10">
                        <CornerDownLeft className="size-3" />
                    </kbd>
                    to open
                </span>
                <span className="ml-auto inline-flex items-center gap-1.5">
                    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-black/10 bg-black/[0.04] px-1.5 dark:border-white/15 dark:bg-white/10">
                        esc
                    </kbd>
                    to close
                </span>
            </div>
        </div>
    );
}
