import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAssetHandler } from '../lib/index.js';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const ASSETS = resolve(HERE, '..', 'assets');

function request(server, path, headers = {}) {
  const { port } = server.address();
  return new Promise((resolveReq, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path, method: 'GET', headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolveReq({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('static asset route serves webp, supports Range and blocks traversal', async () => {
  const server = http.createServer(createAssetHandler(ASSETS, '/vesna-theme/assets'));
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try {
    const wp = await request(server, '/vesna-theme/assets/wallpaper.webp?v=0.3.8');
    assert.equal(wp.status, 200);
    assert.equal(wp.headers['content-type'], 'image/webp');
    assert.match(wp.headers['cache-control'], /immutable/);
    assert.ok(wp.body.length > 1000);

    const st = await request(server, '/vesna-theme/assets/sticker-0.webp');
    assert.equal(st.status, 200);
    assert.equal(st.headers['content-type'], 'image/webp');

    const partial = await request(server, '/vesna-theme/assets/wallpaper.webp', { Range: 'bytes=0-15' });
    assert.equal(partial.status, 206);
    assert.equal(partial.body.length, 16);
    assert.match(partial.headers['content-range'], /^bytes 0-15\//);

    const oor = await request(server, '/vesna-theme/assets/wallpaper.webp', { Range: 'bytes=999999999-' });
    assert.equal(oor.status, 416);

    const missing = await request(server, '/vesna-theme/assets/nope.webp');
    assert.equal(missing.status, 404);

    for (const bad of [
      '/vesna-theme/assets/../package.json',
      '/vesna-theme/assets/%2e%2e%2fpackage.json',
      '/vesna-theme/assets/%252e%252e%252fpackage.json',
    ]) {
      const res = await request(server, bad);
      assert.ok(res.status === 403 || res.status === 404, `expected 403/404 for ${bad}, got ${res.status}`);
      assert.notEqual(res.status, 200);
      assert.ok(!res.body.toString('utf8').includes('"dsh-vesna-theme"'), `leaked package.json for ${bad}`);
    }
  } finally {
    await new Promise((r) => server.close(r));
  }
});
