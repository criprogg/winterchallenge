/* ───────── Disziplinen ───────── */
let actor,
  cur,
  mode = 'menu',
  clock = 0,
  runT = 0,
  splits = [],
  msgT = 0;
const say = (t, s = 1.4) => {
  // In der Übung steht die Anweisung schon oben
  if (mode === 'menu' || (ueb && mode === 'run' && runT < 0.05)) return;
  $('msg').textContent = t;
  $('msg').classList.add('on');
  msgT = s;
};
const meter = (l, pos, a, b) => {
  const m = $('met');
  if (l == null) {
    m.style.visibility = 'hidden';
    return;
  }
  m.style.visibility = 'visible';
  if ($('mL').textContent !== l) $('mL').textContent = l;
  m.querySelector('.n').style.left = clamp(pos, 0, 1) * 100 + '%';
  const z = m.querySelector('.z').style;
  z.left = a * 100 + '%';
  z.width = (b - a) * 100 + '%';
};
const camP = V(),
  camL = V();
let camSnap = true;
function chase(pos, head, back, up, look, dt, k = 7, lookUp = 0.9) {
  const dx = Math.sin(head),
    dz = -Math.cos(head),
    want = V(pos.x - dx * back, pos.y + up, pos.z - dz * back);
  if (W.h) {
    const g = W.h(want.x, want.z) + 0.9;
    if (want.y < g) want.y = g;
  }
  const e = camSnap ? 1 : 1 - Math.exp(-k * dt);
  chase.o ??= V();
  const off = want.clone().sub(pos);
  if (camSnap) chase.o.copy(off);
  else chase.o.lerp(off, e);
  camP.copy(pos).add(chase.o);
  camL.set(pos.x + dx * look, pos.y + lookUp, pos.z + dz * look);
  if (W.h && look > 4) camL.y = mix(camL.y, W.h(camL.x, camL.z) + 1, 0.5);
  chase.l ??= V();
  const lo = camL.clone().sub(pos);
  if (camSnap) chase.l.copy(lo);
  else chase.l.lerp(lo, e);
  C.position.copy(camP);
  C.up.set(0, 1, 0);
  C.lookAt(pos.x + chase.l.x, pos.y + chase.l.y, pos.z + chase.l.z);
  camSnap = false;
}
function fov(f, dt) {
  const p = C.aspect < 1 ? 1.22 : 1;
  f = Math.min(f * p, 100);
  C.fov += (f - C.fov) * (dt ? 1 - Math.exp(-4 * dt) : 1);
  C.updateProjectionMatrix();
}
function split(i, frac) {
  if (ueb) return;
  const d = runT + (cur.pen || 0) - rivals[0].v * frac;
  say((d < 0 ? '−' : '+') + de(Math.abs(d), 2), 1.6);
  splits[i] = d;
  $('msg').style.color = d < 0 ? '#8dffb8' : '#ffd0d0';
}

const gx = { m: 1, a: 1, k: 1, t: 1 };
let ven = null;
const vm = () => (ven ? ven.mir : 1),
  vp = () => (ven ? ven.ph : 0);
// Gruppen im Menü und Reihenfolge im Turnier
const GRUPPE = [
  ['Tempo', ['skicross', 'bob', 'lawine']],
  ['Präzision', ['curling', 'biathlon', 'klettern']],
  ['Luft', ['sprung', 'pipe']],
];
const ORD = ['skicross', 'curling', 'sprung', 'lawine', 'klettern', 'pipe', 'bob', 'biathlon'];
// Zähler der laufenden Runde für die Tagesaufgaben. Mit Wert zählt der höchste, sonst wird hochgezählt
let zaehl = {};
const merke = (k, v) => {
  if (ueb || mode === 'menu') return;
  zaehl[k] = v == null ? (zaehl[k] || 0) + 1 : Math.max(zaehl[k] || 0, v);
};
// Übung läuft: keine Rekorde, leichteste Stufe
let ueb = 0;
const stufeJetzt = () => (ueb ? 0 : cr ? car().l : save.dif);
const EV = {};
