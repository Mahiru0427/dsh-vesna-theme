import { fileURLToPath } from 'node:url';
import { createReadStream, statSync } from 'node:fs';
import { resolve, sep, extname } from 'node:path';

export const name = 'vesna-theme';
export const inject = ['webServer'];

const HERE = fileURLToPath(new URL('.', import.meta.url));
const ASSETS = resolve(HERE, '..', 'assets');
const PREFIX = '/vesna-theme/assets';

const MIME = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function safeDecode(raw) {
  let current = raw;
  for (let i = 0; i < 3; i++) {
    let next;
    try {
      next = decodeURIComponent(current);
    } catch {
      return null;
    }
    if (next === current) break;
    current = next;
  }
  if (current.includes('\0')) return null;
  return current;
}

function sendFile(req, res, file) {
  let stat;
  try {
    stat = statSync(file);
  } catch {
    sendJson(res, 404, { error: 'not found' });
    return;
  }
  if (!stat.isFile()) {
    sendJson(res, 404, { error: 'not found' });
    return;
  }

  const type = MIME[extname(file).toLowerCase()] || 'application/octet-stream';
  const total = stat.size;

  res.setHeader('content-type', type);
  res.setHeader('accept-ranges', 'bytes');
  res.setHeader('cache-control', 'public, max-age=31536000, immutable');

  const range = req.headers?.range;
  if (typeof range === 'string') {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (m) {
      let start = m[1] === '' ? null : Number(m[1]);
      let end = m[2] === '' ? null : Number(m[2]);
      if (start !== null || end !== null) {
        if (start === null) {
          start = Math.max(0, total - end);
          end = total - 1;
        } else if (end === null || end >= total) {
          end = total - 1;
        }
        if (start > end || start >= total) {
          res.statusCode = 416;
          res.setHeader('content-range', `bytes */${total}`);
          res.end();
          return;
        }
        res.statusCode = 206;
        res.setHeader('content-range', `bytes ${start}-${end}/${total}`);
        res.setHeader('content-length', String(end - start + 1));
        if (req.method === 'HEAD') {
          res.end();
          return;
        }
        createReadStream(file, { start, end }).pipe(res);
        return;
      }
    }
  }

  res.statusCode = 200;
  res.setHeader('content-length', String(total));
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(file).pipe(res);
}

export function createAssetHandler(assetsDir = ASSETS, prefix = PREFIX) {
  const root = resolve(assetsDir);
  return (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      sendJson(res, 405, { error: 'method not allowed' });
      return;
    }
    const rawUrl = req.url ?? '/';
    const qIdx = rawUrl.indexOf('?');
    const rawPath = qIdx >= 0 ? rawUrl.slice(0, qIdx) : rawUrl;
    if (!rawPath.startsWith(prefix + '/')) {
      sendJson(res, 404, { error: 'not found' });
      return;
    }
    const relEncoded = rawPath.slice(prefix.length + 1);
    const rel = safeDecode(relEncoded);
    if (rel === null || rel === '') {
      sendJson(res, 403, { error: 'forbidden' });
      return;
    }
    if (rel.startsWith('/') || rel.startsWith('\\')) {
      sendJson(res, 403, { error: 'forbidden' });
      return;
    }
    const file = resolve(root, rel);
    if (file !== root && !file.startsWith(root + sep)) {
      sendJson(res, 403, { error: 'forbidden' });
      return;
    }
    sendFile(req, res, file);
  };
}

export function apply(ctx) {
  const webServer = ctx?.webServer;
  if (!webServer || typeof webServer.register !== 'function') return;
  const handler = createAssetHandler(ASSETS, PREFIX);
  ctx.effect(() =>
    webServer.register({
      kind: 'prefix',
      path: PREFIX,
      handler,
    }),
  );
}
