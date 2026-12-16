'use client';

import { useEffect, useState, useRef } from 'react';

import { sentences } from '@/data/sentences';
import SearchParamSync from '@/components/shared/SearchParamSync';

export default function SentencesPage() {
    const [mounted, setMounted] = useState(false);
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [selectedLevel, setSelectedLevel] = useState<string>('all');
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    const filteredSentences = selectedLevel === 'all'
        ? sentences
        : sentences.filter(s => s.level === selectedLevel);

    // Deep link from global search: /sentences?open=s2 expands the breakdown.
    const openFromParam = (id: string | null) => {
        if (!id || !sentences.some(s => s.id === id)) return;
        setSelectedLevel('all');
        setExpandedId(id);
        window.setTimeout(() => {
            document.getElementById(`sentence-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 220);
    };

    const handleSpeak = (text: string) => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'de-DE';
            utterance.rate = 0.85;
            utteranceRef.current = utterance;
            utterance.onend = () => { utteranceRef.current = null; };
            utterance.onerror = () => { utteranceRef.current = null; };
            window.speechSynthesis.speak(utterance);
        }
    };

    if (!mounted) return null;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 relative overflow-x-hidden">
            <SearchParamSync name="open" onValue={openFromParam} />
            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-honey-500/10 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute top-40 left-0 w-[400px] h-[400px] bg-copper-500/10 rounded-full blur-[100px] pointer-events-none"></div>

            {/* Header */}
            <section className="relative pt-6 sm:pt-16 md:pt-24 pb-6 sm:pb-12 bg-transparent z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="inline-flex items-center gap-2 mb-3 sm:mb-4 px-3.5 py-1.5 bg-honey-100 dark:bg-honey-900/30 text-honey-700 dark:text-honey-300 rounded-full text-xs sm:text-sm font-bold tracking-widest uppercase border border-honey-200 dark:border-honey-800/50 shadow-sm">
                        <span>💬</span> Daily Phrases
                    </div>
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-3 sm:mb-4 font-display tracking-tight text-slate-900 dark:text-white drop-shadow-sm">
                        Sentences
                    </h1>
                    <p className="text-base sm:text-xl text-slate-600 dark:text-slate-400 mb-1.5 sm:mb-2 leading-relaxed max-w-xl mx-auto">
                        Learn German through practical sentences
                    </p>
                    <p className="text-base sm:text-lg font-bengali text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                        দৈনন্দিন কাজে লাগে এমন বাক্য শিখুন
                    </p>
                </div>
            </section>

            {/* Filter */}
            <section className="py-2.5 sm:py-4 border-b border-slate-200/50 dark:border-slate-800/50 sticky top-16 md:top-20 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md z-40 shadow-sm">
                <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8">
                    <div className="flex gap-1.5 sm:gap-2 justify-start md:justify-center overflow-x-auto scrollbar-hide pb-1 sm:pb-0">
                        {['all', 'a1', 'a2', 'b1', 'b2'].map((level) => (
                            <button
                                key={level}
                                onClick={() => {
                                    setSelectedLevel(level);
                                    setExpandedId(null);
                                }}
                                className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl sm:rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-300 touch-manipulation min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0 ${selectedLevel === level
                                    ? 'bg-honey-600 text-white shadow-md shadow-honey-500/25 scale-105'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                                    }`}
                            >
                                {level === 'all' ? 'All Levels' : level}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Sentences List */}
            <section className="py-6 sm:py-12 relative z-10">
                <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 space-y-3 sm:space-y-4">
                    {filteredSentences.map((sentence) => (
                        <div
                            key={sentence.id}
                            id={`sentence-${sentence.id}`}
                            className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 rounded-2xl sm:rounded-[2rem] shadow-lg sm:shadow-xl overflow-hidden hover:border-honey-500/30 transition-all group"
                        >
                            <div className="p-4 sm:p-6 md:p-8">
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-2 sm:mb-3 flex-wrap">
                                            <span className={`px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold text-white uppercase tracking-wider ${sentence.level === 'a1' ? 'bg-emerald-500' :
                                                sentence.level === 'a2' ? 'bg-blue-500' :
                                                    sentence.level === 'b1' ? 'bg-orange-500' :
                                                        'bg-purple-500'
                                                }`}>
                                                {sentence.level.toUpperCase()}
                                            </span>
                                            {sentence.category && (
                                                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 capitalize">
                                                    {sentence.category}
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-1.5 sm:mb-2 text-slate-900 dark:text-white font-poppins group-hover:text-honey-600 dark:group-hover:text-honey-400 transition-colors break-words">
                                            {sentence.german}
                                        </h3>
                                        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-1 leading-relaxed">
                                            {sentence.english}
                                        </p>
                                        <p className="text-sm sm:text-base font-bengali text-slate-500 dark:text-slate-400 leading-relaxed">
                                            {sentence.bangla}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2 self-end sm:self-start pt-2 sm:pt-0 shrink-0">
                                        <button
                                            onClick={() => handleSpeak(sentence.german)}
                                            className="p-2.5 sm:p-3 rounded-xl bg-honey-50 dark:bg-honey-950/50 hover:bg-honey-100 dark:hover:bg-honey-900/50 text-honey-600 dark:text-honey-400 transition-colors touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
                                            title="শুনুন"
                                            aria-label={`Listen to sentence: ${sentence.german}`}
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                                            </svg>
                                        </button>
                                        {sentence.wordBreakdown && sentence.wordBreakdown.length > 0 && (
                                            <button
                                                onClick={() => setExpandedId(expandedId === sentence.id ? null : sentence.id)}
                                                className={`p-2.5 sm:p-3 rounded-xl transition-all touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center ${expandedId === sentence.id
                                                    ? 'bg-honey-600 text-white'
                                                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                                                    }`}
                                                title="শব্দ বিশ্লেষণ"
                                                aria-label="Expand word breakdown"
                                            >
                                                <svg className={`w-5 h-5 transition-transform ${expandedId === sentence.id ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Word Breakdown (Expandable) */}
                            <div className={`grid transition-all duration-300 ease-in-out ${expandedId === sentence.id && sentence.wordBreakdown ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                                <div className="overflow-hidden">
                                    <div className="border-t border-slate-200 dark:border-slate-700 bg-slate-100/50 dark:bg-slate-900/50 p-4 sm:p-6">
                                        <h4 className="text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400 mb-3 sm:mb-4 font-bengali">শব্দে শব্দে অর্থ</h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3">
                                            {sentence.wordBreakdown?.map((word, index) => (
                                                <div
                                                    key={index}
                                                    className="p-3 sm:p-4 rounded-xl sm:rounded-[1.25rem] bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50 hover:shadow-sm transition-shadow shadow-sm"
                                                >
                                                    <div className="font-bold text-sm sm:text-base text-honey-600 dark:text-honey-400 mb-0.5">{word.german}</div>
                                                    <div className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">{word.english}</div>
                                                    <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-bengali mt-0.5 leading-relaxed">{word.bangla}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
            <div className="text-center pb-8 sm:pb-12 opacity-50 font-bold uppercase tracking-widest text-[10px] sm:text-xs text-slate-500">
                End of list
            </div>
        </div>
    );
}
