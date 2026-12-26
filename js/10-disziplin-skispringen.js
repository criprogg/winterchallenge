/* 2 – Skispringen */
EV.sprung = {
  kl: 0.0054,
  n: 'Skispringen',
  lb: ['Weite', 'Tempo'],
  side: 1,
  mapPts() {
    const o = [];
    for (let d = this.top - 4; d < 250; d += 3) o.push([d, -this.y(d)]);
    return o;
  },
  // Bewusst unter dem Autopiloten (Median 275), damit die Gegner für Menschen schlagbar bleiben
  par: 247,
  streu: 3,
  // Punkte Windausgleich je Einheit Wind
  wa: 11,
  unit: 'p',
  desc: 'Zwei Durchgänge auf der Großschanze. Weite und Haltungsnoten zählen.',
  keys: [
    ['1. Absprung', 'Tippe, wenn die Nadel im grünen Feld ist. „JETZT!“ kommt einen Moment vorher'],
    ['2. Flug', 'Böen drücken dich weg. Halte die Nadel mit ◀ ▶ im grünen Feld, sonst fehlen Meter und Noten'],
    ['3. Landung', 'Tippe, sobald „LANDEN: TIPPEN!“ erscheint'],
  ],
  pad: ['l', 'r', 'a'],
  lab: { l: '◀', r: '▶', a: 'Los' },
  // Der Flug (seit 15.5): Vier, fünf Böen drücken den Springer aus der Lage, und von selbst kommt er nicht zurück.
  // Bis 15.4 richtete er sich allein auf, wer nichts tat, verlor auf Leicht einen Meter
  kraft: () => [0.26, 0.36, 0.5][stufeJetzt()], // Stärke der Böen
  kippel: () => [0.12, 0.2, 0.35][stufeJetzt()], // je weiter daneben, desto stärker kippt es
  // Böen eines Fluges: Beginn, Dauer, Richtung und Stärke
  boeen() {
    const o = [];
    let s = Math.random() < 0.5 ? -1 : 1;
    for (let t = 0.45; t < 6; t += 0.95 + Math.random() * 0.35) {
      o.push([t, 0.8, s * (0.75 + Math.random() * 0.5)]);
      // Meist, aber nicht immer aus der anderen Richtung
      if (Math.random() < 0.6) s = -s;
    }
    return o;
  },
  // Bester Moment in Sekunden vor der Kante und halbe Breite des perfekten Fensters je Stufe
  tb: 0.11,
  tp: () => [0.06, 0.045, 0.03][stufeJetzt()] * gx.n,
  tf: () => [0.26, 0.2, 0.16][stufeJetzt()] * gx.n,
  // Güte des Absprungs: tt Sekunden vor der Kante, negativ ist danach
  guete(tt) {
    return clamp(1 - Math.max(0, Math.abs(tt - this.tb) - this.tp()) / this.tf(), 0.35, 1);
  },
  // Nur ein guter Absprung trägt weit. Auch ein verpatzter hebt noch über den Vorbau
  druck: (q) => 0.5 + 0.5 * Math.max(0, 1.5 * q - 0.5),
  sprungJetzt(tt) {
    this.q = this.guete(tt);
    this.fehl = this.q > 0.8 ? '' : tt > this.tb ? 'zu früh' : 'zu spät';
    tone(this.q > 0.6 ? 900 : 300, 0.12, 0.2);
    buzz(30, 0.8);
  },
  // Sekunden bis zum Aufsetzen
  rest() {
    return (this.py - this.y(this.d)) / Math.max(0.5, -this.vy - this.sl(this.d) * this.vx);
  },
  // Tippen irgendwo aufs Bild zählt wie die große Taste
  tippen: 1,
  laut() {
    return {
      kante: this.ph === 'in' ? this.v * 0.012 : this.ph === 'out' ? this.v * 0.016 : 0,
      rumpel: this.ph === 'in' ? this.v * 0.008 : 0,
    };
  },
  hell() {
    return this.ph === 'fly' && this.tm < 0 && this.rest() < 0.95;
  },
  tasten() {
    return this.ph !== 'fly' ? 'a' : this.hell() ? 'alle' : 'lr';
  },
  knopf() {
    return this.hell() ? 'Landen' : this.ph === 'sit' ? 'Los' : 'Sprung';
  },
  build() {
    newWorld('gold');
    const N = 520,
      IN = this.anlauf,
      // Größe der Schanze gegenüber K 120
      kf = (this.kf = this.K / 120),
      st = this.steil;
    const sl = (d) =>
      d < 0
        ? d > -9
          ? 0.19
          : d > -58
            ? mix(0.19, st, ss(-9, -58, d))
            : st
        : mix(mix(0.12, 0.7, ss(0, 58 * kf, d)), -0.02, ss(96 * kf, (this.hs + 49) * 1, d));
    const T1 = [];
    T1[0] = 0;
    for (let i = 1; i <= IN * 4; i++) T1[i] = T1[i - 1] + sl(-(i - 0.5) / 4) / 4;
    const T2 = [-2.6],
      AR = [0];
    for (let i = 1; i <= N * 2; i++) {
      const s = sl((i - 0.5) / 2);
      T2[i] = T2[i - 1] - s / 2;
      AR[i] = AR[i - 1] + Math.hypot(0.5, s / 2);
    }
    const lk = (t, q) => {
      q = clamp(q, 0, t.length - 1.01);
      const i = q | 0;
      return mix(t[i], t[i + 1], q - i);
    };
    this.sl = sl;
    this.top = -IN + 6;
    this.y = (d) => (d < 0 ? lk(T1, -d * 4) : lk(T2, d * 2));
    this.arc = (d) => lk(AR, d * 2);
    this.inv = (m) => {
      let i = 0;
      while (AR[i] < m) i++;
      return i / 2;
    };
    W.cx = () => 0;
    const base = (d) => (d >= 0 ? this.y(d) : -2.6 - 6 * ss(0, -25, d) + -d * 0.42);
    W.h = (x, z) => {
      const d = -z,
        w = mix(9, 26, ss(20, 170, d)),
        o = Math.max(0, Math.abs(x) - w);
      return base(d) + o * 0.1 * ss(-5, 30, d) + o * o * 0.0009 + (fbm(x * 0.05, z * 0.05) - 0.4) * Math.min(o / 12, 1) * 5;
    };
    const cols = [
      -420, -280, -190, -130, -90, -62, -44, -32, -24, -17, -11, -6, 0, 6, 11, 17, 24, 32, 44, 62, 90, 130, 190, 280, 420,
    ];
    grid(
      300,
      cols.length,
      (i, j) => {
        const d = -200 + i * 2.4,
          x = cols[j];
        return [V(x, W.h(x, -d), -d), null, Math.abs(x) < 25 ? [1, 1, 1] : [0.86, 0.9, 1]];
      },
      snowM(9),
    );
    // Anlauf
    const m = iceM(),
      sideM = bandeM();
    grid(
      IN + 1,
      2,
      (i, j) => {
        const d = -IN + i;
        return [V(-1.9 + j * 3.8, this.y(d), -d), [j, d / 6]];
      },
      m,
    );
    for (const s of [-1, 1])
      grid(
        IN + 1,
        3,
        (i, j) => {
          const d = -IN + i;
          return [V(s * 1.9, this.y(d) + [0.75, 0, -1.5][j], -d), [(-s * d) / 16, j ? 0 : 1]];
        },
        sideM,
      );
    for (const s of [-1, 1])
      grid(
        IN + 1,
        2,
        (i, j) => {
          const d = -IN + i;
          return [V(s * 0.27 + (j - 0.5) * 0.16, this.y(d) + 0.03, -d)];
        },
        eisFarbe(0x5f93cc, 0.5),
      );
    grid(
      IN + 1,
      2,
      (i, j) => {
        const d = -IN + i;
        return [V(1.9 - j * 3.8, this.y(d) - 1.5, -d)];
      },
      mat(0x0b1f66, { side: T.DoubleSide }),
    );
    for (let d = -12; d > -IN; d -= 16) {
      const y = this.y(d) - 1.5,
        b = W.h(0, -d),
        h = y - b;
      if (h > 1)
        for (const s of [-1, 1]) {
          const p = box(0.6, h, 0.6, mat(0xdfe6fb));
          p.position.set(s * 1.5, b + h / 2, -d);
          W.g.add(p);
        }
    }
    const tw = box(9, 9, 8, mat(0x1238b4));
    tw.position.set(0, this.y(-IN) + 2, IN + 7.5);
    W.g.add(tw);
    const win = new T.Mesh(new T.PlaneGeometry(7.6, 2.2), new T.MeshBasicMaterial({ color: 0xffd98a }));
    win.position.set(0, this.y(-IN) + 4.6, IN + 3.48);
    win.rotation.y = PI;
    W.g.add(win);
    const beam = box(3.6, 0.12, 0.4, mat(0xe4222d));
    beam.position.set(0, this.y(this.top) + 0.42, -this.top + 0.35);
    W.g.add(beam);
    const edge = box(3.8, 0.05, 0.5, mat(0xe4222d, { emissive: 0xe4222d, emissiveIntensity: 0.8 }));
    edge.position.set(0, 0.03, 0.25);
    W.g.add(edge);
    const line = (mt, c, t = 0.45) => {
      const d = this.inv(mt),
        w = mix(9, 24, ss(20, 170, d)),
        l = ribbon(d - t / 2, d + t / 2, (q, j) => [-w + 2 * w * j], c, t, { emissive: c, emissiveIntensity: 0.35 });
      return l;
    };
    for (let q = 60; q <= this.hs; q += 10) if (Math.abs(q - this.K) > 3) line(q, 0x2f66e8, 0.22);
    line(this.K, 0xe4222d, 0.6);
    line(this.hs, 0x1c9a55, 0.4);
    this.zeile = line;
    for (let q = 80; q <= 140; q += 20) {
      const d = this.inv(q),
        w = mix(9, 24, ss(20, 170, d)) + 2;
      for (const s of [-1, 1]) {
        const b = new T.Mesh(
          new T.PlaneGeometry(4, 2),
          new T.MeshBasicMaterial({ map: sign(q + ' m', '#1238b4', '#fff', 512, 256), side: T.DoubleSide }),
        );
        b.position.set(s * w, W.h(s * w, -d) + 1.6, -d);
        W.g.add(b);
      }
    }
    // Flutlicht, Kampfrichterturm, Trainertribüne und Stadion im Auslauf
    const a = new Sammler(),
      li = new Sammler(),
      ort = (d, u) => [u, W.h(u, -d), -d];
    for (const d of [-70, -15, 45, 105, 165, 225])
      for (const s of [-1, 1]) {
        const x = s * (d < 0 ? 22 : 46),
          b = W.h(x, -d),
          h = d < 0 ? 40 : 28;
        for (const q of [-0.5, 0.5]) a.kiste(0.24, h + 2, 0.24, 0x8893b8, x + q, b + h / 2 - 1, -d);
        for (let k = 2; k < h; k += 2.6) a.kiste(1.2, 0.1, 0.1, 0x8893b8, x, b + k, -d);
        a.kiste(5, 3, 0.4, 0x2c3a58, x, b + h, -d - 0.1);
        for (let q = -2; q <= 2; q++)
          for (const w of [-0.8, 0.8]) li.kiste(0.75, 1.1, 0.1, 0xfff6d8, x + q * 0.95, b + h + w, -d + 0.16);
      }
    {
      // Turm der Kampfrichter: fünf Fenster übereinander versetzt, mit Blick auf den Hang
      const d = 92 * kf,
        [x, y, z] = ort(d, -40);
      a.kiste(6, 26, 7, 0xe8edf5, x, y + 8, z);
      a.kiste(6.2, 1.2, 7.2, 0x1d4fc4, x, y + 13, z);
      for (let i = 0; i < 5; i++) {
        a.kiste(3, 2.3, 2.6, 0xdfe6f2, x + 3.6, y + 18.4 - i * 2.4, z + 6 - i * 3);
        li.kiste(
          0.1,
          1.2,
          2,
          nachtU.value || SKYN === 'abend' ? 0xffe6a8 : 0x6f93c4,
          x + 5.14,
          y + 18.6 - i * 2.4,
          z + 6 - i * 3,
        );
        a.kiste(3.4, 0.4, 3, 0xf6faff, x + 3.7, y + 19.7 - i * 2.4, z + 6 - i * 3);
      }
      a.kiste(6.8, 0.6, 7.8, 0xf6faff, x, y + 21.3, z);
    }
    {
      // Trainer neben dem Schanzentisch
      const [x, y, z] = ort(6, 13);
      a.kiste(3, 8, 9, 0x6f7fa6, x, y - 2.4, z);
      a.kiste(3.1, 1, 0.1, 0xe2303a, x, y + 2.1, z + 4.5);
      a.kiste(0.1, 1, 9, 0xe2303a, x - 1.5, y + 2.1, z);
      sprites([0, 1, 2, 3, 4].map((i) => [x - 0.3, y + 1.6, z + 3.2 - i * 1.5, 1.05, 2.1, i % 2 ? 20 : 21, 0, 0]));
    }
    const f = [];
    for (const s of [-1, 1]) tribuene(a, f, ort, 168 * kf, 168 * kf + 88, s, 29, 10, mkRng(12 + s));
    crowd(f);
    a.netz();
    li.netz(leuchtM);
    const belegt = verstreue(
      (r) => {
        const d = 110 + r() * 260,
          s = r() < 0.5 ? -1 : 1,
          o = 24 + r() * 60;
        return [s * (28 + o), -d, o, s > 0 ? -PI / 2 : PI / 2];
      },
      W.h,
      { haeuser: 0.8, felsen: 0.4 },
    );
    const r = mkRng(9),
      t = [];
    for (let i = 0; i < 1500; i++) {
      const d = r() * 560 - 160,
        s = r() < 0.5 ? -1 : 1,
        x = s * (50 + Math.pow(r(), 1.6) * 260);
      if (belegt.some(([p, q, b]) => Math.hypot(p - x, q + d) < b + 2)) continue;
      t.push([x, W.h(x, -d) - 0.3, -d, 0.9 + r(), r() * 6, 1.1]);
    }
    inst(treeG, t);
  },
  reset() {
    Object.assign(this, { rd: 1, pts: [], info: '', prot: [] });
    this.init();
  },
  init() {
    frei(actor);
    actor = athlete({ skis: 2.5, poles: false, skiCol: 0xf7c81e });
    S.add(actor);
    rec = [];
    Object.assign(this, {
      ph: 'sit',
      d: this.top,
      py: this.y(this.top),
      v: 0,
      vx: 0,
      vy: 0,
      e: 0,
      es: 0,
      en: 0,
      t: 0,
      q: 0,
      zlu: 0,
      st: 0,
      tm: -1,
      zla: 0,
      nach: 0,
      fehl: '',
      x: 0,
      wd: (Math.random() - 0.4) * 2.4,
      sd: Math.random() * 99,
      bo: this.boeen(),
      sc: 0,
    });
    actor.to(PO.sit, 1);
    actor.position.set(0, this.py + 0.05, -this.d);
    actor.rotation.set(-Math.atan(0.7), 0, 0);
    camSnap = true;
    this.bestlinie();
    if (mode === 'run') say(`${this.rd}. Durchgang`);
  },
  // Grüne Linie wie im Fernsehen: So weit muss es gehen, um in Führung zu liegen (gute Noten vorausgesetzt)
  bestlinie() {
    frei(this.bl);
    this.bl = null;
    const v = rivals[0] && rivals[0].v;
    if (!v || !this.zeile) return;
    const noch = this.pts.length ? v - this.pts[0] : v / 2,
      m = clamp(this.K + (noch - 60 - 55.5 + this.wd * this.wa) / 1.8, 70, this.hs + 12);
    this.bl = this.zeile(m, 0x18c25a, 1.1);
  },
  go() {
    say('Tippen zum Losfahren', 2.5);
    $('msg').style.color = '';
  },
  step(dt) {
    const A = P.a;
    P.a = 0;
    this.t += dt;
    const e = 1 - Math.exp(-9 * dt);
    let pt = 0;
    if (this.ph === 'sit') {
      actor.to(PO.sit, e);
      if (A || this.t > 12) {
        this.ph = 'in';
        this.v = 1.5;
        this.t = 0;
        tone(500, 0.1, 0.2);
      }
      return;
    }
    if (this.ph === 'in') {
      const s = this.sl(this.d),
        c = 1 / Math.hypot(1, s);
      this.v += (G * s * c - 0.5 * gx.m - 0.0027 * gx.a * this.v * this.v) * dt;
      this.d += this.v * c * dt;
      this.py = this.y(this.d);
      pt = -Math.atan(s);
      // Zeitlupe nur in der Übung. Im Wettkampf war der Absprung damit zu leicht
      if (ueb && !this.zla && this.d > -this.v * 0.62) {
        this.zla = 1;
        lupe(1.55, 0.42);
      }
      // Tippen weit vor dem Tisch zählt nicht
      if (A && !this.jp && this.d > -this.v * 0.75) {
        this.jp = 1;
        this.sprungJetzt(-this.d / this.v);
      }
      actor.to(this.jp ? PO.stand : PO.inrun, this.jp ? 1 - Math.exp(-14 * dt) : e);
      if (this.d >= 0) {
        this.ph = 'fly';
        this.t = 0;
        // Nach der Kante läuft die Zeit zügig wieder normal
        luT = Math.min(luT, 0.25);
        // Kurz nach der Kante gilt ein Tipp noch als später Absprung
        this.nach = this.jp ? 0 : 0.14;
        if (!this.jp) {
          this.q = 0.3;
          this.fehl = 'verpasst';
        }
        const v = this.v;
        this.vx = v * 0.982;
        this.vy = -v * 0.186 + 2.7 * gx.k * this.druck(this.q);
        this.py = 0;
        this.e = (1 - this.q) * 0.55 * (Math.random() < 0.5 ? -1 : 1);
        // Ein guter Absprung braucht keinen Kommentar, man sieht ihn an der Weite
        if (this.fehl) say(this.jp ? `Absprung ${this.fehl}` : 'Absprung verpasst', 1.1);
        burst(500, 0.4, 0.4);
        this.jp = 0;
      }
    } else if (this.ph === 'fly') {
      let gu = 0;
      for (const b of this.bo) {
        const u = (this.t - b[0]) / b[1];
        if (u > 0 && u < 1) gu += b[2] * Math.sin(u * PI) ** 2 * 2;
        // Man hört und spürt die Böe kommen
        if (u > 0 && !b[3]) {
          b[3] = 1;
          burst(420, 0.55, 0.3, 'bandpass');
          buzz(22, 0.4);
        }
      }
      gu *= this.kraft() * this.boe * gx.t;
      if (this.nach > 0) {
        this.nach -= dt;
        if (A) {
          const alt = this.q;
          this.sprungJetzt(this.nach - 0.14);
          this.vy += 2.7 * gx.k * (this.druck(this.q) - this.druck(alt));
          this.e *= 0.6;
          this.nach = 0;
          say('Später Absprung', 1);
          return;
        }
      }
      this.st = mix(this.st, clamp(K.u - K.d + K.r - K.l, -1, 1), 1 - Math.exp(-14 * dt));
      this.e += (this.st * 1.9 + this.e * this.kippel() * gx.t + gu) * dt;
      this.e = clamp(this.e, -1.35, 1.35);
      this.es += Math.abs(this.e) * dt;
      this.en += dt;
      const vv = Math.hypot(this.vx, this.vy),
        up = ss(0, 0.45, this.t),
        bad = Math.abs(this.e) > 1.2,
        tl = this.tm >= 0 ? 0.8 : 1,
        lf =
          this.kl *
          (1.1 - 0.1 * gx.a) *
          (1 + this.wd * 0.03) *
          Math.max(0, 1 - 0.75 * this.e * this.e) *
          (bad ? 0.5 : 1) *
          up *
          tl *
          vv,
        dr = 0.0021 * (1 + Math.abs(this.e)) * vv;
      this.vx += (-lf * this.vy * 1 - dr * this.vx) * dt * (this.vy < 0 ? 1 : 1);
      this.vy += (-G + lf * this.vx - dr * this.vy) * dt;
      this.d += this.vx * dt;
      this.py += this.vy * dt;
      const h = this.py - this.y(this.d);
      // Zu frühes Drücken schadet nicht, es zählt nur einfach nicht
      if (A && this.tm < 0 && this.rest() < 1.05) {
        this.tm = 0;
        tone(700, 0.08, 0.15);
      } else if (this.tm >= 0) this.tm += dt;
      actor.to(this.tm >= 0 ? PO.tele : PO.fly, this.tm >= 0 ? 1 - Math.exp(-7 * dt) : 1 - Math.exp(-6 * dt));
      pt = mix(0.12 - this.e * 0.42, -Math.atan(this.sl(this.d)), this.tm >= 0 ? ss(0, 0.4, this.tm) : 0);
      if (!this.zlu && this.t > 1.6 && this.rest() < 1.1 && this.arc(this.d) > 95) {
        this.zlu = 1;
        lupe(1.1, 0.5);
      }
      if (h <= 0 && this.d > 3) {
        this.land();
      }
    } else {
      const s = this.sl(this.d),
        c = 1 / Math.hypot(1, s);
      this.v += (G * s * c - 0.4 - 0.004 * this.v * this.v - (this.d > 175 * this.kf ? 7 : 0)) * dt;
      this.v = Math.max(0, this.v);
      this.d += this.v * c * dt;
      this.py = this.y(this.d);
      pt = -Math.atan(s);
      actor.to(
        this.fell
          ? PO.fall
          : this.t < 1
            ? this.tk
              ? PO.tele
              : PO.carve
            : this.v < 6 && this.dist > this.K - 5
              ? PO.cheer
              : PO.stand,
        e,
      );
      if (this.v > 4 && Math.random() < 0.5) puff(actor.position, 0, 1.5, 0, 1);
      if (this.t > 4.4 && !this.sc) {
        this.sc = 1;
        if (this.rd === 1) {
          this.rd = 2;
          this.init();
          // Beide Sprünge zählen: Nach dem ersten steht knapp die Hälfte fest
          zwischenstand(this.pts[0], () => 0.45 + Math.random() * 0.1);
        } else finish(this.pts[0] + this.pts[1]);
      }
    }
    this.pt = mix(this.pt || 0, pt, this.ph === 'fly' ? 0.09 : 0.2);
    actor.position.set(0, this.py + 0.04, -this.d);
    actor.rotation.order = 'YXZ';
    actor.rotation.set(
      this.pt,
      0,
      this.ph === 'fly' ? Math.sin(this.t * 3 + this.sd) * Math.abs(this.e) * 0.12 : this.fell ? actor.p.roll : 0,
    );
  },
  land() {
    this.py = this.y(this.d);
    this.dist = Math.round(this.arc(this.d) * 2) / 2;
    this.v = this.vx * 1.05;
    this.tk = this.tm > 0.08;
    // Telemark zu spät oder zu früh gesetzt kostet Noten
    this.tl = this.tm < 0.25 ? 1.2 : this.tm > 0.8 ? 0.9 : 0;
    // Hinter der Hillsize wird der Hang flach: Der Druck ist dort kaum noch sauber zu stehen
    this.tl += clamp((this.dist - this.hs) * 0.22, 0, 2);
    this.fell = Math.abs(this.e) > 1.12 || (this.dist > this.hs + 9 && !this.tk);
    const ae = this.es / Math.max(this.en, 0.1);
    this.ph = 'out';
    this.t = 0;
    puff(actor.position, 0, 2.5, -8, 45, 3);
    burst(160, 0.4, 0.8, 'lowpass');
    buzz(70);
    const j = [];
    for (let i = 0; i < 5; i++)
      j.push(
        Math.round(
          2 * clamp(19.8 - ae * 5.5 - (this.tk ? this.tl : 2.8) - (this.fell ? 7 : 0) + (Math.random() - 0.5) * 0.9, 5, 20),
        ) / 2,
      );
    j.sort((a, b) => a - b);
    const st = j[1] + j[2] + j[3],
      // Windausgleich wie im Weltcup: Aufwind kostet Punkte, Rückenwind bringt welche
      wp = Math.round(-this.wd * this.wa * 10) / 10,
      p = Math.max(0, 60 + 1.8 * (this.dist - this.K) + st + wp);
    this.pts.push(p);
    this.prot.push([
      ['Durchgang', `${this.rd}.`],
      ['Absprung', Math.round(this.q * 100) + ' %'],
      ['Haltung', Math.round(clamp(1 - ae * 1.4, 0, 1) * 100) + ' %'],
      ['Telemark', this.fell ? 'Sturz' : this.tk ? 'ja' : 'nein'],
      ['Weite', de(this.dist, 1) + ' m'],
      ['Wind', (wp < 0 ? '−' : '+') + de(Math.abs(wp), 1)],
      ['Punkte', de(p, 1)],
    ]);
    // Was am meisten gekostet hat
    const tipp = this.fell
      ? 'Nadel in der Mitte halten'
      : this.fehl
        ? `Absprung ${this.fehl}`
        : ae > 0.45
          ? 'Haltung unruhig'
          : !this.tk
            ? 'Landung nicht getippt'
            : '';
    this.info = `${tipp && tipp + '. '}Noten ${j.map((x) => de(x, 1)).join(' ')}, Wind ${wp < 0 ? '−' : '+'}${de(Math.abs(wp), 1)}`;
    say(`${de(this.dist, 1)} m`, 3.4);
    W.excite = this.dist > this.K - 5 ? 1 : 0.5;
    if (!this.fell && this.dist > 100) cheer();
    else groan();
  },
  cam(dt) {
    if (this.ph === 'fly') {
      chase(actor.position, -0.42, 9, 2.6, 3, dt, 2.2, -0.4);
      fov(60, dt);
    } else if (this.ph === 'out') {
      chase(actor.position, -0.3, 9.5, 3.4, 4, dt, 2);
      fov(58, dt);
    } else {
      chase(actor.position, 0.0, 5.2, 2.2 + this.sl(this.d) * 5.2, 12, dt, 7, -this.sl(this.d) * 9);
      fov(60 + this.v * 0.35, dt);
    }
  },
  spd() {
    return this.ph === 'fly' ? Math.hypot(this.vx, this.vy) : this.v;
  },
  hud() {
    const la = this.hell(),
      // Zeit bis zur Kante
      tt = this.ph === 'in' ? -this.d / Math.max(this.v, 1) : 9,
      e = this.e;
    if (this.ph === 'in' && tt < 1.3 && !this.jp) {
      // Das Zeichen kommt rund 0,3 s vor dem besten Moment, das entspricht der Reaktionszeit
      const u = (t) => 0.9 - (t / 1.3) * 0.9,
        w = this.tp() + 0.2 * this.tf();
      meter(tt < this.tb + 0.32 ? 'JETZT!' : 'Bereit machen …', u(tt), u(this.tb + w), u(this.tb - w));
    } else if (this.ph === 'fly')
      meter(
        la ? 'LANDEN: TIPPEN!' : this.tm >= 0 ? 'Telemark' : e > 0.3 ? '◀ gegensteuern' : e < -0.3 ? '▶ gegensteuern' : 'Haltung',
        0.5 + e / 2.7,
        0.39,
        0.61,
      );
    else meter();
    const l = Math.max(0, this.ph === 'fly' ? this.arc(this.d) : this.dist && this.ph === 'out' ? this.dist : 0);
    return [
      de(l, 1) + ' m',
      this.ph === 'out' ? this.info : `${this.rd}. Durchgang, Aufwind ${this.wd >= 0 ? '+' : '−'}${de(Math.abs(this.wd), 1)}`,
      Math.round(this.spd() * 3.6) + ' km/h',
      (this.pts.length
        ? `Bisher ${de(
            this.pts.reduce((a, b) => a + b),
            1,
          )} P, `
        : '') + `zu schlagen ${de(rivals[0].v, 1)} P`,
    ];
  },
  bot() {
    if (this.ph === 'sit') {
      if (this.t > 0.4) P.a = 1;
    } else if (this.ph === 'in') {
      if (this.d > -this.v * this.tb && !this.jp) P.a = 1;
    } else if (this.ph === 'fly') {
      const u = -this.e * 3.5 - this.st * 0.35;
      K.r = u > 0.12 ? Math.min(1, u) : 0;
      K.l = u < -0.12 ? Math.min(1, -u) : 0;
      if (this.t > 1.5 && this.rest() < 0.5) P.a = 1;
    }
  },
};
