#!/usr/bin/env node
// Fretly 本机服务：存档同步 + 托管前端。只用 Node 自带模块，不需要 npm 安装任何东西。
//   node server/index.mjs        http://localhost:8000，有证书时同时开 https://:8443
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore } from './store.mjs';
import { createScoreLibrary } from './scores.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.resolve(process.env.FRETLY_DATA ?? path.join(root, 'data'));
const DIST = path.resolve(process.env.FRETLY_DIST ?? path.join(root, 'dist'));
const PORT = Number(process.env.PORT ?? 8000);
const HTTPS_PORT = Number(process.env.HTTPS_PORT ?? 8443);
const CERTS = path.join(DATA, 'certs');
const store = createStore(DATA);
const scores = createScoreLibrary(path.join(DATA, 'scores'));

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.gp': 'application/octet-stream',
};

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

function readBody(req, limit = 20 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > limit) { reject(new Error('存档太大')); req.destroy(); }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function writeState(req, res) {
  try {
    const payload = JSON.parse(await readBody(req));
    const { accepted, current } = store.put(Number(payload.updatedAt), payload.state);
    send(res, accepted ? 200 : 409, { accepted, updatedAt: current.updatedAt });
  } catch (error) {
    send(res, 400, { error: error.message });
  }
}

function serveStatic(req, res, pathname) {
  let file = path.join(DIST, decodeURIComponent(pathname));
  if (file !== DIST && !file.startsWith(DIST + path.sep)) return send(res, 403, { error: 'forbidden' });
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    file = path.join(DIST, 'index.html');
    if (!fs.existsSync(file)) return send(res, 503, '前端还没构建：先运行 pnpm build（./local.sh 会自动构建）', 'text/plain; charset=utf-8');
  }
  const type = TYPES[path.extname(file)] ?? 'application/octet-stream';
  res.writeHead(200, { 'content-type': type, 'cache-control': file.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache' });
  fs.createReadStream(file).pipe(res);
}

// 曲谱导入接口允许从 yopu.co 等页面（书签工具）直接发过来
function cors(res) {
  res.setHeader('access-control-allow-origin', '*');
  res.setHeader('access-control-allow-methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('access-control-allow-headers', 'content-type');
  res.setHeader('access-control-allow-private-network', 'true');
}

async function handleScores(req, res, pathname) {
  cors(res);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  const [, , , id, file] = pathname.split('/');
  try {
    if (!id && req.method === 'GET') return send(res, 200, scores.list());
    if (!id && req.method === 'POST') return send(res, 200, scores.save(JSON.parse(await readBody(req, 40 * 1024 * 1024))));
    if (id && !file && req.method === 'GET') { const score = scores.get(id); return score ? send(res, 200, score) : send(res, 404, { error: '没有这首谱' }); }
    if (id && !file && req.method === 'DELETE') return send(res, 200, { deleted: scores.remove(id) });
    if (id && !file && req.method === 'PATCH') { const meta = scores.update(id, JSON.parse(await readBody(req))); return meta ? send(res, 200, meta) : send(res, 404, { error: '没有这首谱' }); }
    if (id && file && req.method === 'GET') {
      const svg = scores.file(id, file);
      if (!svg) return send(res, 404, { error: 'not found' });
      res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=86400' });
      return res.end(svg);
    }
  } catch (error) {
    return send(res, 400, { error: error.message });
  }
  return send(res, 405, { error: 'method not allowed' });
}

export async function handle(req, res) {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (pathname === '/api/scores' || pathname.startsWith('/api/scores/')) return handleScores(req, res, pathname);
  if (pathname === '/api/health') return send(res, 200, { ok: true });
  if (pathname === '/api/state' && req.method === 'GET') return send(res, 200, store.get());
  if (pathname === '/api/state' && req.method === 'PUT') return writeState(req, res);
  if (pathname === '/api/state/beacon' && req.method === 'POST') return writeState(req, res);
  if (pathname === '/api/snapshots') return send(res, 200, store.snapshots());
  if (pathname.startsWith('/api/snapshots/')) {
    const snapshot = store.snapshot(pathname.split('/').pop());
    return snapshot ? send(res, 200, snapshot) : send(res, 404, { error: '没有这个快照' });
  }
  if (pathname === '/ca') {
    const ca = path.join(CERTS, 'ca.crt');
    if (!fs.existsSync(ca)) return send(res, 404, '还没生成证书：先运行 ./local.sh', 'text/plain; charset=utf-8');
    res.writeHead(200, { 'content-type': 'application/x-x509-ca-cert', 'content-disposition': 'attachment; filename="fretly-root-ca.crt"' });
    return fs.createReadStream(ca).pipe(res);
  }
  if (pathname.startsWith('/api/')) return send(res, 404, { error: 'not found' });
  return serveStatic(req, res, pathname);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  http.createServer(handle).listen(PORT, '0.0.0.0', () => console.log(`Fretly http  → http://localhost:${PORT}`));
  const key = path.join(CERTS, 'server.key');
  const cert = path.join(CERTS, 'server.crt');
  if (fs.existsSync(key) && fs.existsSync(cert)) {
    https.createServer({ key: fs.readFileSync(key), cert: fs.readFileSync(cert) }, handle)
      .listen(HTTPS_PORT, '0.0.0.0', () => console.log(`Fretly https → https://localhost:${HTTPS_PORT}`));
  }
}
