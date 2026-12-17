'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Flame, User, Search, LogOut, TrendingUp } from 'lucide-react';
import { useDeferredGlassMount, useGlassAllowed } from '@/lib/glass-preference';
import GlassChromeLayer from '@/components/ui/GlassChromeLayer';
import MagicThemeToggle from '@/components/ui/MagicThemeToggle';
import GlobalSearchPalette, { prefetchGlassSearch } from '@/components/ui/GlobalSearchPalette';
import GlassDropdownMenu, { type GlassMenuItemDef } from '@/components/ui/GlassDropdownMenu';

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
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [shortcutLabel, setShortcutLabel] = useState('Ctrl K');
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const router = useRouter();
    const glassAllowed = useGlassAllowed();
    const glassReady = useDeferredGlassMount();
    const closeSearch = useCallback(() => setIsSearchOpen(false), []);

    const accountMenuItems: GlassMenuItemDef[] = user
        ? [
              {
                  id: 'profile',
                  label: 'Profile',
                  description: 'Your learning hub',
                  icon: <User aria-hidden />,
                  onSelect: () => router.push('/profile'),
              },
              {
                  id: 'progress',
                  label: 'Progress',
                  description: 'Streaks and level mastery',
                  icon: <TrendingUp aria-hidden />,
                  onSelect: () => router.push('/progress'),
              },
              {
                  id: 'signout',
                  label: 'Sign out',
                  icon: <LogOut aria-hidden />,
                  destructive: true,
                  separatorBefore: true,
                  onSelect: () => {
                      void logout();
                  },
              },
          ]
        : [];

    const accountHeader = user ? (
        <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-honey-500 to-copper-400 text-sm font-bold text-white shadow-inner">
                {(user.name || 'U').charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0">
                <span className="block truncate font-semibold text-neutral-900 dark:text-white">{user.name || 'Learner'}</span>
                <span className="block truncate text-xs font-normal opacity-60">{user.email || 'Banglay German'}</span>
            </span>
        </div>
    ) : null;

    const accountFooter = user ? (
        <span className="font-medium opacity-70">
            {user.streak} day streak · {user.xp} XP
        </span>
    ) : null;

    useEffect(() => {
        setShortcutLabel(/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent) ? '⌘K' : 'Ctrl K');
    }, []);

    // Warm the lazy GlassSearch chunk after idle, glass-capable devices only.
    useEffect(() => {
        if (glassReady) prefetchGlassSearch();
    }, [glassReady]);

    // Ctrl/⌘K summons the global search palette from anywhere.
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                setIsSearchOpen(true);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    useEffect(() => {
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

    return (
        <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-out pt-[calc(0.5rem+env(safe-area-inset-top,0px))] ${isScrolled ? 'pb-2 md:pb-3' : 'pb-3 md:pb-5'} ${isHeaderVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
            <div className="max-w-7xl mx-auto px-3 sm:px-6">
                <div data-glass-host="" className={`flex items-center justify-between transition-all duration-300 rounded-2xl sm:rounded-[2rem] px-3 sm:px-5 lg:px-4 xl:px-5 h-14 sm:h-16 lg:h-20 ${isScrolled
                    ? 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-[20px] shadow-[0_8px_30px_rgb(60,42,26,0.08)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.35)] border border-white/60 dark:border-slate-800/60'
                    : 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-md lg:bg-transparent lg:dark:bg-transparent lg:backdrop-blur-none border border-slate-200/50 dark:border-slate-800/50 lg:border-transparent lg:dark:border-transparent shadow-sm lg:shadow-none'
                    }`}>
                    <GlassChromeLayer />

                    {/* Logo Area */}
                    <Link href="/" aria-label="Banglay German home" className="flex items-center gap-2 sm:gap-3 relative group shrink-0">
                        <div className="relative w-11 h-11 lg:w-12 lg:h-12 rounded-lg sm:rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition-transform duration-300">
                            <div className="absolute inset-0 bg-gradient-to-br from-honey-100 to-copper-50 dark:from-honey-900/40 dark:to-copper-900/20 z-0"></div>
                            <Image
                                src="/logo.png"
                                alt="Banglay German Logo"
                                fill
                                sizes="(max-width: 768px) 36px, 48px"
                                priority
                                className="object-cover relative z-10"
                            />
                        </div>
                        {/* Wordmark hides below sm (theme switch + actions fit 320px) and at lg (icon-only logo leaves room for the six-link nav + search trigger at 1024px). */}
                        <span className="hidden sm:flex lg:hidden xl:flex text-xl font-extrabold text-slate-900 dark:text-white font-poppins tracking-tight items-center">
                            Banglay<span className="text-transparent bg-clip-text bg-gradient-to-r from-honey-600 to-copper-500">German</span>
                        </span>
                    </Link>

                    {/* Central Navigation (Desktop) */}
                    <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 bg-slate-100/50 dark:bg-slate-800/50 p-1 xl:p-1.5 rounded-2xl backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50 shadow-inner">
                        {navLinks.map(link => {
                            const isActive = pathname?.startsWith(link.href);
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`relative inline-flex items-center min-h-[44px] px-2 xl:px-3 py-2 rounded-xl text-[13px] xl:text-sm font-semibold transition-all duration-300 font-poppins whitespace-nowrap ${isActive
                                        ? 'text-honey-700 dark:text-honey-300 bg-white dark:bg-slate-700 shadow-sm'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
                                        }`}
                                >
                                    {link.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Actions Area */}
                    <div className="flex items-center gap-1.5 sm:gap-2 xl:gap-3 shrink-0">
                        <button
                            type="button"
                            onClick={() => setIsSearchOpen(true)}
                            aria-label="Search Banglay German"
                            aria-haspopup="dialog"
                            aria-keyshortcuts="Control+K Meta+K"
                            className="glass-control h-11 w-11 px-0 sm:w-auto sm:px-4"
                        >
                            <Search aria-hidden />
                            <span className="hidden sm:inline">Search</span>
                            <kbd className="ml-0.5 hidden items-center rounded-md border border-black/10 bg-white/60 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-neutral-500 xl:inline-flex dark:border-white/15 dark:bg-white/10 dark:text-neutral-300">
                                {shortcutLabel}
                            </kbd>
                        </button>

                        <MagicThemeToggle />

                        {/* User / Login */}
                        {user ? (
                            <>
                                {/* Mobile / tablet compact streak chip -> account menu */}
                                <GlassDropdownMenu
                                    ariaLabel={`${user.name || 'User'} account menu, ${user.streak} day streak`}
                                    trigger={
                                        <>
                                            <span className="flex items-center gap-1 text-xs font-bold text-orange-500">
                                                <Flame aria-hidden />
                                                <span>{user.streak}</span>
                                            </span>
                                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-honey-500 to-copper-400 text-[11px] font-bold text-white shadow-inner">
                                                {(user.name || 'U').charAt(0).toUpperCase()}
                                            </span>
                                        </>
                                    }
                                    triggerClassName="lg:hidden! gap-1.5! px-2.5! py-0!"
                                    items={accountMenuItems}
                                    header={accountHeader}
                                    footer={accountFooter}
                                    align="end"
                                />

                                {/* Desktop account chip — compact 44px icon trigger at every desktop width so the labeled search trigger + kbd hint fit alongside the nav inside the 1280px pill. */}
                                <GlassDropdownMenu
                                    ariaLabel={`Open account menu — ${user.name || 'User'}, ${user.streak} day streak, ${user.xp} XP`}
                                    trigger={
                                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-honey-500 to-copper-400 text-white shadow-inner">
                                            <User className="size-5!" aria-hidden />
                                        </span>
                                    }
                                    triggerClassName="max-lg:hidden! w-11! p-0! gap-0!"
                                    items={accountMenuItems}
                                    header={accountHeader}
                                    footer={accountFooter}
                                    align="end"
                                />
                            </>
                        ) : (
                            <Link href="/login" className="glass-control-primary px-3.5 sm:px-5 text-xs sm:text-sm font-bold font-poppins">
                                Log in
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {isSearchOpen && <GlobalSearchPalette onClose={closeSearch} glassAllowed={glassAllowed} />}
        </header>
    );
}
