#!/bin/sh
# Se ejecuta al iniciar el contenedor: escribe config.js (solo variables públicas que lee
# src/shared/config/env.ts) y las cabeceras de seguridad, con la CSP ajustada a la API real.
set -eu

html_dir=/usr/share/nginx/html
api_url=${VITE_API_BASE_URL:-http://127.0.0.1:8000}
max_upload_mb=${VITE_MAX_UPLOAD_MB:-100}

# Los valores acaban dentro de JavaScript y de una cabecera HTTP: solo se aceptan caracteres seguros.
case $api_url in
  http://* | https://*) ;;
  *) echo "VITE_API_BASE_URL debe empezar con http:// o https://" >&2; exit 1 ;;
esac
case $api_url in
  *[!A-Za-z0-9:/._@%-]*) echo "VITE_API_BASE_URL contiene caracteres no permitidos" >&2; exit 1 ;;
esac
case $max_upload_mb in
  '' | *[!0-9]*) echo "VITE_MAX_UPLOAD_MB debe ser un entero positivo" >&2; exit 1 ;;
esac

# config.js se sirve en la raíz; nginx lo reescribe cuando la app vive bajo un subpath.
{
  printf 'window.__APP_CONFIG__ = window.__APP_CONFIG__ || {};\n'
  printf 'window.__APP_CONFIG__.VITE_API_BASE_URL = "%s";\n' "$api_url"
  printf 'window.__APP_CONFIG__.VITE_MAX_UPLOAD_MB = "%s";\n' "$max_upload_mb"
} > "$html_dir/config.js"

api_origin=$(printf '%s' "$api_url" | sed -E 's#^(https?://[^/]+).*#\1#')

cat > /etc/nginx/security-headers.conf <<EOF
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' $api_origin; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
EOF
