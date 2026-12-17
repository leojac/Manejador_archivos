FROM node:22.23.5-alpine AS deps
WORKDIR /app
ENV HUSKY=0
COPY package.json package-lock.json .npmrc ./
RUN npm ci

FROM deps AS builder
ARG VITE_BASE_HREF=/
ENV VITE_BASE_HREF=${VITE_BASE_HREF}
COPY . .
# verify compila y mide el presupuesto: no se vuelve a compilar en otra capa.
RUN npm run verify

FROM nginx:1.30.9-alpine AS production
ARG VITE_BASE_HREF=/
ENV VITE_BASE_HREF=${VITE_BASE_HREF}
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
COPY --chmod=755 scripts/docker-runtime-config.sh /docker-entrypoint.d/40-runtime-config.sh
# Valor inicial para que `nginx -t` pase; el script de arranque lo reemplaza.
RUN touch /etc/nginx/security-headers.conf
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1${VITE_BASE_HREF}health" || exit 1
