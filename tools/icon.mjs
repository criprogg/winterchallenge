// Zeichnet das App-Symbol und legt es in android/res ab. Mit "probe <datei>" nur eine Vorschau
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

// Einheiten des Android-Symbols: 108 breit, sichtbar sind die mittleren 72, rund zugeschnitten Radius 36
const hinten = `<defs>
    <linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset=".15" stop-color="#050912"/><stop offset=".6" stop-color="#0b1a33"/><stop offset="1" stop-color="#17406b"/></linearGradient>
    <radialGradient id="g" cx=".5" cy=".46" r=".36"><stop offset="0" stop-color="#4b93d1" stop-opacity=".42"/><stop offset="1" stop-color="#4b93d1" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="108" height="108" fill="url(#n)"/><rect width="108" height="108" fill="url(#g)"/>
  <path d="M0 87 17 76 27 81 41 72 54 79 69 71 82 80 93 74 108 84V108H0Z" fill="#07101f" opacity=".75"/>`;
// W aus drei Bändern. Der mittlere Zacken ist ein Gipfel mit Licht- und Schattenseite und Schneekappe
const vorn = `<defs>
    <linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#a9c8e4"/></linearGradient>
    <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86b2da"/><stop offset="1" stop-color="#2d5a8c"/></linearGradient>
    <linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4150"/><stop offset="1" stop-color="#c3142b"/></linearGradient>
  </defs>
  <path d="M25.500 39H35.200L44.800 61.500 54 33 54 50.500 44.800 75Z" fill="url(#a)"/>
  <path d="M54 33 63.200 61.500V75L54 50.500Z" fill="url(#b)"/>
  <path d="M63.200 61.500 72.800 39H82.500L63.200 75Z" fill="url(#c)"/>
  <path d="M54 33 57.900 45.100 55.900 43.700 54 47.200Z" fill="#fff"/>`;

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const p = await browser.newPage();
const bild = async (innen, z, vb = '0 0 108 108') => {
  await p.setViewportSize({ width: z, height: z });
  await p.setContent(
    `<style>*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${z}" height="${z}" viewBox="${vb}">${innen}</svg>`,
  );
  return p.screenshot({ omitBackground: true });
};
if (process.argv[2] === 'probe') {
  const u = 'data:image/png;base64,' + (await bild(hinten + vorn, 864)).toString('base64');
  let t = '';
  for (const [x, y, z, r] of [
    [10, 10, 340, 50],
    [370, 10, 340, 24],
    [740, 10, 120, 50],
    [740, 150, 72, 50],
    [740, 250, 48, 50],
  ])
    t += `<div style="position:absolute;left:${x}px;top:${y}px;width:${z}px;height:${z}px;border-radius:${r}%;background:url(${u}) center/150%"></div>`;
  await p.setViewportSize({ width: 880, height: 360 });
  await p.setContent(`<body style="background:#8b93a1">${t}`);
  await p.screenshot({ path: process.argv[3] });
} else
  for (const [d, f] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
    const ziel = new URL(`../android/res/mipmap-${d}/`, import.meta.url);
    await mkdir(ziel, { recursive: true });
    await writeFile(new URL('icon_hinten.png', ziel), await bild(hinten, 108 * f));
    await writeFile(new URL('icon_vorn.png', ziel), await bild(vorn, 108 * f));
    // Ältere Geräte: fertiges Bild mit runden Ecken
    const rund = `<clipPath id="r"><rect x="20" y="20" width="68" height="68" rx="15"/></clipPath><g clip-path="url(#r)">${hinten}${vorn}</g>`;
    await writeFile(new URL('icon.png', ziel), await bild(rund, 48 * f, '18 18 72 72'));
  }
await browser.close();
