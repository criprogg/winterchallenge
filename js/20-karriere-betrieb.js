/* ───────── Karriere: Athlet, Training, Ausrüstung, Team, Sponsoren, Abstimmung ───────── */
// Alles wirkt über fünf Werte in Punkten: m Gleiten, a Windschnitt, k Kraft, t Halt, n Nerven.
// gear() rechnet sie in die Faktoren gx um. Rund 12 Punkte sind das Ende der Fahnenstange
const WERT = { m: 'Gleiten', a: 'Windschnitt', k: 'Kraft', t: 'Halt', n: 'Nerven' };
// Was in welcher Disziplin zählt. Daraus entsteht die Stärke in Prozent
const ZAEHLT = {
  superg: { m: 3, a: 2, t: 3, n: 1, k: 1 },
  skicross: { m: 3, a: 2, t: 3, n: 1, k: 1 },
  bob: { k: 2, m: 3, a: 2, t: 3, n: 1 },
  rodel: { k: 1, m: 3, a: 2, t: 3, n: 1 },
  sprung: { k: 2, a: 2, m: 1, t: 2, n: 3 },
  pipe: { k: 4, n: 4 },
  curling: { t: 5, n: 2 },
};
/* ── Ausrüstung ── */
// Je Fach: Name, Disziplinen (leer: alle), Modelle [Name, ab Liga, Preis, Werte]. Das erste Modell hat jeder
const FACH = {
  ski: [
    'Rennski',
    ['superg', 'skicross'],
    [
      ['Leihski', 0, 0, {}],
      ['Firnblitz', 0, 700, { m: 2 }],
      ['Kantenfuchs', 0, 900, { t: 2.5, m: 0.5 }],
      ['Firnblitz Pro', 1, 2400, { m: 4.5, t: -0.5 }],
      ['Kantenfuchs Pro', 1, 2700, { t: 4, m: 2 }],
      ['Gipfelstürmer', 2, 6800, { m: 5.5, t: 4 }],
    ],
  ],
  sprung: [
    'Sprungski',
    ['sprung'],
    [
      ['Vereinsski', 0, 0, {}],
      ['Schwalbe', 0, 600, { a: 2 }],
      ['Ruhepol', 0, 800, { t: 2.5 }],
      ['Schwalbe Pro', 1, 2100, { a: 4.5, t: -0.5 }],
      ['Ruhepol Pro', 1, 2400, { t: 4, a: 2 }],
      ['Steinadler', 2, 5900, { a: 5.5, t: 4, m: 1 }],
    ],
  ],
  schlitten: [
    'Bob und Rodel',
    ['bob', 'rodel'],
    [
      ['Alter Verbandsschlitten', 0, 0, {}],
      ['Eispfeil', 0, 800, { m: 2 }],
      ['Spurtreu', 0, 1000, { t: 2.5, m: 0.5 }],
      ['Eispfeil Pro', 1, 2800, { m: 4.5, a: 1, t: -1 }],
      ['Spurtreu Pro', 1, 3000, { t: 4, m: 2 }],
      ['Polarexpress', 2, 7600, { m: 5.5, t: 3.5, a: 1 }],
    ],
  ],
  board: [
    'Snowboard',
    ['pipe'],
    [
      ['Leihbrett', 0, 0, {}],
      ['Federleicht', 0, 600, { k: 2 }],
      ['Katzenpfote', 0, 800, { n: 2.5 }],
      ['Federleicht Pro', 1, 2100, { k: 4.5, n: -0.5 }],
      ['Katzenpfote Pro', 1, 2400, { n: 4, k: 2 }],
      ['Himmelsleiter', 2, 5900, { k: 5, n: 4 }],
    ],
  ],
  besen: [
    'Curlingbesen',
    ['curling'],
    [
      ['Hallenbesen', 0, 0, {}],
      ['Feger', 0, 400, { t: 2 }],
      ['Millimeter', 1, 1500, { t: 4, n: 1 }],
      ['Zauberbesen', 2, 4200, { t: 6, n: 2 }],
    ],
  ],
  anzug: [
    'Rennanzug',
    [],
    [
      ['Trainingsanzug', 0, 0, {}],
      ['Windhund', 0, 700, { a: 1.5 }],
      ['Zweite Haut', 0, 900, { a: 1, k: 1 }],
      ['Windhund Pro', 1, 2300, { a: 3.5 }],
      ['Aalglatt', 1, 2900, { a: 4, n: -1 }],
      ['Nullwiderstand', 2, 6400, { a: 5, k: 1 }],
    ],
  ],
  helm: [
    'Helm und Brille',
    [],
    [
      ['Skihelm', 0, 0, {}],
      ['Klarblick', 0, 500, { n: 1.5 }],
      ['Tropfen', 0, 700, { a: 1, n: 0.5 }],
      ['Klarblick Pro', 1, 1900, { n: 3 }],
      ['Tropfen Pro', 1, 2200, { a: 2, n: 1 }],
      ['Adlerauge', 2, 5200, { n: 3.5, a: 1.5 }],
    ],
  ],
  schuh: [
    'Schuhe',
    [],
    [
      ['Alte Treter', 0, 0, {}],
      ['Kraftpaket', 0, 600, { k: 1.5 }],
      ['Feingefühl', 0, 700, { t: 1.5 }],
      ['Kraftpaket Pro', 1, 2000, { k: 3, t: 0.5 }],
      ['Feingefühl Pro', 1, 2200, { t: 3, k: 0.5 }],
      ['Meisterstück', 2, 5600, { k: 3, t: 3 }],
    ],
  ],
};
const fachVon = (k) => Object.keys(FACH).filter((f) => !FACH[f][1].length || FACH[f][1].includes(k)),
  geraetVon = (k) => Object.keys(FACH).find((f) => FACH[f][1].includes(k));
