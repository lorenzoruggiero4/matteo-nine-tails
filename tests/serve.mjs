// Piccolo server statico locale: node tests/serve.mjs  ->  http://localhost:8080
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path';
const root = join(import.meta.dirname, '..'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml' };
const port = process.env.PORT || 8080;
createServer(async (q, r) => { let p = normalize(decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html';
  try { const b = await readFile(join(root, p)); r.writeHead(200, { 'content-type': T[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); } catch { r.writeHead(404); r.end('404'); } }).listen(port, () => console.log('http://localhost:' + port));
