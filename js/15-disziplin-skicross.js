/* Skicross: vier Fahrer gleichzeitig auf einem Kurs nach dem Vorbild der FIS-Strecken:
   Wu-Tang am Start, ungleiche Wellen, Steilkurven, Negativkurve, Step-up, Double, Corner-Jump, Table */
// Ein Kurs besteht aus
// kurven: von, bis (Meter), Winkel danach in Grad (links negativ), Art (steil: Wand außen, neg: fällt nach außen ab, flach, corner)
// wellen: Mitte, Länge, Höhe. Absichtlich ungleich, gleiche Abstände schaukeln auf
// sprung: Kante, Anlauf, Höhe, ebenes Stück danach, Länge der Landung, Art
const SX_INNICHEN = {
  kurven: [
    [84, 116, -38, 'steil'],
    [140, 180, 38, 'steil'],
    [208, 236, 0, 'flach'],
    [372, 404, 32, 'neg'],
    [430, 470, -40, 'steil'],
    [488, 528, 38, 'steil'],
    [552, 580, 0, 'flach'],
    [716, 750, -34, 'corner'],
    [780, 820, 34, 'steil'],
    [842, 870, 0, 'flach'],
  ],
  wellen: [
    [38, 10, 0.75],
    [49, 12, 1.0],
    [60.5, 11, 0.8],
    [73, 13, 1.1],
    [322, 12, 1.0],
    [335, 14, 1.25],
    [349, 12, 0.85],
    [654, 13, 1.1],
    [667, 11, 0.8],
    [680, 14, 1.25],
    [694, 12, 0.9],
  ],
  sprung: [
    [262, 17, 1.9, 7, 24, 'STEP UP'],
    [606, 18, 2.4, 9, 24, 'DOUBLE'],
    [728, 14, 1.5, 5, 20, 'CORNER'],
    [900, 20, 2.9, 11, 30, 'FINALE'],
  ],
};
const SX_THORENS = {
  kurven: [
    [92, 128, 40, 'steil'],
    [158, 200, -36, 'steil'],
    [226, 254, 0, 'flach'],
    [392, 430, -40, 'steil'],
    [462, 506, 38, 'steil'],
    [532, 558, 0, 'flach'],
    [716, 750, 30, 'neg'],
    [784, 826, -38, 'steil'],
    [850, 880, 0, 'flach'],
  ],
  wellen: [
    [37, 11, 0.9],
    [50, 14, 1.2],
    [64, 12, 0.8],
    [77, 13, 1.0],
    [350, 13, 1.1],
    [364, 12, 0.8],
    [377, 14, 1.2],
    [672, 12, 0.9],
    [685, 14, 1.3],
    [699, 12, 0.9],
  ],
  sprung: [
    [284, 20, 2.7, 10, 28, 'DOUBLE'],
    [594, 20, 3, 12, 32, 'TABLE'],
    [916, 17, 2, 7, 26, 'STEP UP'],
    [992, 20, 3.1, 12, 32, 'FINALE'],
  ],
};
const SX_AROSA = {
  kurven: [
    [96, 126, -36, 'steil'],
    [148, 186, 36, 'steil'],
    [212, 246, -30, 'steil'],
    [262, 288, 0, 'flach'],
  ],
  wellen: [
    [38, 10, 0.7],
    [49, 12, 0.95],
    [61, 11, 0.7],
    [74, 13, 1.0],
    [86, 10, 0.6],
    [306, 11, 0.8],
    [318, 13, 1.0],
  ],
  sprung: [
    [348, 16, 1.7, 6, 20, 'STEP UP'],
    [396, 15, 1.6, 6, 20, 'FINALE'],
  ],
};
EV.skicross = {
  ...PISTE,
  n: 'Skicross',
  par: 46.9,
  streu: 2.1,
  sp: [0.402, 0.724],
  // Fremde Fahrer sind im Weg, ein Geist würde nur verwirren
  geg: 1,
  startTor: 1,
  desc: 'Vier Fahrer auf einem Kurs mit Wellen, Steilkurven und Schanzen. Dicht hinter einem Gegner zieht dich der Windschatten.',
  keys: [
    ['Start', '3, 2, 1: Tippe genau dann, wenn das Tor fällt'],
    ['◀ ▶', 'Früh einlenken, innen ist der kürzeste Weg'],
    ['Hocke', 'Schnell auf Geraden, in Kurven aufrichten'],
    ['Wellen', 'Bei den orangen Fahnen die Hocke loslassen, dahinter wieder drücken'],
    ['Landung', 'Hocke kurz vor dem Aufsetzen neu drücken'],
  ],
  L: 990,
  ju: [],
  kurs: SX_INNICHEN,
  // Lage der Absprungkanten des laufenden Kurses
  get sch() {
    return this.kurs.sprung.map((s) => s[0]);
  },
  wende: 0.75,
  mitte: 0.6, // Ausrichten ohne Lenken
  kratz: 0.3,
  griff: 20,
  bande: 0.52, // Resttempo nach einem Treffer an der Bande
  himmel: 'tag',
  seite: 0.3,
  sg: 0.225,
  gs: 0,
  hb: 10,
  nz: 11.8,
  dk: [0.0044, 0.0029],
  spalten: [
    -420, -250, -150, -90, -60, -42, -31, -24, -19, -15.5, -13, -11.8, -10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10, 11.8, 13, 15.5, 19,
    24, 31, 42, 60, 90, 150, 250, 420,
  ],
  // Start (seit 15.5): Das Tor fällt genau im Takt nach 3, 2, 1. Einmal tippen, sobald es fällt.
  // tw Sekunden bis das Tor fällt, danach negativ. ab Güte des Abstoßes, null heißt noch nicht getippt
  pad: ['l', 'r', 'u', 'd', 'a'],
  lab: { u: 'Hocke', d: 'Bremse', a: 'Los!' },
  get tippen() {
    return !this.weg;
  },
  tasten() {
    return this.weg ? 'alle' : 'a';
  },
  hell() {
    return !this.weg && this.tw < 0.06;
  },
  go() {
    this.tw = 1;
    this.rz = 0;
    this.weg = 0;
    this.ab = null;
    this.zf = 0;
    $('msg').style.color = '';
  },
  // Güte eines Tipps t Sekunden nach dem Fallen des Tores: ein Fenster, davor und danach fällt sie ab
  abstoss: (t) => clamp(1 - Math.max(0, Math.abs(t - 0.04) - 0.08 * gx.n) / (0.3 * gx.n), 0, 1),
  start(dt) {
    const druck = P.u || P.l || P.r || P.a || P.d;
    for (const k in P) delete P[k];
    actor.to(PO.griff, 1 - Math.exp(-8 * dt));
    if (druck && this.ab == null) {
      // Viel zu früh: gegen das geschlossene Tor gestoßen, der Schwung ist weg
      if (this.tw > 0.3) {
        this.ab = 0;
        this.zf = 1;
        say('Zu früh!', 0.8);
        burst(240, 0.12, 0.6, 'lowpass');
        buzz(50);
      } else this.ab = this.abstoss(-this.tw);
    }
    const zu = this.tw > 0;
    this.tw -= dt;
    if (zu) {
      runT0();
      if (this.tw <= 0) {
        this.tor.visible = false;
        tone(880, 0.45, 0.25);
        burst(300, 0.12, 0.5);
        buzz(40);
        say('Los!', 0.6);
      }
      return;
    }
    // Das Tor ist offen: Die anderen fahren schon, man selbst erst nach dem Abstoßen
    this.gegner(dt);
    this.rz += dt;
    if (this.ab != null ? !this.zf || this.rz > 0.3 : this.rz > 0.6) {
      this.weg = 1;
      this.schw = 0.45;
      PISTE.go.call(this);
      this.v += -2.2 + 2.8 * (this.ab || 0);
    }
  },
  // Fahrtrichtung der Mittellinie in Rad, rechts positiv
  richtung(d) {
    let a = 0;
    for (const [von, bis, w] of this.kurs.kurven) {
      if (d <= von) break;
      a = mix(a, (w * PI) / 180, ss(von, bis, d));
    }
    return a * vm();
  },
  // Seitliche Lage der Mittellinie, aus der Richtung aufsummiert
  linie(d) {
    if (!this.lin || this.lin.m !== vm() || this.lin.k !== this.kurs) {
      const l = [0];
      for (let i = 1; i <= (this.L + 10) * 2; i++) l[i] = l[i - 1] + Math.tan(this.richtung(i / 2 - 0.25)) / 2;
      l.m = vm();
      l.k = this.kurs;
      this.lin = l;
    }
    const f = clamp(d * 2, 0, this.lin.length - 1.001),
      i = f | 0;
    return mix(this.lin[i], this.lin[i + 1], f - i);
  },
  // Alle Kurven, die an der Stelle d wirken: art, k 0 bis 1 wie ausgeprägt, a Außenseite (1 rechts).
  // Bei Doppelkurven überlappen sich zwei, darum wird für die Höhe summiert
  kurven(d) {
    const o = [];
    let vor = 0;
    for (const [von, bis, w, art] of this.kurs.kurven) {
      if (d > von - 14 && d < bis + 12)
        o.push({ art, k: ss(von - 14, von + 6, d) * (1 - ss(bis - 6, bis + 12, d)), a: (w < vor ? 1 : -1) * vm() });
      vor = w;
    }
    return o;
  },
  // Liegt an der Stelle d eine Welle?
  welle(d) {
    return this.kurs.wellen.some(([m, l]) => Math.abs(d - m) < l / 2 + 2);
  },
  zonen() {
    // Dicht aufeinanderfolgende Wellen sind ein Abschnitt
    const o = [];
    for (const [m, l] of this.kurs.wellen) {
      const z = o[o.length - 1];
      if (z && m - l / 2 - z[1] < 6) z[1] = m + l / 2 + 2;
      else o.push([m - l / 2 - 2, m + l / 2 + 2]);
    }
    return o;
  },
  beuge(d) {
    return clamp(0.5 + (this.hoehe(d) - (this.hoehe(d - 5) + this.hoehe(d + 5)) / 2) * 0.75, 0, 1);
  },
  // Die gerade bestimmende Kurve
  kurve(d) {
    return this.kurven(d).reduce((a, b) => (!a || b.k > a.k ? b : a), null);
  },
  // Höhe der Wellen und Schanzen entlang der Strecke
  hoehe(d) {
    // Wu-Tang: steil hinunter und gleich wieder hinauf
    let h = -2.6 * ss(5, 15, d) * (1 - ss(16, 27, d));
    for (const [m, l, b] of this.kurs.wellen)
      if (Math.abs(d - m) < l / 2) h += b * (0.5 + 0.5 * Math.cos(((d - m) / l) * 2 * PI));
    for (const [k, an, b, eben, land, art] of this.kurs.sprung) {
      if (d <= k - an || d >= k + eben + land + 40) continue;
      if (d < k) h += b * Math.pow((d - k + an) / an, 1.7);
      // Step-up: Man landet oben, danach läuft die Stufe lang aus
      else if (art === 'STEP UP')
        h += b * (d < k + eben ? 1 - 0.35 * Math.sin(((d - k) / eben) * PI) : 1 - ss(k + eben + 2, k + eben + land + 14, d));
      // Double: Loch zwischen Absprung und Landehügel
      else if (art === 'DOUBLE')
        h += b * (d < k + eben ? 1 - 0.6 * Math.sin(((d - k) / eben) * PI) : 1 - ss(k + eben, k + eben + land, d));
      else h += b * (1 - ss(k + eben, k + eben + land, d));
    }
    return h;
  },
  // Zusätzliche Höhe quer zur Piste
  quer(d, u) {
    const nz = this.nz,
      c = clamp(u, -nz, nz),
      r = this.richtung(d);
    // Wellen und Kanten liegen quer zur Fahrtrichtung, nicht quer zum Hang
    let h = this.hoehe(d + c * Math.sin(r) * Math.cos(r));
    const weg = Math.exp(-Math.max(0, Math.abs(u) - nz - 2.5) / 9);
    for (const k of this.kurven(d)) {
      const w = clamp((c * k.a + nz) / (2 * nz), 0, 1);
      if (k.art === 'steil') h += 5.4 * k.k * Math.pow(w, 2.5) * weg;
      else if (k.art === 'corner') h += 1.8 * k.k * Math.pow(w, 2) * weg;
      else if (k.art === 'neg') h -= 1.7 * k.k * w * weg;
    }
    return h;
  },
  // Punkt auf einer Linie quer zur Fahrtrichtung: d Stelle auf der Mittellinie, n Abstand nach rechts
  punkt(d, n, h = 0.05) {
    const r = this.richtung(d),
      x = W.cx(d) + n * Math.cos(r),
      e = d - n * Math.sin(r);
    return [x, W.h(x, -e) + h, -e];
  },
  build() {
    PISTE.build.call(this);
    // Startgitter vor den vier Fahrern, klappt beim Start weg
    this.tor = box(13, 0.34, 0.08, mat(0xe4222d));
    this.tor.position.set(W.cx(0), W.h(W.cx(0), 0) + 0.32, -1.5);
    W.g.add(this.tor);
    // Schanzen: Absprungkante, Bögen, Feuer und dichte Zuschauerreihen
    const rn = mkRng(31),
      l = [],
      cr2 = [],
      C6 = [
        [0.95, 0.12, 0.15],
        [0.15, 0.4, 1],
        [1, 0.85, 0.1],
        [0.15, 0.75, 0.35],
      ];
    // Farbstreifen quer zur Fahrtrichtung, alle in einem Netz
    const sp = [],
      sf = [],
      si = [],
      streifen = (d, b, farbe) => {
        const c = new T.Color(farbe),
          m = (this.hb - 1.2) * Math.cos(this.richtung(d));
        for (let q = 0; q <= 8; q++) {
          const n = mix(-m, m, q / 8),
            i = sp.length / 3;
          sp.push(...this.punkt(d - b, n), ...this.punkt(d, n));
          sf.push(c.r, c.g, c.b, c.r, c.g, c.b);
          if (q < 8) si.push(i, i + 2, i + 1, i + 1, i + 2, i + 3);
        }
      };
    const tor = (d, txt, farbe, b = 23) => {
      const x = W.cx(d);
      arch(x, W.h(x, -d), -d, b, txt, farbe);
      W.g.children[W.g.children.length - 1].rotation.y = -this.richtung(d);
    };
    this.kurs.sprung.forEach(([k, , , , , n], i) => {
      streifen(k, 1.2, 0xe4222d);
      for (let q = 4; q < 14; q += 4.5) streifen(k - q, 0.3, 0x1c52e8);
      tor(k - 22, n, [0x1238b4, 0xe4222d, 0x7a1fd0, 0xe4222d][i]);
    });
    for (const [m] of this.kurs.wellen) streifen(m + 0.15, 0.3, 0x1c52e8);
    const sg = new T.BufferGeometry();
    sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
    sg.setAttribute('color', new T.Float32BufferAttribute(sf, 3));
    sg.setIndex(si);
    sg.computeVertexNormals();
    const sm = new T.Mesh(sg, stoff({ vertexColors: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
    sm.receiveShadow = true;
    W.g.add(sm);
    // Richtungstore an der Innenseite jeder Kurve
    const tl = [];
    this.kurs.kurven.forEach(([von, bis, , art], i) => {
      for (const f of [0.15, 0.5, 0.85]) {
        const d = mix(von, bis, f),
          k = this.kurve(d);
        if (!k) continue;
        const n = -k.a * (this.hb - 0.9) * Math.cos(this.richtung(d)),
          [x, y, z] = this.punkt(d, n, 0),
          c = art === 'neg' ? 0xf07a1c : i % 2 ? 0x1550e0 : 0xe4222d,
          dreh = (g) => g.rotateY(-this.richtung(d)).translate(x, y, z);
        tl.push(
          [dreh(new T.CylinderGeometry(0.04, 0.04, 1.9, 8).translate(-0.5, 0.9, 0)), c],
          [dreh(new T.CylinderGeometry(0.04, 0.04, 1.2, 8).translate(0.5, 0.55, 0)), c],
          [dreh(new T.BoxGeometry(1, 0.62, 0.03).translate(0, 1.2, 0)), c],
          [dreh(new T.BoxGeometry(1, 0.1, 0.04).translate(0, 1.2, 0)), 0xffffff],
        );
      }
    });
    const tm = new T.Mesh(merge(tl), stoff({ vertexColors: true }));
    tm.castShadow = true;
    W.g.add(tm);
    this.sch.forEach((k, i) => {
      for (const s of [-1, 1]) {
        const x = W.cx(k) + s * (this.nz + 1.6);
        l.push([x, W.h(x, -k) - 0.2, -k, 3.4, 6.8, 7, 5, i * 0.2 + s]);
        l.push([x + s * 2.6, W.h(x + s * 2.6, -k - 5) - 0.2, -k - 5, 2.4, 4.8, 7, 5, i * 0.3 + s]);
        for (let q = 0; q < 60; q++) {
          const d = k - 30 + rn() * 75,
            o = this.nz + 2.4 + rn() * 7,
            xx = W.cx(d) + s * o;
          cr2.push([xx, W.h(xx, -d), -d, 0.95 + rn() * 0.2, 0]);
        }
        for (let q = 0; q < 7; q++) {
          const d = k + rn() * 50,
            xx = W.cx(d) + s * (this.nz + 4 + rn() * 9);
          l.push([xx, W.h(xx, -d) + 1.6, -d, 2.6, 5.2, 6, 4, rn()]);
          l.push([xx, W.h(xx, -d), -d, 1.3, 2.6, 3, 2, rn(), C6[q % 4]]);
        }
      }
    });
    for (const s of [-1, 1])
      for (let q = 0; q < 4; q++) {
        const x = W.cx(this.L) + s * (this.nz + 2 + q * 2.4);
        l.push([x, W.h(x, -this.L - q * 4), -this.L - q * 4, 3.2, 6.4, 7, 5, q * 0.27]);
      }
    crowd(cr2);
    sprites(l);
    // Zeittafel einer gleichmäßigen Fahrt: daraus fahren die Gegner im passenden Tempo
    const t = (this.zt = [0]);
    let v = 9,
      z = 0;
    for (let d = 1; d <= this.L + 90; d++) {
      const g = (W.by(d + 1) - W.by(d - 1)) / 2,
        weg = 1 / Math.cos(this.richtung(d));
      v = Math.sqrt(Math.max(36, v * v + 2 * (-G * g - (0.75 + this.dk[1] * v * v) * weg)));
      if (d > this.L) v = Math.max(5, v - 0.35);
      z += weg / v;
      t[d] = z;
    }
  },
  reset() {
    PISTE.reset.call(this);
    this.x += 1.5;
    this.tor.visible = true;
    this.weg = 0;
    for (const a of this.gg || []) {
      frei(a.f);
      frei(a.s);
    }
    this.rk = 4;
    this.zeit = 0;
    this.sog = 1;
    Object.assign(this, { schub: 0, wack: 0, lu: 0, ns: 0 });
    // In der Karriere ist der Rivale immer dabei
    const feld = [...new Set([duell(0), rivals[0], rivals[1], rivals[3]])].filter(Boolean);
    this.gg = [0, 1, 2].map((j, i) => {
      const o = feld[j] || { v: 60, na: 'NOR', n: '' },
        f = athlete({ skis: 1.85, nat: o.n || o.na, skiCol: 0x2f6be0 }),
        s = new T.Mesh(shd.geometry, shd.material);
      f.traverse((q) => (q.castShadow = false));
      W.g.add(f, s);
      return {
        o,
        f,
        s,
        bahn: [-4.6, -1.6, 4.6][i],
        x: [-4.6, -1.6, 4.6][i],
        vx: 0,
        d: 0,
        y: W.h(W.cx(0), 0),
        vy: 0,
        v: o.v,
        hd: 0,
        w: 0,
        ph: i * 2,
      };
    });
    this.gegner(0);
    this.place(0);
  },
  // Spur der Gegner: in Steilkurven an der Wand, sonst innen. So bleibt die schnelle Innenbahn umkämpft, aber frei
  spur(d, kr) {
    const k = this.kurve(d);
    return k && k.art === 'steil' ? k.a * 2.6 * k.k : clamp(kr * 90, -3.4, 3.4);
  },
  // Rennlinie: innen durch die Kurve, der kürzeste Weg
  innen: (kr) => clamp(kr * 160, -5, 5),
  gegner(dt) {
    const L = this.L;
    if (dt) this.zeit += dt;
    for (const a of this.gg) {
      // Weit enteilte Gegner nehmen etwas Tempo heraus, damit das Feld beisammen bleibt
      const vor = a.d - this.d - 30;
      if (dt && vor > 0 && !this.done) a.o.v += dt * [0.2, 0.13, 0.05][stufeJetzt()] * Math.min(1, vor / 30);
      // Rempler kosten Zeit. Die Verspätung wird weich eingerechnet, damit niemand springt
      a.v += (a.o.v - a.v) * Math.min(1, dt * 1.5);
      const t = (this.zeit * this.zt[L]) / a.v,
        d0 = a.d;
      let i = Math.max(0, a.d | 0);
      while (i < this.zt.length - 2 && this.zt[i + 1] < t) i++;
      a.d = Math.max(a.d, Math.min(this.zt.length - 2, i + clamp((t - this.zt[i]) / (this.zt[i + 1] - this.zt[i]), 0, 1)));
      // Linie: eigene Spur, in Kurven nach innen gezogen, dazu leichtes Pendeln
      const kr = (W.cx(a.d + 26) - 2 * W.cx(a.d + 14) + W.cx(a.d + 2)) / 144;
      let z = a.bahn * mix(1, 0.55, ss(20, 140, a.d)) + this.spur(a.d, kr) + Math.sin(this.zeit * 0.5 + a.ph) * 1.1;
      for (const b of this.gg)
        if (b !== a && Math.abs(b.d - a.d) < 4 && Math.abs(b.x - a.x) < 1.7)
          z += (a.x > b.x || (a.x === b.x && a.ph > b.ph) ? 1 : -1) * 2.4;
      // Den Spieler nicht von hinten über den Haufen fahren
      const pu = this.x - W.cx(this.d);
      if (this.d - a.d > 0 && this.d - a.d < 9 && Math.abs(pu - a.x) < 1.8) z = pu + (a.x > pu ? 2.6 : -2.6);
      a.vx += (clamp(z - a.x, -3, 3) * 1.5 - a.vx) * (1 - Math.exp(-3 * dt));
      a.x = clamp(a.x + a.vx * dt, -this.hb + 1, this.hb - 1);
      const x = W.cx(a.d) + a.x,
        g = W.h(x, -a.d),
        sp = dt ? (a.d - d0) / dt : 9,
        hd = Math.atan2(W.cx(a.d + 1) - W.cx(a.d - 1), 2) + Math.atan2(a.vx, Math.max(sp, 6));
      a.vy -= G * dt;
      a.y += a.vy * dt;
      if (a.y <= g + 0.01 || !dt) {
        if (dt) a.vy = clamp((g - (a.g ?? g)) / dt, -20, 9);
        a.y = g;
        a.luft = 0;
      } else if (a.y - g > 0.12) a.luft += dt;
      a.g = g;
      // Ab und zu verpatzt ein Gegner die Landung
      const k = this.sch[a.ns || 0];
      if (dt && k && a.d > k + 16) {
        a.ns = (a.ns || 0) + 1;
        if (Math.random() < 0.09) {
          a.sturz = 1.5;
          a.o.v += 1.3;
        }
      }
      if (a.sturz > 0) {
        a.sturz -= dt;
        if (Math.random() < 0.3 && Math.abs(a.d - this.d) < 60) puff(a.f.position, 0, 2, 0, 3, 3);
      } else if (dt && Math.abs(a.w) > 0.3 && !a.luft && Math.abs(a.d - this.d) < 45 && Math.random() < 0.35)
        puff(a.f.position, -a.w * 4, 1.2, 0, 2, 1.4);
      a.w = mix(a.w, dt ? (hd - a.hd) / dt : 0, 0.08);
      a.hd = hd;
      const f = a.f;
      f.position.set(x, a.y + 0.02, -a.d);
      f.rotation.order = 'YXZ';
      f.rotation.set(
        Math.atan(W.h(x + Math.sin(hd) * 0.5, -a.d - 0.5) - W.h(x - Math.sin(hd) * 0.5, -a.d + 0.5)) * (a.luft ? 0.5 : 1),
        -hd,
        clamp(-a.w * sp * 0.03, -0.55, 0.55) +
          (a.luft ? 0 : Math.atan((W.h(x + 0.4, -a.d) - W.h(x - 0.4, -a.d)) / 0.8) * 0.8) +
          (a.sturz > 0 ? 1.3 * Math.min(1, a.sturz * 2) : 0),
      );
      if (dt)
        f.to(
          a.sturz > 0
            ? PO.fall
            : a.d > L + 25
              ? PO.stand
              : a.luft > 0.1
                ? PO.air
                : this.welle(a.d)
                  ? federn(this.beuge(a.d))
                  : Math.abs(a.w) > 0.2
                    ? carve(a.w)
                    : PO.tuck,
          1 - Math.exp(-(this.welle(a.d) ? 18 : 7) * dt),
        );
      // Weit weg oder hinter der Kamera nicht zeichnen
      const e = a.d - this.d;
      f.visible = a.s.visible = e > -7 && e < 150 && !stg && mode !== 'replay';
      a.s.position.set(x, g + 0.05, -a.d);
      a.s.rotation.set(Math.atan(W.h(x, -a.d - 0.7) - W.h(x, -a.d + 0.7)) / 1.4, -hd, 0);
    }
  },
  step(dt) {
    if (!this.weg) {
      this.start(dt);
      return;
    }
    let sog = 1;
    if (!this.done && !this.fall)
      for (const a of this.gg) {
        const e = a.d - this.d,
          u = this.x - W.cx(this.d) - a.x;
        if (e > 1.5 && e < 16 && Math.abs(u) < 1.5) sog = Math.min(sog, 0.55);
        if (Math.abs(e) < 1.7 && Math.abs(u) < 0.95 && Math.abs(this.y - a.y) < 1.2 && !(a.stoss > this.zeit)) {
          const s = u >= 0 ? 1 : -1;
          a.stoss = this.zeit + 0.7;
          this.x += s * 0.35;
          this.hd += s * 0.1;
          this.mo += s * 0.1;
          this.v *= e > 0 ? 0.82 : 0.95;
          a.vx = -s * 4.5;
          a.o.v += e > 0 ? 0.08 : 0.2;
          burst(260, 0.2, 0.7, 'lowpass');
          buzz(50);
          puff(actor.position, 0, 2, 0, 12, 2);
          say('Rempler!', 0.7);
          $('msg').style.color = '';
        }
      }
    this.sog = mix(this.sog, sog, 1 - Math.exp(-4 * dt));
    this.wack = Math.max(0, this.wack - dt * 2.2);
    // In den Wellen arbeitet man aufrecht mit den Beinen und macht Tempo, die Hocke lässt einen nur hüpfen
    this.schub = !this.done && !K.u && !this.air && this.welle(this.d) ? 1.5 + 1.9 * this.fri : 0;
    // Die Schneewand wirft zurück, statt das Rennen mit einem Sturz zu beenden
    const rand = this.x - W.cx(this.d);
    if (Math.abs(rand) > this.nz - 0.8 && !this.done) {
      const s = Math.sign(rand);
      this.x = W.cx(this.d) + s * (this.nz - 1);
      this.hd = Math.atan2(W.cx(this.d + 4) - W.cx(this.d), 4) - s * 0.16;
      this.mo = this.hd;
      this.w = this.ein = 0;
      if (this.v > 8) {
        this.v *= this.bande;
        this.wack = 0.8;
        say('Bande!', 0.7);
        $('msg').style.color = '#ffd0d0';
        burst(240, 0.25, 0.7, 'lowpass');
        buzz(40);
        puff(actor.position, -s * 3, 2.5, 0, 26, 3);
      }
    }
    // Die Wand einer Steilkurve trägt, eine Negativkurve lässt die Ski rutschen
    const ku = this.kurve(this.d);
    this.halt = !ku ? 1 : 1 + ku.k * { steil: 0.5, corner: 0.2, neg: -0.22, flach: 0 }[ku.art];
    if (ku && ku.art === 'neg' && !this.air && !this.done) this.x += ku.a * ku.k * 1.3 * dt;
    const luft = this.air;
    if (luft > 0.4 && !this.zla && this.boden() > 0.8) {
      this.zla = 1;
      lupe(0.6, 0.45);
    } else if (!luft) this.zla = 0;
    // Kopf an Kopf ins Ziel
    if (!this.zlu && !this.done && this.L - this.d < 11 && this.d < this.L) {
      this.zlu = 1;
      if (this.gg.some((a) => Math.abs(a.d - this.d) < 6)) lupe(1, 0.35);
    }
    PISTE.step.call(this, dt);
    // Abstoß: Die Arme ziehen durch
    if ((this.schw -= dt) > 0) actor.to(PO.inrun, 1 - Math.exp(-22 * dt));
    // Quer über eine Wand gefahren hebt man nicht ab wie von einer Schanze
    if (!this.air) this.vy = Math.min(this.vy, 7);
    // Landung federt nach
    if (luft > 0.25 && !this.air && !this.fall) {
      this.wack = Math.min(1, luft * 0.8);
      buzz(35);
    }
    this.gegner(dt);
    const r = 1 + this.gg.filter((a) => a.d > this.d).length;
    if (!this.done) {
      if (r < this.rk && this.d > 60) {
        say(`Platz ${r}!`, 0.9);
        $('msg').style.color = '#8dffb8';
        tone(980, 0.1, 0.12, 'triangle');
      }
      this.rk = r;
    }
  },
  cam(dt) {
    const l = this.air > 0.15 ? 1 : 0;
    this.lu = mix(this.lu, l, 1 - Math.exp(-3 * dt));
    // Im Flug weiter weg und tiefer, damit man die Höhe sieht
    chase(actor.position, this.mo * 0.82, 4.1 + this.lu * 1.9, 1.55 - this.lu * 0.75, 9, dt, 7);
    // Hinter den Kanten ist die Piste krumm: nie unter den Schnee geraten
    const p = C.position,
      g = Math.max(W.h(p.x, p.z), W.h(p.x, p.z - 3), W.h(p.x, p.z + 3)) + 1;
    if (p.y < g) {
      p.y = g;
      C.lookAt(actor.position.x + chase.l.x, actor.position.y + chase.l.y, actor.position.z + chase.l.z);
    }
    if (this.wack > 0) {
      const w = this.wack * this.wack * 0.16;
      C.position.y += Math.sin(clock * 71) * w;
      C.position.x += Math.sin(clock * 53) * w * 0.6;
    }
    fov(57 + this.v * 0.62, dt);
  },
  spd() {
    return this.v * 1.15;
  },
  hud() {
    if (this.done) meter();
    else if (!this.weg) {
      const u = (t) => 0.78 - t * 0.78;
      this.ab == null
        ? meter(this.tw > 0.06 ? 'Gleich tippen …' : 'TIPPEN!', clamp(u(this.tw), 0, 1), u(0.05 + 0.02 * gx.n), u(-0.14 * gx.n))
        : meter();
    } else if (this.air > 0.12 && this.d > 30) {
      meter('Landen: Hocke!', clamp(this.boden() / 2, 0, 1), 0, 0.15);
    } else meter();
    return [
      fmt(runT + this.pen),
      `Platz ${this.rk} von 4`,
      Math.round(this.v * 3.6) + ' km/h',
      this.sog < 0.8 ? 'Windschatten!' : this.done ? '' : `Ziel in ${Math.max(0, Math.round(this.L - this.d))} m`,
    ];
  },
  bot() {
    if (!this.weg) {
      if (this.tw < 0.02 && this.ab == null) P.a = 1;
      return;
    }
    const v = 14,
      kr = (W.cx(this.d + 26) - 2 * W.cx(this.d + 14) + W.cx(this.d + 2)) / 144;
    let u = this.innen(kr);
    for (const a of this.gg) {
      const e = a.d - this.d;
      if (e > 0 && e < 9 && Math.abs(a.x - u) < 1.7) u = a.x + (a.x > 0 ? -2.3 : 2.3);
    }
    const w = Math.atan2(W.cx(this.d + v) + u - this.x, v),
      e = w - mix(this.mo, this.hd, 0.7);
    K.l = e < -0.05 ? 1 : 0;
    K.r = e > 0.05 ? 1 : 0;
    const bw = this.bisWelle();
    K.u = this.air > 0.12 ? (this.boden() < 0.2 ? 1 : 0) : bw < 0.22 ? 0 : bw < 0.55 || Math.abs(e) < 0.22 ? 1 : 0;
    K.d = 0;
  },
};
