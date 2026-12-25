/* ───────── Beiwerk: Häuser, Felsen, Sessellift, Tribünen und alles, was neben der Strecke steht ───────── */
// Sammelt viele kleine Körper in einem einzigen Netz: ein Zeichenaufruf, egal wie viele
class Sammler {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.f = new T.Color();
  }
  // farbe: Zahl oder Funktion der Flächennormalen und Höhe, die eine Zahl liefert. m verschiebt und dreht
  dazu(g0, farbe, m) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    if (m) g.applyMatrix4(m);
    const p = g.attributes.position.array,
      n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 9) {
      const q = typeof farbe === 'function' ? farbe(n[i], n[i + 1], n[i + 2], (p[i + 1] + p[i + 4] + p[i + 7]) / 3) : farbe;
      this.f.set(q);
      for (let k = 0; k < 9; k++) {
        this.p.push(p[i + k]);
        this.n.push(n[i + k]);
      }
      for (let k = 0; k < 3; k++) this.c.push(this.f.r, this.f.g, this.f.b);
    }
    return this;
  }
  kiste(b, h, t, farbe, x = 0, y = 0, z = 0, m) {
    const g = new T.BoxGeometry(b, h, t).translate(x, y, z);
    return this.dazu(g, farbe, m);
  }
  netz(material = beiM, wohin = W.g) {
    if (!this.p.length) return null;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    const o = new T.Mesh(g, material);
    o.frustumCulled = false;
    wohin.add(o);
    return o;
  }
}
const beiM = stoff({ vertexColors: true, side: T.DoubleSide });
// Leuchtende Flächen: Fenster, Lampen, Anzeigen
const leuchtM = new T.MeshBasicMaterial({ vertexColors: true });
const stelle = (x, y, z, dreh = 0, s = 1) =>
  new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromAxisAngle(V(0, 1, 0), dreh), V(s, s, s));
