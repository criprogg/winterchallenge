/* ───────── Wiederholung ───────── */
let rs = 1;
const setRs = (v) => {
  rs = v;
  document.querySelectorAll('#rep button[data-s]').forEach((b) => b.classList.toggle('on', +b.dataset.s === v));
};
document.querySelectorAll('#rep button[data-s]').forEach(
  (b) =>
    (b.onclick = () => {
      if (+b.dataset.s > 0 && rT >= rec.length - 4) {
        rT = 0;
        tv = null;
      }
      setRs(+b.dataset.s);
    }),
);
let rec = [],
  rT = 0,
  rAcc = 0,
  tv = null;
function record(dt) {
  rAcc += dt;
  if (rAcc < 1 / 30) return;
  rAcc = 0;
  if (cur.ohneRep || rec.length > 9000 || !actor.visible) return;
  const pz = (a) => PK.map((k) => a.p[k]);
  rec.push({
    p: actor.position.clone(),
    q: actor.quaternion.clone(),
    k: actor.p ? pz(actor) : 0,
    // Schlitten: Wie viele sitzen schon, wie läuft der Rest
    c: actor.crew ? (cur.ph === 'push' ? cur.tn : 4) : 0,
    r: actor.crew && cur.ph === 'push' ? actor.run.map(pz) : 0,
  });
}
function replay() {
  if (rec.length < 30) return;
  const q = rec;
  load(ekey);
  rec = q;
  music(false);
  $('msg').classList.remove('on');
  mode = 'replay';
  setRs(1);
  rT = 0;
  tv = null;
  puffClear();
  show('');
}
function endReplay() {
  mode = 'res';
  setWind(0);
  if (podium) podium();
  $('rep').style.display = 'none';
  show('res');
}
function repStep(dt) {
  rT = Math.max(0, rT + dt * 30 * rs);
  if (rT >= rec.length - 3) {
    rT = rec.length - 3;
    if (rs > 0) setRs(0);
  }
  const i = rT | 0;
  const a = rec[i],
    b = rec[i + 1],
    f = rT - i;
  const jump = a.p.distanceTo(b.p) > 8;
  actor.visible = true;
  actor.position.copy(a.p);
  actor.quaternion.copy(a.q);
  if (!jump) {
    actor.position.lerp(b.p, f);
    actor.quaternion.slerp(b.q, f);
  }
  const set = (o, k) => {
    PK.forEach((n, j) => (o.p[n] = k[j]));
    o.apply();
  };
  if (a.k) set(actor, a.k);
  if (actor.crew) {
    cur.sitzen(a.c);
    if (a.r) actor.run.forEach((o, j) => set(o, a.r[j]));
  }
  if (!tv || i > tv.e || i < tv.b || jump) {
    const j = Math.min(i + 34, rec.length - 1),
      q = rec[j].p,
      q0 = rec[Math.max(0, j - 4)].p,
      d = q.clone().sub(q0);
    if (d.lengthSq() < 0.01) d.set(0, 0, -1);
    d.normalize();
    const s = tv ? -tv.s : 1,
      o = cur.RR ? 4.6 : ekey === 'sprung' ? 11 : 7,
      c = q.clone().add(V(-d.z * s * o, ekey === 'sprung' ? 1 : 1.9, d.x * s * o));
    const g = W.h ? W.h(c.x, c.z) + 1.7 : cur.gh(c.x, c.z) + 2;
    if (c.y < g) c.y = g;
    if (cur.RR) c.y = Math.max(c.y, q.y + 3.6);
    tv = { c, e: i + 64, b: i - 2 - (rs < 0 ? 62 : 0), s };
  }
  C.position.copy(tv.c);
  C.up.set(0, 1, 0);
  C.lookAt(actor.position.x, actor.position.y + 0.7, actor.position.z);
  const dist = tv.c.distanceTo(actor.position);
  C.fov = clamp(2 * Math.atan(2.5 / Math.max(dist, 3)) * 57.3, 9, 62);
  C.updateProjectionMatrix();
  const n = rec[Math.min(i + 1, rec.length - 1)].p.distanceTo(a.p) * 30;
  if (n > 8 && n < 60 && ekey !== 'sprung' && Math.random() < 0.5) puff(actor.position, 0, 1.2, 0, 1);
  setWind(n * 0.6);
  $('h1').textContent = fmt(i / 30);
  $('l1').textContent = 'Band:';
  $('l3').textContent = 'Tempo:';
  $('h2').textContent = 'Wiederholung';
  mark();
  $('h3').textContent = Math.round(clamp(n, 0, 60) * 3.6) + ' km/h';
  $('h4').textContent = '';
  meter();
  $('msg').classList.remove('on');
}
