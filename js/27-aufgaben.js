/* ───────── Tagesaufgaben: jeden Tag drei, aus jeder Gruppe eine ───────── */
// k Disziplin, z Zähler aus merke(), n Soll, lauf: 1 = in einem einzigen Rennen, sonst über den Tag gesammelt
const AUFG = [
  { k: 'skicross', z: 'sk_trick', n: 4, t: 'Lande 4 Tricks im Skicross' },
  { k: 'skicross', z: 'podest', n: 1, t: 'Fahr im Skicross aufs Podest' },
  { k: 'bob', z: 'bo_start', n: 2, t: 'Steig zweimal perfekt in den Bob ein' },
  { k: 'bob', z: 'bo_sauber', n: 1, t: 'Bring den Bob ohne Bandenkontakt ins Ziel' },
  { k: 'lawine', z: 'la_m', n: 900, lauf: 1, t: 'Flieh 900 Meter weit vor der Lawine' },
  { k: 'lawine', z: 'la_kan', n: 8, t: 'Sammle 8 Kanister auf der Flucht' },
  { k: 'lawine', z: 'la_knapp', n: 10, t: 'Rase zehnmal knapp an einem Hindernis vorbei' },
  { k: 'curling', z: 'cu_sieg', n: 1, t: 'Gewinne eine Partie Curling' },
  { k: 'curling', z: 'cu_mitte', n: 2, t: 'Leg zwei Steine genau in die Mitte' },
  { k: 'biathlon', z: 'bi_treffer', n: 8, lauf: 1, t: 'Triff 8 von 10 Scheiben in einem Biathlon' },
  { k: 'biathlon', z: 'podest', n: 1, t: 'Lauf im Biathlon aufs Podest' },
  { k: 'klettern', z: 'kl_gold', n: 6, t: 'Triff 6 goldene Griffe im Eis' },
  { k: 'klettern', z: 'kl_sauber', n: 1, t: 'Klettere ohne einen einzigen Fehler nach oben' },
  { k: 'klettern', z: 'kl_aus', n: 3, t: 'Weich dreimal dem Eisschlag aus' },
  { k: 'sprung', z: 'sp_weit', n: 110, lauf: 1, t: 'Spring 110 Meter weit' },
  { k: 'sprung', z: 'podest', n: 1, t: 'Spring aufs Podest' },
  { k: 'pipe', z: 'pi_land', n: 8, t: 'Lande 8 Tricks in der Halfpipe' },
  { k: 'pipe', z: 'pi_perfekt', n: 4, t: 'Spring viermal perfekt von der Kante ab' },
];
const LOHN = 250,
  LOHN3 = 500;
const tagName = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// Liefert den heutigen Stand: n Fortschritt, ok erledigt, ser Tage in Folge
function tagHeute() {
  const d = tagName(),
    a = save.tag;
  if (a && a.d === d && a.l.every((i) => AUFG[i])) return a;
  const g = new Date();
  g.setDate(g.getDate() - 1);
  const r = mkRng([...d].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) | 0);
  save.tag = {
    d,
    l: GRUPPE.map(([, ks]) => {
      const m = AUFG.map((x, i) => i).filter((i) => ks.includes(AUFG[i].k));
      return m[(r() * m.length) | 0];
    }),
    n: [0, 0, 0],
    ok: [0, 0, 0],
    // Die Serie reißt, wenn gestern nicht alle drei geschafft waren
    ser: a && a.voll === tagName(g) ? a.ser : 0,
    voll: a ? a.voll : '',
  };
  store();
  return save.tag;
}
// Taler für die Karriere. Ohne laufende Karriere werden sie bis zum Start gespart
function taler(n) {
  if (save.car) save.car.geld += n;
  else save.spar = (save.spar || 0) + n;
}
// Nach jedem gewerteten Rennen. Liefert den Text für die Ergebnistafel
function tagWerten(p) {
  const z = { ...zaehl, podest: p < 3 ? 1 : 0, bo_sauber: ekey === 'bob' && !zaehl.bo_bande ? 1 : 0 },
    a = tagHeute(),
    neu = [];
  zaehl = {};
  a.l.forEach((i, j) => {
    const q = AUFG[i];
    if (a.ok[j] || q.k !== ekey) return;
    const w = z[q.z] || 0;
    a.n[j] = Math.min(q.n, q.lauf ? Math.max(a.n[j], w) : a.n[j] + w);
    if (a.n[j] < q.n) return;
    a.ok[j] = 1;
    taler(LOHN);
    neu.push(`Tagesaufgabe geschafft: ${q.t}. ${LOHN} Taler!`);
  });
  if (neu.length && a.ok.every(Boolean)) {
    a.ser++;
    a.voll = a.d;
    const b = LOHN3 + 100 * Math.min(a.ser - 1, 7);
    taler(b);
    neu.push(`Alle drei für heute! ${b} Taler extra${a.ser > 1 ? `, ${a.ser} Tage in Folge` : ''}.`);
  }
  store();
  return neu.join(' ');
}
function tagZeigen() {
  const a = tagHeute(),
    alle = a.ok.every(Boolean);
  $('tagB').innerHTML =
    `<h2>Heute${a.ser ? ` <small>${a.ser} ${a.ser > 1 ? 'Tage' : 'Tag'} in Folge</small>` : ''}</h2>` +
    a.l
      .map((i, j) => {
        const q = AUFG[i];
        return `<button data-e="${q.k}" class="${a.ok[j] ? 'ok' : ''}"><i></i><span>${q.t}</span><b>${a.ok[j] ? '' : q.n > 1 ? `${Math.floor(a.n[j])}/${q.n}` : LOHN + ' T'}</b></button>`;
      })
      .join('') +
    (alle ? '<p>Alles geschafft. Morgen gibt es drei neue Aufgaben.</p>' : '');
}
