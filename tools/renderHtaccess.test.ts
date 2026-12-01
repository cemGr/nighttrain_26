import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const template = 'app/public/.htaccess.tpl';

function render(...args: string[]) {
  const out = join(mkdtempSync(join(tmpdir(), 'nz-htaccess-')), '.htaccess');
  const result = spawnSync('sh', ['tools/render-htaccess.sh', template, out, ...args], {
    encoding: 'utf8',
  });
  const text = result.status === 0 ? readFileSync(out, 'utf8') : '';
  return { ...result, text };
}

describe('render-htaccess.sh', () => {
  it('setzt Passwortschutz und HTTPS-Umleitung', () => {
    const { status, text } = render('/home/kunde/.htpasswd-nachtzug', 'on', 'on');
    expect(status).toBe(0);
    expect(text).toContain('AuthUserFile "/home/kunde/.htpasswd-nachtzug"');
    expect(text).toContain('Require valid-user');
    expect(text).toContain('RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]');
    expect(text).not.toMatch(/#@|__HTPASSWD_PATH__/);
  });

  it('lässt Passwortschutz und HTTPS weg, wenn abgeschaltet', () => {
    const { status, text } = render('/egal', 'off', 'off');
    expect(status).toBe(0);
    expect(text).not.toContain('AuthType');
    expect(text).not.toContain('RewriteCond %{HTTPS}');
    expect(text).toContain('X-Robots-Tag');
  });

  it('besteht auf einem absoluten Pfad ohne Sonderzeichen', () => {
    for (const path of ['relativ/.htpasswd', '/mit "anführung"', '/mit|pipe']) {
      const { status, stderr } = render(path, 'on', 'on');
      expect(status).toBe(1);
      expect(stderr).toContain('absoluter Pfad');
    }
  });

  it('erklärt die Benutzung bei falschen Argumenten', () => {
    const { status, stderr } = render('/x', 'vielleicht', 'on');
    expect(status).toBe(2);
    expect(stderr).toContain('Aufruf:');
  });
});
