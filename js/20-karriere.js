/* ───────── Karriere ───────── */
const LIGA = ['Nachwuchscup', 'Europacup', 'Weltcup'],
  LF = [
    [0.015, 0.14],
    [-0.015, 0.105],
    [-0.054, 0.086],
  ];
// Rennkalender: je Woche drei Bewerbe, ev Disziplin, o Nummer des Ortes in ORTE
const ORT = [
  { n: 'Alpen-Woche', na: 'ITA', ev: ['superg', 'skicross', 'sprung'], o: [0, 0, 3] },
  { n: 'Tournee-Woche', na: 'GER', ev: ['sprung', 'bob', 'sprung'], o: [0, 1, 1] },
  { n: 'Hahnenkamm-Woche', na: 'AUT', ev: ['superg', 'sprung', 'bob'], o: [1, 2, 0] },
  { n: 'Schweizer Woche', na: 'SUI', ev: ['bob', 'curling', 'skicross'], o: [2, 0, 2] },
  { n: 'Winter-Express', na: 'GER', ev: ['rodel', 'skicross', 'rodel'], o: [0, 1, 1] },
  { n: 'Amerika-Tour', na: 'USA', ev: ['superg', 'curling', 'curling'], o: [2, 1, 2] },
];
// Meisterschaft nach dem sechsten Wochenende: drei Disziplinen nach eigener Wahl, doppelte Punkte. Die Orte wechseln mit der Saison
const MEIST = ['Junioren-WM', 'Europameisterschaft', 'Weltmeisterschaft'];
const wmOrt = () => {
  const ev = car().wm || [];
  return { n: MEIST[car().l], na: 'AUT', gross: 1, ev, o: ev.map((k, i) => (car().sai + i) % ORTE[k].length) };
};
const ortJetzt = () => (car().wo < 6 ? ORT[car().wo] : wmOrt());
const evOrt = (o, i) => ORTE[o.ev[i]][o.o[i]];
// Farben der Garderobe. Die letzten vier muss man sich verdienen
const FARB = [
  [0xd82430, 'Rot'],
  [0x1d56c4, 'Blau'],
  [0x1c8f55, 'Grün'],
  [0xf07a1c, 'Orange'],
  [0xf4f6fa, 'Weiß'],
  [0x1c2233, 'Schwarz'],
  [0xf3c21b, 'Gelb'],
  [0x18a5a8, 'Türkis', 'duell', 'Türkis: zehn Duelle gegen den Rivalen gewinnen'],
  [0x7a45d0, 'Violett', 'liga', 'Violett: in den Europacup aufsteigen'],
  [0xe0428a, 'Pink', 'sieg', 'Pink: ein Rennen im Weltcup gewinnen'],
  [0xc9962b, 'Gold', 'wm', 'Gold: Gold bei einer Meisterschaft holen'],
];
const GELD = [300, 230, 185, 150, 125, 105, 90, 75];
let cr = false;
const car = () => save.car,
  punkte = (n) => car().pts[n] || 0;
