/* Lawinenflucht: mit dem Schneemobil durch den Wald, die Lawine im Nacken. Es zählt die Strecke */
function schneemobil() {
  const { c1, c2 } = meinLook(),
    g = new T.Group(),
    dazu = (q, m, x = 0, y = 0, z = 0) => {
      const o = new T.Mesh(q, m);
      o.position.set(x, y, z);
      g.add(o);
    },
    D = mat(0x151b30),
    A = mat(c1),
    B = mat(c2),
    E = mat(0xcfd6e6);
  // Bug und Rumpf
  dazu(
    schale(
      [
        [-1.35, 0.08, 0.3, 0.42],
        [-1.2, 0.26, 0.24, 0.58],
        [-0.8, 0.36, 0.2, 0.74],
        [-0.35, 0.34, 0.2, 0.8],
        [0.1, 0.24, 0.24, 0.66],
      ],
      -PI,
      PI,
    ),
    A,
  );
  dazu(schale([[-1.2, 0.26, 0.24, 0.58], [-0.8, 0.36, 0.2, 0.74], [-0.35, 0.34, 0.2, 0.8]], PI - 0.5, PI + 0.5, 1.015), B); // prettier-ignore
  dazu(new T.BoxGeometry(0.34, 0.2, 1.15), D, 0, 0.6, 0.62);
  dazu(new T.BoxGeometry(0.44, 0.26, 1.7), D, 0, 0.2, 0.55);
  dazu(new T.BoxGeometry(0.5, 0.06, 0.55), A, 0, 0.52, 1.25);
  dazu(new T.BoxGeometry(0.3, 0.07, 0.04), mat(0xff3b46), 0, 0.6, 1.5);
  dazu(new T.BoxGeometry(0.5, 0.34, 0.03).rotateX(-0.6), mat(0x9fd4f2), 0, 0.93, -0.5);
  dazu(new T.CylinderGeometry(0.02, 0.02, 0.78, 8).rotateZ(PI / 2), D, 0, 0.94, -0.18);
  for (const s of [-1, 1]) {
    dazu(new T.BoxGeometry(0.14, 0.035, 1.05), B, s * 0.5, 0.04, -1.0);
    dazu(new T.BoxGeometry(0.14, 0.035, 0.24).rotateX(0.6), B, s * 0.5, 0.1, -1.58);
    dazu(new T.CylinderGeometry(0.025, 0.025, 0.5, 6).rotateZ(s * 0.75), E, s * 0.36, 0.24, -0.95);
    dazu(new T.SphereGeometry(0.07, 10, 8), mat(0xfff3c0), s * 0.15, 0.55, -1.22);
  }
  bake(g);
  const a = athlete({ skis: 0, poles: false });
  a.position.set(0, 0.24, 0.5);
  a.to(EV.lawine.sitz, 1);
  g.add(a);
  return Object.assign(g, { p: a.p, apply: a.apply, to: a.to });
}
EV.lawine = {
  n: 'Lawinenflucht',
  lb: ['Strecke', 'Tempo'],
  ein: 'm',
  streu: 3, // Endlosrennen: Gegner liegen weit auseinander
  par: 1200,
  sp: [0.5, 0.5],
  unit: 'p',
  textUnten: 1,
  neig: 1,
  L: 4200,
  hb: 15,
  wende: 1.2, // Drehfreude
  mitte: 1.3, // Ausrichten ohne Lenken
  desc: 'Die Lawine rollt! Rette dich mit dem Schneemobil durch den Wald. Sie wird immer schneller, es zählt jeder Meter.',
  keys: [
    ['◀ ▶', 'Lenken, das Gas ist immer offen. Bäume und Felsen bremsen dich aus'],
    ['Kanister', 'Einsammeln gibt Turbo. Sie liegen oft an engen Stellen'],
    ['Spiegel', 'Oben siehst du die Lawine hinter dir'],
  ],
  pad: ['l', 'r'],
  lab: { l: '◀', r: '▶' },
  sitz: pose({ torso: -0.42, head: 0.3, arL: 1.15, arR: 1.15, arZ: 0.24, el: 0.5, th: 1.42, sh: -1.55, outL: 0.24, outR: 0.24 }),
  mk: () => schneemobil(),
  // Musik wird schneller, je näher die Lawine kommt
  hetze() {
    return this.done ? 0.8 : 1 + 0.22 * ss(40, 6, this.ab);
  },
  laut() {
    return { rumpel: 0.22 + 0.75 * ss(60, 6, this.ab), kante: 0.1 + Math.abs(this.w || 0) * 0.15 };
  },
  mapPts() {
    const o = [];
    for (let d = 0; d <= this.L; d += 30) o.push([W.cx(d), d]);
    return o;
  },
  build() {
    newWorld('tag');
    const L = this.L;
    field({
      L,
      W0: this.hb,
      trees: 3600,
      side: 0.2,
      cx: (d) => vm() * ss(20, 200, d) * (30 * Math.sin(d / 130 + vp()) + 13 * Math.sin(d / 58 + 1 + vp() * 2)),
      slope: (d) =>
        d < 0 ? 0.1 : 0.2 + 0.07 * Math.sin(d / 70) + 0.17 * Math.sin((d / 26) * 2 * PI) * ss(0.35, 0.8, noise(d / 90, 3)),
    });
    // Hindernisse: nach hinten dichter, eine Gasse bleibt immer frei
    const r = mkRng(61 + (ven ? ven.id : 0)),
      baum = [],
      fels = [];
    this.hi = [];
    this.ka = [];
    let ga = 0;
    for (let d = 100, n = 0; d < L - 20; d += mix(19, 9, ss(0, 2600, d)) * (0.8 + r() * 0.4), n++) {
      ga = clamp(ga + (r() - 0.5) * 11, -10, 10);
      const k = 1 + ((r() * mix(1.6, 3.4, ss(0, 2200, d))) | 0);
      for (let i = 0; i < k; i++) {
        const u = (r() - 0.5) * 2 * (this.hb - 1.2);
        if (Math.abs(u - ga) < 3.1) continue;
        const x = W.cx(d) + u,
          st = r() < 0.36;
        this.hi.push({ d, x, r: st ? 0.95 : 0.6, st });
        if (st)
          fels.push([
            new T.IcosahedronGeometry(1, 0)
              .scale(1.05 + r() * 0.3, 0.75 + r() * 0.35, 1)
              .rotateY(r() * 6)
              .translate(x, W.h(x, -d) + 0.25, -d),
            r() < 0.5 ? 0x5a6a86 : 0x44536e,
          ]);
        else baum.push([x, W.h(x, -d) - 0.3, -d, 0.75 + r() * 0.55, 0, 0.9 + r() * 0.4]);
      }
      if (n % 7 === 4) {
        const x = W.cx(d + 5) + clamp(ga + (r() < 0.5 ? -1.8 : 1.8), -11, 11);
        this.ka.push({ d: d + 5, x });
      }
    }
    inst(treeG, baum);
    const fm2 = new T.Mesh(merge(fels), stoff({ vertexColors: true, flatShading: true }));
    fm2.castShadow = fm2.receiveShadow = true;
    W.g.add(fm2);
    const kg = merge([
      [new T.BoxGeometry(0.62, 0.8, 0.34), 0xe0303a],
      [new T.BoxGeometry(0.3, 0.12, 0.12).translate(0, 0.46, 0), 0x1b2238],
      [new T.BoxGeometry(0.66, 0.16, 0.36).translate(0, 0.05, 0), 0xffd23a],
    ]);
    this.km = new T.InstancedMesh(kg, bakeM, this.ka.length);
    this.km.frustumCulled = false;
    W.g.add(this.km);
    // Lawine: zwei Reihen Schneewolken, die gegeneinander wallen
    const wolke = (n, s0) => {
      const l = [];
      for (let i = 0; i < n; i++) {
        const q = 2 + r() * 3.6;
        l.push([
          new T.IcosahedronGeometry(q, 1).translate((i / (n - 1) - 0.5) * 58 + (r() - 0.5) * 3, q * 0.4 + r() * s0, 3 + r() * 7),
          [0xffffff, 0xe3effa, 0xc6dcf0][(r() * 3) | 0],
        ]);
      }
      const m = new T.Mesh(merge(l), bakeM);
      m.frustumCulled = false;
      W.g.add(m);
      return m;
    };
    this.la = [wolke(22, 2), wolke(20, 7), wolke(16, 11)];
    arch(W.cx(4), W.h(W.cx(4), -4), -4, 20, 'LOS!', 0xe4222d);
    this.sc = new T.PerspectiveCamera(46, 3, 0.3, C.far);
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
      w: 0,
      y: W.h(W.cx(0), 0),
      vy: 0,
      air: 0,
      ad: -46,
      ab: 46,
      t: 0,
      tu: 0,
      starr: 0,
      done: 0,
      hn: 0,
      kn: 0,
      km2: 0,
      sch: 0,
      pt: 0,
      rl: 0,
      treff: 0,
      knapp: 0,
      zl: 0,
    });
    for (const h of this.hi) h.weg = 0;
    for (const k of this.ka) k.weg = 0;
    this.kanister(true);
    this.stelle(0);
  },
  go() {
    this.v = 12;
    say('Weg hier!', 1);
    $('msg').style.color = '#ffd0d0';
    burst(140, 1.2, 0.8, 'lowpass', 0.2);
    buzz([80, 40, 120], 1);
  },
  kanister(alle) {
    const m = new T.Matrix4(),
      q = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), this.t * 2.4);
    this.ka.forEach((k, i) => {
      if (!alle && Math.abs(k.d - this.d - 60) > 130) return;
      const s = k.weg ? 0.0001 : 1.15;
      this.km.setMatrixAt(i, m.compose(V(k.x, W.h(k.x, -k.d) + 0.85 + 0.12 * Math.sin(this.t * 4 + i), -k.d), q, V(s, s, s)));
    });
    this.km.instanceMatrix.needsUpdate = true;
  },
  step(dt) {
    P.a = P.l = P.r = 0;
    this.t += dt;
    this.tu = Math.max(0, this.tu - dt);
    this.starr = Math.max(0, this.starr - dt);
    this.sch = Math.max(0, this.sch - dt * 1.8);
    if (!this.done) {
      const st = this.starr ? 0 : K.r - K.l,
        kr = Math.atan2(W.cx(this.d + 6) - W.cx(this.d - 2), 8);
      this.w = mix(this.w, st * this.wende * (this.air ? 0.35 : 1), 1 - Math.exp(-8 * dt));
      this.hd += this.w * dt;
      // Ohne Lenken richtet sich das Mobil nach dem Tal aus
      if (!st) this.hd = mix(this.hd, kr, 1 - Math.exp(-this.mitte * dt));
      this.hd = clamp(this.hd, kr - 0.85, kr + 0.85);
      const u = this.x - W.cx(this.d),
        vm2 = 24 + this.d * 0.0021 + (this.tu ? 9 : 0),
        tief = Math.abs(u) > this.hb - 0.5;
      this.v += ((vm2 - this.v) * (this.starr ? 0.1 : this.tu ? 1.6 : 0.62) - Math.abs(this.w) * this.v * 0.028) * dt;
      if (tief) {
        this.v -= Math.max(0, this.v - 11) * 1.9 * dt;
        if (Math.random() < 0.6) puff(actor.position, 0, 2, 0, 3, 2);
      }
      const g0 = W.h(this.x, -this.d);
      this.x += Math.sin(this.hd) * this.v * dt;
      this.d += Math.cos(this.hd) * this.v * dt;
      this.x = clamp(this.x, W.cx(this.d) - this.hb - 4, W.cx(this.d) + this.hb + 4);
      const g1 = W.h(this.x, -this.d);
      this.vy -= G * dt;
      this.y += this.vy * dt;
      if (this.y <= g1 + 0.01) {
        if (this.air > 0.25) {
          puff(actor.position, 0, 2, -this.v * 0.5, 22, 3);
          burst(150, 0.25, 0.6, 'lowpass');
          buzz(20 + this.air * 40, 0.5 + this.air * 0.4);
          this.sch = Math.min(0.7, this.air * 0.6);
        }
        this.y = g1;
        this.vy = (g1 - g0) / dt;
        this.air = 0;
      } else if (this.y - g1 > 0.14) this.air += dt;
      this.stoss(g1);
      if (!this.air && Math.random() < 0.7) puff(actor.position, -Math.sin(this.hd) * 4, 1.6, this.v * 0.35, 2, 1.4);
      // Die Lawine wird stetig schneller und lässt sich nie ganz abhängen
      const va = (19.5 + this.t * 0.15) * [0.95, 1, 1.05][stufeJetzt()];
      this.ad = Math.max(this.ad + va * dt, this.d - 50);
      this.ab = this.d - this.ad;
      if (this.ab < 14 && !this.zl) {
        this.zl = 1;
        say('Sie ist hinter dir!', 1);
        $('msg').style.color = '#ffd0d0';
        buzz([40, 30, 40, 30, 80], 1);
      } else if (this.ab > 30) this.zl = 0;
      if (this.ab < 2 || this.d >= this.L) {
        this.done = 1;
        const weg = this.d >= this.L;
        W.excite = weg ? 1 : 0.2;
        finish(Math.round(this.d));
        say(weg ? 'Entkommen!' : `Verschüttet nach ${Math.round(this.d)} m`, 3);
        if (!weg) {
          buzz([200, 60, 200], 1);
          burst(110, 2, 1, 'lowpass', 0.05);
        }
      }
    } else {
      this.v *= Math.exp(-1.6 * dt);
      this.d += this.v * dt;
      this.x += Math.sin(this.hd) * this.v * dt;
      this.y = W.h(this.x, -this.d);
      if (this.d < this.L) this.ad += Math.max(0, 9 - Math.max(0, this.ad - this.d - 3) * 2) * dt;
      for (let i = 0; i < 3; i++)
        puff(V(this.x + (Math.random() - 0.5) * 9, this.y + 1, -this.d + (Math.random() - 0.5) * 6), 0, 3, -3, 2, 3);
    }
    this.kanister();
    this.stelle(dt);
  },
  stoss(g) {
    while (this.hn < this.hi.length && this.hi[this.hn].d < this.d - 3) this.hn++;
    for (let i = this.hn; i < this.hi.length && this.hi[i].d < this.d + 3; i++) {
      const h = this.hi[i],
        x = Math.abs(this.x - h.x),
        z = Math.abs(this.d - h.d);
      if (h.weg || z > 1.3 || this.y - g > (h.st ? 1.0 : 3)) continue;
      if (x < h.r + 0.5) {
        h.weg = 1;
        this.treff++;
        this.v *= h.st ? 0.56 : 0.48;
        this.starr = 0.3;
        this.tu = 0;
        this.sch = 1;
        this.x += (this.x >= h.x ? 1 : -1) * 1.1;
        say(h.st ? 'Fels!' : 'Baum!', 0.7);
        $('msg').style.color = '#ffd0d0';
        groan();
        buzz(110, 1);
        burst(200, 0.4, 0.9, 'lowpass');
        puff(actor.position, 0, 4, 0, 40, 4);
      } else if (x < h.r + 1.15 && z < 0.4 && this.v > 20) {
        h.weg = 1;
        this.knapp++;
        this.v += 0.8;
        say('Knapp!', 0.4);
        $('msg').style.color = '#ffe14a';
        burst(1900, 0.1, 0.25);
      }
    }
    while (this.kn < this.ka.length && this.ka[this.kn].d < this.d - 3) this.kn++;
    const k = this.ka[this.kn];
    if (k && !k.weg && Math.abs(k.d - this.d) < 1.5 && Math.abs(k.x - this.x) < 1.5) {
      k.weg = 1;
      this.tu = 2.1;
      say('Turbo!', 0.7);
      $('msg').style.color = '#8dffb8';
      tone(740, 0.12, 0.2, 'sawtooth');
      tone(1110, 0.25, 0.14, 'sawtooth');
      buzz(35, 0.9);
    }
  },
  stelle(dt) {
    const s = Math.sin(this.hd),
      c = Math.cos(this.hd),
      n = Math.atan((W.h(this.x + s, -this.d - c) - W.h(this.x - s, -this.d + c)) / 2);
    this.pt = mix(this.pt, this.air ? clamp(this.vy * 0.03, -0.4, 0.4) : n, dt ? 0.14 : 1);
    this.rl = mix(this.rl, clamp(-this.w * 0.24, -0.4, 0.4), dt ? 0.1 : 1);
    actor.position.set(this.x, this.y + 0.02 + (this.air ? 0 : Math.sin(this.t * 31) * 0.012), -this.d);
    actor.rotation.order = 'YXZ';
    actor.rotation.set(this.pt, -this.hd, this.rl + (this.starr ? Math.sin(this.t * 30) * this.starr * 0.4 : 0));
    actor.to(
      {
        ...this.sitz,
        tw: this.w * 0.12,
        hy: -this.w * 0.22,
        torso: this.sitz.torso - (this.tu ? 0.25 : 0) + (this.air ? 0.2 : 0),
        th: this.air ? 1.05 : 1.42,
        sh: this.air ? -1.15 : -1.55,
      },
      dt ? 1 - Math.exp(-9 * dt) : 1,
    );
    // Schneewand auf dem Hang
    const x = W.cx(this.ad),
      y = W.h(x, -this.ad);
    this.la.forEach((m, i) => {
      m.position.set(
        x + Math.sin(this.t * (1.7 + i * 0.6) + i) * 1.4,
        y - 1 + Math.sin(this.t * (3.1 + i) + i * 2) * 0.9,
        -this.ad + i * 1.6,
      );
      m.rotation.x = 0.2 + Math.sin(this.t * 2.2 + i) * 0.12;
      m.scale.y = 1 + 0.12 * Math.sin(this.t * 4.3 + i * 1.7);
    });
    if (dt && this.ab < 26 && Math.random() < 0.8) {
      const u = (Math.random() - 0.5) * 24;
      puff(V(x + u, W.h(x + u, -this.ad) + Math.random() * 5, -this.ad), 0, 3, -9, 2, 4);
    }
  },
  cam(dt) {
    chase(actor.position, mix(this.hd, Math.atan2(W.cx(this.d + 12) - W.cx(this.d), 12), 0.45), 6.4, 2.7, 11, dt, 7, 0.8);
    const p = C.position,
      g = Math.max(W.h(p.x, p.z), W.h(p.x, p.z - 3), W.h(p.x, p.z + 3)) + 1.1;
    if (p.y < g) p.y = g;
    const w = this.sch * this.sch * 0.2 + ss(26, 4, this.ab) * 0.06 * (this.done ? 0 : 1);
    if (w) {
      p.y += Math.sin(clock * 67) * w;
      p.x += Math.sin(clock * 51) * w;
    }
    fov(60 + this.v * 0.4 + (this.tu ? 11 : 0), dt);
  },
  // Rückspiegel: zweites, kleines Bild nach hinten
  spiegel() {
    const hoch = vh > vw,
      b = Math.round(hoch ? vw * 0.52 : vw * 0.27),
      h = Math.round(b * 0.34),
      x = Math.round(hoch ? vw - b - 12 : (vw - b) / 2),
      y = hoch ? 138 : 72,
      f = $('spg');
    f.style.cssText = `left:${x}px;top:${y}px;width:${b}px;height:${h}px;display:block`;
    const c = this.sc,
      a = actor.position;
    c.aspect = b / h;
    c.position.set(a.x + Math.sin(this.hd) * 1.5, a.y + 2.6, a.z - 1.5);
    c.lookAt(W.cx(this.d - 22), W.h(W.cx(this.d - 22), -this.d + 22) + 2.8, -this.d + 22);
    c.updateProjectionMatrix();
    R.shadowMap.autoUpdate = false;
    R.setScissorTest(true);
    R.setViewport(x, vh - y - h, b, h);
    R.setScissor(x, vh - y - h, b, h);
    const s = actor.visible;
    actor.visible = false;
    R.render(S, c);
    actor.visible = s;
    R.setScissorTest(false);
    R.setViewport(0, 0, vw, vh);
    R.shadowMap.autoUpdate = true;
  },
  spd() {
    return this.v * 1.1 + (this.tu ? 12 : 0);
  },
  hud() {
    if (this.done) meter();
    else meter(this.tu ? 'Turbo!' : `Lawine ${Math.max(0, Math.round(this.ab))} m`, clamp(this.ab / 50, 0, 1), 0.5, 1);
    return [
      Math.round(this.d) + ' m',
      this.treff ? `${this.treff} Treffer` : 'Freie Fahrt',
      Math.round(this.v * 3.6) + ' km/h',
      `Zu schlagen ${Math.round(rivals[0].v)} m`,
    ];
  },
  bot() {
    // Schaut nur alle Augenblicke hin und lenkt leicht ungenau
    if (this.t < (this.bz ?? 0) && this.t > (this.bz ?? 0) - 1) return;
    this.bz = this.t + (window.__reakt ?? 0.09);
    let b = 0,
      be = 1e9;
    const u0 = this.x - W.cx(this.d),
      ka = this.ka[this.kn],
      // In der Übung gezielt zum Kanister
      zu = ueb && ka && ka.d - this.d < 60 ? ka.x - W.cx(ka.d) : null;
    for (let u = -12; u <= 12; u += 1) {
      let k = Math.abs(u - u0) * 0.5 + Math.abs(u) * 0.05;
      if (zu != null) k = Math.abs(u - zu) * 2;
      for (let i = this.hn; i < this.hi.length && this.hi[i].d < this.d + 42; i++) {
        const h = this.hi[i],
          v = h.d - this.d;
        if (v < 1) continue;
        const q = h.x - W.cx(h.d),
          a = mix(u0, u, Math.min(1, v / 15));
        if (Math.abs(q - a) < h.r + 1.3) k += 60 / (4 + v);
      }
      if (k < be) {
        be = k;
        b = u;
      }
    }
    const w = Math.atan2(W.cx(this.d + 14) + b + (Math.random() - 0.5) * 1.2 - this.x, 14) - this.hd - this.w * 0.16;
    K.l = w < -0.06 ? 1 : 0;
    K.r = w > 0.06 ? 1 : 0;
  },
};
