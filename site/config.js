// Der Nachtzug – Einstellungen. Nur diese Datei (und days.json) musst du anfassen.
window.NZ_CONFIG = {
  NAME: '[NAME]',
  WIDMUNGSTEXT: '[WIDMUNGSTEXT]',
  FINALTEXT: 'Ole Luköie spannt zum Abschied seinen bunten Schirm über dir auf. Vierundzwanzig Lichter brennen – schlaf gut.',
  START_DATUM: '2026-12-01',      // Tag 1, Format JJJJ-MM-TT
  ZEITZONE: 'Europe/Berlin',      // "Heute" wird in dieser Zeitzone bestimmt
  THEME: 'lila',                  // 'lila' | 'mint' | 'weihnacht'
  FENSTER: 'figuren',             // 'figuren' | 'passagiere' | 'motive' (was hinter geöffneten Fenstern zu sehen ist)
  SCHNEE: true,
  // Fehlt die Audiodatei eines Tages, läuft eine simulierte Wiedergabe (nur für den Prototyp).
  // Für den Live-Betrieb auf false setzen: Dann zeigt das Fenster „wartet noch auf seine Geschichte“.
  PROTOTYP_FALLBACK: true
};
