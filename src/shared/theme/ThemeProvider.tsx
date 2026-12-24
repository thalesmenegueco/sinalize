import { useEffect, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { ThemeContext } from './themeContext';
import type { Theme, ThemePreference } from './themeContext';

const STORAGE_KEY = 'sinalize-theme';
const SYSTEM_QUERY = '(prefers-color-scheme: dark)';
const PREFERENCE_EVENT = 'sinalize:theme-change';

// Mantém a escolha nesta sessão mesmo quando localStorage está indisponível.
let sessionPreference: ThemePreference | null = null;

function readPreference(): ThemePreference {
  if (sessionPreference !== null) return sessionPreference;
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

function subscribePreference(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      sessionPreference = null;
      onChange();
    }
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(PREFERENCE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(PREFERENCE_EVENT, onChange);
  };
}

function subscribeSystemTheme(onChange: () => void) {
  const media = window.matchMedia(SYSTEM_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

const defaultTheme = (): 'light' => 'light';

export default function ThemeProvider({ children }: { children: ReactNode }) {
  // O snapshot do servidor e o primeiro render da hidratação precisam
  // coincidir; depois, o React sincroniza com a preferência do navegador.
  const preference = useSyncExternalStore(subscribePreference, readPreference, defaultTheme);
  const systemTheme = useSyncExternalStore(subscribeSystemTheme, getSystemTheme, defaultTheme);
  const theme = preference === 'system' ? systemTheme : preference;

  useEffect(() => {
    // Durante a hidratação, respeita a cor já aplicada pelo script do head,
    // em vez de sobrescrevê-la momentaneamente com o snapshot claro.
    const saved = readPreference();
    document.documentElement.dataset.theme = saved === 'system' ? getSystemTheme() : saved;
  }, [preference, systemTheme]);

  function updatePreference(nextPreference: ThemePreference) {
    sessionPreference = nextPreference;
    document.documentElement.dataset.theme = nextPreference === 'system' ? getSystemTheme() : nextPreference;
    try {
      localStorage.setItem(STORAGE_KEY, nextPreference);
      sessionPreference = null;
    } catch {
      // A escolha continua disponível nesta sessão sem armazenamento.
    }
    window.dispatchEvent(new Event(PREFERENCE_EVENT));
  }

  return (
    <ThemeContext.Provider value={{ theme, preference, updatePreference }}>
      {children}
    </ThemeContext.Provider>
  );
}
