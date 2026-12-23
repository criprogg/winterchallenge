/* Eishockey-Penalty: fünf Schüsse gegen den Torwart, fünf Paraden im eigenen Tor */
const PE = { T: 24, B: 1.15, H: 1.35, K: 23.1 }; // Torlinie, halbe Torbreite, Torhöhe, Ebene des Torwarts
// Schläger und ähnliche Stäbe zwischen zwei Punkten aufspannen
const stabQ = V(0, 1, 0);
function stab(m, a, b) {
  m.position.copy(a);
  m.quaternion.setFromUnitVectors(stabQ, b.clone().sub(a).normalize());
}
EV.penalty = {
  n: 'Penalty',
  lb: ['Stand', 'Runde'],
  // Ein Sieg bringt etwa 125 bis 150 Punkte und soll für eine Medaille reichen
  par: 118,
  sp: [0.5, 0.5],
  unit: 'p',
  ohneRep: 1,
  textUnten: 1,
  desc: 'Fünf Penaltys gegen einen Gegner, abwechselnd im Angriff und im eigenen Tor. Bei Gleichstand geht es weiter, bis einer vorne liegt.',
  keys: [
    ['Angriff', 'Finger liegen lassen und seitlich ziehen: Du führst den Puck und lockst den Torwart aus der Mitte'],
    ['Schuss', 'Schnell nach oben wischen. Schräg geht ins Eck, je schneller, desto höher'],
    ['Im Tor', 'Die Fanghand folgt deinem Finger. Bring sie zum gelben Ring, bevor der Puck da ist'],
  ],
  pad: ['a'],
  lab: {},
  tasten: () => 'keine',
  mapPts: () => [
    [0, 0],
    [1, 1],
  ],
  stufe: () => (cr ? car().l : save.dif),
  laut() {
    return { kante: this.ph === 'an' ? 0.16 + Math.abs(this.pvx || 0) * 0.05 : 0 };
  },
  mk() {
    return athlete({ skis: 0.42, poles: false });
  },
  // Torwart: Figur mit Schienen, Brustpanzer, Fang- und Stockhand
  waechter(nat) {
    const [, c1, c2] = NAT[nat] || NAT.AUT,
      a = athlete({ skis: 0.42, poles: false, nat }),
      g = a.gl,
      hell = 0xf4f6fb,
      dazu = (o, l) => {
        const m = new T.Mesh(merge(l), bakeM);
        m.castShadow = m.receiveShadow = true;
        m.renderOrder = 2;
        o.add(m);
      },
      kiste = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d, 2, 2, 2).translate(x, y, z);
    for (const l of [g.lL, g.lR]) {
      dazu(l.k, [
        [kiste(0.27, 0.62, 0.14, 0, -0.2, -0.1), hell],
        [kiste(0.28, 0.07, 0.15, 0, -0.05, -0.1), c1],
        [kiste(0.28, 0.07, 0.15, 0, -0.34, -0.1), c1],
      ]);
      dazu(l.t, [[kiste(0.26, 0.34, 0.24, 0, -0.18, 0), c1]]);
    }
    dazu(g.to, [
      [new T.SphereGeometry(0.27, 24, 16).scale(1.05, 1.05, 0.8).translate(0, 0.32, 0), c1],
      [
        new T.TorusGeometry(0.265, 0.03, 8, 28)
          .rotateX(PI / 2)
          .scale(1.05, 1, 0.8)
          .translate(0, 0.24, 0),
        c2,
      ],
    ]);
    // Stockhand rechts, Fanghand links
    dazu(g.aR.f, [
      [kiste(0.2, 0.3, 0.07, 0, -0.33, -0.07), hell],
      [kiste(0.035, 1.05, 0.05, 0, -0.75, -0.02), 0xd8a860],
      [kiste(0.05, 0.1, 0.36, 0, -1.25, -0.14), 0x20263c],
    ]);
    if (nat !== 'ich') dazu(g.aL.f, [[new T.SphereGeometry(0.15, 18, 12).scale(1, 1.1, 0.55).translate(0, -0.36, -0.04), c2]]);
    return a;
  },
  build() {
    newWorld('nacht');
    W.cx = () => 0;
    W.h = () => 0;
    W.by = () => 0;
    const X = 13,
      D0 = -14,
      D1 = 31;
    grid(
      15,
      15,
      (i, j) => {
        const x = (j - 7) * 34,
          d = (i - 7) * 34 + 8,
          o = Math.max(0, Math.hypot(x, d - 8) - 60);
        return [V(x, -0.15 + o * 0.12, -d), null, [1, 1, 1]];
      },
      snowM(),
    );
    grid(2, 2, (i, j) => [V(j ? X : -X, 0, -(i ? D1 : D0)), [j * 5, i * 5]], iceM());
    // Linien, Torraum und Kreise in einem Bild
    const li = Object.assign(
      cv(1024, 1772, (g, w, h) => {
        const k = w / (2 * X),
          P2 = (x, d) => [(x + X) * k, h - (d - D0) * k],
          B = (c, d, z) => {
            g.fillStyle = c;
            g.fillRect(0, P2(0, d)[1] - (z * k) / 2, w, z * k);
          };
        B('#e0303a', PE.T, 0.07);
        B('#2450d8', 8.5, 0.32);
        B('#e0303a', -9, 0.32);
        g.lineWidth = 0.07 * k;
        g.strokeStyle = '#e0303a';
        for (const s of [-1, 1]) {
          g.beginPath();
          g.arc(...P2(s * 6.7, 17), 4.2 * k, 0, 7);
          g.stroke();
          g.fillStyle = '#e0303a';
          g.beginPath();
          g.arc(...P2(s * 6.7, 17), 0.3 * k, 0, 7);
          g.fill();
        }
        g.fillStyle = '#9fd0f4';
        g.beginPath();
        g.arc(...P2(0, PE.T), 1.9 * k, 0, PI);
        g.fill();
        g.stroke();
        g.fillStyle = '#e0303a';
        g.beginPath();
        g.arc(...P2(0, 0), 0.22 * k, 0, 7);
        g.fill();
        g.globalAlpha = 0.9;
        g.fillStyle = '#17409e';
        g.font = '800 92px "Saira Extra Condensed","Arial Narrow",Arial';
        g.textAlign = 'center';
        g.fillText('WINTER CHALLENGE', w / 2, P2(0, 3)[1], w * 0.7);
      }),
      { eigen: 1 },
    );
    const lm = new T.Mesh(
      new T.PlaneGeometry(2 * X, D1 - D0).rotateX(-PI / 2),
      new T.MeshLambertMaterial({ map: li, transparent: true, opacity: 0.75, depthWrite: false }),
    );
    lm.position.set(0, 0.008, -(D0 + D1) / 2);
    lm.receiveShadow = true;
    W.g.add(lm);
    // Bande rundum mit abgerundeten Ecken
    const r = 5,
      ring = [];
    for (const [cx, cd, a0] of [
      [X - r, D1 - r, 0],
      [-X + r, D1 - r, PI / 2],
      [-X + r, D0 + r, PI],
      [X - r, D0 + r, PI * 1.5],
    ])
      for (let i = 0; i <= 8; i++) {
        const a = a0 + ((i / 8) * PI) / 2;
        ring.push([cx + Math.cos(a) * r, cd + Math.sin(a) * r]);
      }
    ring.push(ring[0]);
    let w = 0;
    const weg = ring.map((p, i) => (i ? (w += Math.hypot(p[0] - ring[i - 1][0], p[1] - ring[i - 1][1])) : 0));
    grid(ring.length, 2, (i, j) => [V(ring[i][0], j * 1.1, -ring[i][1]), [-weg[i] / 23, j]], bandeM());
    grid(
      ring.length,
      2,
      (i, j) => [V(ring[i][0], 1.1 + j * 1.1, -ring[i][1])],
      new T.MeshLambertMaterial({ color: 0xbfe0f4, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }),
    );
    // Tribünen
    const l = [],
      rn = mkRng(44);
    for (let k = 0; k < 6; k++) {
      for (const s of [-1, 1]) {
        const b = box(1.3, 1 + k * 0.6, 44, mat(0x232e4c));
        b.position.set(s * (X + 1.6 + k * 1.3), (1 + k * 0.6) / 2 - 0.1, -8);
        W.g.add(b);
        for (let i = 0; i < 40; i++)
          if (rn() > 0.14) l.push([s * (X + 1.6 + k * 1.3), 0.9 + k * 0.6, 13 - i * 1.08 - rn() * 0.4, 0.98 + rn() * 0.12, 0]);
      }
      const b = box(27, 1 + k * 0.6, 1.3, mat(0x232e4c));
      b.position.set(0, (1 + k * 0.6) / 2 - 0.1, -D1 - 1.6 - k * 1.3);
      W.g.add(b);
      for (let i = 0; i < 25; i++)
        if (rn() > 0.12) l.push([-13 + i * 1.08 + rn() * 0.4, 0.9 + k * 0.6, -D1 - 1.6 - k * 1.3, 0.98 + rn() * 0.12, 0]);
    }
    for (let k = 0; k < 6; k++) {
      const b = box(27, 1 + k * 0.6, 1.3, mat(0x232e4c));
      b.position.set(0, (1 + k * 0.6) / 2 - 0.1, -D0 + 1.6 + k * 1.3);
      W.g.add(b);
      for (let i = 0; i < 25; i++)
        if (rn() > 0.12) l.push([-13 + i * 1.08 + rn() * 0.4, 0.9 + k * 0.6, -D0 + 1.6 + k * 1.3, 0.98 + rn() * 0.12, 0]);
    }
    crowd(l);
    const bl = [];
    for (let i = 0; i < 46; i++)
      bl.push([(rn() - 0.5) * 34, 2.5 + rn() * 3.5, i % 2 ? -D1 - 3 - rn() * 5 : -rn() * 30, 2.4, 4.8, 6, 4, rn()]);
    sprites(bl);
    const lampe = new T.MeshBasicMaterial({ color: 0xfff6d8 });
    for (const s of [-1, 1])
      for (const d of [-8, 9, 26]) {
        const p = box(0.35, 13, 0.35, mat(0x6d7898)),
          q = new T.Mesh(new T.BoxGeometry(3, 1.4, 0.4), lampe);
        p.position.set(s * 23, 6.5, -d);
        q.position.set(s * 22.6, 13, -d);
        q.lookAt(0, 0, -d);
        W.g.add(p, q);
      }
    const t = [];
    for (let i = 0; i < 700; i++) {
      const a = rn() * 2 * PI,
        q = 46 + Math.pow(rn(), 1.4) * 170,
        x = Math.cos(a) * q,
        d = 8 + Math.sin(a) * q,
        o = Math.max(0, q - 60);
      t.push([x, -0.3 + o * 0.12, -d, 0.8 + rn() * 0.9, 0, 1]);
    }
    inst(0, t);
    // Tor mit Netz
    const tor = new T.Group(),
      ro = (a, b, z = 0.045) => {
        const m = new T.Mesh(
          new T.CylinderGeometry(z, z, a.distanceTo(b), 10).translate(0, a.distanceTo(b) / 2, 0),
          mat(0xe0303a),
        );
        stab(m, a, b);
        m.castShadow = true;
        tor.add(m);
      },
      B = PE.B,
      Hh = PE.H,
      tf = 1.0;
    ro(V(-B, 0, 0), V(-B, Hh, 0));
    ro(V(B, 0, 0), V(B, Hh, 0));
    ro(V(-B, Hh, 0), V(B, Hh, 0));
    for (const s of [-1, 1]) {
      ro(V(s * B, 0.02, 0), V(s * B, 0.02, -tf), 0.025);
      ro(V(s * B, Hh, 0), V(s * B, 0.02, -tf), 0.02);
    }
    ro(V(-B, 0.02, -tf), V(B, 0.02, -tf), 0.025);
    const nt = Object.assign(
      cv(256, 256, (g) => {
        g.strokeStyle = 'rgba(255,255,255,.95)';
        g.lineWidth = 3;
        for (let i = 0; i <= 256; i += 21.33) {
          g.beginPath();
          g.moveTo(i, 0);
          g.lineTo(i, 256);
          g.moveTo(0, i);
          g.lineTo(256, i);
          g.stroke();
        }
      }),
      { eigen: 1 },
    );
    this.netz = new T.Mesh(
      new T.PlaneGeometry(2 * B, Math.hypot(Hh, tf), 12, 8),
      new T.MeshBasicMaterial({ map: nt, transparent: true, opacity: 0.75, depthWrite: false, side: T.DoubleSide }),
    );
    this.netz.position.set(0, Hh / 2, -tf / 2);
    this.netz.rotation.x = Math.atan2(tf, Hh);
    tor.add(this.netz);
    tor.position.z = -PE.T;
    W.g.add(tor);
    // Puck, Schläger, Ring und Fanghand
    this.pu = new T.Mesh(
      new T.CylinderGeometry(0.075, 0.075, 0.045, 22),
      new T.MeshLambertMaterial({ color: 0x101318, emissive: 0x05070a }),
    );
    this.pu.castShadow = true;
    const sl = () => {
      const m = new T.Mesh(
        merge([
          [new T.CylinderGeometry(0.016, 0.018, 1.42, 8).translate(0, 0.71, 0), 0xd9a55c],
          [new T.BoxGeometry(0.3, 0.075, 0.03).translate(0.1, 0.02, 0), 0x1b2238],
          [new T.CylinderGeometry(0.021, 0.021, 0.26, 8).translate(0, 1.28, 0), 0xf4f6fb],
        ]),
        bakeM,
      );
      m.castShadow = true;
      return m;
    };
    this.s1 = sl();
    this.s2 = sl();
    this.ri = new T.Mesh(
      new T.RingGeometry(0.75, 1, 40),
      new T.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.95, depthTest: false, side: T.DoubleSide }),
    );
    this.ri.renderOrder = 8;
    this.fh = new T.Mesh(
      merge([
        [new T.SphereGeometry(0.17, 24, 16).scale(1, 1.1, 0.5), 0xf6c21c],
        [new T.TorusGeometry(0.16, 0.035, 8, 26).scale(1, 1.1, 1), 0x1b2238],
        [new T.BoxGeometry(0.14, 0.12, 0.1).translate(0, -0.2, 0), 0xf4f6fb],
      ]),
      bakeM,
    );
    this.fh.castShadow = true;
    // Fanghand immer sichtbar, auch vor dem eigenen Körper
    this.fh.material = bakeM.clone();
    this.fh.material.depthTest = false;
    this.fh.renderOrder = 7;
    W.g.add(this.pu, this.s1, this.s2, this.ri, this.fh);
  },
  reset() {
    frei(actor);
    actor = this.mk();
    S.add(actor);
    for (const f of [this.gs, this.gt, this.mt]) frei(f);
    this.geg = rivals[2] || { n: 'Gegner', na: 'SWE' };
    // Gegnerischer Stürmer, gegnerischer Torwart, eigener Torwart
    this.gs = athlete({ skis: 0.42, poles: false, nat: this.geg.na });
    this.gt = this.waechter(this.geg.na);
    this.mt = this.waechter(save.nat);
    W.g.add(this.gs, this.gt, this.mt);
    Object.assign(this, {
      z: [0, 0],
      par2: 0,
      nr: 0,
      wer: 'ich',
      ph: 'vor',
      t: 0,
      done: 0,
      fl: null,
      px: 0,
      pd: 0,
      gx: 0,
      hx: 0,
      hy: 0.7,
      wd: 0,
      spur: [],
      hs: [],
      erg: [[], []],
      wackel: 0,
    });
    this.neu('ich');
    this.stelle(0);
  },
  go() {
    this.neu('ich');
  },
  neu(w) {
    Object.assign(this, {
      wer: w,
      ph: 'vor',
      t: 0,
      d: 0,
      x: 0,
      px: 0,
      pzx: 0,
      pvx: 0,
      gx: 0,
      gvx: 0,
      fl: null,
      hs: [],
      spur: [],
      aus: '',
      wz: zug.n,
      ls: 0,
      hx: 0,
      hy: 0.7,
      sv: 0,
      py: 0,
      pz: 0.9,
    });
    // Lauf des Gegners: zwei Täuschungen, dann Schuss
    this.ga = 0.8 + Math.random() * 1.1;
    this.gp = Math.random() * 6;
    this.gsd = 13.5 + Math.random() * 3.5;
    camSnap = true;
    say(w === 'ich' ? 'Dein Penalty' : 'Du stehst im Tor', 1);
    $('msg').style.color = '';
  },
  // Schuss auf Punkt (tx, h) in der Torebene
  schuss(tx, h, v) {
    const a = V(this.px, 0.04, 0),
      l = PE.T - (this.d + this.pz);
    this.fl = { x0: a.x, d0: this.d + this.pz, tx, h, T: Math.max(0.18, l / v), t: 0 };
    this.ph = 'flug';
    this.t = 0;
    this.rk = 0;
    burst(1500, 0.08, 0.6);
    burst(300, 0.16, 0.6, 'lowpass');
    buzz(28, 0.8);
  },
  step(dt) {
    this.t += dt;
    P.a = P.l = P.r = 0;
    const st = this.stufe(),
      ich = this.wer === 'ich';
    if (this.ph === 'vor' && this.t > 1) {
      this.ph = 'an';
      this.t = 0;
      this.wz = zug.an ? -1 : zug.n;
    } else if (this.ph === 'an') {
      this.d += 5.4 * Math.min(1, this.t * 1.4) * dt;
      if (ich) this.fuehren(dt, st);
      else {
        this.pzx = Math.sin(this.d * this.ga * 0.55 + this.gp) * 1.9 * ss(1, 6, this.d);
        const o = this.px;
        this.px = mix(this.px, this.pzx, 1 - Math.exp(-9 * dt));
        this.pvx = (this.px - o) / dt;
        if (this.d > this.gsd) {
          const s = Math.random() < 0.5 ? -1 : 1;
          this.schuss(
            s * (0.25 + Math.random() * 0.75),
            Math.random() < 0.45 ? 0.15 + Math.random() * 0.25 : 0.6 + Math.random() * 0.6,
            [10.5, 13, 16][st],
          );
        }
      }
    } else if (this.ph === 'flug') {
      const f = this.fl;
      f.t += dt;
      this.d += 3.5 * dt * Math.max(0, 1 - this.t);
      if (ich) {
        // Torwart reagiert mit Verzögerung und wirft sich
        if (f.t > [0.3, 0.22, 0.15][st]) this.gx += clamp(f.tx - this.gx, -[2.6, 3.4, 4.3][st] * dt, [2.6, 3.4, 4.3][st] * dt);
      }
      if (f.t >= f.T && !this.aus) this.wertung(st);
    } else if (this.ph === 'nach' && this.t > 1.9) this.weiter();
    if (!ich) this.fangen(dt);
    this.stelle(dt);
  },
  // Angriff: Finger führt den Puck, schneller Wisch nach oben schießt
  fuehren(dt, st) {
    if (zug.an) {
      if (this.wz !== zug.n) {
        this.wz = zug.n;
        this.px0 = this.pzx;
        this.hs = [];
      }
      this.pzx = clamp(this.px0 + ((zug.x - zug.x0) / Math.min(innerWidth, 620)) * 7.5, -3, 3);
      this.hs.push([this.t, zug.x, zug.y]);
      while (this.hs.length > 2 && this.t - this.hs[0][0] > 0.09) this.hs.shift();
      const [t0, x0, y0] = this.hs[0],
        dy = y0 - zug.y,
        dx = zug.x - x0;
      if (dy > 38 && dy > Math.abs(dx) * 0.5 && this.d > 3) {
        const v = dy / Math.max(0.03, this.t - t0);
        let h = 0.12 + clamp((v - 500) / 1700, 0, 1) * 1.12;
        if (st === 2 && v > 3200) h = 1.55;
        this.schuss(clamp((dx / dy) * 1.35, -1.3, 1.3), h, 20);
        return;
      }
    }
    const o = this.px;
    this.px = mix(this.px, this.pzx, 1 - Math.exp(-11 * dt));
    this.pvx = (this.px - o) / dt;
    // Torwart folgt dem Puck verspätet und lässt sich durch schnelle Bewegung locken
    this.spur.push(this.px + this.pvx * 0.1);
    const n = Math.round([0.36, 0.26, 0.17][st] * 120),
      p = this.spur[Math.max(0, this.spur.length - n)],
      z = clamp(p * mix(0.18, 0.5, ss(6, 21, this.d)), -0.95, 0.95);
    this.gvx = mix(this.gvx, clamp((z - this.gx) * 7, -2.6, 2.6), 1 - Math.exp(-9 * dt));
    this.gx += this.gvx * dt;
    if (this.d > 21.2) {
      this.aus = 'Zu spät!';
      this.ergebnis(0);
    }
  },
  // Torwartspiel: Finger auf die Torebene übertragen, etwas über dem Finger, damit man etwas sieht
  fangen(dt) {
    if (this.ph !== 'vor' && this.ph !== 'nach' && zug.an) {
      const v = hpV
          .set((zug.x / innerWidth) * 2 - 1, -(((zug.y - 46) / innerHeight) * 2 - 1), 0.5)
          .unproject(C)
          .sub(C.position),
        k = (-PE.K - C.position.z) / v.z;
      if (k > 0) {
        this.zhx = clamp(C.position.x + v.x * k, -1.35, 1.35);
        this.zhy = clamp(C.position.y + v.y * k, 0.12, 1.5);
      }
    }
    const k = 1 - Math.exp(-16 * dt);
    this.hx += clamp(((this.zhx ?? 0) - this.hx) * k, -9 * dt, 9 * dt);
    this.hy += clamp(((this.zhy ?? 0.7) - this.hy) * k, -9 * dt, 9 * dt);
    this.gx = mix(this.gx, this.hx * 0.6, 1 - Math.exp(-6 * dt));
  },
  wertung(st) {
    const f = this.fl;
    let tor;
    if (this.wer === 'ich') {
      const o = Math.abs(f.tx - this.gx);
      if (Math.abs(f.tx) > PE.B + 0.03 || f.h > PE.H + 0.03) {
        this.aus = f.h > PE.H ? 'Drüber!' : 'Vorbei!';
        tor = 0;
      } else if (Math.abs(f.tx) > PE.B - 0.05) {
        this.aus = 'Pfosten!';
        tone(1250, 0.4, 0.3, 'triangle');
        tor = 0;
      } else {
        tor = o > (f.h < 0.55 ? [0.5, 0.58, 0.66][st] : [0.42, 0.48, 0.56][st]) ? 1 : 0;
        this.aus = tor ? 'Tor!' : 'Gehalten!';
      }
    } else {
      const a = Math.hypot(f.tx - this.hx, (f.h - this.hy) * 0.9),
        k = Math.abs(f.tx - this.gx) < 0.3 && f.h < 1.05;
      this.fang = a < [0.5, 0.4, 0.32][st];
      tor = this.fang || k ? 0 : 1;
      this.aus = tor ? 'Tor für den Gegner' : this.fang ? 'Gefangen!' : 'Abgewehrt!';
    }
    this.ergebnis(tor);
  },
  ergebnis(tor) {
    const i = this.wer === 'ich' ? 0 : 1,
      gut = i ? !tor : tor;
    this.erg[i].push(tor);
    this.z[i] += tor;
    if (i && !tor) this.par2++;
    this.ph = 'nach';
    this.t = 0;
    this.tor = tor;
    if (this.fl) this.fl.t = this.fl.T;
    this.vor2 = V((Math.random() - 0.5) * 3, 1.5, 3.4);
    say(this.aus, 1.5);
    $('msg').style.color = gut ? '#8dffb8' : '#ffd0d0';
    if (tor) {
      this.wackel = 1;
      for (const h of [233, 294, 349]) tone(h, 0.9, 0.12, 'sawtooth');
    } else burst(180, 0.18, 0.8, 'lowpass');
    lupe(0.7, 0.4);
    buzz(gut ? [40, 40, 90] : 60, gut ? 1 : 0.6);
    W.excite = gut ? 1 : 0.35;
    gut ? cheer() : groan();
  },
  weiter() {
    if (this.wer === 'ich') {
      this.neu('er');
      return;
    }
    this.nr++;
    const [a, b] = this.z;
    if (this.nr >= 5 && (a !== b || this.nr >= 8)) {
      this.ph = 'ende';
      this.done = 1;
      finish(Math.max(0, 40 + (a > b ? 50 : a === b ? 25 : 0) + Math.min(5, a) * 8 + Math.min(5, this.par2) * 5));
    } else {
      this.neu('ich');
      if (this.nr >= 5) say('Sudden Death!', 1.2);
    }
  },
  lauf: (s, k) =>
    pose({
      torso: -0.62,
      head: 0.45,
      arL: 1.0,
      arR: 0.75,
      arZ: 0.05,
      el: 0.75,
      thL: s < 0 ? 0.4 : 1.05,
      thR: s > 0 ? 0.4 : 1.05,
      shL: s < 0 ? -0.55 : -1.35,
      shR: s > 0 ? -0.55 : -1.35,
      outL: s < 0 ? 0.5 * k : 0.05,
      outR: s > 0 ? 0.5 * k : 0.05,
      tw: 0.15 * s,
    }),
  butterfly: pose({
    torso: -0.35,
    head: 0.2,
    arL: 0.7,
    arR: 0.55,
    arZ: 0.75,
    el: 0.7,
    th: 1.0,
    sh: -1.75,
    outL: 0.55,
    outR: 0.55,
  }),
  bereit: pose({ torso: -0.5, head: 0.35, arL: 0.75, arR: 0.6, arZ: 0.5, el: 0.8, th: 0.8, sh: -1.3, outL: 0.24, outR: 0.24 }),
  stelle(dt) {
    const e = dt ? 1 - Math.exp(-10 * dt) : 1,
      ich = this.wer === 'ich',
      s = ich ? actor : this.gs,
      sk = ich ? this.s1 : this.s2,
      f = this.fl,
      nach = this.ph === 'nach' || this.ph === 'ende';
    actor.visible = this.gt.visible = this.s1.visible = ich && !stg;
    this.gs.visible = this.mt.visible = this.s2.visible = !ich && !stg;
    // Stürmer
    this.x = mix(this.x, this.px * 0.8 - 0.32, dt ? 1 - Math.exp(-7 * dt) : 1);
    const b = Math.sin(this.d * 1.25);
    s.position.set(this.x, 0.02, -this.d);
    s.rotation.order = 'YXZ';
    s.rotation.set(0, clamp(-(this.pvx || 0) * 0.05, -0.4, 0.4) - b * 0.1, clamp(-(this.pvx || 0) * 0.035, -0.3, 0.3));
    const jubel = nach && this.t > 0.25 && this.tor;
    s.to(
      jubel
        ? PO.cheer
        : this.ph === 'an'
          ? this.lauf(b, Math.abs(b))
          : this.ph === 'flug'
            ? { ...this.lauf(1, 0.4), tw: -0.7, arL: 1.5, arR: 1.2 }
            : this.lauf(0.2, 0.1),
      e,
    );
    // Puck
    const pu = this.pu.position;
    if (f) {
      const k = clamp(f.t / f.T, 0, 1);
      pu.set(
        mix(f.x0, f.tx, k),
        mix(0.03, f.h, k) + Math.sin(k * PI) * 0.12,
        -mix(f.d0, nach || this.wer === 'ich' ? PE.K + 0.2 : PE.K, k),
      );
      if (nach) {
        const t = this.t;
        if (this.tor) pu.set(f.tx, Math.max(0.03, f.h - 4 * t * t), -PE.T - Math.min(0.55, t * 6));
        else if (!ich && this.fang) pu.set(this.hx, this.hy, -PE.K + 0.12);
        else if (this.aus === 'Vorbei!' || this.aus === 'Drüber!')
          pu.set(f.tx * (1 + t * 0.8), Math.max(0.03, f.h + t - 4 * t * t), -PE.T - Math.min(6, t * 12));
        else
          pu.set(
            f.tx + this.vor2.x * t,
            Math.max(0.03, f.h + this.vor2.y * t - 4.9 * t * t),
            -PE.K + 0.25 + this.vor2.z * Math.min(1, t),
          );
      }
    } else pu.set(this.px, 0.03, -(this.d + this.pz));
    const hand = V(this.x + 0.2, 0.98, -this.d - 0.34),
      bl = f
        ? V(this.px + (f.tx > this.px ? 0.25 : -0.05), 0.35, -this.d - 1.15)
        : V(this.px + 0.06, 0.03, -(this.d + this.pz) + 0.1);
    stab(sk, bl, hand);
    // Torwart
    const g = ich ? this.gt : this.mt;
    g.position.set(this.gx, 0.02, -PE.K);
    g.rotation.order = 'YXZ';
    let nei = 0,
      po = this.bereit;
    if (ich && f) {
      const o = f.tx - this.gx;
      nei = clamp(o, -0.8, 0.8) * ss(0.12, 0.35, f.t) * 0.9;
      po = f.h < 0.6 ? this.butterfly : { ...this.bereit, arL: 1.2 + f.h * 0.9, arR: 1.0 + f.h * 0.9, arZ: 1.05, el: 0.2 };
    }
    if (!ich) {
      // Der eigene Torwart reckt sich zur Fanghand
      nei = clamp((this.hx - this.gx) * 0.55, -0.45, 0.45);
      po =
        this.hy < 0.45
          ? this.butterfly
          : { ...this.bereit, arL: 0.6 + this.hy * 1.3, arZ: 0.45 + Math.abs(this.hx) * 0.4, el: 0.25 };
    }
    if (nach && ich && !this.tor) po = this.t > 0.6 ? PO.cheer : po;
    // Er schaut dem Stürmer entgegen, also Richtung +z
    g.rotation.set(0, PI, nei);
    g.to(po, dt ? 1 - Math.exp(-14 * dt) : 1);
    this.fh.visible = !ich && !stg;
    this.fh.position.set(this.hx, this.hy, -PE.K + 0.22);
    this.fh.rotation.set(0.1, 0, -this.hx * 0.4);
    // Ring am Ziel des Schusses, wird enger bis zum Einschlag
    const zeig = !ich && f && this.ph === 'flug' && f.t / f.T > [0, 0.12, 0.24][this.stufe()];
    this.ri.visible = !!zeig;
    if (zeig) {
      this.ri.position.set(f.tx, f.h, -PE.K + 0.3);
      this.ri.scale.setScalar(mix(0.62, 0.2, f.t / f.T));
    }
    // Im eigenen Tor Netz und Puck so zeigen, dass man alles sieht
    this.netz.material.opacity = ich ? 0.75 : 0.13;
    this.pu.material.depthTest = ich;
    this.pu.renderOrder = ich ? 0 : 9;
    // Netz bauscht sich
    this.wackel = Math.max(0, this.wackel - (dt || 0) * 1.1);
    const pp = this.netz.geometry.attributes.position;
    for (let i = 0; i < pp.count; i++) {
      const w = Math.cos((pp.getX(i) / PE.B) * 1.5) * Math.cos(pp.getY(i) * 1.7);
      pp.setZ(i, -w * (0.06 + 0.4 * this.wackel * Math.abs(Math.sin(this.wackel * 9))));
    }
    pp.needsUpdate = true;
  },
  fokus() {
    return this.wer === 'ich' && this.d < 17 ? actor.position : V(0, 0, -21.5);
  },
  cam(dt) {
    const hoch = C.aspect < 1;
    let p, l, f;
    if (this.wer === 'ich') {
      const k = this.ph === 'nach' ? ss(0, 1.2, this.t) : 0;
      p = V(this.px * 0.35, hoch ? 2.5 : 2.05, -this.d + mix(hoch ? 5.4 : 4.3, 2.2, k));
      l = V(this.px * 0.2, 0.7, -PE.T);
      f = hoch ? 58 : 50;
    } else {
      p = V(this.hx * 0.12, hoch ? 2.5 : 2.25, -PE.K - (hoch ? 4 : 2.9));
      l = V(0, hoch ? 0.95 : 0.85, -PE.K + 6);
      f = hoch ? 52 : 52;
    }
    const e = camSnap ? 1 : 1 - Math.exp(-8 * dt);
    this.cl ??= V();
    C.position.lerp(p, e);
    this.cl.lerp(l, e);
    C.up.set(0, 1, 0);
    C.lookAt(this.cl);
    C.fov = camSnap ? f : mix(C.fov, f, e);
    C.updateProjectionMatrix();
    camSnap = false;
  },
  karte() {
    // Tafel mit Treffern statt Streckenkarte
    const c = $('mapC'),
      g = c.getContext('2d');
    if (c.width !== 450) {
      c.width = 450;
      c.height = 690;
    }
    $('mk').style.display = 'none';
    // drawMap der anderen Disziplinen lässt eine Vergrößerung zurück
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, 450, 690);
    g.font = '700 74px "Saira Condensed",Arial';
    g.textAlign = 'center';
    g.fillStyle = '#fff';
    g.fillText('Du', 125, 78);
    g.fillText(this.geg.na, 325, 78);
    const n = Math.max(5, this.nr + 1),
      a = Math.min(5, n);
    for (let i = 0; i < a; i++)
      for (const j of [0, 1]) {
        const r = this.erg[j][n - a + i],
          x = 125 + j * 200,
          y = 165 + i * 116;
        g.beginPath();
        g.arc(x, y, 42, 0, 7);
        g.fillStyle = r === undefined ? 'rgba(255,255,255,.13)' : r ? (j ? '#ff4b57' : '#3ddc84') : 'rgba(10,18,34,.85)';
        g.fill();
        g.lineWidth = 7;
        g.strokeStyle = r === undefined ? 'rgba(255,255,255,.35)' : r ? '#fff' : 'rgba(255,255,255,.6)';
        g.stroke();
        if (r === 0) {
          g.beginPath();
          g.moveTo(x - 17, y - 17);
          g.lineTo(x + 17, y + 17);
          g.moveTo(x + 17, y - 17);
          g.lineTo(x - 17, y + 17);
          g.stroke();
        }
      }
  },
  spd: () => 5,
  hud() {
    const ich = this.wer === 'ich';
    if (this.ph === 'an' && ich)
      meter(
        this.d < 3 ? 'Ziehen führt den Puck' : this.d > 17 ? 'Jetzt schießen!' : 'Hochwischen = Schuss',
        this.d / 21.2,
        0.52,
        0.93,
      );
    else if (this.ph === 'an') meter('Finger führt die Fanghand', this.d / 21.2, 0, 0);
    else meter();
    return [
      `${this.z[0]} : ${this.z[1]}`,
      `Gegen ${this.geg.n}`,
      this.nr < 5 ? `${this.nr + 1} / 5` : 'S.D.',
      ich ? 'Angriff' : 'Im Tor',
    ];
  },
  bot() {
    if (this.ph === 'an' && this.wer === 'ich') {
      this.pzx = Math.sin(this.d * 0.9) * 2.2;
      if (this.d > 16.5) this.schuss((this.gx > 0 ? -1 : 1) * 0.95, this.nr % 2 ? 1.0 : 0.2, 20);
    } else if (this.wer === 'er' && this.fl && this.ph === 'flug') {
      this.zhx = this.fl.tx;
      this.zhy = this.fl.h;
    }
  },
};
