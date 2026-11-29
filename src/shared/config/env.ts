function readConfig(key: string, fallback = ''): string {
  const runtime = window.__APP_CONFIG__?.[key];
  const buildTime = import.meta.env[key as keyof ImportMetaEnv];
  return String(runtime ?? buildTime ?? fallback)
    .trim()
    .replace(/\/$/, '');
}

export const apiBaseUrl = readConfig('VITE_API_BASE_URL', 'http://127.0.0.1:8000');