/* ── Athlet und Training ── */
const EIG = { k: 'Kraft', t: 'Technik', n: 'Nerven', a: 'Ausdauer' };
const EIGTEXT = {
  k: 'Start, Absprung, Höhe',
  t: 'Halt und ruhige Linie',
  n: 'Größere grüne Felder',
  a: 'Rennen ermüden weniger',
};
// Einheiten: g Zuwachs, f Frische
const EINHEIT = {
  kraft: { n: 'Kraftraum', e: 'k', g: 7, f: -13 },
  technik: { n: 'Techniktraining', e: 't', g: 7, f: -11 },
  mental: { n: 'Mentaltraining', e: 'n', g: 7, f: -5 },
  ausdauer: { n: 'Ausdauerlauf', e: 'a', g: 8, f: -9 },
  ruhe: { n: 'Ruhetag', f: 28 },
  termin: { n: 'Sponsorentermin', f: -4, geld: 160 },
};
/* ── Team ── */
const TEAMROLLE = {
  tr: ['Trainerin', 'Einheiten bringen mehr'],
  ph: ['Physiotherapeut', 'Mehr Erholung je Woche'],
  se: ['Servicemann', 'Weniger Verschleiß, genauere Prognose'],
  ma: ['Managerin', 'Mehr Geld vom Sponsor'],
};
const TPREIS = [400, 1100, 2600],
  TLOHN = [0, 60, 140, 280];
