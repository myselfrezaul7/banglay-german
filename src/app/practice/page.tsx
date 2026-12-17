'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { allWords } from '@/data/vocabulary';
import { Word, Level } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import PronunciationCoach from '@/components/shared/PronunciationCoach';
import ScrollReveal from '@/components/animations/ScrollReveal';
import GlassSegmentedControl from '@/components/ui/GlassSegmentedControl';
import GlassButtonAction from '@/components/ui/GlassButtonAction';
import GlassFrame from '@/components/ui/GlassFrame';
import { Zap, Timer, ArrowRight, RefreshCcw, Medal } from 'lucide-react';
import JsonLd from '@/components/seo/JsonLd';

type QuizMode = 'de-to-en' | 'en-to-de' | 'de-to-bn' | 'bn-to-de' | 'speaking';

export default function PracticePage() {
    const { addXP, incrementStreak } = useAuth();
    const [mounted, setMounted] = useState(false);
    const [selectedLevel, setSelectedLevel] = useState<Level | 'all'>('all');
    const [quizMode, setQuizMode] = useState<QuizMode>('de-to-en');
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [score, setScore] = useState(0);
    const [streakCount, setStreakCount] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [showResult, setShowResult] = useState(false);
    const [quizStarted, setQuizStarted] = useState(false);
    const [quizComplete, setQuizComplete] = useState(false);
    const [quizLength, setQuizLength] = useState<number>(10);
    const [wrongAnswers, setWrongAnswers] = useState<{question: string, correct: string, given: string}[]>([]);

    useEffect(() => {
        setMounted(true);
    }, []);

    const filteredWords = useMemo(() => {
        if (selectedLevel === 'all') return allWords;
        return allWords.filter(w => w.level === selectedLevel);
    }, [selectedLevel]);

    const [questions, setQuestions] = useState<{word: Word, question: string, correct: string, options: string[]}[]>([]);

    const [sessionXpEarned, setSessionXpEarned] = useState(0);

    const handleAnswer = (answer: string) => {
        if (showResult) return;
        setSelectedAnswer(answer);
        setShowResult(true);

        const isCorrect = answer === questions[currentQuestion].correct;

        if (isCorrect) {
            const earnedXP = 10 + (streakCount > 2 ? 5 : 0);
            setScore(s => s + 1);
            setStreakCount(s => s + 1);
            setSessionXpEarned(xp => xp + earnedXP);
            addXP(earnedXP); // Bonus XP for streaks

            // Success Haptic
            if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
                window.navigator.vibrate([30, 50, 30]);
            }
        } else {
            setStreakCount(0);
            setWrongAnswers(prev => [...prev, {
                question: questions[currentQuestion].question,
                correct: questions[currentQuestion].correct,
                given: answer
            }]);
            // Error Haptic
            if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
                window.navigator.vibrate([100, 50, 100]);
            }
            // Trigger Shake
            const card = document.getElementById('quiz-card');
            if (card) {
                card.animate([
                    { transform: 'translateX(0px)' },
                    { transform: 'translateX(-10px)' },
                    { transform: 'translateX(10px)' },
                    { transform: 'translateX(-10px)' },
                    { transform: 'translateX(10px)' },
                    { transform: 'translateX(0px)' }
                ], { duration: 400, easing: 'ease-in-out' });
            }
        }
    };

    const handleSpeakingSuccess = () => {
        if (showResult) return;
        setSelectedAnswer(questions[currentQuestion]?.correct || 'correct');
        setShowResult(true);
        setScore(s => s + 1);
        setStreakCount(s => s + 1);
        setSessionXpEarned(xp => xp + 20);
        addXP(20); // 20 XP for speaking!
    };

    const confettiAnimRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (confettiAnimRef.current) {
                cancelAnimationFrame(confettiAnimRef.current);
            }
        };
    }, []);

    const handleNext = () => {
        if (currentQuestion < questions.length - 1) {
            setCurrentQuestion(prev => prev + 1);
            setSelectedAnswer(null);
            setShowResult(false);
        } else {
            setQuizComplete(true);
            incrementStreak();
            addXP(50); // Bonus for completion
            
            // Confetti explosion!
            const totalCount = questions.length || quizLength;
            if (score >= totalCount * 0.8) {
                const triggerConfetti = async () => {
                    try {
                        const confetti = (await import('canvas-confetti')).default;
                        const duration = 2000;
                        const end = Date.now() + duration;
                        const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
                        const particleCount = isMobile ? 3 : 5;

                        const frame = () => {
                            confetti({
                                particleCount,
                                angle: 60,
                                spread: 50,
                                origin: { x: 0, y: 0.7 },
                                colors: ['#d89b48', '#10b981', '#f59e0b'],
                                disableForReducedMotion: true,
                            });
                            confetti({
                                particleCount,
                                angle: 120,
                                spread: 50,
                                origin: { x: 1, y: 0.7 },
                                colors: ['#d89b48', '#10b981', '#f59e0b'],
                                disableForReducedMotion: true,
                            });

                            if (Date.now() < end) {
                                confettiAnimRef.current = requestAnimationFrame(frame);
                            }
                        };
                        frame();
                    } catch (e) {
                        console.error("Failed to load confetti module", e);
                    }
                };
                triggerConfetti();
            }
        }
    };

    const startQuiz = () => {
        const targetCount = Math.min(quizLength, filteredWords.length);
        const shuffled = [...filteredWords].sort(() => Math.random() - 0.5).slice(0, targetCount);
        const distractorPool = filteredWords.length >= 4 ? filteredWords : allWords;
        
        const generated = shuffled.map(word => {
            let question: string, correct: string;
            
            switch (quizMode) {
                case 'de-to-en':
                    question = word.german;
                    correct = word.english;
                    break;
                case 'en-to-de':
                    question = word.english;
                    correct = word.german;
                    break;
                case 'de-to-bn':
                    question = word.german;
                    correct = word.bangla;
                    break;
                case 'bn-to-de':
                    question = word.bangla;
                    correct = word.german;
                    break;
                case 'speaking':
                    question = word.german;
                    correct = word.german;
                    break;
                default:
                    question = word.german;
                    correct = word.english;
            }

            let options: string[] = [];
            if (quizMode !== 'speaking') {
                const uniqueDistractors = new Set<string>();
                const shuffledPool = [...distractorPool].sort(() => Math.random() - 0.5);

                for (const w of shuffledPool) {
                    if (w.id === word.id) continue;
                    let opt = '';
                    if (quizMode === 'de-to-en') opt = w.english;
                    else if (quizMode === 'en-to-de' || quizMode === 'bn-to-de') opt = w.german;
                    else if (quizMode === 'de-to-bn') opt = w.bangla;
                    else opt = w.english;

                    if (opt && opt !== correct) {
                        uniqueDistractors.add(opt);
                        if (uniqueDistractors.size >= 3) break;
                    }
                }
                options = [correct, ...Array.from(uniqueDistractors)].sort(() => Math.random() - 0.5);
            }

            return { word, question, correct, options };
        });

        setQuestions(generated);
        setQuizStarted(true);
        setCurrentQuestion(0);
        setScore(0);
        setStreakCount(0);
        setSessionXpEarned(0);
        setSelectedAnswer(null);
        setShowResult(false);
        setQuizComplete(false);
        setWrongAnswers([]);
    };

    const resetQuiz = () => {
        setQuizStarted(false);
        setQuizComplete(false);
        setCurrentQuestion(0);
        setScore(0);
        setStreakCount(0);
        setSessionXpEarned(0);
        setSelectedAnswer(null);
        setShowResult(false);
        setQuestions([]);
        setWrongAnswers([]);
    };

    if (!mounted) return null;

    // Dynamic background based on result state
    const bgClass = showResult
        ? selectedAnswer === questions[currentQuestion]?.correct || selectedAnswer === null
            ? 'bg-emerald-50 dark:bg-emerald-950/20'
            : 'bg-rose-50 dark:bg-rose-950/20'
        : 'bg-slate-50 dark:bg-slate-950';

    return (
        <div className={`min-h-screen transition-colors duration-500 relative overflow-x-hidden ${bgClass}`}>
            <JsonLd type="Course" data={{ name: 'Speed Quiz - German Practice', description: 'Test your speed, accuracy, and vocabulary recall.' }} />

            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-orange-500/10 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-honey-500/10 rounded-full blur-[100px] pointer-events-none"></div>

            {!quizStarted && !quizComplete && (
                <section className="relative pt-6 sm:pt-16 pb-8 sm:pb-12 text-center max-w-4xl mx-auto px-4 sm:px-6 z-10">
                    <div className="inline-flex items-center gap-2 mb-3 sm:mb-4 px-3.5 py-1.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full text-xs sm:text-sm font-bold tracking-widest uppercase border border-orange-200 dark:border-orange-800/50 shadow-sm">
                        <Zap className="w-4 h-4" /> Speed Quiz
                    </div>
                    <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold mb-3 sm:mb-4 text-slate-900 dark:text-white font-display tracking-tight drop-shadow-sm">Practice Arena</h1>
                    <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
                        Test your speed, accuracy, and vocabulary recall under pressure. <br />
                        <span className="font-bengali text-slate-500 font-medium mt-1 inline-block leading-relaxed">আপনার জার্মান শব্দ জ্ঞান যাচাই করুন</span>
                    </p>
                </section>
            )}

            <section className="max-w-3xl mx-auto px-3 sm:px-4 relative z-10 pt-4 sm:pt-8">
                {!quizStarted ? (
                    /* Quiz Setup Dashboard */
                    <ScrollReveal direction="up" delay={0.1}>
                        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-3xl sm:rounded-[2.5rem] p-4 sm:p-6 md:p-10 border border-slate-200/50 dark:border-slate-700/50 shadow-2xl shadow-slate-200/50 dark:shadow-none">

                            {/* Level Selection */}
                            <div className="mb-6 sm:mb-10">
                                <div className="flex items-center gap-2.5 sm:gap-3 mb-3 sm:mb-4">
                                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-honey-100 dark:bg-honey-900/50 flex items-center justify-center text-honey-600 dark:text-honey-400 font-bold text-sm">1</div>
                                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-poppins">Select Level</h3>
                                </div>
                                <div className="flex overflow-x-auto pb-2 scrollbar-hide">
                                    <GlassSegmentedControl
                                        ariaLabel="Select level"
                                        value={selectedLevel}
                                        onValueChange={(next) => setSelectedLevel(next as Level | 'all')}
                                        className="shrink-0 [&>button]:px-3"
                                        options={[
                                            { value: 'all', label: 'All', 'aria-label': 'Mixed Levels' },
                                            { value: 'a1', label: 'A1', 'aria-label': 'Level A1' },
                                            { value: 'a2', label: 'A2', 'aria-label': 'Level A2' },
                                            { value: 'b1', label: 'B1', 'aria-label': 'Level B1' },
                                            { value: 'b2', label: 'B2', 'aria-label': 'Level B2' },
                                        ]}
                                    />
                                </div>
                            </div>

                            {/* Quiz Mode Selection */}
                            <div className="mb-6 sm:mb-10">
                                <div className="flex items-center gap-2.5 sm:gap-3 mb-3 sm:mb-4">
                                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-orange-100 dark:bg-orange-900/50 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold text-sm">2</div>
                                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-poppins">Select Challenge</h3>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
                                    {[
                                        { mode: 'de-to-en', label: 'German → English', icon: '🇩🇪' },
                                        { mode: 'en-to-de', label: 'English → German', icon: '🇬🇧' },
                                        { mode: 'de-to-bn', label: 'German → বাংলা', icon: '🇧🇩' },
                                        { mode: 'bn-to-de', label: 'বাংলা → German', icon: '🔄' },
                                        { mode: 'speaking', label: 'Speaking', icon: '🎙️' },
                                    ].map(({ mode, label, icon }, i) => (
                                        <button
                                            key={mode}
                                            onClick={() => setQuizMode(mode as QuizMode)}
                                            className={`${i === 4 ? 'col-span-2 ' : ''}p-3.5 sm:p-5 rounded-2xl sm:rounded-[1.5rem] border-2 text-left transition-all duration-300 hover:-translate-y-1 active:-translate-y-0.5 ${quizMode === mode
                                                ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-500 text-orange-700 dark:text-orange-300 shadow-lg shadow-orange-500/10'
                                                : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-orange-300'
                                                }`}
                                        >
                                            <div className="text-xl sm:text-2xl mb-1.5 sm:mb-2">{icon}</div>
                                            <div className="font-bold text-xs sm:text-sm md:text-base leading-tight">{label}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Quiz Length Selection */}
                            <div className="mb-6 sm:mb-10">
                                <div className="flex items-center gap-2.5 sm:gap-3 mb-3 sm:mb-4">
                                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-600 dark:emerald-400 font-bold text-sm">3</div>
                                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-poppins">Questions</h3>
                                </div>
                                <div className="flex gap-2.5 sm:gap-4">
                                    {[10, 20, 50].map((len) => (
                                        <button
                                            key={len}
                                            onClick={() => setQuizLength(len)}
                                            className={`flex-1 inline-flex items-center justify-center min-h-[44px] py-2.5 sm:py-3 border rounded-xl sm:rounded-2xl font-bold text-sm transition-all duration-300 hover:-translate-y-1 active:-translate-y-0.5 ${quizLength === len
                                                ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-500/30'
                                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400'
                                                }`}
                                        >
                                            {len}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Start Quiz Action */}
                            <GlassButtonAction
                                onClick={startQuiz}
                                className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-full bg-honey-600 hover:bg-honey-500 px-6 text-white touch-manipulation [&_svg]:size-5 [&_svg]:shrink-0"
                                icon={<ArrowRight aria-hidden />}
                            >
                                <span className="text-base sm:text-lg font-bold">Start Challenge</span>
                            </GlassButtonAction>
                        </div>
                    </ScrollReveal>
                ) : quizComplete ? (
                    /* Quiz Complete Dashboard */
                    <ScrollReveal direction="up" delay={0.1}>
                        <GlassFrame className="relative bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-[3rem] p-8 md:p-12 border border-slate-200/50 dark:border-slate-700/50 shadow-2xl text-center">
                            <div className="relative w-32 h-32 mx-auto mb-6">
                                <div className="absolute inset-0 bg-yellow-400/20 blur-2xl rounded-full"></div>
                                <div className="relative w-full h-full bg-gradient-to-br from-yellow-300 to-orange-500 rounded-[2rem] flex items-center justify-center shadow-lg transform rotate-3 hover:rotate-12 transition-transform duration-500">
                                    <Medal className="w-16 h-16 text-white" />
                                </div>
                            </div>

                            <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white font-poppins mb-2">Quiz Complete!</h2>
                            <p className="text-slate-500 dark:text-slate-400 font-bengali text-lg mb-8">দারুণ অনুশীলন হয়েছে!</p>

                            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto mb-10">
                                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-[1.5rem] p-6 border border-slate-100 dark:border-slate-700">
                                    <div className="text-sm text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mb-1">Score</div>
                                    <div className={`text-4xl font-black ${score >= (questions.length || quizLength) * 0.8 ? 'text-emerald-500' : score >= (questions.length || quizLength) * 0.5 ? 'text-orange-500' : 'text-rose-500'}`}>
                                        {score}/{questions.length || quizLength}
                                    </div>
                                </div>
                                <div className="bg-amber-50 dark:bg-amber-900/20 rounded-[1.5rem] p-6 border border-amber-100 dark:border-amber-900/50">
                                    <div className="text-sm text-amber-600 dark:text-amber-500 font-bold uppercase tracking-widest mb-1">XP Earned</div>
                                    <div className="text-4xl font-black text-amber-500">
                                        +{sessionXpEarned + 50}
                                    </div>
                                </div>
                            </div>

                            {wrongAnswers.length > 0 && (
                                <div className="max-w-md mx-auto mb-10 text-left bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[1.5rem] border border-slate-100 dark:border-slate-700 max-h-64 overflow-y-auto">
                                    <h4 className="font-bold text-lg mb-4 text-slate-900 dark:text-white">Review Mistakes</h4>
                                    <div className="space-y-4">
                                        {wrongAnswers.map((w, i) => (
                                            <div key={i} className="text-sm">
                                                <div className="text-slate-600 dark:text-slate-400 font-medium">{w.question}</div>
                                                <div className="text-emerald-600 dark:text-emerald-400 font-bold mt-1">✓ {w.correct}</div>
                                                <div className="text-rose-500 dark:text-rose-400 line-through">✗ {w.given}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
                                <GlassButtonAction
                                    onClick={startQuiz}
                                    icon={<RefreshCcw aria-hidden />}
                                    iconPosition="start"
                                    className="flex-1 min-h-[52px] inline-flex items-center justify-center gap-2 rounded-full bg-honey-600 hover:bg-honey-500 px-6 text-white touch-manipulation [&_svg]:size-5 [&_svg]:shrink-0"
                                >
                                    <span className="text-lg font-bold">Play Again</span>
                                </GlassButtonAction>
                                <GlassButtonAction
                                    onClick={resetQuiz}
                                    material="clear"
                                    size="lg"
                                    className="flex-1 min-h-[52px]"
                                >
                                    <span className="text-base sm:text-lg font-bold">Change Settings</span>
                                </GlassButtonAction>
                            </div>
                        </GlassFrame>
                    </ScrollReveal>
                ) : (
                    /* Active Quiz Board */
                    <div className="animate-slideInRight">

                        {/* Floating Status Bar */}
                        <div className="flex justify-between items-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl px-3 py-2.5 sm:p-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-md mb-4 sm:mb-6 sticky top-3 sm:top-20 z-20 transition-all duration-300">
                            <div className="flex items-center gap-2 sm:gap-3">
                                <div className="hidden sm:flex w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 items-center justify-center text-slate-500"><Timer className="w-4 h-4" /></div>
                                <div>
                                    <div className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest">Question</div>
                                    <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-tight">{currentQuestion + 1}<span className="text-xs text-slate-400">/{questions.length || quizLength}</span></div>
                                </div>
                            </div>

                            {/* Animated Progress Bar */}
                            <div className="flex-1 max-w-[120px] sm:max-w-[200px] mx-2 sm:mx-4">
                                <div className="h-2 sm:h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-honey-500 to-copper-400 rounded-full transition-all duration-300 ease-out" style={{ width: `${((currentQuestion + 1) / (questions.length || quizLength)) * 100}%` }}></div>
                                </div>
                            </div>

                            <div className="flex items-center gap-1 sm:gap-2 text-right">
                                <div>
                                    <div className="text-[10px] sm:text-xs font-bold text-orange-400 uppercase tracking-widest">Combo</div>
                                    <div className="text-sm sm:text-base font-bold text-orange-500 flex items-center justify-end gap-0.5">
                                        <Zap className="w-3.5 h-3.5 fill-orange-500" /> {streakCount}x
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Quiz Question Card */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                id="quiz-card"
                                key={currentQuestion}
                                initial={{ opacity: 0, x: 50, rotate: 2 }}
                                animate={{ opacity: 1, x: 0, rotate: 0 }}
                                exit={{ opacity: 0, x: -50, rotate: -2 }}
                                transition={{ duration: 0.3, type: "spring", stiffness: 200, damping: 20 }}
                                className={`bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl sm:rounded-[2.5rem] p-4 sm:p-6 md:p-10 border shadow-2xl transition-colors duration-500 ${showResult
                                    ? selectedAnswer === questions[currentQuestion]?.correct
                                        ? 'border-emerald-400 shadow-emerald-500/20'
                                        : 'border-rose-400 shadow-rose-500/20'
                                    : 'border-slate-200/50 dark:border-slate-700/50 shadow-slate-200/50 dark:shadow-none'
                                    }`}
                            >

                                {/* The Question prompt */}
                                <div className="mb-6 sm:mb-10 text-center md:text-left">
                                    <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-widest mb-2 sm:mb-3">
                                        <span className="w-6 sm:w-8 h-[2px] bg-slate-200 dark:bg-slate-700 rounded-full inline-block"></span>
                                        {quizMode === 'speaking' ? 'Speak Aloud' : 'Translate'}
                                    </div>
                                    <h3 className={`text-2xl sm:text-3xl md:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight font-poppins mb-2 break-words hyphens-auto ${quizMode.startsWith('bn') ? 'font-bengali' : ''}`}>
                                        {questions[currentQuestion]?.question}
                                    </h3>
                                    {quizMode === 'speaking' && (
                                        <p className="text-lg sm:text-xl text-slate-500 mt-2 font-bengali font-medium leading-relaxed">
                                            ({questions[currentQuestion]?.word.bangla})
                                        </p>
                                    )}
                                </div>

                                {quizMode === 'speaking' ? (
                                    <div className="flex flex-col items-center">
                                        <PronunciationCoach
                                            targetText={questions[currentQuestion]?.correct}
                                            onSuccess={handleSpeakingSuccess}
                                        />
                                        {!showResult && (
                                            <button 
                                                onClick={() => {
                                                    setSelectedAnswer('__SKIPPED__');
                                                    setStreakCount(0);
                                                    setWrongAnswers(prev => [...prev, {
                                                        question: questions[currentQuestion].question,
                                                        correct: questions[currentQuestion].correct,
                                                        given: 'Skipped'
                                                    }]);
                                                    setShowResult(true);
                                                }}
                                                className="mt-4 inline-flex min-h-11 items-center justify-center px-4 text-sm text-slate-500 underline transition-colors hover:text-slate-700 active:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 dark:active:text-slate-100 touch-manipulation"
                                            >
                                                Skip Question
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
                                        {questions[currentQuestion]?.options.map((option, index) => {
                                            const isCorrectAnswer = option === questions[currentQuestion].correct;
                                            const isSelected = option === selectedAnswer;

                                            let btnClass = "w-full flex items-center justify-between gap-3 text-left px-4 py-3.5 sm:px-6 sm:py-5 min-h-[52px] sm:min-h-[56px] rounded-2xl sm:rounded-[1.5rem] font-bold text-sm sm:text-base md:text-lg border-2 shadow-[0_4px_0_0] transition-all origin-center touch-manipulation select-none ";

                                            if (showResult) {
                                                if (isCorrectAnswer) {
                                                    btnClass += "bg-emerald-500 border-emerald-600 text-white shadow-emerald-700 transform scale-[1.01] sm:scale-[1.02] z-10";
                                                } else if (isSelected) {
                                                    btnClass += "bg-rose-500 border-rose-600 text-white shadow-none translate-y-1 opacity-80";
                                                } else {
                                                    btnClass += "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-600 shadow-none opacity-50";
                                                }
                                            } else {
                                                btnClass += "bg-white dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-slate-200 dark:shadow-slate-950 active:shadow-[0_0px_0_0] active:translate-y-1 hover:border-honey-400 hover:text-honey-600 dark:hover:text-honey-400";
                                            }

                                            return (
                                                <button
                                                    key={index}
                                                    onClick={() => handleAnswer(option)}
                                                    disabled={showResult}
                                                    className={btnClass + (quizMode.endsWith('bn') || quizMode.startsWith('bn') ? ' font-bengali' : '')}
                                                >
                                                    <span className="flex-1 break-words">{option}</span>
                                                    {showResult && isCorrectAnswer && <span className="text-lg flex-shrink-0">💪</span>}
                                                    {showResult && isSelected && !isCorrectAnswer && <span className="text-lg flex-shrink-0">❌</span>}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Action Area (Next Button) */}
                                {showResult && (
                                    <ScrollReveal direction="up" delay={0}>
                                        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                                            <GlassButtonAction
                                                onClick={handleNext}
                                                icon={<ArrowRight aria-hidden />}
                                                iconPosition="end"
                                                className={`w-full min-h-[56px] inline-flex items-center justify-center gap-2 rounded-full px-6 text-white ${
                                                    selectedAnswer === questions[currentQuestion]?.correct
                                                        ? 'bg-emerald-600 hover:bg-emerald-500'
                                                        : 'bg-rose-600 hover:bg-rose-500'
                                                }`}
                                            >
                                                <span className="text-lg sm:text-xl font-bold">
                                                    {currentQuestion < questions.length - 1 ? 'Next Question' : 'View Results'}
                                                </span>
                                            </GlassButtonAction>
                                        </div>
                                    </ScrollReveal>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                )}
            </section>
        </div>
    );
}
