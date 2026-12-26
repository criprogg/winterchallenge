/* Piste: Fahrphysik auf Ski, Gelände, Netze */
// Keine eigene Disziplin mehr, aber die Grundlage für Skicross
const PISTE = {
  n: 'Riesenslalom',
  lb: ['Zeit', 'Tempo'],
  par: 56.5,
  sp: [0.377, 0.69],
  unit: 't',
  desc: 'Fahre zwischen den Torstangen durch. Jedes verpasste Tor kostet zwei Sekunden, ein Sturz ins Netz noch mehr.',
  keys: [
    ['◀ ▶', 'Schwung steuern: innen auf der Taste sanft, außen scharf. Der Daumen darf gleiten'],
    ['Hocke', 'Schneller, aber träger'],
    ['Bremse', 'Kanten einsetzen, bremsen, eng drehen'],
  ],
  pad: ['l', 'r', 'u', 'd'],
  lab: { u: 'Hocke', d: 'Bremse' },
  neig: 1,
  mitte: 1.2, // wie stark sich die Ski ohne Lenken ausrichten
  wende: 1, // Drehfreude
  tor: 4, // halbe Torbreite
  // Die Kante baut sich erst auf: kurz gedrückt gibt einen weiten, lang gehalten einen engen Schwung
  kante: [6, 1.6], // Aufbau je Sekunde: zügig bis zur Hälfte, dann langsam bis zum Anschlag
  griff: 22, // so viel Seitenkraft hält die Kante (m/s², gut 2 g). Darüber rutscht der Ski und bremst
  kratz: 0.3, // Tempoverlust im Schwung, wächst mit dem Quadrat der Seitenkraft
  strafe: [2], // Sekunden je verpasstem Tor: erstes, zweites ... Der letzte Wert gilt für alle weiteren
  ver: 4.5, // seitlicher Versatz der Tore
  ruhe: PO.stand,
  laut() {
    return {
      kante: this.air
        ? 0
        : clamp(Math.abs(this.w) * this.v * 0.055 + (K.d ? 0.5 : 0) * Math.min(1, this.v / 12) + this.v * 0.004, 0, 1),
    };
  },
  L: 1300,
  // halbe Pistenbreite, Abstand des Netzes
  hb: 17,
  nz: 18.9,
  kv: (d) => 24 * Math.sin(d / 92 + vp()) + 11 * Math.sin(d / 47 + 1 + vp() * 2),
  ju: [430, 900],
  sg: 0.33,
  gs: 41,
  dk: [0.0036, 0.0022],
  mapPts() {
    const o = [];
    for (let d = 0; d <= this.L; d += 10) o.push([W.cx(d), d]);
    return o;
  },
  build() {
    newWorld(this.himmel || 'tag');
    const L = this.L,
      ju = this.ju;
    field({
      L,
      W0: this.hb,
      bank: this.bank,
      ...(this.quer && { quer: (d, u) => this.quer(d, u), spalten: this.spalten, reihe: 1.5 }),
      side: this.seite,
      cx: (d) => {
        if (this.linie) return this.linie(d);
        const a = ss(20, 160, d) * (1 - ss(L - 120, L - 20, d));
        return vm() * a * this.kv(d);
      },
      slope: (d) =>
        d < 0
          ? 0.06
          : mix(mix(0.24, this.sg + 0.1 * Math.sin(d / 85), ss(0, 50, d)), -0.05, ss(L - 10, L + 90, d)) +
            // Geländekante: Der Hang steigt bis zur Kante an und bricht dann in eine steile Landung ab
            ju.reduce((s, [j, k]) => s + k * (d < j ? -0.16 * ss(j - 26, j - 8, d) : 0.17 * (1 - ss(j + 8, j + 46, d))), 0) +
            (this.well ? this.well(d) : 0),
    });
    this.gates = [];
    const r = mkRng(11 + (ven ? ven.nr * 7 : 0));
    let s = 1,
      k = 0;
    for (let d = 95; this.gs && d < L - 50; d += this.gs + r() * 10) {
      s = -s;
      let eng = 1;
      // Kein Tor im Flug: Danach steht es erst wieder hinter der Landung und fast in Fahrtrichtung
      for (const [j, k] of ju)
        if (d > j - 6 && d < j + 60 * k) {
          d = j + 60 * k + 4;
          eng = 0.4;
        }
      const x = W.cx(d) + s * (this.ver + r() * 3.5) * eng;
      this.gates.push({ d, x, ok: null, c: k++ % 2 });
    }
    const gG = [0xe4222d, 0x1550e0].flatMap((c) =>
        [-1, 1].map((s) =>
          merge([
            [new T.CylinderGeometry(0.045, 0.045, 2.1, 10).translate(0, 1, 0), c],
            [new T.CylinderGeometry(0.045, 0.045, 2.1, 10).translate(s * 1.2, 1, 0), c],
            [new T.BoxGeometry(1.2, 0.8, 0.03).translate(s * 0.6, 1.35, 0), c],
          ]),
        ),
      ),
      gM = stoff({ vertexColors: true });
    for (const g of this.gates) {
      g.p = [-1, 1].map((s) => {
        const o = new T.Mesh(gG[g.c * 2 + (s > 0 ? 1 : 0)], gM),
          x = g.x + s * this.tor;
        o.position.set(x, W.h(x, -g.d), -g.d);
        W.g.add(o);
        return o;
      });
    }
    // Sprungkanten sind quer über die Piste gefärbt, damit man sie früh sieht
    for (const [j] of ju)
      for (const [o, b, c] of [
        [0, 1, 0xe4222d],
        [9, 0.45, 0x1a52e8],
        [18, 0.45, 0x1a52e8],
      ])
        ribbon(j - o - b, j - o, (d, q) => [W.cx(d) + (q - 0.5) * 2 * (this.hb - 1.4)], c, b);
    for (const s of [-1, 1]) {
      ribbon(-10, L + 60, (d, j) => [W.cx(d) + s * (this.hb - 1.2 + j * 0.9)], 0x1a52e8);
      const n = Math.ceil((L + 60) / 3);
      grid(
        n,
        2,
        (i, j) => {
          const d = i * 3,
            x = W.cx(d) + s * (this.nz + 0.5);
          return [V(x, W.h(x, -d) + j * 1.15 - 0.1, -d), [(-s * d) / 26, j]];
        },
        stoff({ map: netTex, side: T.DoubleSide }),
      );
    }
    // Pfosten und Oberkante der Banden, alle in einem Netz
    const pf = [];
    for (const s of [-1, 1])
      for (let d = 0; d < L + 57; d += 6) {
        const x = W.cx(d) + s * (this.nz + 0.56),
          y = W.h(x, -d),
          x2 = W.cx(d + 6) + s * (this.nz + 0.56),
          y2 = W.h(x2, -d - 6),
          n = Math.hypot(x2 - x, y2 - y, 6);
        pf.push([new T.BoxGeometry(0.09, 1.5, 0.09).translate(x, y + 0.6, -d), 0x24345c]);
        pf.push([
          new T.BoxGeometry(0.07, 0.07, n)
            .rotateX(Math.asin((y2 - y) / n))
            .rotateY(-Math.atan2(x2 - x, 6))
            .translate((x + x2) / 2, (y + y2) / 2 + 1.07, -d - 3),
          0x24345c,
        ]);
      }
    W.g.add(new T.Mesh(merge(pf), bakeM));
    arch(W.cx(3), W.h(W.cx(3), -3), -3, 9, 'START', 0x1238b4);
    arch(W.cx(L), W.h(W.cx(L), -L), -L, this.hb + 7, 'ZIEL', 0xe4222d);
    ribbon(L - 0.5, L + 0.5, (d, j) => [W.cx(d) + (j - 0.5) * 1.3 * this.hb], 0xe4222d, 1);
    this.fahnen();
    this.zielraum();
  },
  // Orange Fahnen links und rechts: Auf ihrer Höhe löst man die Hocke, gut eine Drittelsekunde vor der Welle
  fahnen() {
    const a = new Sammler();
    for (const [z] of this.zonen()) {
      const d = z - (this.geg ? 6 : 11);
      if (d < 20) continue;
      for (const s of [-1, 1]) {
        const x = W.cx(d) + s * (this.hb - 2.2),
          y = W.h(x, -d);
        a.kiste(0.1, 4.4, 0.1, 0x24345c, x, y + 2.1, -d);
        a.kiste(0.95, 3, 0.06, 0xff7a14, x + s * 0.5, y + 2.75, -d);
        a.kiste(0.95, 0.35, 0.07, 0xffffff, x + s * 0.5, y + 2.75, -d);
      }
    }
    a.netz();
  },
  // Tribünen, Anzeigetafel, Kameratürme und Leute an der Strecke
  zielraum() {
    const L = this.L,
      a = new Sammler(),
      l = [],
      ort = (d, u) => [W.cx(d) + u, W.h(W.cx(d) + u, -d), -d];
    for (const s of [-1, 1]) tribuene(a, l, ort, L - 24, L + 48, s, this.hb + 4.5, 7, mkRng(9 + s));
    crowd(l);
    fansAlong(L - 120, L - 26, this.hb + 3.6, 150);
    // Große Anzeige hinter dem Ziel
    {
      const [x, y, z] = ort(L + 62, -(this.hb + 5)),
        m = stelle(x, y, z, 0.5);
      for (const q of [-3.4, 3.4]) a.kiste(0.3, 9, 0.3, 0x5d6a8c, q, 3, 0, m);
      a.kiste(9, 4.6, 0.4, 0x101d42, 0, 6, 0, m);
      a.kiste(9.1, 0.5, 0.44, 0xe2303a, 0, 8.1, 0.02, m);
      const t = new T.Mesh(
        new T.PlaneGeometry(8.6, 3.6),
        new T.MeshBasicMaterial({
          map: Object.assign(
            cv(512, 214, (g) => {
              g.fillStyle = '#0c1a3c';
              g.fillRect(0, 0, 512, 214);
              g.textAlign = 'center';
              g.textBaseline = 'middle';
              g.fillStyle = '#fff';
              g.font = 'italic 800 92px "Saira Extra Condensed","Arial Narrow",Arial';
              g.fillText((ven ? ven.n : 'ZIEL').toUpperCase(), 256, 72, 480);
              g.fillStyle = '#ffd98a';
              g.font = '800 64px "Saira Extra Condensed","Arial Narrow",Arial';
              g.fillText(this.n.toUpperCase(), 256, 158, 480);
            }),
            { eigen: 1 },
          ),
        }),
      );
      t.applyMatrix4(new T.Matrix4().makeTranslation(0, 5.75, 0.24).premultiply(m));
      W.g.add(t);
    }
    // Kameratürme, Fotografen, Streckenposten und Fans mit Fahnen
    const r = mkRng(37),
      p = [],
      wer = (d, u, k, art = 0) => {
        const [x, y, z] = ort(d, u);
        p.push([x, y - 0.05, z, 1.05, 2.1, k, art, r()]);
      };
    for (let d = 210, s = 1; d < L - 80; d += 260, s = -s) {
      const [x, y, z] = ort(d, s * (this.nz + 3.4)),
        q = kameraturm(a, x, y, z);
      p.push([q[0], q[1], q[2], 1.05, 2.1, 21, 0, 0]);
    }
    for (let d = 60; d < L - 60; d += 46 + r() * 40) {
      const s = r() < 0.5 ? -1 : 1,
        u = s * (this.nz + 1.6 + r() * 1.6);
      wer(d, u, r() < 0.55 ? 20 : 21);
      if (r() < 0.5) for (let i = 0; i < 4; i++) wer(d + 3 + r() * 9, u + s * (0.6 + r() * 3), 22, 1);
    }
    sprites(p);
    a.netz();
  },
  mk() {
    return athlete({ skis: 1.85 });
  },
  reset() {
    this.zo = null;
    frei(actor);
    actor = this.mk();
    S.add(actor);
    Object.assign(this, {
      x: W.cx(0),
      d: 0,
      v: 0,
      hd: 0,
      mo: 0,
      ein: 0,
      ql: 0,
      vy: 0,
      y: W.h(W.cx(0), 0),
      w: 0,
      pen: 0,
      gi: 0,
      fall: 0,
      air: 0,
      done: 0,
      miss: 0,
      si: 0,
      zlu: 0,
      ht: 9,
      hz: 0,
      fri: 0,
      auf: 9,
      pl: 0,
    });
    for (const g of this.gates) {
      g.ok = null;
      for (const o of g.p) o.rotation.set(0, 0, 0);
    }
    this.torGroesse();
    this.place(0);
  },
  go() {
    this.v = 9 + (gx.k - 1) * 35;
    puff(actor.position, 0, 1, 0, 10);
  },
  step(dt) {
    const L = this.L;
    if (this.fall > 0) {
      this.fall -= dt;
      this.v *= Math.exp(-2.2 * dt);
      actor.to(PO.fall, 1 - Math.exp(-9 * dt));
      if (Math.random() < 0.4 && this.v > 1) puff(actor.position, 0, 2, 0, 2);
      this.d += this.v * Math.cos(this.mo) * dt;
      if (this.fall <= 0) {
        this.x = W.cx(this.d);
        this.hd = this.mo = this.ein = 0;
        this.v = 5;
      } else {
        this.y = W.h(this.x, -this.d);
        this.place(dt);
        return;
      }
    }
    const st = this.done ? clamp(-(this.x - W.cx(this.d)) * 0.05 - this.hd, -0.5, 0.5) : K.r - K.l,
      tuck = K.u && !this.done,
      br = K.d || this.done;
    // Zeit seit dem letzten Druck auf Hocke: Wer sie kurz vor dem Aufsetzen neu drückt, landet mit Schwung
    this.ht = tuck ? this.ht + dt : 0;
    // Wellen schlucken: Wer die Hocke kurz vorher löst, hat frische Beine. Zu lange aufrecht ermüden sie,
    // auf der Welle ist es zu spät
    const zone = !this.done && this.bisWelle() === 0;
    if (tuck) {
      this.hz += dt;
      this.auf = 0;
      this.fri = 0;
    } else {
      if (!this.auf) this.fri = zone || this.hz < 0.15 ? 0 : 1;
      this.auf += dt;
      this.hz = 0;
      if (!zone && this.auf > 0.55) this.fri = Math.max(0, this.fri - dt * 1.6);
    }
    const wm =
      Math.min(1.6, 36 / Math.max(this.v, 4)) *
      this.wende *
      (1 + (1 - gx.t) * 0.35) *
      (this.halt || 1) *
      (tuck ? 0.55 : 1) *
      (br && !this.done ? 1.35 : 1) *
      (this.air ? 0.25 : 1);
    const auf = st * this.ein < 0 || Math.abs(st) < Math.abs(this.ein) ? 8 : this.kante[Math.abs(this.ein) < 0.5 ? 0 : 1];
    this.ein += clamp(st - this.ein, -auf * dt, auf * dt);
    this.w += (this.ein * wm - this.w) * (1 - Math.exp(-16 * dt));
    this.hd += this.w * dt;
    // Ohne Lenken richten sich die Ski sanft nach der Piste aus
    if (!st) {
      const kr = Math.atan2(W.cx(this.d + 6) - W.cx(this.d - 2), 8);
      this.hd = mix(kr, this.hd, Math.exp(-this.mitte * dt));
    }
    this.hd = clamp(this.hd, -1.35, 1.35);
    // Die Fahrt folgt den Ski nur, soweit die Kanten halten. Der Rest ist Rutschen
    const halt = this.griff * (1 + (1 - gx.t) * 0.35) * (this.halt || 1) * (tuck ? 0.85 : 1),
      q = this.air ? 0 : clamp((this.hd - this.mo) * 10 * this.v, -halt, halt);
    this.mo += (q / Math.max(this.v, 4)) * dt;
    this.ql = q;
    const sx = Math.sin(this.mo),
      cz = Math.cos(this.mo),
      quer = Math.abs(Math.sin(this.hd - this.mo));
    ((g0 = W.h(this.x, -this.d)), (gr = W.h(this.x + sx, -this.d - cz) - g0));
    let a = (this.schub || 0) - (tuck || this.air ? this.dk[1] : this.dk[0]) * gx.a * (this.sog || 1) * this.v * this.v;
    if (!this.air)
      a +=
        -G * gr -
        0.35 * gx.m -
        (this.kratz / (this.halt || 1)) * gx.t * (q / G) ** 2 -
        9 * gx.t * Math.max(0, quer - 0.09) -
        (br ? (this.done ? 7 : 3.6) : 0);
    this.v = Math.max(this.done ? 0 : 2.5, this.v + a * dt);
    this.x += sx * this.v * dt;
    this.d += cz * this.v * dt;
    const g1 = W.h(this.x, -this.d);
    this.vy -= G * dt;
    this.y += this.vy * dt;
    if (this.y <= g1 + 0.01) {
      if (this.air > 0.25) {
        // Der Schnee spritzt links und rechts weg, die Sicht nach vorn bleibt frei
        for (const s of [-1, 1]) puff(actor.position, s * 3.4, 1.3, -this.v * 0.35, 9, 1.4);
        burst(180, 0.25, 0.6, 'lowpass');
      }
      if (this.air > 0.25) buzz(18 + this.air * 45, 0.4 + this.air * 0.5);
      // Landung: Der Aufprall kostet Tempo. Wer kurz vorher in die Knie geht, fängt ihn ab, quer gestellte Ski bremsen
      if (this.air > 0.14 && !this.done) {
        const wucht = Math.max(0, (g1 - g0) / dt - this.vy),
          s = Math.abs(this.hd - this.mo);
        if (tuck && this.air > 0.3 && this.ht < 0.32 * gx.n && s < 0.3) this.pl++;
        else this.v -= Math.min(4.5, 0.42 * wucht);
        if (s > 0.3) this.v *= 0.88;
      }
      this.y = g1;
      this.vy = (g1 - g0) / dt;
      // Aufrecht schluckt man eine Kante mit den Beinen, in der Hocke hebt sie einen aus
      if (!tuck) {
        const k = 5 * cz,
          vor = ((W.h(this.x + sx * 6, -this.d - k - cz) - W.h(this.x + sx * 5, -this.d - k)) / 1) * this.v;
        if (vor < this.vy) this.vy = mix(this.vy, vor, 0.3 + 0.6 * this.fri);
      }
      this.air = 0;
    } else if (this.y - g1 > 0.12) this.air += dt;
    if (Math.abs(this.x - W.cx(this.d)) > this.nz && !this.done) {
      this.fall = 1.9;
      say('Sturz!');
      groan();
      $('msg').style.color = '';
      burst(300, 0.6, 0.7, 'lowpass');
      puff(actor.position, 0, 3, 0, 40, 4);
      return;
    }
    while (this.gi < this.gates.length && this.d > this.gates[this.gi].d) {
      const g = this.gates[this.gi++],
        e = Math.abs(this.x - g.x);
      g.ok = e < this.tor + 0.6 * gx.n;
      if (!g.ok) {
        const s = this.strafe[Math.min(this.miss++, this.strafe.length - 1)];
        this.pen += s;
        this.v *= 0.9;
        say(`Tor verpasst  +${s} s`);
        groan();
        $('msg').style.color = '#ffd0d0';
        tone(160, 0.35, 0.3, 'sawtooth');
      } else {
        tone(g.c ? 880 : 740, 0.07, 0.07, 'triangle');
        buzz(8, 0.25);
      }
      if (Math.abs(e - this.tor) < 0.6) {
        const o = g.p[this.x > g.x ? 1 : 0];
        o.rotation.x = -1.1;
        this.v *= 0.96;
        burst(900, 0.1, 0.5);
      }
    }
    if (this.si < 2 && this.d > L * [0.35, 0.68][this.si]) split(this.si, this.sp[this.si++]);
    if (!this.done && !this.geg) zielLupe(L - this.d, this.v, this);
    if (!this.done && this.d >= L) {
      this.done = 1;
      finish(runT + this.pen);
    }
    // Schnee spritzt nach außen, am meisten beim Rutschen
    if (!this.air && this.v > 6 && (Math.abs(q) > 5 || quer > 0.1))
      puff(
        actor.position,
        -Math.sign(q) * (1.5 + quer * 9),
        1 + quer * 4,
        this.v * -0.45,
        Math.min(10, (1 + Math.abs(q) * 0.2 + quer * 22) | 0),
        1.2,
      );
    actor.to(
      this.done && this.v < 9
        ? PO.cheer
        : this.air > 0.1
          ? PO.air
          : tuck
            ? PO.tuck
            : zone
              ? federn(this.beuge(this.d))
              : carve(this.w),
      1 - Math.exp(-(zone ? 20 : 8) * dt),
    );
    this.place(dt);
  },
  place(dt) {
    const gx =
      W.h(this.x + 0.5 * Math.sin(this.hd), -this.d - 0.5 * Math.cos(this.hd)) -
      W.h(this.x - 0.5 * Math.sin(this.hd), -this.d + 0.5 * Math.cos(this.hd));
    actor.position.set(this.x, this.y + 0.02, -this.d);
    actor.rotation.order = 'YXZ';
    this.pt = mix(this.pt || 0, this.air ? Math.atan2(this.vy, Math.max(this.v, 3)) * 0.7 : Math.atan(gx), dt ? 0.12 : 1);
    // In die Kurve legt man sich so weit, wie die Fliehkraft drückt
    this.rl = mix(this.rl || 0, -Math.atan(this.ql / G) * 0.72, dt ? 0.12 : 1);
    // Auf einer schrägen Wand steht man schräg
    const kipp = this.air ? 0 : Math.atan((W.h(this.x + 0.4, -this.d) - W.h(this.x - 0.4, -this.d)) / 0.8) * 0.8;
    this.kp = mix(this.kp || 0, kipp, dt ? 0.12 : 1);
    actor.rotation.set(this.pt, -this.hd, this.rl + this.kp + (this.fall > 0 ? actor.p.roll : 0));
  },
  // Ferne Tore größer zeichnen: Auf dem kleinen Bildschirm sähe man sie sonst zu spät
  torGroesse() {
    for (let i = this.gi; i < this.gi + 4; i++) {
      const g = this.gates[i];
      if (!g) break;
      const s = 1 + 1.1 * ss(35, 130, g.d - this.d);
      for (const o of g.p) o.scale.setScalar(s);
    }
  },
  cam(dt) {
    this.torGroesse();
    chase(actor.position, this.mo * 0.6, 3.9, 1.5, 9, dt, 7);
    fov(56 + this.v * 0.5, dt);
  },
  spd() {
    return this.v;
  },
  // Abschnitte mit Wellen oder Kanten, die man mit den Beinen schluckt
  zonen() {
    return this.ju.map(([j]) => [j - 12, j + 10]);
  },
  // Sekunden bis zur nächsten Welle, 0 mittendrin
  bisWelle(d = this.d) {
    for (const [a, b] of (this.zo ??= this.zonen())) if (d < b) return Math.max(0, a - d) / Math.max(5, this.v);
    return 99;
  },
  // Wie weit die Beine an der Stelle d gebeugt sind: auf dem Buckel ganz, in der Senke gar nicht
  beuge(d) {
    return Math.max(...this.ju.map(([j]) => ss(j - 14, j - 2, d) * (1 - ss(j + 4, j + 12, d))));
  },
  // Sekunden bis zur Landung: die Flugbahn gegen das echte Gelände vorausgerechnet
  boden() {
    const vx = Math.sin(this.mo) * this.v,
      vd = Math.cos(this.mo) * this.v,
      hoch = (t) => this.y + this.vy * t - (G / 2) * t * t - W.h(this.x + vx * t, -this.d - vd * t);
    let t = 0,
      h0 = hoch(0);
    while (t < 3) {
      const h1 = hoch(t + 0.06);
      if (h1 <= 0) return t + 0.06 * clamp(h0 / Math.max(h0 - h1, 0.01), 0, 1);
      h0 = h1;
      t += 0.06;
    }
    return t;
  },
  hud() {
    if (this.air > 0.12 && !this.done) meter('Landen: Hocke!', clamp(this.boden() / 2, 0, 1), 0, 0.15);
    else meter();
    return [
      fmt(runT + this.pen),
      this.miss ? `Strafe +${this.pen} s` : `Tor ${this.gi} von ${this.gates.length}`,
      Math.round(this.v * 3.6) + ' km/h',
      `Zu schlagen ${fmt(rivals[0].v)}`,
    ];
  },
  // Nötige Seitenkraft, um in td Metern bei tx mit der Richtung r1 anzukommen (kubische Bahn)
  zugkraft(tx, td, r1, mo = this.mo, x = this.x) {
    const t = Math.tan(mo);
    return (((6 * (tx - x)) / td - 4 * t - 2 * r1) / td) * this.v * this.v * Math.cos(mo) ** 3;
  },
  // Linie durch die Tore: knapp an der Innenstange vorbei, schon auf dem Weg zum nächsten. rand Abstand zur Stange
  linieTor(rand, vor = 0) {
    const d = this.d + vor;
    let i = this.gi;
    while (this.gates[i] && this.gates[i].d < d + 3) i++;
    const p = (g, n) => (g ? g.x + (n ? Math.sign(n.x - g.x) * (this.tor - rand) : 0) : 0),
      g = this.gates[i],
      n = this.gates[i + 1];
    if (!g) return [W.cx(d + 40), 40, (W.cx(d + 45) - W.cx(d + 35)) / 10];
    const tx = p(g, n),
      nx = n ? p(n, this.gates[i + 2]) : W.cx(g.d + 40),
      w = this.gates[i - 1],
      wx = w ? p(w, g) : this.x,
      nd = n ? n.d : g.d + 40;
    // Am Tor zeigt die Fahrt etwa vom vorigen zum nächsten Tor
    return [tx, Math.max(9, g.d - d), ((nx - tx) / (nd - g.d)) * 0.62 + (w ? ((tx - wx) / (g.d - w.d)) * 0.38 : 0)];
  },
  bot() {
    const [tx, td, r1] = this.linieTor(1.1),
      q = this.zugkraft(tx, td, r1) + (this.mo - this.hd) * 40,
      e = q / 24;
    K.l = e < -0.06 ? Math.min(1, -e) : 0;
    K.r = e > 0.06 ? Math.min(1, e) : 0;
    const bw = this.bisWelle();
    K.u = this.air > 0.12 ? (this.boden() < 0.2 ? 1 : 0) : bw < 0.22 ? 0 : bw < 0.55 || Math.abs(q) < 7 ? 1 : 0;
    K.d = Math.abs(q) > 34 && this.v > 24 ? 1 : 0;
  },
};
