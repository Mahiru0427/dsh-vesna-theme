import http from 'node:http';
import { join, resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createReadStream, statSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/**
 * 离线自测：不启动 DSH，直接测宿主半边注册的路由能否正确返回图片。
 */
const HERE = fileURLToPath(new URL('.', import.meta.url));
// 本文件在 tests/ 下，assets 在包根
const ASSETS = resolve(HERE, '..', 'assets');
const PREFIX = '/vesna-theme-opt/assets';
const MIME = { '.webp': 'image/webp' };

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function sendFile(req, res, file) {
  let stat;
  try { stat = statSync(file); } catch { return sendJson(res, 404, { error: 'not found' }); }
  if (!stat.isFile()) return sendJson(res, 404, { error: 'not found' });

  const type = MIME[extname(file).toLowerCase()] || 'application/octet-stream';
  const total = stat.size;
  res.setHeader('content-type', type);
  res.setHeader('accept-ranges', 'bytes');
  res.setHeader('cache-control', 'public, max-age=31536000, immutable');

  const range = req.headers.range;
  if (typeof range === 'string') {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (m) {
      let start = m[1] === '' ? null : Number(m[1]);
      let end = m[2] === '' ? null : Number(m[2]);
      if (start === null) { start = Math.max(0, total - end); end = total - 1; }
      else if (end === null || end >= total) end = total - 1;
      if (start > end || start >= total) {
        res.statusCode = 416;
        res.setHeader('content-range', `bytes */${total}`);
        return res.end();
      }
      res.statusCode = 206;
      res.setHeader('content-range', `bytes ${start}-${end}/${total}`);
      res.setHeader('content-length', String(end - start + 1));
      return createReadStream(file, { start, end }).pipe(res);
    }
  }
  res.statusCode = 200;
  res.setHeader('content-length', String(total));
  createReadStream(file).pipe(res);
}

const handler = (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const rest = decodeURIComponent(url.pathname.slice(PREFIX.length));
  const file = resolve(ASSETS, '.' + rest);
  if (file !== ASSETS && !file.startsWith(ASSETS + sep)) return sendJson(res, 403, { error: 'forbidden' });
  return sendFile(req, res, file);
};

const server = http.createServer((req, res) => {
  if (req.url.startsWith(PREFIX)) return handler(req, res);
  sendJson(res, 404, { error: 'not found' });
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;

const cases = [
  ['/vesna-theme-opt/assets/wallpaper.webp', 200, '壁纸'],
  ['/vesna-theme-opt/assets/stickers.webp', 200, '贴纸 sprite'],
  ['/vesna-theme-opt/assets/sticker-0.webp', 200, '单张贴纸'],
  ['/vesna-theme-opt/assets/%2e%2e%2fpackage.json', 403, '目录穿越(编码)'],
  ['/vesna-theme-opt/assets/..%2f..%2fpackage.json', 403, '目录穿越(双重)'],
  ['/vesna-theme-opt/assets/nope.webp', 404, '不存在的文件'],
];

console.log('=== 路由自测 ===');
let pass = 0;
for (const [path, want, label] of cases) {
  await new Promise((done) => {
    http.get(base + path, (res) => {
      let bytes = 0;
      res.on('data', (c) => (bytes += c.length));
      res.on('end', () => {
        const ok = res.statusCode === want;
        if (ok) pass++;
        console.log(`  ${ok ? '✓' : '✗'} ${label.padEnd(16)} ${res.statusCode} (期望 ${want})  ${bytes} 字节  ${res.headers['content-type'] || ''}`);
        done();
      });
    }).on('error', (e) => { console.log('  ✗ ' + label + ' 请求失败: ' + e.message); done(); });
  });
}

console.log('\n=== Range 请求 ===');
await new Promise((done) => {
  http.get(base + '/vesna-theme-opt/assets/wallpaper.webp', { headers: { range: 'bytes=0-1023' } }, (res) => {
    let bytes = 0;
    res.on('data', (c) => (bytes += c.length));
    res.on('end', () => {
      const ok = res.statusCode === 206 && bytes === 1024;
      console.log(`  ${ok ? '✓' : '✗'} 206 + 1024 字节  实际 ${res.statusCode} / ${bytes} 字节`);
      if (ok) pass++;
      done();
    });
  });
});

server.close();
console.log(`\n结果: ${pass}/${cases.length + 1} 通过`);
process.exit(pass === cases.length + 1 ? 0 : 1);
