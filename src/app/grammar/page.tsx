'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Sparkles, CheckCircle, Lightbulb, ChevronDown, GraduationCap, Volume2 } from 'lucide-react';
import ScrollReveal from '@/components/animations/ScrollReveal';
import GlassSegmentedControl from '@/components/ui/GlassSegmentedControl';
import SearchParamSync from '@/components/shared/SearchParamSync';
import { grammarGuides } from '@/data/grammar';

const levelColors: Record<string, { from: string, to: string, text: string, bg: string, border: string, badge: string, glow: string }> = {
    a1: { from: 'from-emerald-400', to: 'to-teal-500', text: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-200 dark:border-emerald-800', badge: 'bg-emerald-500 text-white', glow: 'shadow-emerald-900/10' },
    a2: { from: 'from-blue-400', to: 'to-indigo-500', text: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-200 dark:border-blue-800', badge: 'bg-blue-500 text-white', glow: 'shadow-blue-900/10' },
    b1: { from: 'from-orange-400', to: 'to-rose-500', text: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20', border: 'border-orange-200 dark:border-orange-800', badge: 'bg-orange-500 text-white', glow: 'shadow-orange-900/10' },
    b2: { from: 'from-purple-400', to: 'to-pink-500', text: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20', border: 'border-purple-200 dark:border-purple-800', badge: 'bg-purple-500 text-white', glow: 'shadow-purple-900/10' },
};

export default function GrammarPage() {
    const [mounted, setMounted] = useState(false);
    const [selectedLevel, setSelectedLevel] = useState<string>('all');
    const [expandedId, setExpandedId] = useState<string | null>(null);

    useEffect(() => { setMounted(true); }, []);

    const toggleExpand = (id: string) => {
        setExpandedId(expandedId === id ? null : id);
    };

    const speakExample = (text: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'de-DE';
            window.speechSynthesis.speak(utterance);
        }
    };

    const filtered = selectedLevel === 'all' ? grammarGuides : grammarGuides.filter(r => r.level === selectedLevel);

    // Deep link from global search: /grammar?guide=a1-1 expands and scrolls to the guide.
    const openFromParam = (id: string | null) => {
        if (!id || !grammarGuides.some(g => g.id === id)) return;
        setSelectedLevel('all');
        setExpandedId(id);
        window.setTimeout(() => {
            document.getElementById(`guide-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 220);
    };

    if (!mounted) return null;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-opacity duration-500 relative overflow-x-hidden">
            <SearchParamSync name="guide" onValue={openFromParam} />

            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-copper-500/10 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute top-40 left-0 w-[400px] h-[400px] bg-honey-500/10 rounded-full blur-[100px] pointer-events-none"></div>

            <section className="relative pt-6 sm:pt-16 md:pt-24 pb-6 sm:pb-12 md:pb-16 z-10 px-4 sm:px-6 max-w-5xl mx-auto text-center">
                <div className="inline-flex items-center justify-center gap-2 mb-3 sm:mb-6 px-3.5 py-1.5 bg-copper-100 dark:bg-copper-900/30 text-copper-700 dark:text-copper-300 rounded-full text-xs font-bold tracking-widest uppercase border border-copper-200 dark:border-copper-800/50 shadow-sm">
                    <BookOpen className="w-4 h-4" />
                    Interactive Guide
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold text-slate-900 dark:text-white font-display mb-3 sm:mb-6">
                    Master German <span className="text-transparent bg-clip-text bg-gradient-to-r from-honey-600 to-copper-500">Grammar</span>
                </h1>
                <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-1.5 sm:mb-2 leading-relaxed">
                    Visual guides to simplify the structure of the language.
                </p>
                <p className="font-bengali text-slate-500 text-base sm:text-lg leading-relaxed">
                    সহজ এবং বিস্তারিত ব্যাকরণ গাইড
                </p>
            </section>

            <section className="sticky top-16 md:top-20 z-40 px-3 sm:px-6 py-2.5 sm:py-4">
                <div className="max-w-3xl mx-auto bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 shadow-2xl shadow-slate-200/20 dark:shadow-none rounded-2xl sm:rounded-[1.5rem] p-2 flex overflow-x-auto justify-start md:justify-center scrollbar-hide transition-all duration-300">
                    <GlassSegmentedControl
                        ariaLabel="Filter grammar guides by level"
                        value={selectedLevel}
                        onValueChange={setSelectedLevel}
                        className="shrink-0 [&>button]:px-3"
                        options={[
                            { value: 'all', label: 'All', 'aria-label': 'All Levels' },
                            { value: 'a1', label: 'A1', 'aria-label': 'Level A1' },
                            { value: 'a2', label: 'A2', 'aria-label': 'Level A2' },
                            { value: 'b1', label: 'B1', 'aria-label': 'Level B1' },
                            { value: 'b2', label: 'B2', 'aria-label': 'Level B2' },
                        ]}
                    />
                </div>
            </section>

            <section className="pt-4 sm:pt-8 md:pt-12 px-4 sm:px-6 max-w-4xl mx-auto relative z-10 space-y-4 md:space-y-6">
                {filtered.map((guide, i) => {
                    const isExpanded = expandedId === guide.id;
                    const colors = levelColors[guide.level];

                    return (
                        <ScrollReveal key={guide.id} direction="up" delay={i * 0.05}>
                            <div
                                id={`guide-${guide.id}`}
                                className={`rounded-2xl sm:rounded-[2rem] border transition-all duration-500 overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl ${isExpanded
                                        ? `border-slate-300 dark:border-slate-700 shadow-2xl ${colors.glow}`
                                        : 'border-slate-200/60 dark:border-slate-800 shadow-md hover:border-slate-300 dark:hover:border-slate-700'
                                    }`}
                            >
                                <button
                                    onClick={() => toggleExpand(guide.id)}
                                    className="w-full p-4 sm:p-6 md:p-8 flex items-center justify-between gap-3 sm:gap-4 text-left group touch-manipulation min-h-[56px]"
                                    aria-expanded={isExpanded}
                                >
                                    <div className="flex-1 min-w-0 pr-2">
                                        <div className="flex items-center gap-2 sm:gap-3 mb-2 flex-wrap">
                                            <span className={`px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider ${colors.badge}`}>
                                                {guide.level.toUpperCase()}
                                            </span>
                                        </div>
                                        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 dark:text-white font-poppins group-hover:text-honey-600 dark:group-hover:text-honey-400 transition-colors leading-tight">
                                            {guide.title}
                                        </h2>
                                        <p className="font-bengali text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                            {guide.titleBn}
                                        </p>
                                    </div>
                                    <div className={`w-9 h-9 sm:w-12 sm:h-12 flex-shrink-0 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all duration-500
                                    ${isExpanded
                                            ? `bg-gradient-to-br ${colors.from} ${colors.to} text-white shadow-lg rotate-180`
                                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 group-hover:bg-slate-200 dark:group-hover:bg-slate-700'
                                        }`}
                                    >
                                        <ChevronDown className="w-5 h-5 sm:w-6 sm:h-6" />
                                    </div>
                                </button>

                                <AnimatePresence initial={false}>
                                    {isExpanded && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
                                            className="overflow-hidden"
                                        >
                                            <div className="px-4 pb-5 sm:px-6 md:px-8 md:pb-10 pt-2 border-t border-slate-100 dark:border-slate-800/50">

                                                <p className="text-sm sm:text-base md:text-lg text-slate-700 dark:text-slate-300 leading-relaxed mb-5 sm:mb-8">
                                                    {guide.description}
                                                </p>

                                                {guide.structure && (
                                                    <div className="mb-6 sm:mb-8 relative overflow-hidden rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-copper-100 dark:border-copper-800/50 bg-gradient-to-br from-copper-50 to-honey-50 dark:from-copper-900/20 dark:to-honey-900/10">
                                                        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                                                            <Sparkles className="w-12 h-12 sm:w-16 sm:h-16 text-copper-500" />
                                                        </div>
                                                        <div className="flex items-center gap-2 text-[11px] sm:text-xs uppercase font-bold text-copper-600 dark:text-copper-400 tracking-widest mb-2 sm:mb-3">
                                                            <GraduationCap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                                            Formula
                                                        </div>
                                                        <div className="overflow-x-auto scrollbar-hide pb-1 sm:pb-2">
                                                            <code className="text-sm sm:text-lg md:text-2xl font-mono font-bold text-copper-900 dark:text-copper-200 whitespace-nowrap">
                                                                {guide.structure}
                                                            </code>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="grid md:grid-cols-2 gap-5 sm:gap-8 mb-6 sm:mb-8">
                                                    <div className="space-y-3 sm:space-y-4">
                                                        <div className="text-[11px] sm:text-xs uppercase font-bold text-slate-400 tracking-widest flex items-center gap-2">
                                                            How it works
                                                        </div>
                                                        <ul className="space-y-2.5 sm:space-y-3">
                                                            {guide.points.map((point, idx) => (
                                                                <li key={idx} className="flex gap-2.5 sm:gap-3 text-slate-700 dark:text-slate-300 text-xs sm:text-sm md:text-base">
                                                                    <CheckCircle className={`w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 mt-0.5 ${colors.text}`} />
                                                                    <span className="leading-relaxed">{point}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>

                                                    {guide.tip && (
                                                        <div className="h-full rounded-xl sm:rounded-2xl p-4 sm:p-6 bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/10 border border-amber-200/50 dark:border-amber-800/50">
                                                            <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest mb-2 sm:mb-3">
                                                                <Lightbulb className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                                                Pro Tip
                                                            </div>
                                                            <p className="text-slate-700 dark:text-slate-300 italic text-xs sm:text-sm md:text-base leading-relaxed">
                                                                &ldquo;{guide.tip}&rdquo;
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>

                                                <div>
                                                    <div className="text-[11px] sm:text-xs uppercase font-bold text-slate-400 tracking-widest mb-3 sm:mb-4">Examples in context</div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                                        {guide.examples.map((ex, i) => (
                                                            <div key={i} className="group p-3.5 sm:p-4 md:p-5 rounded-xl sm:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-honey-300 dark:hover:border-honey-700 transition-colors shadow-sm relative">
                                                                <div className="flex items-start justify-between gap-2 mb-1.5 sm:mb-2">
                                                                    <div className="font-bold text-sm sm:text-base md:text-lg text-slate-900 dark:text-white group-hover:text-honey-600 dark:group-hover:text-honey-400 transition-colors break-words">
                                                                        &ldquo;{ex.german}&rdquo;
                                                                    </div>
                                                                    <button
                                                                        onClick={(e) => speakExample(ex.german, e)}
                                                                        className="p-2 rounded-lg sm:rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-honey-50 dark:hover:bg-honey-900/30 text-slate-500 hover:text-honey-600 dark:hover:text-honey-400 transition-colors shrink-0 touch-manipulation min-w-[36px] min-h-[36px] flex items-center justify-center"
                                                                        title="Listen pronunciation"
                                                                        aria-label="Listen German pronunciation"
                                                                    >
                                                                        <Volume2 className="w-4 h-4" />
                                                                    </button>
                                                                </div>
                                                                <div className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mb-1.5 leading-relaxed">{ex.english}</div>
                                                                <div className="font-bengali text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">{ex.bangla}</div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </ScrollReveal>
                    );
                })}
            </section>

            <div className="text-center pb-8 sm:pb-12 opacity-50 font-bold uppercase tracking-widest text-[10px] sm:text-xs text-slate-500">
                More guides added continuously
            </div>
        </div>
    );
}
