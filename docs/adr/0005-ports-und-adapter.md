# ADR 0005 – Ports & Adapters für Testbarkeit

**Status:** angenommen · 2026-12-01

## Kontext

Die Kernabläufe hängen an Zeit (Datum, Timer, Zeremonie-Timings), Audio, localStorage und Netzwerk.
Solche Abhängigkeiten machen Tests langsam und nicht deterministisch.

## Entscheidung

- `domain/` ist rein: keine DOM-Zugriffe, kein `Date.now()`, kein Speicher.
- `application/` spricht nur mit Interfaces in `ports/`. Browser-Implementierungen liegen in `adapters/`, Test-Doubles in `test/fakes.ts`, darunter ein `FakeScheduler` mit virtueller Zeit.
- Nur `main.tsx` (Composition Root) kennt die konkreten Adapter.
- ESLint (`eslint-plugin-boundaries`) prüft die Abhängigkeitsrichtung.

## Konsequenzen

- - Zeremonie, Schlaf-Timer (15 min) und Finale lassen sich in Millisekunden testen
- - Adapter sind austauschbar (z. B. später ein Server-Sync statt localStorage)
- − etwas mehr Struktur als bei einer kleinen App üblich
