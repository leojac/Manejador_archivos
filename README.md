# Manejador de archivos · Front

Interfaz React + TypeScript para probar las operaciones del backend FastAPI.

## Desarrollo local

Requiere Node.js `22.12` o superior dentro de la versión 22. Copia `.env.example` a `.env` y ajusta `VITE_API_BASE_URL` si el backend no está en `http://127.0.0.1:8000`.

```powershell
npm ci
npm run dev
```

Abre la URL que indique Vite (por defecto `http://localhost:5173`). En otra terminal, desde la raíz del backend, inicia FastAPI con `python App.py`. La interfaz muestra si `/health` responde y ofrece las seis operaciones.

Para crear una compilación estática: `npm run build`; para servirla localmente: `npm run preview`.

La URL del backend se lee desde `window.__APP_CONFIG__.VITE_API_BASE_URL`, con `VITE_API_BASE_URL` como alternativa de build y `http://127.0.0.1:8000` como valor local. Todo valor visible en el navegador es público.
