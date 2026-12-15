import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { readLocalRaw, writeLocalRaw } from '../utils/storage.js';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // Light is the default unless the user previously chose dark.
  const [theme, setTheme] = useState(() => (readLocalRaw('theme', 'light') === 'dark' ? 'dark' : 'light'));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#101D18' : '#006747');
    writeLocalRaw('theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);
  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
