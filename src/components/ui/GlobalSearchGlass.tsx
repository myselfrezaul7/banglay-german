'use client';

import { useMemo } from 'react';
import { BookOpen, Compass, GraduationCap, MessageSquare, Puzzle } from 'lucide-react';
import { GlassSearch, type GlassSearchItem, type GlassSearchLayer } from '@/components/liquid-glass/glass-search';
import type { SearchIndex, SearchItemData, SearchLayerId } from '@/lib/search-index';

/**
 * The WebGL Liquid Glass global search palette (vendored `GlassSearch`).
 * Lazy-loaded by `GlobalSearchPalette` only after `useGlassAllowed()` passes,
 * so gated devices never download the kit's search/command chunk. The five
 * layers are Vocabulary, Sentences, Grammar, Builder challenges and Pages.
 */

interface GlobalSearchGlassProps {
    index: SearchIndex;
    onAction: (item: SearchItemData, layer: SearchLayerId) => void;
}

function toGlassItems(items: SearchItemData[]): GlassSearchItem[] {
    return items.map((item) => ({
        value: item.value,
        label: item.label,
        description: item.description,
        keywords: item.keywords,
    }));
}

export default function GlobalSearchGlass({ index, onAction }: GlobalSearchGlassProps) {
    const layers = useMemo<GlassSearchLayer[]>(
        () => [
            { value: 'vocabulary', label: 'Vocabulary', icon: <BookOpen />, items: toGlassItems(index.vocabulary) },
            { value: 'sentences', label: 'Sentences', icon: <MessageSquare />, items: toGlassItems(index.sentences) },
            { value: 'grammar', label: 'Grammar', icon: <GraduationCap />, items: toGlassItems(index.grammar) },
            { value: 'builder', label: 'Builder', icon: <Puzzle />, items: toGlassItems(index.builder) },
            { value: 'pages', label: 'Pages', icon: <Compass />, items: toGlassItems(index.pages) },
        ],
        [index],
    );

    const lookup = useMemo(() => {
        const maps = {} as Record<SearchLayerId, Map<string, SearchItemData>>;
        for (const id of Object.keys(index) as SearchLayerId[]) {
            maps[id] = new Map(index[id].map((item) => [item.value, item]));
        }
        return maps;
    }, [index]);

    return (
        <GlassSearch
            label="Search Banglay German"
            placeholder="Search words, sentences, grammar, pages…"
            layers={layers}
            arrive
            tempo="quick"
            empty="No results — try a German word, English translation, or বাংলা meaning."
            className="w-full!"
            onAction={(item, layer) => {
                const layerId = layer.value as SearchLayerId;
                const original = lookup[layerId]?.get(item.value);
                if (original) onAction(original, layerId);
            }}
        />
    );
}
