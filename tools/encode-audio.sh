#!/usr/bin/env bash
# Wandelt Rohaufnahmen in einheitliche, kleine MP3s für den Kalender um.
#
#   recordings/03.wav  →  content/audio/03.mp3
#
# - Hochpass 80 Hz (Trittschall, Brummen weg)
# - Lautheit in zwei Durchgängen auf −18 LUFS, True Peak −1,5 dBTP (alle Tage gleich laut, ruhig zum Einschlafen)
# - Mono, 44,1 kHz, MP3 CBR 80 kbit/s (konstante Bitrate = präzises Spulen im Browser)
# - Titel aus days.json als ID3-Tag
#
# Aufruf (im tools-Container, dort sind ffmpeg und Node installiert):
#   docker compose run --rm tools bash tools/encode-audio.sh [--force] [TAG ...]
# Ordner lassen sich über RECORDINGS_DIR und CONTENT_DIR umstellen.
set -euo pipefail

RECORDINGS_DIR=${RECORDINGS_DIR:-recordings}
CONTENT_DIR=${CONTENT_DIR:-content}
TARGET_LUFS=-18
TARGET_TP=-1.5
TARGET_LRA=11
BITRATE=80k

force=false
days=()
for arg in "$@"; do
  case "$arg" in
    --force) force=true ;;
    -h | --help) sed -n '2,15p' "$0"; exit 0 ;;
    *) days+=("$(printf '%02d' "$((10#$arg))")") ;;
  esac
done

die() { echo "Fehler: $*" >&2; exit 1; }
command -v ffmpeg >/dev/null || die "ffmpeg fehlt – im tools-Container ausführen: docker compose run --rm tools bash tools/encode-audio.sh"
[ -d "$RECORDINGS_DIR" ] || die "Aufnahme-Ordner $RECORDINGS_DIR fehlt."
mkdir -p "$CONTENT_DIR/audio"

# Titel eines Tages aus days.json (leer, wenn nicht vorhanden)
title_of() {
  node -e '
    const fs = require("fs");
    try {
      const raw = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
      const list = Array.isArray(raw) ? raw : raw.days || [];
      const entry = list.find((e) => e && e.day === Number(process.argv[2]));
      process.stdout.write((entry && entry.title) || "");
    } catch { /* ohne Titel weiter */ }
  ' "$CONTENT_DIR/days.json" "$1"
}

# Wert aus der JSON-Ausgabe von loudnorm (erster Durchgang)
measured() { sed -n "s/.*\"$1\" : \"\\([^\"]*\\)\".*/\\1/p" <<<"$2" | tail -n 1; }

encode() {
  local input=$1 nn=$2 output="$CONTENT_DIR/audio/$2.mp3"
  if [ "$force" = false ] && [ -f "$output" ] && [ "$output" -nt "$input" ]; then
    echo "$nn: aktuell ($output)"
    return
  fi

  echo "$nn: messe Lautheit …"
  local analysis
  analysis=$(ffmpeg -hide_banner -nostats -i "$input" \
    -af "highpass=f=80,loudnorm=I=$TARGET_LUFS:TP=$TARGET_TP:LRA=$TARGET_LRA:print_format=json" \
    -f null - 2>&1)

  local filter="highpass=f=80,loudnorm=I=$TARGET_LUFS:TP=$TARGET_TP:LRA=$TARGET_LRA"
  filter+=":measured_I=$(measured input_i "$analysis"):measured_TP=$(measured input_tp "$analysis")"
  filter+=":measured_LRA=$(measured input_lra "$analysis"):measured_thresh=$(measured input_thresh "$analysis")"
  filter+=":offset=$(measured target_offset "$analysis"):linear=true"

  echo "$nn: kodiere → $output"
  ffmpeg -hide_banner -loglevel error -y -i "$input" -af "$filter" \
    -ac 1 -ar 44100 -c:a libmp3lame -b:a "$BITRATE" -id3v2_version 3 \
    -metadata title="$(title_of "$((10#$nn))")" -metadata album="Der Nachtzug" -metadata track="$((10#$nn))" \
    "$output.tmp.mp3"
  mv "$output.tmp.mp3" "$output"
}

shopt -s nullglob
found=0
for input in "$RECORDINGS_DIR"/[0-2][0-9].{wav,flac,aiff,m4a,mp3,ogg}; do
  nn=$(basename "${input%.*}")
  if [ ${#days[@]} -gt 0 ] && [[ ! " ${days[*]} " =~ " $nn " ]]; then continue; fi
  found=$((found + 1))
  encode "$input" "$nn"
done

[ "$found" -gt 0 ] || die "Keine Aufnahmen in $RECORDINGS_DIR gefunden (erwartet: 01.wav … 24.wav, auch .flac/.m4a/.mp3)."
echo "Fertig. Danach: docker compose run --rm tools npx tsx tools/sync-days.ts"
