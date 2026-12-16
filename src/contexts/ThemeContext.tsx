'use client';

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';

/**
 * App-wide light/dark theme state.
 *
 * - Persists to `localStorage` under the legacy `'theme'` key (same key the old
 *   Header-only toggle used, so existing users keep their choice).
 * - Toggles the `.dark` class + `color-scheme` on `<html>`; a tiny inline
 *   script in `src/app/layout.tsx` applies the saved class before first paint
 *   so dark users never see a light flash.
 * - Uses the View Transitions API for a soft circular reveal from the toggle
 *   when supported (and motion is allowed), falling back to an instant swap.
 */

export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';

interface ThemeOrigin {
    x: number;
    y: number;
}

interface ThemeContextValue {
    theme: Theme;
    setTheme: (theme: Theme, origin?: ThemeOrigin) => void;
    toggleTheme: (origin?: ThemeOrigin) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

type ViewTransitionDocument = Document & {
    startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

const THEME_COLOR: Record<Theme, string> = {
    light: '#fbf7f0',
    dark: '#191411',
};

function applyTheme(theme: Theme) {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    root.dataset.theme = theme;
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
        meta.content = THEME_COLOR[theme];
    });
}

function applyThemeAnimated(theme: Theme, origin?: ThemeOrigin) {
    if (typeof document === 'undefined') return;
    const doc = document as ViewTransitionDocument;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const already = document.documentElement.classList.contains('dark') === (theme === 'dark');

    if (already) return;

    if (reduce || typeof doc.startViewTransition !== 'function') {
        applyTheme(theme);
        return;
    }

    const root = document.documentElement;
    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? window.innerHeight / 2;
    const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
    );
    root.style.setProperty('--vt-x', `${x}px`);
    root.style.setProperty('--vt-y', `${y}px`);
    root.style.setProperty('--vt-r', `${radius}px`);

    try {
        const transition = doc.startViewTransition(() => applyTheme(theme));
        transition.finished.finally(() => {
            root.style.removeProperty('--vt-x');
            root.style.removeProperty('--vt-y');
            root.style.removeProperty('--vt-r');
        });
    } catch {
        applyTheme(theme);
    }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<Theme>('light');

    useEffect(() => {
        let saved: Theme = 'light';
        try {
            saved = window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
        } catch {
            // Private mode / blocked storage: keep the light default.
        }
        setThemeState(saved);
        applyTheme(saved);

        const onStorage = (event: StorageEvent) => {
            if (event.key !== THEME_STORAGE_KEY) return;
            const next: Theme = event.newValue === 'dark' ? 'dark' : 'light';
            setThemeState(next);
            applyTheme(next);
        };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);

    const setTheme = useCallback((next: Theme, origin?: ThemeOrigin) => {
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
            // Storage unavailable: still switch for this session.
        }
        setThemeState(next);
        applyThemeAnimated(next, origin);
    }, []);

    const toggleTheme = useCallback(
        (origin?: ThemeOrigin) => {
            setTheme(theme === 'dark' ? 'light' : 'dark', origin);
        },
        [setTheme, theme],
    );

    const value = useMemo<ThemeContextValue>(
        () => ({ theme, setTheme, toggleTheme }),
        [theme, setTheme, toggleTheme],
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used inside <ThemeProvider>');
    }
    return context;
}
