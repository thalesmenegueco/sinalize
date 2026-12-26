import { Link } from 'react-router-dom'
import { useTheme } from '../theme/themeContext'
import type { ThemePreference } from '../theme/themeContext'

const THEME_LABELS: Record<ThemePreference, string> = {
    system: 'Automático',
    light: 'Claro',
    dark: 'Escuro',
};

function ThemeIcon({ preference }: { preference: ThemePreference }) {
    return (
        <svg aria-hidden="true" className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            {preference === 'system' ? (
                <>
                    <rect x="3" y="4" width="18" height="13" rx="2" />
                    <path d="M12 17v4m-4 0h8" />
                </>
            ) : preference === 'light' ? (
                <>
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3-1.42 1.42" />
                </>
            ) : (
                <path d="M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z" />
            )}
        </svg>
    );
}

function Header() {
    const { theme, preference, updatePreference } = useTheme();

    return (
        <header className="site-header bg-surface shadow-[0_2px_4px_rgba(0,0,0,0.02)] grid grid-cols-[minmax(0,1fr)_auto] min-[22.5rem]:grid-cols-[minmax(2.75rem,1fr)_minmax(0,auto)_minmax(2.75rem,1fr)] items-center gap-2 px-3 sm:px-6 py-3 sm:py-5 border-b border-edge-subtle">
            <Link to="/" className="site-logo col-start-1 justify-self-start min-[22.5rem]:col-start-2 min-[22.5rem]:justify-self-center min-h-11 min-w-0 max-w-full flex items-center justify-center gap-2 no-underline text-2xl sm:text-3xl font-extrabold text-brand-logo tracking-[-0.5px] leading-tight" aria-label="Sinalize! — Início">
                <span className="shrink-0" aria-hidden="true">🤟</span>
                <span className="min-w-0 wrap-anywhere">Sinalize!</span>
            </Link>
            <label
                className="theme-control relative col-start-2 min-[22.5rem]:col-start-3 justify-self-end flex min-h-11 min-w-11 max-w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-edge bg-surface px-2 sm:px-3 py-2 text-brand hover:bg-brand-soft hover:border-brand focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-brand transition-colors duration-200 motion-reduce:transition-none"
            >
                <ThemeIcon preference={preference} />
                <span aria-hidden="true" className="hidden sm:inline min-w-0 wrap-anywhere text-sm font-medium">{THEME_LABELS[preference]}</span>
                <svg aria-hidden="true" className="hidden h-4 w-4 shrink-0 sm:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 9 6 6 6-6" />
                </svg>
                <select
                    aria-label="Tema de aparência"
                    title={`Tema: ${THEME_LABELS[preference]}${preference === 'system' ? ` (${THEME_LABELS[theme]})` : ''}`}
                    value={preference}
                    onChange={(event) => updatePreference(event.target.value as ThemePreference)}
                    className="absolute inset-0 h-full w-full cursor-pointer text-base opacity-0"
                >
                    <option value="light">Claro</option>
                    <option value="dark">Escuro</option>
                    <option value="system">Automático</option>
                </select>
            </label>
        </header>
    );
}

export default Header;
