import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { availableParallelism } from 'node:os';
import { starte } from './browser.mjs';

const DISZIPLINEN = ['sprung', 'superg', 'rodel', 'bob', 'skicross', 'curling'];
let rot = 0;
const reihe = [];
const test = (...a) => reihe.push(a);
async function pruefe(name, f, optionen) {
  const s = await starte(optionen).catch((e) => {
    console.log('FEHLER ' + e.message);
    process.exit(1);
  });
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

// Webserver: liefert das Spiel, aber niemals den Signaturschlüssel oder andere Dateien
{
  const p = 8000 + Math.floor(Math.random() * 1000);
  const s = spawn(process.execPath, [fileURLToPath(new URL('../tools/server.mjs', import.meta.url))], {
    env: { ...process.env, PORT: String(p) },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  await new Promise((r) => s.stdout.once('data', r));
  const code = async (weg) => (await fetch(`http://127.0.0.1:${p}${weg}`)).status;
  try {
    for (const w of ['/', '/index.html', '/js/01-grundlagen.js', '/vendor/three.min.js']) assert.equal(await code(w), 200, w);
    for (const w of [
      '/package.json',
      '/android/AndroidManifest.xml',
      '/android/schluessel/alpen-challenge.jks',
      '/js/../android/AndroidManifest.xml',
      '/js/%2e%2e/package.json',
      '/js%2f..%2fpackage.json',
      '/.git/config',
      '/js/..%2f.git/config',
    ])
      assert.equal(await code(w), 404, w);
    console.log('ok     Webserver gibt nur Spieldateien heraus');
  } catch (e) {
    rot++;
    console.log('FEHLER Webserver\n       ' + e.message);
  } finally {
    s.kill();
  }
}

for (const [name, teil] of [
  ['Piste und Schanze', ['superg', 'skicross', 'sprung']],
  ['Eis', ['bob', 'rodel', 'curling']],
])
  test(`Alle Weltcup-Orte, ${name}: Autopilot kommt ins Ziel, nahe an der Sollzeit`, async ({ page, autopilot, bisErgebnis }) => {
    await autopilot(true);
    for (const k of teil)
      for (const i of await page.evaluate((k) => ORTE[k].map((_, i) => i), k)) {
        const ort = await page.evaluate(
          ([k, i]) => {
            save.ortw = { [k]: i };
            __t.intro(k);
            __t.begin();
            return ven.n;
          },
          [k, i],
        );
        const r = await bisErgebnis();
        assert.ok(r.ende, `${k} ${ort} endet nicht`);
        // In den Duellen hängt das Ergebnis vom Gegner ab
        if (k === 'curling') continue;
        const q = r.wert / r.par;
        assert.ok(q > 0.8 && q < 1.2, `${k} ${ort}: ${r.wert} weicht zu stark von ${r.par} ab`);
      }
  });

test('Turnier über alle Disziplinen mit Wiederholung', async ({ page, autopilot, bisErgebnis, bilder }) => {
  await page.click('#cupB');
  await bilder(120);
  await page.keyboard.press('a');
  await autopilot(true);
  for (let i = 0; i < DISZIPLINEN.length; i++) {
    await page.click('#iGo');
    assert.ok((await bisErgebnis()).ende);
    if (i === 2) {
      await page.click('text=Wiederholung');
      await bilder(120);
      await page.click('#repX');
    }
    await page.click('#rB .go');
  }
  assert.match(await page.innerText('#rP'), /Endstand im Turnier/);
});

test('Karriere: eine Saison, Werkstatt, Aufstieg, Spielstand bleibt erhalten', async ({ page, autopilot, bisErgebnis }) => {
  await page.click('#carB');
  await page.click('[data-sp="0"]');
  await autopilot(true);
  const riv = await page.evaluate(() => __t.car.riv.n);
  for (let i = 0; i < 21; i++) {
    if (i === 18) {
      // Meisterschaft: drei Disziplinen wählen
      for (const k of ['rodel', 'curling', 'sprung']) await page.click(`[data-w=${k}]`);
      await page.click('[data-w=bob]');
      assert.equal(await page.locator('#cQ .on').count(), 3);
      await page.click('[data-c=wm]');
    }
    await page.click('[data-c=los]');
    await page.click('#iGo');
    assert.ok((await bisErgebnis()).ende);
    await page.click('#rB .go');
    if ((await page.evaluate(() => __t.s.mode)) !== 'menu') continue;
    // Zwischen den Rennen: trainieren und einkaufen, was geht
    await page.click('[data-t=training]');
    const u = page.locator('[data-u=technik]:not([disabled])');
    if (await u.count()) await u.click();
    await page.click('[data-t=ausruestung]');
    const kauf = page.locator('.ars button:not([disabled])', { hasText: /^[\d.]+$/ });
    if (await kauf.count()) await kauf.first().click();
    await page.click('[data-t=rennen]');
    // Ereignis unter der Woche
    const er = page.locator('[data-er]:not([disabled])');
    if (await er.count()) await er.last().click();
  }
  assert.match(await page.innerText('#rP'), /Nachwuchscup, Saison 1/);
  await page.click('#rB .go');
  assert.ok(
    await page.evaluate(() => car().at.t > 25 && car().at.t < 60 && Object.values(car().besitz).some((l) => l.length > 1)),
  );
  assert.equal(await page.evaluate(() => __t.car.l), 1);
  const c = await page.evaluate(() => __t.car);
  assert.equal(c.riv.n, riv, 'Rivale bleibt');
  assert.equal(c.riv.ich + c.riv.er, 21);
  assert.equal(c.hist.length, 1);
  // Violett ist nach dem Aufstieg frei, Farbe wirkt auf die Figur
  await page.click('[data-t=garderobe]');
  await page.click('[data-f=a][data-v="8013264"]');
  assert.equal(await page.evaluate(() => meinLook().c1), 8013264);
  await page.reload();
  await page.keyboard.press('a');
  assert.equal(await page.innerText('#carT'), 'Karriere fortsetzen');
  await page.click('#carB');
  assert.match(await page.innerText('#cH'), /Europacup/i);
});

test('Geist: Bestfahrt wird gespeichert, fährt synchron mit und lässt sich abschalten', async ({
  page,
  autopilot,
  bisErgebnis,
  bilder,
}) => {
  await autopilot(true);
  const start = (k) =>
    page.evaluate((k) => {
      __t.intro(k);
      const knopf = !document.querySelector('#iGh').hidden;
      __t.begin();
      return knopf;
    }, k);
  for (const k of ['bob']) {
    assert.equal(await start(k), false, k + ': noch keine Fahrt');
    assert.ok((await bisErgebnis()).ende);
    assert.equal(await start(k), true, k + ': Fahrt fehlt');
    await bilder(900);
    // Der Autopilot fährt jedes Mal gleich, also liegt der Geist auf ihm
    const abstand = await page.evaluate(() => __t.geist.f.position.distanceTo(__t.geist.a.position));
    assert.ok(abstand < 0.5, `${k}: Geist ${abstand.toFixed(2)} m daneben`);
  }
  await page.evaluate(() => __t.intro('bob'));
  await page.click('#iGh');
  await page.click('#iGo');
  await bilder(400);
  assert.equal(await page.evaluate(() => __t.geist.fahrt), null);
});

test(
  'Skispringen per Fingertipp: losfahren, abspringen, steuern, landen',
  async ({ page, bilder }) => {
    await page.tap('#ev [data-e=sprung]');
    await page.tap('#iGo');
    await bilder(220);
    const zustand = () => page.evaluate(() => ({ ph: __t.EV.sprung.ph, d: __t.EV.sprung.d, v: __t.EV.sprung.v }));
    const bis = (f) =>
      page.evaluate((f) => {
        const E = __t.EV.sprung,
          ok = new Function('E', 'return ' + f);
        for (let i = 0; i < 3000 && !ok(E); i++) __t.frame(1 / 120);
        return ok(E);
      }, f);
    await page.touchscreen.tap(420, 150);
    await bilder(2);
    assert.equal((await zustand()).ph, 'in');
    // Zu frühes Tippen darf den Absprung nicht verderben
    await page.touchscreen.tap(420, 150);
    assert.ok(await bis('E.d > -E.v * 0.09'));
    await page.tap('#tA');
    assert.ok(await bis("E.ph === 'fly'"));
    assert.ok((await page.evaluate(() => __t.EV.sprung.q)) > 0.85);
    await bilder(6);
    assert.equal(await page.locator('#tA').isVisible(), false);
    await page.evaluate(() => (window.__bot = 1));
    assert.ok(await bis('E.rest() < 0.7 || E.ph === "out"'));
    await page.evaluate(() => (window.__bot = 0));
    await bilder(3);
    assert.equal(await page.innerText('#tA'), 'Landen');
    await page.tap('#tA');
    assert.ok(await bis('E.ph === "out"'));
    assert.ok(await page.evaluate(() => __t.EV.sprung.tk && __t.EV.sprung.dist > 100));
  },
  { breite: 844, hoehe: 390, touch: true },
);

test(
  'Curling per Finger: Drall wählen, ziehen, loslassen, wischen',
  async ({ page, bilder }) => {
    const cdp = await page.context().newCDPSession(page);
    const finger = (type, x, y) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x == null ? [] : [{ x, y, id: 1 }] });
    await page.tap('#ev [data-e=curling]');
    await page.tap('#iGo');
    const bis = (f) =>
      page.evaluate((f) => {
        const E = __t.EV.curling,
          ok = new Function('E', 'return ' + f);
        for (let i = 0; i < 6000 && !ok(E); i++) __t.frame(1 / 60);
        return ok(E);
      }, f);
    assert.ok(await bis("E.ph === 'ziel'"));
    await bilder(3);
    await page.tap('#pad [data-k=l]');
    await bilder(3);
    assert.equal(await page.evaluate(() => __t.EV.curling.sp), -1);
    await finger('touchStart', 420, 120);
    await finger('touchMove', 440, 230);
    await bilder(4);
    const z = await page.evaluate(() => ({ kr: __t.EV.curling.kr, zx: __t.EV.curling.zx }));
    assert.ok(z.kr > 0.4 && z.kr < 0.7 && z.zx > 0.05, JSON.stringify(z));
    await finger('touchEnd');
    await bilder(4);
    assert.equal(await page.evaluate(() => __t.EV.curling.ph), 'lauf');
    await finger('touchStart', 300, 200);
    let w = 0;
    for (let i = 0; i < 6; i++) {
      await finger('touchMove', i % 2 ? 300 : 420, 200);
      await bilder(3);
      w = Math.max(w, await page.evaluate(() => __t.EV.curling.w));
    }
    assert.ok(w > 0.3, `Wischen wirkt nicht: ${w}`);
    await finger('touchEnd');
    assert.ok(await bis("E.ph === 'denkt'"));
    assert.equal(await page.evaluate(() => __t.EV.curling.rest.ich), 3);
  },
  { breite: 844, hoehe: 390, touch: true },
);

test('Skicross: Rennlinie und aufrechte Wellen bringen Zeit, im Sprung bleibt der Fahrer aufrecht', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = EV.skicross,
      { bot, innen } = E;
    let kipp = 1;
    window.__bot = 1;
    const fahr = () => {
      __t.intro('skicross');
      __t.begin();
      // Ohne Gegner, sonst entscheiden Rempler
      for (const a of E.gg.splice(0)) a.f.visible = a.s.visible = false;
      for (let i = 0; i < 9000 && mode !== 'res'; i++) {
        // Wischen und Tippen in der Luft darf nichts auslösen
        if (E.air > 0.1) P.a = 1;
        __t.frame(1 / 60);
        if (mode === 'run' && !E.fall) kipp = Math.min(kipp, V(0, 1, 0).applyQuaternion(actor.quaternion).y);
      }
      return final;
    };
    const gut = fahr();
    E.innen = () => 0;
    const mitte = fahr();
    E.innen = innen;
    E.bot = function () {
      bot.call(E);
      if (E.weg && E.welle(E.d) && E.air < 0.12) K.u = 1;
    };
    const hocke = fahr();
    E.bot = bot;
    return { gut, mitte, hocke, kipp, ende: mode };
  });
  assert.equal(r.ende, 'res');
  assert.ok(r.mitte > r.gut + 1 && r.hocke > r.gut + 0.7 && r.kipp > 0.3, JSON.stringify(r));
});

