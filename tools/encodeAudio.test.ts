/** Integrationstest für tools/encode-audio.sh – läuft nur dort, wo ffmpeg installiert ist (tools-Container). */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseFfprobe } from './content/ffprobe';

const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0;

function workspace() {
  const root = mkdtempSync(join(tmpdir(), 'nz-encode-'));
  const recordings = join(root, 'recordings');
  const content = join(root, 'content');
  mkdirSync(recordings);
  mkdirSync(join(content, 'audio'), { recursive: true });
  writeFileSync(
    join(content, 'days.json'),
    JSON.stringify({ days: [{ day: 3, title: 'Die Blumen der kleinen Ida' }] }),
  );
  // 6 s Stereo-Ton, deutlich zu leise aufgenommen
  spawnSync('ffmpeg', [
    '-loglevel',
    'error',
    '-f',
    'lavfi',
    '-i',
    'sine=frequency=330:duration=6',
    '-af',
    'volume=-30dB',
    '-ac',
    '2',
    join(recordings, '03.wav'),
  ]);
  return { recordings, content };
}

const encode = (recordings: string, content: string, ...args: string[]) =>
  spawnSync('bash', ['tools/encode-audio.sh', ...args], {
    encoding: 'utf8',
    env: { ...process.env, RECORDINGS_DIR: recordings, CONTENT_DIR: content },
  });

const probe = (file: string) =>
  parseFfprobe(
    spawnSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-show_entries',
        'format=duration,bit_rate:stream=channels',
        '-of',
        'json',
        file,
      ],
      {
        encoding: 'utf8',
      },
    ).stdout,
  );

describe.skipIf(!hasFfmpeg)('encode-audio.sh', () => {
  it('macht aus der Aufnahme eine normalisierte Mono-MP3 mit Titel', () => {
    const { recordings, content } = workspace();
    const result = encode(recordings, content);
    expect(result.status, result.stderr).toBe(0);

    const output = join(content, 'audio', '03.mp3');
    const info = probe(output);
    expect(info.channels).toBe(1);
    expect(info.bitRate).toBeGreaterThan(70_000);
    expect(info.bitRate).toBeLessThan(90_000);
    expect(info.duration).toBeCloseTo(6, 0);

    const tags = spawnSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format_tags=title,album', '-of', 'default=nw=1', output],
      {
        encoding: 'utf8',
      },
    ).stdout;
    expect(tags).toContain('Die Blumen der kleinen Ida');
    expect(tags).toContain('Der Nachtzug');

    const loudness = spawnSync(
      'ffmpeg',
      ['-hide_banner', '-i', output, '-af', 'ebur128', '-f', 'null', '-'],
      {
        encoding: 'utf8',
      },
    ).stderr;
    const integrated = Number(/Integrated loudness:\s+I:\s+(-?[\d.]+) LUFS/.exec(loudness)?.[1]);
    expect(integrated).toBeGreaterThan(-20);
    expect(integrated).toBeLessThan(-16);
  });

  it('überspringt aktuelle Dateien und baut mit --force neu', () => {
    const { recordings, content } = workspace();
    encode(recordings, content);
    const output = join(content, 'audio', '03.mp3');
    utimesSync(output, new Date('2030-01-01'), new Date('2030-01-01'));

    expect(encode(recordings, content).stdout).toContain('03: aktuell');
    expect(statSync(output).mtime.getFullYear()).toBe(2030);

    encode(recordings, content, '--force');
    expect(statSync(output).mtime.getFullYear()).not.toBe(2030);
  });

  it('meldet einen leeren Aufnahme-Ordner verständlich', () => {
    const { content } = workspace();
    const empty = mkdtempSync(join(tmpdir(), 'nz-empty-'));
    const result = encode(empty, content);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Keine Aufnahmen');
  });
});
