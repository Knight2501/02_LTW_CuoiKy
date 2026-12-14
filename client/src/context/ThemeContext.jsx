import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';

const ThemeContext = createContext(null);

const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = useCallback(
    (event) => {
      const next = theme === 'dark' ? 'light' : 'dark';
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (typeof document !== 'undefined' && typeof document.startViewTransition === 'function' && !prefersReduced) {
        const rect = event?.currentTarget?.getBoundingClientRect?.();
        const x = rect ? `${Math.round(rect.left + rect.width / 2)}px` : '92%';
        const y = rect ? `${Math.round(rect.top + rect.height / 2)}px` : '36px';
        document.documentElement.style.setProperty('--theme-x', x);
        document.documentElement.style.setProperty('--theme-y', y);
        document.startViewTransition(() => {
          flushSync(() => {
            document.documentElement.classList.toggle('dark', next === 'dark');
            setTheme(next);
          });
        });
        return;
      }

      setTheme(next);
    },
    [theme]
  );

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme phải được dùng bên trong <ThemeProvider>');
  return ctx;
};

export { ThemeProvider, useTheme };
