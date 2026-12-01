#!/bin/sh
# Erzeugt die .htaccess aus der Vorlage.
# Aufruf: render-htaccess.sh VORLAGE ZIEL HTPASSWD_PFAD AUTH(on|off) HTTPS(on|off)
# Wird beim Deploy (tools/deploy.sh) und im Docker-Image (docker/httpd-entrypoint.sh) genutzt.
set -eu

usage() {
  echo "Aufruf: $0 VORLAGE ZIEL HTPASSWD_PFAD on|off on|off" >&2
  exit 2
}

[ $# -eq 5 ] || usage
template=$1 target=$2 htpasswd=$3 auth=$4 https=$5
case "$auth" in on | off) ;; *) usage ;; esac
case "$https" in on | off) ;; *) usage ;; esac

if [ "$auth" = on ]; then
  case "$htpasswd" in
    /*) ;;
    *) echo "Fehler: Der .htpasswd-Pfad muss ein absoluter Pfad sein: $htpasswd" >&2; exit 1 ;;
  esac
  case "$htpasswd" in
    *'"'* | *'|'* | *'\'* | *'&'*) echo "Fehler: Der .htpasswd-Pfad muss ein absoluter Pfad ohne \" | \\ & sein." >&2; exit 1 ;;
  esac
fi

# Abschnitt NAME behalten (nur Markierungen entfernen) oder ganz streichen.
section() {
  if [ "$2" = on ]; then echo "/^#@$1_BEGIN\$/d;/^#@$1_END\$/d"; else echo "/^#@$1_BEGIN\$/,/^#@$1_END\$/d"; fi
}

sed \
  -e "$(section AUTH "$auth")" \
  -e "$(section HTTPS "$https")" \
  -e "s|__HTPASSWD_PATH__|$htpasswd|" \
  "$template" > "$target"
