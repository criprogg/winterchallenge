/* Piste: Fahrphysik auf Ski, Gelände, Netze */
// Keine eigene Disziplin mehr, aber die Grundlage für Skicross
const PISTE = {
  n: 'Riesenslalom',
  lb: ['Zeit', 'Tempo'],
  par: 56.5,
  sp: [0.377, 0.69],
  unit: 't',
  desc: 'Fahre zwischen den Torstangen durch. Jedes verpasste Tor kostet zwei Sekunden, ein Sturz ins Netz noch mehr.',
  keys: [
    ['◀ ▶', 'Schwung steuern. Der Daumen darf zwischen beiden gleiten'],
    ['Hocke', 'Schneller, aber träger'],
    ['Bremse', 'Kanten einsetzen, bremsen, eng drehen'],
  ],
  pad: ['l', 'r', 'u', 'd'],
  lab: { u: 'Hocke', d: 'Bremse' },
  neig: 1,
  mitte: 1.2, // wie stark sich die Ski ohne Lenken ausrichten
  wende: 1, // Drehfreude
  tor: 4, // halbe Torbreite
  kratz: 0.055, // Tempoverlust beim Drehen
  strafe: [2], // Sekunden je verpasstem Tor: erstes, zweites ... Der letzte Wert gilt für alle weiteren
  ver: 4.5, // seitlicher Versatz der Tore
  ruhe: PO.stand,
  laut() {
    return {
      kante: this.air
        ? 0
        : clamp(Math.abs(this.w) * this.v * 0.055 + (K.d ? 0.5 : 0) * Math.min(1, this.v / 12) + this.v * 0.004, 0, 1),
    };
  },
  L: 1300,
  // halbe Pistenbreite, Abstand des Netzes
  hb: 17,
  nz: 18.9,
  kv: (d) => 24 * Math.sin(d / 92 + vp()) + 11 * Math.sin(d / 47 + 1 + vp() * 2),
  ju: [430, 900],
  sg: 0.33,
  gs: 41,
  dk: [0.0036, 0.0022],
  mapPts() {
    const o = [];
    for (let d = 0; d <= this.L; d += 10) o.push([W.cx(d), d]);
    return o;
  },
  build() {
    newWorld(this.himmel || 'tag');
    const L = this.L,
      ju = this.ju;
    field({
      L,
      W0: this.hb,
      bank: this.bank,
      ...(this.quer && { quer: (d, u) => this.quer(d, u), spalten: this.spalten, reihe: 1.5 }),
      side: this.seite,
      cx: (d) => {
        if (this.linie) return this.linie(d);
        const a = ss(20, 160, d) * (1 - ss(L - 120, L - 20, d));
        return vm() * a * this.kv(d);
      },
      slope: (d) =>
        d < 0
          ? 0.06
          : mix(mix(0.24, this.sg + 0.1 * Math.sin(d / 85), ss(0, 50, d)), -0.05, ss(L - 10, L + 90, d)) +
            ju.reduce(
              (s, j) =>
                s +
                (d > j - 24 && d < j
                  ? -0.16 * Math.sin(((d - j + 24) / 24) * PI)
                  : d >= j && d < j + 22
                    ? 0.24 * Math.sin(((d - j) / 22) * PI)
                    : 0),
              0,
            ) +
            (this.well ? this.well(d) : 0),
    });
    this.gates = [];
    const r = mkRng(11 + (ven ? ven.nr * 7 : 0));
    let s = 1,
      k = 0;
    for (let d = 95; this.gs && d < L - 50; d += this.gs + r() * 10) {
      s = -s;
      const x = W.cx(d) + s * (this.ver + r() * 3.5);
      this.gates.push({ d, x, ok: null, c: k++ % 2 });
    }
    const gG = [0xe4222d, 0x1550e0].flatMap((c) =>
        [-1, 1].map((s) =>
          merge([
            [new T.CylinderGeometry(0.045, 0.045, 2.1, 10).translate(0, 1, 0), c],
            [new T.CylinderGeometry(0.045, 0.045, 2.1, 10).translate(s * 1.2, 1, 0), c],
            [new T.BoxGeometry(1.2, 0.8, 0.03).translate(s * 0.6, 1.35, 0), c],
          ]),
        ),
      ),
      gM = stoff({ vertexColors: true });
    for (const g of this.gates) {
      g.p = [-1, 1].map((s) => {
        const o = new T.Mesh(gG[g.c * 2 + (s > 0 ? 1 : 0)], gM),
          x = g.x + s * this.tor;
        o.position.set(x, W.h(x, -g.d), -g.d);
        W.g.add(o);
        return o;
      });
    }
    for (const s of [-1, 1]) {
      ribbon(-10, L + 60, (d, j) => [W.cx(d) + s * (this.hb - 1.2 + j * 0.9)], 0x1a52e8);
      const n = Math.ceil((L + 60) / 3);
      grid(
        n,
        2,
        (i, j) => {
          const d = i * 3,
            x = W.cx(d) + s * (this.nz + 0.5);
          return [V(x, W.h(x, -d) + j * 1.15 - 0.1, -d), [(-s * d) / 26, j]];
        },
        stoff({ map: netTex, side: T.DoubleSide }),
      );
    }
    // Pfosten und Oberkante der Banden, alle in einem Netz
    const pf = [];
    for (const s of [-1, 1])
      for (let d = 0; d < L + 57; d += 6) {
        const x = W.cx(d) + s * (this.nz + 0.56),
          y = W.h(x, -d),
          x2 = W.cx(d + 6) + s * (this.nz + 0.56),
          y2 = W.h(x2, -d - 6),
          n = Math.hypot(x2 - x, y2 - y, 6);
        pf.push([new T.BoxGeometry(0.09, 1.5, 0.09).translate(x, y + 0.6, -d), 0x24345c]);
        pf.push([
          new T.BoxGeometry(0.07, 0.07, n)
            .rotateX(Math.asin((y2 - y) / n))
            .rotateY(-Math.atan2(x2 - x, 6))
            .translate((x + x2) / 2, (y + y2) / 2 + 1.07, -d - 3),
          0x24345c,
        ]);
      }
    W.g.add(new T.Mesh(merge(pf), bakeM));
    arch(W.cx(3), W.h(W.cx(3), -3), -3, 9, 'START', 0x1238b4);
    arch(W.cx(L), W.h(W.cx(L), -L), -L, this.hb + 7, 'ZIEL', 0xe4222d);
    ribbon(L - 0.5, L + 0.5, (d, j) => [W.cx(d) + (j - 0.5) * 1.3 * this.hb], 0xe4222d, 1);
    fansAlong(L - 110, L + 75, this.hb + 4, 420);
  },
  mk() {
    return athlete({ skis: 1.85 });
  },
  reset() {
    frei(actor);
    actor = this.mk();
    S.add(actor);
    Object.assign(this, {
      x: W.cx(0),
      d: 0,
      v: 0,
      hd: 0,
      vy: 0,
      y: W.h(W.cx(0), 0),
      w: 0,
      pen: 0,
      gi: 0,
      fall: 0,
      air: 0,
      done: 0,
      miss: 0,
      si: 0,
      zlu: 0,
      ht: 9,
      pl: 0,
    });
    for (const g of this.gates) {
      g.ok = null;
      for (const o of g.p) o.rotation.set(0, 0, 0);
    }
    this.place(0);
  },
  go() {
    this.v = 9 + (gx.k - 1) * 20;
    puff(actor.position, 0, 1, 0, 10);
  },
  step(dt) {
    const L = this.L;
    if (this.fall > 0) {
      this.fall -= dt;
      this.v *= Math.exp(-2.2 * dt);
      actor.to(PO.fall, 1 - Math.exp(-9 * dt));
      if (Math.random() < 0.4 && this.v > 1) puff(actor.position, 0, 2, 0, 2);
      this.d += this.v * Math.cos(this.hd) * dt;
      if (this.fall <= 0) {
        this.x = W.cx(this.d);
        this.hd = 0;
        this.v = 5;
      } else {
        this.y = W.h(this.x, -this.d);
        this.place(dt);
        return;
      }
    }
    const st = this.done ? clamp(-(this.x - W.cx(this.d)) * 0.05 - this.hd, -0.5, 0.5) : K.r - K.l,
      tuck = K.u && !this.done,
      br = K.d || this.done;
    // Zeit seit dem letzten Druck auf Hocke: Wer sie kurz vor dem Aufsetzen neu drückt, landet mit Schwung
    this.ht = tuck ? this.ht + dt : 0;
    const wm =
      Math.min(1.6, 36 / Math.max(this.v, 4)) *
      this.wende *
      (1 + (1 - gx.t) * 0.35) *
      (this.halt || 1) *
      (tuck ? 0.55 : 1) *
      (br && !this.done ? 1.35 : 1) *
      (this.air ? 0.25 : 1);
    this.w += (st * wm - this.w) * (1 - Math.exp(-9 * dt));
    this.hd += this.w * dt;
    // Ohne Lenken richten sich die Ski sanft nach der Piste aus
    if (!st) {
      const kr = Math.atan2(W.cx(this.d + 6) - W.cx(this.d - 2), 8);
      this.hd = mix(kr, this.hd, Math.exp(-this.mitte * dt));
    }
    this.hd = clamp(this.hd, -1.35, 1.35);
    const sx = Math.sin(this.hd),
      cz = Math.cos(this.hd),
      g0 = W.h(this.x, -this.d),
      gr = W.h(this.x + sx, -this.d - cz) - g0;
    let a = (this.schub || 0) - (tuck || this.air ? this.dk[1] : this.dk[0]) * gx.a * (this.sog || 1) * this.v * this.v;
    if (!this.air)
      a +=
        -G * gr -
        0.35 * gx.m -
        (this.kratz / (this.halt || 1)) * gx.t * Math.abs(this.w) * this.v -
        (br ? (this.done ? 7 : 3.6) : 0);
    this.v = Math.max(this.done ? 0 : 2.5, this.v + a * dt);
    this.x += sx * this.v * dt;
    this.d += cz * this.v * dt;
    const g1 = W.h(this.x, -this.d);
    this.vy -= G * dt;
    this.y += this.vy * dt;
    if (this.y <= g1 + 0.01) {
      if (this.air > 0.25) {
        puff(actor.position, 0, 2, -this.v * 0.5, 24, 3);
        burst(180, 0.25, 0.6, 'lowpass');
      }
      if (this.air > 0.25) buzz(18 + this.air * 45, 0.4 + this.air * 0.5);
      // Landung: in der Hocke und gerade gehalten gibt Schwung, verkantet kostet
      if (this.air > 0.3 && !this.done) {
        const s = Math.abs(this.hd - Math.atan2(W.cx(this.d + 6) - W.cx(this.d - 2), 8));
        if (tuck && this.ht < 0.32 && s < 0.35 && Math.abs(this.w) < 0.6) {
          this.v += 1.5 * wertung(2, 'Perfekt gelandet');
          this.pl++;
        } else if (s > 0.42 || Math.abs(this.w) > 0.8) {
          this.v *= 0.86;
          wertung(-1, 'Verkantet!');
        } else wertung(1);
      }
      this.y = g1;
      this.vy = (g1 - g0) / dt;
      this.air = 0;
    } else if (this.y - g1 > 0.12) this.air += dt;
    if (Math.abs(this.x - W.cx(this.d)) > this.nz && !this.done) {
      this.fall = 1.9;
      say('Sturz!');
      groan();
      $('msg').style.color = '';
      burst(300, 0.6, 0.7, 'lowpass');
      puff(actor.position, 0, 3, 0, 40, 4);
      return;
    }
    while (this.gi < this.gates.length && this.d > this.gates[this.gi].d) {
      const g = this.gates[this.gi++],
        e = Math.abs(this.x - g.x);
      g.ok = e < this.tor + 0.6 * gx.n;
      if (!g.ok) {
        const s = this.strafe[Math.min(this.miss++, this.strafe.length - 1)];
        this.pen += s;
        this.v *= 0.9;
        serie = 0;
        say(`Tor verpasst  +${s} s`);
        groan();
        $('msg').style.color = '#ffd0d0';
        tone(160, 0.35, 0.3, 'sawtooth');
      } else {
        tone(g.c ? 880 : 740, 0.07, 0.07, 'triangle');
        buzz(8, 0.25);
        // Ideallinie: knapp an der Innenstange und schon auf das nächste Tor ausgerichtet
        const n = this.gates[this.gi];
        if (n) {
          const r = Math.sign(n.x - g.x),
            innen = this.tor - r * (this.x - g.x),
            schief = Math.abs(this.hd - Math.atan2(n.x - this.x, n.d - this.d));
          if (innen > -0.4 && innen < 3.2 && schief < 0.27) this.v += 1.5 * wertung(2, 'Ideallinie');
          else if (innen > this.tor * 1.35) wertung(0, 'Zu weit');
          else wertung(1);
        }
      }
      if (Math.abs(e - this.tor) < 0.6) {
        const o = g.p[this.x > g.x ? 1 : 0];
        o.rotation.x = -1.1;
        this.v *= 0.96;
        burst(900, 0.1, 0.5);
      }
    }
    if (this.si < 2 && this.d > L * [0.35, 0.68][this.si]) split(this.si, this.sp[this.si++]);
    if (!this.done && !this.geg) zielLupe(L - this.d, this.v, this);
    if (!this.done && this.d >= L) {
      this.done = 1;
      finish(runT + this.pen);
    }
    if (!this.air && Math.abs(this.w) > 0.25 && this.v > 6)
      puff(actor.position, -this.w * 3 * cz, 1.1, this.v * -0.5, Math.min(9, (2 + Math.abs(this.w) * 6) | 0), 1.2);
    actor.to(
      this.done && this.v < 9 ? PO.cheer : this.air > 0.1 ? PO.air : tuck ? PO.tuck : carve(this.w),
      1 - Math.exp(-8 * dt),
    );
    this.place(dt);
  },
  place(dt) {
    const gx =
      W.h(this.x + 0.5 * Math.sin(this.hd), -this.d - 0.5 * Math.cos(this.hd)) -
      W.h(this.x - 0.5 * Math.sin(this.hd), -this.d + 0.5 * Math.cos(this.hd));
    actor.position.set(this.x, this.y + 0.02, -this.d);
    actor.rotation.order = 'YXZ';
    this.pt = mix(this.pt || 0, this.air ? Math.atan2(this.vy, Math.max(this.v, 3)) * 0.7 : Math.atan(gx), dt ? 0.12 : 1);
    this.rl = mix(this.rl || 0, clamp(-this.w * this.v * 0.03, -0.66, 0.66), dt ? 0.12 : 1);
    // Auf einer schrägen Wand steht man schräg
    const kipp = this.air ? 0 : Math.atan((W.h(this.x + 0.4, -this.d) - W.h(this.x - 0.4, -this.d)) / 0.8) * 0.8;
    this.kp = mix(this.kp || 0, kipp, dt ? 0.12 : 1);
    actor.rotation.set(this.pt, -this.hd, this.rl + this.kp + (this.fall > 0 ? actor.p.roll : 0));
  },
  cam(dt) {
    chase(actor.position, this.hd * 0.6, 3.9, 1.5, 9, dt, 7);
    fov(56 + this.v * 0.5, dt);
  },
  spd() {
    return this.v;
  },
  // Sekunden bis zur Landung, das Gefälle der Piste eingerechnet
  boden() {
    const h = Math.max(0, this.y - W.h(this.x, -this.d)),
      g = (W.by(this.d) - W.by(this.d + 24)) / 24,
      v = this.vy + g * this.v;
    return (v + Math.sqrt(Math.max(0, v * v + 2 * G * h))) / G;
  },
  hud() {
    if (this.air > 0.12 && !this.done) meter('Landen: Hocke!', clamp(this.boden() / 2, 0, 1), 0, 0.15);
    else meter();
    return [
      fmt(runT + this.pen),
      this.miss ? `Strafe +${this.pen} s` : `Tor ${this.gi} von ${this.gates.length}`,
      Math.round(this.v * 3.6) + ' km/h',
      `Zu schlagen ${fmt(rivals[0].v)}`,
    ];
  },
  bot() {
    const g = this.gates[this.gi],
      tx = g ? g.x : W.cx(this.d + 30),
      td = g ? g.d + 2 : this.d + 30,
      n = this.gates[this.gi + 1],
      aim = n ? g.x + Math.sign(n.x - g.x) * (this.tor - 2.2) : tx,
      w = Math.atan2(aim - this.x, Math.max(td - this.d, 5)),
      e = w - this.hd;
    K.l = e < -0.05 ? 1 : 0;
    K.r = e > 0.05 ? 1 : 0;
    K.u = this.air > 0.12 ? (this.boden() < 0.2 ? 1 : 0) : Math.abs(e) < 0.2 ? 1 : 0;
    K.d = 0;
  },
};
