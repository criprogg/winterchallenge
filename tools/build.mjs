// Fasst alles zu einer einzigen Datei zusammen: dist/winter-challenge.html
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const wurzel = new URL('../', import.meta.url);
const lies = (p) => readFile(new URL(p, wurzel), 'utf8');
let html = await lies('index.html');

for (const [tag, href] of [...html.matchAll(/<link rel="stylesheet" href="(css\/[^"]+)">/g)]) {
  let css = await lies(href);
  // Schriften einbetten
  for (const [ganz, datei] of [...css.matchAll(/url\(\.\.\/(vendor\/schriften\/[^)]+)\)/g)]) {
    const d = (await readFile(new URL(datei, wurzel))).toString('base64');
    css = css.replace(ganz, () => `url(data:font/woff2;base64,${d})`);
  }
  html = html.replace(tag, () => `<style>\n${css}</style>`);
}
for (const [tag, src] of [...html.matchAll(/<script src="((?:js|vendor)\/[^"]+)"><\/script>/g)]) {
  const js = (await lies(src)).replace(/<\/script/gi, '<\\/script');
  html = html.replace(tag, () => `<script>\n${js}</script>`);
}
// Sicherheitsregel für die fertige Seite: Es laufen nur genau diese Skripte (Prüfsummen), Verbindungen nach außen sind verboten
const summen = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
  ([, js]) => `'sha256-${createHash('sha256').update(js).digest('base64')}'`,
);
const regel = [
  "default-src 'none'",
  `script-src ${summen.join(' ')}`,
  "style-src 'unsafe-inline'",
  'img-src data: blob:',
  'font-src data:',
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');
const ohne = html;
html = html.replace('<meta charset="utf-8">', (m) => `${m}\n<meta http-equiv="Content-Security-Policy" content="${regel}">`);
if (html === ohne) throw Error('Stelle für die Sicherheitsregel nicht gefunden');
await mkdir(new URL('dist/', wurzel), { recursive: true });
await writeFile(new URL('dist/winter-challenge.html', wurzel), html);
console.log(`dist/winter-challenge.html, ${Math.round(html.length / 1024)} KB`);
