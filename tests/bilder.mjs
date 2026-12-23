// Legt von jeder Disziplin ein Bild in bilder/ ab, um die Grafik zu beurteilen.
import { mkdir } from 'node:fs/promises';
import { starte } from './browser.mjs';

const ZEIT = {
  abfahrt: 17,
  alpin: 14,
  rodel: 16,
  sprung: 9.6,
  bob: 17,
  pipe: 14,
  bigair: 8.2,
  penalty: 6,
  skicross: 14,
  curling: 24,
  biathlon: 16,
};
await mkdir('bilder', { recursive: true });
const formate = [
  ['handy-quer', { breite: 844, hoehe: 390, touch: true, voll: true }],
  ['handy-hoch', { breite: 390, hoehe: 800, touch: true, voll: true }],
];
const aufnehmen = async ([name, o]) => {
  const { browser, page, autopilot, bilder, fehler } = await starte(o);
  await page.screenshot({ path: `bilder/${name}-menue.png` });
  await autopilot(true);
  for (const [k, s] of Object.entries(ZEIT)) {
    await page.evaluate((k) => {
      __t.intro(k);
      __t.begin();
    }, k);
    await bilder(Math.round(s * 60));
    await page.screenshot({ path: `bilder/${name}-${k}.png` });
  }
  if (fehler.length) console.log(name, fehler);
  await browser.close();
};
await Promise.all(formate.map(aufnehmen));
console.log('Fertig, siehe Ordner bilder/');
