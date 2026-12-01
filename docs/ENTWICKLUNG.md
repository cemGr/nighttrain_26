# Entwicklung

Voraussetzung ist nur Docker. Die lokale Node-Version spielt keine Rolle.

| Befehl                                                                          | Zweck                                                                                                    |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `docker compose up dev`                                                         | Dev-Server mit Hot Reload auf <http://localhost:5173> (Inhalte aus `content/`, sonst `content.example/`) |
| `docker compose run --rm unit`                                                  | Unit- und Integrationstests (Vitest)                                                                     |
| `docker compose run --rm unit npx vitest`                                       | Tests im Watch-Modus                                                                                     |
| `docker compose run --rm verify`                                                | Typecheck, ESLint, Prettier, Tests mit Coverage-Grenzen, Build                                           |
| `docker compose up -d --build web-e2e && docker compose run --rm --no-deps e2e` | Browser-Tests (Playwright) gegen das Produktions-Image                                                   |
| `docker compose run --rm --no-deps e2e --update-snapshots`                      | Screenshot-Referenzen neu erzeugen (nur bei gewollten Designänderungen)                                  |

## Arbeitsweise: TDD

1. **Rot:** Test für das gewünschte Verhalten schreiben, Ausführung zeigt den Fehlschlag.
2. **Grün:** minimaler Code, bis der Test besteht.
3. **Refactor:** aufräumen, die Tests bleiben grün.

Wo welcher Test hingehört:

| Ebene                                       | Ort                                            | Werkzeug                                                       |
| ------------------------------------------- | ---------------------------------------------- | -------------------------------------------------------------- |
| Regeln (Datum, Fortschritt, Schlaf-Timer …) | `app/src/domain/*.test.ts`                     | Vitest, keine Fakes nötig                                      |
| Abläufe (Zeremonie, Wiedergabe, Speichern)  | `app/src/application/*.test.ts`                | Vitest + `test/fakes.ts` (`FakeScheduler` mit virtueller Zeit) |
| Browser-Anbindung                           | `app/src/adapters/*.test.ts`                   | Vitest + jsdom                                                 |
| Anzeige                                     | `app/src/ui/sceneView.test.ts`, `App.test.tsx` | Vitest + Testing Library                                       |
| Ganzes System                               | `app/tests/e2e/*.spec.ts`                      | Playwright gegen Apache-Container inkl. Basic Auth             |
| Werkzeuge                                   | `tools/**/*.test.ts`                           | Vitest (ffmpeg-Tests nur im `tools`-Container)                 |

Coverage-Grenzen (in `vite.config.ts`): Domain 100 % Zeilen / 95 % Branches, gesamt 85 % / 80 %.

## Regeln

- Abhängigkeiten zeigen nach innen: `ui → application → domain`, `adapters → ports → domain`. ESLint prüft das.
- Keine Logik in `ui/scene/*`: Diese Komponenten zeigen nur Werte aus `sceneView.ts` an.
- Bezeichner im Code englisch, Texte für Menschen deutsch.
- Barrierefreiheit: Jedes Bedienelement braucht einen zugänglichen Namen. Die E2E-Tests finden Elemente über diese Namen.

## Testmodus im Browser

| URL                            | Wirkung                                                                    |
| ------------------------------ | -------------------------------------------------------------------------- |
| `?test=0` … `?test=24`         | simuliert einen Tag (0 = drei Tage vor dem Start), eigener Speicher        |
| `?dev=1`                       | Vorschau-Panel: Theme, Tag, erster/späterer Besuch, Bewegung, Zurücksetzen |
| `?theme=lila\|mint\|weihnacht` | Theme vorübergehend wechseln                                               |
| `?reset=1`                     | gespeicherten Zustand löschen                                              |