/* ── Sponsoren ── */
const SPNAME = ['Bergkäserei Hintertal', 'Almradio', 'Schraube und Sohn', 'Gletscherquell', 'Hüttenwirt Sepp', 'Funkwerk Nord'];
// fix je Wochenende, dazu eine Prämie: pod Podest, sieg Sieg, duell Rivale geschlagen
const SPART = [
  { a: 'sicher', fix: 420, was: 'Festes Geld, keine Bedingungen' },
  { a: 'pod', fix: 120, p: 200, was: 'je Podestplatz' },
  { a: 'sieg', fix: 0, p: 480, was: 'je Sieg' },
  { a: 'duell', fix: 150, p: 140, was: 'je Sieg über den Rivalen' },
];
const mische = (l) =>
  l
    .map((x) => [Math.random(), x])
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1]);
const sponsorAngebote = () => {
  const n = mische(SPNAME);
  return mische([0, 1, 2, 3])
    .slice(0, 3)
    .map((i, j) => ({ i, n: n[j], f: 0.9 + Math.random() * 0.25 }));
};
const spGeld = (s, x) => Math.round((SPART[s.i][x] * s.f * (car().l + 1) * (1 + 0.12 * car().team.ma)) / 10) * 10;
/* ── Stand ── */
const zahl = (x, d, lo, hi) => (typeof x === 'number' && isFinite(x) ? clamp(x, lo, hi) : d);
// Ergänzt alles, was ältere Spielstände nicht haben, und rückt Unbrauchbares gerade
function betriebAuffuellen() {
  const c = car(),
    alt = c.at ? {} : c.gear || {},
    o = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  // Bis Version 10 gab es vier Balken mit fünf Stufen: Sie werden zu Können und Ausrüstung
  if (!c.at) {
    c.at = { k: 12 + (alt.k || 0) * 15, t: 12 + (alt.t || 0) * 15, n: 12 + (alt.t || 0) * 6, a: 12 };
    c.besitz = {};
    c.an = {};
    for (const f in FACH) {
      const s = Math.min(f === 'anzug' ? alt.a || 0 : FACH[f][1].length ? alt.m || 0 : 0, FACH[f][2].length - 1);
      c.besitz[f] = s ? [0, s] : [0];
      c.an[f] = s;
    }
  }
  c.at = o(c.at);
  for (const e in EIG) c.at[e] = zahl(c.at[e], 12, 0, 100);
  c.fr = zahl(c.fr, 90, 0, 100);
  c.ein = zahl(c.ein, 3, 0, 5) | 0;
  c.erf = o(c.erf);
  for (const k of ORD) c.erf[k] = zahl(c.erf[k], 0, 0, 100);
  c.besitz = o(c.besitz);
  c.an = o(c.an);
  c.halt = o(c.halt);
  c.team = o(c.team);
  for (const f in FACH) {
    const n = FACH[f][2].length;
    c.besitz[f] = [...new Set([0, ...(Array.isArray(c.besitz[f]) ? c.besitz[f] : [])])].filter(
      (i) => i >= 0 && i < n && i % 1 === 0,
    );
    if (!c.besitz[f].includes(c.an[f])) c.an[f] = 0;
    c.halt[f] = zahl(c.halt[f], 100, 0, 100);
  }
  for (const r in TEAMROLLE) c.team[r] = zahl(c.team[r], 0, 0, 3) | 0;
  c.buch = (Array.isArray(c.buch) ? c.buch : []).filter((x) => Array.isArray(x) && typeof x[0] === 'string' && isFinite(x[1]));
  const gut = (s) => s && SPART[s.i] && s.f > 0 && s.f < 3 && SPNAME.includes(s.n);
  if (!gut(c.spon)) c.spon = null;
  if (!c.spon && !(Array.isArray(c.angebot) && c.angebot.length === 3 && c.angebot.every(gut))) c.angebot = sponsorAngebote();
  if (!['k', 'm', 'w'].includes(c.wachs)) c.wachs = 'm';
  // Aussehen der Figur: Skifarbe und Anzug
  c.gear = { m: Math.min(5, c.an.ski), a: Math.min(5, c.an.anzug) };
}
function buche(text, betrag) {
  const c = car();
  if (!betrag) return;
  c.geld += betrag;
  c.buch.unshift([text, betrag]);
  c.buch.length = Math.min(c.buch.length, 12);
}
/* ── Schnee und Wachs ── */
const WACHS = { k: ['Kalt', 'unter −8 °C'], m: ['Mittel', '−8 bis −2 °C'], w: ['Warm', 'über −2 °C'] };
const mitWachs = (k) => !['pipe', 'curling'].includes(k);
// Schneetemperatur eines Rennens. Steht für jeden Termin fest, die Prognose ist nur ungefähr
function schnee() {
  const c = car(),
    o = ortJetzt(),
    v = o.ev[c.ei] && evOrt(o, c.ei);
  if (!v) return null;
  const s = c.sai * 31 + c.wo * 7 + c.ei * 3 + c.l,
    mitte = { tag: -6, nacht: -11, grau: -4, gold: -1, abend: -7 }[v.sky] ?? -5,
    g = Math.round(mitte + (hash(s, 5) - 0.5) * 9),
    u = 3 - 0.8 * c.team.se,
    v0 = (hash(s, 9) - 0.5) * u * 1.4;
  return { g, von: Math.round(g + v0 - u), bis: Math.round(g + v0 + u), art: g < -8 ? 'k' : g <= -2 ? 'm' : 'w' };
}
const grad = (x) => (x < 0 ? '−' + -x : x);
// 0 passt, 1 oder 2 Stufen daneben
const wachsFehler = () => {
  const s = schnee();
  return s ? Math.abs('kmw'.indexOf(s.art) - 'kmw'.indexOf(car().wachs)) : 0;
};
/* ── Wirkung ── */
// Punkte je Wert für eine Disziplin
function kraefte(k, ohneWachs) {
  const c = car(),
    p = { m: 0, a: 0, k: c.at.k / 12, t: c.at.t / 12 + c.erf[k] / 25, n: c.at.n / 12 + c.erf[k] / 50 },
    // Unter 60 Frische geht es bergab
    f = c.fr >= 60 ? 1 : mix(0.5, 1, c.fr / 60);
  for (const e of ['k', 't', 'n']) p[e] *= f;
  if (c.fr < 30) p.t -= 1.5;
  for (const s of fachVon(k)) {
    const w = FACH[s][2][c.an[s]][3],
      z = 0.55 + 0.45 * (c.halt[s] / 100);
    for (const e in w) p[e] += w[e] > 0 ? w[e] * z : w[e];
  }
  if (!ohneWachs && mitWachs(k)) p.m += [1.5, -1.5, -3][wachsFehler()];
  for (const e in p) p[e] = clamp(p[e], -4, 12);
  return p;
}
const staerkeIn = (k) => {
  const p = kraefte(k, 1),
    w = ZAEHLT[k];
  let s = 0,
    g = 0;
  for (const e in w) {
    s += w[e] * Math.max(0, p[e]);
    g += w[e] * (e === 'm' || e === 'a' ? 7 : 12);
  }
  return Math.min(100, Math.round((s / g) * 100));
};
function gear() {
  const p = cr && car() && car().at && ZAEHLT[ekey] ? kraefte(ekey) : { m: 0, a: 0, k: 0, t: 0, n: 0 };
  gx.m = 1 - 0.035 * p.m;
  gx.a = 1 - 0.011 * p.a;
  gx.k = 1 + 0.008 * p.k;
  gx.t = 1 - 0.028 * p.t;
  gx.n = 1 + 0.035 * p.n;
}
/* ── Ablauf ── */
// Müdigkeit wird durch Ausdauer kleiner
const muede = (f) => (f < 0 ? f * (1 - (0.45 * car().at.a) / 100) : f);
const zuwachs = (e) => {
  const c = car(),
    u = EINHEIT[e];
  return u.g * (1 - c.at[u.e] / 115) * (1 + 0.15 * c.team.tr) * (c.fr < 35 ? 0.5 : 1);
};
let hinweis = '';
function trainiere(e) {
  const c = car(),
    u = EINHEIT[e];
  if (!u || c.ein < 1) return;
  c.ein--;
  const vorher = c.fr;
  if (u.e) {
    const z = zuwachs(e);
    c.at[u.e] = Math.min(100, c.at[u.e] + z);
    hinweis = `${EIG[u.e]} +${de(z, 1)}`;
  }
  if (u.geld) {
    const g = Math.round((u.geld * (c.l + 1) * (1 + 0.12 * c.team.ma)) / 10) * 10;
    buche('Sponsorentermin', g);
    hinweis = `+${g} Taler`;
  }
  c.fr = clamp(c.fr + muede(u.f), 0, 100);
  if (u.f > 0) hinweis = `Frische +${Math.round(c.fr - vorher)}`;
  // Übermüdet trainieren rächt sich
  if (u.e && c.fr < 25 && c.ein > 0 && Math.random() < 0.35) {
    c.ein--;
    hinweis += '. Zerrung! Eine Einheit fällt aus';
  }
  store();
}
// Streckentraining: selbst fahren. Medaillen nach Rückstand auf die Sollzeit
let trai = null;
const TRMED = [
  [0.03, 'Gold', 18],
  [0.09, 'Silber', 13],
  [0.18, 'Bronze', 9],
];
function trainingStart() {
  if (!trai || trai.los) return;
  const c = car();
  trai.los = 1;
  c.ein = Math.max(0, c.ein - 1);
  c.fr = clamp(c.fr + muede(-8), 0, 100);
  store();
}
function trainingErgebnis() {
  const c = car(),
    q = rueckstand(cur, final),
    m = TRMED.find(([g]) => q <= g),
    z = (m ? m[2] : 5) * (1 + 0.15 * c.team.tr) * (1 - c.erf[ekey] / 130);
  c.erf[ekey] = Math.min(100, c.erf[ekey] + z);
  store();
  trai = null;
  return [m ? `Training: ${m[1]}!` : 'Training beendet', `${val(cur, final)}. Erfahrung in dieser Disziplin +${de(z, 1)}.`];
}
// Nach jedem Rennen: Müdigkeit, Verschleiß, Erfahrung
function nachRennen(k) {
  const c = car(),
    s = 1 - 0.25 * c.team.se;
  c.fr = clamp(c.fr + muede(-10), 0, 100);
  c.erf[k] = Math.min(100, c.erf[k] + 3 * (1 - c.erf[k] / 130));
  for (const f of fachVon(k)) c.halt[f] = Math.max(10, c.halt[f] - (FACH[f][1].length ? 9 : 4) * s);
}
// Nach jedem Wochenende: Sponsor, Löhne, Erholung, neue Einheiten
function nachWoche() {
  const c = car(),
    lohn = Object.values(c.team).reduce((a, l) => a + TLOHN[l], 0);
  if (c.spon) buche(c.spon.n, spGeld(c.spon, 'fix'));
  if (lohn) buche('Löhne', -Math.min(lohn, c.geld));
  c.fr = clamp(c.fr + 16 + 7 * c.team.ph + c.ein * 6, 0, 100);
  c.ein = 3;
}
// Prämien des Sponsors für ein Rennen
function praemie(p, vorn) {
  const s = car().spon;
  if (!s) return 0;
  const a = SPART[s.i].a;
  return (a === 'pod' && p < 3) || (a === 'sieg' && !p) || (a === 'duell' && vorn) ? spGeld(s, 'p') : 0;
}
const wartung = () => {
  const c = car();
  let s = 0;
  for (const f in FACH) s += (100 - c.halt[f]) * (0.6 + FACH[f][2][c.an[f]][2] * 0.0022);
  return Math.round(s / 10) * 10;
};
/* ── Seiten ── */
let fach = 'ski';
const TA = (n) => n.toLocaleString('de'),
  werteText = (w) =>
    Object.keys(w)
      .map((e) => `<i class="${w[e] < 0 ? 'mi' : ''}">${WERT[e]} ${w[e] < 0 ? '−' : '+'}${de(Math.abs(w[e]), 1)}</i>`)
      .join('') || '<i>Ohne Vorteile</i>',
  balken = (v, c = '') => `<span class="bk ${c}"><i style="width:${Math.round(v)}%"></i></span>`,
  punkteReihe = (n, m) =>
    `<span class="pip">${Array.from({ length: m }, (_, i) => `<i class="${i < n ? 'f' : ''}"></i>`).join('')}</span>`;
