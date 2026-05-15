import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { themes } from '../themes/themes';
import type { Theme } from '../themes/themes';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface ThemeContextType {
  theme: Theme;
  setThemeId: (id: string) => void;
  allThemes: Theme[];
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeId] = useLocalStorage<string>('themeId', 'default');
  const theme = themes.find(t => t.id === themeId) ?? themes[0];

  useEffect(() => {
    const root = document.documentElement;
    Object.entries(theme.vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
    document.body.style.fontFamily = theme.vars['--font-family'];
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setThemeId, allThemes: themes }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme outside ThemeProvider');
  return ctx;
}
