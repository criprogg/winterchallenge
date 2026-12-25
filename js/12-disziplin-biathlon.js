/* 4 – Biathlon */
EV.biathlon = {
  n: 'Biathlon',
  lb: ['Zeit', 'Puls'],
  am: 0.085,
  dg: 0.027,
  ruhe: PO.stand,
  laut() {
    return {
      kante: this.ph === 'shoot' ? 0 : 0.05 + (this.tuck ? 0.05 : 0.09 * Math.max(0, Math.sin((this.lt / this.T0()) * PI))),
    };
  },
  sd: 21,
  mapPts() {
    const o = [];
    for (let d = 0; d <= this.L; d += 6) o.push([W.cx(d), d]);
    return o;
  },
  par: 85.5,
  unit: 't',
  desc: 'Massenstart gegen alle sieben. Greif im richtigen Moment an. Am Schießstand geht es erst weiter, wenn alle fünf Scheiben gefallen sind.',
  keys: [
    ['◀ ▶', 'Lenken: innen ist der Weg kürzer, in Kurven trägt es dich nach außen'],
    ['Attacke', 'Halten: viel schneller, aber der Puls steigt. Loslassen: erholen'],
    ['Windschatten', 'Dicht hinter einem Gegner sparst du Kraft'],
    ['Schießen', 'Wischen zum Zielen, dann „Schuss“. Mit ruhigem Puls wackelt es weniger'],
  ],
  pad: ['l', 'r', 'u', 'a'],
  lab: { u: 'Attacke', a: 'Schuss' },
  neig: 1,
  geg: 1,
  // halbe Breite der Loipe, dahinter liegt Tiefschnee
  hb: 4.6,
  tasten() {
    return this.ph === 'shoot' ? 'alle' : 'lr';
  },
  L: 640,
  R: [215, 430],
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
    const wh = mat(0xf4f6ff);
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
      const b = new T.Mesh(new T.PlaneGeometry(12, 1.6), stoff({ map: sign('SCHIESSSTAND', '#1238b4', '#fff', 1024, 136) }));
      b.position.set(x0 + 55, W.h(x0 + 55, z) + 5.6, z);
      b.rotation.y = -PI / 2;
      W.g.add(b);
    }
    arch(W.cx(4), W.h(W.cx(4), -4), -4, 11, 'START', 0x1238b4);
    arch(W.cx(L), W.h(W.cx(L), -L), -L, 13, 'ZIEL', 0xe4222d);
    fansAlong(L - 70, L + 45, 10, 300);
    // Zeittafel eines gleichmäßigen Laufs ohne Schießen. Danach laufen die Gegner
    const zt = (this.zt = [0]);
    let v = 2;
    for (let d = 1; d <= L + 80; d++) {
      const g = this.gr(d),
        k = g < -0.055 && v > 6 ? 0 : 2.55,
        c = k ? this.dg : 0.012;
      v = Math.sqrt(Math.max(4, v * v + 2 * (k - G * g * 0.85 - 0.35 - c * v * v)));
      zt[d] = zt[d - 1] + 1 / v;
    }
  },
  // Am Schießstand tritt die Musik zurück
  musik() {
    return this.ph === 'shoot' ? 0.3 : 1;
  },
  mk() {
    return athlete({ skis: 1.96, kopf: 'muetze', rifle: !!this.R.length, skiCol: 0xf7c81e });
  },
  reset() {
    frei(actor);
    actor = this.mk();
    S.add(actor);
    Object.assign(this, {
      d: 0,
      v: 0,
      pu: 112,
      cx: 0,
      cy: 0,
      ph: 'ski',
      nx: 'r',
      lt: 0,
      e: 0.4,
      x: 0,
      xv: 0,
      sog: 0,
      rk: 8,
      zeit: 0,
      zlu: 0,
      kom: 0,
      mued: 0,
      stg: 0,
      miss: 0,
      done: 0,
      sw: 0,
      ax: 0,
      ay: 0,
      shots: 0,
      rl: 0,
      t: 0,
      tuck: 0,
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
    this.feld();
    this.place(0);
  },
  go() {
    say('Los!', 0.8);
    $('msg').style.color = '';
  },
  gr(d) {
    return (W.by(d + 1.5) - W.by(d - 1.5)) / 3;
  },
  T0() {
    return mix(0.85, 0.52, this.e);
  },
  clickFire() {
    return this.ph === 'shoot';
  },
  // Krümmung der Loipe: positiv heißt Rechtskurve
  kr: (d) => (W.cx(d + 8) - 2 * W.cx(d) + W.cx(d - 8)) / 64,
  // Haltung im Skatingschritt. s: Seite −1 bis 1, dr: Anteil des Schubs
  schritt: (s, dr) =>
    pose({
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
  // Alle sieben Gegner aufstellen. Ihre Endzeit steht fest: Sie verteilt sich auf Laufen und zweimal Schießen
  feld() {
    for (const a of this.gg || []) {
      frei(a.f);
      frei(a.s);
    }
    const ref = this.zt[this.L];
    this.gg = rivals
      .filter((o) => o.n)
      .map((o, i) => {
        const f = athlete({ skis: 1.96, kopf: 'muetze', rifle: true, nat: o.n || o.na, skiCol: 0x2f6be0 }),
          s = new T.Mesh(shd.geometry, shd.material),
          st = clamp(o.v - ref * (0.985 + Math.random() * 0.05), 14, 46),
          a = 0.38 + Math.random() * 0.24;
        f.traverse((q) => (q.castShadow = false));
        W.g.add(f, s);
        return {
          o,
          f,
          s,
          k: (o.v - st) / ref,
          st: [st * a, st * (1 - a)],
          bahn: [-3.6, -1.8, 1.8, 3.6][i % 4],
          vor: i < 4 ? 3.4 : 0,
          x: [-3.6, -1.8, 1.8, 3.6][i % 4],
          vx: 0,
          d: 0,
          v: 0,
          ph: Math.random(),
          stand: 0,
          zo: 0,
          nr: i,
        };
      });
    this.gegner(0);
  },
  // Strecke eines Gegners zur Zeit t und ob er gerade schießt
  ort(a, t) {
    const zt = this.zt;
    for (let i = 0; i < 2; i++) {
      const an = a.k * zt[this.R[i]];
      if (t < an) break;
      if (t < an + a.st[i]) return [this.R[i], 1];
      t -= a.st[i];
    }
    const q = t / a.k;
    let i = Math.min(a.d | 0, zt.length - 2);
    while (i > 0 && zt[i] > q) i--;
    while (i < zt.length - 2 && zt[i + 1] < q) i++;
    return [Math.min(zt.length - 1.01, i + clamp((q - zt[i]) / (zt[i + 1] - zt[i]), 0, 1)), 0];
  },
  gegner(dt) {
    const e = (k) => 1 - Math.exp(-k * dt);
    for (const a of this.gg) {
      const [d, steht] = this.ort(a, this.zeit),
        // Startaufstellung in zwei Reihen, läuft sich bis zur ersten Kurve heraus
        dd = d + a.vor * (1 - ss(0, 60, d));
      a.v = dt ? mix(a.v, (dd - a.d) / dt, e(8)) : 0;
      a.d = dd;
      a.stand = steht;
      let z = a.bahn * mix(1, 0.45, ss(20, 110, d)) + clamp(this.kr(d + 6) * 200, -2.2, 2.2);
      for (const b of this.gg)
        if (b !== a && !b.stand && Math.abs(b.d - a.d) < 3 && Math.abs(b.x - a.x) < 1.3)
          z += (a.x > b.x || (a.x === b.x && a.nr > b.nr) ? 1 : -1) * 1.8;
      // Den Spieler überholt man außen herum
      const vor = this.d - a.d;
      if (vor > 0 && vor < 6 && Math.abs(this.x - a.x) < 1.3 && this.ph !== 'shoot') z = this.x + (a.x > this.x ? 2 : -2);
      if (steht) z = 4;
      a.vx = mix(a.vx, clamp(z - a.x, -2, 2) * 1.6, e(4));
      a.x = clamp(a.x + a.vx * dt, -5.2, 5.2);
      a.zo = mix(a.zo, steht ? (a.nr - 3) * 2.6 : 0, e(2.5));
      const q = a.d + a.zo,
        x = W.cx(q) + a.x,
        hd = Math.atan2(W.cx(q + 0.6) - W.cx(q - 0.6), 1.2),
        g = this.gr(q),
        hock = g < -0.055 && a.v > 6,
        vorn = a.d - this.d,
        f = a.f;
      f.visible = a.s.visible = vorn > -7 && vorn < 90 && !stg && mode !== 'replay' && this.ph !== 'shoot';
      a.ph = (a.ph + dt / 1.36) % 1;
      if (!f.visible && dt) continue;
      const s = Math.sin(a.ph * 2 * PI),
        lauf = !steht && !hock && a.d < this.L + 6;
      f.position.set(x + (lauf ? s * 0.3 : 0), W.h(x, -q) + 0.02, -q);
      f.rotation.order = 'YXZ';
      f.rotation.set(Math.atan(g), steht ? -PI / 2 : -hd - (lauf ? s * 0.13 : 0), lauf ? -s * 0.1 : 0);
      f.to(
        steht ? this.ziel : a.d > this.L + 6 ? PO.stand : hock ? PO.tuck : this.schritt(s, ss(0, 0.5, (a.ph * 2) % 1)),
        dt ? e(10) : 1,
      );
      a.s.position.set(x, W.h(x, -q) + 0.05, -q);
      a.s.rotation.set(Math.atan(g), -hd, 0);
    }
  },
  ziel: pose({ torso: -0.06, head: 0.05, arL: 1.45, arR: 1.15, arZ: 0.2, el: 0.5, th: 0.12, sh: -0.2 }),
  platz() {
    const r = 1 + this.gg.filter((a) => a.d > this.d).length;
    if (r < this.rk && this.d > 45 && this.ph !== 'shoot' && !this.done) {
      say(`Platz ${r}!`, 0.8);
      $('msg').style.color = '#8dffb8';
      tone(980, 0.1, 0.12, 'triangle');
    }
    this.rk = r;
  },
  step(dt) {
    this.t += dt;
    this.zeit += dt;
    const A = P.a;
    P.l = P.r = P.a = P.u = 0;
    this.gegner(dt);
    if (!this.done) this.platz();
    if (this.ph === 'shoot') {
      this.shoot(dt, A);
      return;
    }
    mdx = mdy = 0;
    const g = this.gr(this.d),
      kr = this.kr(this.d);
    // Bergab von selbst in die Hocke
    this.tuck = !this.done && g < -0.055 && this.v > 6;
    if (this.pu > 180 && !this.mued) {
      this.mued = 1;
      say('Beine schwer! Loslassen', 1.4);
      $('msg').style.color = '#ffd0d0';
      groan();
    } else if (this.pu < 157) this.mued = 0;
    const att = K.u && !this.done && !this.mued && !this.tuck;
    this.att = att;
    this.e = mix(this.e, att ? 1 : 0.3, 1 - Math.exp(-5 * dt));
    // Windschatten und Berührung
    let sog = 0;
    if (!this.done)
      for (const a of this.gg) {
        const e = a.d - this.d,
          u = this.x - a.x;
        if (a.stand) continue;
        if (e > 0.8 && e < 9 && Math.abs(u) < 1.2) sog = 1;
        if (e > 0 && e < 1.7 && Math.abs(u) < 0.75) {
          // Aufgelaufen: Tempo des Vordermanns, leicht zur Seite
          this.v = Math.min(this.v, Math.max(3, a.v * 0.98));
          this.xv += (u >= 0 ? 1 : -1) * 5 * dt;
          if (this.t > this.kom) {
            this.kom = this.t + 1.2;
            burst(300, 0.12, 0.4, 'lowpass');
            buzz(25);
          }
        }
      }
    this.sog = mix(this.sog, sog, 1 - Math.exp(-4 * dt));
    const rand = Math.max(0, Math.abs(this.x) - this.hb),
      zp = (this.tuck ? 104 : (att ? 194 : 136) + Math.max(0, g) * 60 + this.duenn) - this.sog * (this.tuck ? 0 : 16),
      kraft = this.done || this.tuck ? 0 : (this.mued ? 0.95 : att ? 3.15 : 2.1) * gx.k;
    this.pu = clamp(this.pu + (zp - this.pu) * (zp > this.pu ? 0.1 : 0.11) * dt, 95, 192);
    this.v = Math.max(
      this.done ? 0 : 1.2,
      this.v +
        (kraft -
          G * g * 0.85 -
          0.35 * gx.m -
          (this.tuck ? 0.012 : this.dg) * (1 - 0.14 * this.sog) * gx.a * this.v * this.v -
          rand * 2.2 -
          (this.done ? 2.5 : 0)) *
          dt,
    );
    // Lenken. In Kurven trägt es nach außen, innen ist der Weg kürzer
    const st = this.done ? clamp(-this.x * 0.5, -1, 1) : clamp(K.r - K.l, -1.5, 1.5);
    this.xv = mix(this.xv, st * 3.1 - kr * this.v * this.v * 1.5, 1 - Math.exp(-6 * dt));
    this.x = clamp(this.x + this.xv * dt, -5.6, 5.6);
    // Schrittfolge nur fürs Auge und Ohr
    const T0 = this.T0();
    if (!this.done && !this.tuck && (this.lt += dt) >= T0) {
      this.lt = 0;
      this.nx = this.nx === 'l' ? 'r' : 'l';
      burst(900, 0.08, 0.07);
      puff(actor.position, 0, 1, 0, att ? 5 : 2);
    }
    if (rand > 0.1 && Math.random() < 0.4) puff(actor.position, 0, 1.4, 0, 2);
    this.d += (this.v * dt) / (1 - clamp(this.x * kr, -0.2, 0.2));
    this.sw = mix(this.sw, this.nx === 'l' ? 1 : -1, 1 - Math.exp(-7 * dt));
    actor.to(
      this.done ? (this.v < 3 ? PO.cheer : PO.stand) : this.tuck ? PO.tuck : this.schritt(this.sw, ss(0, 0.5, this.lt / T0)),
      1 - Math.exp(-11 * dt),
    );
    this.place(dt);
    if (this.stg < this.R.length && this.d >= this.R[this.stg] - 1.5) {
      this.ph = 'shoot';
      this.shots = 0;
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
    if (!this.done && !this.zlu && this.L - this.d < 7) {
      this.zlu = 1;
      if (this.gg.some((a) => Math.abs(a.d - this.d) < 4)) lupe(0.9, 0.35);
    }
    if (!this.done && this.d >= this.L) {
      this.done = 1;
      finish(runT);
    }
  },
  place(dt) {
    const h = 0.6,
      x = W.cx(this.d) + this.x,
      hd = Math.atan2(W.cx(this.d + h) - W.cx(this.d - h), 2 * h);
    const hr = hd + Math.atan2(this.xv, Math.max(this.v, 5)) * 0.7;
    this.hd = dt ? mix(this.hd ?? hr, hr, 0.15) : hd;
    this.xo = this.sw * 0.38;
    actor.position.set(x + this.xo * Math.cos(hd), W.h(x, -this.d) + 0.02, -this.d);
    actor.rotation.order = 'YXZ';
    actor.rotation.set(Math.atan(this.gr(this.d)), -this.hd - (this.tuck ? 0 : this.sw * 0.13), this.tuck ? 0 : -this.sw * 0.11);
  },
  shoot(dt, A) {
    this.rl -= dt;
    this.pu = Math.max(100, this.pu - 3.0 * dt);
    const am = (0.0011 + Math.max(0, this.pu - 104) * 0.00012) * gx.t * this.wind,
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
        this.stg++;
        this.ph = 'ski';
        this.lt = 0.3;
        this.v = 4;
        this.x = 3;
        actor.visible = true;
        $('scope').style.display = 'none';
        camSnap = true;
        this.rk = 9;
        this.platz();
      }
      return;
    }
    if (A && this.rl <= 0) {
      this.shots++;
      // Das Magazin fasst fünf Schuss, danach wird einzeln nachgeladen
      this.rl = this.shots < 5 ? 0.85 : 2;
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
      const rest = this.tg[this.stg].filter((m) => !m.hit).length;
      if (!h) {
        this.miss++;
        say('Daneben', 0.6);
        $('msg').style.color = '#ffd0d0';
      }
      if (!rest) {
        this.ti = 0.6;
        say(this.shots === 5 ? 'Fehlerfrei!' : 'Alle fünf!', 1.2);
        $('msg').style.color = '#8dffb8';
        cheer();
      }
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
      C.fov = 4.6;
      C.updateProjectionMatrix();
      camSnap = true;
    } else {
      const q = actor.position.clone();
      q.x -= this.xo * 0.8 + this.x * 0.25;
      chase(q, this.hd * 0.8, 4.4, 1.95, 6, dt, 6);
      if (C.fov < 20) C.fov = 60;
      fov(60 + this.v * 0.8 + (this.att ? 5 : 0), dt);
    }
  },
  spd() {
    return this.v;
  },
  hud() {
    const left = this.ph === 'shoot' ? this.tg[this.stg].filter((m) => !m.hit).length : 0;
    if (this.ph === 'shoot') {
      if (this.rl > 0.15 && this.shots >= 5 && left) meter('Nachladen …', 1 - this.rl / 2, 0.92, 1);
      else meter();
    } else if (this.done) meter();
    else {
      const r = this.stg < this.R.length && this.R[this.stg] - this.d < 90,
        x = (p) => (p - 95) / 97;
      // Grün heißt: Hier kannst du angreifen. Vor dem Schießstand zählt ein ruhiger Puls
      meter(
        this.mued
          ? 'Beine schwer: erholen!'
          : r
            ? 'Gleich schießen: Puls runter'
            : this.sog > 0.5
              ? 'Puls · Windschatten'
              : this.att
                ? 'Puls · Attacke!'
                : 'Puls',
        x(this.pu),
        0.02,
        r ? x(145) : x(172),
      );
    }
    return [
      fmt(runT),
      `Platz ${this.rk} von ${this.gg.length + 1}`,
      String(Math.round(this.pu)),
      this.ph === 'shoot'
        ? `Noch ${left} ${left === 1 ? 'Scheibe' : 'Scheiben'}`
        : this.stg < this.R.length
          ? `Schießstand in ${Math.max(0, Math.round(this.R[this.stg] - this.d))} m`
          : `Ziel in ${Math.max(0, Math.round(this.L - this.d))} m`,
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
    const r = this.stg < this.R.length ? this.R[this.stg] - this.d : 1e3;
    let u = clamp(this.kr(this.d + 7) * 320, -3.6, 3.6);
    for (const a of this.gg) {
      const e = a.d - this.d;
      if (!a.stand && e > 0 && e < 5 && Math.abs(a.x - u) < 1.2) u = a.x + (a.x > 0 ? -1.6 : 1.6);
    }
    const e = u - this.x - this.xv * 0.12;
    K.l = e < -0.3 ? 1 : 0;
    K.r = e > 0.3 ? 1 : 0;
    K.d = 0;
    K.u = this.L - this.d < 90 ? 1 : r < 40 ? 0 : K.u ? (this.pu < 176 ? 1 : 0) : this.pu < 164 ? 1 : 0;
  },
};
