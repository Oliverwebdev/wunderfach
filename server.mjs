// Kleiner Server für dist/: node server.mjs [Port]
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path'; import { pathToFileURL } from 'node:url';
const ART = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
export const starten = port => new Promise(fertig => { const s = createServer(async (q, a) => { try {
  let f = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html'; const d = await readFile(join('dist', f)), kopf = { 'Content-Type': ART[extname(f)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' }, r = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || '');
  if (r) { const von = +r[1], bis = r[2] ? Math.min(+r[2], d.length - 1) : d.length - 1; a.writeHead(206, { ...kopf, 'Content-Range': `bytes ${von}-${bis}/${d.length}`, 'Content-Length': bis - von + 1 }); a.end(d.subarray(von, bis + 1)); } else { a.writeHead(200, { ...kopf, 'Content-Length': d.length }); a.end(d); }
} catch { a.writeHead(404); a.end('Nicht gefunden'); } }); s.listen(port, '127.0.0.1', () => fertig(s)); });
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const s = await starten(+process.argv[2] || 8000); console.log(`http://localhost:${s.address().port}`); }
