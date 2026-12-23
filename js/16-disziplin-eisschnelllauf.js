/* Eisschnelllauf: 500 Meter gegen einen Gegner auf der Außenbahn */
const ov = (s, o = 0) => {
  const A = 112,
    B = PI * 28;
  let u = ((s % (2 * A + 2 * B)) + 2 * A + 2 * B) % (2 * A + 2 * B),
    x,
    z,
    h;
  if (u < A) {
    x = 0;
    z = 56 - u;
    h = 0;
  } else if (u < A + B) {
    const a = (u - A) / 28;
    x = -28 + 28 * Math.cos(a);
    z = -56 - 28 * Math.sin(a);
    h = -a;
  } else if (u < 2 * A + B) {
    x = -56;
    z = -56 + u - A - B;
    h = -PI;
  } else {
    const a = (u - 2 * A - B) / 28;
    x = -28 - 28 * Math.cos(a);
    z = 56 + 28 * Math.sin(a);
    h = -PI - a;
  }
  return [x + Math.cos(h) * o, z + Math.sin(h) * o, h];
};
EV.eis = {
  ...EV.biathlon,
  n: 'Eisschnelllauf',
  lb: ['Zeit', 'Tempo'],
  par: 36.6,
  L: 500,
  R: [],
  si: 1.5,
  dg: 0.0105,
  nt: 1,
  iso: 1,
  desc: '500 Meter gegen einen Gegner auf der Außenbahn. Wer den Takt trifft, wird mit jedem Schritt schneller.',
  keys: [
    ['Links, Rechts …', 'Im Takt abwechseln: drücken, wenn die Nadel das grüne Feld erreicht'],
    ['Tipp', 'Lieber gleichmäßig als hektisch'],
  ],
  pad: ['l', 'r'],
  mapPts() {
    const o = [];
    for (let s = 0; s <= 402; s += 6) {
      const p = ov(s);
      o.push([p[0], -p[1]]);
    }
    return o;
  },
  mapX(g, m) {
    g.strokeStyle = '#e42c2c';
    g.lineWidth = 2;
    const a = m(6, -56 + 100),
      b = m(-6, -56 + 100);
    g.beginPath();
    g.moveTo(...a);
    g.lineTo(...b);
    g.stroke();
  },
  build() {
    newWorld('tag');
    W.cx = () => 0;
    W.h = () => 0;
    W.by = () => 0;
    const oval = (a, b, c, y, t) =>
      grid(
        135,
        2,
        (i, j) => {
          const p = ov(i * 3, j ? b : a);
          return [V(p[0], y, p[1]), t ? [j * 2, (i * 3) / 12] : null];
        },
        c,
      );
    grid(
      21,
      21,
      (i, j) => {
        const x = (j - 10) * 26 - 28,
          z = (10 - i) * 26,
          o = Math.max(0, Math.hypot(Math.max(0, Math.abs(x + 28) - 34), Math.max(0, Math.abs(z) - 70)) - 22);
        return [V(x, -0.12 + o * 0.12 + o * o * 0.0006, z), null, [1, 1, 1]];
      },
      snowM(),
    );
    const ice = iceM();
    oval(-3, 8.5, ice, 0, 1);
    oval(1.9, 2.2, eisFarbe(0x1c48e0, 0.75), 0.02);
    oval(-3.2, -2.9, eisFarbe(0xe42c2c, 0.8), 0.03);
    const wl = (o, h0, h1, o2, m) =>
      grid(
        135,
        2,
        (i, j) => {
          const p = ov(i * 3, j ? o2 : o);
          return [V(p[0], j ? h1 : h0, p[1]), [(-i * 3) / 23, j]];
        },
        typeof m === 'number' ? mat(m, { side: T.DoubleSide }) : m,
      );
    wl(8.5, 0, 1.1, 8.6, bandeM());
    wl(8.6, 1.1, 1.2, 9.2, 0xffffff);
    wl(9.2, 0.3, 2.6, 16, 0x33425f);
    const l = [],
      r = mkRng(8);
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < 150; i++) {
        if (r() < 0.25) continue;
        const p = ov(i * 2.7 + r() * 2, 10 + k * 1.6);
        l.push([p[0], 0.6 + k * 0.55, p[1], 0.95 + r() * 0.15, 0]);
      }
    crowd(l);
    const t = [];
    for (let i = 0; i < 620; i++) {
      const a = r() * 2 * PI,
        q = 78 + Math.pow(r(), 1.5) * 150,
        x = -28 + Math.cos(a) * q * 0.85,
        z = Math.sin(a) * (q + 34),
        o = Math.max(0, Math.hypot(Math.max(0, Math.abs(x + 28) - 34), Math.max(0, Math.abs(z) - 70)) - 22);
      if (o < 4) continue;
      t.push([x, -0.4 + o * 0.12 + o * o * 0.0006, z, 0.8 + r() * 0.9, 0, 1]);
    }
    inst(0, t);
    for (const [s, c] of [
      [3, 0x1c48e0],
      [500, 0xe42c2c],
    ]) {
      const p = ov(s),
        b = box(11.5, 0.02, 0.35, eisFarbe(c, 0.75));
      b.castShadow = false;
      b.position.set(p[0] + 2.7, 0.03, p[1]);
      W.g.add(b);
    }
    for (let i = 0; i < 26; i++)
      for (const u of [118, 318]) {
        const p = ov(u + i * 3, 2.05),
          k = box(0.22, 0.14, 0.22, mat(0xe42c2c));
        k.position.set(p[0], 0.07, p[1]);
        W.g.add(k);
      }
  },
  mk() {
    return athlete({ skis: 0.42, poles: false, kopf: 'haube' });
  },
  ps: (s, dr) =>
    pose({
      torso: -1.12,
      head: 0.75,
      arL: s > 0 ? 1.5 : -0.7,
      arR: s > 0 ? -0.7 : 1.5,
      arZ: 0.3 + dr * 0.2,
      el: 0.25,
      thL: s < 0 ? 0.55 : 1.25,
      thR: s > 0 ? 0.55 : 1.25,
      shL: s < 0 ? -0.5 - 0.3 * dr : -1.55,
      shR: s > 0 ? -0.5 - 0.3 * dr : -1.55,
      outL: s < 0 ? 0.65 * dr : 0.02,
      outR: s > 0 ? 0.65 * dr : 0.02,
      V: 0.12,
    }),
  gr: () => 0,
  T0() {
    return 0.56;
  },
  reset() {
    EV.biathlon.reset.call(this);
    if (this.rv) {
      frei(this.rv);
      W.g.remove(this.rv);
    }
    const o = rivals[2] || { na: 'NOR' };
    this.rv = athlete({ skis: 0.42, poles: false, kopf: 'haube', nat: o.na });
    this.ro = o;
    W.g.add(this.rv);
    this.rs = 0;
    this.place(0);
    this.riv(0);
  },
  riv(dt) {
    const p = clamp(runT / (this.ro.v || 40), 0, 1.15),
      d = (this.L * (p - 0.065 * (1 - Math.exp(-p * 9)))) / (1 - 0.065),
      q = ov(Math.max(0, d) + 3, 5.2),
      c = Math.sin(runT * 5.6);
    this.rv.position.set(q[0], 0.02, q[1]);
    this.rv.rotation.order = 'YXZ';
    this.rv.rotation.set(0, -q[2] - c * 0.12, -c * 0.1);
    if (dt) this.rv.to(mode === 'run' || mode === 'end' ? this.ps(c, Math.abs(c)) : PO.stand, 0.12);
  },
  place(dt) {
    const q = ov(this.d + 3, -0.4 + this.sw * 0.42),
      bend = ov(this.d + 4)[2] - q[2];
    this.hd = q[2];
    this.xo = 0;
    actor.position.set(q[0], 0.02, q[1]);
    actor.rotation.order = 'YXZ';
    actor.rotation.set(0, -q[2] - this.sw * 0.14, -this.sw * 0.1 - (Math.abs(bend) > 0.001 ? -0.28 : 0));
    if (dt) this.riv(dt);
  },
  cam(dt) {
    const q = ov(this.d + 3);
    chase(V(q[0], 0, q[1]), q[2], 4.7, 2, 6, dt, 9);
    fov(58 + this.v * 0.9, dt);
  },
  hud() {
    const h = EV.biathlon.hud.call(this);
    h[2] = Math.round(this.v * 3.6) + ' km/h';
    h[3] = `Gegen ${this.ro.n} (${fmt(this.ro.v)})`;
    return h;
  },
  bot() {
    if (this.lt > this.T0() * 0.95) P[this.nx] = 1;
  },
};
