/** Kleine, reine Formatierungs-Helfer für Anzeige und Dateinamen. */

/** Sekunden → „m:ss“. */
export function formatTime(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

const UMLAUTS: Record<string, string> = {
  ä: 'ae',
  ö: 'oe',
  ü: 'ue',
  Ä: 'Ae',
  Ö: 'Oe',
  Ü: 'Ue',
  ß: 'ss',
};

/** Lesbarer, dateisystemtauglicher Name: „Die Blumen der kleinen Ida“ → „Die-Blumen-der-kleinen-Ida“. */
export function slug(text: string): string {
  return Object.entries(UMLAUTS)
    .reduce((result, [umlaut, replacement]) => result.replaceAll(umlaut, replacement), text)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Dateiendung einer Audio-URL in Kleinbuchstaben; „mp3“, wenn keine erkennbar ist. */
export function fileExtension(url: string | null): string {
  const match = /\.([a-z0-9]{2,4})(?:[?#]|$)/i.exec(url ?? '');
  return match?.[1]?.toLowerCase() ?? 'mp3';
}

export function downloadFileName(
  day: number,
  title: string,
  chapter: string,
  audioUrl: string,
): string {
  const parts = [`Tuerchen-${pad2(day)}`, slug(title), chapter ? slug(chapter) : ''].filter(
    Boolean,
  );
  return `${parts.join('_')}.${fileExtension(audioUrl)}`;
}

/** Bytes → „12,4 MB“ (MiB, eine Nachkommastelle, deutsches Komma). */
export function formatMegabytes(bytes: number): string {
  const rounded = Math.round((bytes / 1_048_576) * 10) / 10;
  return `${String(rounded).replace('.', ',')} MB`;
}
