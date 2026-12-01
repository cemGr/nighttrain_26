# ADR 0001 – Statische Seite ohne Backend

**Status:** angenommen · 2026-12-01

## Kontext

Der Kalender läuft auf einem Shared-Webhosting-Tarif: Apache, FTP/SFTP, kein Root, keine dauerhaft laufenden Prozesse.
Es gibt nur eine Person als Publikum. Die Fenster müssen nicht serverseitig gesperrt werden.

## Entscheidung

Der Kalender wird als rein statische Seite gebaut (HTML/JS/CSS + JSON + MP3). Logik und Fortschritt liegen im Browser (localStorage).

## Konsequenzen

- - läuft auf jedem Webspace, keine Serverwartung, keine Angriffsfläche durch eigenen Code auf dem Server
- - Inhalte sind einfache Dateien, die sich mit jedem FTP-Programm austauschen lassen
- − Fortschritt ist an Gerät und Browser gebunden (kein Sync zwischen Handy und Tablet)
- − Die Datumssperre lässt sich umgehen, wenn man die MP3-URLs kennt (akzeptiert)
