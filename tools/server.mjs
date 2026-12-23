// Kleiner Webserver ohne Abhängigkeiten. Zeigt auch die Adresse fürs Handy im selben WLAN.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.env.PORT || 8080);
const typ = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.glb': 'model/gltf-binary',
};

createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const datei = normalize(join(root, p.endsWith('/') ? p + 'index.html' : p));
    if (
      !datei.startsWith(root) ||
      datei
        .slice(root.length)
        .split(sep)
        .some((t) => t.startsWith('.'))
    )
      throw 0;
    const inhalt = await readFile(datei);
    res.writeHead(200, {
      'Content-Type': (typ[extname(datei)] || 'application/octet-stream') + '; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(inhalt);
  } catch {
    res.writeHead(404).end('Nicht gefunden');
  }
}).listen(port, () => {
  console.log(`Am PC:    http://localhost:${port}`);
  for (const n of Object.values(networkInterfaces()).flat())
    if (n.family === 'IPv4' && !n.internal) console.log(`Am Handy: http://${n.address}:${port}`);
});
