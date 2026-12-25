/* Snowboard-Duell (Probe): Parallel-Riesenslalom gegen einen Gegner, gefahren mit einer einzigen Taste.
   Ein Snowboard fährt immer auf einer Kante: halten = Rechtsschwung, loslassen = Linksschwung */
EV.duell = {
  n: 'Snowboard-Duell',
  lb: ['Zeit', 'Tempo'],
  unit: 't',
  geg: 1,
  par: 28.2,
  desc: 'Zwei Kurse nebeneinander, ein Gegner, eine Taste. Halten legt das Brett auf die rechte Kante, loslassen auf die linke. Wer im richtigen Moment wechselt, fährt eng am Tor und wird schneller.',
  keys: [
    ['Halten', 'Rechtsschwung'],
    ['Loslassen', 'Linksschwung'],
    ['Wann?', 'Wenn die Nadel im grünen Feld ist und die Taste grün leuchtet'],
    ['Eng am Tor', 'Je knapper vorbei, desto mehr Tempo. Ein verpasstes Tor bremst stark'],
  ],
  pad: ['a'],
  lab: { a: 'Halten' },
  ruhe: PO.stand,
  L: 385,
  // Mitte der eigenen Spur, der Gegner fährt gespiegelt daneben
  spur: -7.6,
  // Abstand der Tore, seitlicher Versatz
  gs: 30,
  ver: 3,
  // Breite der Spur zu jeder Seite, dahinter liegt Tiefschnee
  rand: 7,
  // Ab diesem vorausberechneten Abstand leuchtet die Taste, und so weit darf man die Stange streifen
  ab: -0.9,
  toleranz: -1.4,
  sl: 0.31,
  // Größter Winkel zur Falllinie und wie schnell das Brett dorthin dreht
  am: 0.6,
  dr: 2,
  tasten: () => 'a',
  mk: () => EV.pipe.mk(),
  laut() {
    return { kante: this.done ? 0 : 0.1 + 0.3 * Math.abs(this.hd) };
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
          new T.Vector2(0, 0.35),
          new T.Vector2(0, 1.35),
          new T.Vector2(-s * 1.1, 0.75),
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
    this.muster = [[0, o.x, 0, 1]];
    for (let t = 0; o.d < L + 60 && t < 90; t += 1 / 120) {
      this.lenke(o);
      this.fahre(o, 1 / 120);
      while (this.muster.length <= o.d) this.muster.push([t, o.x, o.hd, o.s]);
    }
  },
  neu: () => ({ x: 0, d: 0, v: 7, hd: 0, w: 0, s: 1, k: 1, gi: 0, miss: 0 }),
  // Fahrphysik eines Bretts. s Kante: 1 rechts, -1 links; k ist die weich umgelegte Kante
  fahre(o, dt) {
    o.k = mix(o.k, o.s, 1 - Math.exp(-14 * dt));
    // Fester Radius wie bei einem echten Brett: schneller heißt auch schneller drehen
    o.w = ((o.k * this.am - o.hd) * this.dr * o.v) / 14;
    o.hd += o.w * dt;
    const g = o.d > this.L ? -4.5 : G * (this.sl - 0.015) * Math.cos(o.hd);
    o.v = Math.max(o.d > this.L ? 0 : 3, o.v + (g - 0.3 - 0.0056 * o.v * o.v - 0.035 * Math.abs(o.w) * o.v) * dt);
    o.x += Math.sin(o.hd) * o.v * dt;
    o.d += Math.cos(o.hd) * o.v * dt;
    // Spurrand: Tiefschnee
    if (Math.abs(o.x) > this.rand) {
      o.x = Math.sign(o.x) * this.rand;
      if (o.hd * o.x > 0) o.hd *= Math.exp(-7 * dt);
      o.v = Math.max(4, o.v - 5 * dt);
    }
    const t = this.tore[o.gi];
    if (t && o.d >= t.d) {
      o.gi++;
      return t.s * (o.x - t.x);
    }
    return null;
  },
  // Wechselt man jetzt die Kante: Wie weit kommt man am nächsten Tor vorbei? Negativ heißt verpasst
  vorschau(o) {
    const t = this.tore[o.gi];
    if (!t || o.s !== t.s) return null;
    let { x, d, hd, k } = o,
      n = 0;
    const h = 0.03;
    while (d < t.d && n++ < 90) {
      k = mix(k, -o.s, 1 - Math.exp(-14 * h));
      hd += ((k * this.am - hd) * this.dr * h * o.v) / 14;
      x += Math.sin(hd) * o.v * h;
      d += Math.cos(hd) * o.v * h;
    }
    return t.s * (x - t.x);
  },
  lenke(o) {
    const c = this.vorschau(o),
      t = this.tore[o.gi];
    if (c != null && c > 0.8) {
      o.s = -o.s;
      o.um = o.gi;
    } else if (t && o.s !== t.s && o.um !== o.gi) o.s = t.s; // nach einem Fehler wieder auf die richtige Kante
  },
  reset() {
    frei(actor);
    actor = this.mk();
    S.add(actor);
    if (this.gf) frei(this.gf);
    this.er = duell(2) || { n: 'Gegner', na: 'NOR', v: 34 };
    this.gf = EV.pipe.mk(this.er.n);
    this.gf.traverse((q) => (q.castShadow = false));
    W.g.add(this.gf);
    Object.assign(this, this.neu(), { t: 0, done: 0, rl: 0, grl: 0, c: null, zlu: 0, finger: zug.n, ez: 0, um: -1, ei: 0 });
    this.gegner(0);
    this.place(0);
  },
  go() {
    say('Los!', 0.8);
    $('msg').style.color = '';
    this.finger = zug.n;
  },
  // Taste oder Finger irgendwo auf dem Bild
  gehalten() {
    return !!(K.a || (zug.an && zug.n !== this.finger));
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
  // Brett in den Schwung legen: rechts auf den Zehen, links auf den Fersen
  figur(g, x, d, hd, s, dt, rl) {
    const y = W.h(x, -d),
      p = W.h(x, -d - 0.5) - W.h(x, -d + 0.5);
    this[rl] = mix(this[rl], -s * (0.25 + 0.55 * Math.min(1, Math.abs(hd) + 0.35)), dt ? 1 - Math.exp(-7 * dt) : 1);
    if (d < 0.5 || d > this.L + 20) this[rl] *= 0.4;
    g.position.set(x, y + 0.03, -d);
    g.rotation.order = 'YXZ';
    g.rotation.set(Math.atan(p), -hd, this[rl]);
    g.to(d > this.L + 25 ? EV.pipe.steh : s > 0 ? this.zehen : this.fersen, dt ? 1 - Math.exp(-8 * dt) : 1);
  },
  zehen: pose({ torso: -0.75, head: 0.45, arL: 0.9, arR: 0.9, arZ: 0.95, el: 0.2, th: 1.15, sh: -1.6, outL: 0.36, outR: 0.36 }),
  fersen: pose({ torso: -0.35, head: 0.25, arL: 1.3, arR: 1.3, arZ: 0.7, el: 0.25, th: 1.35, sh: -1.5, outL: 0.36, outR: 0.36 }),
  step(dt) {
    this.t += dt;
    for (const k in P) P[k] = 0;
    this.gegner(dt);
    if (!this.done) {
      const s = window.__bot ? this.s : this.gehalten() ? 1 : -1;
      if (s !== this.s) {
        const q = this.tore[this.gi];
        // Kante für dieses Tor schon gewechselt?
        // Viel zu früh losgelassen gilt nicht, dann leuchtet die Taste gleich wieder
        if (q && this.s === q.s) this.um = this.c != null && this.c > -2.6 ? this.gi : -1;
        else if (this.um === this.gi) this.um = -1;
        this.s = s;
        burst(s > 0 ? 900 : 700, 0.09, 0.12);
        buzz(8, 0.4);
      }
      if (window.__bot) this.lenke(this);
    } else this.s = -Math.sign(this.x || 1);
    const e = this.fahre(this, dt);
    if (e != null && !this.done) {
      const m = $('msg').style;
      if (e < this.toleranz) {
        this.miss++;
        this.v = Math.max(4, this.v * 0.42);
        say('Tor verpasst!', 1);
        m.color = '#ffd0d0';
        groan();
        buzz([40, 30, 40]);
        tone(180, 0.3, 0.25, 'sawtooth');
      } else if (e < 0) {
        // Stange gestreift: erlaubt, kostet aber Schwung
        this.v *= 0.92;
        burst(900, 0.1, 0.5);
        buzz(25);
        say('Stange!', 0.5);
        m.color = '#ffe9a8';
      } else if (e < 1.1) {
        this.v += 0.55;
        this.ez++;
        say('Eng!', 0.5);
        m.color = '#8dffb8';
        tone(980, 0.08, 0.12, 'triangle');
        buzz(15, 0.6);
      } else tone(760, 0.06, 0.06, 'triangle');
    }
    this.c = this.vorschau(this);
    if (Math.random() < 0.8 && this.v > 6) puff(actor.position, -this.k * 2.2, 1, 0, 1 + (Math.abs(this.w) > 0.5 ? 2 : 0), 1.1);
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
    this.figur(actor, this.spur + this.x, this.d, this.hd, this.s, dt, 'rl');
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
  // Auf der falschen Kante, das Tor kommt aber noch
  falsch() {
    const q = this.tore[this.gi];
    return !!q && this.s !== q.s && this.um !== this.gi;
  },
  // Grün: Jetzt wechseln und man kommt knapp bis bequem am Tor vorbei
  hell() {
    return !this.done && mode === 'run' && (this.falsch() || (this.c != null && this.c > this.ab && this.c < 3));
  },
  knopf() {
    return this.hell() ? (this.s > 0 ? 'Loslassen!' : 'Halten!') : this.s > 0 ? 'Halten …' : 'Frei …';
  },
  hud() {
    if (mode !== 'run' || this.done) meter();
    else {
      const c = this.c;
      // Nadel: Abstand zum nächsten Tor, wenn man jetzt wechselt
      meter(
        this.hell() ? (this.s > 0 ? 'LOSLASSEN!' : 'HALTEN!') : c == null ? 'Gut so' : c >= 3 ? 'Spät!' : 'Warten …',
        this.falsch() ? 0.65 : c == null ? 0 : clamp((c + 7) / 13, 0, 1),
        6 / 13,
        10 / 13,
      );
    }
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
