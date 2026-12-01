/** Tests für tools/deploy.sh mit Platzhaltern für npm, Inhalts-Check und lftp (kein echter Upload). */
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function setup(env: Record<string, string>, options: { checkFails?: boolean } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'nz-deploy-'));
  const bin = join(root, 'bin');
  const dist = join(root, 'dist');
  mkdirSync(bin);
  const stub = (name: string, body: string) => {
    writeFileSync(join(bin, name), `#!/bin/sh\n${body}\n`);
    chmodSync(join(bin, name), 0o755);
  };
  // „npm run build“ legt ein minimales dist/ an
  stub(
    'npm',
    `mkdir -p "${dist}/assets" && echo "<html>" > "${dist}/index.html" && cp app/public/.htaccess.tpl "${dist}/.htaccess.tpl"`,
  );
  stub('check', options.checkFails ? 'echo "FEHLER: Tag 3" ; exit 1' : 'exit 0');
  stub('lftp', `cat > "${root}/lftp-script"`);
  const envFile = join(root, '.env');
  writeFileSync(
    envFile,
    Object.entries(env)
      .map(([k, v]) => `${k}=${v}`)
      .join('\n') + '\n',
  );

  const run = (...args: string[]) =>
    spawnSync('bash', ['tools/deploy.sh', ...args], {
      encoding: 'utf8',
      env: {
        ...process.env,
        PATH: `${bin}:${process.env.PATH}`,
        ENV_FILE: envFile,
        DIST_DIR: dist,
        CHECK_CMD: 'check',
        SKIP_VERIFY: '1',
      },
    });
  const lftpScript = () =>
    existsSync(join(root, 'lftp-script')) ? readFileSync(join(root, 'lftp-script'), 'utf8') : null;
  return { run, dist, lftpScript };
}

const valid = {
  DEPLOY_HOST: 'ssh.example.org',
  DEPLOY_USER: 'kalender',
  DEPLOY_PATH: '/html/nachtzug',
  HTPASSWD_PATH: '/home/kunde/.htpasswd-nachtzug',
};

describe('deploy.sh', () => {
  it('bricht mit klarer Meldung ab, wenn Einstellungen fehlen', () => {
    const { run, lftpScript } = setup({ DEPLOY_HOST: 'ssh.example.org' });
    const result = run('--dry-run');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('DEPLOY_USER fehlt');
    expect(lftpScript()).toBeNull();
  });

  it('Probelauf: baut, erzeugt die .htaccess und zeigt nur, was hochgeladen würde', () => {
    const { run, dist, lftpScript } = setup(valid);
    const result = run('--dry-run');
    expect(result.status, result.stderr).toBe(0);

    const htaccess = readFileSync(join(dist, '.htaccess'), 'utf8');
    expect(htaccess).toContain('AuthUserFile "/home/kunde/.htpasswd-nachtzug"');
    expect(htaccess).toContain('RewriteRule ^ https://');
    expect(existsSync(join(dist, '.htaccess.tpl'))).toBe(false);

    const script = lftpScript() ?? '';
    expect(script).toContain('open sftp://kalender@ssh.example.org');
    expect(script).toContain(
      `mirror --reverse --dry-run --verbose --exclude-glob .htaccess.tpl "${dist}/" "/html/nachtzug/"`,
    );
    expect(script).toContain('--delete');
    expect(result.stdout).toContain('Probelauf');
  });

  it('nutzt FTPS, wenn so eingestellt', () => {
    const { run, lftpScript } = setup({ ...valid, DEPLOY_PROTOCOL: 'ftps', DEPLOY_PORT: '21' });
    expect(run('--dry-run').status).toBe(0);
    expect(lftpScript()).toContain('open ftp://kalender@ssh.example.org:21');
    expect(lftpScript()).toContain('set ftp:ssl-force true');
  });

  it('lädt nichts hoch, wenn die Inhaltsprüfung Fehler findet', () => {
    const { run, lftpScript } = setup(valid, { checkFails: true });
    const result = run('--dry-run');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Inhaltsprüfung');
    expect(lftpScript()).toBeNull();
  });

  it('echter Upload ohne --dry-run', () => {
    const { run, lftpScript } = setup(valid);
    expect(run().status).toBe(0);
    expect(lftpScript()).not.toContain('--dry-run');
  });
});
