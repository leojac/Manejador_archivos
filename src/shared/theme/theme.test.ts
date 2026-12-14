import { describe, expect, it, vi } from 'vitest';
import { applyTheme, persistTheme, readStoredTheme, THEME_STORAGE_KEY } from './theme';

describe('readStoredTheme', () => {
  it.each(['light', 'dark'] as const)('devuelve %s si se guardó', (mode) => {
    expect(readStoredTheme({ getItem: () => mode })).toBe(mode);
  });

  it.each([null, '', 'sepia'])('cae en sistema con %o', (value) => {
    expect(readStoredTheme({ getItem: () => value })).toBe('system');
  });

  it('cae en sistema si el storage está bloqueado', () => {
    const blocked = {
      getItem: () => {
        throw new DOMException('bloqueado', 'SecurityError');
      },
    };
    expect(readStoredTheme(blocked)).toBe('system');
    expect(readStoredTheme(undefined)).toBe('system');
  });
});

describe('applyTheme', () => {
  it('pone y quita data-theme', () => {
    const root = document.createElement('html');
    applyTheme(root, 'dark');
    expect(root.dataset.theme).toBe('dark');
    applyTheme(root, 'system');
    expect(root.hasAttribute('data-theme')).toBe(false);
  });
});

describe('persistTheme', () => {
  it('guarda claro/oscuro y borra la preferencia al volver a sistema', () => {
    const storage = { setItem: vi.fn(), removeItem: vi.fn() };
    persistTheme(storage, 'light');
    expect(storage.setItem).toHaveBeenCalledWith(THEME_STORAGE_KEY, 'light');
    persistTheme(storage, 'system');
    expect(storage.removeItem).toHaveBeenCalledWith(THEME_STORAGE_KEY);
  });

  it('no falla si el storage lanza', () => {
    const storage = {
      setItem: () => {
        throw new Error('lleno');
      },
      removeItem: vi.fn(),
    };
    expect(() => persistTheme(storage, 'dark')).not.toThrow();
  });
});
