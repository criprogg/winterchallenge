/* Eisklettern: Eispickel durch Antippen setzen, gegen die Uhr und einen Gegner nebenan */
const KL = { H: 46, X: 3.1, z: 0.1 }; // Höhe, halbe Breite des Eisfalls, Ebene der Griffe
EV.klettern = {
  n: 'Eisklettern',
  lb: ['Zeit', 'Höhe'],
  par: 33,
  sp: [0.5, 0.5],
  unit: 't',
  geg: 1,
  ohneRep: 1,
  textUnten: 1,
  L: KL.H,
  desc: 'Den gefrorenen Wasserfall hinauf. Tippe auf gutes Eis, dort schlägt der Pickel ein. Weit entfernte Stellen sind klein, bringen aber mehr Höhe.',
  keys: [
    ['Blaue Stellen', 'Antippen. Je genauer die Mitte, desto besser hält der Pickel. Fünf saubere Schläge machen dich schneller'],
    ['Goldene Stellen', 'Klein und weit oben: großer Gewinn, wenn du triffst'],
    ['Rote Stellen', 'Brüchig! Dort rutschst du ab. Bei „Eisschlag!“ zur Seite ausweichen'],
  ],
  pad: ['a'],
  lab: {},
  tasten: () => 'keine',
  mk() {
    return athlete({ skis: 0, poles: false });
  },
  pickel() {
    const m = new T.Mesh(
      merge([
        [new T.CylinderGeometry(0.016, 0.018, 0.5, 8).translate(0, -0.25, 0), 0xf07a1c],
        [new T.BoxGeometry(0.035, 0.05, 0.3).translate(0, 0, -0.08), 0xdfe6ef],
        [new T.ConeGeometry(0.026, 0.14, 6).rotateX(-PI / 2 - 0.35).translate(0, -0.03, -0.27), 0xdfe6ef],
      ]),
      bakeM,
    );
    m.castShadow = true;
    return m;
  },
  build() {
    newWorld('tag');
    W.cx = () => 0;
    W.by = () => 0;
    W.h = () => 0;
    const xs = [-150, -90, -60, -42, -30, -22, -17, -13, -10, -8, -6.4, -5.2, -4.4];
    for (let x = -3.9; x < 7.6; x += 0.55) xs.push(x);
    xs.push(8.4, 9.6, 11.5, 14, 18, 23, 31, 43, 60, 90, 150);
    const eis = (x) => (x > -3.8 && x < 3.8) || (x > 4.8 && x < 7.2),
      reihen = 40;
    // Felswand mit zwei Eisfällen. Nach außen weicht sie zurück und gibt den Blick ins Tal frei
    const wand = grid(
      reihen,
      xs.length,
      (i, j) => {
        const nah = Math.abs(xs[j] - 1.6) < 8,
          x = xs[j] + (nah ? (hash(i, j + 90) - 0.5) * 0.42 : 0),
          y = -1 + (i / (reihen - 1)) * (KL.H + 1.6) + (nah && i && i < reihen - 1 ? (hash(i + 40, j) - 0.5) * 0.9 : 0),
          a = Math.max(0, Math.abs(x - 1.6) - 9),
          n = fbm(x * 0.55 + 7, y * 0.5),
          z = eis(x) ? -0.42 + n * 0.75 : -0.5 - a * 0.55 - a * a * 0.012 + (n - 0.5) * 3.2 * Math.min(1, a / 3 + 0.35);
        const c = eis(x)
          ? [
              [0.3, 0.6, 0.86],
              [0.42, 0.71, 0.92],
              [0.6, 0.83, 0.96],
            ][(hash(j * 3 + 1, (i * 0.34 + hash(j, 9) * 3) | 0) * 3) | 0]
          : hash(i, j) > 0.72
            ? [0.95, 0.98, 1]
            : hash(i, j + 50) > 0.5
              ? [0.36, 0.43, 0.56]
              : [0.27, 0.33, 0.46];
        return [V(x, y, z), null, c];
      },
      stoff({ vertexColors: true, side: T.DoubleSide, flatShading: true }),
    );
    // Jede Facette bekommt eine einzige Farbe, sonst verwischt das Eis
    const wg = wand.geometry.toNonIndexed(),
      wc = wg.attributes.color;
    for (let i = 0; i < wc.count; i += 3) for (let j = 1; j < 3; j++) wc.setXYZ(i + j, wc.getX(i), wc.getY(i), wc.getZ(i));
    wand.geometry.dispose();
    wand.geometry = wg;
    // Eiszapfen und Schneekissen
    const r = mkRng(8),
      l = [];
    for (let i = 0; i < 150; i++) {
      const x = r() < 0.72 ? -3.8 + r() * 7.6 : 4.8 + r() * 2.4,
        y = 2 + r() * (KL.H - 3),
        h = 0.25 + r() * 0.8;
      l.push([
        new T.ConeGeometry(0.05 + r() * 0.07, h, 6).rotateX(PI).translate(x, y - h / 2, 0.02),
        r() < 0.5 ? 0xc4e6f8 : 0x86c3ea,
      ]);
    }
    for (let i = 0; i < 60; i++) {
      const s = r() < 0.5 ? -1 : 1,
        x = 1.6 + s * (6.6 + r() * 12);
      l.push([
        new T.SphereGeometry(0.5 + r() * 0.8, 9, 6)
          .scale(1.6, 0.42, 0.8)
          .translate(x, r() * KL.H, -0.6 - Math.max(0, Math.abs(x - 1.6) - 9) * 0.6),
        0xf4faff,
      ]);
    }
    const zm = new T.Mesh(merge(l), bakeM);
    zm.castShadow = true;
    W.g.add(zm);
    // Ausstieg oben
    const k = new T.Mesh(
      merge([
        [new T.BoxGeometry(60, 1.2, 14).translate(1.6, KL.H + 0.25, -7.3), 0xf6fbff],
        [new T.BoxGeometry(8.4, 0.35, 0.7).translate(0, KL.H + 0.55, 0.05), 0xe0303a],
        [new T.CylinderGeometry(0.05, 0.05, 4, 8).translate(-3.6, KL.H + 2.6, -0.8), 0xe8edf5],
        [new T.BoxGeometry(1.7, 1, 0.05).translate(-2.7, KL.H + 4, -0.8), 0xe0303a],
      ]),
      bakeM,
    );
    W.g.add(k);
    // Höhenmarken
    for (let y = 10; y < KL.H; y += 10) {
      const s = new T.Mesh(
        new T.PlaneGeometry(1.5, 0.75),
        new T.MeshBasicMaterial({ map: sign(`${y} m`, '#1238b4', '#fff', 512, 256) }),
      );
      s.position.set(-4.9, y, 0.5);
      W.g.add(s);
    }
    // Vorplatz mit Zuschauern
    grid(
      12,
      13,
      (i, j) => {
        const x = (j - 6) * 26,
          z = -2 + i * 9;
        return [V(x, -Math.max(0, z - 26) * 0.32, z), null, [1, 1, 1]];
      },
      snowM(),
    );
    const f = [];
    for (let i = 0; i < 260; i++) f.push([(r() - 0.5) * 34, 0, 9 + r() * 12, 0.95 + r() * 0.2, 0]);
    crowd(f);
    const t = [];
    for (let i = 0; i < 260; i++) {
      const s = r() < 0.5 ? -1 : 1,
        x = s * (20 + r() * 90),
        z = 2 + r() * 40;
      t.push([x, -Math.max(0, z - 26) * 0.32 - 0.3, z, 0.9 + r(), 0, 1]);
    }
    inst(0, t);
    // Markierungen: Scheibe und Ring je Stelle
    this.mk2 = [0, 1, 2, 3, 4].map(() => {
      const g = new T.Group(),
        a = new T.Mesh(
          new T.CircleGeometry(1, 34),
          new T.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthTest: false }),
        ),
        b = new T.Mesh(
          new T.RingGeometry(0.84, 1, 40),
          new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false }),
        ),
        c = new T.Mesh(
          new T.CircleGeometry(0.2, 18),
          new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false }),
        );
      g.add(a, b, c);
      g.children.forEach((m, i) => (m.renderOrder = 6 + i));
      W.g.add(g);
      return g;
    });
    this.block = new T.Mesh(new T.IcosahedronGeometry(0.62, 0), stoff({ color: 0xd8effb, flatShading: true }));
    this.block.castShadow = true;
    this.warn = new T.Mesh(
      new T.PlaneGeometry(1.15, 9),
      new T.MeshBasicMaterial({ color: 0xff3b46, transparent: true, opacity: 0.25, depthTest: false }),
    );
    this.warn.renderOrder = 5;
    W.g.add(this.block, this.warn);
  },
  reset() {
    frei(actor);
    actor = this.mk();
    S.add(actor);
    for (const o of [this.gg, ...(this.pk || [])]) frei(o);
    this.geg2 = duell(1) || { n: 'Gegner', na: 'SUI', v: 45 };
    this.gg = athlete({ skis: 0, poles: false, nat: this.geg2.na });
    this.pk = [0, 1, 2, 3].map(() => this.pickel());
    W.g.add(this.gg, ...this.pk);
    Object.assign(this, {
      ha: [
        { x: -0.3, y: 1.75 },
        { x: 0.3, y: 1.95 },
      ],
      ob: 1,
      bx: 0,
      by: 0.62,
      st: null,
      starr: 0,
      serie: 0,
      done: 0,
      zeit: 0,
      eis: 5,
      ew: 0,
      ey: 0,
      fehl: 0,
      merk: null,
      wn: zug.n,
      v: 0,
      sch: 0,
      best: 0,
    });
    this.neu();
    this.stelle(0);
  },
  go() {
    this.wn = zug.n;
    $('msg').style.color = '';
  },
  // Neue Stellen über der oberen Hand: nah und groß, weiter und kleiner, manchmal golden, manchmal brüchig
  neu() {
    const o = this.ha[this.ob],
      sg = stufeJetzt(),
      z = (a, b) => a + Math.random() * (b - a),
      s = Math.random() < 0.5 ? -1 : 1,
      l = [
        { x: o.x - s * z(0.15, 0.5), y: o.y + z(0.5, 0.68), r: 0.33, art: 'nah' },
        { x: o.x + s * z(0.65, 0.95), y: o.y + z(0.78, 1.0), r: 0.255, art: 'weit' },
      ];
    if (Math.random() < 0.4) l.push({ x: o.x - s * z(0.3, 0.8), y: o.y + z(1.4, 1.62), r: 0.18, art: 'gold' });
    if (o.y > 6 && Math.random() < [0.22, 0.4, 0.55][sg])
      l.push({ x: o.x + s * z(-0.1, 0.4), y: o.y + z(1.25, 1.55), r: 0.27, art: 'rot' });
    for (const p of l) if (Math.abs(p.x) > KL.X) p.x = clamp(2 * o.x - p.x, -KL.X, KL.X);
    // Keine Überschneidungen
    this.sp = l.filter((p, i) => !l.slice(0, i).some((q) => Math.hypot(p.x - q.x, p.y - q.y) < p.r + q.r + 0.06));
  },
  // Tipp auf Punkt (x, y) der Wand
  schlag(x, y) {
    let b = null,
      d = 9;
    for (const p of this.sp) {
      const e = Math.hypot(p.x - x, p.y - y);
      if (e < p.r * 1.12 + 0.06 && e < d) {
        b = p;
        d = e;
      }
    }
    if (!b) {
      this.starr = 0.5;
      this.serie = 0;
      this.fehl++;
      say('Kein Halt', 0.6);
      $('msg').style.color = '#ffd0d0';
      burst(700, 0.12, 0.3);
      buzz(25, 0.4);
      return;
    }
    const gut = d < b.r * 0.5;
    this.st = { p: b, h: 1 - this.ob, t: 0, T: this.serie > 4 ? 0.17 : 0.24, gut };
    this.sp = [];
  },
  rutsch(m) {
    for (const h of this.ha) h.y = Math.max(1.6, h.y - m);
    this.st = null;
    this.starr = 0.9;
    this.serie = 0;
    this.fehl++;
    this.sch = 0.6;
    groan();
    buzz([50, 40, 90], 1);
    burst(300, 0.4, 0.7, 'lowpass');
    puff(actor.position, 0, 1, 2, 30, 3);
    this.neu();
  },
  step(dt) {
    P.a = P.l = P.r = 0;
    this.zeit += dt;
    this.sch = Math.max(0, this.sch - dt);
    this.starr = Math.max(0, this.starr - dt);
    if (!this.done) {
      // Jede Berührung zählt einmal, auch während der Pickel noch schwingt
      if (zug.n !== this.wn) {
        this.wn = zug.n;
        const v = V((zug.x0 / innerWidth) * 2 - 1, 1 - (zug.y0 / innerHeight) * 2, 0.5)
            .unproject(C)
            .sub(C.position),
          k = (KL.z - C.position.z) / v.z;
        this.merk = [C.position.x + v.x * k, C.position.y + v.y * k];
      }
      if (this.st) {
        const s = this.st;
        if ((s.t += dt) >= s.T) {
          this.st = null;
          if (s.p.art === 'rot') {
            say('Bricht aus!', 0.9);
            $('msg').style.color = '#ffd0d0';
            this.rutsch(1.7);
          } else {
            this.ha[s.h] = { x: s.p.x, y: s.p.y };
            this.ob = s.h;
            this.serie = s.gut ? this.serie + 1 : Math.max(0, this.serie - 1);
            burst(s.gut ? 2600 : 1500, 0.07, 0.5);
            burst(420, 0.09, 0.4, 'lowpass');
            buzz(s.p.art === 'gold' ? 45 : 16, s.gut ? 0.8 : 0.5);
            puff(V(s.p.x, s.p.y, 0.3), 0, 0.5, 2.4, s.gut ? 5 : 9, 1.4);
            if (s.p.art === 'gold') {
              merke('kl_gold');
              if (!this.ew) {
                say('Weiter Griff!', 0.6);
                $('msg').style.color = '#ffe14a';
              }
              tone(980, 0.1, 0.12, 'triangle');
            } else if (this.serie === 5 && !this.ew) {
              say('Im Rhythmus!', 0.8);
              $('msg').style.color = '#8dffb8';
              tone(760, 0.12, 0.12, 'triangle');
            }
            this.neu();
            if (s.p.y >= KL.H) {
              this.done = 1;
              this.sp = [];
              if (!this.fehl) merke('kl_sauber');
              finish(runT);
            }
          }
        }
      } else if (this.merk && !this.starr) {
        this.schlag(...this.merk);
        this.merk = null;
      } else if (this.merk && this.starr) this.merk = null;
      this.eisschlag(dt);
    }
    const zx = (this.ha[0].x + this.ha[1].x) / 2,
      zy = (this.ha[0].y + this.ha[1].y) / 2 - 1.72,
      y0 = this.by;
    this.bx = mix(this.bx, zx, 1 - Math.exp(-9 * dt));
    this.by = mix(this.by, this.done ? KL.H + 0.9 : zy, 1 - Math.exp(-(this.done ? 3 : 9) * dt));
    this.v = Math.abs(this.by - y0) / dt;
    this.stelle(dt);
  },
  // Brocken aus der Wand: Warnstreifen, dann Sturz. Wer weit genug zur Seite greift, bleibt verschont
  eisschlag(dt) {
    if (this.ew > 0) {
      if ((this.ew -= dt) <= 0) {
        this.ey = this.by + 10;
        this.ew = -1;
      }
    } else if (this.ew < 0) {
      this.ey -= 15 * dt;
      if (Math.abs(this.ey - this.by - 1) < 0.5 && Math.abs(this.ex - this.bx) < 0.62) {
        this.ew = 0;
        this.eis = 7;
        say('Getroffen!', 0.9);
        $('msg').style.color = '#ffd0d0';
        this.rutsch(1.5);
      } else if (this.ey < this.by - 6) {
        this.ew = 0;
        this.eis = [9, 6.5, 5][stufeJetzt()] + Math.random() * 3;
        merke('kl_aus');
      }
    } else if ((this.eis -= dt) <= 0 && this.by > 5 && this.by < KL.H - 6) {
      this.ew = [2.1, 1.75, 1.45][stufeJetzt()];
      this.ex = this.bx;
      say('Eisschlag!', 1);
      $('msg').style.color = '#ffd0d0';
      tone(300, 0.3, 0.2, 'sawtooth');
      buzz([30, 50, 30], 0.7);
    }
  },
  stelle(dt) {
    const e = dt ? 1 - Math.exp(-13 * dt) : 1,
      s = this.st,
      k = s ? s.t / s.T : 0,
      h = this.ha.map((q, i) => {
        if (!s || s.h !== i) return V(q.x, q.y, KL.z);
        // Ausholen und zuschlagen
        const b = ss(0.35, 1, k);
        return V(mix(q.x, s.p.x, b), mix(q.y, s.p.y, b) + Math.sin(k * PI) * 0.12, KL.z + Math.sin(k * PI) * 0.55);
      }),
      wa = this.starr > 0 ? Math.sin(this.zeit * 40) * 0.05 : 0;
    const figur = (a, x, y, hh, p, ph, da) => {
      a.position.set(x + wa * (a === actor ? 1 : 0), y, da ? -1.3 : 0.62);
      a.rotation.order = 'YXZ';
      a.rotation.set(0, da ? PI : 0, 0);
      if (da) {
        a.to(PO.cheer, e);
        p.forEach((m) => (m.visible = false));
        return;
      }
      const arm = (q, o) => clamp(((q.x - x) * o - 0.2) / 0.75, -0.5, 1.1);
      a.to(
        pose({
          torso: -0.12,
          head: -0.35,
          arL: 2.75,
          arR: 2.75,
          arZ: 0.1 + (arm(hh[0], -1) + arm(hh[1], 1)) * 0.35,
          el: 0.25,
          thL: 0.85 + 0.45 * Math.sin(ph),
          thR: 0.85 - 0.45 * Math.sin(ph),
          shL: -1.25 - 0.4 * Math.sin(ph),
          shR: -1.25 + 0.4 * Math.sin(ph),
          outL: 0.4,
          outR: 0.4,
          tw: clamp((hh[1].y - hh[0].y) * 0.35, -0.4, 0.4),
        }),
        e,
      );
      // Pickel: Kopf am Griff, Schaft bis in die Hand
      a.updateMatrixWorld(true);
      p.forEach((m, i) => {
        const hand = (i ? a.gl.aR : a.gl.aL).f.localToWorld(V(0, -0.33, 0)),
          r = hh[i].clone().sub(hand),
          n = r.length() || 1;
        m.visible = !stg;
        m.position.copy(hh[i]);
        m.quaternion.setFromUnitVectors(V(0, 1, 0), r.divideScalar(n));
        m.scale.y = clamp(n / 0.46, 0.7, 1.5);
      });
    };
    figur(actor, this.bx, this.by, h, [this.pk[0], this.pk[1]], this.by * 3.2, this.done && this.by > KL.H + 0.4);
    // Gegner nebenan klettert nach seiner Zielzeit
    const g = Math.min(1, this.zeit / (this.geg2.v || 45)),
      gy = 0.6 + g * (KL.H - 0.4),
      ph = gy * 2.6,
      i = Math.floor(gy / 0.7);
    this.gy = gy;
    figur(
      this.gg,
      6,
      g >= 1 ? KL.H + 0.9 : gy,
      [V(5.75, i * 0.7 + 1.9 + (i % 2 ? 0.35 : 0), KL.z), V(6.25, i * 0.7 + 1.9 + (i % 2 ? 0 : 0.35), KL.z)],
      [this.pk[2], this.pk[3]],
      ph,
      g >= 1,
    );
    // Markierungen
    this.mk2.forEach((m, j) => {
      const p = this.sp[j];
      m.visible = !!p && !this.done && !stg;
      if (!p) return;
      m.position.set(p.x, p.y, KL.z + 0.12);
      m.scale.setScalar(p.r * (1 + 0.05 * Math.sin(this.zeit * 7 + j)));
      m.children[0].material.color.set({ nah: 0x1c7be8, weit: 0x1c7be8, gold: 0xffb800, rot: 0xe02a3a }[p.art]);
      m.children[0].material.opacity = p.art === 'rot' ? 0.72 : 0.62;
      m.children[2].visible = p.art !== 'rot';
    });
    this.block.visible = this.ew < 0 && !stg;
    this.warn.visible = this.ew > 0 && !stg;
    if (this.ew < 0) {
      this.block.position.set(this.ex, this.ey, 0.55);
      this.block.rotation.set(this.zeit * 5, this.zeit * 3, 0);
    }
    if (this.ew > 0) {
      this.warn.position.set(this.ex, this.by + 4, 0.7);
      this.warn.material.opacity = 0.16 + 0.16 * Math.abs(Math.sin(this.zeit * 9));
    }
  },
  fokus() {
    return V(this.bx, this.by + 1, 0);
  },
  cam(dt) {
    const hoch = C.aspect < 1,
      o = this.ha[this.ob],
      fe = this.done ? ss(0, 1.5, this.zeit - (this.fz ??= this.zeit)) : ((this.fz = undefined), 0),
      p = V(o.x * (hoch ? 1 : 0.8), o.y + mix(-0.5, 0.4, fe), mix(hoch ? 7.6 : 6.6, 8, fe)),
      l = V(o.x * (hoch ? 1 : 0.9), o.y + mix(hoch ? 0.35 : 0.45, 0, fe), 0),
      e = camSnap ? 1 : 1 - Math.exp(-6 * dt);
    this.cl ??= V();
    C.position.lerp(p, e);
    this.cl.lerp(l, e);
    C.up.set(0, 1, 0);
    C.lookAt(this.cl);
    if (this.sch) C.position.x += Math.sin(clock * 60) * this.sch * 0.08;
    C.fov = hoch ? 56 : 50;
    C.updateProjectionMatrix();
    camSnap = false;
  },
  karte() {
    const g = $('mapC').getContext('2d'),
      Y = (h) => 640 - (clamp(h, 0, KL.H) / KL.H) * 590;
    if ($('mapC').width !== 450) {
      $('mapC').width = 450;
      $('mapC').height = 690;
    }
    $('mk').style.display = 'none';
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, 450, 690);
    g.fillStyle = 'rgba(255,255,255,.28)';
    g.fillRect(130, 50, 60, 590);
    g.fillRect(270, 50, 60, 590);
    for (const [x, h, c] of [
      [160, this.by, '#ff3b46'],
      [300, this.gy, '#ffc81e'],
    ]) {
      g.fillStyle = c;
      g.fillRect(x - 30, Y(h), 60, 640 - Y(h));
      g.beginPath();
      g.arc(x, Y(h), 40, 0, 7);
      g.fill();
      g.lineWidth = 10;
      g.strokeStyle = '#fff';
      g.stroke();
    }
  },
  mapPts: () => [
    [0, 0],
    [1, 1],
  ],
  spd: () => 3,
  hud() {
    if (this.done) meter();
    else meter(this.serie > 4 ? 'Im Rhythmus: schneller!' : 'Saubere Schläge', Math.min(1, this.serie / 5), 0.8, 1);
    const v = this.by - this.gy;
    return [
      fmt(runT),
      `${this.geg2.n} ${Math.abs(v).toFixed(0)} m ${v >= 0 ? 'zurück' : 'voraus'}`,
      Math.max(0, Math.min(KL.H, this.by - 0.6)).toFixed(0) + ' m',
      `Zu schlagen ${fmt(rivals[0].v)}`,
    ];
  },
  bot() {
    // Reaktionszeit und Streuung wie bei einem geübten Menschen
    if (this.done || this.st || this.starr) {
      this.bz = this.zeit + 0.34 + Math.random() * 0.24;
      return;
    }
    if (this.zeit < (this.bz ?? 0) && this.zeit > (this.bz ?? 0) - 1) return;
    const l = this.sp.filter((p) => p.art !== 'rot'),
      w = (p) => p.y + (p.art === 'gold' ? -0.2 : 0);
    let p = l.reduce((a, b) => (w(b) > w(a) ? b : a), l[0]);
    // Bei Eisschlag zur Seite
    if (this.ew) p = l.reduce((a, b) => (Math.abs(b.x - this.ex) > Math.abs(a.x - this.ex) ? b : a), l[0]);
    const z = () => (Math.random() + Math.random() + Math.random() - 1.5) * 0.24;
    if (p) this.schlag(p.x + z(), p.y + z());
  },
};
