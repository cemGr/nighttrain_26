# ADR 0004 – Ablösung des Design-Exports durch Vite + Preact + TypeScript

**Status:** angenommen · 2026-12-01

## Kontext

Die erste Version war ein Export aus einem Design-Tool: ein Template mit `{{ }}`-Platzhaltern und etwa 450 Zeilen
stark verdichteter Logik inline in `index.html`. Ausgeführt wurde beides von einer generierten Laufzeit
(`dc-runtime.js`, 1 900 Zeilen, Quelle nicht verfügbar, Code-Ausführung per `new Function`). Diese Version war weder
testbar noch wartbar und ließ keine strenge CSP zu.

## Entscheidung

- Neuaufbau mit **Vite + Preact + TypeScript (strict)**. Preact, weil es klein ist (~10 kB) und das Komponentenmodell von React bietet.
- Das Template wurde **maschinell** in Preact-Komponenten übertragen (`app/src/ui/scene/`), damit die Optik unverändert bleibt. Die Logik wurde neu und test-first geschrieben (Domain, Store, View-Model).
- **Abnahme per Charakterisierungstests:** Eine Playwright-Suite wurde zuerst gegen die alte Version geschrieben (Abläufe + Screenshots). Die neue Version musste dieselbe Suite bestehen.
- Die simulierte Wiedergabe für fehlende Aufnahmen (`PROTOTYP_FALLBACK`) entfällt. Fehlt eine Aufnahme, zeigt das Fenster „wartet noch auf seine Geschichte“.

## Konsequenzen

- - vollständig getestet, strikte Typen, CSP ohne `unsafe-eval`
- - Fortschritt alter Besucher bleibt erhalten (gleicher localStorage-Schlüssel)
- − Ein Build-Schritt ist nötig (läuft in Docker bzw. im Deploy-Skript)
- − Die Komponenten in `ui/scene/` enthalten lange Inline-Styles aus dem Design (dokumentierte Schuld)
