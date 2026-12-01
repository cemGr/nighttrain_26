# syntax=docker/dockerfile:1.7
# Der Nachtzug – ein Dockerfile für Entwicklung, Tests, Build und Auslieferung.
# Ziele: deps → dev (Vite/Vitest) → build (statisches dist/) → prod (Apache wie beim Webhoster)

ARG NODE_IMAGE=node:24-bookworm-slim
ARG HTTPD_IMAGE=httpd:2.4-alpine

FROM ${NODE_IMAGE} AS deps
WORKDIR /app
RUN chown node:node /app
USER node
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM deps AS dev
COPY --chown=node:node . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

FROM dev AS build
# Ohne content/ im Build-Kontext wird content.example/ eingebaut; echte Inhalte kommen per Volume.
RUN npm run build

FROM ${HTTPD_IMAGE} AS prod
RUN apk add --no-cache apache2-utils \
 && sed -i \
      -e 's/^#\(LoadModule rewrite_module\)/\1/' \
      -e 's/^#\(LoadModule headers_module\)/\1/' \
      -e 's/^#\(LoadModule expires_module\)/\1/' \
      -e 's/^#\(LoadModule deflate_module\)/\1/' \
      -e 's/^#\(LoadModule remoteip_module\)/\1/' \
      -e '/<Directory "\/usr\/local\/apache2\/htdocs">/,/<\/Directory>/ s/AllowOverride None/AllowOverride All/' \
      conf/httpd.conf \
 && rm -f htdocs/index.html
COPY docker/httpd-entrypoint.sh /usr/local/bin/nachtzug-entrypoint
COPY tools/render-htaccess.sh /usr/local/bin/render-htaccess
COPY --from=build /app/dist/ htdocs/
ENV HTPASSWD_PATH=/usr/local/apache2/auth/.htpasswd
EXPOSE 80
ENTRYPOINT ["nachtzug-entrypoint"]
CMD ["httpd-foreground"]
