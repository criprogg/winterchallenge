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
  '.woff2': 'font/woff2',
};

// Ausgeliefert werden nur die Dateien des Spiels, nie der Rest des Ordners.
// Sonst läge zum Beispiel der Schlüssel der App (android/schluessel) offen im WLAN
const frei = (datei) => {
  if (!datei.startsWith(root)) return false;
  const [ordner, ...rest] = datei.slice(root.length).split(sep);
  if (!rest.length) return ordner === 'index.html';
  return ['js', 'css', 'vendor'].includes(ordner) && !rest.some((t) => t.startsWith('.'));
};
const server = createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const datei = normalize(join(root, p.endsWith('/') ? p + 'index.html' : p));
    if (!frei(datei)) throw 0;
    const inhalt = await readFile(datei);
    res.writeHead(200, {
      'Content-Type': (typ[extname(datei)] || 'application/octet-stream') + '; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(inhalt);
  } catch {
    res.writeHead(404).end('Nicht gefunden');
  }
});
server.listen(port, () => {
  console.log(`Am PC:    http://localhost:${port}`);
  for (const n of Object.values(networkInterfaces()).flat())
    if (n.family === 'IPv4' && !n.internal) console.log(`Am Handy: http://${n.address}:${port}`);
});
