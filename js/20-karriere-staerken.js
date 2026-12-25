/* ───────── Karriere: persönliche Stärken, Marken, Feinschliff, Rat der Trainerin, Ereignisse ───────── */
/* ── Stärken: bei 30 und 60 Punkten eines Wertes wählt man eine von zweien, für die ganze Karriere ── */
// Schlüssel: Wert und Schwelle. Je Wahl: Name, Text, Punkte, Disziplinen (leer: alle)
const STAERKEN = {
  k30: [
    ['Explosiv', 'Bob, Springen: Kraft +2,5', { k: 2.5 }, ['bob', 'sprung']],
    ['Standfest', 'Super-G, Skicross: Halt +1', { t: 1 }, ['superg', 'skicross']],
  ],
  k60: [
    ['Kraftpaket', 'Überall Kraft +2', { k: 2 }],
    ['Unverwüstlich', 'Rennen ermüden halb so stark'],
  ],
  t30: [
    ['Kantengefühl', 'Super-G, Skicross: Halt +1,5', { t: 1.5 }, ['superg', 'skicross']],
    ['Eisgefühl', 'Eiskanal, Curling: Halt +1,5', { t: 1.5 }, ['bob', 'rodel', 'curling']],
  ],
  t60: [
    ['Gleiter', 'Überall Gleiten +1', { m: 1 }],
    ['Tüftler', 'Weniger Verschleiß, Schliff billiger'],
  ],
  n30: [
    ['Kühler Kopf', 'Überall Nerven +2', { n: 2 }],
    ['Publikumsliebling', 'Wird schneller bekannt'],
  ],
  n60: [
    ['Große Bühne', 'Meisterschaft: alles +1'],
    ['Verhandler', 'Sponsor zahlt 25 % mehr'],
  ],
  a30: [
    ['Stehaufmännchen', 'Frische +8 je Woche'],
    ['Streckenkenner', 'Streckentraining bringt 50 % mehr'],
  ],
  a60: [
    ['Dauerbrenner', 'Vier Einheiten je Woche'],
    ['Endspurt', 'Letztes Rennen der Woche: alles +1'],
  ],
};
const hatSt = (s, i) => car().sk[s] === i,
  stFrei = (s) => car().sk[s] == null && car().at[s[0]] >= +s.slice(1),
  stOffen = () => Object.keys(STAERKEN).filter(stFrei).length;
let stFrage = '';
function seiteStaerken() {
  const c = car();
  return `<div class="bev" data-r="staerken"><div class="kopf"><h3>Stärken</h3><small>Bei 30 und 60 wählst du eine für die ganze Karriere. Unten: deine Erfahrung</small><button data-t="training">Training</button></div><div class="pl st">${Object.keys(
    EIG,
  )
    .map(
      (e) =>
        `<div><h4>${EIG[e]} <u>${Math.round(c.at[e])}</u></h4>${[30, 60]
          .map((ab) => {
            const s = e + ab,
              w = c.sk[s];
            if (w != null) return `<p class="ok">${STAERKEN[s][w][0]}<small>${STAERKEN[s][w][1]}</small></p>`;
            return STAERKEN[s]
              .map(
                ([n, t], i) =>
                  `<button data-sk="${s}.${i}" ${stFrei(s) ? '' : 'disabled'} class="${stFrei(s) ? 'on' : ''}"><b>${n}${stFrei(s) ? '' : `<i>ab ${ab}</i>`}</b><small>${stFrage === `${s}.${i}` ? 'Sicher? Nochmal tippen' : t}</small></button>`,
              )
              .join('');
          })
          .join('')}</div>`,
    )
    .join(
      '',
    )}</div><div class="erf">${ORD.map((k) => `<span>${EV[k].n} <u>${Math.round(c.erf[k])}</u>${balken(c.erf[k])}</span>`).join('')}</div></div>`;
}
/* ── Marken: wer mehrere Teile einer Marke trägt, bekommt einen Bonus ── */
const MARKE = {
    f: ['Firnwerk', 'Tempo', { m: 0.6, a: 0.6 }],
    k: ['Kantenhof', 'Halt', { t: 0.6, n: 0.8 }],
    g: ['Gipfelstahl', 'Weltcup-Material', { m: 0.4, a: 0.4, t: 0.4, k: 0.6 }],
  },
  // Marke je Modell, in der Reihenfolge der Modelle eines Fachs
  MARKEN = {
    ski: '-fkfkg',
    sprung: '-fkfkg',
    schlitten: '-fkfkg',
    besen: '-kkg',
    anzug: '-fkfkg',
    helm: '-kfkfg',
    schuh: '-fkfkg',
  };
