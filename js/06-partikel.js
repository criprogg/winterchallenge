/* ───────── Skispuren ───────── */
const SN = 360,
  sP = new Float32Array(SN * 24),
  sG = new T.BufferGeometry();
sG.setAttribute('position', new T.BufferAttribute(sP, 3));
{
  const x = [];
  for (let i = 0; i < SN * 2; i++) x.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2);
  sG.setIndex(x);
}
const spur = new T.Mesh(
  sG,
  new T.MeshBasicMaterial({
    color: 0x7ea9cf,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  }),
);
spur.frustumCulled = false;
S.add(spur);
let sI = 0,
  sL = null;
const sV = new T.Vector3();
function spurClear() {
  sP.fill(0);
  sL = null;
  sG.attributes.position.needsUpdate = true;
}
function spurStep() {
  const F = actor && actor.ft;
  spur.visible = !stg && !!F && !!W.h;
  if (!spur.visible) return;
  actor.updateMatrixWorld(true);
  const p = F.map((f) => {
    f.getWorldPosition(sV);
    const g = W.h(sV.x, sV.z);
    return [sV.x, g + 0.018, sV.z, sV.y - g < 0.3];
  });
  if (cur.side && actor.position.z > 0) {
    sL = null;
    return;
  }
  if (!sL) {
    sL = p;
    return;
  }
  const dx = p[0][0] - sL[0][0],
    dz = p[0][2] - sL[0][2],
    d = Math.hypot(dx, dz);
  if (d > 9) {
    sL = p;
    return;
  }
  if (d < 0.32) return;
  for (let i = 0; i < 2; i++) {
    const a = sL[i],
      b = p[i];
    if (a[3] && b[3]) {
      const x = b[0] - a[0],
        z = b[2] - a[2],
        n = Math.hypot(x, z) || 1,
        w = 0.032 + Math.min(0.09, Math.abs(cur.w || 0) * 0.07),
        nx = (-z / n) * w,
        nz = (x / n) * w,
        k = (sI * 2 + i) * 12;
      sP.set([a[0] - nx, a[1], a[2] - nz, a[0] + nx, a[1], a[2] + nz, b[0] - nx, b[1], b[2] - nz, b[0] + nx, b[1], b[2] + nz], k);
    }
  }
  sI = (sI + 1) % SN;
  sL = p;
  sG.attributes.position.needsUpdate = true;
}
/* ───────── Schneestaub ───────── */
const dotT = cv(64, 64, (g) => {
  const q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, 'rgba(255,255,255,1)');
  q.addColorStop(0.4, 'rgba(255,255,255,.55)');
  q.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = q;
  g.fillRect(0, 0, 64, 64);
});
const PN = 900,
  pp = new Float32Array(PN * 3).fill(-9999),
  pv = [],
  pl = new Float32Array(PN);
let pi = 0;
for (let i = 0; i < PN; i++) pv.push([0, 0, 0]);
const pg = new T.BufferGeometry();
pg.setAttribute('position', new T.BufferAttribute(pp, 3));
const pq = new Float32Array(PN * 2);
pg.setAttribute('q', new T.BufferAttribute(pq, 2));
const puffU = { h: { value: 800 }, c: SF.hell, k: SF.dunkel };
const puffs = new T.Points(
  pg,
  new T.ShaderMaterial({
    uniforms: puffU,
    transparent: true,
    depthWrite: false,
    vertexShader:
      'attribute vec2 q;uniform float h;varying float a,sd;void main(){sd=float(gl_VertexID);vec4 m=modelViewMatrix*vec4(position,1.);a=q.y*smoothstep(1.6,3.4,-m.z);gl_PointSize=q.x*h*projectionMatrix[1][1]*.5/max(.1,-m.z);gl_Position=projectionMatrix*m;}',
    // Kleine Schneewolken: gebuckelter Rand, oben hell, unten im Schatten
    fragmentShader: `uniform vec3 c,k;varying float a,sd;void main(){vec2 p=gl_PointCoord-.5;float w=atan(p.y,p.x),l=length(p)*(1.+.11*sin(w*3.+sd)+.07*sin(w*5.-sd*1.7));
if(l>.5)discard;float s=smoothstep(-.02,.14,p.y+.16*p.x+.05*sin(p.x*17.+sd));gl_FragColor=vec4(mix(c*1.03,mix(k,c,.62),s),min(1.,a*smoothstep(.5,.3,l)*1.35));
#include <colorspace_fragment>
}`,
  }),
);
puffs.frustumCulled = false;
puffs.renderOrder = 5;
S.add(puffs);
function puff(p, vx, vy, vz, n = 1, s = 1.5) {
  for (; n-- > 0;) {
    const i = (pi = (pi + 1) % PN);
    pp[i * 3] = p.x + (Math.random() - 0.5) * 0.5;
    pp[i * 3 + 1] = p.y + 0.1;
    pp[i * 3 + 2] = p.z + (Math.random() - 0.5) * 0.5;
    pv[i][0] = vx + (Math.random() - 0.5) * s * 2;
    pv[i][1] = vy + Math.random() * s;
    pv[i][2] = vz + (Math.random() - 0.5) * s * 2;
    pl[i] = 0.5 + Math.random() * 0.6;
    pv[i][3] = pl[i];
    pv[i][4] = Math.random() < 0.45 ? 0.04 + Math.random() * 0.06 : 0.18 + Math.random() * 0.24;
  }
}
function puffStep(dt) {
  for (let i = 0; i < PN; i++)
    if (pl[i] > 0) {
      pl[i] -= dt;
      pv[i][1] -= 5 * dt;
      for (let k = 0; k < 3; k++) pp[i * 3 + k] += pv[i][k] * dt;
      {
        const u = 1 - pl[i] / pv[i][3];
        pq[i * 2] = pv[i][4] * (1 + u * 2.4);
        pq[i * 2 + 1] = pv[i][4] < 0.12 ? 0.95 : 0.42 * (1 - u) * Math.min(1, u * 9);
      }
      if (pl[i] <= 0 || Math.hypot(pp[i * 3] - C.position.x, pp[i * 3 + 1] - C.position.y, pp[i * 3 + 2] - C.position.z) < 2) {
        pl[i] = 0;
        pp[i * 3 + 1] = -9999;
      }
    }
  pg.attributes.position.needsUpdate = pg.attributes.q.needsUpdate = true;
  puffU.h.value = vh * pr;
}
function puffClear() {
  spurClear();
  pp.fill(-9999);
  pl.fill(0);
}
/* Schneefall um die Kamera */
const FN = 900,
  fp = new Float32Array(FN * 3);
