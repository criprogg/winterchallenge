/* ───────── Grundlagen ───────── */
const $ = (i) => document.getElementById(i),
  T = window.THREE,
  G = 9.81,
  PI = Math.PI;
if (!T) {
  $('ev').textContent = 'Die 3D-Bibliothek konnte nicht geladen werden. Bitte die Seite neu laden.';
  throw Error('three fehlt');
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
  mix = (a, b, t) => a + (b - a) * t,
  ss = (a, b, x) => {
    x = clamp((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  };
const mkRng = (s) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x, y) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    f = ss(0, 1, x - i),
    g = ss(0, 1, y - j);
  return mix(mix(hash(i, j), hash(i + 1, j), f), mix(hash(i, j + 1), hash(i + 1, j + 1), f), g);
};
const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3) * 0.15;
const de = (x, n) => x.toFixed(n).replace('.', ','),
  fmt = (t) => {
    const m = Math.floor(t / 60),
      s = t - m * 60;
    return (m ? m + ':' + (s < 10 ? '0' : '') : '') + de(s, 2);
  };
const V = (x, y, z) => new T.Vector3(x, y, z);

let save = { name: '', nat: 'AUT', dif: 1, snd: 1, mus: 1, geist: 1, neig: 0, qs: 1, best: {} };
const istObjekt = (x) => !!x && typeof x === 'object' && !Array.isArray(x),
  istZahl = (x) => typeof x === 'number' && isFinite(x);
