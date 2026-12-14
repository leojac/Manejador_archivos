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

Abre la URL que indique Vite (por defecto `http://localhost:5174`, `DEV_PORT`). En otra terminal, desde la raíz del backend, inicia FastAPI con `python App.py`. La interfaz ofrece las seis operaciones; `/health` responde `OK` y sirve como healthcheck de la SPA.

Para crear una compilación estática: `npm run build`; para servirla localmente: `npm run preview`.

## Cómo funciona

- **Nombre del resultado:** por defecto se conserva el nombre del archivo elegido y solo cambia la extensión. Marca «Cambiar el nombre del archivo» para escribir otro; la vista previa «Se guardará como…» siempre muestra el nombre final.
- **Selectores:** no se usa el `<select>` nativo. `shared/ui/Select` es un combobox accesible con buscador (sin acentos ni mayúsculas), icono Lucide separado del borde y teclado completo, según el estándar de diseño. Solo se omite el buscador en listas fijas de pocas opciones (el formato de salida).
- **Convertir imagen:** admite PNG, JPG, WEBP e ICO. PNG y WEBP conservan la transparencia.
- **Límite de subida:** `VITE_MAX_UPLOAD_MB` (100 por defecto) se valida en la interfaz antes de enviar y debe coincidir con `APP_MAX_UPLOAD_MB` del backend.
- **Errores y avisos** (estándar de errores): la API responde siempre `{ detail, request_id }`. Lo que la persona puede corregir se muestra tal cual (junto al campo si se sabe cuál); sin red o tiempo agotado explica qué pasó; un 500 muestra un texto fijo y el código `request_id` para soporte. Los avisos se lanzan solo con `notify`, duran 3 s, se pausan con el cursor o el foco y se pueden copiar o cerrar. El error original va a la consola como `Error: <título>`. Cada página va dentro de `ErrorBoundary` y las rutas desconocidas muestran `NotFound`.
- **Configuración:** `src/shared/config/env.ts` lee `window.__APP_CONFIG__` (generado al iniciar el contenedor) y, como respaldo, `import.meta.env`. Si falta `VITE_API_BASE_URL` en producción, la app falla con un mensaje claro; en desarrollo usa `http://127.0.0.1:8000`.

## Calidad

Antes de abrir un pull request, ejecuta `npm run verify`. Este comando corre lint, Stylelint,
formato, TypeScript, pruebas con cobertura, build y presupuesto de bundle. Los hooks de Husky ejecutan `npm run check` antes de cada commit y validan el mensaje con commitlint (Conventional Commits). El workflow de GitHub
ejecuta el mismo comando, valida los commits con commitlint, construye la imagen y comprueba `/health`.

## Docker

Desarrollo con Docker Compose: `docker compose -f docker-compose.dev.yml up` (`http://localhost:5174`).

Puertos (se cambian en `.env`, ver `.env.example`): `DEV_PORT=5174` para `npm run dev`/`preview` y
`APP_PORT=8084` para el contenedor de `docker-compose.prod.yml`. Son los asignados a este proyecto en la
tabla de puertos de los estándares, así que puede correr a la vez que los demás.

El backend tiene su propio `docker-compose.prod.yml` en el puerto 8000 y ya acepta CORS desde 5174 y 8084.

Producción local: `docker compose -f docker-compose.prod.yml up --build`. La interfaz queda en
`http://localhost:8084` (`APP_PORT`); `/health` sirve como healthcheck. Para publicar bajo un subpath configura
`VITE_BASE_HREF=/mi-app/` al construir. `VITE_API_BASE_URL` se inyecta al iniciar el contenedor;
es una URL pública y nunca debe contener secretos.

La URL del backend se lee desde `window.__APP_CONFIG__.VITE_API_BASE_URL`, con `VITE_API_BASE_URL` como alternativa de build y `http://127.0.0.1:8000` como valor local. Todo valor visible en el navegador es público.

## Seguridad

nginx envía una CSP restrictiva (`script-src 'self'`, `frame-ancestors 'none'`, `connect-src` solo hacia la API configurada), `X-Content-Type-Options` y `Referrer-Policy`. El script de arranque del contenedor genera estas cabeceras a partir de `VITE_API_BASE_URL`. Por eso el tema inicial vive en `public/theme-init.js` y no como script en línea. La API actual no autentica: la interfaz tampoco lo hace.

## Validación de diseño pendiente

Hipótesis por validar con personas: sin instrucciones adicionales, alguien puede elegir una
operación, cargar un archivo y reconocer cuándo comenzó la descarga. También falta revisar los
flujos principales con teclado, lector de pantalla y ampliación de texto al 200 % en móvil y
escritorio.
