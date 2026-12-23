/* Snowboard-Halfpipe: zwei Läufe mit je sechs Sprüngen, der bessere zählt */
const HP = { F: 3.2, R: 5.4, A: 1.5, st: 0.3, L: 175, N: 6 }; // halber Boden, Radius, Winkel der Wand, Gefälle, Länge, Sprünge
HP.C = HP.F + HP.R * HP.A; // Weg von der Mitte zur Kante
HP.X = HP.F + HP.R * Math.sin(HP.A);
HP.H = HP.R * (1 - Math.cos(HP.A));
// Querschnitt: Weg c von der Mitte aus -> Ort und Richtung nach oben
const hpQ = (c) => {
  const s = Math.sign(c) || 1,
    a = Math.max(0, Math.abs(c) - HP.F) / HP.R;
  return a
    ? { x: s * (HP.F + HP.R * Math.sin(a)), y: HP.R * (1 - Math.cos(a)), nx: -s * Math.sin(a), ny: Math.cos(a) }
    : { x: c, y: 0, nx: 0, ny: 1 };
};
const DREH = { s: 0.7, f: 0.84 }; // Sekunden je Umdrehung: Spin, Salto
function board(col) {
  const g = new T.BoxGeometry(0.27, 0.022, 1.56, 6, 1, 30),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i) / 0.78,
      e = ss(0.72, 1, Math.abs(z));
    p.setY(i, p.getY(i) + e * e * 0.1);
    p.setX(i, p.getX(i) * (0.88 + 0.14 * z * z) * Math.sqrt(1 - Math.pow(ss(0.84, 1.02, Math.abs(z)), 2) * 0.85));
  }
  g.computeVertexNormals();
  return new T.Mesh(g, GL(col));
}
EV.pipe = {
  n: 'Halfpipe',
  lb: ['Punkte', 'Schwung'],
  // Ungenaue Testspieler erreichen 80 bis 110, der Autopilot 106
  par: 112,
  sp: [0.5, 0.5],
  unit: 'p',
  desc: 'Zwei Läufe mit je sechs Sprüngen, der bessere zählt. Höhe, Drehungen und Grabs geben Punkte. Wiederholte Tricks zählen nur die Hälfte.',
  keys: [
    ['An der Kante', 'Wischen, sobald die Nadel im grünen Feld ist. Seitlich gibt einen Spin, hoch oder runter einen Salto'],
    ['In der Luft', 'Nochmal wischen: eine weitere Drehung. Finger liegen lassen: Grab'],
    ['Landung', 'Die Drehung muss fertig und der Finger weg sein. Saubere Landungen geben Schwung für den nächsten Sprung'],
  ],
  pad: ['a'],
  lab: { a: 'Los' },
  tippen: 1,
  laut() {
    return { kante: this.ph === 'wand' ? 0.18 + 0.25 * Math.abs(this.c / HP.C) : this.ph === 'aus' ? 0.2 : 0 };
  },
  textUnten: 1,
  tasten() {
    return this.ph === 'start' ? 'a' : 'keine';
  },
  mapPts() {
    const o = [];
    for (let d = 0; d <= HP.L; d += 5) o.push([d % 2 ? 0.01 : 0, d]);
    return o;
  },
  hilfe: () => [0.09, 0.03, 0][stufeJetzt()],
  mk() {
    const g = new T.Group(),
      a = athlete({ skis: 0, poles: false }),
      b = board(0xf6c21c),
      m = board(0x1c48d8);
    // Seitlich auf dem Brett: Der Körper steht quer zur Fahrt
    a.rotation.y = -PI / 2;
    a.position.y = 0.045;
    b.position.y = 0.012;
    m.position.y = 0.02;
    m.scale.set(0.55, 1, 0.9);
    g.add(b, m);
    bake(g);
    g.add(a);
    Object.assign(g, { p: a.p, apply: a.apply, to: a.to });
    return g;
  },
  build() {
    newWorld('tag');
    const L = HP.L,
      Y = [0];
    for (let i = 1; i < 620; i++) Y[i] = Y[i - 1] - mix(HP.st, 0, ss(L + 12, L + 90, i - 60));
    const y0 = Y[60],
      by = (d) => {
        const q = clamp(d + 60, 0, 618),
          i = q | 0;
        return mix(Y[i], Y[i + 1], q - i) - y0;
      };
    W.cx = () => 0;
    W.by = by;
    // Die Wände laufen hinter dem Ziel aus
    const wand = (d) => 1 - ss(L + 8, L + 45, d);
    W.h = (x, z) => {
      const d = -z,
        a = Math.abs(x),
        o = Math.max(0, a - 17);
      let h = 0;
      if (a >= HP.X) h = HP.H;
      else if (a > HP.F) h = HP.R - Math.sqrt(Math.max(0, HP.R * HP.R - (a - HP.F) ** 2));
      return by(d) + h * wand(d) + o * 0.13 + o * o * 0.0007 + (fbm(x * 0.045, z * 0.045) - 0.35) * Math.min(o / 14, 1) * 5;
    };
    const sp = [];
    for (const x of [-420, -250, -150, -90, -55, -34, -23, -17, -12, -HP.X - 0.02]) sp.push([x]);
    for (let i = 10; i >= 0; i--) sp.push([-(HP.F + HP.R * Math.sin((HP.A * i) / 10))]);
    for (let i = 0; i <= 10; i++) sp.push([HP.F + HP.R * Math.sin((HP.A * i) / 10)]);
    for (const x of [HP.X + 0.02, 12, 17, 23, 34, 55, 90, 150, 250, 420]) sp.push([x]);
    grid(
      Math.ceil((L + 380) / 3),
      sp.length,
      (i, j) => {
        const d = i * 3 - 55,
          x = sp[j][0],
          w = Math.abs(x) < HP.X + 0.01;
        // Entlang der Wand abgewickelt, sonst verzerrt die Schneetextur
        const u =
          w && Math.abs(x) > HP.F ? Math.sign(x) * (HP.F + HP.R * Math.asin(Math.min(1, (Math.abs(x) - HP.F) / HP.R))) : x;
        return [V(x, W.h(x, -d), -d), [u / 20, d / 20], w ? [0.9, 0.96, 1] : Math.abs(x) > 20 ? [0.9, 0.94, 1] : [1, 1, 1]];
      },
      snowM(9),
    );
    for (const s of [-1, 1]) {
      // Kante blau, Banden auf dem Deck
      grid(
        Math.ceil((L + 66) / 3),
        2,
        (i, j) => {
          const d = i * 3 - 52;
          return [V(s * (HP.X - 0.03 + j * 0.22), W.h(s * (HP.X + 0.1), -d) + 0.03 - (1 - j) * 0.02, -d)];
        },
        stoff({ color: 0x1c52e8, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }),
      );
      grid(
        Math.ceil((L + 66) / 3),
        2,
        (i, j) => {
          const d = i * 3 - 52,
            x = s * 11.6;
          return [V(x, W.h(x, -d) + j * 0.9 - 0.05, -d), [(-s * d) / 20, j]];
        },
        bandeM(),
      );
    }
    const r = mkRng(21),
      f = [];
    for (let i = 0; i < 520; i++) {
      const d = mix(-10, L + 25, r()),
        s = r() < 0.5 ? -1 : 1,
        x = s * (12.3 + r() * 5);
      f.push([x, W.h(x, -d), -d, 0.95 + r() * 0.2, 0]);
    }
    crowd(f);
    arch(0, W.h(11, -L - 14), -L - 14, 22, 'ZIEL', 0xe4222d);
    // Masten mit Fahnen in den Teamfarben
    for (let d = 0; d <= L; d += 36)
      for (const s of [-1, 1]) {
        const x = s * 13.4,
          h = W.h(x, -d),
          p = box(0.09, 4.4, 0.09, mat(0xe8edf5)),
          q = box(0.04, 2.6, 0.75, mat([0xe4222d, 0x1c52e8, 0xf6c21c][(d / 36) % 3]));
        p.position.set(x, h + 2.2, -d);
        q.position.set(x, h + 3, -d - 0.42);
        W.g.add(p, q);
      }
    const t = [];
    for (let i = 0; i < 4000 && t.length < 1300; i++) {
      const d = r() * (L + 330) - 45,
        s = r() < 0.5 ? -1 : 1,
        x = s * (21 + Math.pow(r(), 1.7) * 240);
      if (fbm(d * 0.02 + s * 9, Math.abs(x) * 0.03) < 0.42) continue;
      t.push([x, W.h(x, -d) - 0.3, -d, 0.8 + r() * 1.1, 0, 0.9 + r() * 0.5]);
    }
    inst(treeG, t);
  },
  reset() {
    frei(actor);
    actor = this.mk();
    S.add(actor);
    this.lf = 1;
    this.erg = [];
    this.prot = [];
    this.lauf();
  },
  // Beginn eines Laufs, oben an der linken Kante
  lauf() {
    Object.assign(this, {
      ph: 'start',
      t: 0,
      d: 0,
      c: -HP.C,
      sd: -1,
      p: 0.45,
      pk: 0,
      nr: 0,
      gem: {},
      mal: 0,
      q: 0,
      v: 0,
      h: 0,
      dr: [],
      dt: 0,
      sp: 0,
      fl: 0,
      gr: 0,
      grz: 0,
      fall: 0,
      wa: 0,
      fertig: 0,
      wz: zug.n,
    });
    actor.to(PO.stand, 1);
    this.setze(0);
    camSnap = true;
  },
  go() {
    say('Tippen zum Losfahren', 2.4);
    $('msg').style.color = '';
  },
  // Nächste Wand: Energie erhalten, dadurch unten schnell und an der Kante langsam. Bahn im Voraus gerechnet
  strecke() {
    const a = 3.6 + this.p * 3.4,
      o = (this.bahn = []);
    let c = -HP.C,
      n = 0;
    while (c < HP.C && n++ < 1200) {
      if (n % 2) o.push(c);
      const y = hpQ(c).y;
      c += (Math.sqrt(a * a + 1.25 * G * (HP.H - y)) / 120) * 1;
    }
    this.D = n / 120;
    this.t = 0;
    this.q = -1;
    this.art = null;
    this.ph = 'wand';
  },
  w() {
    return 5 + this.p * 1.6;
  },
  // r: l, r Spin; u, d Salto
  wisch(r) {
    if (this.ph === 'wand' && this.q < 0) {
      const b = this.D - this.t;
      if (b > 0.75) return;
      this.q = clamp(1.2 - Math.abs(b - 0.1) / (0.28 + this.hilfe()), 0.25, 1);
      this.art = r;
      tone(this.q > 0.85 ? 900 : 420, 0.1, 0.18);
    } else if (this.ph === 'luft' && this.dr.length < (this.mx || 4)) {
      this.dr.push(r);
      tone(560 + this.dr.length * 120, 0.07, 0.1, 'triangle');
    }
  },
  finger() {
    for (const k of ['l', 'r', 'u', 'd'])
      if (P[k]) {
        P[k] = 0;
        this.wisch(k);
      }
    // Ein Wisch je Berührung, auch wenn er kürzer als ein Bild dauert
    const x = zug.x - zug.x0,
      y = zug.y - zug.y0;
    if (this.wz !== zug.n && (zug.an || zug.los) && Math.hypot(x, y) > 32 / save.reg.wisch) {
      this.wz = zug.n;
      this.wisch(Math.abs(x) > Math.abs(y) ? (x < 0 ? 'l' : 'r') : y < 0 ? 'u' : 'd');
    }
    if (!zug.an) zug.los = 0;
  },
  // Restzeit der laufenden Drehungen
  rest() {
    let s = -this.dt;
    for (const r of this.dr) s += /[lr]/.test(r) ? DREH.s : DREH.f;
    return Math.max(0, s);
  },
  step(dt) {
    const A = P.a;
    P.a = 0;
    this.t += dt;
    const e = 1 - Math.exp(-10 * dt);
    if (this.ph === 'start') {
      actor.to(this.steh, e);
      if ((A || this.t > 10) && this.t > 0.3) {
        this.wz = zug.n;
        this.strecke();
        this.sd = 1;
        tone(500, 0.1, 0.2);
      }
      zug.los = 0;
      return;
    }
    this.finger();
    if (this.ph === 'wand') {
      const f = Math.min(this.t * 60, this.bahn.length - 1.01),
        i = f | 0,
        b = this.D - this.t;
      this.c = this.sd * mix(this.bahn[i], this.bahn[i + 1], f - i);
      this.d += this.w() * dt;
      this.fall = Math.max(0, this.fall - dt);
      this.wa = Math.max(0, this.wa - dt);
      actor.to(this.fall > 0 ? PO.fall : b < 0.28 ? this.streck : this.fahr, e);
      if (Math.random() < 0.5 && !(b < 0.1)) puff(actor.position, 0, 0.8, 0, 1, 1);
      if (b <= 0) this.ab();
    } else if (this.ph === 'luft') {
      this.d += this.w() * dt;
      this.dreh(dt);
      if (!this.zlu && this.h > 3.4 && this.t > this.T * 0.42) {
        this.zlu = 1;
        lupe(0.6, 0.42);
      }
      // Grab: Finger liegt nach dem Wisch weiter auf
      const gr = (zug.an && this.t > 0.18) || K.a;
      this.gr = mix(this.gr, gr ? 1 : 0, 1 - Math.exp(-12 * dt));
      if (gr && this.t < this.T - 0.1) this.grz += dt;
      actor.to(this.gr > 0.4 ? this.griff : this.T - this.t < 0.3 ? this.streck : this.luft, e);
      if (this.t >= this.T) this.landen(gr);
    } else if (this.ph === 'aus') {
      this.c *= Math.exp(-1.1 * dt);
      this.v = Math.max(0, this.v - 2.6 * dt);
      this.d += this.v * dt;
      actor.to(this.t > 1 && this.mal > 55 ? PO.cheer : this.steh, e);
      if (this.t > 4 && !this.fertig) {
        this.fertig = 1;
        if (this.lf === 1) {
          this.lf = 2;
          this.fertig = 0;
          this.lauf();
          say('2. Lauf', 1.6);
        } else finish(Math.max(...this.erg));
      }
    }
    this.setze(dt);
  },
  steh: pose({ torso: -0.12, head: 0.1, arL: 0.35, arR: 0.35, arZ: 0.55, el: 0.3, th: 0.35, sh: -0.6, outL: 0.3, outR: 0.3 }),
  fahr: pose({ torso: -0.4, head: 0.25, arL: 0.6, arR: 0.6, arZ: 0.85, el: 0.3, th: 0.95, sh: -1.45, outL: 0.36, outR: 0.36 }),
  streck: pose({ torso: -0.15, head: 0.1, arL: 0.9, arR: 0.9, arZ: 1.0, el: 0.2, th: 0.4, sh: -0.7, outL: 0.33, outR: 0.33 }),
  luft: pose({ torso: -0.55, head: 0.35, arL: 0.8, arR: 0.8, arZ: 0.7, el: 0.6, th: 1.25, sh: -1.75, outL: 0.36, outR: 0.36 }),
  griff: pose({ torso: -0.95, head: 0.6, arL: 0.55, arR: 2.5, arZ: 0.42, el: 0.05, th: 1.6, sh: -2.15, outL: 0.36, outR: 0.36 }),
  // Absprung an der Kante
  ab() {
    const q = this.q < 0 ? 0.35 : this.q;
    this.h = (1.5 + this.p * 3.6) * mix(0.6, 1.08, q) * gx.k;
    this.T = 2 * Math.sqrt((2 * this.h) / G);
    this.ph = 'luft';
    this.t = 0;
    this.dt = 0;
    this.dr = this.art ? [this.art] : [];
    this.sp = this.fl = this.fe = this.da = 0;
    this.gr = this.grz = 0;
    this.gq = q;
    this.zlu = 0;
    this.nr++;
    puff(actor.position, 0, 3, 0, 18, 2);
    burst(700, 0.25, 0.4);
    if (this.q > 0.85) {
      merke('pi_perfekt');
      say('Perfekt!', 0.6);
    }
  },
  dreh(dt) {
    if (!this.dr.length) return;
    // Der Reihe nach drehen; dt zählt die Zeit in der laufenden Drehung
    this.dt += dt;
    let i = this.fe;
    const r = this.dr[i];
    if (!r) {
      this.dt = this.dr.reduce((s, q) => s + (/[lr]/.test(q) ? DREH.s : DREH.f), 0);
      return;
    }
    const D = /[lr]/.test(r) ? DREH.s : DREH.f,
      g = (dt / D) * 2 * PI;
    if (r === 'l') this.sp += g;
    else if (r === 'r') this.sp -= g;
    else this.fl += r === 'u' ? g : -g;
    this.da = (this.da || 0) + dt;
    if (this.da >= D) {
      this.da = 0;
      this.fe++;
      this.sp = Math.round(this.sp / 2 / PI) * 2 * PI;
      this.fl = Math.round(this.fl / 2 / PI) * 2 * PI;
      tone(700 + this.fe * 130, 0.08, 0.1, 'triangle');
    }
  },
  name() {
    const d = this.dr.slice(0, this.fe),
      s = d.filter((r) => /[lr]/.test(r)).length,
      f = d.length - s,
      z = ['', '', 'Doppel-', 'Dreifach-', 'Vierfach-', 'Fünffach-', 'Sechsfach-'];
    let n;
    if (s && f) n = `Cork ${(s + f) * 360}`;
    else if (s) n = `${d[0] === 'l' ? 'Frontside' : 'Backside'} ${s * 360}`;
    else if (f) n = z[f] + (d[0] === 'u' ? 'Backflip' : 'Frontflip');
    else n = 'Air';
    if (this.grz > 0.3) n += ' mit Grab';
    return { n, s, f };
  },
  landen(gr) {
    const lauft = this.dr[this.fe],
      D = lauft && (/[lr]/.test(lauft) ? DREH.s : DREH.f),
      // Fehlender Anteil der angefangenen Drehung. Kaum begonnen oder fast fertig ist beides noch gut
      o = lauft ? Math.min(this.da || 0, D - (this.da || 0)) / D : 0,
      h = this.hilfe(),
      fast = lauft && D - (this.da || 0) < this.da;
    this.da = 0;
    if (fast) this.fe++;
    let g = o < 0.1 + h ? 2 : o < 0.24 + h ? 1 : 0;
    if (gr && g === 2) g = 1;
    const { n, s, f } = this.name(),
      alt = this.gem[n];
    let p =
      this.h * 1.15 +
      [0, 4.5, 11, 18, 26, 34, 42][s] +
      [0, 5.5, 13, 21, 30, 39, 48][f] +
      (s && f ? 3 : 0) +
      Math.min(this.grz, 1.2) * 3.4;
    if (alt) p *= 0.5;
    p = g === 2 ? p : g === 1 ? p * 0.55 : 0;
    if (g) this.gem[n] = 1;
    this.mal += p;
    if (g === 2) this.saub = (this.saub || 0) + 1;
    (this.prot ??= []).push([
      [this.nachLandung ? 'Sprung' : 'Lauf', this.nachLandung ? `${this.lf}.` : `${this.lf}. / ${this.nr}.`],
      ['Trick', n + (alt ? ' (wiederholt)' : '')],
      ['Absprung', Math.round(this.gq * 100) + ' %'],
      ['Höhe', de(this.nachLandung ? this.hm : this.h, 1) + ' m'],
      ['Landung', ['Sturz', 'wacklig', 'sauber'][g]],
      ['Punkte', de(p, 1)],
    ]);
    const c = $('msg').style;
    if (!g) {
      say('Sturz!', 1.2);
      c.color = '#ffd0d0';
      this.fall = 1.3;
      this.p = 0.2;
      groan();
      buzz([60, 40, 80]);
      puff(actor.position, 0, 3, 0, 40, 4);
      burst(260, 0.5, 0.7, 'lowpass');
    } else {
      merke('pi_land');
      say(`${n}  +${de(p, 1)}${alt ? ' (wiederholt)' : ''}`, 1.5);
      c.color = g === 2 ? '#8dffb8' : '#ffe9a8';
      this.p = clamp(this.p + (g === 2 ? 0.05 + 0.13 * this.gq : -0.12), 0.15, 1);
      if (g === 1) this.wa = 0.6;
      if (p > 13) {
        W.excite = 1;
        burst(1100, 1.2, 0.3, 'bandpass', 0.2);
      } else W.excite = 0.4;
      puff(actor.position, 0, 2, 0, 14, 2);
      burst(180, 0.2, 0.5, 'lowpass');
      buzz(30);
    }
    this.sp = this.fl = 0;
    this.gr = 0;
    if (this.nachLandung) {
      this.nachLandung(p);
      return;
    }
    this.sd = -this.sd;
    if (this.nr >= HP.N) {
      this.ph = 'aus';
      this.t = 0;
      this.v = this.w() + 4;
      this.erg.push(Math.round(this.mal * 10) / 10);
      setTimeout(() => mode === 'run' && this.ph === 'aus' && say(`${this.lf}. Lauf: ${de(this.mal, 1)} Punkte`, 2.4), 1300);
      cheer();
    } else this.strecke();
  },
  // Lage aus Wandnormale und Fahrtrichtung, Drehungen um den Schwerpunkt
  setze(dt) {
    const f = W.by(this.d),
      w = this.w(),
      n = V(),
      v = V(),
      o = V();
    let kipp = 0;
    if (this.ph === 'luft') {
      const s = -this.sd, // sd zeigt noch auf die Wand, an der abgesprungen wurde
        t = this.t,
        z = Math.sin((t / this.T) * PI),
        q = hpQ(HP.C * this.sd);
      o.set(q.x + s * 0.55 * z, f + HP.H + Math.sqrt(2 * G * this.h) * t - (G * t * t) / 2, -this.d);
      n.set(q.nx, q.ny + z * 1.7, 0).normalize();
      v.set(0, (Math.sqrt(2 * G * this.h) - G * t) * 0.9, -w);
    } else {
      const q = hpQ(this.c);
      o.set(q.x, f + q.y, -this.d);
      n.set(q.nx, q.ny, 0);
      if (this.ph === 'wand') {
        const sp = 8;
        v.set(q.ny * this.sd * sp, -q.nx * this.sd * sp - HP.st * w, -w);
        kipp = this.wa ? Math.sin(this.t * 22) * this.wa * 0.35 : 0;
      } else v.set(0, -HP.st, -1);
      if (this.ph === 'start') {
        // Oben auf dem Deck, Blick in die Pipe
        o.set(-HP.X - 0.55, f + HP.H, -this.d);
        n.set(0, 1, 0);
        v.set(1, 0, -0.35);
      }
    }
    this.lage(o, n, v, dt, kipp);
  },
  lage(o, n, v, dt, kipp) {
    v.addScaledVector(n, -v.dot(n)).normalize();
    const x = V().crossVectors(v, n).normalize(),
      m = M4.makeBasis(x, n, v.clone().negate());
    const z = hpZ.setFromRotationMatrix(m);
    if (this.ph !== 'luft' && dt) actor.quaternion.slerp(z, 1 - Math.exp(-16 * dt));
    else if (this.ph === 'luft' && this.t < 0.12 && !this.sp && !this.fl) actor.quaternion.slerp(z, 0.3);
    else {
      actor.quaternion.copy(z);
      if (this.sp) actor.quaternion.multiply(Q.setFromAxisAngle(hpY, this.sp));
      if (this.fl) actor.quaternion.multiply(Q.setFromAxisAngle(hpX, this.fl));
    }
    if (kipp || this.fall > 0)
      actor.quaternion.multiply(Q.setFromAxisAngle(hpA, kipp + (this.fall > 0 ? Math.min(1, this.fall * 2) * 1.3 : 0)));
    // Schwerpunkt bleibt auf der Flugbahn, das Brett dreht darum herum
    const k = this.ph === 'luft' ? 0.75 : 0;
    actor.position.copy(o);
    if (k) actor.position.addScaledVector(n, k).sub(hpV.set(0, k, 0).applyQuaternion(actor.quaternion));
  },
  cam(dt) {
    const f = W.by(this.d),
      a = actor.position,
      hoch = C.aspect < 1,
      p = V(a.x * 0.42, f + 4.4 + Math.max(0, a.y - f - 4) * 0.55, -this.d + (hoch ? 9.5 : 7.6)),
      l = V(a.x * 0.72, mix(f + 1.6, a.y + 0.4, 0.72), -this.d - 2.5),
      e = camSnap ? 1 : 1 - Math.exp(-6 * dt);
    this.co ??= V();
    this.cl ??= V();
    // Fahrt gleich mitnehmen, nur die Schwenks dämpfen
    const g = V(0, f, -this.d);
    this.co.lerp(p.sub(g), e);
    this.cl.lerp(l.sub(g), e);
    C.position.copy(g).add(this.co);
    C.up.set(0, 1, 0);
    C.lookAt(g.clone().add(this.cl));
    camSnap = false;
    fov(hoch ? 58 : 50, dt);
  },
  spd() {
    return this.ph === 'start' ? 0 : this.ph === 'aus' ? this.v : 11;
  },
  hud() {
    const b = this.D - this.t;
    if (this.ph === 'wand' && b < 1.1 && !this.fall)
      meter(this.q >= 0 ? 'Drin!' : b < 0.24 ? 'Jetzt wischen!' : 'Bereit machen …', 1 - b / 1.1, 0.8, 1);
    else if (this.ph === 'luft') {
      // Nadel: Zeit bis zur Landung. Grün: ab hier ist die Drehung fertig
      const z = (this.t + this.rest()) / this.T,
        noch = this.T - this.t - this.rest();
      meter(
        z > 1
          ? 'Wird knapp!'
          : noch > DREH.s + 0.08
            ? 'Noch eine Drehung drin'
            : this.gr > 0.4
              ? 'Grab! Rechtzeitig loslassen'
              : 'Finger liegen lassen: Grab',
        this.t / this.T,
        Math.min(1, z),
        1,
      );
    } else meter();
    return [
      de(this.mal, 1),
      this.ph === 'aus'
        ? `${this.lf}. Lauf beendet`
        : `${this.lf}. Lauf, Sprung ${Math.min(HP.N, this.nr + (this.ph === 'luft' ? 0 : 1))} von ${HP.N}`,
      Math.round(this.p * 100) + ' %',
      this.lf === 2 ? `1. Lauf ${de(this.erg[0], 1)}` : `Zu schlagen ${de(rivals[0].v, 1)}`,
    ];
  },
  bot() {
    if (this.ph === 'start') {
      if (this.t > 0.6) P.a = 1;
    } else if (this.ph === 'wand') {
      if (this.q < 0 && this.D - this.t < 0.11) this.wisch('lurdlu'[this.nr]);
    } else if (this.ph === 'luft') {
      const n = this.T - this.t - this.rest(),
        r = this.art || 'l',
        D = /[lr]/.test(r) ? DREH.s : DREH.f;
      if (n > D + 0.03 && this.t > 0.1) this.wisch(r);
      K.a = n < D && n > 0 && this.T - this.t > 0.2 ? 1 : 0;
    }
  },
};
const hpZ = new T.Quaternion(),
  hpX = V(1, 0, 0),
  hpY = V(0, 1, 0),
  hpA = V(0, 0, 1),
  hpV = V();
