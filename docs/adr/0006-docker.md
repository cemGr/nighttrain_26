# ADR 0006 – Docker für Entwicklung, Tests und Auslieferung

**Status:** angenommen · 2026-12-01

## Kontext

Lokal ist Node 20 installiert, die Werkzeuge brauchen Node ≥ 22.12. Dazu kommen ffmpeg, lftp und Playwright-Browser.
Der Webhoster nutzt Apache mit `.htaccess`.

## Entscheidung

- Ein mehrstufiges `Dockerfile` (`deps → dev → build → prod`) und `docker-compose.yml` mit den Diensten `dev`, `unit`, `verify`, `web`, `web-e2e`, `e2e`, `tools`, `deploy`.
- `prod` basiert auf `httpd:2.4-alpine` mit `AllowOverride All` und nutzt dieselbe `.htaccess`-Vorlage und dasselbe Render-Skript wie der Deploy. So wird lokal genau das getestet, was beim Hoster läuft.
- Container laufen als Benutzer `node` (UID 1000), damit erzeugte Dateien dir gehören.

## Konsequenzen

- - identische Umgebung für Entwicklung, Tests und Deploy, unabhängig von der lokalen Node-Version
- - das Prod-Image ermöglicht später einen Umzug auf VPS/Pi ohne Umbau
- − Docker muss installiert sein. Der erste Build dauert einige Minuten.
