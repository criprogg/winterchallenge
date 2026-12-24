/* Skicross: vier Fahrer gleichzeitig auf einer schmalen Piste mit Wellen, Sprüngen und Steilkurven */
EV.skicross = {
  ...PISTE,
  n: 'Skicross',
  // Der Autopilot trickst perfekt und fährt über alle Pfeile, ein normaler Spieler braucht 50 bis 60 s
  par: 51.5,
  sp: [0.396, 0.706],
  // Fremde Fahrer sind im Weg, ein Geist würde nur verwirren
  geg: 1,
  textUnten: 1,
  desc: 'Vier Fahrer, Feuerschanzen und Steilkurven. Lenk über die gelben Pfeile, sie geben Schub. Zeig in der Luft einen Trick: Wer ihn sauber landet, bekommt Turbo. Dicht hinter einem Gegner zieht dich der Windschatten.',
  keys: [
    ['Links / Rechts', 'Lenken. Gelbe Pfeile geben Turbo, sie liegen mal links, mal rechts'],
    ['Trick', 'In der Luft übers Bild wischen: seitlich Spin, hoch oder runter Salto. Muss vor der Landung fertig sein'],
    ['Hocke', 'Schneller, aber träger. Bremse vor engen Kurven'],
  ],
  L: 1180,
  // Schanzen: Lage der Kante. Die Form steht in well
  ju: [],
  sch: [175, 420, 640, 880, 1075],
  // Turbopfeile auf der Piste: [Strecke, seitlicher Versatz]. Nicht im Flug über den Schanzen
  pfeile: [
    [72, 4.2],
    [122, -4.4],
    [246, 4.6],
    [300, -3.8],
    [356, 4.4],
    [484, -4.6],
    [538, 3.6],
    [590, -4.4],
    [706, 4.5],
    [762, -4.2],
    [820, 4.4],
    [944, -4.5],
    [996, 4.2],
    [1036, -3.6],
  ],
  wende: 0.75,
  himmel: 'abend',
  seite: 0.3,
  sg: 0.235,
  gs: 0,
  hb: 9,
  nz: 10.6,
  dk: [0.0044, 0.0029],
  kv: (d) => 27 * Math.sin(d / 68 + vp()) + 8 * Math.sin(d / 35 + 1 + vp() * 2),
  // Steile Startrampe, zwei Wellenbahnen, fünf Schanzen mit steiler Landung
  well(d) {
    const we = (a, b) => ss(a, a + 15, d) * (1 - ss(b - 15, b, d));
    let s = 0.26 * ss(2, 10, d) * (1 - ss(26, 44, d)) + 0.24 * Math.sin((d / 17) * 2 * PI) * (we(255, 340) + we(720, 805));
    for (const k of this.sch) {
      if (d > k - 20 && d < k) s -= 0.37 * ss(k - 20, k - 9, d);
      else if (d >= k && d < k + 38) s += 0.24 * Math.sin(((d - k) / 38) * PI);
    }
    return s;
  },
  bank: (d) => clamp(((W.cx(d + 6) - 2 * W.cx(d) + W.cx(d - 6)) / 36) * -22, -0.3, 0.3),
  build() {
    PISTE.build.call(this);
    // Schanzen: Absprungkante, Bögen, Feuer und dichte Zuschauerreihen
    const rn = mkRng(31),
      l = [],
      cr2 = [],
      C6 = [
        [0.95, 0.12, 0.15],
        [0.15, 0.4, 1],
        [1, 0.85, 0.1],
        [0.15, 0.75, 0.35],
      ];
    this.sch.forEach((k, i) => {
      ribbon(k - 1.4, k, (d, j) => [W.cx(d) + (j - 0.5) * 2 * (this.hb - 1.2)], 0xe4222d, 0.7);
      for (let q = 5; q < 20; q += 5)
        ribbon(k - q - 0.25, k - q, (d, j) => [W.cx(d) + (j - 0.5) * 2 * (this.hb - 1.2)], 0x1c52e8, 0.25);
      arch(
        W.cx(k - 24),
        W.h(W.cx(k - 24), -k + 24),
        -k + 24,
        23,
        ['AIR 1', 'AIR 2', 'MEGA AIR', 'AIR 4', 'FINALE'][i],
        [0x1238b4, 0xe4222d, 0x7a1fd0, 0x1238b4, 0xe4222d][i],
      );
      for (const s of [-1, 1]) {
        const x = W.cx(k) + s * (this.nz + 1.6);
        l.push([x, W.h(x, -k) - 0.2, -k, 3.4, 6.8, 7, 5, i * 0.2 + s]);
        l.push([x + s * 2.6, W.h(x + s * 2.6, -k - 5) - 0.2, -k - 5, 2.4, 4.8, 7, 5, i * 0.3 + s]);
        for (let q = 0; q < 60; q++) {
          const d = k - 30 + rn() * 75,
            o = this.nz + 2.4 + rn() * 7,
            xx = W.cx(d) + s * o;
          cr2.push([xx, W.h(xx, -d), -d, 0.95 + rn() * 0.2, 0]);
        }
        for (let q = 0; q < 7; q++) {
          const d = k + rn() * 50,
            xx = W.cx(d) + s * (this.nz + 4 + rn() * 9);
          l.push([xx, W.h(xx, -d) + 1.6, -d, 2.6, 5.2, 6, 4, rn()]);
          l.push([xx, W.h(xx, -d), -d, 1.3, 2.6, 3, 2, rn(), C6[q % 4]]);
        }
      }
    });
    for (const s of [-1, 1])
      for (let q = 0; q < 4; q++) {
        const x = W.cx(this.L) + s * (this.nz + 2 + q * 2.4);
        l.push([x, W.h(x, -this.L - q * 4), -this.L - q * 4, 3.2, 6.4, 7, 5, q * 0.27]);
      }
    crowd(cr2);
    sprites(l);
    // Pfeile: je drei Winkel, alle in einem Netz
    const pp = [],
      ix = [];
    for (const [d0, u] of this.pfeile)
      for (let k = 0; k < 3; k++) {
        const n = pp.length / 3;
        // Außen hinten, Mitte vorn, jeweils hintere und vordere Kante
        for (const [x, z] of [
          [-1.9, 0],
          [0, 1.9],
          [1.9, 0],
          [-1.9, 1.3],
          [0, 3.2],
          [1.9, 1.3],
        ]) {
          const d = d0 + k * 2.5 + z - 4,
            X = W.cx(d) + u + x;
          pp.push(X, W.h(X, -d) + 0.05, -d);
        }
        ix.push(n, n + 1, n + 3, n + 1, n + 4, n + 3, n + 1, n + 2, n + 4, n + 2, n + 5, n + 4);
      }
    const pg = new T.BufferGeometry();
    pg.setAttribute('position', new T.Float32BufferAttribute(pp, 3));
    pg.setIndex(ix);
    this.pm = new T.MeshBasicMaterial({
      color: 0xffb400,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      fog: false,
    });
    const pn = new T.Mesh(pg, this.pm);
    pn.frustumCulled = false;
    W.g.add(pn);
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
    PISTE.reset.call(this);
    this.x += 1.5;
    for (const a of this.gg || []) {
      frei(a.f);
      frei(a.s);
    }
    this.rk = 4;
    this.zeit = 0;
    this.sog = 1;
    Object.assign(this, { turbo: 0, schub: 0, wack: 0, tr: null, trd: 0, trn: 0, wz: zug.n, lu: 0, ns: 0, pn: 0 });
    // In der Karriere ist der Rivale immer dabei
    const feld = [...new Set([duell(0), rivals[0], rivals[1], rivals[3]])].filter(Boolean);
    this.gg = [0, 1, 2].map((j, i) => {
      const o = feld[j] || { v: 60, na: 'NOR', n: '' },
        f = athlete({ skis: 1.85, nat: o.n || o.na, skiCol: 0x2f6be0 }),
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
      // Weit enteilte Gegner nehmen etwas Tempo heraus, damit das Feld beisammen bleibt
      const vor = a.d - this.d - 30;
      if (dt && vor > 0 && !this.done) a.o.v += dt * [0.2, 0.13, 0.05][stufeJetzt()] * Math.min(1, vor / 30);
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
      // Ab und zu verpatzt ein Gegner die Landung
      const k = this.sch[a.ns || 0];
      if (dt && k && a.d > k + 16) {
        a.ns = (a.ns || 0) + 1;
        if (Math.random() < 0.09) {
          a.sturz = 1.5;
          a.o.v += 1.3;
        }
      }
      if (a.sturz > 0) {
        a.sturz -= dt;
        if (Math.random() < 0.3 && Math.abs(a.d - this.d) < 60) puff(a.f.position, 0, 2, 0, 3, 3);
      } else if (dt && Math.abs(a.w) > 0.3 && !a.luft && Math.abs(a.d - this.d) < 45 && Math.random() < 0.35)
        puff(a.f.position, -a.w * 4, 1.2, 0, 2, 1.4);
      a.w = mix(a.w, dt ? (hd - a.hd) / dt : 0, 0.08);
      a.hd = hd;
      const f = a.f;
      f.position.set(x, a.y + 0.02, -a.d);
      f.rotation.order = 'YXZ';
      f.rotation.set(
        Math.atan(W.h(x + Math.sin(hd) * 0.5, -a.d - 0.5) - W.h(x - Math.sin(hd) * 0.5, -a.d + 0.5)) * (a.luft ? 0.5 : 1),
        -hd,
        clamp(-a.w * sp * 0.03, -0.55, 0.55) + (a.sturz > 0 ? 1.3 * Math.min(1, a.sturz * 2) : 0),
      );
      if (dt)
        f.to(
          a.sturz > 0 ? PO.fall : a.d > L + 25 ? PO.stand : a.luft > 0.1 ? PO.air : Math.abs(a.w) > 0.2 ? carve(a.w) : PO.tuck,
          1 - Math.exp(-7 * dt),
        );
      // Weit weg oder hinter der Kamera nicht zeichnen
      const e = a.d - this.d;
      f.visible = a.s.visible = e > -7 && e < 150 && !stg && mode !== 'replay';
      a.s.position.set(x, g + 0.05, -a.d);
      a.s.rotation.set(Math.atan(W.h(x, -a.d - 0.7) - W.h(x, -a.d + 0.7)) / 1.4, -hd, 0);
    }
  },
  // Geschätzte Zeit bis zur Landung, das Gefälle der Piste eingerechnet
  boden() {
    const h = Math.max(0, this.y - W.h(this.x, -this.d)),
      g = (W.by(this.d) - W.by(this.d + 24)) / 24,
      v = this.vy + g * this.v;
    return (v + Math.sqrt(Math.max(0, v * v + 2 * G * h))) / G;
  },
  // Tricks in der Luft: ein Wisch je Drehung, saubere Landung gibt Turbo
  trick(dt, vorher) {
    const x = zug.x - zug.x0,
      y = zug.y - zug.y0,
      frei2 = this.air > 0.08 && !this.fall && !this.done;
    let r = P.a ? 'r' : '';
    P.a = 0;
    if (this.wz !== zug.n && (zug.an || zug.los) && Math.hypot(x, y) > 32 / save.reg.wisch) {
      this.wz = zug.n;
      r = Math.abs(x) > Math.abs(y) ? (x < 0 ? 'l' : 'r') : y < 0 ? 'u' : 'd';
    }
    if (!zug.an) zug.los = 0;
    if (r && frei2 && !this.tr) {
      this.tr = r;
      this.trd = 0;
      tone(620, 0.08, 0.12, 'triangle');
    }
    if (this.tr && this.air) {
      const D = /[lr]/.test(this.tr) ? 0.6 : 0.74;
      this.trd += dt / D;
      if (this.trd >= 1) {
        this.trn++;
        this.tr = null;
        this.trd = 0;
        tone(980, 0.1, 0.14, 'triangle');
      } else {
        const w = this.trd * 2 * PI,
          s = /[lr]/.test(this.tr);
        actor.quaternion.multiply(Q.setFromAxisAngle(s ? hpY : hpX, this.tr === 'l' || this.tr === 'u' ? w : -w));
        if (!s) actor.position.y += 0.85 - 0.85 * Math.cos(w);
        actor.to(PO.air, 0.2);
      }
    }
    // Landung
    if (vorher > 0.25 && !this.air && !this.fall) {
      this.wack = Math.min(1, vorher * 0.8);
      buzz(35);
      if (this.tr && this.trd > 0.12 && this.trd < 0.86) {
        this.v *= 0.72;
        say('Verdreht gelandet!', 0.9);
        $('msg').style.color = '#ffd0d0';
        groan();
        puff(actor.position, 0, 3, 0, 40, 4);
      } else {
        const n = this.trn + (this.tr && this.trd >= 0.86 ? 1 : 0);
        if (n) {
          this.turbo = Math.min(2.7, 0.9 + n * 0.6);
          say(n > 1 ? 'Doppeltrick! Turbo!' : 'Turbo!', 0.9);
          $('msg').style.color = '#ffe14a';
          tone(740, 0.15, 0.2, 'sawtooth');
          tone(1110, 0.3, 0.15, 'sawtooth');
          W.excite = 1;
          burst(1100, 1.4, 0.35, 'bandpass', 0.2);
        }
      }
      this.tr = null;
      this.trn = 0;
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
    // Turbopfeil überfahren
    const pf = this.pfeile[this.pn];
    if (pf && this.d > pf[0] - 4 && !this.done) {
      if (Math.abs(this.x - W.cx(this.d) - pf[1]) < 2.2 && !this.fall) {
        this.turbo = Math.min(2.7, this.turbo + 1);
        this.pn++;
        say('Turbo!', 0.5);
        $('msg').style.color = '#ffe14a';
        tone(740, 0.12, 0.14, 'sawtooth');
        tone(990, 0.2, 0.1, 'sawtooth');
        buzz(25, 0.8);
      } else if (this.d > pf[0] + 4) this.pn++;
    }
    this.pm.color.setHSL(0.085, 1, 0.47 + 0.06 * Math.sin(this.zeit * 9));
    this.sog = mix(this.sog, sog, 1 - Math.exp(-4 * dt));
    this.turbo = Math.max(0, this.turbo - dt);
    this.wack = Math.max(0, this.wack - dt * 2.2);
    this.schub = this.turbo > 0 && !this.done ? 4 : 0;
    // Die Schneewand wirft zurück, statt das Rennen mit einem Sturz zu beenden
    const rand = this.x - W.cx(this.d);
    if (Math.abs(rand) > this.nz - 0.8 && !this.done) {
      const s = Math.sign(rand);
      this.x = W.cx(this.d) + s * (this.nz - 1);
      this.hd = Math.atan2(W.cx(this.d + 4) - W.cx(this.d), 4) - s * 0.16;
      this.w = 0;
      if (this.v > 8) {
        this.v *= 0.84;
        this.wack = 0.8;
        this.turbo = 0;
        say('Bande!', 0.7);
        $('msg').style.color = '#ffd0d0';
        burst(240, 0.25, 0.7, 'lowpass');
        buzz(40);
        puff(actor.position, -s * 3, 2.5, 0, 26, 3);
      }
    }
    const luft = this.air;
    if (luft > 0.4 && !this.zla && this.boden() > 0.8) {
      this.zla = 1;
      lupe(0.6, 0.45);
    } else if (!luft) this.zla = 0;
    // Kopf an Kopf ins Ziel
    if (!this.zlu && !this.done && this.L - this.d < 11 && this.d < this.L) {
      this.zlu = 1;
      if (this.gg.some((a) => Math.abs(a.d - this.d) < 6)) lupe(1, 0.35);
    }
    PISTE.step.call(this, dt);
    this.trick(dt, luft);
    if (this.turbo > 0) {
      puff(actor.position, 0, 0.8, this.v * -0.6, 2, 0.8);
      if (Math.random() < 0.1) burst(1800, 0.12, 0.12);
    }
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
  cam(dt) {
    const l = this.air > 0.15 ? 1 : 0;
    this.lu = mix(this.lu, l, 1 - Math.exp(-3 * dt));
    // Im Flug weiter weg und tiefer, damit man die Höhe sieht
    chase(actor.position, this.hd * 0.6, 4.1 + this.lu * 1.9, 1.55 - this.lu * 0.75, 9, dt, 7);
    // Hinter den Kanten ist die Piste krumm: nie unter den Schnee geraten
    const p = C.position,
      g = Math.max(W.h(p.x, p.z), W.h(p.x, p.z - 3), W.h(p.x, p.z + 3)) + 1;
    if (p.y < g) {
      p.y = g;
      C.lookAt(actor.position.x + chase.l.x, actor.position.y + chase.l.y, actor.position.z + chase.l.z);
    }
    if (this.wack > 0) {
      const w = this.wack * this.wack * 0.16;
      C.position.y += Math.sin(clock * 71) * w;
      C.position.x += Math.sin(clock * 53) * w * 0.6;
    }
    fov(57 + this.v * 0.62 + (this.turbo > 0 ? 13 : 0), dt);
  },
  spd() {
    return this.v * 1.15 + (this.turbo > 0 ? 14 : 0);
  },
  hud() {
    if (this.done) meter();
    else if (this.turbo > 0) meter('Turbo', this.turbo / 2.7, 0, this.turbo / 2.7);
    else if (this.air > 0.12) {
      const b = this.boden();
      if (this.tr) meter('Drehung …', this.trd, 0.86, 1);
      else if (b > 0.75) meter(this.trn ? 'Noch einer geht!' : 'Wischen = Trick', clamp(b / 2, 0, 1), 0.38, 1);
      else meter(this.trn ? 'Sauber landen!' : 'Landen', clamp(b / 2, 0, 1), 0.38, 1);
    } else meter();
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
    const pf = this.pfeile[this.pn];
    if (pf && pf[0] - this.d < 42) u = pf[1];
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
    if (this.air > 0.1 && !this.tr && this.boden() > 0.72) P.a = 1;
  },
};
