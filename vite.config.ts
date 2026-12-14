import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const requestedBase = env.VITE_BASE_HREF ?? '/';
  const baseSegments = requestedBase.split('/').filter(Boolean);
  const base = baseSegments.length > 0 ? `/${baseSegments.join('/')}/` : '/';
  // Puerto asignado al proyecto; se cambia en .env con DEV_PORT.
  const port = Number(env.DEV_PORT) || 5174;

  return {
    base,
    server: { port, strictPort: true },
    preview: { port, strictPort: true },
    plugins: [react()],
    build: { chunkSizeWarningLimit: 500 },
    resolve: {
      alias: {
        '@app': fileURLToPath(new URL('./src/app', import.meta.url)),
        '@pages': fileURLToPath(new URL('./src/pages', import.meta.url)),
        '@features': fileURLToPath(new URL('./src/features', import.meta.url)),
        '@entities': fileURLToPath(new URL('./src/entities', import.meta.url)),
        '@shared': fileURLToPath(new URL('./src/shared', import.meta.url)),
        '@styles': fileURLToPath(new URL('./src/styles', import.meta.url)),
      },
    },
  };
});
