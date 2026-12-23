/* 4 – Biathlon */
EV.biathlon = {
  n: 'Biathlon',
  lb: ['Zeit', 'Puls'],
  am: 0.085,
  si: 1.55,
  dg: 0.032,
  sd: 21,
  mapPts() {
    const o = [];
    for (let d = 0; d <= this.L; d += 6) o.push([W.cx(d), d]);
    return o;
  },
  par: 112,
  unit: 't',
  desc: 'Drei Laufabschnitte, dazwischen zweimal fünf Scheiben. Ein hoher Puls macht dich schnell, aber die Waffe unruhig. Jeder Fehlschuss kostet zehn Sekunden.',
  keys: [
    ['Links, Rechts …', 'Im Takt abwechseln: drücken, wenn die Nadel das grüne Feld erreicht'],
    ['Hoch', 'Bergab in die Hocke gehen und Puls senken'],
    ['Maus / Pfeile', 'Am Schießstand zielen (Touch: über das Bild wischen)'],
    ['Leertaste / Klick', 'Schießen'],
  ],
  pad: ['l', 'r', 'u', 'a'],
  lab: { u: 'Hocke', a: 'Schuss' },
  L: 780,
  R: [260, 520],
  build() {
    newWorld('gold');
    const L = this.L,
      rg = (d) => Math.max(0, ...this.R.map((r) => ss(r - 46, r - 22, d) * (1 - ss(r + 22, r + 46, d))));
    field({
      L,
      W0: 7,
      flatR: rg,
      seed: this.sd,
      trees: 1300,
      side: 0.1,
      cx: (d) => {
        const a = ss(0, 60, d) * (1 - ss(L - 90, L - 20, d));
        return vm() * a * (16 * Math.sin(d / 62 + vp()) + 7 * Math.sin(d / 29 + vp()));
      },
      slope: (d) => (d < 8 || d > L - 30 ? 0 : mix(this.am * Math.sin(d / 27) + 0.03 * Math.sin(d / 11), 0, rg(d))),
    });
    for (const s of [-1, 1]) ribbon(-20, L + 50, (d, j) => [W.cx(d) + s * (6 + j * 0.5)], 0x1a52e8);
    this.tg = [];
    const bl = mat(0x15182c),
      wh = mat(0xf4f6ff);
    for (const r of this.R) {
      const z = -r,
        x0 = W.cx(r) + 4,
        y = W.h(x0, z),
        a = [];
      const mt = box(3.6, 0.03, 2.2, mat(0x1c7a4c));
      mt.position.set(x0 - 0.4, y + 0.05, z);
      W.g.add(mt);
      const wall = box(1.6, 5, 16, mat(0xe9eefc));
      wall.position.set(x0 + 56, W.h(x0 + 56, z) + 2, z);
      W.g.add(wall);
      const bd = box(0.2, 1, 4, wh);
      bd.position.set(x0 + 50.2, y + 0.75, z);
      W.g.add(bd);
      for (let i = 0; i < 5; i++) {
        const m = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.06, 28), new T.MeshBasicMaterial({ color: 0x0b0d18 }));
        m.rotation.z = PI / 2;
        m.position.set(x0 + 50.06, y + 0.75, z + (i - 2) * 0.72);
        W.g.add(m);
        a.push(m);
      }
      this.tg.push(a);
      for (let i = -6; i <= 6; i++)
        if (i) {
          const f = box(0.08, 0.7, 0.08, mat(0xe4222d));
          f.position.set(x0 + 1.5, y + 0.3, z + i * 2.6);
          W.g.add(f);
        }
      const b = new T.Mesh(
        new T.PlaneGeometry(12, 1.6),
        new T.MeshLambertMaterial({ map: sign('SCHIESSSTAND', '#1238b4', '#fff', 1024, 136) }),
      );
      b.position.set(x0 + 55, W.h(x0 + 55, z) + 5.6, z);
      b.rotation.y = -PI / 2;
      W.g.add(b);
    }
    arch(W.cx(4), W.h(W.cx(4), -4), -4, 11, 'START', 0x1238b4);
    arch(W.cx(L), W.h(W.cx(L), -L), -L, 13, 'ZIEL', 0xe4222d);
    fansAlong(L - 70, L + 45, 10, 300);
  },
  mk() {
    return athlete({ skis: 1.96, kopf: 'muetze', rifle: !!this.R.length, skiCol: 0xf7c81e });
  },
  reset() {
    if (actor) S.remove(actor);
    actor = this.mk();
    S.add(actor);
    Object.assign(this, {
      d: 0,
      v: 0,
      pu: 112,
      ph: 'ski',
      nx: 'r',
      lt: 9,
      stg: 0,
      pen: 0,
      miss: 0,
      done: 0,
      sw: 0,
      ax: 0,
      ay: 0,
      shots: 0,
      rl: 0,
      t: 0,
      tuck: 0,
      last: '',
      ti: 0,
      u: 0,
    });
    for (const a of this.tg || [])
      for (const m of a) {
        m.material.color.set(0x0b0d18);
        m.hit = 0;
      }
    actor.visible = true;
    $('scope').style.display = 'none';
    this.place(0);
  },
  go() {
    this.lt = 0.3;
    say('Los!', 0.8);
    $('msg').style.color = '';
  },
  gr(d) {
    return (W.by(d + 1.5) - W.by(d - 1.5)) / 3;
  },
  T0() {
    return clamp(0.62 - this.gr(this.d) * 1.6, 0.46, 0.72);
  },
  clickFire() {
    return this.ph === 'shoot';
  },
  step(dt) {
    this.t += dt;
    const l = P.l,
      r = P.r,
      A = P.a;
    P.l = P.r = P.a = 0;
    if (this.ph === 'shoot') {
      this.shoot(dt, A);
      return;
    }
    mdx = mdy = 0;
    this.lt += dt;
    const g = this.gr(this.d),
      T0 = this.T0();
    this.tuck = K.u && !this.done && !this.nt;
    if (!this.done && !this.tuck)
      for (const [k, b] of [
        [l, 'l'],
        [r, 'r'],
      ])
        if (k) {
          const q = this.lt / T0;
          let e;
          if (this.nx !== b) {
            e = 0;
            this.last = 'Falsche Seite';
          } else if (q < 0.72) {
            e = 0.2;
            this.last = 'Zu früh';
          } else if (q <= 1.2) {
            e = 1;
            this.last = 'Im Takt';
          } else {
            e = mix(1, 0.55, clamp((q - 1.2) / 1.2, 0, 1));
            this.last = 'Zu spät';
          }
          if (this.nx === b) {
            this.nx = b === 'l' ? 'r' : 'l';
            this.lt = 0;
            this.v += this.si * gx.k * e * (this.pu > 184 ? 0.6 : 1);
            this.pu += 1.5 * (0.62 / Math.max(0.3, T0 * q)) * (q > 1.4 ? 0.5 : 1);
            burst(e === 1 ? 1300 : 500, 0.09, 0.14);
            puff(actor.position, 0, 1, 0, 3);
          } else this.v *= 0.95;
        }
    this.pu += ((this.tuck ? 104 : 112) - this.pu) * (this.tuck ? 0.1 : 0.034) * dt;
    this.pu = clamp(this.pu, 95, 192);
    this.v = Math.max(
      this.done ? 0 : 1.2,
      this.v +
        (-G * g * 0.85 - 0.35 * gx.m - (this.tuck ? 0.012 : this.dg) * gx.a * this.v * this.v - (this.done ? 2.5 : 0)) * dt,
    );
    this.d += this.v * dt;
    this.sw = mix(this.sw, this.nx === 'l' ? 1 : -1, 1 - Math.exp(-7 * dt));
    const s = this.sw,
      dr = ss(0, 0.5, this.lt / T0);
    actor.to(
      this.done
        ? this.v < 3
          ? PO.cheer
          : PO.stand
        : this.tuck
          ? PO.tuck
          : this.ps
            ? this.ps(s, dr)
            : pose({
                torso: -0.62 - 0.2 * (1 - dr),
                head: 0.5,
                arL: mix(-0.2, 1.7, dr),
                arR: mix(-0.2, 1.7, dr),
                arZ: 0.25,
                el: 0.6,
                thL: 0.75 + 0.1 * s,
                thR: 0.75 - 0.1 * s,
                shL: -1.05 - 0.35 * Math.max(0, -s) * dr,
                shR: -1.05 - 0.35 * Math.max(0, s) * dr,
                outL: Math.max(0, -s) * 0.42,
                outR: Math.max(0, s) * 0.42,
                V: 0.11,
                pole: mix(-1.25, -0.5, dr),
              }),
      1 - Math.exp(-11 * dt),
    );
    this.place(dt);
    if (this.stg < this.R.length && this.d >= this.R[this.stg] - 1.5) {
      this.ph = 'shoot';
      this.shots = 5;
      this.rl = 1.1;
      this.ti = 0;
      this.v = 0;
      this.d = this.R[this.stg];
      this.ax = (Math.random() - 0.5) * 0.012;
      this.ay = (Math.random() - 0.5) * 0.01;
      actor.visible = false;
      $('scope').style.display = 'block';
      mdx = mdy = 0;
      say(this.stg ? 'Zweites Schießen' : 'Erstes Schießen', 1.2);
    }
    if (!this.done && this.d >= this.L) {
      this.done = 1;
      finish(runT + this.pen);
    }
  },
  place(dt) {
    const h = 0.6,
      x = W.cx(this.d),
      hd = Math.atan2(W.cx(this.d + h) - W.cx(this.d - h), 2 * h);
    this.hd = dt ? mix(this.hd ?? hd, hd, 0.15) : hd;
    this.xo = this.sw * 0.38;
    actor.position.set(x + this.xo * Math.cos(hd), W.h(x, -this.d) + 0.02, -this.d);
    actor.rotation.order = 'YXZ';
    actor.rotation.set(Math.atan(this.gr(this.d)), -this.hd - (this.tuck ? 0 : this.sw * 0.13), this.tuck ? 0 : -this.sw * 0.11);
  },
  shoot(dt, A) {
    this.rl -= dt;
    this.pu = Math.max(100, this.pu - 3.0 * dt);
    const am = (0.0011 + Math.max(0, this.pu - 104) * 0.000085) * gx.t,
      t = this.t,
      sx = am * (Math.sin(t * 1.9) + 0.6 * Math.sin(t * 3.7 + 1)),
      sy = am * (Math.sin(t * 2.6 + 2) + 0.5 * Math.sin(t * (this.pu / 60) * 6.28));
    this.ax = clamp(this.ax + mdx * 0.000075 + (K.r - K.l) * 0.022 * dt, -0.055, 0.055);
    this.ay = clamp(this.ay - mdy * 0.000075 + (K.u - K.d) * 0.022 * dt, -0.03, 0.03);
    mdx = mdy = 0;
    this.cx = this.ax + sx;
    this.cy = this.ay + sy + (this.kick = (this.kick || 0) * Math.exp(-9 * dt));
    if (this.ti > 0) {
      this.ti -= dt;
      if (this.ti <= 0) {
        const left = this.tg[this.stg].filter((m) => !m.hit).length;
        this.miss += left;
        this.pen += left * 10;
        say(left ? `${left} Fehler  +${left * 10} s` : 'Alle fünf getroffen!', 1.6);
        $('msg').style.color = left ? '#ffd0d0' : '#8dffb8';
        left ? groan() : cheer();
        this.stg++;
        this.ph = 'ski';
        this.lt = 0.3;
        this.v = 2.5;
        actor.visible = true;
        $('scope').style.display = 'none';
        camSnap = true;
      }
      return;
    }
    if (A && this.rl <= 0 && this.shots > 0) {
      this.shots--;
      this.rl = 0.95;
      burst(1500, 0.22, 0.9);
      buzz(35);
      burst(200, 0.3, 0.7, 'lowpass');
      let h = 0;
      for (let i = 0; i < 5; i++) {
        const m = this.tg[this.stg][i],
          dx = this.cx * 50.4 - (i - 2) * 0.72,
          dy = this.cy * 50.4;
        if (!m.hit && Math.hypot(dx, dy) < 0.155) {
          m.hit = h = 1;
          m.material.color.set(0xffffff);
          setTimeout(() => tone(1250, 0.25, 0.2, 'triangle'), 130);
        }
      }
      this.kick = 0.012;
      if (!h) say('Daneben', 0.6);
      if (!this.shots) this.ti = 0.8;
    }
  },
  cam(dt) {
    if (this.ph === 'shoot') {
      const r = this.R[this.stg],
        x = W.cx(r) + 4,
        y = W.h(x, -r) + 0.75;
      C.position.set(x - 0.4, y, -r);
      C.up.set(0, 1, 0);
      C.lookAt(x + 50, y + this.cy * 50.4, -r + this.cx * 50.4);
      C.fov = C.aspect < 1 ? 6.4 : 4.6;
      C.updateProjectionMatrix();
      camSnap = true;
    } else {
      const q = actor.position.clone();
      q.x -= this.xo * 0.8;
      chase(q, this.hd * 0.8, 4.4, 1.95, 6, dt, 6);
      if (C.fov < 20) C.fov = 60;
      fov(60 + this.v * 0.8, dt);
    }
  },
  spd() {
    return this.v;
  },
  hud() {
    if (this.ph === 'shoot') meter();
    else if (!this.done) {
      const T0 = this.T0(),
        q = clamp(this.lt / T0, 0, 1.25) / 1.25,
        rt = this.nx === 'r';
      this.tuck
        ? meter('Hocke', 0.5, 0, 0)
        : meter(
            `${rt ? 'Rechts' : 'Links'}${this.last ? '  ·  ' + this.last : ''}`,
            rt ? q : 1 - q,
            rt ? 0.62 : 0.04,
            rt ? 0.96 : 0.38,
          );
    } else meter();
    return [
      fmt(runT + this.pen),
      this.ph === 'shoot'
        ? `${this.shots} Schuss übrig`
        : (this.stg < this.R.length
            ? `Schießstand in ${Math.max(0, Math.round(this.R[this.stg] - this.d))} m`
            : `Ziel in ${Math.max(0, Math.round(this.L - this.d))} m`) + (this.miss ? `, +${this.pen} s` : ''),
      String(Math.round(this.pu)),
      `${Math.round(this.v * 3.6)} km/h, zu schlagen ${fmt(rivals[0].v)}`,
    ];
  },
  bot() {
    if (this.ph === 'shoot') {
      const i = this.tg[this.stg].findIndex((m) => !m.hit),
        tx = ((i - 2) * 0.72) / 50.4;
      K.l = this.cx > tx + 0.0006 ? 1 : 0;
      K.r = this.cx < tx - 0.0006 ? 1 : 0;
      K.u = this.cy < -0.0006 ? 1 : 0;
      K.d = this.cy > 0.0006 ? 1 : 0;
      if (Math.hypot(this.cx - tx, this.cy) < 0.0022) P.a = 1;
      return;
    }
    K.u = this.gr(this.d) < -0.055 && this.v > 6 ? 1 : 0;
    K.l = K.r = K.d = 0;
    if (this.lt > this.T0() * 0.95) P[this.nx] = 1;
  },
};
