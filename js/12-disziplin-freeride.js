/* Freeride: offener Berg, freie Linie. Felskanten, Rinnen und Tricks geben Punkte */
// Drei Größen von Felskanten. h Höhe, b halbe Breite, c Farbe von Fahnen und Markierung im Schnee
const KANTE = [
  { n: 'Blau', h: 3, b: 10, c: 0x1c5cf0 },
  { n: 'Rot', h: 5.5, b: 8, c: 0xe4222d },
  { n: 'Schwarz', h: 9, b: 6.5, c: 0x141a2c },
];
EV.freeride = {
  ...PISTE,
  n: 'Freeride',
  lb: ['Punkte', 'Tempo'],
  unit: 'p',
  geg: 1,
  par: 193,
  streu: 2.8,
  sp: null,
  desc: 'Kein Tor, keine Piste: Du suchst dir selbst den Weg nach unten. Punkte gibt es für Felskanten, Tricks, enge Rinnen und flüssiges Fahren. Wiederholte Tricks zählen halb.',
  keys: [
    ['Linie', 'Fahnen zeigen Kanten: Blau klein, Rot mittel, Schwarz riesig. Je höher, desto mehr Punkte'],
    ['Am Boden', '◀ ▶ lenken, Hocke für Tempo. Felsen und Bäumen ausweichen'],
    ['In der Luft', 'Neu drücken und halten: ◀ ▶ Spin, rechts Salto, zusammen Cork'],
    ['Loslassen', 'Wenn die Nadel im grünen Feld ist, dann landest du sauber'],
  ],
  pad: ['l', 'r', 'u', 'd'],
  lab: { u: 'Hocke', d: 'Bremse' },
  neig: 1,
  tasteU() {
    return this.luft ? 'Salto' : 'Hocke';
  },
  L: 620,
  // Sekunden vor dem Start: Zeit, sich im Überblick eine Linie auszusuchen
  vorlauf: 6,
  gef: 0.62,
  // halbe Breite des Hangs
  hb: 58,
  nz: 64,
  wende: 0.95,
  mitte: 0.35,
  // Tiefschnee bremst: aufrecht und in der Hocke
  tief: [0.0165, 0.0115],
  gw: () => EV.pipe.gw(),
  hw: () => EV.pipe.hw(),
  /* ── Der Berg ── */
  // Höhe über dem glatten Hang: Kuppen und Rampen vor den Felskanten
  form(x, d) {
    let h = (fbm(x * 0.017 + 7, d * 0.017) - 0.5) * 9 * ss(-10, 50, d) * (1 - ss(this.L - 50, this.L, d));
    for (const f of this.ka) {
      const u = Math.abs(x - f.x);
      if (u < f.b + 6 && d > f.d - 28 && d <= f.d + 0.01) h += f.h * (1 - ss(f.b, f.b + 6, u)) * ss(f.d - 28, f.d, d);
    }
    return h;
  },
  build() {
    newWorld('tag');
    const L = this.L,
      r = mkRng(17 + (ven ? ven.nr * 13 : 0)),
      SX = [-420, -280, -190, -140, -105, -84, -72],
      vor = 60,
      nach = 420;
    this.mx = 0;
    // Reihen von Kanten: in jeder Reihe eine blaue, eine rote und eine schwarze, dazwischen freie Fahrt
    this.ka = [];
    this.ri = [];
    // Unter jeder Kante liegt in der nächsten Reihe die nächstgrößere, unter Schwarz wieder Blau.
    // Wer geradeaus fährt, bekommt also selten eine große: Die Linie muss die Seite wechseln
    let folge = r() < 0.5 ? [2, 0, 1] : [1, 0, 2];
    this.reihen = Math.floor((L - 110) / 84);
    for (let i = 0; i < this.reihen; i++) {
      if (i) folge = folge.map((k) => (k + 1) % 3);
      folge.forEach((k, j) => {
        const K0 = KANTE[k];
        this.ka.push({
          k,
          i,
          h: K0.h * this.hoch * (0.92 + r() * 0.16),
          b: K0.b,
          x: Math.round((j - 1) * 36 + (r() - 0.5) * 11),
          d: Math.round((92 + i * 84 + (r() - 0.5) * 20) / 2) * 2,
        });
      });
      // Nach jeder zweiten Reihe eine enge Rinne zwischen Felsen
      if (i % 2 && i < this.reihen - 1) this.ri.push({ x: Math.round((r() - 0.5) * 70), d: 92 + i * 84 + 32, l: 26, b: 4.4 });
    }
    for (let s = 0; s <= 58; s++) SX.push(-58 * 1.1 + s * 2.2);
    SX.push(72, 84, 105, 140, 190, 280, 420);
    const sl = (d) =>
        d < 0 ? 0.12 : mix(mix(0.3, this.gef + 0.06 * Math.sin(d / 60), ss(0, 40, d)), 0.02, ss(L - 20, L + 90, d)),
      Y = [0];
    for (let i = 1; i <= L + vor + nach; i++) Y[i] = Y[i - 1] - sl(i - 0.5 - vor);
    const y0 = Y[vor];
    W.by = (d) => {
      const q = clamp(d + vor, 0, Y.length - 1.01),
        i = q | 0;
      return mix(Y[i], Y[i + 1], q - i) - y0;
    };
    // Die Physik fährt genau auf dem gezeichneten Netz
    const nR = (L + vor + nach) / 2 + 1,
      nS = SX.length,
      N = new Float32Array(nR * nS);
    for (let i = 0; i < nR; i++) {
      const d = i * 2 - vor;
      for (let j = 0; j < nS; j++) {
        const o = Math.max(0, Math.abs(SX[j]) - 62);
        N[i * nS + j] =
          W.by(d) +
          this.form(SX[j], d) +
          o * 0.34 +
          o * o * 0.0006 +
          (fbm(SX[j] * 0.045, d * 0.045) - 0.35) * Math.min(o / 14, 1) * 9;
      }
    }
    W.cx = () => this.mx;
    W.h = (x, z) => {
      const q = clamp((vor - z) / 2, 0, nR - 1.001),
        i = q | 0,
        u = clamp(x, -419.9, 419.9);
      let j;
      if (Math.abs(u) < 63.8) j = 7 + Math.floor((u + 63.8) / 2.2);
      else for (j = 0; SX[j + 1] < u; j++);
      const f = q - i,
        g = (u - SX[j]) / (SX[j + 1] - SX[j]),
        a = i * nS + j;
      return mix(mix(N[a], N[a + 1], g), mix(N[a + nS], N[a + nS + 1], g), f);
    };
    grid(nR, nS, (i, j) => [V(SX[j], N[i * nS + j], vor - i * 2)], snowM(0));
    this.felsen(r);
    this.wald(r);
    arch(0, W.h(0, -L), -L, 26, 'ZIEL', 0xe4222d);
    arch(0, W.h(0, 2), 2, 9, 'START', 0x1238b4);
    fansAlong(L - 6, L + 50, 17, 380);
  },
  // Felsen in einem einzigen Netz, dazu Fahnen und Farbmarkierung an jeder Kante
  felsen(r) {
    const l = [],
      G0 = [0x46536f, 0x55637f, 0x3a4660];
    this.ob = [];
    const fels = (x, y, z, a, b, c, kappe = 1) => {
      const g = (s) =>
        new T.DodecahedronGeometry(1, 0)
          .rotateY(r() * 6)
          .rotateX(r() * 0.6)
          .scale(a * s, b * s, c * s);
      l.push([g(1).translate(x, y, z), G0[(r() * 3) | 0]]);
      if (kappe) l.push([g(0.8).translate(x, y + b * 0.34, z), 0xf4f9ff]);
    };
    const block = (x, d, s) => {
      fels(x, W.h(x, -d) + s * 0.35, -d, s, s * 1.15, s);
      this.ob.push({ x, d, r: s * 0.85 });
    };
    for (const f of this.ka) {
      const C0 = KANTE[f.k].c;
      // Felswand unter der Kante
      for (let x = f.x - f.b - 1; x <= f.x + f.b + 1; x += 1.9) {
        const o = W.h(x, -f.d),
          u = W.h(x, -f.d - 2.2),
          h = o - u;
        if (h > 1.2) fels(x, u + h * 0.42, -f.d - 0.9, 1.5, h * 0.52, 0.9, 0);
      }
      for (const s of [-1, 1]) {
        const x = f.x + s * (f.b + 0.5),
          y = W.h(x, -f.d + 1);
        l.push([new T.CylinderGeometry(0.06, 0.06, 4.4, 6).translate(x, y + 2, -f.d + 1), 0xe8edf5]);
        l.push([new T.BoxGeometry(2.1, 1.3, 0.05).translate(x - s * 1.08, y + 3.5, -f.d + 1), C0]);
        block(f.x + s * (f.b + 6.5 + r() * 2), f.d + 2 + r() * 4, 1.5 + r() * 0.9);
      }
      ribbon(f.d - 4, f.d - 0.5, (d, j) => [f.x + (j - 0.5) * 2 * (f.b - 0.6), 0.06], C0, 1);
    }
    // Felsriegel unter den schwarzen Kanten: Nach der Landung muss man sich entscheiden, links oder rechts
    for (const f of this.ka)
      if (f.k === 2 && f.d + 60 < this.L - 40) for (const s of [-1, 1]) block(f.x + s * 1.7, f.d + 55 + r() * 2, 1.5 + r() * 0.4);
    for (const q of this.ri)
      for (let d = q.d; d <= q.d + q.l; d += 3.1)
        for (const s of [-1, 1]) block(q.x + s * (q.b + 1.6 + r() * 0.5), d, 1.7 + r() * 0.8);
    // Einzelne Felsen im Hang, nie in Anlauf oder Landung einer Kante
    for (let n = 0, i = 0; i < this.brocken && n < 900; n++) {
      const x = (r() - 0.5) * 112,
        d = 50 + r() * (this.L - 110);
      if (!this.frei0(x, d, 5)) continue;
      block(x, d, 0.9 + r() * 1.2);
      i++;
    }
    // Große Felsen an den Flanken, nur fürs Auge
    for (let i = 0; i < 70; i++) {
      const x = (r() < 0.5 ? -1 : 1) * (68 + r() * 60),
        d = r() * (this.L + 60),
        s = 2.5 + r() * 5;
      fels(x, W.h(x, -d) + s * 0.2, -d, s * 1.3, s * 0.9, s);
    }
    const m = new T.Mesh(merge(l), bakeM);
    m.frustumCulled = false;
    W.g.add(m);
  },
  // Ist hier Platz für ein Hindernis?
  frei0(x, d, w) {
    return (
      !this.ka.some((f) => Math.abs(x - f.x) < f.b + w && d > f.d - 42 && d < f.d + 48) &&
      !this.ri.some((q) => Math.abs(x - q.x) < q.b + w + 2 && d > q.d - 26 && d < q.d + q.l + 14)
    );
  },
  wald(r) {
    const l = [],
      L = this.L;
    // Wenige Bäume im unteren Teil des Hangs, dichter Wald an den Seiten
    for (let n = 0, i = 0; i < this.baeume && n < 900; n++) {
      const x = (r() - 0.5) * 118,
        d = L * 0.45 + r() * L * 0.48;
      if (!this.frei0(x, d, 4) || this.ob.some((o) => Math.hypot(o.x - x, o.d - d) < 5)) continue;
      l.push([x, W.h(x, -d) - 0.3, -d, 0.7 + r() * 0.5, 0, 1]);
      this.ob.push({ x, d, r: 0.6, baum: 1 });
      i++;
    }
    for (let i = 0; i < 3600 && l.length < 1300; i++) {
      const d = r() * (L + 380) - 30,
        s = r() < 0.5 ? -1 : 1,
        x = s * (67 + Math.pow(r(), 1.7) * 210);
      if (d < L * 0.3 && r() < 0.8) continue;
      if (fbm(d * 0.02 + s * 9, Math.abs(x) * 0.03) < 0.4) continue;
      l.push([x, W.h(x, -d) - 0.3, -d, 0.8 + r() * 1.1, 0, 0.9 + r() * 0.5]);
    }
    inst(treeG, l);
    this.ob.sort((a, b) => a.d - b.d);
  },
  /* ── Linien der Gegner ── */
  spuren() {
    for (const s of this.sm || []) frei(s);
    this.sm = [];
    // Die drei Besten: Je mehr Punkte, desto größere Kanten
    this.li = rivals.slice(0, 3).map((o, n) => {
      const q = [[0, 0]];
      let x = 0;
      for (let i = 0; i < this.reihen; i++) {
        const l = this.ka.filter((f) => f.i === i),
          w = (f) => f.k * (1.5 - n * 0.55) - Math.abs(f.x - x) * 0.028 + hash(i * 7 + n, f.k) * 0.9;
        const f = l.reduce((a, b) => (w(b) > w(a) ? b : a));
        q.push([f.x + (n - 1) * 1.6, f.d - 24], [f.x + (n - 1) * 1.6, f.d + 26]);
        x = f.x;
      }
      q.push([(n - 1) * 3, this.L + 20]);
      return { o, q };
    });
    for (const { q } of this.li) {
      const x = (d) => {
        let i = 0;
        while (i < q.length - 2 && q[i + 1][1] < d) i++;
        return mix(q[i][0], q[i + 1][0], ss(q[i][1], q[i + 1][1], d));
      };
      const vorher = W.g.children.length,
        m = ribbon(4, this.L + 18, (d, j) => [x(d) + (j - 0.5) * 0.2, 0.05], 0xc2d7ec, 2);
      if (W.g.children.length > vorher) this.sm.push(m);
    }
  },
  mapPts() {
    return [
      [0, 0],
      [0.01, this.L],
    ];
  },
  // Eigene Karte: unten der Start, oben das Ziel, links und rechts wie im Bild
  karte() {
    const c = $('mapC'),
      w = 300,
      h = 460,
      px = (x) => w / 2 + (x / 62) * (w / 2 - 14),
      py = (d) => h - 26 - (d / this.L) * (h - 52);
    $('mk').style.display = 'none';
    if (!this.kb) {
      const b = (this.kb = document.createElement('canvas'));
      b.width = w;
      b.height = h;
      const g = b.getContext('2d');
      g.fillStyle = '#eaf4fc';
      g.beginPath();
      g.roundRect(0, 0, w, h, 14);
      g.fill();
      g.lineCap = g.lineJoin = 'round';
      for (const o of this.ob) {
        g.fillStyle = o.baum ? '#1f5a5e' : '#7d8aa6';
        g.beginPath();
        g.arc(px(o.x), py(o.d), o.baum ? 4 : 3 + o.r * 1.4, 0, 7);
        g.fill();
      }
      for (const { o, q } of this.li) {
        const t = TEAM.find((x) => x.n === o.n);
        g.strokeStyle = '#' + (t ? t.f[0] : 0x88aacc).toString(16).padStart(6, '0');
        g.globalAlpha = 0.55;
        g.lineWidth = 5;
        g.beginPath();
        for (const [x, d] of q) g.lineTo(px(x), py(Math.min(d, this.L)));
        g.stroke();
      }
      g.globalAlpha = 1;
      for (const f of this.ka) {
        g.strokeStyle = '#' + KANTE[f.k].c.toString(16).padStart(6, '0');
        g.lineWidth = 11;
        g.beginPath();
        g.moveTo(px(f.x - f.b), py(f.d));
        g.lineTo(px(f.x + f.b), py(f.d));
        g.stroke();
      }
      g.fillStyle = '#e4222d';
      g.fillRect(px(-14), 12, px(14) - px(-14), 8);
    }
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    const g = c.getContext('2d');
    g.clearRect(0, 0, w, h);
    g.drawImage(this.kb, 0, 0);
    if (this.weg.length > 1) {
      g.strokeStyle = '#ff3b46';
      g.lineWidth = 6;
      g.lineJoin = 'round';
      g.beginPath();
      for (const [x, d] of this.weg) g.lineTo(px(x), py(d));
      g.stroke();
    }
    g.fillStyle = '#fff';
    g.strokeStyle = '#ff3b46';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(px(this.x), py(Math.min(this.d, this.L)), 12, 0, 7);
    g.fill();
    g.stroke();
  },
  /* ── Fahren ── */
  reset() {
    this.mx = 0;
    this.gates = [];
    PISTE.reset.call(this);
    Object.assign(this, {
      si: 2, // keine Zwischenzeiten
      luft: null,
      seg: [],
      frisch: {},
      leer: 0,
      t: 0,
      T: 0,
      pkt: 0,
      gem: {},
      prot: [],
      weg: [[0, 0]],
      stuerze: 0,
      immun: 0,
      nr: 0,
      oi: 0,
      lu: 0,
      zeit: 0,
      gr: 0,
      kb: null,
      rlauf: (this.rlauf || 0) + 1,
    });
    this.spuren();
  },
  go() {
    this.v = 7;
    puff(actor.position, 0, 1, 0, 10);
  },
  // Welche Drehung die im Flug neu gedrückten Tasten bedeuten
  taste() {
    const f = this.frisch;
    return f.u && (f.l || f.r) ? 'k' : f.u ? 'f' : f.l || f.r ? 's' : null;
  },
  los(s) {
    EV.pipe.los.call(this, s);
  },
  passt: (E, s) => EV.pipe.passt(E, s),
  // Zeit bis zur Landung aus Flugbahn und Gelände
  flug() {
    const sx = Math.sin(this.hd) * this.v,
      sd = Math.cos(this.hd) * this.v;
    let t = 0;
    while (t < 4) {
      t += 0.04;
      if (this.y + this.vy * t - (G * t * t) / 2 <= W.h(this.x + sx * t, -this.d - sd * t)) break;
    }
    return t;
  },
  ab(f) {
    this.luft = f || { k: -1, h: 0 };
    this.t = 0;
    this.T = this.flug();
    this.seg = [];
    this.frisch = {};
    this.leer = 0;
    this.gr = 0;
    this.nr++;
    this.tn = 0;
    this.max = 0;
    if (f) {
      puff(actor.position, 0, 2, 0, 14, 2);
      burst(700, 0.25, 0.35);
      buzz(20);
    }
    if (ueb) lupe(4, 0.5);
  },
  step(dt) {
    this.zeit += dt;
    this.immun = Math.max(0, this.immun - dt);
    const vorher = this.d,
      alt = { ...K };
    // In der Luft drehen die Tasten den Körper, nicht die Richtung
    if (this.luft) {
      for (const k of ['l', 'r', 'u']) {
        if (P[k]) this.frisch[k] = 1;
        if (!K[k]) this.frisch[k] = 0;
      }
      this.t += dt;
      if (++this.tn % 10 === 0) this.T = this.t + this.flug();
      this.max = Math.max(this.max, this.y - W.h(this.x, -this.d));
      EV.pipe.dreh.call(this, dt);
      const s = this.seg.at(-1);
      if (s && s.k === 's' && !s.r) s.r = this.frisch.r ? -1 : 1;
      this.gr = mix(this.gr, (!s || (s.fest && s.g)) && this.t > 0.25 && this.T - this.t > 0.25 ? 1 : 0, 1 - Math.exp(-10 * dt));
      K.l = K.r = K.u = K.d = 0;
    }
    for (const k in P) P[k] = 0;
    this.dk = this.luft ? [0.002, 0.002] : this.tief;
    this.mx = this.fall > 0 ? this.x : 0;
    PISTE.step.call(this, dt);
    Object.assign(K, alt);
    if (this.fall > 0) {
      this.luft = null;
      this.seg = [];
      return;
    }
    // Am Rand des Hangs geht es nicht weiter
    if (Math.abs(this.x) > 59) {
      this.x = Math.sign(this.x) * 59;
      if (this.hd * this.x > 0) this.hd *= Math.exp(-6 * dt);
    }
    if (this.done) {
      this.luft = null;
      return;
    }
    if (!this.luft) {
      const f = this.ka.find((q) => vorher < q.d - 0.2 && this.d >= q.d - 0.2 && Math.abs(this.x - q.x) < q.b + 5);
      if (f) this.ab(f);
      else if (this.air > 0.12 && this.flug() > 0.55) this.ab(null);
    } else if (!this.air && this.t > 0.18) this.lande();
    this.hindernis();
    this.rinne();
    const w = this.weg.at(-1);
    if (this.d - w[1] > 6) this.weg.push([this.x, this.d]);
  },
  sturz(txt) {
    this.fall = 1.7;
    this.immun = 3;
    this.stuerze++;
    this.v *= 0.55;
    this.luft = null;
    this.seg = [];
    this.y = W.h(this.x, -this.d);
    say(txt, 1.2);
    $('msg').style.color = '#ffd0d0';
    groan();
    buzz([60, 40, 80]);
    burst(260, 0.5, 0.7, 'lowpass');
    puff(actor.position, 0, 3, 0, 40, 4);
  },
  hindernis() {
    const l = this.ob;
    while (this.oi < l.length && l[this.oi].d < this.d - 4) this.oi++;
    if (this.immun || this.y - W.h(this.x, -this.d) > 1.6) return;
    for (let i = this.oi; i < l.length && l[i].d < this.d + 3; i++)
      if (Math.hypot(l[i].x - this.x, l[i].d - this.d) < l[i].r + 0.3) {
        this.sturz(l[i].baum ? 'Baum!' : 'Fels!');
        return;
      }
  },
  rinne() {
    for (const q of this.ri) {
      if (q.lauf !== this.rlauf) Object.assign(q, { lauf: this.rlauf, an: 0, da: 0 });
      const drin = Math.abs(this.x - q.x) < q.b + 1;
      if (!q.an && this.d > q.d && this.d < q.d + 5 && drin) q.an = 1;
      if (q.an === 1 && !drin && this.d < q.d + q.l) q.an = 2;
      if (q.an === 1 && this.d > q.d + q.l) {
        q.an = 3;
        this.gut('Rinne', 10);
        this.prot.push([
          ['Stelle', 'Rinne'],
          ['Trick', 'schnurgerade durch'],
          ['Flug', '–'],
          ['Landung', '–'],
          ['Punkte', '10,0'],
        ]);
      }
    }
  },
  gut(n, p) {
    this.pkt += p;
    say(`${n}  +${de(p, 1)}`, 1.5);
    $('msg').style.color = '#8dffb8';
    tone(980, 0.12, 0.14, 'triangle');
  },
  lande() {
    const a = this.seg.at(-1);
    if (a && !a.fest) this.los(a);
    const f = this.luft,
      g = Math.min(2, ...this.seg.map((s) => s.g)),
      zahl = {};
    let grad = 0;
    for (const s of this.seg)
      if (s.z) {
        zahl[s.k] = (zahl[s.k] || 0) + s.z;
        grad += s.z * 360;
      }
    const ar = Object.keys(zahl),
      zz = ['', '', 'Double ', 'Triple '],
      trick = !ar.length
        ? ''
        : ar.length > 1
          ? `Kombi ${grad}`
          : ar[0] === 's'
            ? `Spin ${grad}`
            : ar[0] === 'f'
              ? `${zz[zahl.f] || ''}Backflip`
              : `${zz[zahl.k] || ''}Cork ${grad}`,
      dreh = ar.reduce((s, k) => s + TRICK[k].P[Math.min(zahl[k], TRICK[k].P.length - 1)], 0),
      weite = Math.min(this.t, 2.3) * 8 * (0.6 + f.h * 0.1),
      wdh = trick && this.gem[trick];
    // Kleine Hüpfer ohne Trick zählen nicht
    // Sprünge neben den Kanten zählen deutlich weniger
    const p = g
        ? (f.k < 0 ? (trick ? 0.6 : 0) : [0.7, 1, 1.35][f.k]) * (weite + dreh * (wdh ? 0.5 : 1)) * (g === 2 ? 1 : 0.6)
        : 0,
      n = [f.k >= 0 ? KANTE[f.k].n : '', trick || (f.k >= 0 ? 'Straight Air' : '')].filter(Boolean).join(': ');
    if (n)
      this.prot.push([
        ['Stelle', f.k >= 0 ? `Kante ${KANTE[f.k].n}` : 'Buckel'],
        ['Trick', (trick || 'Straight Air') + (wdh ? ' (wiederholt)' : '')],
        ['Flug', de(this.t, 1) + ' s'],
        ['Landung', ['Sturz', 'wacklig', 'sauber'][g]],
        ['Punkte', de(p, 1)],
      ]);
    this.luft = null;
    this.seg = [];
    this.gr = 0;
    if (!g) {
      this.sturz('Sturz!');
      return;
    }
    if (trick) this.gem[trick] = 1;
    if (g === 2) this.saub = (this.saub || 0) + 1;
    else this.v *= 0.8;
    if (p) {
      this.gut(n + (wdh ? ' (halb)' : ''), p);
      if (g === 1) $('msg').style.color = '#ffe9a8';
    }
    if (p > 25) {
      W.excite = 1;
      cheer();
    }
    if (f.h > 4) puff(actor.position, 0, 3, 0, 30, 3);
    buzz(30 + f.h * 5);
  },
  // Endstand: Sprünge und Rinnen, dazu Flüssigkeit und Kontrolle
  wert() {
    const fl = Math.round(clamp((this.L / Math.max(this.zeit, 1) - 10) / 8, 0, 1) * 200) / 10,
      ko = Math.max(0, 15 - this.stuerze * 7.5);
    this.prot.push(
      [
        ['Stelle', 'Ganzer Lauf'],
        ['Trick', 'Flüssigkeit: ohne Zögern nach unten'],
        ['Flug', '–'],
        ['Landung', '–'],
        ['Punkte', de(fl, 1)],
      ],
      [
        ['Stelle', 'Ganzer Lauf'],
        ['Trick', this.stuerze ? `Kontrolle: ${this.stuerze}-mal gestürzt` : 'Kontrolle: kein Sturz'],
        ['Flug', '–'],
        ['Landung', '–'],
        ['Punkte', de(ko, 1)],
      ],
    );
    this.pkt += fl + ko;
    return Math.round(this.pkt * 10) / 10;
  },
  place(dt) {
    PISTE.place.call(this, dt);
    const s = this.seg && this.seg.at(-1);
    if (!this.luft) return;
    if (dt) {
      const g = EV.freeride.griffe[this.nr % 3];
      if (this.gr > 0.4) actor.to(g, 1 - Math.exp(-10 * dt));
    }
    if (!s) return;
    // Um den Schwerpunkt drehen
    const w = s.u * 2 * PI,
      q = actor.quaternion;
    hpV.set(0, 0.85, 0).applyQuaternion(q);
    actor.position.add(hpV);
    if (s.k === 's') q.multiply(Q.setFromAxisAngle(hpY, w * (s.r || 1)));
    else q.multiply(Q.setFromAxisAngle(s.k === 'f' ? hpX : CORK, w));
    actor.position.sub(hpV.set(0, 0.85, 0).applyQuaternion(q));
  },
  griffe: [
    pose({ torso: -0.9, head: 0.6, arL: 0.6, arR: 2.2, arZ: 0.35, el: 0.1, th: 1.5, sh: -2.0, pole: -1.2, V: 0.1 }),
    pose({
      torso: -0.5,
      head: 0.4,
      arL: 2.6,
      arR: 2.6,
      arZ: 0.9,
      el: 0.1,
      th: 0.7,
      sh: -0.9,
      outL: 0.55,
      outR: 0.55,
      pole: -0.6,
    }),
    pose({
      torso: -1.1,
      head: 0.6,
      arL: 2.2,
      arR: 0.5,
      arZ: 0.4,
      el: 0.05,
      thL: 1.7,
      thR: 1.0,
      shL: -2.2,
      shR: -1.6,
      pole: -1.2,
    }),
  ],
  cam(dt) {
    this.lu = mix(this.lu, this.luft && this.t > 0.12 ? 1 : 0, 1 - Math.exp(-3 * dt));
    chase(actor.position, this.hd * 0.7, 5 + this.lu * 3, 2.7 + this.lu * 0.7, 11, dt, 7);
    fov(58 + this.v * 0.55, dt);
    // Vor dem Start der Blick über den ganzen Hang: Zeit, sich eine Linie auszusuchen
    if (mode === 'count') {
      const k = ss(0.5, 1.8, cd),
        z = V(0, W.by(this.L * 0.42), -this.L * 0.42);
      chase.z ??= V();
      chase.z.set(actor.position.x + chase.l.x, actor.position.y + chase.l.y, actor.position.z + chase.l.z).lerp(z, k);
      C.position.lerp(V(0, 105, -28), k);
      C.lookAt(chase.z);
    }
  },
  spd() {
    return this.v * 1.1;
  },
  jetzt() {
    const s = this.luft && this.seg.at(-1);
    return !!s && !s.fest && s.u > 0.5 && Math.abs(s.u - Math.round(s.u)) < this.gw() && !this.passt(this, s);
  },
  hud() {
    const s = this.luft && this.seg.at(-1);
    if (mode === 'count') meter('Such dir eine Linie aus', 1 - cd / this.vorlauf, 0, 0);
    else if (s) EV.pipe.anzeige.call(this, s);
    else if (this.luft && this.T > 0.75 && this.t < 0.5) meter('Drehen: drücken und halten!', this.t / this.T, 0, 0.35);
    else meter();
    // Nächste Kante in Fahrtrichtung
    const f = this.ka.find(
      (q) => q.d > this.d + 4 && Math.abs(q.x - this.x - Math.tan(clamp(this.hd, -1, 1)) * (q.d - this.d)) < q.b,
    );
    return [
      de(this.pkt, 1),
      this.done
        ? `${this.nr} Sprünge`
        : f
          ? `Kante ${KANTE[f.k].n} in ${Math.round(f.d - this.d)} m`
          : `Ziel in ${Math.max(0, Math.round(this.L - this.d))} m`,
      Math.round(this.v * 3.6) + ' km/h',
      `Zu schlagen ${de(rivals[0].v, 1)}`,
    ];
  },
  // Nächstes Ziel des Autopiloten: große Kanten, wenn sie erreichbar sind
  wunsch(gier = 1) {
    let b = null,
      bw = -1e9;
    const i = this.ka.reduce((m, f) => (f.d > this.d + 2 ? Math.min(m, f.i) : m), 99);
    for (const f of this.ka)
      if (f.i === i && f.d > this.d + 2) {
        const w =
          f.k * 14 * gier - Math.max(0, Math.abs(f.x - this.x) - (f.d - this.d) * 0.55) * 1.6 - Math.abs(f.x - this.x) * 0.12;
        if (w > bw) {
          bw = w;
          b = f;
        }
      }
    return b;
  },
  // Lenkziel: zur Kante, um Hindernisse herum
  richt(f, sicht = 26) {
    const w = Math.atan2((f ? f.x : 0) - this.x, f ? Math.max(f.d - 16 - this.d, 9) : 40),
      nah = [];
    for (let i = this.oi; i < this.ob.length && this.ob[i].d < this.d + sicht; i++) {
      const o = this.ob[i],
        e = o.d - this.d;
      if (e > 1) nah.push([Math.atan2(o.x - this.x, e), Math.atan2(o.r + 1.4, e)]);
    }
    // Die freie Richtung, die dem Wunsch am nächsten liegt
    for (let k = 0; k < 24; k++)
      for (const s of [1, -1]) {
        const q = w + s * k * 0.05;
        if (Math.abs(q) < 0.95 && !nah.some(([m, b]) => Math.abs(q - m) < b)) return q;
      }
    return clamp(w, -0.95, 0.95);
  },
  bot() {
    if (this.luft) {
      const s = this.seg.at(-1),
        lang = this.T - this.t;
      if (!s) {
        const w = [
          ['k', 0.86],
          ['f', 0.76],
          ['s', 0.64],
        ].filter(([, D]) => lang > D + 0.12);
        const k = this.t < 0.06 ? null : w.length && w[(this.nr - 1) % w.length][0];
        for (const q of ['l', 'r', 'u']) K[q] = 0;
        if (k === 's' || k === 'k') P.l = K.l = 1;
        if (k === 'f' || k === 'k') P.u = K.u = 1;
      } else if (!s.fest) {
        const n = Math.round(s.u);
        if (n && s.u >= n - 0.03 && !this.passt(this, s)) K.l = K.r = K.u = 0;
      } else K.l = K.r = K.u = 0;
      return;
    }
    const e = this.richt(this.wunsch()) - this.hd - this.w * 0.12;
    K.l = e < -0.05 ? 1 : 0;
    K.r = e > 0.05 ? 1 : 0;
    K.u = Math.abs(e) < 0.25 ? 1 : 0;
    K.d = 0;
  },
};