function seiteTraining() {
  const c = car(),
    o = ortJetzt(),
    k = o.ev[c.ei],
    zu = c.ein < 1 ? 'disabled' : '';
  return `<div class="tr" data-r="training">
  <div class="bev"><h3>Athlet</h3>${Object.keys(EIG)
    .map(
      (e) => `<div class="eg"><b>${EIG[e]}</b><u>${Math.round(c.at[e])}</u>${balken(c.at[e])}<small>${EIGTEXT[e]}</small></div>`,
    )
    .join(
      '',
    )}<div class="eg"><b>Frische</b><u>${Math.round(c.fr)}</u>${balken(c.fr, c.fr < 30 ? 'rot' : c.fr < 60 ? 'gelb' : 'gruen')}<small>${c.fr < 60 ? 'Müde: Können zählt weniger' : 'Voll leistungsfähig'}</small></div></div>
  <div class="bev"><h3>${c.ein ? `Noch ${c.ein} ${c.ein > 1 ? 'Einheiten' : 'Einheit'}` : 'Woche verplant'}<em class="hi">${esc(hinweis)}</em></h3><div class="eh">${Object.keys(
    EINHEIT,
  )
    .map((e) => {
      const u = EINHEIT[e],
        f = Math.round(muede(u.f)),
        x = u.e
          ? `${EIG[u.e]} +${de(zuwachs(e), 1)}`
          : u.geld
            ? `+${TA(Math.round((u.geld * (c.l + 1) * (1 + 0.12 * c.team.ma)) / 10) * 10)} Taler`
            : '';
      return `<button data-u="${e}" ${zu}><b>${u.n}</b><small>${[x, `Frische ${f < 0 ? '−' + -f : '+' + f}`].filter(Boolean).join(', ')}</small></button>`;
    })
    .join('')}${
    k
      ? `<button class="se" data-u="strecke" ${zu}><b>Streckentraining: ${EV[k].n} ${evOrt(o, c.ei).n}</b><small>Selbst fahren. Medaillen bringen Erfahrung (jetzt ${Math.round(c.erf[k])})</small></button>`
      : ''
  }</div></div>
  <div class="bev"><h3>Team</h3>${Object.keys(TEAMROLLE)
    .map((r) => {
      const l = c.team[r],
        p = TPREIS[l];
      return `<div class="tm"><div><b>${TEAMROLLE[r][0]}</b> ${punkteReihe(l, 3)}<small>${TEAMROLLE[r][1]}${l ? `. Lohn ${TLOHN[l]}` : ''}</small></div><button data-m="${r}" ${l > 2 || p > c.geld ? 'disabled' : ''}>${l > 2 ? 'Top' : TA(p)}</button></div>`;
    })
    .join('')}</div></div>`;
}
function seiteAusruestung() {
  const c = car(),
    [n, d, l] = FACH[fach],
    w = wartung();
  return `<div class="au" data-r="ausruestung"><div class="fl">${Object.keys(FACH)
    .map(
      (f) =>
        `<button data-g="${f}" class="${f === fach ? 'on' : ''}"><b>${FACH[f][0]}</b><small>${FACH[f][2][c.an[f]][0]}</small>${balken(c.halt[f], c.halt[f] < 40 ? 'rot' : c.halt[f] < 70 ? 'gelb' : 'gruen')}</button>`,
    )
    .join(
      '',
    )}</div><div class="bev"><div class="kopf"><h3>${n}</h3><small>${d.length ? d.map((k) => EV[k].n).join(', ') : 'Alle Disziplinen'}</small><button data-c="warten" ${w < 10 || w > c.geld ? 'disabled' : ''}>${w < 10 ? 'Alles gepflegt' : `Alles warten: ${TA(w)}`}</button></div><div class="ars">${l
    .map(([m, liga, preis, werte], i) => {
      const hat = c.besitz[fach].includes(i),
        an = c.an[fach] === i;
      return `<div class="ar ${an ? 'an' : ''}"><div><b>${m}</b><span class="wt">${werteText(werte)}</span></div><button data-a="${i}" ${an || (!hat && (liga > c.l || preis > c.geld)) ? 'disabled' : ''}>${an ? 'Im Einsatz' : hat ? 'Einsetzen' : liga > c.l ? `ab ${LIGA[liga]}` : TA(preis)}</button></div>`;
    })
    .join('')}</div></div></div>`;
}
const spText = (s) => {
  const a = SPART[s.i];
  return `${a.fix ? `${TA(spGeld(s, 'fix'))} Taler je Woche` : 'Kein festes Geld'}${a.p ? `, dazu ${TA(spGeld(s, 'p'))} ${a.was}` : ''}`;
};
const seiteSponsor = () =>
  `<h3>Such dir einen Sponsor</h3><p>Der Vertrag gilt für die ganze Saison.</p><div class="spo">${car()
    .angebot.map((s, i) => `<button data-sp="${i}"><b>${s.n}</b><small>${spText(s)}</small></button>`)
    .join('')}</div>`;
