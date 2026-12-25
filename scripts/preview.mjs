// 本地预览 out/ 的零依赖静态服务器：node scripts/preview.mjs（PORT=4173 可改）
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'out');
const PORT = Number(process.env.PORT || 4173);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
};

function resolve(urlPath) {
  let p;
  try {
    p = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null;
  }
  const candidates = [];
  if (p.endsWith('/')) candidates.push(path.join(ROOT, p, 'index.html'));
  else candidates.push(path.join(ROOT, p), path.join(ROOT, p, 'index.html'), path.join(ROOT, p + '.html'));
  for (const c of candidates) {
    const norm = path.normalize(c);
    if (!norm.startsWith(ROOT)) continue;
    if (fs.existsSync(norm) && fs.statSync(norm).isFile()) return norm;
  }
  return null;
}

http
  .createServer((req, res) => {
    const file = resolve(req.url || '/');
    if (!file) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      const nf = path.join(ROOT, '404.html');
      res.end(fs.existsSync(nf) ? fs.readFileSync(nf) : 'Not Found');
      return;
    }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  })
  .listen(PORT, () => {
    console.log(`preview: http://localhost:${PORT}/  (root: ${ROOT})`);
  });