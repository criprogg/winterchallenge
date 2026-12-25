/* 3 – Viererbob */
EV.bob = {
  n: 'Viererbob',
  lb: ['Zeit', 'Tempo'],
  iso: 0,
  PL: 50,
  cd: 0.00047, // schwerer als der Zweier, darum schneller
  mk: () => bobsled(),
  mapPts() {
    return this.p
      .slice(0, this.L)
      .filter((_, i) => i % 5 === 0)
      .map((q) => [q.x, -q.z]);
  },
  drang: 1.8, // über 1 trägt es den Bob in Kurven nach außen, Gegenlenken lohnt sich
  zug: 4.6, // Lenkkraft, der lange Schlitten ist träge
  neben: 1.7, // Bremse abseits der Ideallinie
  daempf: 4.5, // Dämpfung: höher heißt weniger Aufschaukeln
  par: 48.3,
  streu: 1.5,
  sp: [0.469, 0.757],
  unit: 't',
  desc: 'Vier Mann schieben an, du bestimmst den Moment zum Einsteigen. In jeder Kurve gibt es eine ideale Höhe an der Wand. Du musst sie selbst finden: Wer sie trifft, wird schneller, Serien bringen immer mehr.',
  keys: [
    ['Start', 'Tippe zum Einsteigen, sobald die Nadel im grünen Feld ist'],
    ['◀ ▶', 'Im Eiskanal lenken, Fliehkraft in der Kurve ausgleichen'],
    ['Tipp', 'Schon vor der Kurve sanft zur Linie lenken'],
  ],
  pad: ['l', 'r', 'a'],
  lab: { l: '◀', r: '▶', a: 'Jetzt!' },
  tippen: 1,
  neig: 1,
  laut() {
    return {
      rumpel: this.ph === 'push' ? 0.12 : 0.15 + this.v * 0.022,
      kante:
        this.ph === 'push' ? 0.1 : 0.06 + Math.abs(this.fv) * 0.12 + Math.min(0.35, Math.abs(this.f - this.fr(this.s).i) * 0.4),
    };
  },
  tasten() {
    return this.ph === 'push' ? 'a' : 'lr';
  },
  RR: 2.3,
  hint: 0.9, // die Kamera bleibt um so viel weiter zurück
  // bahn: Länge in Metern, kleinster Radius, danach die Fahrtrichtung in Grad nach jeder Kurve
  segmente() {
    const [lang, rmin, ...ri] = this.bahn;
    let vor = 0;
    const ku = ri.map((r) => {
      const w = r - vor,
        // Große Winkel eng, kleine weit
        rad = mix(rmin + 14, rmin, ss(20, 70, Math.abs(w)));
      vor = r;
      return [Math.max(24, (Math.abs(w) * PI * rad) / 180), w];
    });
    const summe = ku.reduce((s, k) => s + k[0], 0),
      start = this.PL + 34,
      gerade = Math.max(8, (lang - start - summe - 70) / (ku.length - 1)),
      o = [[start, 0]];
    ku.forEach(([l, w], i) => {
      o.push([l, (w * PI) / 180 / l]);
      o.push([i < ku.length - 1 ? gerade : 130, 0]);
    });
    return o;
  },
  build() {
    newWorld('tag');
    const PL = this.PL,
      seg = this.segmente();
    let L = 0;
    const bs = seg.map(([l, k]) => {
      const o = [L, L + l, k * vm()];
      L += l;
      return o;
    });
    this.L = L - 60;
    this.bs = bs.filter((b) => b[2]);
    const kap = (s) => {
      let k = 0;
      for (const [a, b, q] of bs) if (q) k += q * ss(a - 9, a + 13, s) * (1 - ss(b - 13, b + 9, s));
      return k;
    };
    const N = Math.ceil(L) + 90,
      p = (this.p = []),
      psi = (this.psi = []),
      ka = (this.ka = []),
      sm = (this.sm = []);
    let x = 0,
      y = 0,
      z = 0,
      a = 0;
    const gr = (s) => (s < PL ? 0.03 + 0.05 * ss(PL * 0.2, PL, s) : mix(this.gef, -0.11, ss(L - 75, L + 10, s)));
    this.gr = gr;
    for (let i = 0; i < N; i++) {
      p.push(V(x, y, z));
      psi.push(a);
      const k = kap(i);
      ka.push(k);
      a += k;
      x += Math.sin(a);
      z -= Math.cos(a);
      y -= gr(i);
    }
    let v = 9;
    for (let i = 0; i < N; i++) {
      v = Math.min(37, Math.sqrt(Math.max(30, v * v + 2 * (G * gr(i) - 0.22 - this.cd * v * v))));
      sm.push(i < PL + 2 ? 0 : -Math.atan((v * v * ka[i]) / G));
    }
    this.idl = sm.map((_, i) => {
      let s = 0,
        n = 0;
      for (let j = -7; j <= 7; j++)
        if (sm[i + j] != null) {
          s += sm[i + j];
          n++;
        }
      return s / n;
    });
    this.fr = (s) => {
      const q = clamp(s, 0, N - 1.01),
        i = q | 0,
        f = q - i,
        A = mix(psi[i], psi[i + 1], f),
        P0 = p[i].clone().lerp(p[i + 1], f),
        t = V(Math.sin(A), -gr(s), -Math.cos(A)).normalize(),
        r = V(Math.cos(A), 0, Math.sin(A)),
        u = V().crossVectors(r, t);
      return { p: P0, t, r, u, k: mix(ka[i], ka[i + 1], f), i: mix(this.idl[i], this.idl[i + 1], f) };
    };
    const Rr = this.RR,
      lim = (this.lim = (s, sd) => {
        const k = ka[clamp(Math.round(s), 0, N - 1)] * -sd;
        return 1.12 + ss(0.003, 0.018, k) * 0.95;
      }),
      pt = (f, a, R0 = Rr) =>
        f.p
          .clone()
          .addScaledVector(f.r, Math.sin(a) * R0)
          .addScaledVector(f.u, Rr - Math.cos(a) * R0);
    this.pt = pt;
    const n = (N - 3) >> 1;
    grid(
      n,
      25,
      (i, j) => {
        i *= 2;
        const f = this.fr(i),
          a = mix(-lim(i, -1), lim(i, 1), j / 24);
        return [pt(f, a), [j / 12, i / 16]];
      },
      iceM(),
    );
    for (const s of [-1, 1]) {
      grid(
        n,
        4,
        (i, j) => {
          i *= 2;
          const f = this.fr(i),
            a = s * lim(i, s),
            e = pt(f, a);
          const o = [0, 0.0, 0.55, 0.7][j],
            q = e.clone().addScaledVector(f.r, s * o * 1);
          q.y += [0, 0.1, 0.1, -6][j] * (j === 3 ? 1 : 1);
          return [q];
        },
        mat(0xf6f8ff, { side: T.DoubleSide }),
      );
      grid(
        n,
        2,
        (i, j) => {
          i *= 2;
          const f = this.fr(i),
            a = s * (lim(i, s) - 0.02 - j * 0.15);
          return [pt(f, a, Rr - 0.02), [(-s * i) / 7.5, 1 - j]];
        },
        bandeM(),
      );
    }
    // Gelände rund um die Bahn
    let bx = [1e9, -1e9, 1e9, -1e9];
    for (const q of p) bx = [Math.min(bx[0], q.x), Math.max(bx[1], q.x), Math.min(bx[2], q.z), Math.max(bx[3], q.z)];
    const sp = p.filter((_, i) => i % 6 === 0);
    const near = (x, z) => {
      let w = 0,
        h = 0,
        m = 1e9;
      for (const q of sp) {
        const d = (q.x - x) ** 2 + (q.z - z) ** 2,
          k = 1 / (d + 25) ** 2.2;
        w += k;
        h += k * q.y;
        if (d < m) m = d;
      }
      return [h / w, Math.sqrt(m)];
    };
    this.gh = (x, z) => {
      const [h, m] = near(x, z),
        o = Math.max(0, m - 7);
      return h - 1.7 + Math.min(o, 8) * 0.12 + (fbm(x * 0.05, z * 0.05) - 0.3) * Math.min(o / 20, 1) * 9 + o * o * 0.0007;
    };
    W.h = null;
    const cs = 13,
      x0 = bx[0] - 230,
      z0 = bx[3] + 90,
      nx = Math.ceil((bx[1] - bx[0] + 460) / cs),
      nz = Math.ceil((bx[3] - bx[2] + 360) / cs);
    grid(
      nz,
      nx,
      (i, j) => {
        const X = x0 + j * cs,
          Z = z0 - i * cs;
        const m = near(X, Z)[1];
        return [V(X, this.gh(X, Z), Z), null, m < 14 ? [1, 1, 1] : [0.92, 0.93, 1]];
      },
      snowM(),
    );
    const r = mkRng(3),
      t = [];
    for (let i = 0; i < 4200 && t.length < 1300; i++) {
      const X = x0 + r() * nx * cs,
        Z = z0 - r() * nz * cs;
      const m = near(X, Z)[1];
      if (m < 12 || r() < ss(40, 260, m) * 0.6) continue;
      t.push([X, this.gh(X, Z) - 0.4, Z, 0.8 + r() * 1.1, r() * 6, 1]);
    }
    inst(treeG, t);
    const f = [];
    for (let i = 0; i < 300; i++) {
      const s = i < 90 ? r() * 50 : this.L - 40 + r() * 110,
        q = this.fr(s),
        sd = r() < 0.5 ? -1 : 1,
        o = sd * (4.2 + r() * 4),
        b = q.p.clone().addScaledVector(q.r, o);
      f.push([b.x, this.gh(b.x, b.z), b.z, 1, -psi[s | 0] + (sd > 0 ? -PI / 2 : PI / 2)]);
    }
    crowd(f);
    for (const [s, tx, c] of [
      [PL, 'START', 0x1238b4],
      [this.L, 'ZIEL', 0xe4222d],
    ]) {
      const q = this.fr(s);
      arch(q.p.x, q.p.y - 0.4, q.p.z, 8, tx, c);
      W.g.children[W.g.children.length - 1].rotation.y = -psi[Math.round(s)];
    }
  },
  reset() {
    frei(actor);
    actor = this.mk();
    S.add(actor);
    Object.assign(this, {
      s: 3,
      v: 0,
      f: 0,
      fv: 0,
      ph: 'push',
      au: -1,
      zlu: 0,
      rt: 0,
      pen: 0,
      done: 0,
      si: 0,
      ki: 0,
      ks: 0,
      kt: 0,
      fall: 0,
      hit: 0,
      t: 0,
      st: 0,
    });
    actor.run.forEach((a) => (a.visible = true));
    actor.crew.visible = false;
    this.place();
  },
  go() {
    say('Im grünen Feld tippen!', 2.4);
    $('msg').style.color = '';
  },
  step(dt) {
    this.t += dt;
    const l = P.l,
      r = P.r,
      A = P.a;
    P.l = P.r = P.a = 0;
    if (this.ph === 'push') {
      // Die Mannschaft läuft von selbst an, es zählt der Moment des Einsteigens
      const x = this.s / this.PL;
      if ((l || r || A) && this.au < 0 && x > 0.55) {
        this.au = clamp(1.2 - Math.abs(x - 0.92) / (0.13 * gx.n), 0, 1);
        say(this.au > 0.85 ? 'Perfekt eingestiegen!' : this.au > 0.4 ? 'Guter Start' : 'Zu früh', 1);
        burst(this.au > 0.85 ? 1100 : 500, 0.15, 0.3);
        buzz(30);
      }
      this.v = Math.max(1.6, this.v + (3.4 * gx.k * (1 - this.v / 11) + G * this.gr(this.s) - 0.55) * dt);
      this.s += this.v * dt;
      this.rt += this.v * dt * 2.1;
      const c = Math.sin(this.rt);
      actor.run.forEach((a, i) => {
        const s = i % 2 ? c : -c;
        a.to(
          {
            ...PO.run,
            thL: 0.45 + s * 0.95,
            thR: 0.45 - s * 0.95,
            shL: -0.8 - Math.max(0, -s) * 0.8,
            shR: -0.8 - Math.max(0, s) * 0.8,
          },
          0.3,
        );
      });
      if (this.s >= this.PL) {
        this.ph = 'ride';
        this.v += 2.4 * Math.pow(Math.max(0, this.au), 2);
        if (this.au > 0.85) serie = 1;
        this.v0 = this.v;
        runT0();
        actor.run.forEach((a) => (a.visible = false));
        actor.crew.visible = true;
        say(`Start ${de(this.v * 3.6, 0)} km/h`, 1.2);
      }
      this.place();
      return;
    }
    const f = this.fr(this.s),
      R0 = this.RR;
    this.st = mix(this.st, this.done ? 0 : K.r - K.l, 1 - Math.exp(-12 * dt));
    let av =
      (-G * Math.sin(this.f) - this.v * this.v * f.k * this.drang * Math.cos(this.f)) / R0 +
      this.st * this.zug -
      this.fv * this.daempf;
    this.fv += av * dt;
    this.f += this.fv * dt;
    const e = Math.abs(this.f - f.i);
    let a =
      G * this.gr(this.s) -
      0.2 * gx.m -
      this.cd * gx.a * this.v * this.v -
      0.17 * Math.min(this.fv * this.fv, 6) -
      this.neben * gx.t * Math.min(e, 1.1) -
      0.18 * Math.abs(this.st);
    const lm = this.lim(this.s, Math.sign(this.f)) - 0.16;
    if (Math.abs(this.f) > lm) {
      const im = Math.abs(this.fv);
      this.f = Math.sign(this.f) * lm;
      if (im > 1.2) {
        this.v *= 1 - Math.min(0.28, im * 0.045);
        serie = 0;
        this.ks = 9;
        this.hit = 0.35;
        burst(220, 0.3, 0.8, 'lowpass');
        say('Bande!', 0.7);
        groan();
        buzz(60, 1);
        $('msg').style.color = '#ffd0d0';
        puff(actor.position, 0, 2, 0, 18, 3);
      }
      this.fv *= -0.35;
    }
    if (this.done) a -= 5;
    // Jede Kurve wird benotet: Wie nah war man im Schnitt an der idealen Linie?
    const ku = this.bs[this.ki];
    if (ku && !this.done) {
      if (this.s > ku[0]) {
        this.ks += e * dt;
        this.kt += dt;
      }
      if (this.s > ku[1]) {
        const m = this.ks / Math.max(this.kt, 0.1);
        if (this.kt > 0.35)
          if (m < 0.19) this.v += 0.6 * wertung(2, 'Ideallinie');
          else if (m < 0.38) wertung(1, 'Gut');
          else wertung(0, 'Zu weit weg');
        this.ki++;
        this.ks = this.kt = 0;
      }
    }
    this.v = Math.max(this.done ? 0 : 6, this.v + a * dt);
    this.s += this.v * dt;
    this.hit -= dt;
    if (this.s > this.p.length - 8) {
      this.s = this.p.length - 8;
      this.v = 0;
    }
    if (this.si < 2 && this.s > this.L * [0.42, 0.72][this.si]) split(this.si, this.sp[this.si++]);
    if (!this.done) zielLupe(this.L - this.s, this.v, this);
    if (!this.done && this.s >= this.L) {
      this.done = 1;
      finish(runT);
    }
    if (Math.random() < 0.4 && this.v > 12) puff(actor.position, 0, 0.6, 0, 1, 1);
    this.place();
  },
  place() {
    const f = this.fr(this.s),
      n = f.r.clone().multiplyScalar(-Math.sin(this.f)).addScaledVector(f.u, Math.cos(this.f)),
      pos = this.pt(f, this.f, this.RR - 0.02),
      t = f.t
        .clone()
        .addScaledVector(f.r, clamp((this.fv * this.RR) / Math.max(this.v, 8), -0.35, 0.35) * Math.cos(this.f))
        .normalize(),
      x = V().crossVectors(t, n).normalize(),
      y = V().crossVectors(x, t);
    actor.position.copy(pos);
    actor.quaternion.setFromRotationMatrix(M4.makeBasis(x, y, t.clone().negate()));
    this.nrm = y;
    this.tan = f.t;
  },
  cam(dt) {
    const k = camSnap ? 1 : 1 - Math.exp(-9 * dt);
    this.cn ??= V(0, 1, 0);
    if (camSnap) this.cn.copy(this.nrm);
    this.cn.lerp(
      this.nrm
        .clone()
        .multiplyScalar(0.75)
        .add(V(0, 0.35, 0))
        .normalize(),
      k * 0.8,
    );
    const b = this.fr(Math.max(0, this.s - (this.ph === 'push' ? 5.6 + this.hint : 4.2 + this.hint))),
      bp = this.pt(b, this.f * 0.86, this.RR).addScaledVector(this.cn, this.ph === 'push' ? 2.2 : 1.65 + this.hint * 0.6);
    if (this.ph === 'push') bp.addScaledVector(b.r, 1.2);
    camP.copy(bp);
    C.position.copy(bp);
    C.up.copy(this.cn);
    const h = this.fr(this.s + 7);
    C.lookAt(h.p.clone().lerp(actor.position, 0.55).addScaledVector(this.cn, 0.7));
    if (this.hit > 0) {
      C.rotation.z += Math.sin(this.t * 70) * 0.02;
    }
    camSnap = false;
    fov(60 + this.v * 0.75, dt);
  },
  spd() {
    return this.v * 1.2;
  },
  hud() {
    if (this.ph === 'push') meter(this.au >= 0 ? 'Drin!' : 'Einsteigen …', this.s / this.PL, 0.84, 0.99);
    else if (!this.done && ueb) meter('Ideallinie', 0.5 + (this.f - this.fr(this.s).i) / 2.2, 0.4, 0.6);
    else meter();
    return [
      fmt(this.ph === 'push' ? 0 : runT),
      this.ph === 'push' ? `Noch ${Math.max(0, Math.round(this.PL - this.s))} m` : '',
      Math.round(this.v * 3.6) + ' km/h',
      `Zu schlagen ${fmt(rivals[0].v)}`,
    ];
  },
  bot() {
    if (this.ph === 'push') {
      if (this.s / this.PL > 0.91 && this.au < 0) P.a = 1;
      return;
    }
    const f = this.fr(this.s + this.v * 0.12),
      u = (f.i - this.f) * 3.2 - this.fv * 1.1;
    K.r = u > 0.45 ? 1 : 0;
    K.l = u < -0.45 ? 1 : 0;
  },
};