test(
  'Lenken durch Neigen: Tasten weg, Ruhezone',
  async ({ page, bilder }) => {
    const neige = (x) =>
      page.evaluate((x) => {
        const e = new Event('devicemotion');
        // Quer gehalten zeigt die lange Seite nach rechts oder links
        const w = screen.orientation.angle;
        e.accelerationIncludingGravity = w === 90 ? { x: 9, y: -x, z: 1 } : w === 270 ? { x: 9, y: x, z: 1 } : { x, y: 9, z: 1 };
        dispatchEvent(e);
      }, x);
    await neige(0);
    await page.tap('#ev [data-e=skicross]');
    assert.equal(await page.innerText('#iNe'), 'Lenken: Tasten');
    await page.tap('#iNe');
    await page.tap('#iGo');
    await bilder(230);
    assert.equal(await page.locator('#pad [data-k=l]').isVisible(), false);
    assert.equal(await page.locator('#pad [data-k=u]').isVisible(), true);
    const lenkt = () => page.evaluate(() => __t.K.r - __t.K.l);
    assert.equal(await lenkt(), 0);
    await neige(-2.5); // rechte Seite tiefer
    await bilder(20);
    assert.ok((await lenkt()) > 0.4, 'rechts');
    await neige(5);
    await bilder(20);
    assert.ok((await lenkt()) < -0.9, 'links');
    await neige(0.15);
    await bilder(30);
    assert.equal(await lenkt(), 0);
  },
  { breite: 800, hoehe: 390, touch: true },
);

test(
  'Zwischenstand nach dem 1. Durchgang, Bestenliste mit Datum, Zurück-Taste',
  async ({ page }) => {
    for (const k of ['sprung']) {
      const r = await page.evaluate((k) => {
        window.__bot = 0;
        __t.intro(k);
        __t.begin();
        const b = EV[k].bot;
        let n = 0;
        // Der Autopilot spielt über die normale Eingabe, damit der Zwischenstand erscheint
        while (n++ < 20000 && !$('zw').classList.contains('on') && mode !== 'res') {
          if (mode === 'run') b.call(EV[k]);
          __t.frame(1 / 120);
        }
        return {
          an: $('zw').classList.contains('on'),
          zeilen: $('zTab').querySelectorAll('tr').length,
          text: $('zP').textContent,
          n,
        };
      }, k);
      assert.ok(r.an, k + JSON.stringify(r));
      assert.equal(r.zeilen, 8);
      assert.match(r.text, /Nach dem 1\. Durchgang: Platz \d/);
      await page.tap('#zGo');
      const ende = await page.evaluate((k) => {
        for (let n = 0; n < 20000 && mode !== 'res'; n++) {
          if (mode === 'run') EV[k].bot();
          __t.frame(1 / 120);
        }
        return { mode, l: save.liste[schl()], text: $('rP').textContent };
      }, k);
      assert.equal(ende.mode, 'res');
      assert.equal(ende.l.length, 1);
      assert.match(ende.l[0].d, /^\d+\.\d+\.\d\d$/);
      assert.match(ende.text, /ewigen Bestenliste/);
    }
    await page.tap('#rB >> text=Bestenliste');
    assert.ok(await page.isVisible('#lTab .me'));
    await page.evaluate(() => __zurueck());
    assert.ok(await page.isVisible('#res'));
    // Zehn Plätze, schnellste Zeit vorn
    const l = await page.evaluate(() => {
      for (let i = 0; i < 14; i++) eintragen('bob', 60 - i);
      return save.liste.bob.map((x) => x.v);
    });
    assert.deepEqual([l.length, l[0], l[9]], [10, 47, 56]);
  },
  { breite: 800, hoehe: 390, touch: true },
);