for (let i = 0; i < FN * 3; i++) fp[i] = Math.random() * 22;
const fg = new T.BufferGeometry();
fg.setAttribute('position', new T.BufferAttribute(fp, 3));
const flakes = new T.Points(
  fg,
  new T.PointsMaterial({
    size: 0.34,
    color: 0xffffff,
    fog: false,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    map: dotT,
  }),
);
flakes.frustumCulled = false;
S.add(flakes);
function flakeStep(dt) {
  if (!flakes.visible) return;
  const c = C.position;
  for (let i = 0; i < FN; i++) {
    const k = i * 3;
    fp[k] += 0.5 * dt;
    fp[k + 1] -= 1.6 * dt;
    fp[k] = c.x - 11 + ((((fp[k] - c.x + 11) % 22) + 22) % 22);
    fp[k + 1] = c.y - 11 + ((((fp[k + 1] - c.y + 11) % 22) + 22) % 22);
    fp[k + 2] = c.z - 11 + ((((fp[k + 2] - c.z + 11) % 22) + 22) % 22);
  }
  fg.attributes.position.needsUpdate = true;
}
/* Fahrtwind: ab etwa 70 km/h ziehen feine Schneefahnen vorbei. Ein Zeichenaufruf */
const WN = 64,
  wP = new Float32Array(WN * 6),
  wO = Array.from({ length: WN }, () => [Math.random(), Math.random(), Math.random()]);
const wG = new T.BufferGeometry();
wG.setAttribute('position', new T.BufferAttribute(wP, 3));
const wind2 = new T.LineSegments(
  wG,
  new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false }),
);
wind2.frustumCulled = false;
wind2.renderOrder = 6;
S.add(wind2);
function windStep(dt) {
  const v = playing() && !stg && mode !== 'pause' ? cur.vx || cur.v || 0 : 0,
    m = wind2.material;
  m.opacity = mix(m.opacity, 0.5 * ss(19, 34, v), 1 - Math.exp(-5 * dt));
  wind2.visible = m.opacity > 0.02;
  if (!wind2.visible) return;
  // Röhre um die Kamera in Blickrichtung, die Mitte bleibt frei
  C.updateMatrixWorld();
  const e = C.matrixWorld.elements,
    len = 0.6 + v * 0.05;
  for (let i = 0; i < WN; i++) {
    const o = wO[i];
    o[2] -= (dt * v) / 34;
    if (o[2] < 0) {
      o[2] += 1;
      o[0] = Math.random();
      o[1] = Math.random();
    }
    const a = o[0] * 2 * PI,
      r = 2.2 + o[1] * 5.5,
      x = Math.cos(a) * r * 1.5,
      y = Math.sin(a) * r * 0.8;
    for (let k = 0; k < 2; k++) {
      const z = -(2 + o[2] * 32 + k * len);
      for (let q = 0; q < 3; q++) wP[i * 6 + k * 3 + q] = e[q] * x + e[4 + q] * y + e[8 + q] * z + e[12 + q];
    }
  }
  wG.attributes.position.needsUpdate = true;
}