function neu(l = 0, alt = null) {
  save.car = {
    l,
    sai: alt ? alt.sai + 1 : 1,
    wo: 0,
    ei: 0,
    geld: alt ? alt.geld : 500 + (save.spar || 0),
    gear: alt ? alt.gear : {},
    pts: {},
    res: [],
    wp: {},
    wh: [],
    tit: alt ? alt.tit : 0,
    form: RIV.map(() => Math.random()),
    riv: alt && alt.riv ? alt.riv : neuerRivale(),
    lq: alt ? alt.lq : null,
    med: alt && alt.med ? alt.med : [0, 0, 0],
    hist: alt && alt.hist ? alt.hist : [],
    news: alt
      ? `Neue Saison im ${LIGA[l]}. ${alt.riv ? alt.riv.n + ' will es wieder wissen.' : ''}`
      : 'Ein neues Gesicht im Nachwuchscup. Die Konkurrenz lächelt noch.',
    wm: null,
    buch: [],
    v: 13,
    ruf: alt ? alt.ruf : 5,
    et: alt ? alt.et : {},
    sg: alt ? alt.sg : {},
    sommer: alt ? 1 : 0,
  };
  // Über den Sommer lässt das Können nach, das Material ist ein Jahr älter, der Sponsor wird neu verhandelt
  if (alt && alt.at) {
    const c = save.car;
    for (const f of ['besitz', 'an', 'halt', 'team', 'sk', 'fs', 'erl']) c[f] = alt[f];
    c.jahr = Object.fromEntries(Object.entries(alt.jahr).map(([f, l]) => [f, l.map((x, i) => (i ? x + 1 : 0))]));
    c.at = Object.fromEntries(Object.entries(alt.at).map(([e, v]) => [e, v - verlust(e, v, 16 + c.sai)]));
    c.erf = Object.fromEntries(Object.entries(alt.erf).map(([e, v]) => [e, v * 0.88]));
    c.fr = 95;
    c.ein = 3;
  }
  betriebAuffuellen();
  if (!alt) save.spar = 0;
  ziel();
  store();
}
function neuerRivale() {
  const [n, na] = RIV[(Math.random() * RIV.length) | 0];
  return { n, na, ich: 0, er: 0 };
}
// Ältere Spielstände ergänzen
function auffuellen() {
  const c = car();
  // Disziplinen, die es nicht mehr gibt
  if (c.wm && c.wm.some((k) => !EV[k])) {
    c.wm = null;
    c.ei = 0;
    c.res = [];
  }
  c.riv ??= neuerRivale();
  c.med ??= [0, 0, 0];
  c.hist ??= [];
  c.news ??= `${c.riv.n} hat dich als Rivalen ausgerufen.`;
  save.frei ??= {};
  if (c.l > 0) save.frei.liga = 1;
  betriebAuffuellen();
}
function ziel() {
  const c = car();
  if (c.wo > 5) {
    c.goal = { t: 'pod', x: 'Hol mindestens eine Medaille', g: 2 * ZIELGELD[c.l] };
    return;
  }
  const l = stand().filter((x) => !x.me),
    g = RIV[(Math.random() * 3) | 0][0],
    b = c.wo ? l[(Math.random() * 3) | 0].n : g;
  c.goal = [
    { t: 'pod', x: `Fahre mindestens einmal aufs Podium` },
    { t: 'beat', n: b, x: `Hole mehr Wochenendpunkte als ${b}` },
    { t: 'pkt', p: 38 + c.l * 4, x: `Sammle mindestens ${38 + c.l * 4} Punkte` },
  ][(Math.random() * 3) | 0];
  c.goal.g = ZIELGELD[c.l];
}
const stand = () =>
  [
    ...RIV.map(([n, na]) => ({ n, na, p: punkte(n), riv: car().riv && car().riv.n === n })),
    { n: myName(), na: save.nat, p: punkte('*'), me: 1 },
  ].sort((a, b) => b.p - a.p || (b.me ? 1 : 0) - (a.me ? 1 : 0));
