# ADR 0002 – Audio im Webspace, persönliche Inhalte außerhalb des Repos

**Status:** angenommen · 2026-12-01

## Kontext

24 Aufnahmen à ~15 min ergeben bei 80 kbit/s mono ≈ 9 MB pro Tag, zusammen ≈ 220 MB.
Das Repository liegt auf GitHub. Name, Widmung und die Aufnahmen sind privat.

## Entscheidung

- Die Audios liegen im selben Webspace wie die App (`audio/NN.mp3`): gleiche Herkunft (kein CORS), Apache beherrscht HTTP-Range (Spulen), derselbe Passwortschutz.
- Alle persönlichen Inhalte (`days.json`, `config.json`, `audio/`) stehen in `content/`, und dieser Ordner ist gitignored. Ins Repo kommt nur `content.example/`.
- Die Master-Aufnahmen (WAV) liegen in `recordings/` (gitignored) und brauchen ein eigenes Backup.

## Konsequenzen

- - kein CDN/Objektspeicher nötig, passt in jeden Tarif
- - Code bleibt öffentlich teilbar, Inhalte bleiben privat
- − `content/` und `recordings/` brauchen eine eigene Sicherung (z. B. externe Platte, Nextcloud)
