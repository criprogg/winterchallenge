/* ───────── Ablauf ───────── */
const playing = () => mode === 'count' || mode === 'run' || mode === 'end';
function show(id) {
  size();
  for (const s of document.querySelectorAll('.scr')) s.classList.toggle('on', s.id === id);
  const g = !id;
  $('hud').classList.toggle('on', g || id === 'pause');
  $('pz').style.display = g && mode !== 'replay' ? 'block' : 'none';
  $('pad').style.display = g && isTouch && mode !== 'replay' ? 'flex' : 'none';
  $('rep').style.display = mode === 'replay' ? 'flex' : 'none';
  if (id) $('ub').hidden = true;
  else if (ueb) uebZeig();
  if (id && id !== 'pause' && window.Handy) Handy.sperre(false);
  if (id) {
    const b = document.querySelector(`#${id} button.go`);
    if (b) b.focus({ preventScroll: true });
  }
}
let builtKey = '',
  neuGebaut = false;
function panel() {
  icon($('ico'), ekey);
  face($('face'));
  $('dT').textContent = ven ? `${cur.n} ${ven.n}` : cur.n;
  $('dF').src = flag(save.nat).u;
  $('dP').textContent = myName();
  $('l1').textContent = cur.lb[0] + ':';
  $('l3').textContent = cur.lb[1] + ':';
}
function load(k) {
  stg = null;
  ekey = k;
  cur = EV[k];
  const bk = k + (ven ? '@' + ven.id : '');
  if (builtKey !== bk) {
    cur.build();
    builtKey = bk;
    neuGebaut = true;
  }
  flakes.visible = !!(ven && ven.snow);
  W.excite = 0.3;
  cur.reset();
  camSnap = true;
  drawMap();
  panel();
  meter();
  // Alle Materialien schon jetzt übersetzen, sonst ruckelt das erste Bild des Rennens
  if (neuGebaut) {
    neuGebaut = false;
    R.compile(S, C);
  }
}
function menu() {
  ueb = 0;
  $('ub').hidden = true;
  cr = false;
  ven = null;
  gear();
  cup = null;
  stg = null;
  mode = 'menu';
  music(true);
  list();
  show('menu');
  setWind(0);
}
$('cupB').onclick = () => {
  audio();
  startCup();
};
$('cupK').onclick = () => {
  audio();
  startCup(1);
};
$('setB').onclick = () => {
  $('neB').hidden = !save.car;
  $('set').hidden = false;
};
$('neB').onclick = () => {
  $('set').hidden = true;
  neustartFragen(true);
};
$('setZ').onclick = () => ($('set').hidden = true);
$('carB').onclick = () => {
  audio();
  reiter = 'rennen';
  hub();
};
$('ev').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  audio();
  cup = null;
  const zufall = b.dataset.e === 'zufall',
    k = zufall ? ORD[(Math.random() * ORD.length) | 0] : b.dataset.e;
  if (zufall) (save.ortw ??= {})[k] = (Math.random() * ORTE[k].length) | 0;
  intro(k);
});
// Kurzturnier: aus jeder Gruppe mindestens eine Disziplin, zusammen fünf, in zufälliger Folge
function auslosen() {
  const misch = (l) =>
      l
        .map((x) => [Math.random(), x])
        .sort((a, b) => a[0] - b[0])
        .map((x) => x[1]),
    g = GRUPPE.map(([, l]) => misch(l.filter((k) => EV[k]))),
    e = g.map((l) => l[0]);
  return misch([...e, ...misch(g.flatMap((l) => l.slice(1))).slice(0, 5 - e.length)]);
}
function startCup(kurz = 0) {
  const l = kurz ? auslosen() : ORD;
  // Austragungsorte werden ausgelost
  cup = { i: 0, pts: {}, done: {}, kurz, l, o: l.map((k) => (Math.random() * ORTE[k].length) | 0) };
  opening();
}
function intro(k) {
  stg = null;
  mode = 'intro';
  if (!cr) ortSetzen(k, cup ? cup.o[cup.i] : ortWahl(k));
  load(k);
  cur.cam(0);
  const e = cur;
  $('iT').textContent = e.n;
  $('iUe').textContent = save.geu && save.geu[k] ? 'Üben' : 'Üben (20 s)';
  $('iP').textContent =
    (cup ? `Disziplin ${cup.i + 1} von ${cup.l.length}. ` : '') +
    (trai ? 'Streckentraining: Du fährst allein gegen die Uhr. ' : cr && car().wo > 5 ? `${MEIST[car().l]}. ` : '') +
    e.desc;
  $('iK').innerHTML = e.keys.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
  // Austragungsort: im Training wählbar, sonst vorgegeben
  $('iO').replaceChildren(
    ...ORTE[k]
      .filter((o) => o === ven || (!cr && !cup))
      .map((o) => {
        const b = document.createElement('button'),
          f = document.createElement('img');
        f.src = flag(o.na).u;
        f.alt = o.na;
        b.className = o === ven ? 'an' : '';
        b.append(f, o.n);
        b.onclick = () => {
          (save.ortw ??= {})[k] = ORTE[k].indexOf(o);
          store();
          intro(k);
        };
        return b;
      }),
  );
  $('iF').textContent = `${ven.w}. ${ven.t}`;
  geistKnopf();
  neigKnopf();
  show('intro');
}
function neigKnopf() {
  const b = $('iNe');
  b.hidden = !cur.neig || !kannNeigen();
  b.textContent = save.neig ? 'Lenken: Neigen' : 'Lenken: Tasten';
}
$('iNe').onclick = () => {
  save.neig = save.neig ? 0 : 1;
  store();
  neigKnopf();
};
let cd = 0,
  cn = 4;