// Ein beschädigter Spielstand darf das Spiel nie blockieren: Unbrauchbares fällt weg, der Rest bleibt
function pruefeStand(roh) {
  const s = { ...save };
  if (!istObjekt(roh)) return s;
  for (const [k, v] of Object.entries(roh)) if (!(k in save) || typeof v === typeof save[k]) s[k] = v;
  const zahlen = (o, von = -Infinity, bis = Infinity) =>
    istObjekt(o) ? Object.fromEntries(Object.entries(o).filter(([, v]) => istZahl(v) && v >= von && v <= bis)) : {};
  s.name = s.name.slice(0, 24);
  s.best = zahlen(s.best);
  s.look = zahlen(s.look, 0, 0xffffff);
  s.reg = zahlen(s.reg, 0, 2);
  if (![0, 1, 2].includes(s.dif)) s.dif = 1;
  if (!istZahl(s.qs)) s.qs = 1;
  for (const k of ['geu', 'frei', 'ortw']) if (k in s && !istObjekt(s[k])) delete s[k];
  if (!istZahl(s.spar)) delete s.spar;
  s.liste = istObjekt(s.liste)
    ? Object.fromEntries(
        Object.entries(s.liste)
          .filter(([, l]) => Array.isArray(l))
          .map(([k, l]) => [
            k,
            l
              .filter((x) => istObjekt(x) && istZahl(x.v))
              .slice(0, 10)
              .map((x) => ({ v: x.v, d: String(x.d ?? '').slice(0, 10), w: String(x.w ?? '').slice(0, 20) })),
          ]),
      )
    : {};
  s.ruhm = (Array.isArray(s.ruhm) ? s.ruhm : [])
    .filter((x) => istObjekt(x) && [x.p, x.s, x.t, x.g].every(istZahl))
    .slice(0, 5)
    .map((x) => ({ n: String(x.n ?? '').slice(0, 24), p: x.p, s: x.s, t: x.t, g: x.g }));
  const c = s.car;
  if (
    c != null &&
    !(
      istObjekt(c) &&
      [0, 1, 2].includes(c.l) &&
      [c.wo, c.ei, c.geld, c.sai].every(istZahl) &&
      [c.gear, c.pts, c.goal].every(istObjekt) &&
      [c.res, c.wh, c.form].every(Array.isArray)
    )
  )
    delete s.car;
  return s;
}
try {
  save = pruefeStand(JSON.parse(localStorage.getItem('firn.v1') || '{}'));
} catch (e) {}
// Rest der früheren Tagesaufgaben. save.spar bleibt, bis eine neue Karriere die Taler übernimmt
delete save.tag;
save.reg = { ton: 1, mus: 1, lenk: 1, neig: 1, wisch: 1, vib: 1, ...save.reg };
// Ewige Bestenliste je Disziplin: v Wert, d Datum (leer: vor Einführung der Liste), w wo
save.liste ??= {};
// Der Skicross-Kurs ist seit 6.0 ein anderer, alte Zeiten sind nicht vergleichbar
if (!(save.regeln >= 60)) {
  delete save.best.skicross;
  save.regeln = 60;
}
// Der Super-G ist seit 7.1 enger gesteckt: Zeiten davor stehen in der Liste unter „Früher“
if (save.regeln < 71) {
  for (const o of ['groeden', 'kitz', 'beaver']) {
    const k = 'superg.' + o;
    save.liste.superg = [...(save.liste.superg || []), ...(save.liste[k] || [])].sort((x, y) => x.v - y.v).slice(0, 10);
    delete save.liste[k];
    delete save.best[k];
  }
  if (!save.liste.superg.length) delete save.liste.superg;
  save.regeln = 71;
}
// Seit 8.0 liegen Hocke und Bremse anders und die Tasten sind größer: Bestenlisten von Super-G und Skicross beginnen neu
if (save.regeln < 80) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^(superg|skicross)(\.|$)/.test(k)) delete o[k];
  try {
    for (const k of Object.keys(localStorage)) if (/^firn\.geist\.(superg|skicross)\./.test(k)) localStorage.removeItem(k);
  } catch (e) {}
  save.regeln = 80;
}
// Seit 8.2 kosten verpasste Tore im Super-G mehr: Bestenliste beginnt neu
if (save.regeln < 82) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^superg(\.|$)/.test(k)) delete o[k];
  try {
    for (const k of Object.keys(localStorage)) if (/^firn\.geist\.superg\./.test(k)) localStorage.removeItem(k);
  } catch (e) {}
  save.regeln = 82;
}
// Seit 8.3 springt man beim Skispringen ohne Zeitlupe ab: Bestenliste beginnt neu
if (save.regeln < 83) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^sprung(\.|$)/.test(k)) delete o[k];
  try {
    for (const k of Object.keys(localStorage)) if (/^firn\.geist\.sprung\./.test(k)) localStorage.removeItem(k);
  } catch (e) {}
  save.regeln = 83;
}
// Seit 9.0: Biathlon als Massenstart, Halfpipe mit zwei Tasten. Beide Bestenlisten beginnen neu
if (save.regeln < 90) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^(biathlon|pipe)(\.|$)/.test(k)) delete o[k];
  try {
    for (const k of Object.keys(localStorage)) if (/^firn\.geist\.(biathlon|pipe)\./.test(k)) localStorage.removeItem(k);
  } catch (e) {}
  save.regeln = 90;
}
// Seit 9.1 ist der Zweierbob ein Viererbob: schneller und träger, Bestenliste beginnt neu
if (save.regeln < 91) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^bob(\.|$)/.test(k)) delete o[k];
  try {
    for (const k of Object.keys(localStorage)) if (/^firn\.geist\.bob\./.test(k)) localStorage.removeItem(k);
  } catch (e) {}
  save.regeln = 91;
}
// Seit 10.0 steht Freeride an der Stelle von Biathlon
if (save.regeln < 100) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^biathlon(\.|$)/.test(k)) delete o[k];
  if (save.ortw) delete save.ortw.biathlon;
  if (save.car && Array.isArray(save.car.wm)) save.car.wm = save.car.wm.map((k) => (k === 'biathlon' ? 'freeride' : k));
  save.regeln = 100;
}
// Seit 10.1 sind es ohne Freeride sieben Disziplinen. Der Rekord über alle acht wäre nicht mehr zu schlagen
if (save.regeln < 101) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^freeride(\.|$)/.test(k)) delete o[k];
  delete save.best.cupAlle;
  if (save.ortw) delete save.ortw.freeride;
  if (save.car && Array.isArray(save.car.wm)) {
    const wm = save.car.wm;
    save.car.wm = wm.map((k) => (k === 'freeride' ? ['skicross', 'curling', 'rodel'].find((x) => !wm.includes(x)) : k));
  }
  save.regeln = 101;
}
// Seit 12.0 zählt Können mehr (Serien, härtere Fehler) und die Halfpipe ist weg: Nur Curling behält seine Listen
if (save.regeln < 120) {
  for (const o of [save.liste, save.best])
    for (const k in o) if (/^(pipe|superg|skicross|bob|rodel|sprung|duell)(\.|$)/.test(k)) delete o[k];
  delete save.best.cupAlle;
  delete save.best.cup5;
  if (save.ortw) delete save.ortw.pipe;
  if (save.car && Array.isArray(save.car.wm)) {
    const wm = save.car.wm;
    save.car.wm = wm.map((k) => (k === 'pipe' ? ['skicross', 'curling', 'rodel', 'bob'].find((x) => !wm.includes(x)) : k));
  }
  try {
    for (const k of Object.keys(localStorage)) if (/^firn\.geist\./.test(k)) localStorage.removeItem(k);
  } catch (e) {}
  save.regeln = 120;
}
// Seit 12.1 ohne Serien und Duell: andere Fahrzeiten auf Piste und Eis
if (save.regeln < 121) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^(superg|skicross|bob|rodel|duell)(\.|$)/.test(k)) delete o[k];
  if (save.ortw) delete save.ortw.duell;
  try {
    for (const k of Object.keys(localStorage)) if (/^firn\.geist\./.test(k)) localStorage.removeItem(k);
  } catch (e) {}
  save.regeln = 121;
}
// Seit 14.0 fahren, fliegen und gleiten alle Disziplinen nach neuer Physik: Alle Bestenlisten beginnen neu
if (save.regeln < 140) {
  save.liste = {};
  save.best = {};
  try {
    for (const k of Object.keys(localStorage)) if (/^firn\.geist\./.test(k)) localStorage.removeItem(k);
  } catch (e) {}
  save.regeln = 140;
}
// Seit 14.1 gibt es im Skicross keine Turbopfeile mehr: Seine Bestenliste beginnt neu
if (save.regeln < 141) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^skicross(\.|$)/.test(k)) delete o[k];
  delete save.best.cupAlle;
  delete save.best.cup5;
  save.regeln = 141;
}
// Seit 15.1 lenken Viererbob und Rodel anders: Ihre Bestenlisten und Geister beginnen neu
if (save.regeln < 151) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^(bob|rodel)(\.|$)/.test(k)) delete o[k];
  delete save.best.cupAlle;
  delete save.best.cup5;
  try {
    for (const k of Object.keys(localStorage)) if (/^firn\.geist\.(bob|rodel)(\.|$)/.test(k)) localStorage.removeItem(k);
  } catch (e) {}
  save.regeln = 151;
}
// Seit 15.2 reagiert der Viererbob stärker und schneller: Seine Bestenliste beginnt neu
if (save.regeln < 152) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^bob(\.|$)/.test(k)) delete o[k];
  delete save.best.cupAlle;
  delete save.best.cup5;
  try {
    for (const k of Object.keys(localStorage)) if (/^firn\.geist\.bob(\.|$)/.test(k)) localStorage.removeItem(k);
  } catch (e) {}
  save.regeln = 152;
}
// Seit 15.3 hat Curling nur noch ein End und andere Punkte: Seine Bestenliste beginnt neu
if (save.regeln < 153) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^curling(\.|$)/.test(k)) delete o[k];
  delete save.best.cupAlle;
  delete save.best.cup5;
  save.regeln = 153;
}
// Seit 15.4 schluckt man Wellen und Kanten im richtigen Moment: Super-G und Skicross beginnen neu
if (save.regeln < 154) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^(superg|skicross)(\.|$)/.test(k)) delete o[k];
  delete save.best.cupAlle;
  delete save.best.cup5;
  try {
    for (const k of Object.keys(localStorage)) if (/^firn\.geist\.(superg|skicross)(\.|$)/.test(k)) localStorage.removeItem(k);
  } catch (e) {}
  save.regeln = 154;
}
// Seit 15.5 muss man im Flug gegen Böen halten, und der Skicross-Start läuft im Takt: Beide beginnen neu
if (save.regeln < 155) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^(sprung|skicross)(\.|$)/.test(k)) delete o[k];
  delete save.best.cupAlle;
  delete save.best.cup5;
  try {
    for (const k of Object.keys(localStorage)) if (/^firn\.geist\.(sprung|skicross)(\.|$)/.test(k)) localStorage.removeItem(k);
  } catch (e) {}
  save.regeln = 155;
}
// Seit 15.6 gleiten Bob und Rodel ruhig, die Bahnen haben weniger Knicke: Beide beginnen neu
if (save.regeln < 156) {
  for (const o of [save.liste, save.best]) for (const k in o) if (/^(bob|rodel)(\.|$)/.test(k)) delete o[k];
  delete save.best.cupAlle;
  delete save.best.cup5;
  try {
    for (const k of Object.keys(localStorage)) if (/^firn\.geist\.(bob|rodel)(\.|$)/.test(k)) localStorage.removeItem(k);
  } catch (e) {}
  save.regeln = 156;
}
for (const [k, v] of Object.entries(save.best)) if (!/^cup/.test(k) && !save.liste[k]) save.liste[k] = [{ v, d: '', w: '' }];
const store = () => {
  try {
    localStorage.setItem('firn.v1', JSON.stringify(save));
  } catch (e) {}
};
const NAT = {
  AUT: ['Österreich', 0xd82430, 0xffffff],
  GER: ['Deutschland', 0x1b1b1f, 0xf3c21b],
  SUI: ['Schweiz', 0xd8111b, 0xffffff],
  ITA: ['Italien', 0x1769d1, 0xffffff],
  CZE: ['Tschechien', 0x1d4fa8, 0xe4222d],
  GRE: ['Griechenland', 0x1a66b8, 0xffffff],
  SVK: ['Slowakei', 0x2456b8, 0xffffff],
  LAT: ['Lettland', 0x8e2436, 0xffffff],
  SLO: ['Slowenien', 0x1f9e58, 0xffffff],
  NOR: ['Norwegen', 0xc8102e, 0x10306b],
  SWE: ['Schweden', 0xf7cb15, 0x1b5fae],
  FIN: ['Finnland', 0xffffff, 0x1452a8],
  FRA: ['Frankreich', 0x1c3fa0, 0xe4222d],
  POL: ['Polen', 0xf4f4f6, 0xdc143c],
  USA: ['USA', 0x1d2f6f, 0xe4222d],
  CAN: ['Kanada', 0xe01a22, 0x1a1a1a],
  JPN: ['Japan', 0xf6f6f8, 0xd0021b],
};
// Die Mannschaft. Jeder wählt sich beim ersten Start selbst, alle anderen sind die Gegner.
// f Farben (Anzug, Streifen, Helm), st Paradedisziplin, sw schwache Disziplin,
// vor / hinten / gleich: Sprüche, wenn dieser Fahrer im Duell führt, zurückliegt oder es unentschieden steht
const TEAM = [
  {
    n: 'Cri',
    na: 'AUT',
    f: [0xd82430, 0xffffff, 0xffffff],
    st: 'sprung',
    sw: 'curling',
    vor: ['Ich hab das Spiel in Auftrag gegeben. Was hast du erwartet?', 'Soll ich dir die Übung nochmal zeigen?'],
    hinten: ['Das war sicher ein Programmfehler.', 'Ich lass das nächste Update zu meinen Gunsten bauen.'],
    gleich: ['Unentschieden. Noch.'],
  },
  {
    n: 'Scorp',
    na: 'GER',
    f: [0x1c2233, 0xf07a1c, 0xf07a1c],
    st: 'sprung',
    sw: 'skicross',
    vor: ['Ein Stich, und du warst Geschichte.', 'Ich ziele, ich treffe. So einfach ist das.'],
    hinten: ['Unterschätze nie einen Skorpion, der wartet.', 'Mein Stachel lädt gerade nach.'],
    gleich: ['Einer von uns wird heute gestochen.'],
  },
  {
    n: 'P-Dog',
    na: 'USA',
    f: [0x7a45d0, 0xf3c21b, 0xf3c21b],
    st: 'skicross',
    sw: 'curling',
    vor: ['Wuff! Wer hat hier das Revier markiert?', 'Yo, die Piste gehört dem Dog.'],
    hinten: ['Hunde, die bellen, holen auf.', 'Ich hab nur kurz an der Leine gehangen.'],
    gleich: ['Zwei Hunde, ein Knochen.'],
  },
  {
    n: 'Patroklos',
    na: 'GRE',
    f: [0xf4f6fa, 0x2f86dc, 0xc9962b],
    st: 'rodel',
    sw: 'superg',
    vor: ['Darüber wird man noch in tausend Jahren singen.', 'Der Olymp ist steiler als dieser Eiskanal.'],
    hinten: ['Auch Troja fiel nicht an einem Tag.', 'Achilles hätte das genauso verloren.'],
    gleich: ['Die Götter haben sich noch nicht entschieden.'],
  },
  {
    n: 'Flash',
    na: 'CAN',
    f: [0xf3c21b, 0x1c2233, 0x1c2233],
    st: 'skicross',
    sw: 'rodel',
    vor: ['Hast du geblinzelt? Dann hast du mich verpasst.', 'Ich war schon duschen, als du ins Ziel kamst.'],
    hinten: ['Der Blitz schlägt zweimal ein. Wart ab.', 'Heute war der Akku leer.'],
    gleich: ['Gleich schnell? Das kränkt mich.'],
  },
  {
    n: 'Lockimotive',
    na: 'SUI',
    f: [0x1c8f55, 0xffffff, 0xd82430],
    st: 'bob',
    sw: 'sprung',
    vor: ['Tschu tschu! Bitte von der Bahnsteigkante zurücktreten.', 'Pünktlich im Ziel, wie immer.'],
    hinten: ['Störung im Betriebsablauf. Weiterfahrt in Kürze.', 'Ich brauche nur noch etwas mehr Dampf.'],
    gleich: ['Zwei Züge, ein Gleis. Das wird eng.'],
  },
  {
    n: 'Tomturbo',
    na: 'ITA',
    f: [0x18a5a8, 0xf07a1c, 0xffffff],
    st: 'superg',
    sw: 'bob',
    vor: ['Turbo ist kein Zustand. Turbo ist ein Lebensgefühl.', 'Bremsen? Kenn ich nur vom Hörensagen.'],
    hinten: ['Turboloch. Gleich kommt der Schub.', 'Falscher Sprit im Tank. Sonst nichts.'],
    gleich: ['Gleichstand? Dann drehe ich jetzt auf.'],
  },
  {
    n: 'Nirkel',
    na: 'NOR',
    f: [0x1d56c4, 0xe0428a, 0xe0428a],
    st: 'curling',
    sw: 'skicross',
    vor: ['Genau genirkelt. Millimeterarbeit!', 'Ruhige Hand, klarer Kopf, erster Platz.'],
    hinten: ['Der Stein war nicht ganz rund.', 'Ich taste mich noch heran.'],
    gleich: ['Jetzt entscheidet das Feingefühl.'],
  },
];
// Eigene Namen aus den Einstellungen: save.namen ordnet dem Grundnamen g den gewünschten zu
const nameOk = (x) =>
  typeof x === 'string'
    ? x
        .replace(/[\p{C}*<>]/gu, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 14)
        .trim()
    : '';
