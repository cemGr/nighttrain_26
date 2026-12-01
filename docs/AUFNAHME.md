# Aufnahme und Audio-Pipeline

## Programm: Audacity

[Audacity](https://www.audacityteam.org/) ist kostenlos und bereits installiert. Es genügt völlig, denn Lautheit,
Filter und MP3-Export übernimmt die Pipeline. So klingen alle 24 Tage gleich laut.

**Einstellungen (einmalig):**

| Was                              | Wert                                        |
| -------------------------------- | ------------------------------------------- |
| Projekt-Abtastrate (unten links) | 48 000 Hz                                   |
| Kanäle (Aufnahmegerät-Leiste)    | 1 (Mono)                                    |
| Aufnahmepegel                    | Spitzen um −12 dB, nie in den roten Bereich |

**Pro Geschichte:**

1. Aufnehmen. Versprecher einfach wiederholen und später herausschneiden.
2. Schneiden: Pausen am Anfang und Ende kürzen, Versprecher entfernen. Keine Effekte, keine Normalisierung.
3. Optional: Bei Grundrauschen (Lüfter, Kühlschrank) _Effekt → Rauschverminderung_, dezent (6–9 dB).
4. _Datei → Exportieren → Als WAV_, 24-bit, Dateiname mit zweistelliger Tageszahl: `recordings/03.wav`.

**Raum und Mikrofon sind wichtiger als das Programm:** Ein kleiner, möblierter Raum (Kleiderschrank, Sofa, Teppich)
klingt besser als ein leerer. Halte an allen Tagen denselben Abstand zum Mikrofon (eine Handbreit) und sprich etwas
seitlich am Mikro vorbei, dann ploppt es nicht. Ein Handy mit Sprachmemo-App ist besser als ein Laptop-Mikrofon.

Alternativen: **ocenaudio** (noch einfacher) oder **Reaper** (mehr Kontrolle).

## Pipeline

Alle Befehle laufen im `tools`-Container (dort sind ffmpeg und Node installiert):

```bash
docker compose run --rm tools bash tools/encode-audio.sh
```

Das Skript wandelt `recordings/NN.wav` (auch `.flac`, `.m4a`, `.mp3`) in `content/audio/NN.mp3` um:
Hochpass 80 Hz → Lautheit −18 LUFS (zwei Durchgänge, True Peak −1,5 dBTP) → Mono, 44,1 kHz, MP3 80 kbit/s → ID3-Titel aus `days.json`.
Bereits aktuelle Dateien werden übersprungen. Optionen: `--force` baut alles neu, Tageszahlen wählen einzelne Tage (`… encode-audio.sh 3 7`).

Danach Länge und Pfad in `days.json` eintragen:

```bash
docker compose run --rm tools npx tsx tools/sync-days.ts
```

Vor dem Upload prüfen:

```bash
docker compose run --rm tools npx tsx tools/check-content.ts
```

Die Prüfung meldet fehlende Dateien, Platzhalter in `config.json`, Stereo-Dateien, zu hohe Bitraten und abweichende Längen.
Bei Fehlern endet sie mit Exit-Code 1, und `deploy.sh` lädt dann nichts hoch.
