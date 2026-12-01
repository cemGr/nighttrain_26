# Architektur – Der Nachtzug

Kurzfassung nach arc42. Entscheidungen mit Begründung stehen in [adr/](adr/).

## 1. Ziel und Rahmen

Ein Audio-Adventskalender für **eine Person**: 24 Fenster, hinter jedem eine selbst gesprochene Geschichte.
Läuft auf dem Handy im Browser, Fortschritt bleibt erhalten, Seite und Audios sind passwortgeschützt.

| Qualitätsziel                               | Umsetzung                                                                                                                                                |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Läuft auf billigem Shared Hosting           | rein statischer Build, kein Backend ([ADR 0001](adr/0001-statisch-ohne-backend.md))                                                                      |
| Inhalte ohne Programmierkenntnisse pflegbar | `content/` mit JSON + MP3, zur Laufzeit geladen                                                                                                          |
| Privat                                      | Basic Auth für alles, `noindex`, Inhalte nicht im Git ([ADR 0002](adr/0002-audio-im-webspace-inhalte-ausserhalb-git.md), [0003](adr/0003-basic-auth.md)) |
| Wartbar und testbar                         | Schichten mit Ports & Adapters, TDD ([ADR 0005](adr/0005-ports-und-adapter.md))                                                                          |
| Mobil, barrierearm                          | 360×800-Bühne skaliert, ARIA-Labels, Tastatur, `prefers-reduced-motion`                                                                                  |
| Reproduzierbar                              | alles läuft in Docker ([ADR 0006](adr/0006-docker.md))                                                                                                   |

Bewusst akzeptiert: Die Datumssperre der Fenster läuft im Browser. Wer die URL einer MP3 kennt, kann sie früher hören –
für ein Geschenk an eine Person kein Problem (Spoilerschutz war ausdrücklich nicht gefordert).

## 2. Kontext

```mermaid
flowchart LR
  H[Hörerin / Hörer<br/>Handy-Browser] -- HTTPS + Basic Auth --> W[(Webspace<br/>Apache)]
  W --- A[index.html, assets/]
  W --- C[days.json, config.json,<br/>constellation.json]
  W --- M[audio/01.mp3 … 24.mp3]
  E[Du: Aufnahme & Pflege] -- tools/deploy.sh<br/>SFTP --> W
```

## 3. Bausteine

```mermaid
flowchart TB
  main[main.tsx<br/>Composition Root] --> ui & application & adapters
  ui[ui/<br/>Komponenten, View-Model, Hooks] --> application
  application[application/<br/>Store, Selektoren, URL-Optionen] --> domain & ports
  adapters[adapters/<br/>localStorage, fetch, Audio, Media Session] --> ports
  ports[ports/<br/>Interfaces] --> domain
  domain[domain/<br/>Kalender, Katalog, Fortschritt, Wiedergabe]
```

Die Pfeile sind Abhängigkeiten. ESLint (`eslint-plugin-boundaries`) bricht den Build, wenn eine Schicht nach außen greift.

| Ordner                 | Verantwortung                                                                                                                                                                   | Tests                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `app/src/domain/`      | Regeln ohne DOM und ohne Uhr: Adventstag in der Zeitzone, Fensterzustände, `days.json` lesen und validieren, Fortschritt (Format kompatibel zu v1), Schlaf-Timer und Ausblenden | Unit, 100 % Coverage                                   |
| `app/src/ports/`       | Interfaces: `Clock`, `ProgressRepository`, `ContentSource`, `AudioPlayer`, `MediaSession`, `Scheduler`, `Downloader`                                                            | –                                                      |
| `app/src/application/` | `createStore`: Zustand als Preact-Signal, Abläufe (Zeremonie, Finale, Wiedergabe, Speichern), visuelle Effekte als Ereignisse                                                   | Unit mit Fakes (`test/fakes.ts`)                       |
| `app/src/adapters/`    | Browser-Implementierungen der Ports                                                                                                                                             | Unit (jsdom/Fakes)                                     |
| `app/src/ui/`          | `sceneView.ts` (View-Model, rein), `scene/*` (Komponenten, Optik 1:1 aus dem Design), `hooks/*` (Animationen direkt am DOM)                                                     | View-Model unit, App-Integration in jsdom, Browser-E2E |
| `tools/`               | Audio kodieren, `days.json` abgleichen, Inhalte prüfen, `.htaccess` rendern, Deploy, Vite-Plugin für `content/`                                                                 | Unit/Integration                                       |

