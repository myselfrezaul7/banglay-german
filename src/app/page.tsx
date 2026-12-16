'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useMotionTemplate } from 'framer-motion';
import { allWords, a1Words, a2Words, b1Words, b2Words } from '@/data/vocabulary';
import { Word } from '@/types';
import ScrollReveal from '@/components/animations/ScrollReveal';
import GlassFrame from '@/components/ui/GlassFrame';
import GlassButtonLink from '@/components/ui/GlassButtonLink';
import TextReveal from '@/components/animations/TextReveal';
import { useAuth } from '@/contexts/AuthContext';

import { PlayCircle, Bookmark, ArrowRight, BookOpen, Award, Zap, Puzzle, Globe, Volume2, MessageSquare, Flame } from 'lucide-react';

const levels = [
  { level: 'A1', title: 'Beginner', titleBn: 'প্রাথমিক', words: a1Words.length, colorFrom: 'from-emerald-400', colorTo: 'to-teal-500', href: '/vocabulary/a1', progress: 0 },
  { level: 'A2', title: 'Elementary', titleBn: 'প্রাথমিক+', words: a2Words.length, colorFrom: 'from-blue-400', colorTo: 'to-indigo-500', href: '/vocabulary/a2', progress: 0 },
  { level: 'B1', title: 'Intermediate', titleBn: 'মধ্যম', words: b1Words.length, colorFrom: 'from-orange-400', colorTo: 'to-rose-500', href: '/vocabulary/b1', progress: 0 },
  { level: 'B2', title: 'Upper Int.', titleBn: 'উচ্চ মধ্যম', words: b2Words.length, colorFrom: 'from-purple-400', colorTo: 'to-pink-500', href: '/vocabulary/b2', progress: 0 },
];

