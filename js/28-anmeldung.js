/* ───────── Anmeldung: Wer bist du? Alle anderen aus TEAM treten als Gegner an ───────── */
// Namen im laufenden Spielstand umschreiben: alt -> neu
function umbenennen(paare) {
  const c = save.car;
  if (!c) return;
  const m = new Map(paare),
    n = (x) => m.get(x) ?? x,
    // In einem Durchgang ersetzen, damit sich zwei Namen auch vertauschen lassen
    text = (t) => {
      if (!t) return t;
      const l = [...m.keys()].sort((a, b) => b.length - a.length).map((x) => x.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'));
      return l.length ? t.replace(new RegExp(l.join('|'), 'gu'), n) : t;
    };
  for (const f of ['pts', 'wp']) if (c[f]) c[f] = Object.fromEntries(Object.entries(c[f]).map(([k, v]) => [n(k), v]));
  if (c.riv) {
    c.riv.n = n(c.riv.n);
    const t = TEAM.find((x) => x.n === c.riv.n);
    if (t) c.riv.na = t.na;
  }
  if (c.goal) {
    if (c.goal.n) c.goal.n = n(c.goal.n);
    c.goal.x = text(c.goal.x);
  }
  c.news = text(c.news);
}
// Vor der Anmeldung gespeicherte Karrieren kennen noch diese Gegner
const FRUEHER = [
  'Korbinian Stoll',
  'Tjalve Brennmo',
  'Matteo Valfreda',
  'Juho Lumikari',
  'Rémi Clavoz',
  'Anže Podgrad',
  'Reto Gletschmann',
];
function anmelden(name) {
  const t = TEAM.find((x) => x.n === name),
    vorher = save.ich;
  if (!t) return;
  save.ich = save.name = name;
  gegnerListe();
  // Wer jetzt selbst fährt, gibt seinen Platz als Gegner an den bisherigen Fahrer ab
  if (!vorher) umbenennen(FRUEHER.map((x, i) => [x, RIV[i][0]]));
  else if (vorher !== name) umbenennen([[name, vorher]]);
  if (vorher !== name) {
    // Wer schon vor der Einführung der Anmeldung gespielt hat, behält Nation und Farben
    if (vorher || !Object.keys(save.best).length) save.nat = t.na;
    if (vorher) save.look = {};
  }
  $('na').value = save.nat;
  store();
  anmeldungZeigen();
}
const anmeldungZeigen = () => ($('ichB').textContent = 'Spieler: ' + (save.ich || 'wählen'));
let werUhr = 0;
function wer() {
  mode = 'menu';
  $('set').hidden = true;
  $('wL').replaceChildren(
    ...TEAM.map((t) => {
      const b = document.createElement('button'),
        c = document.createElement('canvas'),
        s = document.createElement('span'),
        k = document.createElement('small');
      c.width = 330;
      c.height = 220;
      b.dataset.n = t.n;
      b.className = t.n === save.ich ? 'ich' : '';
      s.textContent = t.n;
      k.textContent = 'Stark: ' + EV[t.st].n;
      s.append(k);
      b.append(c, s);
      return b;
    }),
  );
  show('wer');
  // Bilder nach und nach, damit die Auswahl sofort da ist
  const l = [...$('wL').querySelectorAll('button')];
  const weiter = () => {
    const b = l.shift();
    if (!b || !$('wer').classList.contains('on')) return;
    bildnis(b.querySelector('canvas'), b.dataset.n, '#1b4f97', '#2f74c8', -1);
    werUhr = setTimeout(weiter, 30);
  };
  clearTimeout(werUhr);
  werUhr = setTimeout(weiter, 30);
}
$('wL').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  audio();
  anmelden(b.dataset.n);
  menu();
});
$('ichB').onclick = wer;
anmeldungZeigen();
