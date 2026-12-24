import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { ThemeContext } from './themeContext';
import type { Theme, ThemePreference } from './themeContext';

const STORAGE_KEY = 'sinalize-theme';
const SYSTEM_QUERY = '(prefers-color-scheme: dark)';

function readPreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'light';
  } catch {
    return 'light';
  }
}

function getSystemTheme(): Theme {
  return window.matchMedia(SYSTEM_QUERY).matches ? 'dark' : 'light';
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState(readPreference);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);
  const theme = preference === 'system' ? systemTheme : preference;

  useEffect(() => {
    const media = window.matchMedia(SYSTEM_QUERY);
    const onSystemChange = () => setSystemTheme(media.matches ? 'dark' : 'light');
    const onStorageChange = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        setPreference(readPreference());
      }
    };
    media.addEventListener('change', onSystemChange);
    window.addEventListener('storage', onStorageChange);
    onSystemChange();
    return () => {
      media.removeEventListener('change', onSystemChange);
      window.removeEventListener('storage', onStorageChange);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function updatePreference(nextPreference: ThemePreference) {
    const nextTheme = nextPreference === 'system' ? getSystemTheme() : nextPreference;
    if (nextPreference === 'system') setSystemTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    setPreference(nextPreference);
    try {
      localStorage.setItem(STORAGE_KEY, nextPreference);
    } catch {
      // A escolha continua disponível nesta sessão sem armazenamento.
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, preference, updatePreference }}>
      {children}
    </ThemeContext.Provider>
  );
}
