import { describe, expect, it } from 'vitest';
import { parseApiUrl, parseMaxUploadMb, readSettings } from './env';

describe('parseApiUrl', () => {
  it('quita espacios y la diagonal final', () => {
    expect(parseApiUrl(' https://api.example.com/ ')).toBe('https://api.example.com');
  });

  it('usa el respaldo solo si no hay valor', () => {
    expect(parseApiUrl('', 'http://127.0.0.1:8000')).toBe('http://127.0.0.1:8000');
  });

  it('falla con un mensaje claro si falta', () => {
    expect(() => parseApiUrl('')).toThrow('Falta VITE_API_BASE_URL');
  });

  it.each(['no-es-url', 'ftp://servidor', 'javascript:alert(1)'])('rechaza %s', (value) => {
    expect(() => parseApiUrl(value)).toThrow('no es una URL http(s) válida');
  });
});

describe('parseMaxUploadMb', () => {
  it('usa 100 MB por defecto', () => expect(parseMaxUploadMb('')).toBe(100));
  it('lee un entero positivo', () => expect(parseMaxUploadMb('25')).toBe(25));
  it.each(['0', '-3', '1.5', 'mucho'])('rechaza %s', (value) => {
    expect(() => parseMaxUploadMb(value)).toThrow('VITE_MAX_UPLOAD_MB');
  });
});

describe('readSettings', () => {
  it('prefiere la configuración de runtime sobre la de build', () => {
    const settings = readSettings(
      { VITE_API_BASE_URL: 'https://runtime.example.com' },
      { VITE_API_BASE_URL: 'https://build.example.com' },
      false,
    );
    expect(settings.apiBaseUrl).toBe('https://runtime.example.com');
  });

  it('en producción no inventa una URL local', () => {
    expect(() => readSettings(undefined, {}, false)).toThrow('Falta VITE_API_BASE_URL');
  });

  it('en desarrollo usa la API local', () => {
    expect(readSettings(undefined, {}, true).apiBaseUrl).toBe('http://127.0.0.1:8000');
  });
});
