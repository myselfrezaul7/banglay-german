'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Sun, Moon, Flame, Zap, User } from 'lucide-react';
import GlassChromeLayer from '@/components/ui/GlassChromeLayer';

const navLinks = [
    { href: '/vocabulary', label: 'Vocabulary' },
    { href: '/grammar', label: 'Grammar' },
    { href: '/sentences', label: 'Sentences' },
    { href: '/sentence-builder', label: 'Builder' },
    { href: '/practice', label: 'Practice' },
    { href: '/leaderboard', label: 'Leaderboard' },
];

export default function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isHeaderVisible, setIsHeaderVisible] = useState(true);
    const [theme, setTheme] = useState('light');
    const { user } = useAuth();
    const pathname = usePathname();

    useEffect(() => {
        const saved = localStorage.getItem('theme') || 'light';
        setTheme(saved);
        if (saved === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }

        let lastY = 0;
        const handleScroll = () => {
            const currentY = Math.max(0, window.scrollY);
            setIsScrolled(currentY > 20);

            if (currentY <= 20) {
                setIsHeaderVisible(true);
            } else if (Math.abs(currentY - lastY) > 8) {
                if (currentY > lastY && currentY > 60) {
                    setIsHeaderVisible(false);
                } else if (currentY < lastY) {
                    setIsHeaderVisible(true);
                }
            }
            lastY = currentY;
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        if (newTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    };

    return (
        <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-out pt-[calc(0.5rem+env(safe-area-inset-top,0px))] ${isScrolled ? 'pb-2 md:pb-3' : 'pb-3 md:pb-5'} ${isHeaderVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
            <div className="max-w-7xl mx-auto px-3 sm:px-6">
                <div data-glass-host="" className={`flex items-center justify-between transition-all duration-300 rounded-2xl sm:rounded-[2rem] px-3.5 sm:px-6 h-14 sm:h-16 lg:h-20 ${isScrolled
                    ? 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-[20px] shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] border border-white/60 dark:border-slate-800/60'
                    : 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-md lg:bg-transparent lg:dark:bg-transparent lg:backdrop-blur-none border border-slate-200/50 dark:border-slate-800/50 lg:border-transparent lg:dark:border-transparent shadow-sm lg:shadow-none'
                    }`}>
                    <GlassChromeLayer />

                    {/* Logo Area */}
                    <Link href="/" className="flex items-center gap-2 sm:gap-3 relative group shrink-0">
                        <div className="relative w-11 h-11 lg:w-12 lg:h-12 rounded-lg sm:rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition-transform duration-300">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-indigo-50 dark:from-blue-900/40 dark:to-indigo-900/20 z-0"></div>
                            <Image
                                src="/logo.png"
                                alt="Banglay German Logo"
                                fill
                                sizes="(max-width: 768px) 36px, 48px"
                                priority
                                className="object-cover relative z-10"
                            />
                        </div>
                        <span className="text-base sm:text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white font-poppins tracking-tight flex items-center">
                            Banglay<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-teal-500">German</span>
                        </span>
                    </Link>

                    {/* Central Navigation (Desktop) */}
                    <nav className="hidden lg:flex items-center gap-1.5 bg-slate-100/50 dark:bg-slate-800/50 p-1.5 rounded-2xl backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50 shadow-inner">
                        {navLinks.map(link => {
                            const isActive = pathname?.startsWith(link.href);
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`relative inline-flex items-center min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 font-poppins overflow-hidden ${isActive
                                        ? 'text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-700 shadow-sm'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
                                        }`}
                                >
                                    {link.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Actions Area */}
                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition-all text-slate-600 dark:text-slate-400 border border-slate-200/50 dark:border-slate-700/50 shadow-sm touch-manipulation"
                            aria-label="Toggle theme"
                        >
                            {theme === 'dark' ? <Sun className="w-4 h-4 sm:w-5 sm:h-5" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
                        </button>

                        {/* User / Login */}
                        {user ? (
                            <>
                                {/* Mobile User Streak Badge */}
                                <Link href="/profile" className="flex lg:hidden items-center min-h-[44px] gap-1.5 pl-2.5 pr-1.5 py-1 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 shadow-sm active:scale-95 transition-all touch-manipulation">
                                    <div className="flex items-center gap-1 text-xs font-bold text-orange-500">
                                        <Flame className="w-3.5 h-3.5" />
                                        <span>{user.streak}</span>
                                    </div>
                                    <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center text-white text-[11px] font-bold shadow-inner">
                                        {(user?.name || 'U').charAt(0).toUpperCase()}
                                    </div>
                                </Link>

                                {/* Desktop User Badge */}
                                <Link href="/profile" className="hidden lg:flex items-center gap-4 pl-4 pr-2 py-1.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md hover:border-blue-200 dark:hover:border-blue-800 transition-all group">
                                    <div className="flex items-center gap-3 text-sm">
                                        <div className="flex items-center gap-1 text-orange-500 font-bold bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded-lg" title="Day Streak">
                                            <Flame className="w-4 h-4" />
                                            <span>{user.streak}</span>
                                        </div>
                                        <div className="flex items-center gap-1 text-yellow-500 font-bold bg-yellow-50 dark:bg-yellow-900/20 px-2 py-1 rounded-lg" title="Total XP">
                                            <Zap className="w-4 h-4 text-yellow-500" />
                                            <span>{user.xp}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-700 pl-3">
                                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 hidden xl:block">{(user?.name || 'User').split(' ')[0]}</span>
                                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center text-white shadow-inner group-hover:scale-110 transition-transform">
                                            <User className="w-5 h-5" />
                                        </div>
                                    </div>
                                </Link>
                            </>
                        ) : (
                            <Link href="/login" className="inline-flex items-center min-h-[44px] px-3.5 py-1.5 sm:px-5 sm:py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-bold active:scale-95 transition-all shadow-md font-poppins touch-manipulation">
                                Log in
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
