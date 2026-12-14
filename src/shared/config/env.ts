type ConfigSource = Record<string, string | undefined>;

const LOCAL_API_URL = 'http://127.0.0.1:8000';
const DEFAULT_MAX_UPLOAD_MB = 100;

export interface AppSettings {
  apiBaseUrl: string;
  maxUploadMb: number;
}

function clean(value: string | undefined): string {
  return (value ?? '').trim().replace(/\/+$/, '');
}

/** Falla temprano, con un mensaje claro, si la URL de la API falta o no es válida. */
export function parseApiUrl(raw: string, fallback?: string): string {
  const value = clean(raw) || clean(fallback);
  if (!value) {
    throw new Error('Falta VITE_API_BASE_URL: define la URL de la API en config.js o en .env.');
  }
  try {
    const { protocol } = new URL(value);
    if (protocol === 'http:' || protocol === 'https:') return value;
  } catch {
    // Se informa abajo con el mismo mensaje.
  }
  throw new Error(`VITE_API_BASE_URL no es una URL http(s) válida: "${value}".`);
}

export function parseMaxUploadMb(raw: string): number {
  const value = clean(raw);
  if (!value) return DEFAULT_MAX_UPLOAD_MB;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`VITE_MAX_UPLOAD_MB debe ser un entero positivo, no "${value}".`);
  }
  return parsed;
}

/** La configuración de runtime (config.js) manda; `import.meta.env` es el respaldo local. */
export function readSettings(
  runtime: ConfigSource | undefined,
  buildTime: ConfigSource,
  isDev: boolean,
): AppSettings {
  const pick = (key: string): string => runtime?.[key] ?? buildTime[key] ?? '';
  return {
    apiBaseUrl: parseApiUrl(pick('VITE_API_BASE_URL'), isDev ? LOCAL_API_URL : undefined),
    maxUploadMb: parseMaxUploadMb(pick('VITE_MAX_UPLOAD_MB')),
  };
}

export const { apiBaseUrl, maxUploadMb } = readSettings(
  window.__APP_CONFIG__,
  import.meta.env as unknown as ConfigSource,
  import.meta.env.DEV,
);
