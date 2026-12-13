import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'yan-phayu-theme';

const ThemeContext = createContext({
  theme: 'gold',
  toggleTheme: () => {},
  setTheme: () => {},
});

function readInitialTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'sapphire' || saved === 'gold') return saved;
  } catch {
    // ignore storage errors
  }
  return 'gold';
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const iconLink = document.querySelector('link[rel="icon"]');
    if (iconLink) {
      iconLink.setAttribute('href', theme === 'sapphire' ? '/favicon-sapphire.svg' : '/favicon.svg');
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const setTheme = useCallback((next) => {
    setThemeState(next === 'sapphire' ? 'sapphire' : 'gold');
  }, []);

  const toggleTheme = useCallback(() => {
    const next = theme === 'gold' ? 'sapphire' : 'gold';
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
    if (window.location.pathname === '/' && !window.location.search && !window.location.hash) {
      window.location.reload();
    } else {
      window.location.assign('/');
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
