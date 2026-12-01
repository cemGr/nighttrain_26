# Der Nachtzug – Audio-Adventskalender

Statische Website, ohne Build. Alles, was auf den Server muss, liegt in `site/`.
Optik und Abläufe stammen 1:1 aus dem Claude-Design-Prototyp (`design/Nachtzug.dc.html`).

## Vor dem Start einmal ausfüllen

`site/config.js`: `NAME`, `WIDMUNGSTEXT`, `FINALTEXT`, Theme (`lila`, `mint`, `weihnacht`).
Für den Live-Betrieb `PROTOTYP_FALLBACK: false` setzen, sonst wird bei fehlender Aufnahme simuliert abgespielt.

## Einen Tag ergänzen

1. Aufnahme als `site/audio/07.mp3` hochladen (mono, 64–96 kbit/s; m4a geht auch).
2. In `site/days.json` den Eintrag für Tag 7 prüfen: `title`, `chapter` (wird als „Halt“ angezeigt), `teaser`, `duration` (Sekunden, nur Anzeige bis die Datei geladen ist), `audio`.
   `"audio": null` bedeutet: Aufnahme fehlt noch.
3. Spoilerschutz: Die Datumssperre im Browser ist nur Kosmetik. Lade Einträge und Audios erst kurz vor dem jeweiligen Tag hoch.
   Fehlt ein Eintrag ganz, zeigt das Fenster „Dieses Fenster wartet noch auf seine Geschichte“.

`days.json` enthält im Moment Platzhalter-Märchen aus dem Design (Andersen). Ersetze sie durch deine Kapitel.

## Testmodus (per URL)

- `?test=0` Countdown vor dem Start, `?test=1` … `?test=24` simuliert den Tag
- `?theme=lila|mint|weihnacht` Theme vorübergehend wechseln
- `?reset=1` gespeicherten Zustand löschen (Willkommen, geöffnete Fenster, Hörpositionen)
- `?dev=1` blendet zusätzlich das Vorschau-Panel aus dem Design ein (inkl. Zeitraffer)

Im Testmodus wird ein eigener Speicher benutzt, der echte Fortschritt bleibt unberührt. Ein Badge „Testmodus“ ist oben links sichtbar.
„Heute“ ist sonst das Datum in Europe/Berlin (`ZEITZONE`, `START_DATUM` in config.js).

## Sternbild und Kulisse tauschen

- `site/constellation.json`: 24 Sterne (`day`, `x`, `y` in Pixeln der 360×800-Bühne) und `lines` als Paare von Tagen.
- Der Zug ist der Block zwischen `stripRef` und dem Ende der Waggons im Template in `site/index.html`.
  Für eine Haus-Kulisse diesen Block ersetzen und die 24 Buttons mit `data-win="1…24"` behalten.

## Veröffentlichen

Den Inhalt von `site/` auf einen beliebigen statischen Webserver kopieren (HTTPS empfohlen).

- Der Server muss HTTP-Range-Anfragen unterstützen (Apache und nginx tun das), sonst funktioniert Spulen nicht.
- `noindex` ist gesetzt, `robots.txt` sperrt alles. Für echten Schutz zusätzlich Basic Auth vor die Seite.
- Lokal testen: `cd site && npx http-server -p 8080` (python3 -m http.server kann kein Range, dort geht Spulen nicht).

## Technik

- `index.html`: Design-Template plus Logik (eigene Klasse `Component`).
- `js/dc-runtime.js`: Laufzeit aus dem Design-Export mit einem markierten Patch, `js/vendor/`: React 18.3.1 (lokal, keine externen Requests).
- Schriften Lora und DM Sans liegen lokal in `fonts/`.
- Gespeichert wird in localStorage (`nachtzug-state-v1`): begrüßt, geöffnete und gehörte Fenster, Hörposition je Tag.

Erweiterungspunkte als Kommentar im Code: leises Zuggeräusch während der Fahrt, Haus-Kulisse.
