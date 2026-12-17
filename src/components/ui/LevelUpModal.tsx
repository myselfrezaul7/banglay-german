'use client';

import { motion, AnimatePresence } from 'framer-motion';
import GlassFrame from '@/components/ui/GlassFrame';
import GlassButtonAction from '@/components/ui/GlassButtonAction';
import { Trophy, ChevronRight } from 'lucide-react';
import { useEffect } from 'react';

interface LevelUpModalProps {
    isOpen: boolean;
    level: number;
    onClose: () => void;
}

export default function LevelUpModal({ isOpen, level, onClose }: LevelUpModalProps) {
    useEffect(() => {
        let animId: number;
        let isCancelled = false;

        if (isOpen) {
            document.body.style.overflow = 'hidden';
            // Haptic
            if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
                window.navigator.vibrate([50, 100, 150]);
            }
            
            const triggerConfetti = async () => {
                if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                const confetti = (await import('canvas-confetti')).default;
                const end = Date.now() + 2000;
                const colors = ['#fbbf24', '#f59e0b', '#d97706'];

                function frame() {
                    if (isCancelled) return;
                    confetti({
                        particleCount: 5,
                        angle: 60,
                        spread: 55,
                        origin: { x: 0 },
                        colors: colors
                    });
                    confetti({
                        particleCount: 5,
                        angle: 120,
                        spread: 55,
                        origin: { x: 1 },
                        colors: colors
                    });

                    if (Date.now() < end) {
                        animId = requestAnimationFrame(frame);
                    }
                }
                frame();
            };
            triggerConfetti();
        } else {
            document.body.style.overflow = '';
        }

        return () => {
            document.body.style.overflow = '';
            isCancelled = true;
            if (animId) cancelAnimationFrame(animId);
        };
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-md"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0, y: 30 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.8, opacity: 0, y: 30 }}
                        transition={{ type: "spring", bounce: 0.4, duration: 0.5 }}
                        className="relative w-full max-w-sm max-h-[90dvh] overflow-y-auto shadow-2xl my-auto"
                    >
                      <GlassFrame className="relative rounded-3xl sm:rounded-[2.5rem] bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/50 p-5 sm:p-8 text-center">
                        <div className="absolute inset-0 rounded-[inherit] bg-gradient-to-b from-amber-400/20 to-transparent pointer-events-none" />
                        
                        <motion.div 
                            initial={{ rotate: -180, scale: 0 }}
                            animate={{ rotate: 0, scale: 1 }}
                            transition={{ type: "spring", delay: 0.2, duration: 0.8 }}
                            className="relative w-20 h-20 sm:w-28 sm:h-28 mx-auto mb-4 sm:mb-6"
                        >
                            <div className="absolute inset-0 bg-amber-400 blur-xl opacity-40 rounded-full animate-pulse" />
                            <div className="relative w-full h-full bg-gradient-to-br from-amber-300 to-orange-500 rounded-full flex items-center justify-center shadow-lg border-4 border-white dark:border-slate-800">
                                <Trophy className="w-10 h-10 sm:w-14 sm:h-14 text-white" />
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-1.5 sm:mb-2">Level Up!</h2>
                            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mb-6 sm:mb-8 font-medium">You reached Level {level}. Keep up the amazing work!</p>

                            <GlassButtonAction
                                onClick={onClose}
                                icon={<ChevronRight aria-hidden />}
                                iconPosition="end"
                                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 hover:bg-amber-400 px-6 text-white"
                            >
                                <span className="text-base sm:text-lg font-bold">Continue</span>
                            </GlassButtonAction>
                        </motion.div>
                      </GlassFrame>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
