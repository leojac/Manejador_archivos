# Manejador de archivos · Front

Interfaz React + TypeScript para probar las operaciones del backend FastAPI.

## Requisitos

Node.js `22.23.5` y npm `10.8.2` o superior. `.nvmrc` fija Node para desarrollo y CI.

## Desarrollo local

Copia `.env.example` a `.env` y ajusta `VITE_API_BASE_URL` si el backend no está en `http://127.0.0.1:8000`.

```powershell
npm ci
npm run dev
```

Abre la URL que indique Vite (por defecto `http://localhost:5173`). En otra terminal, desde la raíz del backend, inicia FastAPI con `python App.py`. La interfaz muestra si `/health` responde y ofrece las seis operaciones.

Para crear una compilación estática: `npm run build`; para servirla localmente: `npm run preview`.

## Calidad

Antes de abrir un pull request, ejecuta `npm run verify`. Este comando corre lint, Stylelint,
formato, TypeScript, pruebas con cobertura, build y presupuesto de bundle. El workflow de GitHub
ejecuta el mismo comando, valida Conventional Commits, construye la imagen y comprueba `/health`.

## Docker

Desarrollo con Docker Compose: `docker compose -f docker-compose.dev.yml up`.

Producción local: `docker compose -f docker-compose.prod.yml up --build`. La interfaz queda en
`http://localhost:8080`; `/health` sirve como healthcheck. Para publicar bajo un subpath configura
`VITE_BASE_HREF=/mi-app/` al construir. `VITE_API_BASE_URL` se inyecta al iniciar el contenedor;
es una URL pública y nunca debe contener secretos.

La URL del backend se lee desde `window.__APP_CONFIG__.VITE_API_BASE_URL`, con `VITE_API_BASE_URL` como alternativa de build y `http://127.0.0.1:8000` como valor local. Todo valor visible en el navegador es público.
