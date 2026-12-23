/* ───────── Karriere ───────── */
const LIGA = ['Nachwuchscup', 'Europacup', 'Weltcup'],
  LF = [
    [0.1, 0.26],
    [0.045, 0.17],
    [-0.045, 0.05],
  ];
// ph verschiebt die Kurvenfolge, mir spiegelt die Strecke
const ORT = [
  { id: 1, n: 'Sonnkogel', na: 'AUT', sky: 'tag', mir: 1, ph: 0, w: 'Sonne', ev: ['alpin', 'eis', 'sprung'] },
  {
    id: 2,
    n: 'Val Ferrana',
    na: 'ITA',
    sky: 'gold',
    mir: -1,
    ph: 0.8,
    snow: 1,
    w: 'Leichter Schneefall',
    ev: ['rodel', 'langlauf', 'abfahrt'],
  },
  { id: 3, n: 'Fjellheim', na: 'NOR', sky: 'nacht', mir: 1, ph: 1.6, w: 'Klare Nacht', ev: ['langlauf', 'sprung', 'biathlon'] },
  { id: 4, n: 'Piz Arvenga', na: 'SUI', sky: 'abend', mir: -1, ph: 2.4, w: 'Abendrot', ev: ['abfahrt', 'bob', 'alpin'] },
  {
    id: 5,
    n: 'Zlatý Vrch',
    na: 'SVK',
    sky: 'gold',
    mir: 1,
    ph: 3.3,
    snow: 1,
    fog: 330,
    w: 'Nebel und Schnee',
    ev: ['bob', 'biathlon', 'eis'],
  },
  { id: 6, n: 'Karlshöhe', na: 'GER', sky: 'tag', mir: -1, ph: 4.2, w: 'Finale bei Sonne', ev: ['rodel', 'alpin', 'abfahrt'] },
];
const WERK = [
    ['m', 'Ski und Kufen', 'Weniger Reibung, gleitet länger'],
    ['a', 'Rennanzug', 'Weniger Luftwiderstand, mehr Auftrieb'],
    ['k', 'Krafttraining', 'Stärkerer Start, Absprung und Schritt'],
    ['t', 'Techniktraining', 'Ruhiger lenken, fliegen und zielen'],
  ],
  KOST = [800, 1400, 2200, 3200, 4500],
  GELD = [600, 450, 350, 280, 220, 170, 130, 100];
let cr = false;
const car = () => save.car,
  punkte = (n) => car().pts[n] || 0;
function gear() {
  const g = cr ? car().gear : {};
  gx.m = 1 - 0.06 * (g.m || 0);
  gx.a = 1 - 0.012 * (g.a || 0);
  gx.k = 1 + 0.008 * (g.k || 0);
  gx.t = 1 - 0.05 * (g.t || 0);
}
function neu(l = 0, alt = null) {
  save.car = {
    l,
    sai: alt ? alt.sai + 1 : 1,
    wo: 0,
    ei: 0,
    geld: alt ? alt.geld : 500,
    gear: alt ? alt.gear : {},
    pts: {},
    res: [],
    wp: {},
    wh: [],
    tit: alt ? alt.tit : 0,
    form: RIV.map(() => Math.random()),
  };
  ziel();
  store();
}
function ziel() {
  const c = car(),
    l = stand().filter((x) => !x.me),
    g = RIV[(Math.random() * 3) | 0][0],
    b = c.wo ? l[(Math.random() * 3) | 0].n : g;
  c.goal = [
    { t: 'pod', x: `Fahre mindestens einmal aufs Podium` },
    { t: 'beat', n: b, x: `Hole mehr Wochenendpunkte als ${b}` },
    { t: 'pkt', p: 38 + c.l * 4, x: `Sammle mindestens ${38 + c.l * 4} Punkte` },
  ][(Math.random() * 3) | 0];
  c.goal.g = 300 * (c.l + 1);
}
const stand = () =>
  [...RIV.map(([n, na]) => ({ n, na, p: punkte(n) })), { n: myName(), na: save.nat, p: punkte('*'), me: 1 }].sort(
    (a, b) => b.p - a.p || (b.me ? 1 : 0) - (a.me ? 1 : 0),
  );
