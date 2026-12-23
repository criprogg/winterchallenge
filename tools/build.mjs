// Fasst alles zu einer einzigen Datei zusammen: dist/alpen-challenge.html
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const wurzel = new URL('../', import.meta.url);
const lies = (p) => readFile(new URL(p, wurzel), 'utf8');
let html = await lies('index.html');

const css = await lies('css/style.css');
html = html.replace('<link rel="stylesheet" href="css/style.css">', () => `<style>\n${css}</style>`);
for (const [tag, src] of [...html.matchAll(/<script src="((?:js|vendor)\/[^"]+)"><\/script>/g)]) {
  const js = (await lies(src)).replace(/<\/script/gi, '<\\/script');
  html = html.replace(tag, () => `<script>\n${js}</script>`);
}
await mkdir(new URL('dist/', wurzel), { recursive: true });
await writeFile(new URL('dist/alpen-challenge.html', wurzel), html);
console.log(`dist/alpen-challenge.html, ${Math.round(html.length / 1024)} KB`);