const markeZahl = (m) => Object.keys(FACH).filter((f) => MARKEN[f][car().an[f]] === m).length,
  markeStufe = (m) => (markeZahl(m) > 4 ? 2 : markeZahl(m) > 2 ? 1 : 0),
  punkt = (m) => (MARKE[m] ? `<em class="ma ${m}" title="${MARKE[m][0]}"></em>` : '');
const seiteMarken = () =>
  `<div class="kopf"><h3>Marken</h3><small>Drei Teile einer Marke geben einen Bonus, fünf den doppelten</small></div><div class="ars eins">${Object.keys(
    MARKE,
  )
    .map((m) => {
      const [n, t, w] = MARKE[m],
        s = markeStufe(m);
      return `<div class="ar ${s ? 'an' : ''}"><div><b>${punkt(m)}${n} <small>${t}</small></b><span class="wt">${werteText(Object.fromEntries(Object.entries(w).map(([e, v]) => [e, v * (s || 1)])))}</span></div><b>${markeZahl(m)} ${markeZahl(m) === 1 ? 'Teil' : 'Teile'}${s ? ', aktiv' : ''}</b></div>`;
    })
    .join('')}</div>`;
/* ── Feinschliff: drei Stufen je Modell ── */
const SCHLIFF = [0.2, 0.3, 0.45],
  schliff = (f) => car().fs[f][car().an[f]] || 0,
  schliffPreis = (f) => {
    const n = schliff(f);
    return car().an[f] && n < 3 ? rund(FACH[f][2][car().an[f]][2] * SCHLIFF[n] * (hatSt('t60', 1) ? 0.67 : 1)) : 0;
  };
