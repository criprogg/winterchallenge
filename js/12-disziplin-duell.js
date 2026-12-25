/* Snowboard-Duell (Probe): Parallel-Riesenslalom gegen einen Gegner.
   Halten legt das Brett auf die Kante und dreht eng, loslassen lässt es geradeaus gleiten */
function board(col) {
  const g = new T.BoxGeometry(0.27, 0.022, 1.56, 6, 1, 30),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i) / 0.78,
      e = ss(0.72, 1, Math.abs(z));
    p.setY(i, p.getY(i) + e * e * 0.1);
    p.setX(i, p.getX(i) * (0.88 + 0.14 * z * z) * Math.sqrt(1 - Math.pow(ss(0.84, 1.02, Math.abs(z)), 2) * 0.85));
  }
  g.computeVertexNormals();
  return new T.Mesh(g, GL(col));
}
// Snowboarder: seitlich auf dem Brett, der Körper steht quer zur Fahrt
function snowboarder(nat = null) {
  const g = new T.Group(),
    a = athlete({ skis: 0, poles: false, nat }),
    b = board(0xf6c21c),
    m = board(0x1c48d8);
  a.rotation.y = -PI / 2;
  a.position.y = 0.045;
  b.position.y = 0.012;
  m.position.y = 0.02;
  m.scale.set(0.55, 1, 0.9);
  g.add(b, m);
  bake(g);
  g.add(a);
  return Object.assign(g, { p: a.p, apply: a.apply, to: a.to });
}
EV.duell = {
  n: 'Snowboard-Duell',
  lb: ['Zeit', 'Tempo'],
  unit: 't',
  geg: 1,
  par: 27.5,
  streu: 2.5,
  desc: 'Zwei Kurse nebeneinander, ein Gegner. Das Brett dreht eng: Leg einen kurzen Schwung ums Tor und lass es dazwischen gerade laufen. Wer das Tor knapp und schon in Falllinie passiert, nimmt Schwung mit.',
  keys: [
    ['◀ ▶ halten', 'Brett auf die Kante: enger Schwung in diese Richtung'],
    ['Loslassen', 'Das Brett liegt flach und gleitet geradeaus. Flach ist am schnellsten'],
    ['Vor dem Tor', 'Früh einlenken, am Tor soll der Schwung halb fertig sein'],
    ['Serie', 'Perfekte Tore hintereinander geben immer mehr Tempo, ein Fehler beendet die Serie'],
  ],
  pad: ['l', 'r'],
  lab: { l: '◀', r: '▶' },
  neig: 1,
  ruhe: PO.stand,
  L: 400,
  // Mitte der eigenen Spur, der Gegner fährt gespiegelt daneben
  spur: -7.6,
  // Abstand der Tore, seitlicher Versatz
  gs: 25,
  ver: 3.2,
  // Breite der Spur zu jeder Seite, dahinter liegt Tiefschnee
  rand: 7.2,
  sl: 0.31,
  // Radius eines Schwungs auf der Kante in Metern
  rad: 8.5,
  tasten: () => 'lr',
  mk: () => snowboarder(),
  laut() {
    return { kante: this.done ? 0 : 0.06 + 0.4 * Math.abs(this.k) };
  },
  mapPts() {
    const o = [];
    for (let d = 0; d <= this.L; d += 6) o.push([this.spur + Math.sin((d / this.gs) * PI) * 3, d]);
    return o;
  },
  build() {
    newWorld('tag');
    const L = this.L;
    field({
      L,
      W0: 17,
      seed: 9,
      cx: () => 0,
      slope: (d) => (d < 0 ? 0.08 : mix(mix(0.2, this.sl, ss(0, 25, d)), -0.04, ss(L - 5, L + 70, d))),
    });
    // Tore: eine hohe Stange innen, außen eine kurze, dazwischen das Tuch. Vorbei geht es immer außen
    this.tore = [];
    const teile = [];
    for (let i = 0, d = 32; d < L - 12; i++, d += this.gs) {
      const s = i % 2 ? -1 : 1;
      this.tore.push({ d, s, x: s * this.ver });
      for (const [m, c] of [
        [this.spur, 0xe4222d],
        [-this.spur, 0x1550e0],
      ]) {
        const x = m + s * this.ver,
          y = W.h(x, -d);
        teile.push([new T.CylinderGeometry(0.05, 0.05, 1.5, 8).translate(x, y + 0.7, -d), c]);
        teile.push([new T.CylinderGeometry(0.04, 0.04, 0.8, 8).translate(x - s * 1.1, y + 0.4, -d), c]);
        const f = new T.Shape([
          new T.Vector2(0, 0.25),
          new T.Vector2(0, 1.05),
          new T.Vector2(-s * 1.1, 0.6),
          new T.Vector2(-s * 1.1, 0.3),
        ]);
        teile.push([new T.ExtrudeGeometry(f, { depth: 0.04, bevelEnabled: false }).translate(x, y, -d), c]);
      }
    }
    const m = new T.Mesh(merge(teile), bakeM);
    m.frustumCulled = false;
    m.castShadow = true;
    W.g.add(m);
    for (const s of [-1, 1]) {
      ribbon(-10, L + 50, (d, j) => [s * (15.4 + j * 0.5)], 0x1a52e8);
      grid(
        Math.ceil((L + 60) / 3),
        2,
        (i, j) => [V(s * 17, W.h(s * 17, -i * 3) + j * 1.15 - 0.1, -i * 3), [(-s * i * 3) / 26, j]],
        stoff({ map: netTex, side: T.DoubleSide }),
      );
    }
    arch(this.spur, W.h(this.spur, 1), 1, 7, 'START', 0xe4222d);
    arch(-this.spur, W.h(-this.spur, 1), 1, 7, 'START', 0x1238b4);
    arch(0, W.h(0, -L), -L, 30, 'ZIEL', 0xe4222d);
    ribbon(L - 0.5, L + 0.5, (d, j) => [(j - 0.5) * 30], 0xe4222d, 1);
    fansAlong(L - 120, L + 50, 19, 420);
    // Musterlauf für den Gegner: Weg und Zeit je Meter
    const o = this.neu();
    this.muster = [[0, o.x, 0, 0]];
    for (let t = 0; o.d < L + 60 && t < 90; t += 1 / 120) {
      this.lenke(o);
      this.fahre(o, 1 / 120);
      while (this.muster.length <= o.d) this.muster.push([t, o.x, o.hd, o.k]);
    }
  },
  neu: () => ({ x: 0, d: 0, v: 7, hd: 0, w: 0, s: 0, k: 0, gi: 0, miss: 0 }),
  // Fahrphysik eines Bretts. s gewünschte Kante von -1 bis 1, 0 heißt flach; k die tatsächlich aufgebaute
  fahre(o, dt) {
    o.k = mix(o.k, o.s, 1 - Math.exp(-15 * dt));
    o.w = (o.k * o.v) / this.rad;
    o.hd = clamp(o.hd + o.w * dt, -1.2, 1.2);
    const quer = Math.max(0, Math.abs(o.hd) - 0.62),
      g = o.d > this.L ? -4.5 : G * (this.sl - 0.015) * Math.cos(o.hd);
    o.v = Math.max(
      o.d > this.L ? 0 : 3,
      // Kante kostet, quer zum Hang rutscht das Brett und bremst
      o.v + (g - 0.3 - 0.0068 * o.v * o.v - 1.5 * Math.abs(o.k) - quer * 14) * dt,
    );
    o.x += Math.sin(o.hd) * o.v * dt;
    o.d += Math.cos(o.hd) * o.v * dt;
    if (Math.abs(o.x) > this.rand) {
      o.x = Math.sign(o.x) * this.rand;
      if (o.hd * o.x > 0) o.hd *= Math.exp(-7 * dt);
      o.v = Math.max(4, o.v - 6 * dt);
    }
    const t = this.tore[o.gi];
    if (t && o.d >= t.d) {
      o.gi++;
      return t.s * (o.x - t.x);
    }
    return null;
  },
  // Fahrweise eines sauberen Laufs: gerade auf das Tor zu, davor einlenken, danach auf das nächste ausrichten.
  // m Abstand zum Tor, vor Vorhalt in Sekunden. Liefert die Kante
  linie(o, m = 0.6, vor = 0.07) {
    const t = this.tore[o.gi];
    if (!t) return Math.abs(o.hd) > 0.06 ? -Math.sign(o.hd) : 0;
    const D = t.d - o.d,
      h = o.hd * t.s,
      R = this.rad;
    // Einlenken: Der halbe Schwung soll genau am Tor fertig sein
    if (h > 0 && D <= R * Math.sin(h) + o.v * vor) return -t.s;
    // Winkel, mit dem man samt Schwung am Tor richtig ankommt
    const q = Math.max(0, t.s * (t.x - o.x) + m);
    let a = 0.4;
    for (let i = 0; i < 6; i++) a = Math.atan(clamp((q - R * (1 - Math.cos(a))) / Math.max(3, D - R * Math.sin(a)), 0, 1.6));
    const e = a - h;
    return Math.abs(e) > 0.045 ? Math.sign(e) * t.s : 0;
  },
  lenke(o) {
    o.s = this.linie(o);
  },
  reset() {
    frei(actor);
    actor = this.mk();
    S.add(actor);
    if (this.gf) frei(this.gf);
    this.er = duell(2) || { n: 'Gegner', na: 'NOR', v: 34 };
    this.gf = snowboarder(this.er.n);
    this.gf.traverse((q) => (q.castShadow = false));
    W.g.add(this.gf);
    Object.assign(this, this.neu(), { t: 0, done: 0, rl: 0, grl: 0, zlu: 0, ez: 0, ei: 0 });
    this.gegner(0);
    this.place(0);
  },
  go() {
    say('Los!', 0.8);
    $('msg').style.color = '';
  },
  gegner(dt) {
    const M = this.muster,
      t = (this.t * M[this.L][0]) / this.er.v;
    let i = Math.min(this.ei || 0, M.length - 2);
    if (!dt) i = 0;
    while (i < M.length - 2 && M[i + 1][0] < t) i++;
    this.ei = i;
    const a = M[i],
      b = M[i + 1],
      f = clamp((t - a[0]) / Math.max(1e-3, b[0] - a[0]), 0, 1);
    this.ed = i + f;
    this.gx = -this.spur + mix(a[1], b[1], f);
    this.figur(this.gf, this.gx, this.ed, mix(a[2], b[2], f), a[3], dt, 'grl');
    this.gf.visible = !stg && mode !== 'replay' && this.ed - this.d > -9;
  },
  // Brett in den Schwung legen: rechts auf den Zehen, links auf den Fersen, dazwischen flach
  figur(g, x, d, hd, k, dt, rl) {
    const y = W.h(x, -d),
      p = W.h(x, -d - 0.5) - W.h(x, -d + 0.5);
    this[rl] = mix(this[rl], -k * 0.85, dt ? 1 - Math.exp(-10 * dt) : 1);
    g.position.set(x, y + 0.03, -d);
    g.rotation.order = 'YXZ';
    g.rotation.set(Math.atan(p), -hd, this[rl]);
    g.to(
      d > this.L + 25 ? this.steh : k > 0.35 ? this.zehen : k < -0.35 ? this.fersen : this.flach,
      dt ? 1 - Math.exp(-9 * dt) : 1,
    );
  },
  steh: pose({ torso: -0.12, head: 0.1, arL: 0.35, arR: 0.35, arZ: 0.55, el: 0.3, th: 0.35, sh: -0.6, outL: 0.3, outR: 0.3 }),
  flach: pose({ torso: -0.5, head: 0.35, arL: 0.6, arR: 0.6, arZ: 0.85, el: 0.3, th: 1.0, sh: -1.5, outL: 0.36, outR: 0.36 }),
  zehen: pose({ torso: -0.75, head: 0.45, arL: 0.9, arR: 0.9, arZ: 0.95, el: 0.2, th: 1.15, sh: -1.6, outL: 0.36, outR: 0.36 }),
  fersen: pose({ torso: -0.35, head: 0.25, arL: 1.3, arR: 1.3, arZ: 0.7, el: 0.25, th: 1.35, sh: -1.5, outL: 0.36, outR: 0.36 }),
  step(dt) {
    this.t += dt;
    for (const k in P) P[k] = 0;
    this.gegner(dt);
    const alt = this.s;
    if (this.done) this.s = clamp(-this.hd * 4, -1, 1);
    else if (window.__bot) this.lenke(this);
    else this.s = clamp(K.r - K.l, -1, 1);
    if (Math.abs(this.s) > 0.5 && Math.abs(alt) <= 0.5) burst(850, 0.08, 0.1);
    const e = this.fahre(this, dt);
    if (e != null && !this.done) {
      const schief = Math.abs(this.hd);
      if (e < -1.1) {
        this.miss++;
        this.v = Math.max(4, this.v * 0.35);
        wertung(-1, 'Tor verpasst!');
        groan();
        buzz([40, 30, 40]);
        tone(180, 0.3, 0.25, 'sawtooth');
      } else if (e < 0) {
        // Stange gestreift: erlaubt, kostet aber Schwung und die Serie
        this.v *= 0.88;
        burst(900, 0.1, 0.5);
        buzz(25);
        wertung(-1, 'Stange!', '#ffe9a8');
      } else if (e < 1.3 && schief < 0.3) {
        this.v += 0.7 * wertung(2, 'Perfekt');
        this.ez++;
      } else if (e < 2.2 && schief < 0.45) wertung(1, 'Gut');
      else wertung(0, e >= 2.2 ? 'Zu weit' : 'Zu spät eingelenkt');
    }
    if (Math.random() < 0.8 && this.v > 6)
      puff(actor.position, -this.k * 2.6, 0.5 + Math.abs(this.k), 0, 1 + Math.round(Math.abs(this.k) * 3), 1.1);
    if (Math.abs(this.ed - this.d) < 30 && Math.random() < 0.4) puff(this.gf.position, 0, 1, 0, 1, 1.1);
    if (!this.done && !this.zlu && this.L - this.d < 8) {
      this.zlu = 1;
      if (Math.abs(this.ed - this.d) < 5) lupe(1, 0.35);
    }
    if (!this.done && this.d >= this.L) {
      this.done = 1;
      const z = runT - this.er.v;
      finish(runT);
      say(z < 0 ? `Duell gewonnen! ${de(-z, 2)} s vorn` : `${this.er.n} gewinnt um ${de(z, 2)} s`, 3);
      $('msg').style.color = z < 0 ? '#8dffb8' : '#ffd0d0';
    }
    this.place(dt);
  },
  place(dt) {
    this.figur(actor, this.spur + this.x, this.d, this.hd, this.k, dt, 'rl');
  },
  cam(dt) {
    const q = actor.position.clone();
    // Ruhige Kamera zwischen Spur und Fahrer, etwas zum Gegner hin
    q.x = this.spur + this.x * 0.45 + 0.9;
    chase(q, 0, 6.4, 2.7, 12, dt, 7);
    fov(58 + this.v * 0.6, dt);
  },
  spd() {
    return this.v * 1.1;
  },
  hud() {
    // Hilfe nur beim Üben: wohin drücken
    if (ueb && mode === 'run' && !this.done) {
      const s = this.linie(this, 0.6, 0.3);
      meter(s > 0 ? '▶ halten' : s < 0 ? '◀ halten' : 'Laufen lassen', 0.5 + this.hd / 1.6, 0.5, 0.5);
    } else meter();
    const z = (this.d - this.ed) / Math.max(6, this.v);
    return [
      fmt(runT),
      `Gegen ${this.er.n}`,
      Math.round(this.v * 3.6) + ' km/h',
      this.done || this.d < 5 ? '' : z >= 0 ? `${de(z, 1)} s vorn` : `${de(-z, 1)} s zurück`,
    ];
  },
  bot() {},
};