## 4. Laufzeit

**Start:** `main.tsx` liest URL-Optionen (`?test=`, `?dev=`, `?theme=`, `?reset=`), erzeugt Adapter und Store, rendert `<App>`.
`store.start()` lädt `config.json`, `days.json`, `constellation.json` parallel. Fehlen sie, läuft die App mit Standardwerten weiter.

**Fenster öffnen:**

```mermaid
sequenceDiagram
  participant U as Nutzer
  participant UI
  participant S as Store
  participant P as AudioPlayer
  U->>UI: tippt Fenster 3
  UI->>S: tapWindow(3)
  S->>S: windowState = today → Zeremonie
  S-->>UI: Effekt bell (120 ms), particle (650 ms)
  S->>S: Stern leuchtet (1,6 s)
  S->>S: Fahrkarte öffnen (2,7 s)
  S->>P: load(audio/03.mp3, gespeicherte Position)
  U->>UI: Abspielen
  UI->>S: togglePlay()
  S->>P: play()
  loop alle 250 ms
    S->>P: currentTime
    S->>S: tick(): Schlaf-Timer, Ausblenden, „gehört“ ab 95 %
  end
```

**Speichern:** beim Öffnen, Pausieren, Springen, Ende, alle 5 s während der Wiedergabe und beim Verlassen der Seite (`pagehide`, `visibilitychange`).

## 5. Verteilung

| Umgebung            | Was läuft wo                                                                                                                                               |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Produktion          | Shared Hosting (Apache): Inhalt von `dist/` inkl. `content/` im Zielordner, `.htaccess` aus `app/public/.htaccess.tpl`, `.htpasswd` außerhalb des Webroots |
| Lokal               | `docker compose up dev` (Vite), `docker compose up web` (dasselbe Apache-Setup wie beim Hoster, inkl. Basic Auth)                                          |
| Später auch möglich | Prod-Image `nachtzug-web` auf VPS/Raspberry Pi, Inhalte als Volume                                                                                         |

## 6. Querschnittliches

- **Inhalte:** `content/` (gitignored) wird zur Laufzeit geladen. Vorlage: `content.example/`. Ein Vite-Plugin liefert den Ordner im Dev-Server aus (mit HTTP-Range) und kopiert ihn beim Build nach `dist/`.
- **Kompatibilität:** gleiche URL-Parameter, gleiches `days.json`-Format und gleicher localStorage-Schlüssel wie der Design-Prototyp.
- **Sicherheit:** CSP ohne `unsafe-eval`, `X-Content-Type-Options`, `Referrer-Policy: no-referrer`, versteckte Dateien gesperrt.
- **Barrierefreiheit:** alle Bedienelemente haben ARIA-Namen. Die E2E-Tests suchen Elemente über diese Namen und sichern sie damit mit ab.

## 7. Risiken und technische Schulden

| Thema                                  | Einschätzung                                                                                                                                                                                                                                                    |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| iOS „Zum Home-Bildschirm“ + Basic Auth | Die Web-App fragt ggf. erneut nach dem Passwort. Im Safari-Tab bleibt es gespeichert.                                                                                                                                                                           |
| Komponenten in `ui/scene/`             | maschinell aus dem Design-Template übertragen, lange Inline-Styles. Bewusst so gelassen, weil die Optik pixelgenau abgesichert ist ([ADR 0004](adr/0004-abloesung-des-design-exports.md)). Bei größeren Designänderungen schrittweise in CSS-Module überführen. |
| Datumssperre clientseitig              | akzeptiert (siehe oben)                                                                                                                                                                                                                                         |