// Stärke in Prozent, wenn in Fach f das Modell i im Einsatz wäre, gemittelt über die Disziplinen des Fachs
function staerkeMit(f, i) {
  const c = car(),
    alt = c.an[f],
    h = c.halt[f],
    k = FACH[f][1].length ? FACH[f][1] : ORD;
  c.an[f] = i;
  if (!c.besitz[f].includes(i)) c.halt[f] = 100;
  const s = k.reduce((a, x) => a + staerkeIn(x, 1), 0) / k.length;
  c.an[f] = alt;
  c.halt[f] = h;
  return s;
}
/* ── Zusätzliche Punkte aus Stärken und Marken ── */
function zusatz(k, p) {
  const c = car(),
    plus = (w, g = 1) => {
      for (const e in w) p[e] += w[e] * g;
    };
  for (const s in STAERKEN) {
    const w = STAERKEN[s][c.sk[s]];
    if (w && w[2] && (!w[3] || w[3].includes(k))) plus(w[2]);
  }
  for (const m in MARKE) plus(MARKE[m][2], markeStufe(m));
  const alle = { m: 1, a: 1, k: 1, t: 1, n: 1 };
  if (hatSt('n60', 0) && c.wo > 5) plus(alle);
  if (hatSt('a60', 1) && c.ei === 2) plus(alle);
}
/* ── Rat der Trainerin ── */
function rat() {
  const c = car(),
    k = ortJetzt().ev[c.ei];
  if (!c.team.tr || c.ein < 1) return '';
  if (c.fr < 50) return 'ruhe';
  if (k && c.erf[k] < 25 && c.ei === 0) return 'strecke';
  const w = k ? ZAEHLT[k] : { k: 1, t: 1, n: 1 },
    nutzen = (e) =>
      zuwachs(e) * { kraft: 0.5 + (w.k || 0) / 3, technik: 0.5 + (w.t || 0) / 3, mental: 0.5 + (w.n || 0) / 3, ausdauer: 0.8 }[e];
  return ['kraft', 'technik', 'mental', 'ausdauer'].sort((a, b) => nutzen(b) - nutzen(a))[0];
}
/* ── Ereignisse unter der Woche ── */
// Text ({N} ein Kollege, {R} der Rivale), zwei Möglichkeiten: Name und Wirkung.
// geld wächst mit der Liga, fr Frische, ein Einheiten, halt volle Pflege, schliff eine Stufe, erf nächste Disziplin, wette gegen den Rivalen
const EREIGNIS = [
  [
    'Das Almradio lädt zum Frühstücksinterview, Sendebeginn fünf Uhr früh.',
    ['Hingehen', { ruf: 3, fr: -8 }],
    ['Ausschlafen', { fr: 6 }],
  ],
  [
    '{R} schlägt eine Wette vor: Wer diese Woche mehr Punkte holt, kassiert.',
    ['Einschlagen', { wette: 200 }],
    ['Nur lächeln', { at: { n: 1 } }],
  ],
  [
    '{N} lädt zum Hüttenabend. Es gibt Käsefondue und eine Ziehharmonika.',
    ['Mitfeiern', { at: { n: 2 }, fr: -14 }],
    ['Früh ins Bett', { fr: 6 }],
  ],
  [
    'Ein Servicelaster steht vor dem Hotel und bringt alles auf Hochglanz.',
    ['Machen lassen', { geld: -120, halt: 1 }],
    ['Selber wachsen', { at: { t: 0.8 } }],
  ],
  [
    'Der Skiclub bittet um eine Autogrammstunde für die Kleinen.',
    ['Zusagen', { ruf: 2.5, fr: -5 }],
    ['Lieber trainieren', { at: { t: 1 }, fr: -4 }],
  ],
  ['Schneesturm! Die Piste bleibt zu.', ['Videos studieren', { erf: 5 }], ['In die Kraftkammer', { at: { k: 1.5 }, fr: -6 }]],
  [
    'Oma schickt ein Paket Kaiserschmarrn, noch warm.',
    ['Alles aufessen', { fr: 14 }],
    ['Mit dem Team teilen', { fr: 7, ruf: 1.5 }],
  ],
  ['Im Teamhotel geht die Grippe um.', ['Einen Tag aussetzen', { ein: -1, fr: 8 }], ['Durchziehen', { fr: -16 }]],
  [
    'Ein Filmteam will dich einen Tag lang begleiten.',
    ['Kamera läuft', { geld: 220, ruf: 1, ein: -1 }],
    ['Nein danke', { at: { n: 1 } }],
  ],
  [
    '{N} fragt, ob ihr zusammen trainiert.',
    ['Gemeinsam schwitzen', { at: { t: 1.5, a: 1 }, fr: -9 }],
    ['Lieber allein', { at: { n: 1 } }],
  ],
  [
    'Die Werkstatt hätte Zeit für dich oder für einen zahlenden Kunden.',
    ['Material verfeinern', { schliff: 1 }],
    ['Platz verkaufen', { geld: 160 }],
  ],
  [
    'Stau vor dem Tunnel. Das nächste Rennen ist weit weg.',
    ['Nachts durchfahren', { fr: -11 }],
    ['Hotel nehmen', { geld: -90, fr: 3 }],
  ],
];
const evGeld = (g) => rund(g * LGELD[car().l]);
// Fach mit dem teuersten Modell, das noch Feinschliff verträgt
const schliffFach = () =>
  Object.keys(FACH)
    .filter((f) => car().an[f] && schliff(f) < 3)
    .sort((a, b) => FACH[b][2][car().an[b]][2] - FACH[a][2][car().an[a]][2])[0];