function begin(u = 0) {
  audio();
  ueb = u;
  werte = null;
  if (trai && !u) trainingStart();
  gear();
  $('pRe').style.display = cr ? 'none' : '';
  stg = null;
  music(true, 0, ekey);
  mkRivals(ekey);
  load(ekey);
  geistStart();
  for (const k in K) K[k] = 0;
  for (const k in P) delete P[k];
  $('pad').classList.toggle('wide', !/[ud]/.test(cur.pad));
  $('pad').classList.toggle('pfeile', cur.lab.l === '◀');
  for (const b of $('pad').querySelectorAll('.gew')) b.classList.remove('gew');
  rec = [];
  luT = 0;
  if (window.Handy) Handy.sperre(neigtJetzt());
  splits = [];
  runT = 0;
  mode = 'count';
  cd = 3;
  cn = 4;
  document.querySelectorAll('#pad button').forEach((b) => {
    const k = b.dataset.k;
    b.style.display = cur.pad.includes(k) ? '' : 'none';
    b.textContent = cur.lab[k] || { l: 'Links', r: 'Rechts', u: 'Hoch', d: 'Runter', a: 'Aktion' }[k];
  });
  show('');
  $('msg').style.color = '';
  $('msg').classList.toggle('unten', !!cur.textUnten);
  if (document.activeElement) document.activeElement.blur();
}
// Im Browser darf nur der Vollbildmodus das Drehen übernehmen, in der App macht es Android
$('drehB').onclick = async () => {
  try {
    await document.documentElement.requestFullscreen();
    await screen.orientation.lock('landscape');
  } catch (e) {
    $('drehB').hidden = true;
  }
};
const runT0 = () => {
  runT = 0;
};
$('iGo').onclick = () => {
  begin();
};
$('iBack').onclick = () => (cr ? hub() : menu());
// Zurück-Taste der Android-App. Liefert false, wenn es nichts mehr zu schließen gibt
window.__zurueck = () => {
  if (mode === 'run' || mode === 'count' || mode === 'pause') togglePause();
  else if (mode === 'replay') endReplay();
  else if (mode === 'open') skip();
  else if ($('liste').classList.contains('on')) $('lZ').click();
  else if (mode === 'intro') $('iBack').click();
  else if (mode === 'res' && $('werte').classList.contains('on')) show('res');
  else if (mode === 'res') cr ? $('rB').querySelector('.go').click() : menu();
  else if (mode === 'menu' && save.ich && $('wer').classList.contains('on')) menu();
  else if (mode === 'menu' && $('namen').classList.contains('on')) menu();
  else if (mode === 'menu' && cr) menu();
  else if (mode === 'menu' && !$('set').hidden) $('set').hidden = true;
  else return mode === 'end';
  return true;
};
let was;
function togglePause() {
  if (mode === 'pause') {
    mode = was;
    show('');
    return;
  }
  if (mode !== 'run' && mode !== 'count') return;
  was = mode;
  mode = 'pause';
  // Vor dem Startsignal kostet der Rückzug nichts, danach zählt er als letzter Platz
  $('pMenu').textContent = !cr || ueb ? 'Zum Menü' : trai || was === 'count' ? 'Abbrechen' : 'Aufgeben';
  delete $('pMenu').dataset.ja;
  setWind(0);
  show('pause');
}
$('pz').onclick = () => {
  if (mode === 'replay') endReplay();
  else togglePause();
};
$('pGo').onclick = togglePause;
$('pRe').onclick = () => (ueb ? uebStart() : begin());
$('pMenu').onclick = () => {
  const b = $('pMenu');
  if (!cr) menu();
  else if (ueb || trai || was === 'count') hub();
  else if (b.dataset.ja) aufgeben();
  else {
    b.dataset.ja = 1;
    b.textContent = 'Letzter Platz, sicher?';
  }
};
$('repX').onclick = () => endReplay();
{
  const d = document,
    E = d.documentElement,
    ok = d.fullscreenEnabled || d.webkitFullscreenEnabled,
    b = $('fs');
  b.hidden = !ok;
  const t = () => (b.textContent = d.fullscreenElement || d.webkitFullscreenElement ? 'Vollbild aus' : 'Vollbild');
  d.addEventListener('fullscreenchange', t);
  b.onclick = async () => {
    try {
      if (d.fullscreenElement || d.webkitFullscreenElement) await (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else {
        await (E.requestFullscreen || E.webkitRequestFullscreen).call(E);
        if (isTouch && screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
      }
    } catch (e) {
      if (!d.fullscreenElement && !d.webkitFullscreenElement) b.hidden = true;
    }
    t();
  };
}
const sel = $('na');
sel.innerHTML = Object.entries(NAT)
  .map(([k, v]) => `<option value="${k}">${v[0]}</option>`)
  .join('');
sel.value = save.nat;
$('di').value = save.dif;
sel.onchange = (e) => {
  save.nat = e.target.value;
  store();
};
$('di').onchange = (e) => {
  save.dif = +e.target.value;
  store();
};
const sl = () => ($('snd').textContent = save.snd ? 'Ton an' : 'Ton aus');
sl();
const ml = () => ($('mus').textContent = save.mus ? 'Musik an' : 'Musik aus');
ml();
$('mus').onclick = () => {
  audio();
  save.mus = save.mus ? 0 : 1;
  store();
  ml();
  mOn = false;
  music(true);
};
$('snd').onclick = () => {
  audio();
  save.snd = save.snd ? 0 : 1;
  if (master) master.gain.value = tonStark();
  store();
  sl();
};
