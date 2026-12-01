#!/bin/sh
set -eu

config_file=/usr/share/nginx/html/config.js
api_url=${VITE_API_BASE_URL:-http://127.0.0.1:8000}
escaped_url=$(printf '%s' "$api_url" | sed 's/[\\&|]/\\&/g')
printf 'window.__APP_CONFIG__ = window.__APP_CONFIG__ || {};\n' > "$config_file"
printf 'window.__APP_CONFIG__.VITE_API_BASE_URL = "%s";\n' "$escaped_url" >> "$config_file"
