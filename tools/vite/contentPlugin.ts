/**
 * Vite-Plugin für den Inhalts-Ordner (days.json, config.json, constellation.json, audio/).
 *
 * Inhalte sind bewusst nicht Teil von `app/public`: Sie sind privat (gitignored) und ändern sich
 * unabhängig vom Code. Im Dev-Server werden sie direkt ausgeliefert (mit HTTP-Range, damit Spulen
 * funktioniert), beim Build nach `dist/` kopiert.
 */
import { cpSync, createReadStream, existsSync, statSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';

export type ByteRange = { start: number; end: number };

const CONTENT_TYPES: Record<string, string> = {
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.txt': 'text/plain; charset=utf-8',
};

/** Reihenfolge: CONTENT_DIR → content/ → content.example/ */
export function resolveContentDir(projectRoot: string, envDir: string | undefined): string {
  if (envDir) return isAbsolute(envDir) ? envDir : join(projectRoot, envDir);
  const personal = join(projectRoot, 'content');
  return existsSync(personal) ? personal : join(projectRoot, 'content.example');
}

/** Bildet eine Request-URL auf eine Datei im Content-Ordner ab; null, wenn es keine passende Datei gibt. */
export function resolveRequestPath(contentDir: string, url: string, base = '/'): string | null {
  let pathname: string;
  try {
    pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  } catch {
    return null;
  }
  if (base !== '/' && pathname.startsWith(base)) pathname = '/' + pathname.slice(base.length);

  const root = resolve(contentDir);
  const file = resolve(root, '.' + pathname);
  const rel = relative(root, file);
  if (rel === '' || rel.startsWith('..') || isAbsolute(rel) || rel.split(sep).includes('..')) {
    return null;
  }
  return existsSync(file) && statSync(file).isFile() ? file : null;
}

/** Wertet einen `Range`-Header aus (nur ein Bereich, wie ihn Audio-Elemente senden). */
export function parseRange(
  header: string | undefined,
  size: number,
): ByteRange | 'unsatisfiable' | null {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) return 'unsatisfiable';
  const [, from = '', to = ''] = match;

  let start: number;
  let end: number;
  if (from === '') {
    const suffix = Number(to);
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(from);
    end = to === '' ? size - 1 : Math.min(Number(to), size - 1);
  }
  return start >= size || start > end ? 'unsatisfiable' : { start, end };
}

export function contentTypeFor(file: string): string {
  return CONTENT_TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream';
}

function sendFile(req: IncomingMessage, res: ServerResponse, file: string): void {
  const size = statSync(file).size;
  const range = parseRange(req.headers.range, size);
  res.setHeader('Content-Type', contentTypeFor(file));
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'no-cache');

  if (range === 'unsatisfiable') {
    res.statusCode = 416;
    res.setHeader('Content-Range', `bytes */${size}`);
    res.end();
    return;
  }
  const { start, end } = range ?? { start: 0, end: size - 1 };
  res.statusCode = range ? 206 : 200;
  res.setHeader('Content-Length', String(end - start + 1));
  if (range) res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(file, { start, end }).pipe(res);
}

export function nachtzugContent(projectRoot: string): Plugin {
  const contentDir = resolveContentDir(projectRoot, process.env.CONTENT_DIR);
  let config: ResolvedConfig;

  return {
    name: 'nachtzug-content',
    configResolved(resolved) {
      config = resolved;
    },
    configureServer(server) {
      server.config.logger.info(`[nachtzug] Inhalte aus ${contentDir}`);
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        const file = resolveRequestPath(contentDir, req.url ?? '/', server.config.base);
        if (!file) return next();
        sendFile(req, res, file);
      });
    },
    closeBundle() {
      if (process.env.SKIP_CONTENT === '1') return;
      const outDir = resolve(config.root, config.build.outDir);
      cpSync(contentDir, outDir, { recursive: true });
      config.logger.info(`[nachtzug] Inhalte aus ${contentDir} nach ${outDir} kopiert`);
    },
  };
}
