/* ───────── Geist der eigenen Bestfahrt ───────── */
// Je Disziplin eine Fahrt im localStorage, getrennt vom Spielstand: firn.geist.<Disziplin>
// Abgetastet nach Rennzeit. Ort in Millimetern als Differenz zum vorigen Bild, Drehung und Haltung als Ganzzahlen.
const GHZ = 12,
  // Nur die ersten 16 Gelenke: so bleiben ältere Aufnahmen lesbar
  PG = PK.slice(0, 16),
  GK = 7 + PG.length;
let gR = [], // laufende Aufnahme
  gB = null, // gespeicherte Fahrt { v, par, p0, d }
  gF = null, // Figur
  gFk = '',
  gT = 0;
const gM = new T.MeshLambertMaterial({ color: 0x2f62ff, emissive: 0x1c3cc0, transparent: true, opacity: 0 });
const geistMoeglich = () => !cr && cur.unit === 't' && !cur.geg;
const i16 = (x) => clamp(Math.round(x), -32767, 32767);

// Fahrten aus der Zeit vor den Weltcup-Orten passen auf keine Strecke mehr
try {
  for (const k of ORD) localStorage.removeItem('firn.geist.' + k);
} catch (e) {}
function geistLesen(k) {
  try {
    const o = JSON.parse(localStorage.getItem('firn.geist.' + k)),
      b = Uint8Array.from(atob(o.d), (c) => c.charCodeAt(0)),
      d = new Int16Array(b.buffer);
    // Nach Änderungen an der Strecke passt eine alte Fahrt nicht mehr
    if (o.par !== EV[k.split('.')[0]].par || !(o.v > 0) || o.p0.length !== 3 || d.length < GK * 4 || d.length % GK) return null;
    const n = d.length / GK,
      p = new Float32Array(n * 3),
      s = [...o.p0];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++) {
        s[j] += d[i * GK + j];
        p[i * 3 + j] = s[j] / 1000;
      }
    return { v: o.v, d, p, n };
  } catch (e) {
    return null;
  }
}
function geistSichern(v) {
  if (cr || ueb || cur.unit !== 't' || gR.length < GHZ * 5) return;
  const a = geistLesen(schl());
  if (a && a.v <= v) return;
  const d = new Int16Array(gR.length * GK),
    p0 = gR[0].slice(0, 3),
    s = [...p0];
  gR.forEach((r, i) => {
    for (let j = 0; j < 3; j++) s[j] += d[i * GK + j] = i16(r[j] - s[j]);
    for (let j = 3; j < GK; j++) d[i * GK + j] = r[j];
  });
  const b = new Uint8Array(d.buffer);
  let t = '';
  for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192));
  try {
    localStorage.setItem('firn.geist.' + schl(), JSON.stringify({ v, par: cur.par, p0, d: btoa(t) }));
  } catch (e) {}
}
// Nach jedem Rechenschritt im Rennen. Beim Anschieben steht die Rennzeit noch nicht fest.
function geistAufnahme() {
  if (cur.unit !== 't' || cur.ph === 'push' || runT < gR.length / GHZ) return;
  const p = actor.position,
    q = actor.quaternion;
  gR.push([
    ...[p.x, p.y, p.z].map((x) => Math.round(x * 1000)),
    ...[q.x, q.y, q.z, q.w].map((x) => i16(x * 32767)),
    ...PG.map((k) => (actor.p ? i16(actor.p[k] * 5000) : 0)),
  ]);
}
function geistStart() {
  gR = [];
  gT = 0;
  gB = save.geist && geistMoeglich() && !ueb ? geistLesen(schl()) : null;
  if (!gB) return;
  const k = ekey + save.nat;
  if (gFk === k) return;
  if (gF) {
    S.remove(gF);
    gF.traverse((o) => o.geometry && o.geometry.dispose());
  }
  gFk = k;
  gF = cur.mk();
  if (gF.crew) {
    gF.crew.visible = true;
    for (const a of gF.run) gF.remove(a);
  }
  gF.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material.map) o.visible = false;
    o.material = gM;
    o.castShadow = o.receiveShadow = false;
    o.renderOrder = 3;
  });
  S.add(gF);
}
const gQ = new T.Quaternion();
function geistStep(dt) {
  if (!gF) return;
  if (mode === 'run') gT = runT;
  else if (mode === 'end') gT += dt;
  const f = gT * GHZ,
    i = f | 0,
    an = gB && !stg && (playing() || mode === 'pause') && cur.ph !== 'push' && i < gB.n - 1;
  gF.visible = !!an;
  if (!an) return;
  const { d, p } = gB,
    a = i * GK,
    b = a + GK,
    t = f - i,
    q = (o) => [d[o + 3] / 32767, d[o + 4] / 32767, d[o + 5] / 32767, d[o + 6] / 32767];
  gF.position.set(...[0, 1, 2].map((j) => mix(p[i * 3 + j], p[i * 3 + 3 + j], t)));
  gF.quaternion.fromArray(q(a)).normalize();
  gF.quaternion.slerp(gQ.fromArray(q(b)).normalize(), t);
  if (gF.p) {
    PG.forEach((k, j) => (gF.p[k] = mix(d[a + 7 + j], d[b + 7 + j], t) / 5000));
    gF.apply();
  }
  // Durchsichtig werden, wo er den Sportler oder die Sicht verdecken würde
  gM.opacity = 0.55 * ss(0.8, 3.5, gF.position.distanceTo(actor.position)) * ss(2, 5, gF.position.distanceTo(C.position));
  gF.visible = gM.opacity > 0.01;
}
function geistKnopf() {
  const b = $('iGh');
  b.hidden = !geistMoeglich() || !geistLesen(schl());
  b.textContent = save.geist ? 'Geist an' : 'Geist aus';
}
$('iGh').onclick = () => {
  save.geist = save.geist ? 0 : 1;
  store();
  geistKnopf();
};