// Dreieckiges Prisma: Giebel. Breite b, Höhe h, Länge l entlang z
function prisma(b, h, l) {
  const g = new T.BufferGeometry(),
    a = b / 2,
    z = l / 2,
    P = [
      [-a, 0, z, a, 0, z, 0, h, z],
      [a, 0, -z, -a, 0, -z, 0, h, -z],
      [-a, 0, -z, -a, 0, z, 0, h, z],
      [-a, 0, -z, 0, h, z, 0, h, -z],
      [a, 0, z, a, 0, -z, 0, h, -z],
      [a, 0, z, 0, h, -z, 0, h, z],
    ].flat();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  return g;
}
const WAND = {
  holz: [0xa5673d, 0x8f5432, 0xb97c4c],
  putz: [0xf0e6d6, 0xe8d6b4, 0xf3ead9],
  hotel: [0xb58a62, 0xe6ddd2],
};
/* Haus mit verschneitem Satteldach. a und l sammeln Körper und Lichter, b h t Maße, art holz, putz oder hotel */
function haus(a, l, m, { b = 7, t = 8, stock = 2, art = 'holz', r }) {
  const h = 2.5 * stock,
    dach = b * 0.34,
    wand = WAND[art][(r() * WAND[art].length) | 0],
    holz = 0x7a4a2c,
    an = nachtU.value || SKYN === 'abend' || SKYN === 'grau';
  // Gemauerter Sockel, reicht ins Gelände hinein
  a.kiste(b, 4, t, 0xcfc8c0, 0, -1.2, 0, m);
  a.kiste(b + 0.1, h - 0.8, t + 0.1, art === 'putz' ? wand : wand, 0, 0.8 + (h - 0.8) / 2, 0, m);
  if (art === 'putz') a.kiste(b + 0.16, 1.2, t + 0.16, 0x9a5f38, 0, h - 0.6, 0, m);
  a.dazu(prisma(b + 0.1, dach, t + 0.1).translate(0, h, 0), art === 'putz' ? 0x9a5f38 : wand, m);
  // Zwei dicke Schneeplatten mit Überstand
  const w = Math.atan2(dach, b / 2),
    la = Math.hypot(dach, b / 2) + 1;
  for (const s of [-1, 1]) {
    a.dazu(
      new T.BoxGeometry(la, 0.16, t + 1.9).rotateZ(-s * w).translate((s * (b / 2 + 0.35)) / 2, h + dach / 2 - 0.02, 0),
      holz,
      m,
    );
    a.dazu(
      new T.BoxGeometry(la, 0.42, t + 1.7).rotateZ(-s * w).translate((s * (b / 2 + 0.3)) / 2, h + dach / 2 + 0.28, 0),
      0xf6faff,
      m,
    );
  }
  a.kiste(0.8, 1.5, 0.8, 0xb9aea4, b * 0.22, h + dach * 0.9, -t * 0.2, m);
  a.kiste(1.02, 0.25, 1.02, 0xf6faff, b * 0.22, h + dach * 0.9 + 0.85, -t * 0.2, m);
  for (let s = 0; s < stock; s++) {
    const y = 1.7 + s * 2.5;
    // Balkon an der Vorderseite
    if (s) a.kiste(b * 0.94, 0.75, 0.9, holz, 0, y - 0.95, t / 2 + 0.5, m);
    const n = Math.max(2, Math.round(b / 2.6));
    for (const z of [t / 2 + 0.08, -t / 2 - 0.08])
      for (let i = 0; i < n; i++) {
        const hell = an ? r() < 0.75 : 0;
        (hell ? l : a).kiste(0.85, 1.05, 0.06, hell ? 0xffd98a : 0x33455f, ((i + 0.5) / n - 0.5) * b * 0.86, y, z, m);
      }
    for (const x of [b / 2 + 0.08, -b / 2 - 0.08])
      for (let i = 0; i < 2; i++) {
        const hell = an ? r() < 0.6 : 0;
        (hell ? l : a).kiste(0.06, 1.05, 0.85, hell ? 0xffd98a : 0x33455f, x, y, (i - 0.5) * t * 0.5, m);
      }
  }
}
/* Fels: unregelmäßiger Körper, oben mit Schnee. s Größe, ho Streckung nach oben */
function fels(a, x, y, z, s, ho, stein, r) {
  const g = new T.IcosahedronGeometry(1, 1),
    p = g.attributes.position,
    k = {};
  for (let i = 0; i < p.count; i++) {
    const q = [p.getX(i), p.getY(i), p.getZ(i)],
      // Gleiche Ecken gleich verschieben, sonst reißt der Körper auf
      e = (k[q.map((v) => v.toFixed(2)).join()] ??= 0.72 + r() * 0.5);
    p.setXYZ(i, q[0] * e * s, q[1] * e * s * ho, q[2] * e * s);
  }
  g.computeVertexNormals();
  g.rotateY(r() * 6).translate(x, y, z);
  const dunkel = new T.Color(stein).multiplyScalar(0.8).getHex();
  a.dazu(g, (nx, ny, nz) => (ny > 0.5 ? 0xf6faff : nx + nz > 0.2 ? stein : dunkel));
}
// Dolomitenturm: kantige Säulen mit Schnee auf den Absätzen
function saeulen(a, x, y, z, s, stein, r) {
  const n = 3 + ((r() * 4) | 0),
    dunkel = new T.Color(stein).multiplyScalar(0.78).getHex();
  for (let i = 0; i < n; i++) {
    const w = r() * 6,
      ab = i ? s * (0.35 + r() * 0.35) : 0,
      h = s * (i ? 0.9 + r() * 0.9 : 2.1 + r() * 0.5),
      b = s * (0.3 + r() * 0.22),
      g = new T.CylinderGeometry(b * 0.72, b * 1.15, h + 4, 5 + ((r() * 2) | 0), 2)
        .toNonIndexed()
        .rotateY(r() * 3)
        .translate(x + Math.cos(w) * ab, y + h / 2 - 2, z + Math.sin(w) * ab);
    g.computeVertexNormals();
    a.dazu(g, (nx, ny, nz) => (ny > 0.5 ? 0xf6faff : nx + nz > 0 ? stein : dunkel));
  }
}
// Schneekanone auf ihrem Mast
function kanone(a, x, y, z, dreh) {
  const m = stelle(x, y, z, dreh);
  a.kiste(0.16, 3, 0.16, 0x4b5a78, 0, 1.2, 0, m);
  a.kiste(1.1, 0.7, 0.8, 0x2a4f9e, 0, 0.35, 0.1, m);
  a.dazu(new T.CylinderGeometry(0.42, 0.34, 1.3, 12).rotateX(1.25).translate(0, 2.9, 0.1), 0xf2b82c, m);
  a.dazu(new T.CylinderGeometry(0.45, 0.45, 0.16, 12).rotateX(1.25).translate(0, 3.1, 0.72), 0x2c3a58, m);
}
// Kameraturm aus Gerüst. Liefert die Stelle für den Kameramann
function kameraturm(a, x, y, z, h = 5) {
  for (const [q, w] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    a.kiste(0.1, h + 2, 0.1, 0x8794b4, x + q * 0.85, y + h / 2 - 1, z + w * 0.85);
  for (let i = 1; i < h; i += 1.6)
    for (const w of [-0.85, 0.85]) {
      a.kiste(1.8, 0.06, 0.06, 0x8794b4, x, y + i, z + w);
      a.kiste(0.06, 0.06, 1.8, 0x8794b4, x + w, y + i, z);
    }
  a.kiste(2.1, 0.14, 2.1, 0x5d6a8c, x, y + h, z);
  a.kiste(2.1, 0.9, 0.08, 0x1d4fc4, x, y + h + 0.5, z + 1);
  a.kiste(0.3, 0.32, 0.8, 0x1c2438, x + 0.45, y + h + 1.45, z + 0.5);
  return [x - 0.2, y + h + 0.07, z - 0.2];
}
/* Tribüne: Stufen auf einer Seite der Strecke. ort(d, u) liefert [x, Höhe, z], s Seite, l sammelt die Zuschauer */
function tribuene(a, l, ort, d0, d1, s, innen, reihen = 6, r = mkRng(9)) {
  for (let d = d0; d < d1; d += 8) {
    const [x0, , z0] = ort(d + 4, s * innen),
      [x1, , z1] = ort(d + 4, s * (innen + 1)),
      w = Math.atan2(z1 - z0, x1 - x0),
      y = Math.max(ort(d, s * innen)[1], ort(d + 8, s * innen)[1]) - 0.2;
    for (let i = 0; i < reihen; i++) {
      const o = innen + 0.55 + i * 1.1,
        [x, , z] = ort(d + 4, s * o),
        h = 0.5 + i * 0.55,
        m = stelle(x, y, z, -w);
      a.kiste(1.12, h + 3, 8.02, i % 2 ? 0x3a4b76 : 0x33426a, 0, h / 2 - 1.5, 0, m);
      for (let k = 0; k < 7; k++) {
        if (r() < 0.12) continue;
        const [px, , pz] = ort(d + (k + 0.5 + (r() - 0.5) * 0.4) * 1.14, s * o);
        l.push([px, y + h, pz, 0.94 + r() * 0.12]);
      }
    }
    // Rückwand mit Farbe
    const [x, , z] = ort(d + 4, s * (innen + reihen * 1.1 + 0.1));
    a.kiste(
      0.12,
      reihen * 0.55 + 4.2,
      8.02,
      ((d / 8) | 0) % 2 ? 0xe2303a : 0xf2f5fa,
      0,
      reihen * 0.27 - 0.6,
      0,
      stelle(x, y, z, -w),
    );
  }
}
/* Sessellift neben der Strecke: Stützen und Seil fest, die Sessel wandern mit. ort(d) liefert [x, Bodenhöhe, z] */
const sesselG = () => {
  const a = new Sammler();
  a.kiste(0.07, 2.3, 0.07, 0x2c3a58, 0, -1.15, 0);
  a.kiste(2, 0.12, 0.6, 0x24314e, 0, -2.6, 0.1);
  a.kiste(2, 0.75, 0.1, 0xe2303a, 0, -2.25, -0.24);
  a.kiste(0.07, 0.6, 0.6, 0x2c3a58, -0.98, -2.4, 0);
  a.kiste(0.07, 0.6, 0.6, 0x2c3a58, 0.98, -2.4, 0);
  a.kiste(2.02, 0.07, 0.07, 0x2c3a58, 0, -2.15, 0.36);
  // Ein paar Sessel sind besetzt: zwei Gäste mit Ski
  for (const [x, f] of [
    [-0.45, 0xf0b429],
    [0.42, 0x2a62cf],
  ]) {
    a.kiste(0.5, 0.62, 0.34, f, x, -2.2, 0.05);
    a.kiste(0.44, 0.2, 0.6, 0x1d2742, x, -2.46, 0.36);
    a.dazu(new T.IcosahedronGeometry(0.17, 1).translate(x, -1.72, 0.06), 0xe8eef6);
    a.kiste(0.12, 0.04, 1.5, 0xf6faff, x, -2.98, 0.6);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(a.p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(a.n, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(a.c, 3));
  return g;
};
function lift(a, ort, L, abstand = 56, hoch = 10) {
  const n = Math.max(2, Math.round((L - 40) / abstand)),
    ma = [];
  for (let i = 0; i <= n; i++) {
    const [x, y, z] = ort(20 + ((L - 40) * i) / n);
    ma.push(V(x, y + hoch, z));
  }
  ma.forEach((p, i) => {
    const q = ma[Math.min(i + 1, n)].clone().sub(ma[Math.max(i - 1, 0)]),
      m = stelle(p.x, p.y, p.z, Math.atan2(q.x, q.z));
    a.dazu(new T.CylinderGeometry(0.2, 0.38, hoch + 3, 8).translate(0, -(hoch + 3) / 2 + 0.3, 0), 0x6f7fa6, m);
    a.kiste(5, 0.26, 0.34, 0x6f7fa6, 0, 0.3, 0, m);
    for (const s of [-1, 1]) a.kiste(0.22, 0.3, 1.7, 0x2c3a58, s * 2.2, 0.16, 0, m);
  });
  // Seile: je Feld ein schmales Band, von der Seite wie von unten zu sehen
  for (let i = 0; i < n; i++) {
    const p = ma[i],
      q = ma[i + 1],
      d = q.clone().sub(p),
      len = d.length(),
      m = new T.Matrix4().compose(
        p.clone().add(q).multiplyScalar(0.5),
        new T.Quaternion().setFromUnitVectors(V(0, 0, 1), d.clone().normalize()),
        V(1, 1, 1),
      );
    for (const s of [-1, 1]) a.kiste(0.07, 0.07, len, 0x2c3a58, s * 2.2, 0, 0, m);
  }
  const N = 40,
    se = new T.InstancedMesh(sesselG(), beiM, N),
    weg = [0];
  for (let i = 0; i < n; i++) weg.push(weg[i] + ma[i].distanceTo(ma[i + 1]));
  se.frustumCulled = false;
  W.g.add(se);
  const ges = weg[n],
    ab = 17,
    punkt = (s) => {
      let i = 0;
      while (i < n - 1 && weg[i + 1] < s) i++;
      const t = (s - weg[i]) / (weg[i + 1] - weg[i]);
      return [ma[i].clone().lerp(ma[i + 1], t), ma[i], ma[i + 1]];
    },
    M = new T.Matrix4(),
    O = V(0, 1, 0),
    Qa = new T.Quaternion(),
    E = V(1, 1, 1);
  // Nur die Sessel rund um die Kamera zeichnen
  (W.bew ??= []).push((t) => {
    // Stelle auf dem Seil, die der Kamera am nächsten liegt
    let k = 0,
      b = 1e9;
    for (let i = 0; i <= n; i++) {
      const e = Math.abs(ma[i].z - C.position.z) + Math.abs(ma[i].x - C.position.x) * 0.3;
      if (e < b) {
        b = e;
        k = i;
      }
    }
    let nr = 0;
    for (const s of [-1, 1]) {
      const lauf = (t * 3.2 * s) % ab,
        erst = Math.floor((weg[k] - 60) / ab);
      for (let i = 0; i < N / 2; i++) {
        const q = (erst + i) * ab + lauf + ab;
        if (q < 0 || q > ges) {
          M.makeScale(0, 0, 0);
        } else {
          const [p, u, v] = punkt(q),
            w = Math.atan2(v.x - u.x, v.z - u.z);
          Qa.setFromAxisAngle(O, w + (s > 0 ? 0 : PI));
          p.x += Math.cos(w) * 2.2 * s;
          p.z -= Math.sin(w) * 2.2 * s;
          M.compose(p, Qa, E);
        }
        se.setMatrixAt(nr++, M);
      }
    }
    se.instanceMatrix.needsUpdate = true;
  });
}
// Schatten großer Dinge auf dem Schnee: Grundfläche in Sonnenrichtung gezogen. l: [x, z, Breite, Tiefe, Höhe, Drehung]
function wurf(l, H) {
  if (!l.length || nachtU.value) return;
  const P = [],
    X = [],
    k = Math.min(1.6, Math.hypot(sunDir.x, sunDir.z) / Math.max(sunDir.y, 0.25)),
    n = Math.hypot(sunDir.x, sunDir.z) || 1,
    ax = -sunDir.x / n,
    az = -sunDir.z / n;
  for (const [x, z, b, t, h, w = 0] of l) {
    const c = Math.cos(w),
      s = Math.sin(w),
      // Breite der Grundfläche quer zur Sonne
      e = [
        [b / 2, t / 2],
        [-b / 2, t / 2],
        [-b / 2, -t / 2],
        [b / 2, -t / 2],
      ].map(([q, v]) => [q * c + v * s, -q * s + v * c]),
      qu = e.map(([q, v]) => -q * az + v * ax),
      br = (Math.max(...qu) - Math.min(...qu)) / 2,
      i0 = P.length / 3,
      N = 4;
    for (let i = 0; i <= N; i++) {
      const d = (i / N) * h * k,
        bb = br * (1 - 0.35 * (i / N));
      for (const s of [-1, 1]) {
        const px = x + ax * d - az * bb * s,
          pz = z + az * d + ax * bb * s;
        P.push(px, H(px, pz) + 0.12, pz);
      }
      if (i < N) X.push(i0 + i * 2, i0 + i * 2 + 1, i0 + i * 2 + 2, i0 + i * 2 + 1, i0 + i * 2 + 3, i0 + i * 2 + 2);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setIndex(X);
  const m = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      color: 0x26548c,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  m.frustumCulled = false;
  W.g.add(m);
}
/* Was zu welcher Landschaft gehört: Baumarten (Felder im Bogen), Dichte der Bäume, Häuser, Felsen */
const UMLAND = {
  alpen: { baum: [0, 1, 2, 0, 1, 18], dicht: 1, haus: 9, art: ['holz'], fels: 14, stein: 0x9aa3b8 },
  kitz: { baum: [0, 1, 2, 1], dicht: 0.85, haus: 14, art: ['holz', 'putz'], fels: 6, stein: 0xa2a9ba },
  dolomiten: { baum: [0, 1, 16, 2, 18, 16], dicht: 0.9, haus: 11, art: ['putz', 'holz'], fels: 16, stein: 0xc9aea6, turm: 9 },
  gletscher: { baum: [], dicht: 0, haus: 7, art: ['hotel'], stock: 5, fels: 95, stein: 0x8b95ae },
  rockies: { baum: [1, 1, 0, 2, 17], dicht: 1.35, haus: 7, art: ['holz'], fels: 24, stein: 0xa39aa0 },
  stadt: { baum: [0, 1, 2, 17], dicht: 0.85, haus: 14, art: ['putz', 'holz'], fels: 6, stein: 0xa2a9ba },
  engadin: { baum: [16, 18, 16, 0, 18], dicht: 0.8, haus: 10, art: ['putz', 'hotel'], stock: 3, fels: 14, stein: 0x9aa3b8 },
  mittel: { baum: [0, 1, 2, 0, 1, 17], dicht: 1.4, haus: 8, art: ['holz', 'putz'], fels: 4, stein: 0xa0a5b0 },
  flach: { baum: [17, 17, 0, 1, 17], dicht: 1.3, haus: 8, art: ['holz', 'putz'], fels: 0, stein: 0xa0a5b0 },
};
const umland = () => UMLAND[(ven && ven.land) || 'alpen'];
/* Häuser und Felsen verstreut neben die Strecke stellen.
   platz() liefert zufällige Stellen [x, z, Abstand zum Rand, Blickrichtung zur Strecke], H die Höhe */
function verstreue(platz, H, { haeuser = 1, felsen = 1, saat = 21, l = null } = {}) {
  const u = umland(),
    r = mkRng(saat + (ven ? ven.nr : 0)),
    a = new Sammler(),
    li = new Sammler(),
    sch = [],
    belegt = [];
  for (let i = 0, n = 0; i < 400 && n < u.haus * haeuser; i++) {
    const [x, z, ab, w] = platz(r);
    if (ab < 13 || ab > 70) continue;
    // Nicht am Steilhang und nicht ineinander
    if (Math.abs(H(x + 6, z) - H(x - 6, z)) > 7 || Math.abs(H(x, z + 6) - H(x, z - 6)) > 7) continue;
    if (belegt.some(([p, q, d]) => Math.hypot(p - x, q - z) < d + 13)) continue;
    n++;
    const art = u.art[(r() * u.art.length) | 0],
      gross = art === 'hotel',
      b = gross ? 13 + r() * 6 : 6.5 + r() * 2.5,
      t = gross ? 11 : 7.5 + r() * 2.5,
      stock = gross ? u.stock - ((r() * 2) | 0) : 1 + ((r() * 2.2) | 0),
      y = Math.min(H(x - b / 2, z), H(x + b / 2, z), H(x, z + t / 2), H(x, z - t / 2)) + 0.5,
      dreh = w + (r() - 0.5) * 0.7;
    haus(a, li, stelle(x, y, z, dreh), { b, t, stock, art, r });
    sch.push([x, z, b, t, stock * 2.5 + b * 0.3, dreh]);
    belegt.push([x, z, Math.max(b, t)]);
  }
  for (let i = 0; i < u.fels * felsen; i++) {
    const [x, z, ab] = platz(r);
    if (ab < 5 || belegt.some(([p, q, d]) => Math.hypot(p - x, q - z) < d + 4)) continue;
    const s = (0.8 + Math.pow(r(), 3) * 5) * Math.min(1.4, 0.4 + ab / 40);
    fels(a, x, H(x, z) + s * 0.15, z, s, 0.75 + r() * 0.5, u.stein, r);
    if (s > 2) sch.push([x, z, s * 1.7, s * 1.7, s, 0]);
  }
  for (let i = 0; i < (u.turm || 0) * felsen; i++) {
    const [x, z, ab] = platz(r);
    if (ab < 45 || belegt.some(([p, q, d]) => Math.hypot(p - x, q - z) < d + 20)) continue;
    const s = 9 + r() * 9;
    saeulen(a, x, H(x, z) - 1, z, s, u.stein, r);
    sch.push([x, z, s, s, s * 1.8, 0]);
    belegt.push([x, z, s]);
  }
  a.netz();
  li.netz(leuchtM);
  wurf(sch, H);
  return belegt;
}
