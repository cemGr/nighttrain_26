# Der Nachtzug – Audio-Adventskalender

Ein Adventskalender für eine Person: 24 Fenster in einem Nachtzug, hinter jedem eine selbst gesprochene Geschichte.
Läuft im Handy-Browser, merkt sich, was schon gehört wurde, und liegt passwortgeschützt auf einem einfachen Webspace.

**Stack:** Vite · Preact · TypeScript (strict) · Vitest · Playwright · Docker · Apache (Shared Hosting)

## Schnellstart

Voraussetzung: Docker.

```bash
cp -r content.example content
```

```bash
docker compose up dev
```

→ <http://localhost:5173/?test=7> zeigt den Kalender am 7. Dezember.

## Wie es zusammenhängt

```
recordings/03.wav ──encode-audio.sh──▶ content/audio/03.mp3 ─┐
content/days.json, config.json ──────────────────────────────┤
app/ (Code) ──vite build─────────────────────────────────────┴▶ dist/ ──deploy.sh (SFTP)──▶ Webspace (Apache + Basic Auth)
```

| Ordner             | Inhalt                                   | Im Git?                       |
| ------------------ | ---------------------------------------- | ----------------------------- |
| `app/`             | Quellcode, Tests, statische Dateien      | ja                            |
| `content.example/` | Vorlage für Inhalte                      | ja                            |
| `content/`         | **deine** Texte, Einstellungen und MP3s  | nein (privat)                 |
| `recordings/`      | **deine** Rohaufnahmen (WAV)             | nein (privat, selbst sichern) |
| `tools/`           | Audio-Pipeline, Inhaltsprüfung, Deploy   | ja                            |
| `docs/`            | Architektur, Entscheidungen, Anleitungen | ja                            |

## Dokumentation

- [Aufnahme und Audio-Pipeline](docs/AUFNAHME.md): Audacity-Einstellungen, Kodieren, Prüfen
- [Betrieb](docs/BETRIEB.md): Hoster einrichten, Passwort, Veröffentlichen, Fehlersuche
- [Entwicklung](docs/ENTWICKLUNG.md): Befehle, TDD-Workflow, Testmodus
- [Architektur](docs/ARCHITEKTUR.md) und [Entscheidungen (ADRs)](docs/adr/)

## Häufigste Befehle

| Was                               | Befehl                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------- |
| Aufnahmen kodieren                | `docker compose run --rm tools bash tools/encode-audio.sh`                      |
| Längen in days.json eintragen     | `docker compose run --rm tools npx tsx tools/sync-days.ts`                      |
| Inhalte prüfen                    | `docker compose run --rm tools npx tsx tools/check-content.ts`                  |
| Alles prüfen (Tests, Lint, Build) | `docker compose run --rm verify`                                                |
| Browser-Tests                     | `docker compose up -d --build web-e2e && docker compose run --rm --no-deps e2e` |
| Probelauf Veröffentlichen         | `docker compose run --rm deploy --dry-run`                                      |
| Veröffentlichen                   | `docker compose run --rm deploy`                                                |

Die erste Version (Export aus dem Design-Tool) ist unter dem Git-Tag `v0-design-export` erhalten.
