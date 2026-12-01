# Betrieb – Einrichten, Veröffentlichen, Pflegen

## Einmalig einrichten

1. **Inhalte anlegen:** `cp -r content.example content`, dann in `content/config.json` Name, Widmung, Abschiedstext,
   Startdatum und Theme eintragen. In `content/days.json` stehen deine 24 Kapitel (`title`, `chapter` wird als „Halt“ angezeigt, `teaser`).
2. **Zugangsdaten:** `cp .env.example .env` und ausfüllen. Die Datei wird nicht eingecheckt.
3. **SFTP-Zugang beim Hoster:** Lege im Kundenmenü möglichst einen eigenen SFTP-Benutzer an, der nur das Kalender-Verzeichnis sieht.
   Hinterlege dort deinen öffentlichen SSH-Schlüssel (`~/.ssh/id_ed25519.pub`) und lade den Schlüssel in den Agent: `ssh-add ~/.ssh/id_ed25519`.
   Einmal per Hand verbinden (`ssh benutzer@host`), damit der Host in `~/.ssh/known_hosts` landet.
   Bietet der Tarif nur FTP, setze `DEPLOY_PROTOCOL=ftps` und übergib das Passwort nur beim Aufruf: `LFTP_PASSWORD=… docker compose run --rm deploy`.
4. **Passwort für die Seite:**

   ```bash
   mkdir -p .deploy && docker compose run --rm tools htpasswd -cB .deploy/.htpasswd mara
   ```

   Lade `.deploy/.htpasswd` per SFTP in einen Ordner **außerhalb** des Webroots hoch und trage den absoluten Pfad als `HTPASSWD_PATH` in `.env` ein.
   Den absoluten Pfad zeigt meist das Kundenmenü an („Pfad zum Homeverzeichnis“).
   Viele Hoster bieten auch einen „Verzeichnisschutz“ im Menü. Der ist gleichwertig, dann `HTPASSWD_PATH` auf die vom Hoster erzeugte Datei setzen.

## Veröffentlichen

```bash
docker compose run --rm deploy --dry-run
```

Der Probelauf führt alle Tests aus, prüft die Inhalte, baut die Seite, erzeugt die `.htaccess` und zeigt die Dateien, die übertragen würden.
Wenn das passt:

```bash
docker compose run --rm deploy
```

Danach im Browser prüfen: Die Seite muss nach dem Passwort fragen. Danach öffnen sich die Fenster, und die Audios lassen sich abspielen und spulen.

## Pflege im Dezember

| Aufgabe                | Vorgehen                                                                                                                                                    |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Neue Aufnahme          | `recordings/NN.wav` → `encode-audio.sh NN` → `sync-days.ts` → `deploy`                                                                                      |
| Aufnahme ersetzen      | wie oben. Audios werden mit `no-cache` ausgeliefert, die neue Fassung ist sofort da.                                                                        |
| Text korrigieren       | `content/days.json` bearbeiten → `deploy`                                                                                                                   |
| Kalender selbst testen | `https://…/?test=7` simuliert den 7. Dezember (eigener Speicher, Badge „Testmodus“), `?dev=1` zeigt das Vorschau-Panel, `?reset=1` setzt den Zustand zurück |

## Fehlersuche

| Symptom                                           | Ursache / Lösung                                                                                                       |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 500 Internal Server Error                         | `HTPASSWD_PATH` falsch oder Datei fehlt. Pfad muss absolut sein und zur hochgeladenen Datei passen.                    |
| Passwortabfrage kommt nicht                       | Der Hoster erlaubt kein `AuthType` in `.htaccess` → „Verzeichnisschutz“ im Kundenmenü nutzen                           |
| Spulen springt zurück an den Anfang               | Server liefert keine Range-Antworten (Apache kann das; prüfen: `curl -I -H "Range: bytes=0-1" …/audio/01.mp3` → `206`) |
| „Dieses Fenster wartet noch auf seine Geschichte“ | Eintrag fehlt in `days.json`, `audio` ist `null` oder die Datei fehlt → `check-content.ts`                             |
| Fortschritt weg                                   | Privater Modus oder gelöschte Website-Daten: Fortschritt liegt nur im Browser (ADR 0001)                               |

## Lokal wie beim Hoster testen

```bash
docker compose up -d --build web
```

Dann <http://localhost:8080> öffnen (Benutzer/Passwort aus `.env`: `BASIC_AUTH_USER`/`BASIC_AUTH_PASSWORD`).
Das ist dasselbe Apache-Setup mit derselben `.htaccess`, die Inhalte kommen aus `CONTENT_DIR`.