test('Regler wirken und bleiben gespeichert', async ({ page }) => {
  await page.click('#setB');
  await page.evaluate(() => {
    const i = document.querySelector('[data-r=lenk]');
    i.value = 0.7;
    i.dispatchEvent(new Event('input', { bubbles: true }));
    i.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.reload();
  assert.equal(await page.evaluate(() => save.reg.lenk), 0.7);
});

test(
  'Anmeldung: Auswahl beim ersten Start, alte Karriere zieht um, Spielerwechsel tauscht den Platz',
  async ({ page }) => {
    assert.equal(await page.locator('#wL button').count(), 8);
    // Karriere aus Version 5.0 mit den früheren Gegnern
    await page.evaluate(() => {
      neu();
      Object.assign(save.car, {
        pts: { 'Tjalve Brennmo': 25, '*': 18 },
        news: 'Sieg vor Tjalve Brennmo.',
        goal: { t: 'beat', n: 'Tjalve Brennmo', x: 'Schlag Tjalve Brennmo', g: 1 },
      });
      save.car.riv = { n: 'Tjalve Brennmo', na: 'NOR', ich: 3, er: 1 };
    });
    await page.click('#wL [data-n=Cri]');
    assert.deepEqual(await page.evaluate(() => [RIV.length, RIV.some((r) => r[0] === 'Cri'), myName()]), [7, false, 'Cri']);
    const c = await page.evaluate(() => save.car);
    assert.deepEqual(
      [c.riv.n, c.riv.na, c.riv.ich, c.pts['P-Dog'], c.goal.n, c.news],
      ['P-Dog', 'USA', 3, 25, 'P-Dog', 'Sieg vor P-Dog.'],
    );
    // Danach meldet sich P-Dog an: Cri übernimmt den Platz als Gegner
    await page.click('#setB');
    await page.click('#ichB');
    await page.click('#wL [data-n=P-Dog]');
    assert.deepEqual(await page.evaluate(() => [save.car.riv.n, save.car.pts.Cri, save.nat, RIV.some((r) => r[0] === 'P-Dog')]), [
      'Cri',
      25,
      'USA',
      false,
    ]);
    await page.reload();
    await page.keyboard.press('a');
    assert.ok(await page.isVisible('#carB'));
    await page.click('#carB');
    assert.match(await page.innerText('#cD'), /Cri/);
  },
  { ich: null },
);

test('Beschädigter Spielstand: Das Spiel startet trotzdem, Brauchbares bleibt', async ({ page }) => {
  const laden = async (stand) => {
    await page.evaluate((s) => localStorage.setItem('firn.v1', s), stand);
    await page.reload();
    await page.keyboard.press('a');
    return page.evaluate(() => ({
      best: save.best,
      nat: save.nat,
      car: !!save.car,
      dif: save.dif,
      ich: save.ich,
      lenk: save.reg.lenk,
    }));
  };
  const gut = { ich: 'Cri', regeln: 156 };
  let s = await laden(
    JSON.stringify({
      ...gut,
      best: { rodel: 50, sprung: '<img src=x>' },
      nat: 'XXX',
      dif: 9,
      car: { l: 7 },
      reg: { lenk: 'viel' },
    }),
  );
  assert.deepEqual(s, { best: { rodel: 50 }, nat: 'AUT', car: false, dif: 1, ich: 'Cri', lenk: 1 });
  assert.ok(await page.isVisible('#carB'));
  for (const x of ['null', '[]', '"x"', '{kaputt', '{"ich":"Unbekannt","best":null}']) {
    s = await laden(x);
    assert.ok(await page.isVisible('#wer'), x);
  }
  // Rekorde wandern in die Bestenliste. Alles vor der neuen Physik (14.0) ist nicht vergleichbar und wird gelöscht
  s = await laden(JSON.stringify({ ...gut, best: { curling: 49 } }));
  assert.deepEqual(s.best, { curling: 49 });
  assert.equal(await page.evaluate(() => save.liste.curling[0].v), 49);
  s = await laden(
    JSON.stringify({ ich: 'Cri', regeln: 121, best: { curling: 49, cup5: 80 }, liste: { 'bob.igls': [{ v: 50 }] } }),
  );
  assert.deepEqual([s.best, await page.evaluate(() => save.liste)], [{}, {}]);
});

test('Lenken lohnt sich: Autopilot schlägt im Bob und im Skicross jeden, der nichts tut', async ({ page }) => {
  for (const k of ['bob', 'skicross']) {
    const [mit, ohne] = await page.evaluate((k) => {
      const fahr = (bot) => {
        const alt = cur && EV[k].bot;
        if (bot) EV[k].bot = bot;
        window.__bot = 1;
        __t.intro(k);
        __t.begin();
        for (let i = 0; i < 20000 && mode !== 'res'; i++) __t.frame(1 / 60);
        if (bot) EV[k].bot = alt;
        return final;
      };
      return [
        fahr(),
        fahr(() => {
          K.l = K.r = 0;
          K.u = 1;
          if (cur.ph === 'push' && cur.s / cur.PL >= cur.takt[cur.tn]) P.a = 1;
          if (cur.startTor && cur.tw < 0.02 && cur.ab == null) P.a = 1;
        }),
      ];
    }, k);
    assert.ok(mit < ohne - 2, `${k}: ${mit} gegen ${ohne}`);
  }
});

test('Skispringen: Wer auf „JETZT!“ reagiert, springt gut ab. Trödeln kostet, Zeitlupe gibt es nur beim Üben', async ({
  page,
}) => {
  for (const [warte, gut, hoch] of [
    [0.25, 0.85, 1],
    [0.4, 0.5, 0.9],
    [0.7, 0.3, 0.35],
  ]) {
    const r = await page.evaluate((warte) => {
      window.__bot = 0;
      __t.intro('sprung');
      __t.begin();
      let seit = -1;
      for (let i = 0; i < 6000 && !(cur.ph === 'fly' && cur.t > 0.3); i++) {
        if (mode === 'run' && cur.ph === 'sit') P.a = 1;
        if (cur.ph === 'in' && luT > 0) return -1;
        if (seit === -1 && $('mL').textContent === 'JETZT!') seit = 0;
        else if (seit >= 0) seit += 1 / 60;
        if (seit >= warte) {
          P.a = 1;
          seit = -9;
        }
        __t.frame(1 / 60);
      }
      return cur.q;
    }, warte);
    assert.ok(r >= gut && r <= hoch, `${warte} s Reaktion ergibt ${r}`);
  }
});

test('Karriere: Training, Ausrüstung, Team, Wachs und Streckentraining wirken', async ({ page, autopilot, bisErgebnis }) => {
  await page.click('#carB');
  await page.click('[data-sp="1"]');
  assert.ok(await page.evaluate(() => car().spon && !car().angebot));
  // Drei Einheiten je Woche, danach ist Schluss
  await page.click('[data-t=training]');
  // Woche und offene Einheiten stehen in der Kopfzeile
  assert.match(await page.innerText('#cH p'), /Woche 1 von 6/);
  assert.equal(await page.innerText('#cT em'), '3');
  for (let i = 0; i < 3; i++) await page.click('[data-u=kraft]');
  assert.equal(await page.locator('#cT em').count(), 0);
  assert.equal(await page.locator('[data-u=kraft]').isDisabled(), true);
  let c = await page.evaluate(() => structuredClone(car()));
  // Dieselbe Einheit immer wieder bringt immer weniger
  assert.ok(c.at.k > 18 && c.at.k < 22 && c.fr < 60 && c.ein === 0, JSON.stringify([c.at, c.fr, c.ein]));
  // Kaufen kostet Geld, zu teuer und zu hohe Liga gehen nicht
  await page.evaluate(() => {
    car().geld = 1000;
    car().ein = 1;
    hub();
  });
  await page.click('[data-t=ausruestung]');
  await page.click('[data-g=ski]');
  assert.equal(await page.locator('[data-a="5"]').isDisabled(), true);
  const vorher = await page.evaluate(() => kraefte('superg').m);
  await page.click('[data-a="1"]');
  c = await page.evaluate(() => ({ geld: car().geld, m: kraefte('superg').m, an: car().an.ski, bob: kraefte('bob').m }));
  assert.equal(c.geld, 300);
  assert.ok(c.m > vorher + 1.5 && c.an === 1);
  // Ski helfen im Bob nicht. Abgenutztes Material bringt weniger
  assert.ok(
    await page.evaluate(() => {
      const m = kraefte('superg').m;
      car().halt.ski = 10;
      return kraefte('superg').m < m - 0.5;
    }),
  );
  // Richtiges und falsches Wachs
  assert.ok(
    await page.evaluate(() => {
      const l = ['k', 'm', 'w'].map((w) => ((car().wachs = w), [w === schnee().art, kraefte('superg').m]));
      return l.every(([gut, m]) => gut || m < l.find((x) => x[0])[1]);
    }),
  );
  // Streckentraining: allein fahren, Erfahrung sammeln, die Wertung bleibt unberührt
  await autopilot(true);
  await page.click('[data-t=training]');
  await page.click('[data-u=strecke]');
  await page.click('#iGo');
  assert.ok((await bisErgebnis()).ende);
  assert.match(await page.innerText('#rT'), /Training/i);
  await page.click('#rB .go');
  c = await page.evaluate(() => structuredClone(car()));
  assert.ok(c.erf.superg > 6 && c.ein === 0 && c.ei === 0 && !c.pts['*'], JSON.stringify([c.erf, c.ein, c.ei]));
  // Außerhalb der Karriere zählt nichts davon
  assert.deepEqual(
    await page.evaluate(() => {
      cr = false;
      ekey = 'superg';
      gear();
      return Object.values(gx);
    }),
    [1, 1, 1, 1, 1],
  );
});

test('Karriere: Alte Spielstände ziehen um, beschädigte werden gerade gerückt', async ({ page }) => {
  const r = await page.evaluate(() => {
    neu();
    const roh = structuredClone(save.car);
    for (const k of ['at', 'fr', 'ein', 'erf', 'besitz', 'an', 'halt', 'team', 'spon', 'angebot', 'buch', 'wachs']) delete roh[k];
    save.car = { ...structuredClone(roh), geld: 1234, gear: { m: 3, a: 4, k: 2, t: 1 } };
    hub();
    const c = car(),
      alt = [c.geld, c.at.k, c.an.ski, c.an.anzug, c.gear.m, c.gear.a];
    save.car = {
      ...structuredClone(roh),
      at: { k: 'x', t: 900 },
      fr: null,
      ein: 99,
      erf: [],
      besitz: { ski: [77, '<b>'] },
      an: { ski: 77 },
      halt: 5,
      team: { tr: 9 },
      spon: { i: 8 },
      angebot: 3,
      buch: 'x',
      wachs: 'q',
    };
    hub();
    const d = car();
    return [alt, [d.at.k, d.at.t, d.fr, d.ein, d.an.ski, d.team.tr, d.spon, d.angebot.length, d.wachs]];
  });
  assert.deepEqual(r[0], [1234, 42, 3, 4, 3, 4]);
  assert.deepEqual(r[1], [12, 100, 90, 5, 0, 3, null, 3, 'm']);
});

test('Karriere: Sommerpause, Baujahre, Auf- und Abstieg, Etappen, Aufgeben, Ruhmeshalle', async ({ page, autopilot, bilder }) => {
  await page.click('#carB');
  await page.click('[data-sp="0"]');
  // Saison im Europacup als Letzter beendet
  const ende = (l, pts, mehr = {}) =>
    page.evaluate(
      ([l, pts, mehr]) => {
        const c = car();
        Object.assign(c, { l, wo: 7, zu: 0, geld: 3000, pts: Object.fromEntries(RIV.map(([n], i) => [n, 50 + i])) }, mehr);
        c.pts['*'] = pts;
        hub();
      },
      [l, pts, mehr],
    );
  await ende(1, 1, { at: { k: 60, t: 60, n: 60, a: 60 } });
  await page.evaluate(() => {
    const c = car();
    c.besitz.ski = [0, 1];
    c.an.ski = 1;
  });
  assert.match(await page.innerText('#rP'), /zurück in den Nachwuchscup/);
  await page.click('#rB .go');
  let c = await page.evaluate(() => ({ ...structuredClone(car()), m: kraefte('superg').m, preis: erneuern('ski') }));
  assert.deepEqual([c.l, c.sai, c.sommer, c.jahr.ski[1], c.preis], [0, 2, 1, 1, 240]);
  assert.ok(c.at.k < 57 && c.at.k > 50, 'Können lässt nach');
  // Erst der Sommer, dann der Sponsor, dann das Rennen
  assert.equal(await page.locator('[data-c=los]').count(), 0);
  assert.equal(await page.locator('[data-so]').count(), 4);
  await page.click('[data-so=kraft]');
  c = await page.evaluate(() => structuredClone(car()));
  assert.ok(c.at.k > 57 && c.geld === 3000 && !c.sommer, JSON.stringify([c.at, c.geld]));
  assert.equal(await page.locator('[data-c=los]').count(), 0);
  await page.click('[data-sp="0"]');
  // Neues Baujahr
  await page.click('[data-t=ausruestung]');
  await page.evaluate(() => ((fach = 'ski'), hub()));
  await page.click('[data-c=erneuern]');
  assert.deepEqual(await page.evaluate(() => [car().jahr.ski[1], car().geld]), [0, 2760]);
  // Aufgeben zählt als letzter Platz, vor dem Start ist der Rückzug frei
  await page.click('[data-t=rennen]');
  await autopilot(true);
  await page.click('[data-c=los]');
  await page.click('#iGo');
  await page.evaluate(() => togglePause());
  await page.click('#pMenu');
  assert.equal(await page.evaluate(() => car().ei), 0);
  await page.click('[data-c=los]');
  await page.click('#iGo');
  await bilder(400);
  await page.evaluate(() => togglePause());
  await page.click('#pMenu');
  assert.equal(await page.evaluate(() => car().ei), 0, 'erst nachfragen');
  await page.click('#pMenu');
  assert.match(await page.innerText('#rT'), /Platz 8/i);
  c = await page.evaluate(() => structuredClone(car()));
  assert.deepEqual([c.ei, c.res, c.geld], [1, [8], 2760]);
  await page.click('#rB .go');
  // Weltcupsieg: Etappe mit Prämie, Titel, danach Ruhmeshalle
  await ende(2, 999, { ei: 0, res: [], sg: { superg: 3, bob: 1, rodel: 0, curling: 0, sprung: 0, skicross: 0 } });
  assert.match(await page.innerText('#rP'), /Gesamtsieg im Weltcup/);
  await page.click('#rB .go');
  c = await page.evaluate(() => structuredClone(car()));
  assert.ok(c.tit === 1 && c.l === 2 && c.et.titel && c.geld >= 7000, JSON.stringify([c.tit, c.l, c.et, c.geld]));
  await page.click('[data-t=plan]');
  assert.equal(await page.locator('.pl p').count(), 16);
  await page.click('[data-t=chronik]');
  await page.click('[data-r=chronik] [data-c=neu]');
  await page.click('[data-c=neuJa]');
  c = await page.evaluate(() => [save.ruhm, car().sai, car().geld]);
  assert.ok(c[0].length === 1 && c[0][0].t === 1 && c[0][0].p > 100 && c[1] === 1 && c[2] === 500, JSON.stringify(c));
});

test('Karriere neu starten: aus den Einstellungen, mit Rückfrage, Bestenlisten bleiben', async ({ page }) => {
  // Ohne Karriere gibt es nichts zurückzusetzen
  await page.click('#setB');
  assert.equal(await page.locator('#neB').isVisible(), false);
  await page.click('#setZ');
  await page.click('#carB');
  await page.click('[data-sp="0"]');
  for (const wo of [3, 7]) {
    await page.evaluate((wo) => {
      Object.assign(car(), {
        wo,
        l: 1,
        sai: 2,
        geld: 9999,
        wh: [1, 2, 3, 4, 5, 6, 7],
        wm: wo > 5 ? ['bob', 'rodel', 'sprung'] : null,
      });
      car().besitz.ski = [0, 1];
      save.liste['bob.igls'] = [{ v: 50, d: '1.1.26', w: 'Training' }];
      store();
      menu();
    }, wo);
    // Abbrechen führt zurück ins Menü und ändert nichts
    await page.click('#setB');
    await page.click('#neB');
    assert.match(await page.innerText('[data-r=neustart]'), /9\.999 Taler/);
    await page.click('[data-c=neuNein]');
    assert.ok(await page.locator('#carB').isVisible());
    assert.equal(await page.evaluate(() => car().geld), 9999);
    await page.click('#setB');
    await page.click('#neB');
    await page.click('[data-c=neuJa]');
    const c = await page.evaluate(() => [
      car().l,
      car().sai,
      car().wo,
      car().geld,
      car().besitz.ski,
      save.liste['bob.igls'].length,
    ]);
    assert.deepEqual(c, [0, 1, 0, 500, [0], 1]);
    await page.click('[data-sp="0"]');
    assert.ok(await page.locator('[data-c=los]').isVisible());
  }
  // Auch direkt aus dem Karriereplan
  await page.click('.zp');
  await page.click('[data-r=plan] [data-c=neu]');
  await page.click('[data-c=neuNein]');
  assert.ok(await page.locator('.pl').first().isVisible());
});

test('Karriere: Stärken, Marken, Feinschliff und Ereignisse', async ({ page }) => {
  await page.click('#carB');
  await page.click('[data-sp="0"]');
  // Stärke wählen: erst ab der Schwelle, mit Nachfrage, danach endgültig
  await page.evaluate(() => {
    Object.assign(car().at, { k: 31, t: 20 });
    hub();
  });
  await page.click('[data-t=training]');
  await page.click('[data-t=staerken]');
  assert.equal(await page.locator('[data-sk="t30.0"]').isDisabled(), true);
  const vorher = await page.evaluate(() => [kraefte('bob').k, kraefte('superg').k]);
  await page.click('[data-sk="k30.0"]');
  assert.deepEqual(await page.evaluate(() => car().sk), {});
  await page.click('[data-sk="k30.0"]');
  const nachher = await page.evaluate(() => [car().sk.k30, kraefte('bob').k, kraefte('superg').k]);
  assert.ok(nachher[0] === 0 && nachher[1] - vorher[0] > 2.4 && nachher[2] === vorher[1], JSON.stringify([vorher, nachher]));
  assert.equal(await page.locator('[data-sk^="k30"]').count(), 0);
  // Marken: drei Teile einer Marke geben einen Bonus. Feinschliff hebt die Werte
  const r = await page.evaluate(() => {
    const c = car(),
      an = (f, i) => ((c.besitz[f] = [0, i]), (c.an[f] = i));
    c.geld = 5000;
    an('ski', 1);
    an('anzug', 1);
    const zwei = kraefte('superg');
    an('schuh', 1);
    const drei = kraefte('superg');
    fach = 'ski';
    reiter = 'ausruestung';
    hub();
    return [zwei.m, drei.m, zwei.a, drei.a];
  });
  assert.ok(Math.abs(r[1] - r[0] - 0.6) < 1e-6 && Math.abs(r[3] - r[2] - 0.6) < 1e-6, JSON.stringify(r));
  for (let i = 0; i < 3; i++) await page.click('[data-c=schliff]');
  const s = await page.evaluate(() => [car().fs.ski[1], kraefte('superg').m, schliffPreis('ski')]);
  assert.ok(s[0] === 3 && s[1] > r[1] + 0.3 && s[2] === 0, JSON.stringify(s));
  // Alle Ereignisse lassen sich in beiden Richtungen spielen, die Wette wird abgerechnet
  const e = await page.evaluate(() => {
    const aus = [];
    for (let i = 0; i < EREIGNIS.length; i++)
      for (const w of [0, 1]) {
        const c = car();
        c.wo = 2;
        c.wh = [30, 30];
        c.geld = 4000;
        c.er = { i, n: 'Flash' };
        c.fs.ski[1] = 0;
        reiter = 'rennen';
        hub();
        const t = $('cW').querySelector('.spo').innerText;
        if (/undefined|NaN|\{/.test($('cW').innerHTML)) aus.push(i);
        $('cW').querySelector(`[data-er="${w}"]`).click();
        if (car().er || !t || Object.values(car().at).some((x) => !(x >= 0 && x <= 100))) aus.push([i, w]);
      }
    const c = car();
    c.wette = 200;
    c.wp = { '*': 40, [c.riv.n]: 20 };
    const g = c.geld;
    return [aus, wetteEinloesen(), c.geld - g, c.wette];
  });
  assert.deepEqual([e[0], e[2], e[3]], [[], 200, 0]);
  assert.match(e[1], /gewonnen/);
});

test('Können zahlt sich aus, aber ohne Urteil: Landung auf den Punkt, ruhiger Bob, saubere Linie im Super-G', async ({
  page,
}) => {
  const r = await page.evaluate(() => {
    const o = {};
    window.__bot = 1;
    const E = EV.skicross,
      alt = E.bot,
      fahr = (f) => {
        E.bot = f;
        __t.intro('skicross');
        __t.begin();
        // Ohne Rempler, sonst entscheidet der Zufall
        for (const a of E.gg.splice(0)) a.f.visible = a.s.visible = false;
        for (let i = 0; i < 9000 && mode !== 'res'; i++) __t.frame(1 / 60);
        E.bot = alt;
        return [final, E.pl];
      };
    o.landung = fahr(alt);
    // Hocke im Sprung durchhalten statt kurz vor der Landung neu zu drücken
    o.stur = fahr(function () {
      alt.call(E);
      if (E.air > 0.12) K.u = 1;
    });
    const B = EV.bob,
      bot = B.bot;
    const bob = (dx) => {
      B.bot = function () {
        bot.call(B);
        if (B.ph === 'push') return;
        const f = B.fr(B.s + B.v * 0.12),
          u = (f.i + dx - B.f) * 3.2 - B.fv * 1.1;
        K.r = u > 0.45 ? 1 : 0;
        K.l = u < -0.45 ? 1 : 0;
      };
      __t.intro('bob');
      __t.begin();
      for (let i = 0; i < 20000 && mode !== 'res'; i++) __t.frame(1 / 60);
      B.bot = bot;
      return final;
    };
    // Alle Einblendungen im Bob und im Super-G mitschreiben, der Start ausgenommen
    const alle = new Set();
    const lies = () => mode === 'run' && cur.ph !== 'push' && runT > 2 && msgT > 0 && alle.add($('msg').textContent);
    const mit = (E, f) => {
      const s = E.step;
      E.step = function (dt) {
        s.call(this, dt);
        lies();
      };
      const r = f();
      E.step = s;
      return r;
    };
    o.bob = [mit(B, () => bob(0)), bob(0.45)];
    mit(EV.superg, () => {
      __t.intro('superg');
      __t.begin();
      for (let i = 0; i < 9000 && mode !== 'res'; i++) __t.frame(1 / 60);
    });
    o.texte = [...alle];
    return o;
  });
  // Gutes Fahren wird nicht kommentiert
  assert.deepEqual(
    r.texte.filter((x) => /perfekt|ideal|gut|weit|×/i.test(x)),
    [],
  );
  assert.ok(r.landung[1] >= 2 && r.stur[1] === 0 && r.stur[0] > r.landung[0] + 0.4, JSON.stringify(r));
  assert.ok(r.bob[1] > r.bob[0] + 2.5, JSON.stringify(r));
});

test('Physik bleibt nah an echten Werten: Tempo, Fliehkraft, Flugzeit, Weite', async ({ page }) => {
  const r = await page.evaluate(() => {
    window.__bot = 1;
    const o = {};
    for (const k of ['superg', 'skicross', 'bob', 'rodel', 'sprung']) {
      __t.intro(k);
      __t.begin();
      const E = cur;
      let v = 0,
        g = 0,
        luft = 0,
        kante = 0,
        ph = '';
      for (let i = 0; i < 20000 && mode !== 'res'; i++) {
        __t.frame(1 / 60);
        if (mode !== 'run') continue;
        v = Math.max(v, E.v * 3.6);
        if (E.ql != null) g = Math.max(g, Math.abs(E.ql) / 9.81);
        if (E.fr && E.ph === 'ride') g = Math.max(g, (E.v * E.v * Math.abs(E.fr(E.s).k)) / 9.81);
        if (E.air > 0.1 || (k === 'sprung' && E.ph === 'fly' && E.rd === 1)) luft += 1 / 60;
        if (k === 'sprung' && E.ph === 'fly' && ph === 'in') kante = E.v * 3.6;
        ph = E.ph;
      }
      o[k] = { v, g, luft, kante, weite: E.dist };
    }
    return o;
  });
  const in_ = (x, a, b, n) => assert.ok(x >= a && x <= b, `${n}: ${x}`);
  in_(r.superg.v, 115, 145, 'Super-G Spitze km/h');
  in_(r.superg.g, 1.8, 3, 'Super-G Seitenkraft');
  // Der Autopilot schluckt die Kanten mit den Beinen, nur in der Hocke fliegt man weit
  in_(r.superg.luft, 0.05, 3, 'Super-G Luftzeit');
  in_(r.skicross.v, 80, 115, 'Skicross Spitze km/h');
  in_(r.bob.v, 105, 135, 'Bob Spitze km/h');
  in_(r.rodel.v, 100, 135, 'Rodeln Spitze km/h');
  in_(r.sprung.kante, 88, 96, 'Tempo am Schanzentisch');
  in_(r.sprung.luft, 4, 5.6, 'Flugzeit');
  in_(r.sprung.weite, 118, 142, 'Weite');
});

test(
  'Steuerung: Taste innen sanft, außen voll. Bob: Ein harter Treffer kippt um. Skicross: Frühstart wird gebremst',
  async ({ page }) => {
    const r = await page.evaluate(() => {
      const o = {};
      // Druckpunkt auf der rechten Taste
      __t.intro('superg');
      __t.begin();
      for (let i = 0; i < 200; i++) __t.frame(1 / 60);
      const b = document.querySelector('#pad [data-k=r]'),
        q = b.getBoundingClientRect(),
        druck = (x) => {
          b.dispatchEvent(
            new PointerEvent('pointerdown', { clientX: q.left + q.width * x, clientY: q.top + 9, pointerId: 5, bubbles: true }),
          );
          __t.frame(1 / 60);
          const k = K.r;
          b.dispatchEvent(new PointerEvent('pointerup', { pointerId: 5, bubbles: true }));
          return k;
        };
      o.taste = [druck(0.05), druck(0.95)];
      // Bob mit voller Wucht an den Rand
      __t.intro('bob');
      __t.begin();
      window.__bot = 1;
      const E = cur;
      for (let i = 0; i < 6000 && !(E.ph === 'ride' && E.s > 400); i++) __t.frame(1 / 60);
      const v = E.v;
      E.f = E.lim(E.s, 1) - 0.2;
      E.fv = 5;
      __t.frame(1 / 60);
      o.kip = [E.kip > 0, E.v < v * 0.9];
      for (let i = 0; i < 300; i++) __t.frame(1 / 60);
      o.kip.push(E.kip <= 0);
      // Skicross: vor dem Fallen des Tores passiert nichts
      window.__bot = 0;
      __t.intro('skicross');
      __t.begin();
      while (mode !== 'run') __t.frame(1 / 60);
      const start = (t) => {
        __t.intro('skicross');
        __t.begin();
        while (mode !== 'run' || cur.tw > t) __t.frame(1 / 60);
        if (t > -0.5) P.a = 1;
        __t.frame(1 / 60);
        const zu = !cur.weg || cur.tw <= 0;
        while (!cur.weg) __t.frame(1 / 60);
        return [zu, runT, cur.v];
      };
      // Viel zu früh, genau, spät, gar nicht getippt
      o.start = [0.6, 0, -0.3, -0.6].map(start);
      return o;
    });
    assert.ok(r.taste[0] < 0.5 && r.taste[1] === 1, JSON.stringify(r));
    assert.deepEqual(r.kip, [true, true, true]);
    const [frueh, genau, spaet, nie] = r.start;
    assert.ok(
      r.start.every((x) => x[0]) && genau[1] < 0.08 && genau[2] > 9 && frueh[1] > 0.25 && nie[1] > 0.5,
      JSON.stringify(r.start),
    );
    assert.ok(frueh[2] < 7.5 && spaet[2] < genau[2] - 0.8 && nie[2] < 7.5, JSON.stringify(r.start));
  },
  { breite: 780, hoehe: 360, touch: true },
);

test('Grafik: jeder Ort hat seine Landschaft, Curling eine Halle, und das Budget fürs Handy hält', async ({ page }) => {
  const r = await page.evaluate(() => {
    window.__bot = 1;
    const o = [];
    for (const k in ORTE)
      ORTE[k].forEach((v, i) => {
        save.ortw = { [k]: i };
        __t.intro(k);
        __t.begin();
        let c = 0,
          t = 0;
        // Über die ganze Strecke verteilt messen
        for (let q = 0; q < 7; q++) {
          for (let n = 0; n < 330 && mode !== 'res'; n++) __t.frame(1 / 60);
          __t.draw();
          c = Math.max(c, R.info.render.calls);
          t = Math.max(t, R.info.render.triangles);
        }
        o.push({
          k,
          id: v.id,
          land: v.land,
          himmel: sky.visible,
          c,
          t,
          tex: R.info.memory.textures,
          geo: R.info.memory.geometries,
        });
      });
    // Dieselbe Strecke mehrmals laden darf nichts im Grafikspeicher zurücklassen
    const lade = () => {
      for (const i of [0, 1]) {
        save.ortw = { superg: i };
        __t.intro('superg');
        __t.begin();
        __t.frame(1 / 60);
        __t.draw();
      }
      return [R.info.memory.textures, R.info.memory.geometries];
    };
    lade();
    const a = lade();
    for (let i = 0; i < 4; i++) lade();
    return { o, a, b: lade(), LAND: Object.keys(LAND) };
  });
  for (const x of r.o) {
    if (x.k === 'curling') assert.equal(x.himmel, false, x.id);
    else assert.ok(r.LAND.includes(x.land) && x.himmel, x.id);
    assert.ok(x.c < 130 && x.t < 260000, `${x.id}: ${x.c} Aufrufe, ${x.t} Dreiecke`);
  }
  assert.ok(r.b[0] <= r.a[0] + 1 && r.b[1] <= r.a[1] + 2, JSON.stringify([r.a, r.b]));
});

test('Namen der Mitspieler ändern: wirkt überall, auch in laufender Karriere', async ({ page }) => {
  await page.click('#carB');
  await page.click('[data-sp="0"]');
  await page.evaluate(() => {
    const c = car();
    c.riv = { n: 'Scorp', na: 'GER', ich: 2, er: 1 };
    c.pts = { Scorp: 25, Flash: 18, '*': 15 };
    c.news = 'Scorp schäumt.';
    store();
    menu();
  });
  await page.click('#setB');
  await page.click('#naB');
  assert.equal(await page.locator('#nL input').count(), 8);
  // Doppelt und leer geht nicht
  await page.fill('[data-g=Scorp]', 'flash');
  await page.click('#nS');
  assert.match(await page.innerText('#nP'), /doppelt/);
  await page.fill('[data-g=Scorp]', '  ');
  await page.click('#nS');
  assert.match(await page.innerText('#nP'), /leer/);
  // Tauschen, umbenennen, eigener Name, nichts Ausführbares
  await page.fill('[data-g=Scorp]', 'Flash');
  await page.fill('[data-g=Flash]', '<b>Max</b> Müller-Lüdenscheidt');
  await page.fill('[data-g=Cri]', 'Chef');
  await page.click('#nS');
  const lies = () => page.evaluate(() => [save.ich, myName(), car().riv.n, car().pts.Flash, car().news, RIV.length, TEAM[4].n]);
  const soll = ['Chef', 'Chef', 'Flash', 25, 'Flash schäumt.', 7, 'bMax/b Mül'];
  assert.deepEqual(await lies(), soll);
  await page.reload();
  await page.keyboard.press('a');
  assert.deepEqual(await lies(), soll);
  await page.click('#carB');
  assert.match(await page.innerText('#cD'), /Chef[\s\S]*Flash/);
  // Zurücksetzen
  await page.evaluate(() => menu());
  await page.click('#setB');
  await page.click('#naB');
  await page.click('#nR');
  assert.deepEqual((await lies()).slice(0, 4), ['Cri', 'Cri', 'Scorp', 18]);
});

test('Super-G: Wer die Tore ignoriert, verliert deutlich', async ({ page }) => {
  const r = await page.evaluate(() => {
    const alt = EV.superg.bot,
      zeit = (b) => {
        EV.superg.bot = b;
        window.__bot = 1;
        __t.intro('superg');
        __t.begin();
        for (let i = 0; i < 12000 && mode !== 'res'; i++) __t.frame(1 / 60);
        EV.superg.bot = alt;
        return final;
      };
    return [
      zeit(alt),
      zeit(() => {
        const e = Math.atan2(W.cx(cur.d + 30) - cur.x, 30) - cur.hd;
        K.l = e < -0.07 ? 1 : 0;
        K.r = e > 0.07 ? 1 : 0;
        K.u = 1;
      }),
      rivals[6].v,
    ];
  });
  assert.ok(r[1] > r[0] + 30 && r[1] > r[2], r.join());
});

test('Skispringen: Im Flug muss man die Böen ausgleichen, nichts tun kostet auf jeder Stufe viele Meter', async ({ page }) => {
  const r = await page.evaluate(() => {
    window.__bot = 1;
    const E = EV.sprung,
      alt = E.bot,
      o = [];
    save.ortw = { sprung: 1 };
    for (const dif of [0, 1, 2])
      for (const nix of [0, 1]) {
        save.dif = dif;
        const w = [];
        E.bot = function () {
          alt.call(E);
          if (nix && E.ph === 'fly') K.l = K.r = 0;
        };
        for (let n = 0; n < 5; n++) {
          __t.intro('sprung');
          __t.begin();
          let rd = 0;
          for (let i = 0; i < 9000 && mode !== 'res'; i++) {
            if (E.ph === 'sit') E.wd = 0;
            __t.frame(1 / 60);
            if (E.ph === 'out' && rd !== E.rd) {
              rd = E.rd;
              w.push(E.dist);
            }
          }
        }
        E.bot = alt;
        o.push(w.reduce((a, b) => a + b) / w.length);
      }
    return o;
  });
  assert.ok(r[0] > r[1] + 9 && r[2] > r[3] + 12 && r[4] > r[5] + 20 && r[4] > 133, r.join());
});

test('Wellen schlucken: Hocke kurz vorher lösen ist schneller als zu früh, zu spät oder gar nicht', async ({ page }) => {
  const r = await page.evaluate(() => {
    window.__bot = 1;
    const o = {};
    for (const [k, ort] of [
      ['skicross', 1],
      ['superg', 0],
    ]) {
      const E = EV[k],
        alt = E.bot,
        fahr = (f) => {
          let drin = 0;
          E.bot = function () {
            alt.call(E);
            if (E.air >= 0.12 || E.d >= E.L) return;
            const b = E.bisWelle();
            drin = b ? 0 : drin + 1 / 60;
            const u = f(b, drin);
            if (u != null) K.u = u;
          };
          save.ortw = { [k]: ort };
          __t.intro(k);
          __t.begin();
          if (E.gg) for (const a of E.gg.splice(0)) a.f.visible = a.s.visible = false;
          for (let i = 0; i < 9000 && mode !== 'res'; i++) __t.frame(1 / 60);
          E.bot = alt;
          return final;
        },
        los = (x) => (b) => (b < x ? 0 : b < x + 0.4 ? 1 : null);
      o[k] = {
        gut: fahr(los(0.25)),
        frueh: fahr(los(1.5)),
        spaet: fahr((b, t) => (b ? (b < 0.4 ? 1 : null) : t < 0.2 ? 1 : 0)),
        nie: fahr((b) => (b < 0.4 ? 1 : null)),
      };
    }
    return o;
  });
  for (const k in r) {
    const x = r[k];
    assert.ok(x.gut < x.frueh - 0.7 && x.gut < x.spaet - 0.3 && x.spaet < x.nie, k + JSON.stringify(x));
  }
});

test('Curling: ein End, höchstens gut eine Minute, bei Gleichstand ein Entscheidungsstein', async ({ page }) => {
  const r = await page.evaluate(() => {
    window.__bot = 1;
    const E = EV.curling,
      o = [];
    save.dif = 1;
    for (let i = 0; i < 6; i++) {
      __t.intro('curling');
      __t.begin();
      let n = 0,
        leer = 0;
      while (mode !== 'res' && n++ < 9000) {
        __t.frame(1 / 60);
        // Einmal am Ende alle Steine abräumen: Gleichstand
        if (i === 0 && !leer && E.ph === 'warte' && !(E.rest.ich + E.rest.er)) {
          leer = 1;
          for (const s of [...E.st]) E.weg(s);
        }
      }
      o.push({ t: n / 60, z: E.z, st: E.stechen, final });
    }
    return o;
  });
  assert.equal(r[0].st, 1);
  for (const x of r) {
    assert.ok(x.t < (x.st ? 85 : 72), JSON.stringify(x));
    if (x.z[0] > x.z[1]) assert.ok(x.final > 96, JSON.stringify(x));
    if (x.z[0] < x.z[1]) assert.ok(x.final < 92, JSON.stringify(x));
  }
});

test('Bob und Rodeln: Lenken lohnt sich, auch grob, und der Schlitten kommt von selbst zur Ruhe', async ({ page }) => {
  const r = await page.evaluate(() => {
    window.__bot = 1;
    const o = {};
    for (const k of ['bob', 'rodel']) {
      const E = EV[k],
        alt = E.bot;
      let wucht = 0;
      const fahr = (st) => {
        const warte = [];
        E.bot = function () {
          if (E.ph === 'push') return alt.call(E);
          if (st == null) return alt.call(E);
          // Mensch mit 0,25 s Reaktion, der einfach in die Kurve drückt
          const q = E.fr(E.s + E.v * 0.25).k;
          warte.push(Math.abs(q) > 0.006 ? Math.sign(q) * st : 0);
          const u = warte.length > 15 ? warte.shift() : 0;
          K.r = Math.max(0, u);
          K.l = Math.max(0, -u);
        };
        save.ortw = { [k]: 1 };
        __t.intro(k);
        __t.begin();
        let q = 0,
          n = 0;
        for (let i = 0; i < 20000 && mode !== 'res'; i++) {
          __t.frame(1 / 60);
          if (E.ph === 'ride' && !E.done) {
            q += E.fv * E.fv;
            n++;
          }
        }
        wucht = Math.max(wucht, Math.sqrt(q / n));
        E.bot = alt;
        return mode === 'res' ? final : 999;
      };
      // Aus der Lage gebracht auf gerader Bahn: nach 1,5 s wieder ruhig, höchstens einmal übergeschwungen
      let f = 0.8,
        fv = 0,
        w = 0;
      for (let i = 0; i < 180; i++) {
        const v0 = fv;
        fv += E.seitlich(f, fv, 0, 0, 28) / 120;
        f += fv / 120;
        if (v0 * fv < 0) w++;
      }
      o[k] = { gut: fahr(null), voll: fahr(1), halb: fahr(0.6), nichts: fahr(0), rest: Math.abs(f), w };
      o[k].wucht = wucht;
    }
    return o;
  });
  for (const k in r) {
    const x = r[k],
      t = k + JSON.stringify(x);
    assert.ok(x.gut < x.voll - 1.5 && x.gut < x.halb - 1.5, t);
    assert.ok(x.voll < x.nichts - 1.5 && x.halb < x.nichts - 1.5, t);
    assert.ok(x.rest < 0.2 && x.w < 3, t);
    // Kein Hakenschlagen: Bis 15.5 lag die seitliche Unruhe bei 0,9 bis 1,2
    assert.ok(x.wucht < 0.7, t);
  }
});

test('Karriere: Ohne Können und Material ist man in jeder Disziplin schwächer als mit vollem Ausbau', async ({ page }) => {
  const r = await page.evaluate(() => {
    window.__bot = 1;
    save.frei ??= {};
    neu();
    const echt = kraefte,
      o = {};
    for (const k of ['superg', 'skicross', 'bob', 'rodel', 'sprung'])
      o[k] = [0, 0.5, 1].map((x) => {
        kraefte = () => Object.fromEntries(Object.entries(HOECHST).map(([e, h]) => [e, h * x]));
        save.ortw = { [k]: 1 };
        const l = [];
        for (let n = 0; n < (k === 'skicross' ? 3 : 1); n++) {
          __t.intro(k);
          cr = true;
          gear();
          __t.begin();
          for (let i = 0; i < 20000 && mode !== 'res'; i++) {
            __t.frame(1 / 60);
            if (k === 'sprung' && cur.ph === 'sit') cur.wd = 0;
          }
          l.push(k === 'sprung' ? -cur.dist : final);
          cr = false;
        }
        return l.reduce((a, b) => a + b) / l.length;
      });
    kraefte = echt;
    return o;
  });
  for (const k in r) assert.ok(r[k][0] > r[k][1] && r[k][1] > r[k][2], k + r[k]);
  // Große Schanze, fehlerfreier Sprung ohne Wind
  assert.ok(r.sprung[0] > -127 && r.sprung[0] < -112 && r.sprung[2] < -136 && r.sprung[2] > -147, String(r.sprung));
});

test('Super-G: Drei verpasste Tore kosten den Sieg, auch in der untersten Liga', async ({ page }) => {
  const r = await page.evaluate(() => {
    neu();
    cr = true;
    // Fehlerfreie Fahrt eines Anfängers mit Vereinsski, wie er sie in der Karriere wirklich schafft
    window.__bot = 1;
    cr = false;
    save.ortw = { superg: 0 };
    __t.intro('superg');
    cr = true;
    gear();
    __t.begin();
    for (let i = 0; i < 20000 && mode !== 'res'; i++) __t.frame(1 / 60);
    cr = true;
    ortSetzen('superg', 0);
    const [a, b, c] = EV.superg.strafe,
      z = [0, a + b + c].map((s) => final + s);
    let sieg = 0,
      klar = 0;
    for (let i = 0; i < 200; i++) {
      carRivals(EV.superg);
      if (z[0] < rivals[0].v) klar++;
      if (z[1] < rivals[3].v) sieg++;
    }
    cr = false;
    return [klar, sieg];
  });
  assert.ok(r[0] > 100 && r[1] === 0, r.join());
});

test('Hochkant: Spiel hält an und bittet ums Drehen, quer geht es weiter', async ({ page, bilder }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  assert.equal(await page.isVisible('#dreh'), false);
  await page.evaluate(() => {
    __t.intro('bob');
    __t.begin();
  });
  await bilder(300);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(150);
  assert.ok(await page.isVisible('#dreh'));
  const z = await page.evaluate(() => [mode, cur.s]);
  assert.equal(z[0], 'pause');
  await bilder(60);
  assert.equal(await page.evaluate(() => cur.s), z[1]);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(150);
  assert.equal(await page.isVisible('#dreh'), false);
  await page.click('#pGo');
  assert.notEqual(await page.evaluate(() => mode), 'pause');
});

test('Quer auf jedem Handy: Startknopf, alle acht Plätze und alle Knöpfe ohne Scrollen sichtbar', async ({
  page,
  autopilot,
  bisErgebnis,
}) => {
  await autopilot(true);
  // Mit laufender Karriere steht ein Knopf mehr in den Einstellungen
  await page.evaluate(() => neu());
  for (const [width, height, kam = 0] of [
    [640, 360],
    [780, 360, 33], // Galaxy S23 mit Kamera links
    [844, 390],
    [932, 430],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate((k) => __rand(k + ',0'), kam);
    const drin = async (wahl) => {
      for (const e of await page.locator(wahl).all()) {
        const b = await e.boundingBox();
        assert.ok(
          b && b.x >= kam && b.y >= 0 && b.x + b.width <= width + 1 && b.y + b.height <= height + 1,
          `${width}×${height}: ${wahl} ${JSON.stringify(b)}`,
        );
      }
    };
    await page.evaluate(() => menu());
    await page.click('#setB');
    await drin('#set button:visible');
    await page.click('#naB');
    await drin('#namen input');
    await drin('#namen button');
    await page.click('#nZ');
    for (const k of await page.evaluate(() => ORD)) {
      await page.evaluate((k) => __t.intro(k), k);
      await drin('#intro .panel > .row button:visible');
    }
    await page.evaluate(() => {
      __t.intro('superg');
      __t.begin();
    });
    await drin('#pad button:visible');
    await bisErgebnis();
    await page.waitForTimeout(100);
    await drin('#rTab tr');
    await drin('#rB button');
    await page.evaluate(() => hub());
    if (await page.locator('.spo').count()) {
      await drin('.spo button');
      await page.click('[data-sp="0"]');
    }
    await drin('[data-c=los]');
    await drin('#cA button');
    await drin('#cH button');
    await drin('#cH p');
    // Auch mit viel Geld bleibt die Kopfzeile einzeilig
    await page.evaluate(() => {
      car().geld = 123456;
      hub();
    });
    await drin('#cH button');
    assert.ok((await page.locator('#cH').boundingBox()).height < 56, 'Kopfzeile bricht um');
    await drin('#cW[data-reiter=rennen] tr');
    await drin('.zp');
    if (width > 700) await drin('#cG');
    // Sommerpause und Karriereplan passen ohne Scrollen
    await page.evaluate(() => {
      car().sommer = 1;
      hub();
    });
    await drin('[data-so]');
    await page.evaluate(() => {
      car().sommer = 0;
      hub();
    });
    await page.click('.zp');
    await drin('.pl p');
    await page.click('[data-r=plan] [data-c=neu]');
    await drin('[data-r=neustart] button');
    await page.click('[data-c=neuNein]');
    // Training mit Rat und Hinweis, Stärken, Marken, Ereignis
    await page.evaluate(() => {
      const c = car();
      c.team.tr = 1;
      c.wdh = { kraft: 1 };
      Object.assign(c.at, { k: 35, a: 65 });
      reiter = 'training';
      trainiere('kraft');
      hub();
    });
    await drin('.eh button');
    await drin('.tm button');
    await page.click('[data-t=staerken]');
    await drin('.st button');
    await drin('.st p');
    await drin('.erf span');
    await page.click('[data-t=ausruestung]');
    for (const f of ['ski', 'schlitten', 'sprung', 'helm', 'marken']) {
      await page.click(`[data-g=${f}]`);
      await drin('.fl button');
      await drin('.ars .ar');
    }
    await page.evaluate(() => {
      car().er = { i: 7, n: 'Tomturbo' };
      reiter = 'rennen';
      hub();
    });
    await drin('[data-er]');
    await page.click('[data-er="1"]');
    for (const r of ['kalender', 'training', 'ausruestung', 'garderobe', 'rennen']) {
      await page.click(`[data-t=${r}]`);
      await drin(`#cW [data-r=${r}]:visible`);
    }
  }
});

test('Musik: jede Disziplin hat ein eigenes, vollständiges Thema', async ({ page }) => {
  const l = await page.evaluate(() =>
    ['menu', ...ORD].map((k) => {
      const m = MU[k];
      return (
        !!m &&
        m.mel.length === m.ch.length &&
        m.mel.every((b) => b.length <= 8) &&
        [m.b, m.k, m.s, m.h, m.ak].every((x) => x.length === 8)
      );
    }),
  );
  assert.ok(l.every(Boolean), l.join());
  await page.evaluate(() => {
    audio();
    __t.intro('superg');
    __t.begin();
  });
  await page.waitForTimeout(400);
  assert.deepEqual(await page.evaluate(() => [mTh, mOn, mI > 0]), ['superg', true, true]);
});

test('Kurzturnier: fünf ausgeloste Disziplinen aus allen Gruppen', async ({ page, autopilot, bisErgebnis, bilder }) => {
  await page.click('#cupK');
  await bilder(60);
  await page.keyboard.press('a');
  const l = await page.evaluate(() => cup.l);
  assert.equal(new Set(l).size, 5);
  for (const g of await page.evaluate(() => GRUPPE.map((g) => g[1]))) assert.ok(l.some((k) => g.includes(k)));
  await autopilot(true);
  for (let i = 0; i < 5; i++) {
    assert.match(await page.innerText('#iP'), new RegExp(`Disziplin ${i + 1} von 5`));
    await page.click('#iGo');
    assert.ok((await bisErgebnis()).ende);
    await page.click('#rB .go');
  }
  assert.match(await page.innerText('#rP'), /Endstand im Kurzturnier/);
  assert.ok(await page.evaluate(() => save.best.cup5 > 0));
});

test('Übungen: Autopilot schafft alle, ohne Rekord zu setzen', async ({ page, autopilot }) => {
  for (const k of DISZIPLINEN) {
    await page.click(`#ev [data-e=${k}]`);
    await autopilot(true);
    await page.click('#iUe');
    const r = await page.evaluate(() => {
      let n = 0;
      while (__t.s.mode !== 'intro' && n++ < 12000) {
        // Was der Autopilot nicht macht: Tasten halten, Drall wechseln, wischen
        const s = LEHRE[ekey][uI];
        if (ueb && mode === 'run' && s) {
          window.__bot = !s.k || (s.k === 'l' && ekey === 'curling') || s.k === 'a' ? 1 : 0;
          if (ekey === 'curling') {
            window.__bot = uI === 2 ? 1 : 0;
            if (uI === 0) P.r = P.l = 1;
            if (uI === 1) Object.assign(zug, { an: 1, x0: 100, y0: 100, x: 110, y: 230 });
            if (uI === 2) zug.an = 0;
            K.a = uI === 3 ? 1 : 0;
          } else if (!window.__bot) K[s.k] = 1;
          else if (s.k !== 'a') K.u = 0;
        }
        __t.frame(1 / 60);
        if (!window.__bot) for (const q in K) K[q] = 0;
      }
      return [__t.s.mode, uI, n];
    });
    assert.equal(r[0], 'intro', `${k}: bleibt bei Schritt ${r[1] + 1} hängen`);
    assert.match(await page.innerText('#iP'), /Übung geschafft/);
    await page.click('#iBack');
  }
  assert.deepEqual(await page.evaluate(() => save.best), {});
});

test('Fahrwerte: Vergleich mit der Bestfahrt und Sprungtabelle', async ({ page, autopilot, bisErgebnis }) => {
  const fahre = async (k) => {
    await page.evaluate((k) => {
      __t.intro(k);
      __t.begin();
    }, k);
    await bisErgebnis();
    await page.click('text=Fahrwerte');
  };
  for (const k of ['bob']) {
    await autopilot(true);
    await fahre(k);
    assert.match(await page.innerText('#wP'), /Ab der nächsten Fahrt/);
    await page.click('#wZ');
    await fahre(k);
    assert.equal(await page.locator('#wB svg').count(), 2);
    // Der Autopilot fährt gleich, also kein Rückstand
    const g = await page.evaluate(() => Math.max(...werte.g.map(Math.abs)));
    assert.ok(g < 0.05, `${k}: ${g} s Abweichung`);
    await page.click('#wZ');
  }
  await fahre('sprung');
  assert.equal(await page.locator('#wB tr').count(), 3);
});

test('Zurück-Taste der App: pausieren, schließen, am Ende ins Menü', async ({ page, bilder }) => {
  const zurueck = () => page.evaluate(() => [window.__zurueck(), __t.s.mode]);
  await page.click('#ev [data-e=skicross]');
  assert.deepEqual(await zurueck(), [true, 'menu']);
  await page.click('#ev [data-e=skicross]');
  await page.click('#iGo');
  await bilder(240);
  assert.deepEqual(await zurueck(), [true, 'pause']);
  assert.deepEqual(await zurueck(), [true, 'run']);
  await page.evaluate(() => __t.menu());
  await page.click('#carB');
  assert.deepEqual(await zurueck(), [true, 'menu']);
  assert.ok(await page.isVisible('#ev'));
  assert.deepEqual(await zurueck(), [false, 'menu']);
});

for (const [breite, hoehe] of [
  [844, 390],
  [915, 412],
  [640, 360],
])
  test(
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
      await page.tap('#ev [data-e=skicross]');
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

// Jeder Test hat seinen eigenen Browser, daher laufen sie nebeneinander
await Promise.all(
  Array.from({ length: Math.max(1, Math.min(4, availableParallelism() - 1)) }, async () => {
    while (reihe.length) await pruefe(...reihe.shift());
  }),
);
console.log(rot ? `\n${rot} Test(s) fehlgeschlagen` : '\nAlles in Ordnung');
process.exit(rot ? 1 : 0);
