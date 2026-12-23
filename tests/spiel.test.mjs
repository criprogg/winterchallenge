import assert from 'node:assert/strict';
import { starte } from './browser.mjs';

const DISZIPLINEN = ['abfahrt', 'alpin', 'rodel', 'sprung', 'bob', 'eis', 'langlauf', 'biathlon'];
let rot = 0;
async function test(name, f, optionen) {
  const s = await starte(optionen);
  try {
    await f(s);
    assert.deepEqual(s.fehler, [], 'Fehler im Browser');
    console.log('ok     ' + name);
  } catch (e) {
    rot++;
    console.log('FEHLER ' + name + '\n       ' + e.message);
  } finally {
    await s.browser.close();
  }
}

await test('Alle acht Disziplinen: Autopilot kommt ins Ziel, nahe an der Sollzeit', async ({ page, autopilot, bisErgebnis }) => {
  await autopilot(true);
  for (const k of DISZIPLINEN) {
    await page.evaluate((k) => {
      __t.intro(k);
      __t.begin();
    }, k);
    const r = await bisErgebnis();
    assert.ok(r.ende, k + ' endet nicht');
    const q = r.wert / r.par;
    assert.ok(q > 0.85 && q < 1.2, `${k}: ${r.wert} weicht zu stark von ${r.par} ab`);
  }
});

await test('Turnier über acht Disziplinen mit Wiederholung', async ({ page, autopilot, bisErgebnis, bilder }) => {
  await page.click('#cupB');
  await bilder(120);
  await page.keyboard.press('a');
  await autopilot(true);
  for (let i = 0; i < 8; i++) {
    await page.click('#iGo');
    assert.ok((await bisErgebnis()).ende);
    if (i === 4) {
      await page.click('text=Wiederholung');
      await bilder(120);
      await page.click('#repX');
    }
    await page.click('#rB .go');
  }
  assert.match(await page.innerText('#rP'), /Endstand im Turnier/);
});

await test('Karriere: eine Saison, Werkstatt, Aufstieg, Spielstand bleibt erhalten', async ({ page, autopilot, bisErgebnis }) => {
  await page.click('#carB');
  await autopilot(true);
  for (let i = 0; i < 18; i++) {
    await page.click('[data-c=los]');
    await page.click('#iGo');
    assert.ok((await bisErgebnis()).ende);
    await page.click('#rB .go');
    const kauf = page.locator('.wk button:not([disabled])');
    if ((await page.evaluate(() => __t.s.mode)) === 'menu' && (await kauf.count())) await kauf.first().click();
  }
  assert.match(await page.innerText('#rP'), /Nachwuchscup, Saison 1/);
  await page.click('#rB .go');
  assert.equal(await page.evaluate(() => __t.car.l), 1);
  await page.reload();
  await page.keyboard.press('a');
  assert.equal(await page.innerText('#carB'), 'Karriere fortsetzen');
  await page.click('#carB');
  assert.match(await page.innerText('#cH'), /Europacup/);
});

for (const [breite, hoehe] of [
  [844, 390],
  [390, 800],
  [360, 640],
])
  await test(
    `Touch ${breite}×${hoehe}: gleiten und zwei Finger`,
    async ({ page, bilder }) => {
      const cdp = await page.context().newCDPSession(page);
      const punkt = async (k) => {
        const b = await page.locator(`#pad [data-k=${k}]`).boundingBox();
        return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      };
      const finger = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.map((q, id) => ({ ...q, id })) });
      const tasten = () =>
        page.evaluate(() =>
          Object.keys(__t.K)
            .filter((k) => __t.K[k])
            .join(''),
        );
      await page.tap('#ev [data-e=alpin]');
      await page.tap('#iGo');
      await bilder(240);
      const l = await punkt('l'),
        r = await punkt('r'),
        u = await punkt('u');
      await finger('touchStart', [l]);
      assert.equal(await tasten(), 'l');
      await finger('touchMove', [r]);
      assert.equal(await tasten(), 'r');
      await finger('touchStart', [r, u]);
      assert.equal(await tasten(), 'ru');
      await finger('touchEnd', []);
      assert.equal(await tasten(), '');
    },
    { breite, hoehe, touch: true },
  );

await test(
  'Grafik lässt sich zwischen Modern und Retro umschalten',
  async ({ page, bilder }) => {
    for (const v of ['200', '0']) {
      await page.selectOption('#gr', v);
      await page.click('#ev [data-e=alpin]');
      await page.click('#iGo');
      await bilder(300);
      await page.click('#pz');
      await page.click('#pMenu');
    }
  },
  { voll: true },
);

console.log(rot ? `\n${rot} Test(s) fehlgeschlagen` : '\nAlles in Ordnung');
process.exit(rot ? 1 : 0);