// Gegner haben eine Saisonform; der Rest ist Tagesform
function carRivals(e) {
  const [a, b] = LF[car().l],
    h = Math.max(0, car().tit - 1) * 0.012;
  rivals = RIV.map(([n, na], i) => {
    const q = a - h + (b - a) * (0.5 * car().form[i] + 0.5 * Math.random());
    return { n, na, v: e.unit === 't' ? e.par * (1 + q) : Math.round(e.par * (1 - q * 1.35) * 10) / 10 };
  }).sort((x, y) => (e.unit === 't' ? x.v - y.v : y.v - x.v));
}
function carScore(all, p) {
  const c = car();
  all.forEach((x, i) => {
    const n = x.me ? '*' : x.n;
    c.pts[n] = (c.pts[n] || 0) + PTS[i];
    c.wp[n] = (c.wp[n] || 0) + PTS[i];
  });
  let g = GELD[p] * (c.l + 1),
    t = `Preisgeld ${g.toLocaleString('de')} Taler.`;
  c.res.push(p + 1);
  c.ei++;
  if (c.ei === 3) {
    const z = c.goal,
      ok = z.t === 'pod' ? c.res.some((x) => x < 4) : z.t === 'beat' ? c.wp['*'] > c.wp[z.n] : c.wp['*'] >= z.p;
    t += ok ? ` Sponsorenziel erreicht: ${z.g.toLocaleString('de')} Taler extra!` : ' Das Sponsorenziel hast du verpasst.';
    if (ok) g += z.g;
    c.wh.push(c.wp['*']);
    c.wo++;
    c.ei = 0;
    c.res = [];
    c.wp = {};
    if (c.wo < 6) ziel();
  }
  c.geld += g;
  store();
  return t;
}
function saison() {
  const c = car(),
    l = stand(),
    p = l.findIndex((x) => x.me),
    up = p < 3 && c.l < 2,
    ti = p === 0 && c.l === 2;
  $('rT').textContent = p ? `Saisonplatz ${p + 1}` : 'Saisonsieg!';
  $('rP').textContent =
    `${LIGA[c.l]}, Saison ${c.sai}. ` +
    (ti
      ? 'Du bist Weltcupsieger! Nächstes Jahr sind alle hinter dir her.'
      : up
        ? `Du steigst in den ${LIGA[c.l + 1]} auf.`
        : c.l < 2
          ? 'Unter die ersten drei, dann steigst du auf.'
          : 'Der Titel wartet nächstes Jahr.');
  table(l.map((x) => [x, x.p + ' Punkte']));
  podium = () => stage(l.slice(0, 3));
  podium();
  if (p < 3) cheer();
  music(true);
  mode = 'res';
  btns([
    [
      'Nächste Saison',
      () => {
        if (ti) c.tit++;
        neu(up ? c.l + 1 : c.l, c);
        hub();
      },
      1,
    ],
  ]);
  show('res');
}
function hub() {
  cr = true;
  cup = null;
  stg = null;
  ven = null;
  mode = 'menu';
  setWind(0);
  music(true);
  if (!car()) neu();
  const c = car();
  if (c.wo > 5) {
    saison();
    return;
  }
  const m = $('cP');
  if (m.width !== 1600) {
    m.width = 1600;
    m.height = 900;
    m.getContext('2d').drawImage($('mP'), 0, 0);
  }
  const o = ORT[c.wo],
    T = (n) => n.toLocaleString('de'),
    l = stand();
  $('cW').innerHTML =
    `<div id="cH"><div><h2>${LIGA[c.l]}</h2><p>Saison ${c.sai}, Wochenende ${c.wo + 1} von 6${c.tit ? `, ${c.tit}-facher Weltcupsieger` : ''}</p></div><div class="row" style="align-items:center"><span><b>${T(c.geld)}</b> Taler</span><button data-c="menu">Hauptmenü</button></div></div>
  <div id="cal">${ORT.map((x, i) => `<div class="${i === c.wo ? 'on' : i < c.wo ? 'ok' : ''}"><img src="${flag(x.na).u}" alt=""><b>${x.n}</b>${x.w}<br><span>${i < c.wo ? c.wh[i] + ' Punkte' : i === c.wo ? 'Jetzt' : '&nbsp;'}</span></div>`).join('')}</div>
  <div class="bev"><h3>${o.n}: ${o.w}</h3><div id="cE">${o.ev.map((k, i) => `<div class="${i === c.ei ? 'on' : ''}"><canvas data-i="${k}"></canvas><b>${EV[k].n}</b>${i < c.ei ? 'Platz ' + c.res[i] : i === c.ei ? 'Als Nächstes' : 'Folgt'}</div>`).join('')}</div>
   <p id="cG"><b>Sponsorenziel:</b> ${esc(c.goal.x)}. Belohnung: ${T(c.goal.g)} Taler.</p><button class="go" data-c="los">Zum Start: ${EV[o.ev[c.ei]].n}</button></div>
  <div class="bev"><h3>Gesamtwertung</h3><table>${l.map((x, i) => `<tr class="${x.me ? 'me' : ''}"><td>${i + 1}.</td><td>${esc(x.n)}</td><td style="width:44px"><img src="${flag(x.na).u}" alt="${x.na}"></td><td>${x.p}</td></tr>`).join('')}</table>${c.l < 2 ? '<p style="margin:8px 0 0">Die ersten drei steigen auf.</p>' : ''}</div>
  <div class="bev"><h3>Werkstatt und Training</h3>${WERK.map(([k, n, t]) => {
    const g = c.gear[k] || 0,
      p = KOST[g];
    return `<div class="wk"><div>${n}<span class="pip" role="img" aria-label="Stufe ${g} von 5">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < g ? 'f' : ''}"></i>`).join('')}</span><small>${t}</small></div><button data-k="${k}" ${g > 4 || p > c.geld ? 'disabled' : ''}>${g > 4 ? 'Maximal' : T(p)}</button></div>`;
  }).join('')}</div>
  <div class="bev"><h3>Karriere neu beginnen</h3><p>Löscht Liga, Geld und Ausrüstung. Deine Trainingsrekorde bleiben.</p><button data-c="neu">Neu beginnen</button></div>`;
  $('cW')
    .querySelectorAll('canvas')
    .forEach((x) => icon(x, x.dataset.i, '#fff'));
  show('car');
}
$('cW').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  audio();
  const c = car();
  if (b.dataset.k && !b.disabled) {
    const k = b.dataset.k,
      g = c.gear[k] || 0;
    if (g < 5 && c.geld >= KOST[g]) {
      c.geld -= KOST[g];
      c.gear[k] = g + 1;
      store();
      tone(880, 0.12, 0.15, 'triangle');
      const y = $('car').scrollTop;
      hub();
      $('car').scrollTop = y;
    }
  } else if (b.dataset.c === 'menu') menu();
  else if (b.dataset.c === 'neu') {
    if (b.dataset.ja) {
      save.car = null;
      neu();
      hub();
      $('car').scrollTop = 0;
    } else {
      b.dataset.ja = 1;
      b.textContent = 'Wirklich löschen?';
    }
  } else if (b.dataset.c === 'los') {
    ven = ORT[c.wo];
    intro(ven.ev[c.ei]);
  }
});
