# ADR 0003 – Passwortschutz per HTTP Basic Auth

**Status:** angenommen · 2026-12-01

## Kontext

Seite und Audios sollen nur für eine Person erreichbar sein. Es gibt kein Backend für ein eigenes Login.

## Entscheidung

Basic Auth über `.htaccess`/`.htpasswd`, die jeder Apache-Hoster unterstützt (oft auch als „Verzeichnisschutz“ im Kundenmenü).
Die `.htpasswd` liegt außerhalb des Webroots, ihr Pfad wird beim Deploy in die Vorlage `app/public/.htaccess.tpl` eingesetzt.
HTTPS wird erzwungen, damit das Passwort nicht im Klartext übertragen wird.

## Konsequenzen

- - schützt Seite **und** Audiodateien mit einem Mechanismus
- - der Browser merkt sich die Zugangsdaten
- − Das Manifest braucht `crossorigin="use-credentials"`, sonst kommt 401 (ist umgesetzt).
- − Eine iOS-Homescreen-App fragt ggf. erneut nach dem Passwort.
