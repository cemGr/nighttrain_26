#!/bin/sh
# Bildet den Webhoster nach: .htaccess aus der Vorlage rendern und .htpasswd aus Umgebungsvariablen erzeugen.
set -eu

DOCROOT=/usr/local/apache2/htdocs
TEMPLATE="$DOCROOT/.htaccess.tpl"

if [ -f "$TEMPLATE" ]; then
  if [ -n "${BASIC_AUTH_USER:-}" ] && [ -n "${BASIC_AUTH_PASSWORD:-}" ]; then
    mkdir -p "$(dirname "$HTPASSWD_PATH")"
    htpasswd -bcB "$HTPASSWD_PATH" "$BASIC_AUTH_USER" "$BASIC_AUTH_PASSWORD" >/dev/null 2>&1
    AUTH=on
  else
    echo "[nachtzug] WARNUNG: BASIC_AUTH_USER/BASIC_AUTH_PASSWORD fehlen – Seite ist ohne Passwort erreichbar." >&2
    AUTH=off
  fi
  # FORCE_HTTPS=off, weil der Container selbst nur HTTP spricht (TLS macht ein Proxy oder der Hoster).
  /usr/local/bin/render-htaccess "$TEMPLATE" "$DOCROOT/.htaccess" "$HTPASSWD_PATH" "$AUTH" "${FORCE_HTTPS:-off}"
fi

exec "$@"