// Gegner haben eine Saisonform; der Rest ist Tagesform
function carRivals(e) {
  // Leicht, Normal, Profi aus den Einstellungen gilt auch hier
  const [a, b] = LF[car().l].map((x) => x - (e.vorK ? e.vorK[car().l] : 0) + [0.025, 0, -0.012][save.dif]),
    h = Math.min(4, car().tit) * 0.004,
    zu = zuschlag(Object.keys(EV).find((k) => EV[k] === e));
  const c = car();
  rivals = RIV.map(([n, na], i) => {
    let q = a - h + (b - a) * (0.5 * c.form[i] + 0.5 * Math.random());
    const riv = c.riv.n === n;
    q = staerke(
      n,
      Object.keys(EV).find((k) => EV[k] === e),
      q,
      a - h,
      b,
    );
    // Der Rivale richtet sich nach deiner Form: Er bleibt in Reichweite, aber nie bequem
    if (riv)
      q = Math.max(
        -0.06,
        mix(a - h + (b - a) * 0.25, clamp((c.lq ?? a) + 0.012, -0.05, b + 0.1), 0.94) + (Math.random() - 0.5) * 0.05,
      );
    return { n, na, riv, v: gegnerWert(e, q + zu) };
  }).sort((x, y) => (e.unit === 't' ? x.v - y.v : y.v - x.v));
}
function carScore(all, p) {
  const c = car(),
    gross = c.wo > 5,
    fa = gross ? 2 : 1,
    ich = all[p],
    er = all.find((x) => x.riv),
    ort = ven,
    was = cur.n;
  all.forEach((x, i) => {
    const n = x.me ? '*' : x.n;
    c.pts[n] = (c.pts[n] || 0) + PTS[i] * fa;
    c.wp[n] = (c.wp[n] || 0) + PTS[i] * fa;
  });
  let g = aufgabe ? 0 : rund(GELD[p] * LGELD[c.l] * fa),
    t = '';
  const k0 = ekey,
    s0 = mitWachs(k0) && schnee(),
    f0 = wachsFehler();
  // Leistung im Verhältnis zur Sollzeit merken, danach richtet sich der Rivale
  const q = clamp(rueckstand(cur, ich.v) - zuschlag(ekey), -0.1, 0.4);
  if (!aufgabe) c.lq = c.lq == null ? q : mix(c.lq, q, 0.35);
  if (er) {
    const vorn = all.indexOf(er) > p;
    vorn ? c.riv.ich++ : c.riv.er++;
    if (vorn) g += rund(40 * LGELD[c.l]);
    g += praemie(p, vorn);
    t += vorn
      ? ` Duell gegen ${er.n} gewonnen (${c.riv.ich}:${c.riv.er}).`
      : ` ${er.n} war diesmal besser (${c.riv.ich}:${c.riv.er}).`;
    if (c.riv.ich >= 10) save.frei.duell = 1;
    c.news = zeitung(p, vorn, er.n, was, ort, gross);
  }
  if (p === 0) c.sg[k0]++;
  rufNachRennen(p, fa);
  if (p === 0 && c.l === 2) save.frei.sieg = 1;
  if (gross && p < 3) {
    c.med[p]++;
    t += ` ${['Gold', 'Silber', 'Bronze'][p]} bei der ${MEIST[c.l]}!`;
    if (!p) save.frei.wm = 1;
  }
  if (s0) t += ` Schnee ${grad(s0.g)} °C: ${['Wachs passte', 'Wachs knapp daneben', 'falsches Wachs'][f0]}.`;
  buche(`${was}, Platz ${p + 1}`, g);
  t = `${g ? TA(g) + ' Taler' : 'Kein Preisgeld'}.${t}`;
  t += etappen({ p, gross });
  nachRennen(k0);
  c.res.push(p + 1);
  c.ei++;
  c.wachs = 'm';
  if (c.ei === 3) {
    const z = c.goal,
      ok = z.t === 'pod' ? c.res.some((x) => x < 4) : z.t === 'beat' ? c.wp['*'] > c.wp[z.n] : c.wp['*'] >= z.p;
    t += ok ? ` Wochenziel erreicht: +${TA(z.g)}!` : ' Wochenziel verpasst.';
    if (ok) buche('Wochenziel', z.g);
    t += wetteEinloesen();
    nachWoche();
    c.wh.push(c.wp['*']);
    c.wo++;
    c.ei = 0;
    c.res = [];
    c.wp = {};
    if (c.wo < 7) ziel();
    neuesEreignis();
  }
  store();
  return t;
}
function zeitung(p, vorn, er, was, ort, gross) {
  const w = (l) => l[(Math.random() * l.length) | 0],
    wo = gross ? `bei der ${MEIST[car().l]}` : `in ${ort.n}`;
  if (p === 0)
    return w([
      `${myName()} siegt ${wo}! ${er} verlässt wortlos das Stadion.`,
      `Gala im ${was}: ${myName()} ist ${wo} nicht zu schlagen.`,
      `Sieg ${wo}. Die Fans singen, ${er} nicht.`,
    ]);
  if (p < 3)
    return w([
      `Podest ${wo}: ${myName()} wird ${p + 1}. im ${was}.`,
      `${myName()} fährt ${wo} aufs Stockerl.${vorn ? ` ${er} schäumt.` : ''}`,
    ]);
  if (vorn)
    return w([
      `Platz ${p + 1} ${wo}, aber vor ${er}. Das zählt auch.`,
      `${er} geschlagen, das Podest verpasst: gemischte Gefühle ${wo}.`,
    ]);
  return w([
    `${er} spottet nach Platz ${p + 1} von ${myName()} ${wo}.`,
    `Ein Tag zum Vergessen ${wo}. Trainer: „Morgen wird besser.“`,
    `Nur Platz ${p + 1} im ${was}. In der Werkstatt brennt noch Licht.`,
  ]);
}
function saison() {
  const c = car(),
    l = stand(),
    p = l.findIndex((x) => x.me),
    nl = ligaNach(p),
    up = nl > c.l,
    ti = p === 0 && c.l === 2;
  if (up) save.frei.liga = 1;
  if (!c.zu) {
    c.zu = 1;
    c.hist.push([c.sai, c.l, p + 1]);
    c.zuText = etappen({ auf: up ? nl : 0, ti });
    store();
  }
  $('rT').textContent = p ? `Saisonplatz ${p + 1}` : 'Saisonsieg!';
  $('rP').textContent =
    `${LIGA[c.l]}, Saison ${c.sai}. ` +
    (ti
      ? 'Du bist Weltcupsieger! Nächstes Jahr sind alle hinter dir her.'
      : up
        ? `Du steigst in den ${LIGA[nl]} auf.`
        : nl < c.l
          ? `Der Letzte steigt ab: Es geht zurück in den ${LIGA[nl]}. Komm stärker wieder!`
          : c.l < 2
            ? 'Unter die ersten drei, dann steigst du auf.'
            : 'Der Titel wartet nächstes Jahr.') +
    String(c.zuText || '');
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
        saisonWechsel();
        reiter = 'rennen';
        hub();
      },
      1,
    ],
  ]);
  show('res');
}
// Weiche Trennstellen für lange Orts- und Wettbewerbsnamen
const trenn = (s) => s.replace(/(hofen|kirchen|hausen|kamm-|meister|schaft)/g, '\u00ad$1');
// Welche Seite der Karriere offen ist
let reiter = 'rennen';
function hub() {
  ueb = 0;
  cr = true;
  trai = null;
  cup = null;
  stg = null;
  ven = null;
  mode = 'menu';
  setWind(0);
  music(true);
  if (!car()) neu();
  auffuellen();
  const c = car();
  if (c.wo > 6 && reiter !== 'neustart') {
    saison();
    return;
  }
  const o = ortJetzt(),
    T = (n) => n.toLocaleString('de'),
    l = stand(),
    wahl = c.wo > 5 && !c.wm,
    som = c.sommer,
    ere = c.er,
    spo = !c.spon,
    du = c.riv.ich - c.riv.er,
    sp = spruch(c.riv.n, du > 1 ? 'hinten' : du < -1 ? 'vor' : 'gleich', c.wo * 3 + c.ei + c.sai),
    lo = meinLook(),
    hx = (f) => '#' + f.toString(16).padStart(6, '0'),
    kal = [...ORT, { ...wmOrt(), n: MEIST[c.l] }];
  $('cW').innerHTML =
    `<div id="cH"><div><h2>${LIGA[c.l]}</h2><p>Saison ${c.sai}, ${c.wo < 6 ? `Woche ${c.wo + 1} von 6` : 'Meisterschaft'}</p></div><div class="row" id="cT">${[
      ['rennen', 'Rennen'],
      ['training', 'Training'],
      ['ausruestung', 'Ausrüstung'],
      ['kalender', 'Saison'],
      ['garderobe', 'Garderobe'],
    ]
      .map(
        ([k, n]) =>
          `<button data-t="${k}" class="${k === reiter ? 'an' : ''}">${n}${k === 'training' && c.ein ? `<em aria-label="${c.ein} Einheiten offen">${c.ein}</em>` : ''}</button>`,
      )
      .join(
        '',
      )}</div><div class="row" style="align-items:center"><span><b>${T(c.geld)}</b><i> Taler</i></span><button data-c="menu">Menü</button></div></div>
  <div class="sp${wahl || spo || som || ere ? ' wahl' : ''}" data-r="rennen"><div id="cD"><canvas id="cI" width="420" height="300"></canvas><div id="cV"><small>Duell</small><b>${c.riv.ich} : ${c.riv.er}</b></div><canvas id="cR" width="420" height="300"></canvas>
   <span class="nl">${esc(myName())} <small>Frische ${Math.round(c.fr)} %</small></span><span class="nr">${esc(c.riv.n)} <img src="${flag(c.riv.na).u}" alt="${c.riv.na}"></span></div>
  <div class="bev">${
    som
      ? seiteSommer()
      : spo
        ? seiteSponsor()
        : ere
          ? seiteEreignis()
          : wahl
            ? `<h3>${MEIST[c.l]}: Wähle drei Disziplinen</h3><p>Doppelte Punkte, doppeltes Preisgeld, Medaillen.</p><div id="cQ">${ORD.map((k) => `<button data-w="${k}"><canvas data-i="${k}"></canvas>${EV[k].n}</button>`).join('')}</div><button class="go" data-c="wm" disabled>Noch 3 wählen</button>`
            : `<h3>${o.n}</h3><div id="cE">${o.ev.map((k, i) => `<div class="${i === c.ei ? 'on' : ''}"><canvas data-i="${k}"></canvas><b>${EV[k].n}</b><u>${evOrt(o, i).n}</u>${i < c.ei ? 'Platz ' + c.res[i] : i === c.ei ? `Stärke ${staerkeIn(k)} %` : 'Folgt'}</div>`).join('')}</div>
   ${seiteWachs(o.ev[c.ei])}<p id="cG"><b>Wochenziel:</b> ${esc(c.goal.x)} (+${T(c.goal.g)})</p><button class="go" data-c="los">Zum Start</button>`
  }</div></div>
  <div class="bev" data-r="rennen"><h3>Gesamtwertung</h3><table>${l.map((x, i) => `<tr class="${x.me ? 'me' : ''}${c.l < 2 && i === 2 ? ' auf' : c.l && i === 6 ? ' ab' : ''}"><td>${i + 1}.</td><td>${esc(x.n)}${x.riv ? ' <em>Rivale</em>' : ''}</td><td style="width:44px"><img src="${flag(x.na).u}" alt="${x.na}"></td><td>${x.p}</td></tr>`).join('')}</table><button class="zp" data-t="plan"><b>Plan</b> ${naechste() ? naechste()[2] : 'Alles erreicht'}</button></div>
  <p id="cN" data-r="kalender"><b>Schneebote</b> ${esc(c.news)}<br><b>${esc(c.riv.n)}</b> „${esc(sp)}“</p>
  <div id="cal" data-r="kalender">${kal.map((x, i) => `<div class="${i === c.wo ? 'on' : i < c.wo ? 'ok' : ''}${i > 5 ? ' wm' : ''}"><img src="${flag(x.na).u}" alt=""><b>${trenn(x.n)}</b>${i > 5 ? 'Doppelte Punkte' : trenn([...new Set(x.ev.map((_, j) => evOrt(x, j).n))].join(', '))}<br><span>${i < c.wo ? (c.wh[i] || 0) + ' Punkte' : i === c.wo ? 'Jetzt' : '&nbsp;'}</span></div>`).join('')}</div>
  <div class="bev kas" data-r="kalender"><p><b>${c.spon ? esc(c.spon.n) : 'Kein Sponsor'}</b> ${c.spon ? spText(c.spon) : ''}</p><p class="bu">${c.buch
    .slice(0, 4)
    .map(([x, g]) => `<span>${esc(x)} <b class="${g < 0 ? 'mi' : ''}">${g < 0 ? '−' : '+'}${T(Math.abs(g))}</b></span>`)
    .join(
      '',
    )}</p><div><span class="ruf">Bekanntheit ${Math.round(c.ruf)}${balken(c.ruf)}</span><button data-t="plan">Karriereplan</button></div></div>
  ${seiteTraining()}${seiteAusruestung()}${seitePlan()}${seiteStaerken()}${seiteNeustart()}
  <div class="bev" data-r="garderobe"><canvas id="cS" width="420" height="300"></canvas><div><h3>Garderobe</h3>${[
    ['a', 'Anzug', lo.c1],
    ['b', 'Streifen', lo.c2],
    ['h', 'Helm', lo.helm],
  ]
    .map(
      ([k, n, akt]) =>
        `<div class="fa"><span>${n}</span>${FARB.map(([f, m, z, x]) => `<button data-f="${k}" data-v="${f}" class="${f === akt ? 'on' : ''}${z && !save.frei[z] ? ' zu' : ''}" style="background:${hx(f)}" aria-label="${n} ${m}${z && !save.frei[z] ? ', gesperrt' : ''}" data-x="${x || ''}"></button>`).join('')}</div>`,
    )
    .join(
      '',
    )}<p id="cX">Gesperrte Farben verdienst du dir. Tippe sie an, um zu sehen, womit.</p><button data-c="farbe">Meine Startfarben</button></div></div>
  <div class="bev" data-r="chronik"><div class="ch"><div><h3>Chronik</h3><p class="md">${['Gold', 'Silber', 'Bronze'].map((n, i) => `<span><i style="background:${MED[i]}"></i>${c.med[i]} × ${n}</span>`).join('')}${c.tit ? `<span>${c.tit} × Weltcupsieger</span>` : ''}</p>${
    c.hist.length
      ? `<table>${c.hist
          .slice(-6)
          .reverse()
          .map(([s, li, p]) => `<tr><td>${s}.</td><td>${LIGA[li]}</td><td>Platz ${p}</td></tr>`)
          .join('')}</table>`
      : '<p>Medaillen gibt es bei der Meisterschaft am Saisonende. Hier stehen später deine Saisonen.</p>'
  }</div><div><h3>Ruhmeshalle</h3><p>Diese Karriere: <b>${ruhmPunkte(c)} Punkte</b>, ${siege()} ${siege() === 1 ? 'Sieg' : 'Siege'}, Alter ${alter()}</p>${
    (save.ruhm || []).length
      ? `<table>${save.ruhm.map((x, i) => `<tr><td>${i + 1}.</td><td>${esc(x.n)}</td><td>${x.s} ${x.s === 1 ? 'Saison' : 'Saisonen'}</td><td>${x.p} Punkte</td></tr>`).join('')}</table>`
      : '<p>Titel, Medaillen, Siege und Etappen bringen Punkte. Beendest du eine Karriere, steht sie hier.</p>'
  }<button data-c="neu">Karriere neu starten</button></div></div></div>`;
  $('cW')
    .querySelectorAll('canvas[data-i]')
    .forEach((x) => icon(x, x.dataset.i, '#fff'));
  show('car');
  $('cW').dataset.reiter = reiter;
  bildnis($('cS'), null, '#1c62b8', '#2f86dc', -1);
  bildnis($('cI'), null, '#1c62b8', '#2f86dc', -1);
  bildnis($('cR'), c.riv.n, '#a3172a', '#d8323f', 1);
}
// Bild eines Sportlers aus der Spielfigur. Gleiche Bilder werden wiederverwendet
const bildSpeicher = {};
// Rendert ein Objekt durchsichtig freigestellt auf eine Leinwand und räumt es weg
function freistellen(a, ka, w, h) {
  const z = new T.Scene(),
    li = new T.DirectionalLight(0xffffff, 3.2);
  li.position.set(-2.5, 3, 4);
  z.add(a, li, new T.AmbientLight(0xffffff, 0.45));
  R.setPixelRatio(1);
  R.setSize(w, h, false);
  const lies = (f) => {
      z.background = new T.Color(f);
      R.render(z, ka);
      const q = document.createElement('canvas');
      q.width = w;
      q.height = h;
      const g = q.getContext('2d', { willReadFrequently: true });
      g.drawImage(R.domElement, 0, 0);
      return [q, g, g.getImageData(0, 0, w, h)];
    },
    [, , hell] = lies(0xffffff),
    [q, g, b] = lies(0x000000);
  // Vor Schwarz und Weiß gerendert ergibt sich die Durchsichtigkeit
  for (let i = 0; i < b.data.length; i += 4) {
    const al = 1 - clamp((hell.data[i + 1] - b.data[i + 1]) / 255, 0, 1);
    for (let j = 0; j < 3; j++) b.data[i + j] = al > 0.02 ? Math.min(255, b.data[i + j] / al) : 0;
    b.data[i + 3] = al * 255;
  }
  g.putImageData(b, 0, 0);
  frei(a);
  size();
  return q;
}
function bildnis(c, nat, f1, f2, s) {
  if (fein > 1 && !c.dataset.fein) {
    c.width *= fein;
    c.height *= fein;
    c.dataset.fein = 1;
  }
  const k = nat || JSON.stringify(meinLook()) + save.nat;
  if (!bildSpeicher[k]) {
    const a = athlete({ skis: 0, poles: false, kopf: nat ? 'muetze' : 'helm', nat, gesicht: nat ? 1 : 0 }),
      ka = new T.PerspectiveCamera(23, c.width / c.height, 0.1, 30);
    a.to(
      pose({
        torso: 0.04,
        head: nat ? 0.04 : 0.1,
        arL: 0.25,
        arR: 0.25,
        arZ: 0.22,
        el: 0.5,
        th: 0.05,
        sh: -0.1,
        tw: 0.12 * s,
        hy: 0.22 * s,
      }),
      1,
    );
    a.rotation.y = PI + 0.42 * s;
    ka.position.set(0, 1.5, 2.9);
    ka.lookAt(-0.1 * s, 1.36, 0);
    bildSpeicher[k] = freistellen(a, ka, c.width, c.height);
  }
  const g = c.getContext('2d'),
    { width: w, height: h } = c;
  g.fillStyle = f1;
  g.fillRect(0, 0, w, h);
  g.fillStyle = f2;
  g.beginPath();
  g.moveTo(w * 0.2, h);
  g.lineTo(w * 0.62, 0);
  g.lineTo(w * 0.95, 0);
  g.lineTo(w * 0.53, h);
  g.fill();
  g.drawImage(bildSpeicher[k], 0, 0);
}
$('cW').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  audio();
  const c = car();
  const wieder = () => {
    const y = $('car').scrollTop;
    hub();
    $('car').scrollTop = y;
  };
  const neuer = betriebKlick(b);
  if (neuer != null) {
    if (neuer) wieder();
  } else if (b.dataset.t) {
    hinweis = stFrage = '';
    reiter = b.dataset.t;
    $('car').scrollTop = 0;
    hub();
  } else if (b.dataset.f) {
    if (b.classList.contains('zu')) {
      $('cX').textContent = b.dataset.x;
      tone(200, 0.15, 0.12);
      return;
    }
    (save.look ??= {})[b.dataset.f] = +b.dataset.v;
    store();
    tone(760, 0.08, 0.12, 'triangle');
    wieder();
  } else if (b.dataset.w) {
    const an = $('cQ').querySelectorAll('.on').length;
    if (b.classList.contains('on') || an < 3) b.classList.toggle('on');
    const n = 3 - $('cQ').querySelectorAll('.on').length,
      z = document.querySelector('[data-c=wm]');
    z.disabled = n > 0;
    z.textContent = n ? `Noch ${n} wählen` : 'Diese drei fahre ich';
  } else if (b.dataset.c === 'wm') {
    c.wm = [...$('cQ').querySelectorAll('.on')].map((x) => x.dataset.w);
    store();
    wieder();
  } else if (b.dataset.c === 'farbe') {
    save.look = {};
    store();
    wieder();
  } else if (b.dataset.c === 'menu') menu();
  else if (b.dataset.c === 'neu') neustartFragen(false);
  else if (b.dataset.c === 'neuJa') {
    karriereBeenden();
    reiter = 'rennen';
    hub();
    $('car').scrollTop = 0;
  } else if (b.dataset.c === 'neuNein') {
    reiter = neuAusMenu ? 'rennen' : 'plan';
    neuAusMenu ? menu() : hub();
  } else if (b.dataset.c === 'los') {
    const o = ortJetzt();
    ortSetzen(o.ev[c.ei], o.o[c.ei]);
    intro(o.ev[c.ei]);
  }
});