for (const t of TEAM) t.g = t.n;
function namenAnwenden() {
  const l = save.namen && typeof save.namen === 'object' ? save.namen : {},
    da = new Set();
  for (const t of TEAM) {
    let n = nameOk(l[t.g]) || t.g;
    // Jeder Name nur einmal, er ist zugleich der Schlüssel für Punkte und Rivalen
    if (da.has(n.toLowerCase())) n = t.g;
    for (let i = 2; da.has(n.toLowerCase()); i++) n = t.g + ' ' + i;
    da.add(n.toLowerCase());
    t.n = n;
  }
}
namenAnwenden();
// Gegner: alle außer dem Spieler selbst
let RIV = [];
const gegnerListe = () => (RIV = TEAM.filter((t) => t.n !== (save.ich || TEAM[0].n)).map((t) => [t.n, t.na]));
if (!NAT[save.nat]) save.nat = 'AUT';
if (!TEAM.some((t) => t.n === save.ich)) delete save.ich;
gegnerListe();

/* Flaggen als 24×16-Pixelbilder */
const FL = {
    AUT: 'hd8203c,fff,d8203c',
    GER: 'h181818,d8202c,f8c820',
    SUI: 'hd8202c+',
    ITA: 'v189048,fff,d0283c',
    CZE: 'hfff,d8202c<2850a0',
    LAT: 'h9e3039,9e3039,fff,9e3039,9e3039',
    GRE: 'g',
    SVK: 'hfff,2850b0,d8202cs',
    SLO: 'hfff,2850b0,d8202cs',
    NOR: 'hc02038xfff,203070',
    SWE: 'h2060a8xf8c820,f8c820',
    FIN: 'hfffx2050a0,2050a0',
    FRA: 'v2040a0,fff,d8203c',
    POL: 'hfff,d8203c',
    USA: 'u',
    CAN: 'vd8202c,fff,fff,d8202co',
    JPN: 'hfffo',
  },
  flC = {};
