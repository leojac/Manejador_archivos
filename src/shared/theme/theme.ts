export type ThemeMode = 'system' | 'light' | 'dark';

export const THEME_STORAGE_KEY = 'manejador-theme';

export function readStoredTheme(storage: Pick<Storage, 'getItem'> | undefined): ThemeMode {
  try {
    const value = storage?.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

/** `system` quita el atributo para que mande `prefers-color-scheme`. */
export function applyTheme(root: HTMLElement, mode: ThemeMode): void {
  if (mode === 'system') root.removeAttribute('data-theme');
  else root.dataset.theme = mode;
}

export function persistTheme(
  storage: Pick<Storage, 'setItem' | 'removeItem'> | undefined,
  mode: ThemeMode,
): void {
  try {
    if (mode === 'system') storage?.removeItem(THEME_STORAGE_KEY);
    else storage?.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // El tema sigue funcionando en memoria si el navegador bloquea storage.
  }
}
