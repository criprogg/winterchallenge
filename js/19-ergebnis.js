/* ───────── Gegner und Ergebnis ───────── */
let rivals = [{ v: 60 }],
  cup = null,
  ekey;
// Gegner im direkten Duell: in der Karriere der Rivale, sonst der j-te der Startliste
const duell = (j) => rivals.find((r) => r.riv) || rivals[j];
// Ergebnis eines Gegners mit Rückstand q auf die Sollzeit. streu: Disziplinen, in denen alle weiter auseinanderliegen
const gegnerWert = (e, q) =>
    e.unit === 't' ? e.par * (1 + q * (e.streu ?? 1)) : Math.round(e.par * (1 - q * (e.streu ?? 1.35)) * 10) / 10,
  // Umkehrung: Rückstand, der zu einem Ergebnis gehört
  rueckstand = (e, v) => (e.unit === 't' ? (v / e.par - 1) / (e.streu ?? 1) : (1 - v / e.par) / (e.streu ?? 1.35));
// Paradedisziplin und Schwäche: rückt den Rückstand q an das gute oder schlechte Ende der Spanne
function staerke(n, k, q, lo, hi) {
  const t = TEAM.find((x) => x.n === n);
  return t && t.st === k ? mix(lo, q, 0.4) : t && t.sw === k ? mix(hi, q, 0.4) : q;
}
// Spruch eines Gegners: Er liegt vor dir, hinter dir oder gleichauf
function spruch(n, art, i) {
  const l = (TEAM.find((x) => x.n === n) || TEAM[0])[art];
  return l[(i ?? (Math.random() * l.length) | 0) % l.length];
}
function mkRivals(k) {
  if (cr) {
    carRivals(EV[k]);
    return;
  }
  const e = EV[k],
    f = [
      [0.085, 0.24],
      [0.022, 0.13],
      [-0.004, 0.075],
    ][save.dif].map((x) => x - (e.vor ? e.vor[save.dif] : 0));
  rivals = RIV.map(([n, na]) => {
    const q = staerke(n, k, f[0] + (f[1] - f[0]) * Math.pow(Math.random(), 1.1), f[0], f[1]);
    return { n, na, v: gegnerWert(e, q) };
  }).sort((a, b) => (e.unit === 't' ? a.v - b.v : b.v - a.v));
}
const val = (e, v) => (e.unit === 't' ? fmt(v) : de(v, 1) + ' P'),
  PTS = [25, 18, 15, 12, 10, 8, 6, 4],
  MED = ['#e9b91f', '#aab4c8', '#b9713a'];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
  myName = () => save.name || 'Du';
let aufgabe = 0,
  final = 0,
  endT = 0;