function flag(k) {
  if (flC[k]) return flC[k];
  const c = document.createElement('canvas');
  c.width = 240;
  c.height = 160;
  const g = c.getContext('2d'),
    f = FL[k];
  g.scale(10, 10);
  const B = (q, x, y, w, h) => {
    g.fillStyle = '#' + q;
    g.fillRect(x, y, w, h);
  };
  if (f === 'u') {
    for (let i = 0; i < 8; i++) B(i % 2 ? 'fff' : 'c8283c', 0, i * 2, 24, 2);
    B('283878', 0, 0, 11, 8);
    for (let y = 1; y < 8; y += 2) for (let x = 1; x < 10; x += 2) B('fff', x + ((y >> 1) & 1), y, 1, 1);
  } else if (f === 'g') {
    // Neun Streifen und Kreuz im Eck
    for (let i = 0; i < 9; i++) B(i % 2 ? 'fff' : '1a66b8', 0, (i * 16) / 9, 24, 16 / 9 + 0.05);
    B('1a66b8', 0, 0, 9, 80 / 9);
    B('fff', 3.6, 0, 1.8, 80 / 9);
    B('fff', 0, 3.55, 9, 1.8);
  } else {
    const m = f.match(/^([hv])([0-9a-f,]+)(?:x([0-9a-f,]+))?(?:<([0-9a-f]+))?([+so])?$/),
      l = m[2].split(',');
    l.forEach((q, i) =>
      m[1] === 'h'
        ? B(q, 0, Math.round((i * 16) / l.length), 24, Math.ceil(16 / l.length))
        : B(q, Math.round((i * 24) / l.length), 0, Math.ceil(24 / l.length), 16),
    );
    if (m[3]) {
      const [a, b] = m[3].split(',');
      B(a, 6, 0, 5, 16);
      B(a, 0, 6, 24, 5);
      B(b, 7, 0, 3, 16);
      B(b, 0, 7, 24, 3);
    }
    if (m[4]) {
      g.fillStyle = '#' + m[4];
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(11, 8);
      g.lineTo(0, 16);
      g.fill();
    }
    if (m[5] === '+') {
      B('fff', 10, 3, 4, 10);
      B('fff', 7, 6, 10, 4);
    }
    if (m[5] === 's') {
      B('fff', 4, 4, 6, 7);
      B(k === 'SVK' ? 'd8202c' : '2850b0', 5, 5, 4, 6);
    }
    if (m[5] === 'o') {
      g.fillStyle = '#d8202c';
      g.beginPath();
      if (k === 'JPN') g.arc(12, 8, 4.6, 0, 7);
      else
        [
          [12, 2.6],
          [13.2, 5],
          [14.6, 4.4],
          [14.2, 7.2],
          [16, 6],
          [16.4, 7.2],
          [18, 7.4],
          [17, 9],
          [17.4, 9.8],
          [14, 11.4],
          [14.2, 12.2],
          [12.3, 12],
          [12.3, 14],
          [11.7, 14],
          [11.7, 12],
          [9.8, 12.2],
          [10, 11.4],
          [6.6, 9.8],
          [7, 9],
          [6, 7.4],
          [7.6, 7.2],
          [8, 6],
          [9.8, 7.2],
          [9.4, 4.4],
          [10.8, 5],
        ].forEach((p) => g.lineTo(...p));
      g.fill();
    }
  }
  return (flC[k] = { c, u: c.toDataURL() });
}