function neuesEreignis() {
  const c = car();
  c.er = null;
  if (c.wo < 1 || c.wo > 5 || Math.random() > 0.7) return;
  const l = EREIGNIS.map((_, i) => i).filter((i) => !c.erl.includes(i) && !(EREIGNIS[i][1][1].schliff && !schliffFach()));
  const i = l[(Math.random() * l.length) | 0];
  c.er = { i, n: RIV.filter(([n]) => n !== c.riv.n)[(Math.random() * (RIV.length - 1)) | 0][0] };
  c.erl.push(i);
  if (c.erl.length > 7) c.erl.shift();
}
function wirkText(w) {
  const v = (x, n = 0) => (x < 0 ? '−' : '+') + (n ? de(Math.abs(x), 1) : TA(Math.abs(x))),
    t = [];
  if (w.geld) t.push(`${v(evGeld(w.geld))} Taler`);
  if (w.wette) t.push(`Einsatz ${TA(evGeld(w.wette))} Taler`);
  for (const e in w.at || {}) t.push(`${EIG[e]} ${v(w.at[e], 1)}`);
  if (w.ruf) t.push(`Bekanntheit ${v(w.ruf, 1)}`);
  if (w.erf) t.push(`Erfahrung ${v(w.erf)}`);
  if (w.halt) t.push('Material wie neu');
  if (w.schliff) t.push(`Feinschliff: ${FACH[schliffFach()]?.[0] ?? '–'}`);
  if (w.ein) t.push('eine Einheit weniger');
  if (w.fr) t.push(`Frische ${v(w.fr)}`);
  return t.join(', ');
}
function seiteEreignis() {
  const c = car(),
    [t, ...w] = EREIGNIS[c.er.i];
  return `<h3>Unter der Woche</h3><p>${esc(t.replace('{N}', c.er.n).replace('{R}', c.riv.n))}</p><div class="spo">${w
    .map(
      ([n, x], i) =>
        `<button data-er="${i}" ${x.geld < 0 && -evGeld(x.geld) > c.geld ? 'disabled' : ''}><b>${n}</b><small>${wirkText(x)}</small></button>`,
    )
    .join('')}</div>`;
}
function ereignisWahl(i) {
  const c = car(),
    x = c.er && EREIGNIS[c.er.i][i + 1];
  if (!x) return;
  const w = x[1],
    k = ortJetzt().ev[c.ei],
    f = schliffFach();
  if (w.geld < 0 && -evGeld(w.geld) > c.geld) return;
  if (w.geld) buche('Unter der Woche', evGeld(w.geld));
  if (w.wette) c.wette = Math.min(evGeld(w.wette), c.geld);
  for (const e in w.at || {}) c.at[e] = Math.min(100, c.at[e] + w.at[e]);
  c.ruf = Math.min(100, c.ruf + (w.ruf || 0));
  if (w.erf && k) c.erf[k] = Math.min(100, c.erf[k] + w.erf);
  if (w.halt) for (const g in FACH) c.halt[g] = 100;
  if (w.schliff && f) c.fs[f][c.an[f]]++;
  c.ein = Math.max(0, c.ein + (w.ein || 0));
  c.fr = clamp(c.fr + (w.fr || 0), 0, 100);
  c.er = null;
  store();
}
// Am Ende der Woche: Wette gegen den Rivalen
function wetteEinloesen() {
  const c = car(),
    w = c.wette;
  c.wette = 0;
  if (!w) return '';
  const vorn = (c.wp['*'] || 0) > (c.wp[c.riv.n] || 0);
  buche(`Wette gegen ${c.riv.n}`, vorn ? w : -Math.min(w, c.geld));
  return vorn ? ` Wette gewonnen: +${TA(w)}!` : ` Wette verloren: −${TA(w)}.`;
}
