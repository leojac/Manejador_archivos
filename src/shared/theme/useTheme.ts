import { useEffect, useState } from 'react';
import { applyTheme, persistTheme, readStoredTheme, type ThemeMode } from './theme';

export function useTheme(): [ThemeMode, (mode: ThemeMode) => void] {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return readStoredTheme(window.localStorage);
    } catch {
      return 'system';
    }
  });

  useEffect(() => {
    applyTheme(document.documentElement, theme);
    try {
      persistTheme(window.localStorage, theme);
    } catch {
      // Acceder a localStorage puede lanzar si está bloqueado.
    }
  }, [theme]);

  return [theme, setTheme];
}