// Wachs und Prognose auf der Rennseite
function seiteWachs(k) {
  const c = car(),
    s = schnee();
  if (!s) return '';
  if (!mitWachs(k)) return `<div id="cA"><span>Hier wird nicht gewachst. Stärke <b>${staerkeIn(k)} %</b></span></div>`;
  return `<div id="cA"><span>Schnee <b>${grad(s.von)} bis ${grad(s.bis)} °C</b></span>${Object.keys(WACHS)
    .map(
      (w) =>
        `<button data-wx="${w}" class="${w === c.wachs ? 'on' : ''}" title="${WACHS[w][1]}">${WACHS[w][0]}<small>${WACHS[w][1]}</small></button>`,
    )
    .join('')}</div>`;
}
// Klicks der neuen Seiten. Liefert true, wenn die Seite neu gezeichnet werden soll
function betriebKlick(b) {
  const c = car(),
    d = b.dataset;
  if (d.u === 'strecke') {
    const o = ortJetzt();
    trai = { k: o.ev[c.ei] };
    ortSetzen(trai.k, o.o[c.ei]);
    intro(trai.k);
    return false;
  }
  if (d.u) {
    trainiere(d.u);
    tone(760, 0.1, 0.13, 'triangle');
    return true;
  }
  if (d.g) {
    fach = d.g;
    return true;
  }
  if (d.wx) {
    c.wachs = d.wx;
    store();
    tone(620, 0.06, 0.1, 'triangle');
    return true;
  }
  if (d.sp) {
    c.spon = c.angebot[+d.sp];
    c.angebot = null;
    c.news = `${c.spon.n} steigt als Sponsor ein.`;
    store();
    tone(880, 0.12, 0.15, 'triangle');
    return true;
  }
  if (d.m) {
    const l = c.team[d.m];
    if (l < 3 && c.geld >= TPREIS[l]) {
      buche(TEAMROLLE[d.m][0], -TPREIS[l]);
      c.team[d.m]++;
      store();
      tone(880, 0.12, 0.15, 'triangle');
    }
    return true;
  }
  if (d.a) {
    const i = +d.a,
      [m, liga, preis] = FACH[fach][2][i];
    if (!c.besitz[fach].includes(i)) {
      if (liga > c.l || preis > c.geld) return true;
      buche(m, -preis);
      c.besitz[fach].push(i);
      c.halt[fach] = 100;
    }
    c.an[fach] = i;
    store();
    tone(880, 0.12, 0.15, 'triangle');
    return true;
  }
  if (d.c === 'warten') {
    const w = wartung();
    if (w <= c.geld) {
      buche('Wartung', -w);
      for (const f in FACH) c.halt[f] = 100;
      store();
      tone(700, 0.12, 0.15, 'triangle');
    }
    return true;
  }
  return null;
}
