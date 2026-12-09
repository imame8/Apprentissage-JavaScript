import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8' };
const port = Number(process.env.PORT ?? 4173);
http.createServer(async (req, res) => {
  try {
    let location = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (location.split('/').some(part => part.startsWith('.')) || location.includes('\\')) { res.writeHead(403); res.end('Accès refusé'); return; }
    let target = path.resolve(root, '.' + location);
    if (target !== root && !target.startsWith(root + path.sep)) { res.writeHead(403); res.end('Accès refusé'); return; }
    if ((await stat(target)).isDirectory()) target = path.join(target, 'index.html');
    const data = await readFile(target);
    res.writeHead(200, { 'Content-Type': types[path.extname(target)] ?? 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' }); res.end(data);
  } catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Fichier introuvable'); }
}).listen(port, '127.0.0.1', () => console.log(`Atelier JS : http://127.0.0.1:${port}`));