export default function HomePage() {
  const { user, toggleFavorite } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [wordOfDay, setWordOfDay] = useState<Word | null>(null);
  const [isWordFlipped, setIsWordFlipped] = useState(false);

  const speakWord = (text: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'de-DE';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    setMounted(true);
    const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
    const wordIndex = dayOfYear % allWords.length;
    setWordOfDay(allWords[wordIndex] || allWords[0]);
  }, []);

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 transition-opacity duration-500 overflow-hidden ${mounted ? 'opacity-100' : 'opacity-0'}`}>

      {/* Hero Section: Split Layout with Dynamic Aesthetics */}
      <section className="relative px-4 sm:px-6 pt-6 sm:pt-16 md:pt-28 pb-12 sm:pb-16 md:pb-28 max-w-7xl mx-auto">
        <div aria-hidden className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(196,126,46,0.22)_0%,rgba(196,126,46,0)_70%)] pointer-events-none"></div>
        <div aria-hidden className="absolute top-40 left-0 -ml-20 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.20)_0%,rgba(16,185,129,0)_70%)] pointer-events-none"></div>

        <div className="max-w-4xl mx-auto relative z-10 text-center">
          {/* Central Text Content */}
          <div>
            <div className="inline-flex items-center gap-2 mb-4 sm:mb-6 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-honey-100 dark:bg-honey-900/40 text-honey-700 dark:text-honey-300 text-xs sm:text-sm font-bold tracking-wide border border-honey-200 dark:border-honey-800">
              <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>ফ্রিতে জার্মান শিখুন • Free German Course</span>
            </div>
            <h1 className="text-3xl sm:text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white mb-4 sm:mb-6 leading-[1.15] sm:leading-[1.1] tracking-tight font-display drop-shadow-sm">
              <TextReveal text="Master German" /> <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-honey-600 to-copper-400">
                <TextReveal text="Effortlessly." delay={0.4} />
              </span>
            </h1>
            <ScrollReveal delay={0.2} direction="up">
              <p className="text-base sm:text-xl text-slate-600 dark:text-slate-300 mb-6 sm:mb-10 max-w-xl mx-auto leading-relaxed font-inter">
                একদম ফ্রি, ওপেন-সোর্স প্ল্যাটফর্ম - সহজ <span className="text-slate-900 dark:text-white font-semibold">ইংরেজি</span> ব্যাখ্যা আর <span className="text-slate-900 dark:text-white font-semibold font-bengali">বাংলা</span> অর্থ সহ জার্মান শিখুন।
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch sm:items-center max-w-xs sm:max-w-none mx-auto">
                <GlassButtonLink
                  href="/vocabulary/a1"
                  className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] whitespace-nowrap px-6 sm:px-8 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl transition-colors hover:bg-honey-600 dark:hover:bg-honey-500 dark:hover:text-white touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c47e2e] focus-visible:ring-offset-2 [&_svg]:size-[18px] [&_svg]:shrink-0"
                  icon={<ArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden />}
                >
                  <span className="font-bengali text-base sm:text-lg font-bold leading-relaxed tracking-normal py-1">A1 শুরু করুন</span>
                </GlassButtonLink>
                <Link href="/practice" className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-bold text-base sm:text-lg hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:border-honey-500/50 transition-all hover:scale-105 active:scale-95">
                  <Zap className="w-5 h-5 text-orange-500" />
                  <span>কুইজ দিন</span>
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Stats Ribbon */}
      <ScrollReveal direction="up" delay={0.4}>
        <section className="border-y border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg">
          <div className="max-w-7xl mx-auto py-6 sm:py-8 lg:py-10 grid grid-cols-3 md:flex md:flex-wrap justify-items-center md:justify-between gap-2 sm:gap-6 md:gap-8 px-4 sm:px-10">
            {user ? (
              <>
                <div className="flex flex-col md:flex-row items-center md:items-start gap-1.5 sm:gap-3 text-center md:text-left w-full md:w-auto justify-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm border border-emerald-200 dark:border-emerald-800/50"><BookOpen className="w-4 h-4 sm:w-6 sm:h-6" /></div>
                  <div>
                    <div className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white">{user.learnedWords.length}</div>
                    <div className="text-[9px] sm:text-xs md:text-sm text-slate-500 dark:text-slate-400 font-bold tracking-wider sm:tracking-widest uppercase">Learned</div>
                  </div>
                </div>
                <div className="flex flex-col md:flex-row items-center md:items-start gap-1.5 sm:gap-3 text-center md:text-left w-full md:w-auto justify-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400 shadow-sm border border-orange-200 dark:border-orange-800/50"><Flame className="w-4 h-4 sm:w-6 sm:h-6" /></div>
                  <div>
                    <div className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white">{user.streak} Days</div>
                    <div className="text-[9px] sm:text-xs md:text-sm text-slate-500 dark:text-slate-400 font-bold tracking-wider sm:tracking-widest uppercase">Streak</div>
                  </div>
                </div>
                <div className="flex flex-col md:flex-row items-center md:items-start gap-1.5 sm:gap-3 text-center md:text-left w-full md:w-auto justify-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-sm border border-purple-200 dark:border-purple-800/50"><Award className="w-4 h-4 sm:w-6 sm:h-6" /></div>
                  <div>
                    <div className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white">{user.xp}</div>
                    <div className="text-[9px] sm:text-xs md:text-sm text-slate-500 dark:text-slate-400 font-bold tracking-wider sm:tracking-widest uppercase">XP Points</div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col md:flex-row items-center md:items-start gap-1.5 sm:gap-3 text-center md:text-left w-full md:w-auto justify-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm border border-emerald-200 dark:border-emerald-800/50"><BookOpen className="w-4 h-4 sm:w-6 sm:h-6" /></div>
                  <div>
                    <div className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white">5,000+</div>
                    <div className="text-[9px] sm:text-xs md:text-sm text-slate-500 dark:text-slate-400 font-bold tracking-wider sm:tracking-widest uppercase">Words</div>
                  </div>
                </div>
                <div className="flex flex-col md:flex-row items-center md:items-start gap-1.5 sm:gap-3 text-center md:text-left w-full md:w-auto justify-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-honey-100 dark:bg-honey-900/30 flex items-center justify-center text-honey-600 dark:text-honey-400 shadow-sm border border-honey-200 dark:border-honey-800/50"><Award className="w-4 h-4 sm:w-6 sm:h-6" /></div>
                  <div>
                    <div className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white">A1-B2</div>
                    <div className="text-[9px] sm:text-xs md:text-sm text-slate-500 dark:text-slate-400 font-bold tracking-wider sm:tracking-widest uppercase">Levels</div>
                  </div>
                </div>
                <div className="flex flex-col md:flex-row items-center md:items-start gap-1.5 sm:gap-3 text-center md:text-left w-full md:w-auto justify-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-sm border border-purple-200 dark:border-purple-800/50"><Puzzle className="w-4 h-4 sm:w-6 sm:h-6" /></div>
                  <div>
                    <div className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white">100%</div>
                    <div className="text-[9px] sm:text-xs md:text-sm text-slate-500 dark:text-slate-400 font-bold tracking-wider sm:tracking-widest uppercase">Free</div>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      </ScrollReveal>

      {/* Main Grid: Features & Levels */}
      <section className="px-4 sm:px-6 py-12 sm:py-20 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">

          {/* Interactive Word of the Day (Left Large) */}
          <div className="lg:col-span-5 relative group">
            <GlassFrame className="relative w-full min-h-[340px] sm:min-h-[360px] md:h-[420px] rounded-3xl sm:rounded-[2.5rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl">
              <AnimatePresence mode="wait">
                {!isWordFlipped ? (
                  <motion.div
                    key="front"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    onClick={() => setIsWordFlipped(true)}
                    className="absolute inset-[6px] bg-white dark:bg-slate-900 rounded-[18px] sm:rounded-[34px] p-5 sm:p-8 border border-slate-200 dark:border-slate-800 flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4 sm:mb-6">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-full text-xs font-bold font-bengali border border-rose-100 dark:border-rose-900/30">
                          আজকের শব্দ
                        </div>
                        <button onClick={() => setIsWordFlipped(true)} className="w-11 h-11 grid place-items-center bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors text-slate-600 dark:text-slate-400 active:scale-90 touch-manipulation" aria-label="Flip card">
                          <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                      </div>

                      {wordOfDay ? (
                        <div className="space-y-3 sm:space-y-4">
                          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 dark:text-white leading-tight break-words hyphens-auto">{wordOfDay.german}</h2>
                          <div className="space-y-1">
                            <p className="text-xl sm:text-2xl text-slate-600 dark:text-slate-300 font-medium">{wordOfDay.english}</p>
                            <p className="text-lg sm:text-xl text-slate-500 dark:text-slate-400 font-bengali font-medium leading-relaxed">{wordOfDay.bangla}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="animate-pulse space-y-4">
                          <div className="h-12 w-48 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
                          <div className="h-8 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                          <div className="h-6 w-40 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 pt-4 sm:pt-6 border-t border-slate-100 dark:border-slate-800">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (wordOfDay) speakWord(wordOfDay.german);
                        }}
                        className="flex-1 flex items-center justify-center gap-2 py-3 bg-honey-50 dark:bg-honey-900/20 text-honey-600 dark:text-honey-400 rounded-xl font-semibold hover:bg-honey-100 dark:hover:bg-honey-900/40 transition-colors active:scale-[0.98] min-h-[44px] touch-manipulation"
                      >
                        <Volume2 className="w-5 h-5" /> <span>Listen</span>
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (wordOfDay) toggleFavorite(wordOfDay.id);
                        }}
                        aria-label={user?.favorites?.includes(wordOfDay?.id || '') ? 'Remove from favorites' : 'Add to favorites'}
                        className={`flex items-center justify-center w-12 h-12 rounded-xl transition-colors active:scale-95 touch-manipulation min-w-[44px] min-h-[44px] ${
                          wordOfDay && user?.favorites?.includes(wordOfDay.id)
                            ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-500 border border-amber-300 dark:border-amber-700'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-honey-500'
                        }`}
                      >
                        <Bookmark className={`w-5 h-5 ${wordOfDay && user?.favorites?.includes(wordOfDay.id) ? 'fill-amber-500' : ''}`} />
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="back"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    onClick={() => setIsWordFlipped(false)}
                    className="absolute inset-[6px] bg-gradient-to-br from-honey-600 to-copper-500 rounded-[18px] sm:rounded-[34px] p-5 sm:p-8 flex flex-col items-center justify-center text-center text-white cursor-pointer"
                  >
                    <div className="bg-white/20 p-3 sm:p-4 rounded-full mb-4 sm:mb-6 backdrop-blur-sm">
                      <PlayCircle className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold mb-2 sm:mb-4 font-poppins">Practice Makes Perfect</h3>
                    <p className="text-honey-50 mb-6 sm:mb-8 max-w-[250px] text-sm sm:text-base leading-relaxed">Hear the native pronunciation and practice speaking out loud.</p>
                    <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsWordFlipped(false);
                        }} 
                        className="px-6 py-3 bg-white text-honey-600 rounded-xl font-bold hover:bg-honey-50 transition-colors shadow-lg active:scale-95 touch-manipulation"
                    >
                      Back to Word
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </GlassFrame>
          </div>

          {/* Quick Links Grid & Levels (Right Large) */}
          <div className="lg:col-span-7 flex flex-col gap-6">

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* Sentence Builder */}
              <SpotlightCard href="/sentence-builder" activeColor="rgba(196, 126, 46, 0.16)">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Puzzle className="w-24 h-24 text-honey-500 transform rotate-12 group-hover:rotate-0 transition-transform duration-500" />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-honey-100 dark:bg-honey-900/50 rounded-2xl flex items-center justify-center text-honey-600 dark:text-honey-400 mb-4 sm:mb-6 group-hover:scale-110 transition-transform relative z-10 shadow-sm"><Puzzle className="w-6 h-6 sm:w-7 sm:h-7" /></div>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-2 relative z-10">Sentence Builder</h3>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed relative z-10 max-w-[220px] text-sm sm:text-base">Practice grammar interactively by arranging blocks.</p>
              </SpotlightCard>

              {/* Speed Quiz */}
              <SpotlightCard href="/practice" activeColor="rgba(249, 115, 22, 0.15)">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Zap className="w-24 h-24 text-orange-500 transform -rotate-12 group-hover:rotate-0 transition-transform duration-500" />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-orange-100 dark:bg-orange-900/50 rounded-2xl flex items-center justify-center text-orange-600 dark:text-orange-400 mb-4 sm:mb-6 group-hover:scale-110 transition-transform relative z-10 shadow-sm"><Zap className="w-6 h-6 sm:w-7 sm:h-7" /></div>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-2 relative z-10">Speed Quiz</h3>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed relative z-10 max-w-[220px] text-sm sm:text-base">Test your vocabulary recall speed and accuracy.</p>
              </SpotlightCard>
            </div>

            {/* Course Levels Upgrade */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl sm:rounded-[2rem] p-5 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/20 dark:shadow-none flex-1">
              <div className="flex items-center justify-between mb-6 sm:mb-8">
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-poppins">Language Levels</h3>
                <span className="text-xs sm:text-sm font-semibold text-honey-600 dark:text-honey-400 bg-honey-50 dark:bg-honey-900/30 px-3 py-1 rounded-full">CEFR Standard</span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {levels.map((level) => {
                  const list = level.level === 'A1' ? a1Words : level.level === 'A2' ? a2Words : level.level === 'B1' ? b1Words : b2Words;
                  const learnedCount = user?.learnedWords ? user.learnedWords.filter(id => list.some(w => w.id === id)).length : 0;
                  const realProgress = list.length > 0 ? Math.round((learnedCount / list.length) * 100) : 0;

                  return (
                    <GlassFrame key={level.level} className="relative h-full rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 transition-all duration-300 hover:-translate-y-1 hover:border-transparent">
                    <Link href={level.href} className="group relative block h-full overflow-hidden rounded-2xl p-3.5 sm:p-5">
                      {/* Hover Gradient Background */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${level.colorFrom} ${level.colorTo} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>

                      <div className="relative z-10">
                        <div className="flex justify-between items-start mb-3 sm:mb-4">
                          <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${level.colorFrom} ${level.colorTo} flex items-center justify-center text-white text-lg sm:text-xl font-black shadow-md transform group-hover:scale-110 transition-transform duration-300`}>
                            {level.level}
                          </div>
                          <div className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">
                            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all duration-300" />
                          </div>
                        </div>

                        <div className="font-bold text-slate-800 dark:text-white text-sm sm:text-lg mb-0.5">{level.title}</div>
                        <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-bengali mb-3 sm:mb-4 leading-relaxed">{level.titleBn}</div>

                        {/* Real Progress UI */}
                        <div>
                          <div className="flex justify-between text-[11px] sm:text-xs font-semibold mb-1.5">
                            <span className="text-slate-400">Progress</span>
                            <span className="text-slate-600 dark:text-slate-300">{realProgress}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700/50 rounded-full overflow-hidden">
                            <div className={`h-full bg-gradient-to-r ${level.colorFrom} ${level.colorTo} rounded-full`} style={{ width: `${realProgress}%` }}></div>
                          </div>
                        </div>
                      </div>
                    </Link>
                    </GlassFrame>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-24 bg-gradient-to-b from-transparent to-slate-100 dark:to-slate-900/50 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-6 relative z-10">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-8 font-display text-slate-900 dark:text-white drop-shadow-sm">Ready to start your journey?</h2>
          <p className="text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">Join thousands of learners mastering German with our simplified, dual-language approach. No hidden fees, ever.</p>
          <Link href="/login" className="group relative inline-flex items-center justify-center px-10 py-5 bg-honey-600 text-white rounded-2xl font-bold text-xl overflow-hidden shadow-2xl shadow-honey-600/30 hover:scale-105 active:scale-95 transition-all">
            <span className="relative z-10">Create Free Account</span>
            <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-honey-600 to-copper-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"></div>
          </Link>
        </div>
      </section>

    </div>
  );
}

function SpotlightCard({ children, href, activeColor }: { children: React.ReactNode, href: string, activeColor: string }) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <GlassFrame className="relative h-full rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/20 dark:shadow-none transition-transform duration-300 hover:-translate-y-1">
      <Link href={href} onMouseMove={handleMouseMove} className="group relative block h-full overflow-hidden rounded-[2rem] z-10">
        <motion.div
          className="pointer-events-none absolute -inset-px rounded-[2rem] opacity-0 transition duration-300 group-hover:opacity-100 z-0"
          style={{
            background: useMotionTemplate`
              radial-gradient(
                400px circle at ${mouseX}px ${mouseY}px,
                ${activeColor},
                transparent 80%
              )
            `,
          }}
        />
        <div className="relative h-full p-5 md:p-8 bg-transparent z-10">
          {children}
        </div>
      </Link>
    </GlassFrame>
  );
}
