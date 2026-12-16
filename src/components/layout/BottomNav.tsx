'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, Target, User, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import GlassChromeLayer from '@/components/ui/GlassChromeLayer';

export default function BottomNav() {
    const pathname = usePathname();

    const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);

    const navItems = [
        { href: '/', label: 'Home', icon: Home },
        { href: '/vocabulary', label: 'Learn', icon: BookOpen },
        { href: '/practice', label: 'Practice', icon: Target },
        { href: '/leaderboard', label: 'Top', icon: Trophy },
        { href: '/profile', label: 'Profile', icon: User },
    ];

    return (
        <div className="fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] left-1/2 -translate-x-1/2 w-[calc(100vw-1.5rem)] max-w-[390px] z-50 lg:hidden pointer-events-none will-change-transform">
            <div data-glass-host="" className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/60 dark:border-slate-700/60 rounded-full shadow-2xl shadow-honey-900/15 pointer-events-auto px-1.5 py-1.5 w-full">
                <GlassChromeLayer />
                <div className="flex justify-between items-center h-13 gap-0.5">
                    {navItems.map((item) => {
                        const active = isActive(item.href);
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-label={item.label}
                                aria-current={active ? 'page' : undefined}
                                onClick={() => {
                                    if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
                                        window.navigator.vibrate(30);
                                    }
                                }}
                                className={`relative flex-1 min-w-0 max-w-[64px] flex flex-col items-center justify-center h-full rounded-full transition-colors duration-200 py-1 ${active
                                    ? 'text-honey-600 dark:text-honey-400 font-bold'
                                    : 'text-slate-400 hover:text-slate-600 dark:text-slate-400 dark:hover:text-slate-200'
                                    }`}
                            >
                                <Icon className={`w-5 h-5 mb-0.5 transition-transform duration-200 ${active ? 'scale-110 -translate-y-0.5' : ''}`} strokeWidth={active ? 2.5 : 2} />
                                <span className={`text-[10px] font-semibold tracking-tight truncate max-w-full transition-all ${active ? 'opacity-100' : 'opacity-70'}`}>{item.label}</span>
                                
                                {active && (
                                    <motion.div
                                        layoutId="activeTabBadge"
                                        className="absolute -bottom-0.5 w-1 h-1 bg-honey-600 dark:bg-honey-400 rounded-full"
                                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                    />
                                )}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
