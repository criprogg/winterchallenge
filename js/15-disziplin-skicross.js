/* Skicross: vier Fahrer gleichzeitig auf einer schmalen Piste mit Wellen, Sprüngen und Steilkurven */
EV.skicross = {
  ...EV.alpin,
  n: 'Skicross',
  par: 60.8,
  sp: [0.344, 0.695],
  // Fremde Fahrer sind im Weg, ein Geist würde nur verwirren
  geg: 1,
  desc: 'Drei Gegner fahren gleichzeitig mit dir. Bleib dicht hinter ihnen, dann zieht dich der Windschatten, und schere rechtzeitig aus. Rempler bremsen beide.',
  keys: [
    ['Links / Rechts', 'Lenken. Die Kurven sind überhöht, innen ist der kürzere Weg'],
    ['Hocke', 'Schneller, aber träger. Auf den Geraden und über die Wellen'],
    ['Bremse', 'Vor engen Kurven'],
  ],
  L: 1050,
  ju: [330, 690, 930],
  sg: 0.17,
  gs: 0,
  hb: 9,
  nz: 10.6,
  dk: [0.0046, 0.0031],
  kv: (d) => 27 * Math.sin(d / 68 + vp()) + 8 * Math.sin(d / 35 + 1 + vp() * 2),
  // Wellenbahnen, dazwischen ruhige Stücke
  well: (d) =>
    0.24 * Math.sin((d / 17) * 2 * PI) * ss(150, 165, d) * (1 - ss(235, 250, d)) +
    0.24 * Math.sin((d / 17) * 2 * PI) * ss(500, 515, d) * (1 - ss(600, 615, d)),
  bank: (d) => clamp(((W.cx(d + 6) - 2 * W.cx(d) + W.cx(d - 6)) / 36) * -14, -0.17, 0.17),
  build() {
    EV.alpin.build.call(this);
    // Zeittafel einer gleichmäßigen Fahrt: daraus fahren die Gegner im passenden Tempo
    const t = (this.zt = [0]);
    let v = 9,
      z = 0;
    for (let d = 1; d <= this.L + 90; d++) {
      const g = (W.by(d + 1) - W.by(d - 1)) / 2;
      v = Math.sqrt(Math.max(36, v * v + 2 * (-G * g - 0.75 - this.dk[1] * v * v)));
      if (d > this.L) v = Math.max(5, v - 0.35);
      z += 1 / v;
      t[d] = z;
    }
  },
  reset() {
    EV.alpin.reset.call(this);
    this.x += 1.5;
    for (const a of this.gg || []) {
      frei(a.f);
      frei(a.s);
    }
    this.rk = 4;
    this.zeit = 0;
    this.sog = 1;
    this.gg = [0, 1, 3].map((j, i) => {
      const o = rivals[j] || { v: 60, na: 'NOR', n: '' },
        f = athlete({ skis: 1.85, nat: o.na, skiCol: 0x2f6be0 }),
        s = new T.Mesh(shd.geometry, shd.material);
      f.traverse((q) => (q.castShadow = false));
      W.g.add(f, s);
      return {
        o,
        f,
        s,
        bahn: [-4.6, -1.6, 4.6][i],
        x: [-4.6, -1.6, 4.6][i],
        vx: 0,
        d: 0,
        y: W.h(W.cx(0), 0),
        vy: 0,
        v: o.v,
        hd: 0,
        w: 0,
        ph: i * 2,
      };
    });
    this.gegner(0);
    this.place(0);
  },
  gegner(dt) {
    const L = this.L;
    if (dt) this.zeit += dt;
    for (const a of this.gg) {
      // Rempler kosten Zeit. Die Verspätung wird weich eingerechnet, damit niemand springt
      a.v += (a.o.v - a.v) * Math.min(1, dt * 1.5);
      const t = (this.zeit * this.zt[L]) / a.v,
        d0 = a.d;
      let i = Math.max(0, a.d | 0);
      while (i < this.zt.length - 2 && this.zt[i + 1] < t) i++;
      a.d = Math.max(a.d, Math.min(this.zt.length - 2, i + clamp((t - this.zt[i]) / (this.zt[i + 1] - this.zt[i]), 0, 1)));
      // Linie: eigene Spur, in Kurven nach innen gezogen, dazu leichtes Pendeln
      const kr = (W.cx(a.d + 26) - 2 * W.cx(a.d + 14) + W.cx(a.d + 2)) / 144;
      let z = a.bahn * mix(1, 0.55, ss(20, 140, a.d)) + clamp(kr * 260, -3.6, 3.6) + Math.sin(this.zeit * 0.5 + a.ph) * 1.1;
      for (const b of this.gg)
        if (b !== a && Math.abs(b.d - a.d) < 4 && Math.abs(b.x - a.x) < 1.7)
          z += (a.x > b.x || (a.x === b.x && a.ph > b.ph) ? 1 : -1) * 2.4;
      // Den Spieler nicht von hinten über den Haufen fahren
      const pu = this.x - W.cx(this.d);
      if (this.d - a.d > 0 && this.d - a.d < 9 && Math.abs(pu - a.x) < 1.8) z = pu + (a.x > pu ? 2.6 : -2.6);
      a.vx += (clamp(z - a.x, -3, 3) * 1.5 - a.vx) * (1 - Math.exp(-3 * dt));
      a.x = clamp(a.x + a.vx * dt, -this.hb + 1, this.hb - 1);
      const x = W.cx(a.d) + a.x,
        g = W.h(x, -a.d),
        sp = dt ? (a.d - d0) / dt : 9,
        hd = Math.atan2(W.cx(a.d + 1) - W.cx(a.d - 1), 2) + Math.atan2(a.vx, Math.max(sp, 6));
      a.vy -= G * dt;
      a.y += a.vy * dt;
      if (a.y <= g + 0.01 || !dt) {
        if (dt) a.vy = clamp((g - (a.g ?? g)) / dt, -20, 9);
        a.y = g;
        a.luft = 0;
      } else if (a.y - g > 0.12) a.luft += dt;
      a.g = g;
      a.w = mix(a.w, dt ? (hd - a.hd) / dt : 0, 0.08);
      a.hd = hd;
      const f = a.f;
      f.position.set(x, a.y + 0.02, -a.d);
      f.rotation.order = 'YXZ';
      f.rotation.set(
        Math.atan(W.h(x + Math.sin(hd) * 0.5, -a.d - 0.5) - W.h(x - Math.sin(hd) * 0.5, -a.d + 0.5)) * (a.luft ? 0.5 : 1),
        -hd,
        clamp(-a.w * sp * 0.03, -0.55, 0.55),
      );
      if (dt)
        f.to(a.d > L + 25 ? PO.stand : a.luft > 0.1 ? PO.air : Math.abs(a.w) > 0.2 ? carve(a.w) : PO.tuck, 1 - Math.exp(-7 * dt));
      // Weit weg oder hinter der Kamera nicht zeichnen
      const e = a.d - this.d;
      f.visible = a.s.visible = e > -7 && e < 150 && !stg && mode !== 'replay';
      a.s.position.set(x, g + 0.05, -a.d);
      a.s.rotation.set(Math.atan(W.h(x, -a.d - 0.7) - W.h(x, -a.d + 0.7)) / 1.4, -hd, 0);
    }
  },
  step(dt) {
    let sog = 1;
    if (!this.done && !this.fall)
      for (const a of this.gg) {
        const e = a.d - this.d,
          u = this.x - W.cx(this.d) - a.x;
        if (e > 1.5 && e < 16 && Math.abs(u) < 1.5) sog = Math.min(sog, 0.55);
        if (Math.abs(e) < 1.7 && Math.abs(u) < 0.95 && Math.abs(this.y - a.y) < 1.2 && !(a.stoss > this.zeit)) {
          const s = u >= 0 ? 1 : -1;
          a.stoss = this.zeit + 0.7;
          this.x += s * 0.35;
          this.hd += s * 0.1;
          this.v *= e > 0 ? 0.9 : 0.96;
          a.vx = -s * 4.5;
          a.o.v += e > 0 ? 0.08 : 0.2;
          burst(260, 0.2, 0.7, 'lowpass');
          buzz(50);
          puff(actor.position, 0, 2, 0, 12, 2);
          say('Rempler!', 0.7);
          $('msg').style.color = '';
        }
      }
    this.sog = mix(this.sog, sog, 1 - Math.exp(-4 * dt));
    EV.alpin.step.call(this, dt);
    this.gegner(dt);
    const r = 1 + this.gg.filter((a) => a.d > this.d).length;
    if (!this.done) {
      if (r < this.rk && this.d > 60) {
        say(`Platz ${r}!`, 0.9);
        $('msg').style.color = '#8dffb8';
        tone(980, 0.1, 0.12, 'triangle');
      }
      this.rk = r;
    }
  },
  hud() {
    return [
      fmt(runT + this.pen),
      `Platz ${this.rk} von 4`,
      Math.round(this.v * 3.6) + ' km/h',
      this.sog < 0.8 ? 'Windschatten!' : this.done ? '' : `Ziel in ${Math.max(0, Math.round(this.L - this.d))} m`,
    ];
  },
  bot() {
    const v = 14,
      kr = (W.cx(this.d + 26) - 2 * W.cx(this.d + 14) + W.cx(this.d + 2)) / 144;
    let u = clamp(kr * 240, -3.5, 3.5);
    for (const a of this.gg) {
      const e = a.d - this.d;
      if (e > 0 && e < 9 && Math.abs(a.x - u) < 1.7) u = a.x + (a.x > 0 ? -2.3 : 2.3);
    }
    const w = Math.atan2(W.cx(this.d + v) + u - this.x, v),
      e = w - this.hd;
    K.l = e < -0.05 ? 1 : 0;
    K.r = e > 0.05 ? 1 : 0;
    K.u = Math.abs(e) < 0.22 ? 1 : 0;
    K.d = 0;
  },
};
