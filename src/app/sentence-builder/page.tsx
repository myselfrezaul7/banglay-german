'use client';

import { useState, useEffect, useRef } from 'react';
import { challenges } from '@/data/sentence-challenges';
import { CheckCircle2, XCircle, ArrowRight, RefreshCcw, Sparkles, Trophy, HelpCircle, Volume2 } from 'lucide-react';
import ScrollReveal from '@/components/animations/ScrollReveal';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import dynamic from 'next/dynamic';
import { useDeferredGlassMount } from '@/lib/glass-preference';
import SearchParamSync from '@/components/shared/SearchParamSync';

// Lazy: the button-group/popup code only downloads on glass-capable devices after idle.
const GlassActionHub = dynamic(() => import('@/components/ui/GlassActionHub'), { ssr: false });

interface WordToken {
    id: string;
    text: string;
}

export default function SentenceBuilderPage() {
    const { addXP, incrementStreak } = useAuth();
    const [mounted, setMounted] = useState(false);
    const glassReady = useDeferredGlassMount();
    const [level, setLevel] = useState<'a1' | 'a2' | 'b1' | 'b2' | 'all'>('all');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedTokens, setSelectedTokens] = useState<WordToken[]>([]);
    const [availableTokens, setAvailableTokens] = useState<WordToken[]>([]);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [score, setScore] = useState(0);
    const [combo, setCombo] = useState(0);
    const [showHint, setShowHint] = useState(false);
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

    const filteredChallenges = level === 'all' ? challenges : challenges.filter(c => c.level === level);
    const current = filteredChallenges.length > 0 ? filteredChallenges[currentIndex % filteredChallenges.length] : null;

    useEffect(() => { setMounted(true); }, []);

    useEffect(() => {
        if (current) {
            const tokens: WordToken[] = current.shuffledWords.map((word, idx) => ({
                id: `${current.id}-${idx}-${word}`,
                text: word
            }));
            setAvailableTokens(tokens);
            setSelectedTokens([]);
            setIsCorrect(null);
            setShowHint(false);
        } else {
            setAvailableTokens([]);
            setSelectedTokens([]);
            setIsCorrect(null);
            setShowHint(false);
        }
    }, [current, level]);

    const speakGerman = (text: string) => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'de-DE';
        utterance.rate = 0.85;
        utteranceRef.current = utterance;
        utterance.onend = () => { utteranceRef.current = null; };
        utterance.onerror = () => { utteranceRef.current = null; };
        window.speechSynthesis.speak(utterance);
    };

    const handleWordClick = (token: WordToken, fromSelected: boolean) => {
        if (isCorrect !== null) return;

        // Add subtle haptic/visual pop
        if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
            window.navigator.vibrate(20);
        }

        if (fromSelected) {
            setSelectedTokens(prev => prev.filter(t => t.id !== token.id));
            setAvailableTokens(prev => [...prev, token]);
        } else {
            setAvailableTokens(prev => prev.filter(t => t.id !== token.id));
            setSelectedTokens(prev => [...prev, token]);
        }
    };

    const checkAnswer = () => {
        if (!current || selectedTokens.length === 0) return;
        const correct = selectedTokens.map(t => t.text).join(' ') === current.correctOrder.join(' ');
        setIsCorrect(correct);
        if (correct) {
            const earnedXP = showHint ? 2 : (10 + (combo >= 2 ? 5 : 0));
            if (!showHint) setCombo(c => c + 1);
            else setCombo(0);
            
            setScore(s => s + earnedXP);
            addXP(earnedXP);
            incrementStreak();

            speakGerman(current.correctOrder.join(' '));

            if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
                window.navigator.vibrate([30, 50, 30]);
            }
        } else {
            setCombo(0);
            if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
                window.navigator.vibrate(100);
            }
        }
    };

    const nextChallenge = () => {
        setCurrentIndex(i => i + 1);
    };

    const resetCurrent = () => {
        if (current) {
            const tokens: WordToken[] = current.shuffledWords.map((word, idx) => ({
                id: `${current.id}-${idx}-${word}`,
                text: word
            }));
            setAvailableTokens(tokens);
            setSelectedTokens([]);
            setIsCorrect(null);
            setShowHint(false);
        }
    };

    // Deep link from global search: /sentence-builder?challenge=12 jumps to that challenge.
    const openFromParam = (id: string | null) => {
        if (!id) return;
        const targetIndex = challenges.findIndex(c => c.id === id);
        if (targetIndex < 0) return;
        if (current?.id === id) {
            resetCurrent();
            return;
        }
        setLevel('all');
        setCurrentIndex(targetIndex);
        setCombo(0);
        setIsCorrect(null);
        setShowHint(false);
    };

    if (!mounted) return null;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-500 overflow-x-hidden relative">
            <SearchParamSync name="challenge" onValue={openFromParam} />

            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-honey-500/10 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none"></div>

            {/* Header Area */}
            <section className="relative pt-6 sm:pt-16 pb-6 sm:pb-12 text-center max-w-4xl mx-auto px-4 sm:px-6 z-10">
                <div className="inline-flex items-center gap-2 mb-3 sm:mb-4 px-3.5 py-1.5 bg-copper-100 dark:bg-copper-900/30 text-copper-700 dark:text-copper-300 rounded-full text-xs sm:text-sm font-bold tracking-widest uppercase border border-copper-200 dark:border-copper-800/50 shadow-sm">
                    <span>🧩</span> Interactive Practice
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold mb-3 sm:mb-4 text-slate-900 dark:text-white font-display tracking-tight drop-shadow-sm">Sentence Builder</h1>
                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
                    Arrange the tactile blocks to form correct German sentences. <br />
                    <span className="font-bengali text-slate-500 font-medium mt-1 inline-block leading-relaxed">শব্দগুলো সাজিয়ে সঠিক জার্মান বাক্য তৈরি করুন</span>
                </p>
            </section>

            {/* Main Interactive Workspace */}
            <section className="max-w-3xl mx-auto px-3 sm:px-4 relative z-10">

                {/* Score & Level Control Header */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
                    {/* Level Selector Pills */}
                    <div className="flex bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-1.5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm overflow-x-auto scrollbar-hide w-full sm:w-auto justify-start">
                        {['all', 'a1', 'a2', 'b1', 'b2'].map(l => {
                            const count = l === 'all' ? challenges.length : challenges.filter(c => c.level === l).length;
                            return (
                                <button key={l} onClick={() => { 
                                    setLevel(l as typeof level); 
                                    setCurrentIndex(0);
                                    setCombo(0);
                                    setIsCorrect(null);
                                    setShowHint(false);
                                }}
                                    className={`px-3 sm:px-4 py-1.5 sm:py-2 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold transition-colors duration-300 flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap touch-manipulation ${level === l
                                        ? 'bg-honey-600 text-white shadow-md shadow-honey-600/20'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700'
                                        }`}>
                                    {l === 'all' ? 'Mixed' : l.toUpperCase()}
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${level === l ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300'}`}>{count}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Floating Score & Combo Tracker */}
                    <div className="flex items-center gap-2 sm:gap-3 self-end sm:self-auto">
                        {combo >= 2 && (
                            <div className="flex items-center gap-1.5 sm:gap-3 bg-gradient-to-r from-emerald-400 to-teal-500 p-[2px] rounded-xl sm:rounded-2xl shadow-md shadow-emerald-500/20 animate-bounce">
                                <div className="flex items-center gap-1 sm:gap-2 bg-white dark:bg-slate-900 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-[10px] sm:rounded-[14px] h-full font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                                    <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500" />
                                    <span>{combo}x <span className="hidden xs:inline">Combo</span></span>
                                </div>
                            </div>
                        )}
                        <div className="flex items-center gap-2 sm:gap-3 bg-gradient-to-r from-amber-400 to-orange-500 p-[2px] rounded-xl sm:rounded-2xl shadow-md shadow-orange-500/20 transform hover:scale-105 transition-transform">
                            <div className="flex items-center gap-1.5 sm:gap-2 bg-white dark:bg-slate-900 px-3 py-1.5 sm:px-4 sm:py-2 rounded-[10px] sm:rounded-[14px] h-full font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                                <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
                                <span>{score} XP</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* The Board */}
                {!current ? (
                    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-10 text-center border border-slate-200/50 dark:border-slate-700/50 shadow-2xl">
                        <p className="text-lg sm:text-xl font-bold text-slate-700 dark:text-slate-300 font-bengali leading-relaxed">
                            এই লেভেলের জন্য কোনো বাক্য পাওয়া যায়নি।
                        </p>
                    </div>
                ) : (
                <div className={`relative bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-3xl sm:rounded-[2.5rem] p-4 sm:p-6 md:p-10 border shadow-2xl transition-all duration-500 ${isCorrect === true ? 'border-emerald-400 shadow-emerald-500/20' :
                    isCorrect === false ? 'border-rose-400 shadow-rose-500/20' :
                        'border-slate-200/50 dark:border-slate-700/50 shadow-slate-200/50 dark:shadow-none'
                    }`}>

                    {/* Difficulty Badges */}
                    <div className="absolute top-4 right-4 md:top-6 md:right-6 flex flex-col items-end gap-1.5 z-10">
                        <div className={`px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-widest shadow-md transform rotate-[-3deg] ${current.level === 'a1' ? 'bg-emerald-500 text-white shadow-emerald-500/30' :
                            current.level === 'a2' ? 'bg-blue-500 text-white shadow-blue-500/30' :
                                'bg-orange-500 text-white shadow-orange-500/30'
                            }`}>
                            {current.level.toUpperCase()}
                        </div>
                        <div className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider shadow-sm border border-slate-200 dark:border-slate-700">
                            {current.correctOrder.length} words
                        </div>
                    </div>

                    {/* Translation Prompt & Audio */}
                    <div className="mb-6 sm:mb-10 pr-12 md:pr-16 text-left">
                        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-400 mb-2 font-bengali">
                            <span className="w-6 sm:w-8 h-[2px] bg-slate-200 dark:bg-slate-700 rounded-full inline-block"></span>
                            অনুবাদ করুন
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                            <p className="text-xl sm:text-2xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-1.5 leading-tight font-poppins">{current.english}</p>
                            {isCorrect === true && (
                                <button
                                    onClick={() => speakGerman(current.correctOrder.join(' '))}
                                    className="w-11 h-11 grid place-items-center rounded-xl bg-honey-100 dark:bg-honey-900/30 text-honey-600 dark:text-honey-400 hover:bg-honey-200 active:scale-95 transition-all shrink-0 touch-manipulation"
                                    title="Listen sentence"
                                    aria-label="Listen German sentence"
                                >
                                    <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
                                </button>
                            )}
                        </div>
                        <p className="font-bengali text-base sm:text-lg md:text-xl font-medium text-slate-500 dark:text-slate-400 leading-relaxed">{current.bangla}</p>
                    </div>

                    {/* Action Hub (Hint / Reset) */}
                    <div className="flex justify-between items-end mb-3 sm:mb-4">
                        <div className="flex-1 min-w-0">
                            {showHint && (
                                <div className="animate-fadeIn p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-honey-50/80 dark:bg-honey-900/20 border border-honey-200 dark:border-honey-800 text-honey-700 dark:text-honey-300 text-xs sm:text-sm flex items-start sm:items-center gap-2.5 backdrop-blur-sm">
                                    <div className="p-1 sm:p-1.5 bg-honey-100 dark:bg-honey-800 rounded-lg shrink-0"><HelpCircle className="w-4 h-4 sm:w-5 sm:h-5" /></div>
                                    <div className="min-w-0 break-words">
                                        <span className="font-bengali font-semibold mr-1.5 opacity-80">সঠিক উত্তর:</span>
                                        <span className="font-medium text-sm sm:text-base">{current.correctOrder.join(' ')}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                        {glassReady ? (
                            <div className="ml-3 shrink-0">
                                <GlassActionHub
                                    onReset={resetCurrent}
                                    onHint={() => setShowHint(true)}
                                    resetDisabled={selectedTokens.length === 0 || isCorrect !== null}
                                    hintDisabled={showHint || isCorrect !== null}
                                />
                            </div>
                        ) : (
                        <div className="flex gap-1.5 sm:gap-2 ml-3 shrink-0">
                            <button onClick={resetCurrent} disabled={selectedTokens.length === 0 || isCorrect !== null} className="p-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all disabled:opacity-30 disabled:cursor-not-allowed min-w-[44px] min-h-[44px] flex items-center justify-center touch-manipulation" title="Reset Blocks" aria-label="Reset blocks">
                                <RefreshCcw className="w-4 h-4 sm:w-5 sm:h-5" />
                            </button>
                            <button onClick={() => setShowHint(true)} disabled={showHint || isCorrect !== null} className="p-2.5 text-slate-400 hover:text-honey-600 dark:hover:text-honey-400 hover:bg-honey-50 dark:hover:bg-honey-900/30 rounded-xl transition-all disabled:opacity-30 disabled:cursor-not-allowed min-w-[44px] min-h-[44px] flex items-center justify-center touch-manipulation" title="Show Hint" aria-label="Show hint">
                                <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                            </button>
                        </div>
                        )}
                    </div>

                    {/* The Drop Zone (Selected Words) */}
                    <div className={`min-h-[100px] sm:min-h-[140px] px-3.5 py-4 sm:p-5 rounded-2xl sm:rounded-[2rem] border-2 border-dashed transition-all duration-300 flex flex-wrap gap-2 sm:gap-2.5 md:gap-3 items-start content-start mb-6 md:mb-10 relative ${isCorrect === true ? 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-400/50' :
                        isCorrect === false ? 'bg-rose-50/50 dark:bg-rose-900/10 border-rose-400/50' :
                            'bg-slate-50/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-700'
                        }`}>
                        {selectedTokens.length === 0 && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-4 text-center">
                                <span className="font-bengali text-slate-400 font-medium text-xs sm:text-base leading-relaxed">নিচের শব্দগুলোতে ট্যাপ করে এখানে সাজান...</span>
                            </div>
                        )}

                        <AnimatePresence mode="popLayout">
                            {isCorrect === true ? (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
                                    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                                    className="w-full py-3.5 sm:py-4 px-4 sm:px-6 bg-gradient-to-r from-emerald-400 to-teal-500 text-white rounded-xl sm:rounded-[1.5rem] font-bold text-base sm:text-xl md:text-2xl shadow-xl shadow-emerald-500/40 text-center tracking-wide flex items-center justify-center gap-2 sm:gap-3"
                                >
                                    <span className="break-words">{current.correctOrder.join(' ')}</span>
                                    <button
                                        onClick={() => speakGerman(current.correctOrder.join(' '))}
                                        className="w-11 h-11 grid place-items-center rounded-lg sm:rounded-xl bg-white/20 hover:bg-white/30 active:scale-95 text-white transition-all shrink-0 touch-manipulation"
                                        aria-label="Listen completed sentence"
                                    >
                                        <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </button>
                                </motion.div>
                            ) : (
                                selectedTokens.map((token) => (
                                    <motion.button layout layoutId={`token-${token.id}`} key={token.id} onClick={() => handleWordClick(token, true)}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        className={`inline-flex items-center justify-center min-h-[44px] px-3 py-2 sm:px-4 sm:py-2.5 md:px-5 md:py-3 rounded-xl sm:rounded-2xl font-bold text-sm sm:text-base md:text-lg shadow-[0_3px_0_0] sm:shadow-[0_4px_0_0] active:shadow-[0_0px_0_0] active:translate-y-0.5 transition-colors origin-center touch-manipulation cursor-pointer ${isCorrect === false ? 'bg-rose-500 text-white shadow-rose-700 hover:bg-rose-400' :
                                            'bg-white dark:bg-slate-800 text-slate-800 dark:text-white border border-slate-200/50 dark:border-slate-700 shadow-slate-200 dark:shadow-slate-950 hover:border-honey-400 dark:hover:border-honey-500'
                                            }`}>
                                        {token.text}
                                    </motion.button>
                                ))
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Available Words Bank */}
                    <div className="flex flex-wrap gap-2 sm:gap-2.5 md:gap-4 mb-6 sm:mb-10 justify-center min-h-[70px] sm:min-h-[100px]">
                        <AnimatePresence>
                            {isCorrect !== true && availableTokens.map((token) => (
                                <motion.button layout layoutId={`token-${token.id}`} key={token.id} onClick={() => handleWordClick(token, false)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="inline-flex items-center justify-center min-h-[44px] px-3 py-2 sm:px-4 sm:py-2.5 md:px-5 md:py-3 rounded-xl sm:rounded-2xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm sm:text-base md:text-lg border border-slate-200/80 dark:border-slate-700 shadow-[0_3px_0_0] sm:shadow-[0_4px_0_0] shadow-slate-200 dark:shadow-slate-950 active:shadow-[0_0px_0_0] active:translate-y-0.5 transition-colors hover:border-honey-400 hover:text-honey-600 dark:hover:text-honey-400 cursor-pointer touch-manipulation">
                                    {token.text}
                                </motion.button>
                            ))}
                        </AnimatePresence>
                    </div>

                    {/* Primary Action Button (Check / Next) */}
                    <div className="pt-4 sm:pt-6 border-t border-slate-100 dark:border-slate-800/80">
                        {isCorrect === null ? (
                            <button onClick={checkAnswer} disabled={selectedTokens.length === 0}
                                className="w-full relative group overflow-hidden rounded-xl sm:rounded-2xl bg-honey-600 text-white font-bold text-base sm:text-xl py-4 sm:py-5 shadow-[0_4px_0_0] sm:shadow-[0_6px_0_0] shadow-honey-800 active:shadow-[0_0px_0_0] active:translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-1 touch-manipulation">
                                <span className="relative z-10 font-poppins tracking-wide">Check Answer</span>
                                <div className="absolute inset-0 h-full w-full bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-0"></div>
                            </button>
                        ) : (
                            <ScrollReveal direction="up" delay={0.1}>
                                <div>
                                    {isCorrect ? (
                                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 mb-3 sm:mb-4">
                                            <div className="flex items-center gap-2.5 sm:gap-3 text-emerald-700 dark:text-emerald-400 font-bold text-base sm:text-lg">
                                                <CheckCircle2 className="w-6 h-6 sm:w-8 sm:h-8 shrink-0" />
                                                Excellent! +{showHint ? 2 : (10 + (combo >= 2 ? 5 : 0))} XP
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/50 mb-3 sm:mb-4">
                                            <div className="flex flex-col text-rose-700 dark:text-rose-400">
                                                <div className="flex items-center gap-2 font-bold text-base sm:text-lg mb-0.5"><XCircle className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" /> Incorrect</div>
                                                <span className="text-xs sm:text-sm font-medium opacity-80 pl-7 sm:pl-8">Tap arrow to try again or see hint.</span>
                                            </div>
                                        </div>
                                    )}

                                    <button onClick={isCorrect ? nextChallenge : resetCurrent}
                                        className={`w-full flex items-center justify-center gap-2 rounded-xl sm:rounded-2xl font-bold text-base sm:text-xl py-4 sm:py-5 shadow-[0_4px_0_0] sm:shadow-[0_6px_0_0] active:shadow-[0_0px_0_0] active:translate-y-1 transition-all touch-manipulation
                                        ${isCorrect
                                                ? 'bg-emerald-600 text-white shadow-emerald-800 hover:bg-emerald-500'
                                                : 'bg-rose-600 text-white shadow-rose-800 hover:bg-rose-500'
                                            }`}>
                                        <span>{isCorrect ? 'Next Sentence' : 'Try Again'}</span>
                                        <ArrowRight className="w-5 h-5" />
                                    </button>
                                </div>
                            </ScrollReveal>
                        )}
                    </div>

                </div>
                )}
            </section>
        </div>
    );
}

