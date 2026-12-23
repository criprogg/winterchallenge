// Fasst alles zu einer einzigen Datei zusammen: dist/winter-challenge.html
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const wurzel = new URL('../', import.meta.url);
const lies = (p) => readFile(new URL(p, wurzel), 'utf8');
let html = await lies('index.html');

for (const [tag, href] of [...html.matchAll(/<link rel="stylesheet" href="(css\/[^"]+)">/g)]) {
  const css = await lies(href);
  html = html.replace(tag, () => `<style>\n${css}</style>`);
}
for (const [tag, src] of [...html.matchAll(/<script src="((?:js|vendor)\/[^"]+)"><\/script>/g)]) {
  const js = (await lies(src)).replace(/<\/script/gi, '<\\/script');
  html = html.replace(tag, () => `<script>\n${js}</script>`);
}
await mkdir(new URL('dist/', wurzel), { recursive: true });
await writeFile(new URL('dist/winter-challenge.html', wurzel), html);
console.log(`dist/winter-challenge.html, ${Math.round(html.length / 1024)} KB`);
