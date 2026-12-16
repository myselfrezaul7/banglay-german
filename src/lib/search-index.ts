/**
 * Lazy site-wide search index.
 *
 * The vocabulary (1,000+ words), sentences, grammar guides and builder
 * challenges are not imported by the app shell. They are pulled in through
 * dynamic imports the first time the global search palette opens, then kept
 * in this module-level cache for every later open.
 *
 * Items carry the deep-link href so both the WebGL `GlassSearch` palette and
 * the CSS fallback modal navigate through the exact same targets:
 *   - vocabulary → `/vocabulary/{level}?q={german}`
 *   - sentences  → `/sentences?open={id}`
 *   - grammar    → `/grammar?guide={id}`
 *   - builder    → `/sentence-builder?challenge={id}`
 */

export type SearchLayerId = 'vocabulary' | 'sentences' | 'grammar' | 'builder' | 'pages';

export interface SearchItemData {
    value: string;
    label: string;
    description?: string;
    keywords?: string[];
    href: string;
}

export interface SearchIndex {
    vocabulary: SearchItemData[];
    sentences: SearchItemData[];
    grammar: SearchItemData[];
    builder: SearchItemData[];
    pages: SearchItemData[];
}

export const SEARCH_LAYER_IDS: SearchLayerId[] = ['vocabulary', 'sentences', 'grammar', 'builder', 'pages'];

/** Static quick links / app pages (always available, tiny). */
export const PAGE_ITEMS: SearchItemData[] = [
    {
        value: 'home',
        label: 'Home',
        description: 'Word of the day, levels and overview',
        keywords: ['start', 'dashboard', 'banglay german', 'daily word'],
        href: '/',
    },
    {
        value: 'vocabulary',
        label: 'Vocabulary Library',
        description: 'A1–B2 word collections',
        keywords: ['words', 'vocabulary', 'library', 'wortschatz'],
        href: '/vocabulary',
    },
    {
        value: 'grammar',
        label: 'Grammar Guides',
        description: 'Interactive grammar lessons',
        keywords: ['grammar', 'lessons', 'grammatik'],
        href: '/grammar',
    },
    {
        value: 'sentences',
        label: 'Sentences',
        description: 'Daily phrases with word breakdowns',
        keywords: ['phrases', 'sentences', 'sätze'],
        href: '/sentences',
    },
    {
        value: 'builder',
        label: 'Sentence Builder',
        description: 'Arrange words into German sentences',
        keywords: ['builder', 'challenge', 'puzzle', 'satzbau'],
        href: '/sentence-builder',
    },
    {
        value: 'practice',
        label: 'Practice Arena',
        description: 'Quiz yourself on vocabulary',
        keywords: ['quiz', 'practice', 'test', 'üben'],
        href: '/practice',
    },
    {
        value: 'leaderboard',
        label: 'Leaderboard',
        description: 'Top learners by XP',
        keywords: ['ranking', 'xp', 'leaderboard'],
        href: '/leaderboard',
    },
    {
        value: 'progress',
        label: 'Progress',
        description: 'Your learning statistics',
        keywords: ['stats', 'progress', 'fortschritt'],
        href: '/progress',
    },
    {
        value: 'profile',
        label: 'Profile',
        description: 'Account, favorites and learned words',
        keywords: ['account', 'profile', 'favorites', 'profil'],
        href: '/profile',
    },
];

let indexPromise: Promise<SearchIndex> | null = null;

export function loadSearchIndex(): Promise<SearchIndex> {
    if (!indexPromise) {
        indexPromise = Promise.all([
            import('@/data/vocabulary'),
            import('@/data/sentences'),
            import('@/data/grammar'),
            import('@/data/sentence-challenges'),
        ])
            .then(([vocabulary, sentenceData, grammar, builder]): SearchIndex => {
                return {
                    vocabulary: vocabulary.allWords.map((word) => {
                        // Some entries already carry the article in `german` ("das Glas"); avoid "das das Glas".
                        const hasArticle = Boolean(word.article) && !word.german.toLowerCase().startsWith(`${word.article!.toLowerCase()} `);
                        const label = hasArticle ? `${word.article} ${word.german}` : word.german;
                        return {
                            value: word.id,
                            label,
                            description: `${word.level.toUpperCase()} · ${word.english} — ${word.bangla}`,
                            keywords: [word.german, word.english, word.bangla, word.category, word.level, word.article ?? ''].filter(Boolean),
                            href: `/vocabulary/${word.level}?q=${encodeURIComponent(word.german)}`,
                        };
                    }),
                    sentences: sentenceData.sentences.map((sentence) => ({
                        value: sentence.id,
                        label: sentence.german,
                        description: `${sentence.level.toUpperCase()} · ${sentence.english} — ${sentence.bangla}`,
                        keywords: [
                            sentence.german,
                            sentence.english,
                            sentence.bangla,
                            sentence.level,
                            sentence.category ?? '',
                        ].filter(Boolean),
                        href: `/sentences?open=${encodeURIComponent(sentence.id)}`,
                    })),
                    grammar: grammar.grammarGuides.map((guide) => ({
                        value: guide.id,
                        label: guide.title,
                        description: `${guide.level.toUpperCase()} · ${guide.titleBn} — ${guide.description}`,
                        keywords: [
                            guide.title,
                            guide.titleBn,
                            guide.description,
                            guide.level,
                            guide.structure ?? '',
                            ...guide.points,
                            ...(guide.tip ? [guide.tip] : []),
                        ].filter(Boolean),
                        href: `/grammar?guide=${encodeURIComponent(guide.id)}`,
                    })),
                    builder: builder.challenges.map((challenge) => ({
                        value: challenge.id,
                        label: challenge.english,
                        description: `${challenge.level.toUpperCase()} · ${challenge.bangla}`,
                        keywords: [challenge.english, challenge.bangla, challenge.level, ...challenge.correctOrder],
                        href: `/sentence-builder?challenge=${encodeURIComponent(challenge.id)}`,
                    })),
                    pages: PAGE_ITEMS,
                };
            })
            .catch((error) => {
                // Let a later open retry after a transient chunk failure.
                indexPromise = null;
                throw error;
            });
    }
    return indexPromise;
}

/** Index fallback when the data chunks fail to load: pages remain searchable. */
export function getFallbackSearchIndex(): SearchIndex {
    return { vocabulary: [], sentences: [], grammar: [], builder: [], pages: PAGE_ITEMS };
}

/** Compare without case or accents (ç = c, ä = a, İ = i), matching the kit's ranking. */
export function foldSearchText(text: string): string {
    return text
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/ı/g, 'i')
        .toLowerCase();
}
