/* Curling: ein End mit vier Steinen gegen einen Gegner. Bei Gleichstand ein Entscheidungsstein */
const CU = { T: 30, hog: 21.5, aus: 32.2, B: 2.4, H: 1.83, r: 0.17, mu: 0.74, dr: 0.095 }; // Mitte des Hauses, Linien, halbe Breite, Hausradius, Steinradius, Bremsung
const cuV = (p) => (p < 0.8 ? 5.5 + p * 2.05 : 7.14 + (p - 0.8) * 9.5); // Zugkraft 0 bis 1 in m/s, um das Haus herum fein abgestuft
const cuP = (v) => (v < 7.14 ? (v - 5.5) / 2.05 : 0.8 + (v - 7.14) / 9.5);
// Ein Schritt eines Steins: Reibung bremst, der Drall zieht zur Seite, umso mehr, je langsamer er wird. w = Wischen 0 bis 1
function cuLauf(s, dt, w = 0) {
  const v = Math.hypot(s.vx, s.vd);
  if (v < 0.03) {
    s.vx = s.vd = 0;
    return;
  }
  const b = (CU.mu * (1 - 0.13 * w) * dt) / v,
    c = (s.sp * CU.dr * (1 - 0.4 * w) * (1.25 - Math.min(1, v / 7)) * dt) / v;
  const x = s.vx,
    d = s.vd;
  s.vx = x * (1 - Math.min(1, b)) + d * c;
  s.vd = d * (1 - Math.min(1, b)) - x * c;
  s.x += s.vx * dt;
  s.d += s.vd * dt;
}
// Ziel und Tempo, damit ein Stein bei (x, d) liegen bleibt oder mit Überschuss dort durchläuft
function cuPlan(x, d, sp, mehr = 0) {
  let zx = x,
    v = Math.sqrt(2 * CU.mu * d);
  for (let k = 0; k < 7; k++) {
    const vv = v + mehr,
      a = Math.atan2(zx, CU.T),
      s = { x: 0, d: 0, vx: Math.sin(a) * vv, vd: Math.cos(a) * vv, sp };
    for (let i = 0; i < 1500 && (s.vx || s.vd) && !(mehr && s.d >= d); i++) cuLauf(s, 1 / 60);
    zx += x - s.x;
    if (!mehr) v += (d - s.d) * 0.1;
  }
  return { zx, v: v + mehr };
}
// Ein Zeitschritt für alle Steine: laufen, zusammenstoßen, vom Eis nehmen. knall(v) meldet einen Treffer
function cuTakt(n, dt, lauf, w, knall) {
  for (const s of n) if (s.vx || s.vd) cuLauf(s, dt, s === lauf ? w : 0);
  for (let i = 0; i < n.length; i++)
    for (let j = i + 1; j < n.length; j++) {
      const a = n[i],
        b = n[j];
      if (!a.ab || !b.ab) continue;
      const x = b.x - a.x,
        d = b.d - a.d,
        q = Math.hypot(x, d);
      if (q >= 2 * CU.r || !q) continue;
      const ux = x / q,
        ud = d / q,
        v = (a.vx - b.vx) * ux + (a.vd - b.vd) * ud,
        ue = (2 * CU.r - q) / 2;
      a.x -= ux * ue;
      a.d -= ud * ue;
      b.x += ux * ue;
      b.d += ud * ue;
      if (v <= 0) continue;
      const k = v * 0.93;
      a.vx -= ux * k;
      a.vd -= ud * k;
      b.vx += ux * k;
      b.vd += ud * k;
      if (knall) knall(v);
    }
  return n.some((s) => Math.abs(s.x) > CU.B + 0.1 || s.d > CU.aus)
    ? n.filter((s) => Math.abs(s.x) <= CU.B + 0.1 && s.d <= CU.aus)
    : n;
}
// Wert einer Lage für die Seite k: zählende Steine, dazu etwas für Nähe zur Mitte
function cuWert(n, k) {
  const l = n.map((s) => [Math.hypot(s.x, s.d - CU.T), s.k]).sort((a, b) => a[0] - b[0]);
  let z = 0;
  while (z < l.length && l[z][0] < CU.H + CU.r && l[z][1] === l[0][1]) z++;
  let w = z ? (l[0][1] === k ? z : -z) * 2 : 0;
  for (const [r, q] of l) if (r < CU.H + CU.r) w += (q === k ? 0.5 : -0.5) * (1 - r / 2.2);
  return w;
}
// Bester Stein für die Seite k: mögliche Steine vorausrechnen und vergleichen. rest: eigene Steine danach noch übrig
function cuTaktik(lage, k, rest) {
  const o = [],
    da = lage.filter((s) => s.ab);
  for (const sp of [-1, 1]) {
    for (const [x, d] of [
      [0, 0],
      [0.45, -0.3],
      [-0.45, -0.3],
    ])
      o.push([cuPlan(x, CU.T + d, sp), sp]);
    for (const s of da) if (s.k !== k && Math.hypot(s.x, s.d - CU.T) < 2.3) o.push([cuPlan(s.x, s.d, sp, 1.9), sp]);
    // Liegt man schon gut, deckt ein Stein davor ab
    const g = da.filter((s) => s.k === k && Math.hypot(s.x, s.d - CU.T) < 0.9)[0];
    if (g && rest) o.push([cuPlan(g.x, CU.T - 3.4, sp), sp, 0.7]);
  }
  let best = null;
  for (const [p, sp, plus = 0] of o) {
    const a = Math.atan2(p.zx, CU.T);
    let n = da.map((s) => ({ ...s, vx: 0, vd: 0 }));
    const s = { k, x: 0, d: 0, vx: Math.sin(a) * p.v, vd: Math.cos(a) * p.v, sp, ab: 1 };
    n.push(s);
    for (let i = 0; i < 1300 && n.some((q) => q.vx || q.vd); i++) n = cuTakt(n, 1 / 60);
    const w = cuWert(
      n.filter((q) => q !== s || q.d > CU.hog),
      k,
    );
    if (!best || w + plus > best.w) best = { ...p, sp, w: w + plus };
  }
  return best;
}
const steinG = {};
EV.curling = {
  n: 'Curling',
  lb: ['Stand', 'Steine'],
  // Knapper Sieg etwa 103 Punkte, klarer 120, Niederlage 70 bis 85
  par: 104,
  streu: 2,
  sp: [0.5, 0.5],
  unit: 'p',
  ohneRep: 1,
  laut() {
    return { rumpel: this.spd() * 0.05, kante: this.w * 0.5 };
  },
  desc: 'Ein End, vier Steine gegen einen Gegner, der letzte ist Gold wert: Auf Leicht hast du ihn, sonst entscheidet das Los. Es zählt jeder Stein, der näher an der Mitte liegt als der beste des Gegners. Sieg, Zähler und genaue Steine geben Punkte.',
  keys: [
    ['Zielen', 'Finger aufs Bild legen: links und rechts zielt, hoch oder runter ziehen gibt Kraft. Loslassen spielt den Stein'],
    ['↺ ↻', 'Drall: Der Stein zieht zum Ende hin in diese Richtung'],
    ['Wischen', 'Läuft dein Stein, reibe über das Bild: Er läuft weiter und gerader'],
  ],
  pad: ['l', 'r'],
  lab: { l: '↺', r: '↻' },
  tasten() {
    return this.ph === 'ziel' ? 'lr' : 'keine';
  },
  mapPts: () => [
    [0, 0],
    [1, 1],
  ],
  stufe: () => stufeJetzt(),
  gleit: pose({
    torso: -1.0,
    head: 0.75,
    arL: 0.5,
    arR: 1.35,
    arZ: 0.12,
    el: 0.1,
    thL: 1.75,
    thR: -0.75,
    shL: -2.05,
    shR: -0.35,
  }),
  mk() {
    return athlete({ skis: 0, poles: false, kopf: 'muetze', gesicht: 1 });
  },
  build() {
    newWorld('halle');
    W.cx = () => 0;
    W.h = () => 0;
    W.by = () => 0;
    const T0 = CU.T;
    this.halle();
    const flaeche = (x0, x1, d0, d1, y, m) =>
      grid(2, 2, (i, j) => [V(j ? x1 : x0, y, -(i ? d1 : d0)), [j * 2, ((i ? d1 : d0) - d0) / 12]], m);
    flaeche(-CU.B - 0.35, CU.B + 0.35, -5, T0 + 5, 0, iceM());
    // Haus und Linien liegen als Bild im Eis
    const haus = Object.assign(
      cv(1024, 1024, (g, w) => {
        const k = w / 2 / 1.9;
        for (const [r, c] of [
          [1.83, '#1c48d8'],
          [1.22, '#f4fbff'],
          [0.61, '#e0303a'],
          [0.17, '#f4fbff'],
        ]) {
          g.fillStyle = c;
          g.beginPath();
          g.arc(w / 2, w / 2, r * k, 0, 7);
          g.fill();
        }
      }),
      { eigen: 1 },
    );
    const hm2 = new T.Mesh(
      new T.PlaneGeometry(3.8, 3.8).rotateX(-PI / 2),
      stoff({ map: haus, transparent: true, opacity: 0.8, depthWrite: false }),
    );
    hm2.position.set(0, 0.008, -T0);
    W.g.add(hm2);
    const lin = (x0, x1, d0, d1, c) => flaeche(x0, x1, d0, d1, 0.014, eisFarbe(c, 0.8));
    lin(-CU.B, CU.B, CU.hog - 0.06, CU.hog + 0.06, 0xe0303a);
    lin(-CU.B, CU.B, 0.9, 1.02, 0xe0303a);
    lin(-CU.B, CU.B, T0 - 0.02, T0 + 0.02, 0x14264a);
    lin(-CU.B, CU.B, CU.aus - 0.32, CU.aus - 0.28, 0x14264a);
    lin(-0.02, 0.02, -3, T0 + 3, 0x14264a);
    for (const s of [-1, 1])
      grid(
        20,
        2,
        (i, j) => {
          const d = -5 + (i * (T0 + 10)) / 19;
          return [V(s * (CU.B + 0.38), j * 0.42, -d), [(-s * d) / 9, j]];
        },
        bandeM(),
      );
    grid(2, 2, (i, j) => [V((i - 0.5) * 2 * (CU.B + 0.38), j * 0.42, -T0 - 5), [(i * 5.6) / 9, j]], bandeM());
    // Steine: Granit mit farbigem Griff, je Seite eine gemeinsame Form
    const R0 = CU.r,
      pr = lathe(
        [
          [0.03, 0],
          [R0 * 0.72, 0.004],
          [R0 * 0.94, 0.035],
          [R0, 0.075],
          [R0 * 0.95, 0.118],
          [R0 * 0.72, 0.145],
          [0.03, 0.15],
        ],
        0,
        2 * PI,
        34,
      );
    for (const [k, c] of [
      ['ich', 0xe0303a],
      ['er', 0xf6c21c],
    ])
      steinG[k] = merge([
        [pr, 0x8b95a3],
        [new T.CylinderGeometry(R0 * 0.74, R0 * 0.8, 0.02, 30).translate(0, 0.148, 0), c],
        [new T.CylinderGeometry(0.018, 0.018, 0.06, 10).translate(0, 0.18, 0.05), c],
        [new T.CapsuleGeometry(0.02, 0.15, 4, 10).rotateX(PI / 2).translate(0, 0.215, 0), c],
      ]);
    // Zielhilfen: Linie und Ring
    this.zl = new T.Mesh(
      new T.PlaneGeometry(0.07, 1).rotateX(-PI / 2).translate(0, 0, -0.5),
      new T.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.75, depthWrite: false }),
    );
    this.zr = new T.Mesh(
      new T.RingGeometry(0.16, 0.24, 36).rotateX(-PI / 2),
      new T.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.95, depthWrite: false }),
    );
    for (const m of [this.zl, this.zr]) {
      m.position.y = 0.03;
      m.renderOrder = 3;
      W.g.add(m);
    }
  },
  /* Eishalle: Nachbarbahnen, Tribünen, Decke mit Trägern und Lichtbändern, Fahnen und Anzeigetafel. Farben je Ort */
  halle() {
    const [wand, decke, traeger, sitz, akzent] = {
        schaffhausen: [0xe9e1d3, 0xc49a68, 0x9a6a40, 0x2f5aa8, 0xe2303a],
        calgary: [0xdfe6ef, 0xb9c4d4, 0x7f8ca6, 0xc42a36, 0xffffff],
        vegas: [0x39306b, 0x1f1a45, 0x5b4aa0, 0x3a2f78, 0xff5fc4],
      }[(ven && ven.id) || 'schaffhausen'],
      a = new Sammler(),
      li = new Sammler(),
      L = [],
      r = mkRng(14),
      z0 = 12,
      z1 = -CU.T - 13,
      len = z0 - z1,
      zm = (z0 + z1) / 2,
      br = 21;
    // Boden, Wände, Decke
    a.kiste(br * 2, 0.1, len, 0x3b4a68, 0, -0.09, zm);
    for (const s of [-1, 1]) {
      a.kiste(0.4, 13, len, wand, s * br, 6.4, zm);
      a.kiste(0.1, 1.1, len, akzent, s * (br - 0.26), 8.6, zm);
    }
    a.kiste(br * 2, 13, 0.4, wand, 0, 6.4, z1);
    a.kiste(br * 2, 13, 0.4, wand, 0, 6.4, z0);
    a.kiste(br * 2, 0.3, len, decke, 0, 12.6, zm);
    for (let z = z0 - 5; z > z1; z -= 7) {
      // Fachwerkträger quer durch die Halle
      a.kiste(br * 2, 0.26, 0.3, traeger, 0, 10.2, z);
      a.kiste(br * 2, 0.26, 0.3, traeger, 0, 12.1, z);
      for (let x = -br; x < br; x += 3.5) {
        const m = new T.Matrix4().makeRotationZ((x / 3.5) & 1 ? 0.83 : -0.83).setPosition(x + 1.75, 11.15, z);
        a.kiste(0.16, 2.8, 0.16, traeger, 0, 0, 0, m);
      }
    }
    // Lichtbänder über den Bahnen
    for (const x of [-5.7, 0, 5.7])
      for (let z = z0 - 3; z > z1 + 2; z -= 3.5)
        li.kiste(1.5, 0.08, 2.2, x && ven && ven.id === 'vegas' ? 0xff8fd8 : 0xffffff, x, 9.9, z);
    // Nachbarbahnen mit eigenem Haus
    const nacht = ven && ven.id === 'vegas',
      eis = nacht ? 0x8f9ad0 : 0xc4d8e4;
    // In Las Vegas ist der Saal dunkel, nur das Eis strahlt
    if (nacht) {
      sprU.li.value.setHex(0x9a8fd0);
      EIS.hell.value.set(0xeceeff);
      EIS.dunkel.value.set(0xaab2ea);
    }
    for (const s of [-1, 1]) {
      a.kiste(4.9, 0.02, CU.T + 10, eis, s * 5.75, -0.02, -CU.T / 2);
      for (const [rad, f, y] of [
        [1.83, 0x5f86dc, 0],
        [1.22, eis, 0.004],
        [0.61, 0xe2707a, 0.008],
        [0.17, eis, 0.012],
      ])
        a.dazu(new T.CylinderGeometry(rad, rad, 0.012, 40).translate(s * 5.75, y, -CU.T), f);
      a.kiste(0.05, 0.014, CU.T + 6, 0x44577c, s * 5.75, 0, -CU.T / 2);
      // Ein paar Steine vom Spiel nebenan
      for (let i = 0; i < 5; i++) {
        const x = s * 5.75 + (r() - 0.5) * 3,
          z = -CU.T + (r() - 0.35) * 4;
        a.dazu(new T.CylinderGeometry(0.17, 0.17, 0.12, 16).translate(x, 0.06, z), 0x8b95a3);
        a.dazu(new T.CylinderGeometry(0.12, 0.12, 0.05, 14).translate(x, 0.14, z), i % 2 ? 0x2a62cf : 0xf0b429);
      }
      a.kiste(0.12, 0.5, CU.T + 10, 0xf2f5fa, s * 8.4, 0.2, -CU.T / 2);
      // Tribüne mit Sitzreihen
      for (let k = 0; k < 9; k++) {
        const x = s * (9.6 + k * 1.15),
          y = 0.35 + k * 0.62;
        a.kiste(1.16, y, len - 1, 0x53617f, x, y / 2, zm);
        a.kiste(0.5, 0.34, len - 3, sitz, x + s * 0.2, y + 0.17, zm);
        for (let i = 0; i < 38; i++) if (r() > 0.2) L.push([x, y - 0.12, z0 - 3 - i * 1.32 - r() * 0.4, 0.92 + r() * 0.12, 0]);
      }
    }
    for (let k = 0; k < 6; k++) {
      const z = z1 + 6.4 - k * 1.05,
        y = 0.9 + k * 0.62;
      a.kiste(17, y, 1.06, 0x53617f, 0, y / 2, z);
      for (let i = 0; i < 14; i++) if (r() > 0.2) L.push([(i - 6.5) * 1.18 + r() * 0.3, y, z, 0.94 + r() * 0.1, 0]);
    }
    crowd(L);
    // Bilder: Fahnen unter der Decke und die Tafel an der Stirnwand liegen auf einer Leinwand
    const lk = [...new Set(TEAM.map((t) => t.na))].slice(0, 8),
      bild = Object.assign(
        cv(1024, 512, (g) => {
          lk.forEach((n, i) => {
            g.imageSmoothingEnabled = false;
            g.drawImage(flag(n).c, (i % 8) * 128 + 1, 1, 126, 126);
          });
          g.imageSmoothingEnabled = true;
          g.fillStyle = '#0c1a3c';
          g.fillRect(0, 128, 1024, 384);
          g.fillStyle = '#' + new T.Color(akzent === 0xffffff ? 0xe2303a : akzent).getHexString();
          g.fillRect(0, 128, 1024, 18);
          g.fillRect(0, 494, 1024, 18);
          g.fillStyle = '#fff';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.font = 'italic 800 170px "Saira Extra Condensed","Arial Narrow",Arial';
          g.fillText('WINTER GAMES', 512, 275);
          g.font = '800 92px "Saira Extra Condensed","Arial Narrow",Arial';
          g.fillStyle = '#ffd98a';
          g.fillText('CURLING · ' + ((ven && ven.n) || 'Schaffhausen').toUpperCase(), 512, 425);
        }),
        { eigen: 1 },
      ),
      P = [],
      U = [],
      X = [],
      tafel = (x, y, z, b, h, u0, v0, u1, v1) => {
        const q = P.length / 3;
        P.push(x - b / 2, y - h / 2, z, x + b / 2, y - h / 2, z, x + b / 2, y + h / 2, z, x - b / 2, y + h / 2, z);
        U.push(u0, v1, u1, v1, u1, v0, u0, v0);
        X.push(q, q + 1, q + 2, q, q + 2, q + 3);
      };
    tafel(0, 7.9, z1 + 0.35, 11, 4.1, 0, 0.75, 1, 0);
    for (let k = 0; k < 3; k++)
      lk.forEach((_, i) =>
        tafel((i - (lk.length - 1) / 2) * 3.4, 8.7, -7 - k * 14, 2.1, 1.4, i / 8 + 0.002, 0.996, (i + 1) / 8 - 0.002, 0.754),
      );
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    g.setIndex(X);
    W.g.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: bild, side: T.DoubleSide })));
    a.netz();
    li.netz(leuchtM);
  },
  reset() {
    frei(actor);
    actor = this.mk();
    S.add(actor);
    for (const s of this.st || []) s.m.removeFromParent();
    frei(this.wi);
    frei(this.bs);
    this.geg = duell(3) || { n: 'Gegner', na: 'NOR' };
    // Der Wischer trägt immer die Farben dessen, der gerade spielt; nur für eigene Steine sichtbar
    this.wi = athlete({ skis: 0, poles: false, kopf: 'muetze', gesicht: 1 });
    const bs = new T.Mesh(
      merge([
        [new T.CylinderGeometry(0.016, 0.016, 1.35, 8).translate(0, 0.67, 0), 0x1d2f66],
        [new T.BoxGeometry(0.26, 0.06, 0.1).translate(0, 0.02, 0), 0xe2303a],
      ]),
      bakeM,
    );
    this.bs = bs;
    W.g.add(this.wi, bs);
    Object.assign(this, {
      st: [],
      stechen: 0,
      z: [0, 0],
      gen: 0,
      dran: 'er',
      ph: 'warte',
      t: 0,
      zx: 0,
      kr: 0,
      sp: 1,
      w: 0,
      lauf: null,
      done: 0,
      gn: 0,
      rest: { ich: 4, er: 4 },
      ak: 0,
      v: 0,
    });
    zug.an = zug.los = 0;
    this.stelle(0);
  },
  // Neuer Stein am Abspiel
  neu(k) {
    const m = new T.Mesh(steinG[k], bakeM);
    m.castShadow = m.receiveShadow = true;
    m.renderOrder = 2;
    W.g.add(m);
    const s = { k, m, x: 0, d: 0, vx: 0, vd: 0, sp: 1, dr: 0 };
    this.st.push(s);
    this.lauf = s;
    this.rest[k]--;
    return s;
  },
  go() {
    // Wer beginnt, hat den letzten Stein nicht
    this.erster = ueb ? 'ich' : !this.stufe() || Math.random() < 0.5 ? 'er' : 'ich';
    this.wechsel(this.erster);
    if (!ueb) say(this.erster === 'er' ? 'Du hast den letzten Stein' : `${this.geg.n} hat den letzten Stein`, 1.6);
  },
  wechsel(k) {
    this.dran = k;
    this.t = 0;
    this.w = 0;
    this.neu(k);
    camSnap = true;
    zug.an = zug.los = 0;
    this.kr = 0;
    if (k === 'ich') {
      this.ph = 'ziel';
      this.waehle(this.sp);
      say('Dein Stein', 1);
    } else {
      this.ph = 'denkt';
      say(`${this.geg.n}`, 1);
    }
    $('msg').style.color = '';
  },
  waehle(s) {
    this.sp = s;
    document.querySelector('#pad [data-k=l]').classList.toggle('gew', s < 0);
    document.querySelector('#pad [data-k=r]').classList.toggle('gew', s > 0);
  },
  spiele(zx, v, sp) {
    const a = Math.atan2(zx, CU.T),
      s = this.lauf;
    s.vx = Math.sin(a) * v;
    s.vd = Math.cos(a) * v;
    s.sp = sp;
    s.ab = 1;
    this.ph = 'lauf';
    this.t = 0;
    mdx = mdy = 0;
    burst(240, 0.5, 0.3, 'lowpass');
  },
  // Liegende Steine nach Abstand zur Mitte
  liste() {
    return this.st
      .filter((s) => s !== this.lauf || s.ab)
      .map((s) => ({ s, k: s.k, r: Math.hypot(s.x, s.d - CU.T) }))
      .filter((q) => q.r < CU.H + CU.r)
      .sort((a, b) => a.r - b.r);
  },
  zaehle() {
    const l = this.liste();
    if (!l.length) return ['', 0];
    let n = 0;
    while (n < l.length && l[n].k === l[0].k) n++;
    return [l[0].k, n];
  },
  // Entscheidungsstein: Wer näher an der Mitte liegt, gewinnt, auch außerhalb des Hauses
  naechster() {
    const r = (s) => Math.hypot(s.x, s.d - CU.T),
      l = [...this.st].sort((a, b) => r(a) - r(b));
    return l.length ? [l[0].k, 1] : ['', 0];
  },
  denke() {
    const st = this.stufe(),
      sg = [0.85, 0.36, 0.18][st],
      g = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15,
      // Je stärker der Gegner, desto öfter spielt er den besten Stein statt nur Richtung Mitte
      klug = Math.random() < [0.45, 0.85, 0.95][st],
      sp = Math.random() < 0.5 ? 1 : -1,
      p = klug ? cuTaktik(this.st, 'er', this.rest.er) : { ...cuPlan((Math.random() - 0.5) * 0.7, CU.T - 0.3, sp), sp };
    this.spiele(p.zx + g() * sg, p.v + g() * sg * 0.3, p.sp);
  },
  step(dt) {
    this.t += dt;
    const l = P.l,
      r = P.r;
    P.l = P.r = P.a = 0;
    if (this.done) {
      this.stelle(dt);
      return;
    }
    if (this.ph === 'ziel') {
      if (l || r) this.gew = 1;
      if (l) this.waehle(-1);
      if (r) this.waehle(1);
      if (zug.an) {
        // Seitlich feiner als der Finger, damit man genau zielen kann
        const br = Math.min(innerWidth, 700);
        this.zx = clamp((this.zx0 ??= this.zx) + ((zug.x - zug.x0) / br) * 5.2, -2.6, 2.6);
        this.kr = clamp((Math.abs(zug.y - zug.y0) - 12) / (Math.min(innerHeight, 640) * 0.46), 0, 1);
      } else {
        this.zx0 = null;
        if (zug.los) {
          zug.los = 0;
          if (this.kr > 0.05) {
            const g = () => ((Math.random() - 0.5) * 2 * ([0.6, 1, 1.4][this.stufe()] * gx.t)) / gx.n;
            this.spiele(this.zx + g() * 0.06, cuV(this.kr) + g() * 0.03, this.sp);
          }
          this.kr = 0;
        }
      }
    } else if (this.ph === 'denkt') {
      if (this.t > 0.55) this.denke();
    } else if (this.ph === 'lauf') {
      // Reiben: jede Fingerbewegung zählt, ohne Bewegung lässt es schnell nach
      const eig = this.dran === 'ich',
        rb = (Math.abs(mdx) + Math.abs(mdy)) * 0.0035;
      mdx = mdy = 0;
      this.w = clamp(this.w * Math.exp(-3.2 * dt) + ((eig ? rb : 0) + (eig && K.a ? 5 * dt : 0)) * gx.k ** 2, 0, 1);
      if (this.w > 0.3 && (this.gen += dt) > 0.11) {
        this.gen = 0;
        burst(2600, 0.08, 0.16 * this.w);
      }
      this.physik(dt);
      // Gegnerische Steine im Schnelldurchlauf
      if (!eig) for (let i = 0; i < 3 && this.st.some((s) => s.vx || s.vd); i++) this.physik(dt);
      if (!this.st.some((s) => s.vx || s.vd)) {
        // Zu kurz gespielte Steine kommen vom Eis
        const s = this.lauf;
        if (this.st.includes(s) && s.d < CU.hog) {
          this.weg(s);
          say('Zu kurz', 1);
        } else if (eig) {
          // Nur das Publikum reagiert, kein Urteil
          if (this.st.includes(s) && Math.hypot(s.x, s.d - CU.T) < 0.62) cheer();
        }
        this.ph = 'warte';
        this.t = 0;
      }
    } else if (this.ph === 'warte' && this.t > (this.dran === 'ich' ? 0.7 : 0.55)) {
      if (this.rest.ich + this.rest.er)
        this.wechsel(this.rest[this.dran === 'ich' ? 'er' : 'ich'] ? (this.dran === 'ich' ? 'er' : 'ich') : this.dran);
      else {
        // End vorbei: zählen
        const [k, n] = this.stechen ? this.naechster() : this.zaehle();
        if (k) this.z[k === 'ich' ? 0 : 1] += n;
        for (const q of this.liste())
          if (q.k === 'ich') this.gn = (this.gn || 0) + (q.r < 0.25 ? 6 : q.r < 0.61 ? 4 : q.r < 1.22 ? 2 : 1);
        this.ph = 'wertung';
        this.t = 0;
        this.lauf = null;
        say(k === 'ich' ? `${n} für dich!` : k ? `${n} für ${this.geg.n}` : this.stechen ? 'Unentschieden' : 'Gleichstand', 2.2);
        $('msg').style.color = k === 'ich' ? '#8dffb8' : k ? '#ffd0d0' : '';
        W.excite = k === 'ich' ? 1 : 0.4;
        k === 'ich' ? cheer() : groan();
      }
    } else if (this.ph === 'wertung' && this.t > 2.4) {
      if (this.z[0] === this.z[1] && !this.stechen) {
        this.stechen = 1;
        for (const s of this.st) s.m.removeFromParent();
        this.st = [];
        this.rest = { ich: 1, er: 1 };
        this.wechsel(this.erster);
        say('Entscheidungsstein', 1.6);
      } else {
        this.done = 1;
        const [a, b] = this.z;
        // Auch eine knappe Niederlage reicht noch fürs Mittelfeld
        finish(Math.max(0, (a > b ? 92 : a === b ? 88 : 84) + a * 5 - b * 4 + (this.gn || 0)));
      }
    }
    this.stelle(dt);
  },
  weg(s) {
    s.m.removeFromParent();
    this.st = this.st.filter((q) => q !== s);
  },
  physik(dt) {
    const alt = this.st;
    this.st = cuTakt(alt, dt, this.lauf, this.w, (v) => {
      burst(1500, 0.07, clamp(v * 0.25, 0.1, 0.7));
      burst(420, 0.12, clamp(v * 0.25, 0.1, 0.6), 'lowpass');
      buzz(20);
    });
    for (const s of this.st) s.dr += s.sp * Math.min(1.6, Math.hypot(s.vx, s.vd)) * dt * 0.8;
    for (const s of alt) if (!this.st.includes(s)) s.m.removeFromParent();
  },
  // Figuren und Steine an ihren Platz
  stelle(dt) {
    const e = dt ? 1 - Math.exp(-8 * dt) : 1;
    for (const s of this.st) {
      s.m.position.set(s.x, 0.004, -s.d);
      s.m.rotation.y = -s.dr;
    }
    const s = this.lauf,
      eig = this.dran === 'ich',
      vor = this.ph === 'ziel' || this.ph === 'denkt';
    // Der Spieler gleitet beim Abspiel ein Stück mit und bleibt dann zurück
    this.ak =
      vor || !s
        ? this.ph === 'warte'
          ? this.ak
          : 0
        : Math.min(this.ak + (s.ab ? Math.hypot(s.vx, s.vd) * 0.8 * dt * ss(3.6, 1, this.ak) : 0), 3.4);
    actor.position.set(-0.42, 0, 0.55 - this.ak);
    actor.rotation.order = 'YXZ';
    actor.rotation.set(0, 0, 0);
    actor.to(this.gleit, e);
    const wv = this.ph === 'lauf' && eig && s && s.d > 3 && s.d < CU.T + 1 && this.st.includes(s);
    this.wi.visible = this.bs.visible = !!wv;
    if (wv) {
      const q = Math.sin(this.t * 24) * this.w;
      this.wi.position.set(s.x + 0.85, 0, -s.d - 0.75);
      this.wi.rotation.set(0, 0.95, 0);
      this.wi.to(
        pose({
          torso: -0.75,
          head: 0.5,
          arL: 1.15 + q * 0.25,
          arR: 0.95 + q * 0.25,
          arZ: 0.02,
          el: 0.5,
          thL: 0.55 + Math.sin(this.t * 7) * 0.3,
          thR: 0.55 - Math.sin(this.t * 7) * 0.3,
          sh: -0.75,
        }),
        e,
      );
      this.bs.position.set(s.x + q * 0.16, 0.01, -s.d - 0.42);
      this.bs.rotation.set(-0.12, 0.2, -0.62);
    }
    const z = this.ph === 'ziel';
    this.zl.visible = this.zr.visible = z;
    if (z) {
      const a = Math.atan2(this.zx, CU.T);
      this.zl.rotation.y = -a;
      this.zl.scale.z = CU.T / Math.cos(a);
      this.zr.position.set(this.zx, 0.03, -CU.T);
    }
  },
  fokus() {
    const s = this.lauf;
    return s && s.ab ? s.m.position : s ? V(0, 0, -0.5) : V(0, 0, -CU.T);
  },
  cam(dt) {
    const s = this.lauf;
    let p, l, f;
    if (this.ph === 'ziel' || this.ph === 'denkt' || !s || this.ph === 'count') {
      if (this.ph === 'wertung' || (!s && this.st.length)) {
        p = V(0, 6.2, -CU.T + 3.6);
        l = V(0, 0, -CU.T - 0.1);
        f = 46;
      } else {
        p = V(0.75, 2.7, 5.6);
        l = V(this.zx * 0.2, 0.75, -8.5);
        f = 37;
      }
    } else {
      const d = Math.min(s.d, CU.T),
        k = ss(17, 27, s.d);
      p = V(mix(s.x * 0.6, 0, k), mix(2.1, 5.2, k), -d + mix(4.4, 3.6, k));
      l = V(mix(s.x, 0, k * 0.7), 0, -d - mix(5, 0.7, k));
      f = mix(48, 50, k);
    }
    const e = camSnap ? 1 : 1 - Math.exp(-5 * dt);
    this.cl ??= V();
    C.position.lerp(p, e);
    this.cl.lerp(l, e);
    C.up.set(0, 1, 0);
    C.lookAt(this.cl);
    C.fov = camSnap ? f : mix(C.fov, f, e);
    C.updateProjectionMatrix();
    camSnap = false;
  },
  // Lupe aufs Haus statt der Streckenkarte
  karte() {
    const c = $('mapC'),
      g = c.getContext('2d'),
      k = 82,
      X = (x) => 225 + x * k,
      Y = (d) => 690 - (d - 24.2) * k;
    if (c.width !== 450) {
      c.width = 450;
      c.height = 690;
    }
    $('mk').style.display = 'none';
    // drawMap der anderen Disziplinen lässt eine Vergrößerung zurück
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, 450, 690);
    g.fillStyle = '#d6eef8';
    g.fillRect(X(-CU.B), 0, 2 * CU.B * k, 690);
    for (const [r, q] of [
      [1.83, '#2c5be0'],
      [1.22, '#f4fbff'],
      [0.61, '#e0303a'],
      [0.17, '#f4fbff'],
    ]) {
      g.fillStyle = q;
      g.beginPath();
      g.arc(X(0), Y(CU.T), r * k, 0, 7);
      g.fill();
    }
    g.fillStyle = 'rgba(20,38,74,.5)';
    g.fillRect(X(-CU.B), Y(CU.T) - 1, 2 * CU.B * k, 2);
    g.fillRect(X(0) - 1, 0, 2, 690);
    for (const s of this.st) {
      if (s.d < 23.8) continue;
      g.fillStyle = s.k === 'ich' ? '#ff2f3c' : '#ffc81e';
      g.strokeStyle = '#14203c';
      g.lineWidth = 7;
      g.beginPath();
      g.arc(X(s.x), Y(s.d), CU.r * k * 1.25, 0, 7);
      g.stroke();
      g.fill();
    }
    if (this.ph === 'ziel') {
      g.strokeStyle = '#111c36';
      g.lineWidth = 5;
      const x = X(this.zx),
        y = Y(CU.T);
      g.beginPath();
      g.moveTo(x - 24, y);
      g.lineTo(x + 24, y);
      g.moveTo(x, y - 24);
      g.lineTo(x, y + 24);
      g.stroke();
      // Leicht: Vorschau, wo der Stein ohne Wischen liegen bliebe
      if (this.stufe() === 0 && this.kr > 0.05) {
        const a = Math.atan2(this.zx, CU.T),
          v = cuV(this.kr),
          s = { x: 0, d: 0, vx: Math.sin(a) * v, vd: Math.cos(a) * v, sp: this.sp };
        for (let i = 0; i < 900 && (s.vx || s.vd); i++) cuLauf(s, 1 / 60);
        g.setLineDash([12, 9]);
        g.beginPath();
        g.arc(X(s.x), Y(s.d), CU.r * k * 1.3, 0, 7);
        g.stroke();
        g.setLineDash([]);
      }
    }
  },
  spd() {
    const s = this.lauf;
    return s ? Math.hypot(s.vx, s.vd) : 0;
  },
  hud() {
    const s = this.lauf;
    if (this.ph === 'ziel')
      meter(
        // Profis bekommen keine Hilfe: Das Gefühl für die Länge muss man sich holen
        !this.kr ? 'Finger aufs Bild und ziehen' : this.stufe() > 1 ? 'Kraft' : 'Kraft · grün = im Haus',
        this.kr,
        this.stufe() > 1 ? 0 : cuP(Math.sqrt(2 * CU.mu * (CU.T - 1.6))),
        this.stufe() > 1 ? 0 : cuP(Math.sqrt(2 * CU.mu * (CU.T + 1.6))),
      );
    else if (this.ph === 'lauf' && this.dran === 'ich' && s && this.st.includes(s)) {
      // Wo der Stein liegen bliebe, wenn man jetzt aufhört zu wischen
      const e = s.d + (s.vx ** 2 + s.vd ** 2) / (2 * CU.mu),
        q = (d) => (d - 24) / 10;
      meter(this.w > 0.3 ? 'Wischen!' : 'Reiben = läuft weiter', q(e), q(CU.T - 1.4), q(CU.T + 1.4));
    } else meter();
    return [
      `${this.z[0]} : ${this.z[1]}`,
      `${this.stechen ? 'Entscheidungsstein' : this.erster === 'er' ? 'Letzter Stein: du' : `Letzter Stein: ${this.geg.n}`}`,
      `${this.rest.ich} : ${this.rest.er}`,
      this.ph === 'denkt' || (this.ph === 'lauf' && this.dran === 'er') ? 'Gegner spielt' : '',
    ];
  },
  bot() {
    if (this.ph !== 'ziel' || this.t < 0.4) return;
    const p = cuTaktik(this.st, 'ich', this.rest.ich);
    this.waehle(p.sp);
    this.spiele(p.zx, p.v, p.sp);
  },
};
