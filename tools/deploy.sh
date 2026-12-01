#!/usr/bin/env bash
# Baut den Kalender und lädt ihn auf den Webspace.
#
#   docker compose run --rm deploy --dry-run    # erst ansehen, was passieren würde
#   docker compose run --rm deploy              # dann wirklich hochladen
#
# Ablauf: Tests & Lint → Inhaltsprüfung → Build (inkl. content/) → .htaccess erzeugen → Upload per lftp.
# Einstellungen stehen in .env (Vorlage: .env.example). Anmeldung per SSH-Key über den ssh-agent –
# Passwörter gehören weder in Dateien im Repo noch in den Chat.
set -euo pipefail

ENV_FILE=${ENV_FILE:-.env}
DIST_DIR=${DIST_DIR:-dist}
CHECK_CMD=${CHECK_CMD:-npx tsx tools/check-content.ts}

die() { echo "Fehler: $*" >&2; exit 1; }

dry_run=false
for arg in "$@"; do
  case "$arg" in
    --dry-run) dry_run=true ;;
    -h | --help) sed -n '2,10p' "$0"; exit 0 ;;
    *) die "Unbekannte Option: $arg (erlaubt: --dry-run)" ;;
  esac
done

# .env lesen, ohne sie auszuführen: nur bekannte Schlüssel, nur KEY=WERT.
[ -f "$ENV_FILE" ] || die "$ENV_FILE fehlt – kopiere .env.example nach .env und trage deine Zugangsdaten ein."
while IFS='=' read -r key value; do
  case "$key" in
    DEPLOY_HOST | DEPLOY_USER | DEPLOY_PATH | DEPLOY_PORT | DEPLOY_PROTOCOL | HTPASSWD_PATH | CONTENT_DIR)
      value=${value%\"}; value=${value#\"}
      printf -v "$key" '%s' "$value" ;;
  esac
done < <(grep -E '^[A-Z_]+=' "$ENV_FILE" || true)

for required in DEPLOY_HOST DEPLOY_USER DEPLOY_PATH HTPASSWD_PATH; do
  [ -n "${!required:-}" ] || die "$required fehlt in $ENV_FILE."
done
DEPLOY_PROTOCOL=${DEPLOY_PROTOCOL:-sftp}
CONTENT_DIR=${CONTENT_DIR:-content}
case "$DEPLOY_PROTOCOL" in sftp | ftps) ;; *) die "DEPLOY_PROTOCOL muss sftp oder ftps sein." ;; esac

echo "▸ Ziel: $DEPLOY_PROTOCOL://$DEPLOY_USER@$DEPLOY_HOST$DEPLOY_PATH"

if [ "${SKIP_VERIFY:-0}" != 1 ]; then
  echo "▸ Tests, Lint, Typen …"
  npm run --silent verify
fi

echo "▸ Inhaltsprüfung ($CONTENT_DIR) …"
$CHECK_CMD "$CONTENT_DIR" || die "Inhaltsprüfung fehlgeschlagen – nichts hochgeladen."

echo "▸ Build …"
CONTENT_DIR=$CONTENT_DIR npm run --silent build

echo "▸ .htaccess (Passwortschutz: $HTPASSWD_PATH) …"
sh "$(dirname "$0")/render-htaccess.sh" "$DIST_DIR/.htaccess.tpl" "$DIST_DIR/.htaccess" "$HTPASSWD_PATH" on on
rm -f "$DIST_DIR/.htaccess.tpl"

port=${DEPLOY_PORT:+:$DEPLOY_PORT}
mirror="mirror --reverse"
[ "$dry_run" = true ] && mirror+=" --dry-run"
mirror+=" --verbose"

{
  if [ "$DEPLOY_PROTOCOL" = sftp ]; then
    echo 'set sftp:connect-program "ssh -a -x -o BatchMode=yes"'
    echo "open sftp://$DEPLOY_USER@$DEPLOY_HOST$port"
  else
    echo 'set ftp:ssl-force true'
    echo 'set ftp:ssl-protect-data true'
    echo "open ${LFTP_PASSWORD:+--env-password }ftp://$DEPLOY_USER@$DEPLOY_HOST${port:-:21}"
  fi
  echo "$mirror --exclude-glob .htaccess.tpl \"$DIST_DIR/\" \"$DEPLOY_PATH/\""
  # Alte, gehashte Build-Dateien aufräumen – nur in assets/, nie außerhalb.
  echo "$mirror --delete \"$DIST_DIR/assets/\" \"$DEPLOY_PATH/assets/\""
  echo 'bye'
} | lftp

if [ "$dry_run" = true ]; then
  echo "✔ Probelauf beendet – es wurde nichts hochgeladen. Ohne --dry-run erneut starten, um zu veröffentlichen."
else
  echo "✔ Veröffentlicht. Prüfen: https://$DEPLOY_HOST (bzw. deine Domain) – ohne Passwort muss 401 kommen."
fi
