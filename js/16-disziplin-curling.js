/* Curling: zwei Ends mit je vier Steinen gegen einen Gegner */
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
  // Unter dem Autopiloten (etwa 125), damit ein gewonnenes Spiel für eine Medaille reicht
  par: 104,
  sp: [0.5, 0.5],
  unit: 'p',
  ohneRep: 1,
  laut() {
    return { rumpel: this.spd() * 0.05, kante: this.w * 0.5 };
  },
  desc: 'Zwei Ends mit je vier Steinen gegen einen Gegner. Es zählt jeder Stein, der näher an der Mitte liegt als der beste des Gegners. Sieg, Zähler und genaue Steine geben Punkte.',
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
    newWorld('gold');
    W.cx = () => 0;
    W.h = () => 0;
    W.by = () => 0;
    const T0 = CU.T;
    // Umland: flach, zum Rand hin ansteigend
    const h = (x, d) => {
      const o = Math.max(0, Math.hypot(Math.max(0, Math.abs(x) - 14), Math.max(0, Math.abs(d - 14) - 34)) - 6);
      return -0.12 + o * 0.12 + o * o * 0.0007;
    };
    grid(
      23,
      23,
      (i, j) => {
        const x = (j - 11) * 24,
          d = (i - 11) * 24 + 14;
        return [V(x, h(x, d), -d), null, [1, 1, 1]];
      },
      snowM(),
    );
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
    // Tribünen
    const r = mkRng(14),
      l = [];
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const b = box(1.2, 0.5 + k * 0.5, T0 + 8, mat(0x33425f));
        b.position.set(s * (6.4 + k * 1.2), (0.5 + k * 0.5) / 2 - 0.1, -T0 / 2 - 1);
        W.g.add(b);
        for (let i = 0; i < 34; i++) {
          if (r() < 0.2) continue;
          l.push([s * (6.4 + k * 1.2), 0.4 + k * 0.5, 2 - i * 1.08 - r() * 0.5, 0.92 + r() * 0.12, 0]);
        }
      }
    for (let i = 0; i < 30; i++) l.push([(r() - 0.5) * 16, 0, -T0 - 7 - r() * 3, 0.95 + r() * 0.1, 0]);
    crowd(l);
    const t = [];
    for (let i = 0; i < 900; i++) {
      const a = r() * 2 * PI,
        q = 34 + Math.pow(r(), 1.4) * 170,
        x = Math.cos(a) * q,
        d = 14 + Math.sin(a) * (q + 24);
      if (Math.abs(x) < 16 && d > -30 && d < 60) continue;
      t.push([x, h(x, d) - 0.3, -d, 0.8 + r() * 0.9, 0, 1]);
    }
    inst(0, t);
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
        [new T.CylinderGeometry(0.014, 0.014, 1.35, 8).translate(0, 0.67, 0), 0xe8edf4],
        [new T.BoxGeometry(0.24, 0.05, 0.09).translate(0, 0.02, 0), 0x222b45],
      ]),
      bakeM,
    );
    this.bs = bs;
    W.g.add(this.wi, bs);
    Object.assign(this, {
      st: [],
      end: 1,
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
    this.wechsel(ueb ? 'ich' : 'er');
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
  denke() {
    const st = this.stufe(),
      sg = [0.95, 0.5, 0.36][st],
      g = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15,
      // Je stärker der Gegner, desto öfter spielt er den besten Stein statt nur Richtung Mitte
      klug = Math.random() < [0.4, 0.8, 0.95][st],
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
      if (this.t > 1.1) this.denke();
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
      // Gegnerische Steine im Zeitraffer
      if (!eig) this.physik(dt);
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
    } else if (this.ph === 'warte' && this.t > 1.2) {
      if (this.rest.ich + this.rest.er)
        this.wechsel(this.rest[this.dran === 'ich' ? 'er' : 'ich'] ? (this.dran === 'ich' ? 'er' : 'ich') : this.dran);
      else {
        // End vorbei: zählen
        const [k, n] = this.zaehle();
        if (k) this.z[k === 'ich' ? 0 : 1] += n;
        for (const q of this.liste())
          if (q.k === 'ich') this.gn = (this.gn || 0) + (q.r < 0.25 ? 6 : q.r < 0.61 ? 4 : q.r < 1.22 ? 2 : 1);
        this.ph = 'wertung';
        this.t = 0;
        this.lauf = null;
        this.erster = k === 'er' ? 'er' : 'ich';
        say(k === 'ich' ? `${n} für dich!` : k ? `${n} für ${this.geg.n}` : 'Kein Zähler', 2.6);
        $('msg').style.color = k === 'ich' ? '#8dffb8' : k ? '#ffd0d0' : '';
        W.excite = k === 'ich' ? 1 : 0.4;
        k === 'ich' ? cheer() : groan();
      }
    } else if (this.ph === 'wertung' && this.t > 3.2) {
      if (this.end < 2) {
        this.end++;
        for (const s of this.st) s.m.removeFromParent();
        this.st = [];
        this.rest = { ich: 4, er: 4 };
        this.wechsel(this.erster);
      } else {
        this.done = 1;
        const [a, b] = this.z;
        finish(Math.max(0, 40 + (a > b ? 50 : a === b ? 25 : 0) + a * 6 - b * 4 + (this.gn || 0)));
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
        l = V(this.zx * 0.2, 0, -7.5);
        f = 32;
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
      `${this.end}. End gegen ${this.geg.n}`,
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
