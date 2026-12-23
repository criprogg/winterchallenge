/* Big Air: ein riesiger Sprung mitten in der Stadt bei Nacht. Drei Versuche, die besten zwei zählen */
const BA = { an: 40, vd: 15.5, g: -29, b: 5.4 }; // Anlauflänge, Flugtempo in d, Höhe des Platzes, halbe Breite
const baY = (() => {
  // Höhenprofil: Anlauf, Schanzentisch, Lücke, Landehang, Auslauf
  const y = {},
    st = 0.5,
    ne = (d) =>
      d < 0 ? mix(0.64, -0.68, ss(-14, -2, d)) : d < 17 ? 0.03 : mix(mix(0.03, 0.66, ss(17, 24, d)), 0, ss(68, 92, d));
  y[0] = 0;
  for (let d = -st; d >= -60; d -= st) y[d] = y[d + st] + ne(d + st / 2) * st;
  let h = -2.4;
  y[st] = h;
  for (let d = 2 * st; d <= 160; d += st) y[d] = h -= ne(d - st / 2) * st;
  const t = y[160];
  return (d) => {
    d = clamp(d, -59, 159);
    if (d > 0 && d < st) return y[st];
    const a = Math.floor(d / st) * st;
    return mix(y[a], y[a + st] ?? t, (d - a) / st);
  };
})();
EV.bigair = {
  ...EV.pipe,
  n: 'Big Air',
  lb: ['Punkte', 'Höhe'],
  // Ungenaue Testspieler erreichen 66 bis 89, der Autopilot 89
  par: 84,
  mx: 6,
  desc: 'Eine Riesenschanze mitten in der Stadt. Du hast drei Sprünge, die besten zwei zählen zusammen. Wiederholte Tricks bringen nur die Hälfte.',
  keys: [
    ['Absprung', 'An der Kante wischen, sobald die Nadel grün ist. Seitlich gibt einen Spin, hoch oder runter einen Salto'],
    ['In der Luft', 'Weiterwischen, solange noch Zeit ist. Finger liegen lassen gibt einen Grab'],
    ['Landung', 'Drehung fertig und Finger weg. Lieber einen sauberen Trick als einen Sturz'],
  ],
  mapPts() {
    const o = [];
    for (let d = -50; d <= 100; d += 3) o.push([d, -baY(d)]);
    return o;
  },
  side: 1,
  laut() {
    return {
      kante: this.ph === 'wand' ? 0.12 + 0.3 * (this.t / this.D) : this.ph === 'aus' ? 0.25 * Math.min(1, this.v / 14) : 0,
    };
  },
  build() {
    newWorld('nacht');
    W.cx = () => 0;
    W.by = baY;
    const B = BA.b,
      G0 = baY(120);
    this.G0 = G0;
    W.h = (x, z) => (Math.abs(x) < B + 0.1 && z < 58 && z > -150 ? baY(-z) : G0);
    // Schanze und Landehang
    grid(
      96,
      7,
      (i, j) => {
        const d = -54 + i * 2,
          x = ((j - 3) / 3) * B;
        return [V(x, baY(d), -d), [x / 20, d / 20], [0.96, 0.98, 1]];
      },
      snowM(B),
    );
    // Platz
    grid(
      15,
      15,
      (i, j) => {
        const x = (j - 7) * 30,
          d = (i - 7) * 30 + 40;
        return [V(x, G0 - 0.12, -d), null, [0.72, 0.78, 0.95]];
      },
      snowM(),
    );
    // Seitenwände mit Banden und Leuchtkanten
    const wand = cv(256, 256, (g) => {
      g.fillStyle = '#10183a';
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = '#2c3f86';
      g.lineWidth = 5;
      for (let i = 0; i <= 256; i += 64) {
        g.strokeRect(i, -3, 64, 262);
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i + 64, 128);
        g.lineTo(i, 256);
        g.stroke();
      }
    });
    wand.eigen = 1;
    wand.wrapS = wand.wrapT = T.RepeatWrapping;
    const wm = new T.MeshLambertMaterial({ map: wand, emissive: 0x223366, emissiveIntensity: 0.5, side: T.DoubleSide }),
      leucht = (c) => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide });
    for (const s of [-1, 1]) {
      grid(
        67,
        2,
        (i, j) => [V(s * B, j ? baY(-54 + i * 2) : G0, 54 - i * 2), [(i * 2) / 8, ((j ? baY(-54 + i * 2) : G0) - G0) / 8]],
        wm,
      );
      grid(67, 2, (i, j) => [V(s * (B + 0.02), baY(-54 + i * 2) - 1.3 + j * 1.3, 54 - i * 2), [(s * i * 2) / 27, j]], bandeM());
      grid(67, 2, (i, j) => [V(s * (B - 0.02), baY(-54 + i * 2) + 0.02 + j * 0.1, 54 - i * 2)], leucht(0x39c6ff));
    }
    grid(2, 2, (i, j) => [V((j * 2 - 1) * B, i ? 0 : G0, 0.01), [j * 1.4, i * 3.6]], wm);
    grid(2, 2, (i, j) => [V((j * 2 - 1) * B, i ? -2.4 : -4.4, -0.55), [j, i]], bandeM());
    for (const q of [0, -3, -6])
      grid(2, 2, (i, j) => [V((j * 2 - 1) * B, baY(q - i * 0.35) + 0.04, -q + i * 0.35)], leucht(q ? 0x39c6ff : 0xff3f8e));
    for (const [d, c] of [
      [32, 0x39c6ff],
      [40, 0xffe14a],
      [48, 0xff3f8e],
    ])
      grid(2, 2, (i, j) => [V((j * 2 - 1) * B, baY(d + i * 0.3) + 0.04, -d - i * 0.3)], leucht(c));
    // Stadt: Hochhäuser mit erleuchteten Fenstern, je Sorte ein Zeichenaufruf
    const r = mkRng(77),
      haus = [0, 1, 2].map((k) => {
        const t = cv(256, 512, (g) => {
          g.fillStyle = ['#141a35', '#1b2140', '#101528'][k];
          g.fillRect(0, 0, 256, 512);
          for (let y = 12; y < 505; y += 21)
            for (let x = 10; x < 245; x += 20) {
              if (r() < 0.45) continue;
              g.fillStyle = ['#ffd98a', '#ffeec0', '#9fd4ff', '#ffb765'][(r() * 4) | 0];
              g.globalAlpha = 0.35 + r() * 0.65;
              g.fillRect(x, y, 11, 13);
            }
          g.globalAlpha = 1;
        });
        t.eigen = 1;
        return t;
      });
    const M = [[], [], []];
    for (let i = 0; i < 74; i++) {
      const a = r() * 2 * PI,
        q = 72 + Math.pow(r(), 1.3) * 120,
        x = Math.cos(a) * q,
        d = 35 + Math.sin(a) * q,
        w = 12 + r() * 13,
        h = 20 + r() * r() * 62;
      // Blickrichtung ins Tal frei halten, damit die Berge zu sehen sind
      if (d > 60 && Math.abs(x) < 34) continue;
      M[i % 3].push([x, G0 + h / 2, -d, w, h, 11 + r() * 12, r() * 0.5]);
    }
    M.forEach((l, k) => {
      const m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ map: haus[k] }), l.length),
        q = new T.Quaternion();
      l.forEach((b, i) => {
        q.setFromAxisAngle(hpY, b[6]);
        m.setMatrixAt(i, M4.compose(V(b[0], b[1], b[2]), q, V(b[3], b[4], b[5])));
      });
      m.frustumCulled = false;
      W.g.add(m);
    });
    // Lichtkegel, die über den Himmel schwenken
    const kegel = new T.CylinderGeometry(9, 0.4, 130, 20, 1, true).translate(0, 65, 0),
      verlauf = Object.assign(
        cv(4, 128, (g) => {
          const q = g.createLinearGradient(0, 0, 0, 128);
          q.addColorStop(0, '#000');
          q.addColorStop(1, '#fff');
          g.fillStyle = q;
          g.fillRect(0, 0, 4, 128);
        }),
        { eigen: 1 },
      ),
      km = (c) =>
        new T.MeshBasicMaterial({
          color: c,
          map: verlauf,
          transparent: true,
          opacity: 0.2,
          depthWrite: false,
          side: T.DoubleSide,
          blending: T.AdditiveBlending,
          fog: false,
        });
    this.lk = [];
    for (const [x, d, c] of [
      [-17, 8, 0x59c8ff],
      [17, 8, 0xff5fae],
      [-20, 62, 0xffe27a],
      [20, 62, 0x59c8ff],
    ]) {
      const m = new T.Mesh(kegel, km(c));
      m.position.set(x, G0, -d);
      m.ph = x + d;
      W.g.add(m);
      this.lk.push(m);
    }
    // Zuschauer auf dem Platz, Feuer, Blitzlichter, Ballons
    const cr2 = [],
      sp = [];
    for (let i = 0; i < 900; i++) {
      const s = r() < 0.5 ? -1 : 1,
        d = 6 + r() * 112,
        x = s * (B + 2.6 + Math.pow(r(), 1.3) * 17);
      cr2.push([x, G0, -d, 0.95 + r() * 0.2, 0]);
    }
    for (let i = 0; i < 160; i++) cr2.push([(r() - 0.5) * 34, G0, -124 - r() * 9, 0.95 + r() * 0.2, 0]);
    crowd(cr2);
    for (const s of [-1, 1]) {
      for (const [d, y, z] of [
        [0, -1.2, 5],
        [22, baY(22) - 1, 4],
        [72, G0, 5],
        [96, G0, 5],
      ])
        sp.push([s * (B + 1.5), y, -d, z * 0.5, z, 7, 5, r()]);
      for (let i = 0; i < 34; i++) sp.push([s * (B + 3 + r() * 16), G0 + 1.5 + r() * 1.5, -6 - r() * 95, 2.6, 5.2, 6, 4, r()]);
      for (let i = 0; i < 9; i++)
        sp.push([
          s * (B + 5 + r() * 14),
          G0,
          -10 - r() * 80,
          1.4,
          2.8,
          3,
          2,
          r(),
          [
            [1, 0.2, 0.5],
            [0.2, 0.7, 1],
            [1, 0.85, 0.2],
          ][i % 3],
        ]);
    }
    sprites(sp);
    arch(0, baY(-37), 37, 12, 'BIG AIR', 0x7a1fd0);
    arch(0, G0, -104, 14, 'WINTER', 0x1238b4);
  },
  reset() {
    frei(actor);
    actor = this.mk();
    S.add(actor);
    this.lf = 1;
    this.erg = [];
    this.gem = {};
    this.lauf();
  },
  lauf() {
    const g = this.gem;
    EV.pipe.lauf.call(this);
    Object.assign(this, { gem: g, d: -BA.an, p: 0.6, sd: 1, hm: 0, x: 0 });
    this.setze(0);
  },
  strecke() {
    this.D = 3.1;
    this.t = 0;
    this.q = -1;
    this.art = null;
    this.ph = 'wand';
  },
  w: () => BA.vd,
  ab() {
    const q = this.q < 0 ? 0.35 : this.q;
    EV.pipe.ab.call(this);
    this.d = 0;
    // Flugzeit nach Güte des Absprungs. Der Bogen endet genau auf dem Landehang
    this.T = mix(2.6, 3.65, q) * (0.98 + 0.02 * gx.k);
    const y = baY(BA.vd * this.T);
    this.vy = y / this.T + (G * this.T) / 2;
    this.h = (this.vy * this.vy) / (2 * G);
    burst(900, 0.4, 0.6);
    buzz(45, 1);
  },
  step(dt) {
    const A = P.a,
      e = 1 - Math.exp(-10 * dt);
    if (this.lk)
      for (const m of this.lk) {
        m.rotation.z = Math.sin(clock * 0.5 + m.ph) * 0.45;
        m.rotation.x = Math.cos(clock * 0.37 + m.ph) * 0.3;
      }
    if (this.ph === 'start') {
      P.a = 0;
      this.t += dt;
      actor.to(this.steh, e);
      if ((A || this.t > 10) && this.t > 0.3) {
        this.wz = zug.n;
        this.strecke();
        tone(500, 0.1, 0.2);
      }
      zug.los = 0;
      this.setze(dt);
      return;
    }
    if (this.ph === 'luft') {
      EV.pipe.step.call(this, dt);
      if (this.ph !== 'luft') return;
      this.hm = Math.max(this.hm, actor.position.y - baY(this.d));
      // Zeitlupe am höchsten Punkt und noch einmal kurz vor der Landung
      if (!this.zl1 && this.t > this.T * 0.36) {
        this.zl1 = 1;
        lupe(1.15, 0.45);
      }
      return;
    }
    P.a = 0;
    this.t += dt;
    this.finger();
    if (this.ph === 'wand') {
      const x = Math.min(1, this.t / this.D);
      this.d = -BA.an * (1 - Math.pow(x, 1.45));
      const b = this.D - this.t;
      actor.to(b < 0.3 ? this.streck : this.fahr, e);
      if (Math.random() < 0.5) puff(actor.position, 0, 0.8, 4, 1, 1);
      if (b <= 0) {
        this.zl1 = 0;
        this.zlu = 1;
        this.ab();
        this.zlu = 1;
      }
    } else if (this.ph === 'aus') {
      this.fall = Math.max(0, this.fall - dt);
      this.wa = Math.max(0, this.wa - dt);
      this.v = Math.max(0, this.v - (this.d > 78 ? 7 : 0.5) * dt);
      this.d += this.v * dt;
      if (this.v > 5) puff(actor.position, 0, 1, 0, 1, 1.2);
      actor.to(this.fall > 0 ? PO.fall : this.t > 1.6 && this.letzt > 20 ? PO.cheer : this.fahr, e);
      if (this.t > 4.2 && !this.fertig) {
        if (this.lf < 3) {
          this.lf++;
          this.lauf();
          say(`${this.lf}. Sprung`, 1.4);
          $('msg').style.color = '';
        } else {
          this.fertig = 1;
          finish(this.summe());
        }
      }
    }
    this.setze(dt);
  },
  // Die besten zwei Sprünge
  summe() {
    const s = [...this.erg].sort((a, b) => b - a);
    return Math.round(((s[0] || 0) + (s[1] || 0)) * 10) / 10;
  },
  nachLandung(p) {
    // Höhe zählt hier über die Grundpunkte, dafür gibt es für jede saubere Landung einen Sockel
    this.letzt = p;
    this.erg.push(Math.round(p * 10) / 10);
    this.ph = 'aus';
    this.t = 0;
    this.v = this.fall > 0 ? 9 : 16;
    this.setze(1 / 120);
  },
  setze(dt) {
    const o = V(),
      n = V(0, 1, 0),
      v = V(),
      d = this.d,
      nei = (q) => (baY(q + 0.6) - baY(q - 0.6)) / 1.2;
    if (this.ph === 'luft') {
      const t = this.t;
      o.set(0, this.vy * t - (G * t * t) / 2, -d);
      const vy = this.vy - G * t;
      v.set(0, clamp(vy, -10, 10) * 0.8, -BA.vd);
      n.set(0, 1, 0).applyAxisAngle(hpX, clamp(vy * 0.035, -0.5, 0.45));
      this.lage(o, n, v, dt, 0);
      return;
    }
    const s = d > -1 && d <= 0 ? nei(-1.4) : nei(d);
    o.set(0, baY(d), -d);
    n.set(0, 1, s).normalize();
    v.set(0, s, -1);
    this.lage(o, n, v, dt, this.wa ? Math.sin(this.t * 22) * this.wa * 0.35 : 0);
  },
  cam(dt) {
    const a = actor.position,
      hoch = C.aspect < 1;
    let p, l, f;
    if (this.ph === 'start' || this.ph === 'wand') {
      const k = this.ph === 'wand' ? ss(0, this.D, this.t) : 0;
      p = V(0.7, baY(this.d - 5) + mix(3.2, 2.2, k), -this.d + mix(6.4, 5, k));
      l = V(0, a.y + mix(-1.5, 1.2, k), -this.d - 8);
      f = hoch ? 66 : 56;
    } else if (this.ph === 'luft') {
      // Seitlich mitfliegen: Stadt und Höhe im Bild
      const k = ss(0, 0.3, this.t / this.T);
      p = V(mix(1.5, hoch ? 11 : 9.5, k), a.y + mix(1.5, -1.6, k), -this.d + mix(6.5, 7.5, k));
      l = V(0, a.y + 0.5, -this.d - 1.5);
      f = hoch ? 56 : 46;
    } else {
      p = V(4.2, Math.max(baY(this.d + 5), baY(this.d)) + 1.9, -this.d - 7.5);
      l = V(0, a.y + 1, -this.d + 2);
      f = hoch ? 58 : 48;
    }
    const g = V(0, 0, 0),
      e = camSnap ? 1 : 1 - Math.exp(-(this.ph === 'aus' ? 3.4 : 6) * dt);
    // Relativ zum Fahrer dämpfen, sonst hinkt die Kamera bei dem Tempo hinterher
    g.copy(a);
    this.co ??= V();
    this.cl ??= V();
    this.co.lerp(p.sub(g), e);
    this.cl.lerp(l.sub(g), e);
    C.position.copy(g).add(this.co);
    // Nicht hinter die Seitenwand geraten
    const bo = this.ph === 'luft' ? baY(-C.position.z) + 1.4 : W.h(C.position.x, C.position.z) + 0.8;
    if (C.position.y < bo) C.position.y = bo;
    C.up.set(0, 1, 0);
    C.lookAt(g.add(this.cl));
    camSnap = false;
    fov(f, dt);
  },
  spd() {
    return this.ph === 'start' ? 0 : this.ph === 'wand' ? 4 + 18 * (this.t / this.D) : this.ph === 'luft' ? 24 : this.v;
  },
  hud() {
    const h = EV.pipe.hud.call(this);
    return [
      de(this.summe(), 1),
      this.ph === 'aus' ? `${this.lf}. Sprung: ${de(this.letzt || 0, 1)}` : `${this.lf}. Sprung von 3`,
      de(this.ph === 'luft' ? Math.max(0, actor.position.y - baY(this.d)) : this.hm, 1) + ' m',
      this.lf > 1 || this.ph === 'aus' ? 'Beste zwei zählen' : `Zu schlagen ${de(rivals[0].v, 1)}`,
      h[0],
    ];
  },
  bot() {
    if (this.ph === 'wand') {
      if (this.q < 0 && this.D - this.t < 0.11) this.wisch(['l', 'u', 'r'][this.lf - 1]);
    } else EV.pipe.bot.call(this);
  },
};
const ORD = ['abfahrt', 'alpin', 'curling', 'rodel', 'sprung', 'bigair', 'pipe', 'skicross', 'bob', 'biathlon', 'penalty'];
