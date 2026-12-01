/**
 * 宿主半边：注册静态资源路由，把 assets/*.webp 以真实 HTTP 文件的形式供客户端引用。
 *
 * 上游 0.3.6 的宿主半边是空函数，所有图片都以 base64 内联在 client.js 里，
 * 导致客户端 bundle 达到 6.36 MB。这里改为按需 HTTP 加载：
 *   - 浏览器可以并行请求、单独缓存、支持 Range
 *   - client.js 只剩代码与 CSS，约几十 KB
 */
import { fileURLToPath } from 'node:url';
import { createReadStream, statSync } from 'node:fs';
import { join, resolve, sep, extname } from 'node:path';

export const name = 'vesna-theme-opt';
export const inject = ['webServer'];

const HERE = fileURLToPath(new URL('.', import.meta.url));
const ASSETS = resolve(HERE, '..', 'assets');
const PREFIX = '/vesna-theme-opt/assets';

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
  // 资源内容不会变（同名文件即同内容），可长缓存
  res.setHeader('cache-control', 'public, max-age=31536000, immutable');

  // 只处理最常见的单区间 Range
  const range = req.headers.range;
  if (typeof range === 'string') {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (m) {
      let start = m[1] === '' ? null : Number(m[1]);
      let end = m[2] === '' ? null : Number(m[2]);
      if (start === null && end === null) {
        // 语法不合法，按整文件处理
      } else {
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
        createReadStream(file, { start, end }).pipe(res);
        return;
      }
    }
  }

  res.statusCode = 200;
  res.setHeader('content-length', String(total));
  createReadStream(file).pipe(res);
}

export function apply(ctx) {
  const webServer = ctx.webServer;
  if (!webServer) return;

  ctx.effect(() =>
    webServer.register({
      kind: 'prefix',
      path: PREFIX,
      handler: (req, res) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const rest = decodeURIComponent(url.pathname.slice(PREFIX.length));

        // 防目录穿越：解析后必须仍在 ASSETS 内
        const file = resolve(ASSETS, '.' + rest);
        if (file !== ASSETS && !file.startsWith(ASSETS + sep)) {
          sendJson(res, 403, { error: 'forbidden' });
          return;
        }
        return sendFile(req, res, file);
      },
    }),
  );
}