// Trägt ein Ergebnis in die ewige Bestenliste ein und liefert den Rang (1 bis 10) oder 0
function eintragen(k, v) {
  const d = new Date(),
    x = {
      v,
      d: `${d.getDate()}.${d.getMonth() + 1}.${String(d.getFullYear()).slice(2)}`,
      w: cr ? 'Karriere' : cup ? 'Turnier' : 'Training',
    },
    l = (save.liste[k] ??= []);
  l.push(x);
  l.sort((a, b) => (EV[k.split('.')[0]].unit === 't' ? a.v - b.v : b.v - a.v));
  save.liste[k] = l.slice(0, 10);
  store();
  return save.liste[k].indexOf(x) + 1;
}
let liVon = 'menu';
// Karriererennen aufgeben: letzter Platz, sonst ließe sich ein schlechter Lauf beliebig oft wiederholen
function aufgeben() {
  const v = rivals.map((r) => r.v);
  final = cur.unit === 't' ? Math.max(...v) + 1 : Math.min(...v) - 1;
  werte = null;
  cur.rang = 0;
  cur.nb = false;
  aufgabe = 1;
  setWind(0);
  results();
  mode = 'res';
  aufgabe = 0;
}
// k Disziplin, neu hervorgehobener Rang, id Ort. 'frueher' zeigt Ergebnisse aus der Zeit vor den Weltcup-Orten
function listeZeigen(k, neu = 0, id = null) {
  if (!$('liste').classList.contains('on')) liVon = document.querySelector('.scr.on')?.id || 'menu';
  const hat = (o) => (save.liste[k + '.' + o.id] || []).length,
    orte = ORTE[k].map((o) => ({ id: o.id, n: o.n }));
  if ((save.liste[k] || []).length) orte.push({ id: 'frueher', n: 'Früher' });
  id ??= (orte.find(hat) || orte.find((o) => o.id === 'frueher') || orte[0]).id;
  const taste = (n, an, f) => {
    const b = document.createElement('button');
    b.textContent = n;
    b.className = an ? 'an' : '';
    b.onclick = f;
    return b;
  };
  $('lK').replaceChildren(...ORD.map((q) => taste(EV[q].n, q === k, () => listeZeigen(q))));
  $('lO').replaceChildren(...orte.map((o) => taste(o.n, o.id === id, () => listeZeigen(k, 0, o.id))));
  const l = save.liste[id === 'frueher' ? k : k + '.' + id] || [];
  $('lP').textContent = l.length ? '' : 'Hier hast du noch kein Ergebnis. Auf an den Start!';
  $('lTab').innerHTML = l
    .map(
      (x, i) =>
        `<tr class="${i + 1 === neu ? 'me' : ''}"><td>${i + 1}.</td><td>${val(EV[k], x.v)}</td><td>${esc(x.w || 'früher')}</td><td>${esc(x.d)}</td></tr>`,
    )
    .join('');
  show('liste');
  $('liste').scrollTop = 0;
}
$('lZ').onclick = () => show(liVon);
$('lisB').onclick = () => {
  audio();
  listeZeigen(ORD.find((k) => Object.keys(save.liste).some((x) => x.split('.')[0] === k)) || ORD[0]);
};
$('iLi').onclick = () => listeZeigen(ekey, 0, ven && ven.id);
// Zwischenstand nach dem ersten von zwei Durchgängen. anteil: welcher Teil des Endergebnisses schon feststeht
function zwischenstand(ich, anteil) {
  if (ueb || window.__bot || mode !== 'run') return;
  for (const r of rivals) r.v1 ??= Math.round(r.v * anteil() * 10) / 10;
  const l = [...rivals.map((r) => ({ ...r, v: r.v1 })), { n: myName(), na: save.nat, v: ich, me: 1 }].sort((a, b) => b.v - a.v),
    p = l.findIndex((x) => x.me);
  $('zH').textContent = 'Zwischenstand';
  const ab = Math.abs(p ? l[0].v - ich : ich - l[1].v),
    wer2 = p ? l[0].n : l[1].n;
  $('zP').textContent =
    `Nach dem 1. Durchgang: Platz ${p + 1}, ` +
    (ab < 0.05 ? `punktgleich mit ${wer2}.` : `${de(ab, 1)} Punkte ${p ? 'hinter' : 'vor'} ${wer2}.`);
  table(
    l.map((x) => [x, val(cur, x.v)]),
    'zTab',
  );
  was = 'run';
  mode = 'pause';
  setWind(0);
  show('zw');
}
$('zGo').onclick = () => togglePause();
function finish(v) {
  if (mode === 'menu') {
    endT = 2;
    return;
  }
  if (ueb) {
    // Übung war vor dem letzten Schritt zu Ende
    if (!uFertig) uNeu = true;
    return;
  }
  final = v;
  werteMerken(v);
  geistSichern(v);
  mode = 'end';
  endT = 3.4;
  W.excite = 1;
  cheer();
  const e = cur,
    b = cr ? 0 : save.best[schl()],
    nb = !cr && (b == null || (e.unit === 't' ? v < b : v > b));
  cur.nb = nb;
  cur.rang = eintragen(schl(), v);
  if (nb) {
    save.best[schl()] = v;
    store();
  }
  say(val(e, v), 3);
  $('msg').style.color = '';
}
function results() {
  if (trai) {
    // Streckentraining der Karriere: Medaillenzeiten statt Gegner
    const ziele = TRMED.map(([g, n]) => [n, val(cur, gegnerWert(cur, g + zuschlag(ekey)))]);
    [$('rT').textContent, $('rP').textContent] = trainingErgebnis();
    $('rTab').innerHTML =
      ziele.map(([n, v]) => `<tr><td></td><td>${n}</td><td></td><td>${v}</td></tr>`).join('') +
      `<tr class="me"><td></td><td>${esc(myName())}</td><td></td><td>${val(cur, final)}</td></tr>`;
    btns([['Weiter', hub, 1], ...(werte ? [['Fahrwerte', fahrwerte]] : [])]);
    podium = null;
    music(true, 64);
    show('res');
    return;
  }
  const S3 = () => stage(all.slice(0, 3));
  const e = cur,
    all = [...rivals, { n: myName(), na: save.nat, v: final, me: 1 }].sort((a, b) => (e.unit === 't' ? a.v - b.v : b.v - a.v)),
    p = all.findIndex((x) => x.me);
  $('rT').textContent = ['Gold!', 'Silber!', 'Bronze!'][p] || `Platz ${p + 1}`;
  $('rP').textContent =
    `${e.n}: ${aufgabe ? 'aufgegeben' : val(e, final)}${cur.nb ? ', neue persönliche Bestleistung.' : cr ? `. ${carScore(all, p)}` : `. Deine Bestleistung: ${val(e, save.best[schl()])}.`}`;
  if (!cr) {
    // Der Nachbar in der Wertung hat etwas dazu zu sagen
    const x = all[p ? p - 1 : 1],
      s = document.createElement('q');
    s.innerHTML = `<b>${esc(x.n)}:</b> ${esc(spruch(x.n, p ? 'vor' : 'hinten'))}`;
    $('rP').append(s);
  }
  if (e.rang) $('rP').append(` ${e.rang === 1 ? 'Neuer Spitzenplatz' : `Rang ${e.rang}`} in deiner ewigen Bestenliste.`);
  if (cup && !cup.done[ekey]) {
    cup.done[ekey] = 1;
    all.forEach((x, i) => {
      const n = x.me ? '*' : x.n;
      cup.pts[n] = (cup.pts[n] || 0) + PTS[i];
    });
  }
  table(all.map((x) => [x, x.me && aufgabe ? 'aufgegeben' : val(e, x.v)]));
  const last = cup && cup.i === cup.l.length - 1;
  btns(
    cr
      ? [
          [
            'Weiter',
            () => {
              podium = null;
              hub();
            },
            1,
          ],
          ...(werte ? [['Fahrwerte', fahrwerte]] : []),
          ['Bestenliste', () => listeZeigen(ekey, e.rang, ven && ven.id)],
          ...(e.ohneRep || aufgabe ? [] : [['Wiederholung', replay]]),
        ]
      : cup
        ? [
            [last ? 'Gesamtwertung' : 'Nächste Disziplin', () => (last ? cupEnd() : (cup.i++, intro(cup.l[cup.i]))), 1],
            ...(werte ? [['Fahrwerte', fahrwerte]] : []),
            ['Bestenliste', () => listeZeigen(ekey, e.rang, ven && ven.id)],
            ...(e.ohneRep ? [] : [['Wiederholung', replay]]),
            ['Zum Menü', menu],
          ]
        : [
            ['Nochmal', () => begin(), 1],
            ...(werte ? [['Fahrwerte', fahrwerte]] : []),
            ['Bestenliste', () => listeZeigen(ekey, e.rang, ven && ven.id)],
            ...(e.ohneRep ? [] : [['Wiederholung', replay]]),
            ['Zum Menü', menu],
          ],
  );
  podium = S3;
  S3();
  music(true, 64);
  show('res');
}
let podium = null;
function table(r, ziel = 'rTab') {
  $(ziel).innerHTML = r
    .map(
      ([x, v], i) =>
        `<tr class="${x.me ? 'me' : ''}"><td>${i + 1}.</td><td>${esc(x.n)}${x.riv ? ' <em>Rivale</em>' : ''}</td><td style="width:44px"><img src="${flag(x.na).u}" width="36" height="24" alt="${x.na}"></td><td>${v}</td></tr>`,
    )
    .join('');
}
function btns(l) {
  $('rB').replaceChildren(
    ...l.map(([t, f, g]) => {
      const b = document.createElement('button');
      b.textContent = t;
      if (g) b.className = 'go';
      b.onclick = f;
      return b;
    }),
  );
}
function cupEnd() {
  const l = [...RIV.map(([n, na]) => ({ n, na, p: cup.pts[n] })), { n: myName(), na: save.nat, p: cup.pts['*'], me: 1 }].sort(
      (a, b) => b.p - a.p,
    ),
    p = l.findIndex((x) => x.me);
  $('rT').textContent = p ? `Gesamtplatz ${p + 1}` : 'Gesamtsieg!';
  $('rP').textContent = `Endstand im ${cup.kurz ? 'Kurzturnier' : 'Turnier'} nach Punkten.`;
  table(l.map((x) => [x, x.p + ' Punkte']));
  if (p < 3) cheer();
  const k = cup.kurz ? 'cup5' : 'cupAlle';
  if (save.best[k] == null || cup.pts['*'] > save.best[k]) {
    save.best[k] = cup.pts['*'];
    store();
  }
  podium = () => stage(l.slice(0, 3));
  podium();
  music(true);
  btns([
    ['Neues Turnier', () => startCup(cup.kurz), 1],
    ['Zum Menü', menu],
  ]);
}
