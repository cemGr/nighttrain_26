import { describe, expect, it } from 'vitest';
import { parseFfprobe } from './ffprobe';

describe('parseFfprobe', () => {
  it('liest Länge, Bitrate und Kanäle', () => {
    const json = JSON.stringify({
      streams: [{ channels: 1 }],
      format: { duration: '60.055510', bit_rate: '32029' },
    });
    expect(parseFfprobe(json)).toEqual({ duration: 60.05551, bitRate: 32_029, channels: 1 });
  });

  it('liefert null für fehlende Angaben', () => {
    expect(parseFfprobe('{"streams":[],"format":{}}')).toEqual({
      duration: null,
      bitRate: null,
      channels: null,
    });
  });

  it('übersteht kaputte Ausgaben', () => {
    expect(parseFfprobe('kein json')).toEqual({ duration: null, bitRate: null, channels: null });
  });
});
