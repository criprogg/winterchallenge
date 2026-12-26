/* 3 – Viererbob */
EV.bob = {
  n: 'Viererbob',
  lb: ['Zeit', 'Tempo'],
  iso: 0,
  PL: 50,
  cd: 0.00024, // Luftwiderstand: schwer und schlank
  last: 0.016, // Reibung der Kufen, wächst mit der Fliehkraft
  mk: () => bobsled(),
  mapPts() {
    return this.p
      .slice(0, this.L)
      .filter((_, i) => i % 5 === 0)
      .map((q) => [q.x, -q.z]);
  },
  // Lenken gibt eine Lage vor, der Schlitten gleitet weich dorthin, ohne überzuschwingen
  ruhe: 1, // Dämpfung: 1 schwingt nicht über
  straff: 1.1, // so schnell setzt der Schlitten die Lenkung um
  zw: 0.5, // so weit (Bogenmaß) setzt voller Einschlag den Schlitten seitlich
  aus: 0.6, // so weit trägt es ihn in Kurven ohne Lenken hinaus
  sanft: 0.4, // ab dieser Fliehkraft (g) trägt es ihn spürbar hinaus
  neben: 1.5, // Bremse abseits der ruhigen Höhe: Umweg und schräg laufende Kufen
  quer: 0.2, // Tempoverlust durch Pendeln
  lk: 0.05, // Tempoverlust durch Lenken
  par: 44.4,
  streu: 0.7,
  sp: [0.497, 0.769],
  unit: 't',
  // Start: Stellen auf der Anschubstrecke, an denen getippt wird, und wer dann einsteigt
  takt: [0.62, 0.74, 0.86, 0.97],
  wer: ['Pilot', 'Anschieber', 'Anschieber', 'Bremser'],
  desc: 'Vier Mann schieben an und springen nacheinander auf. In jeder Kurve trägt es den Bob nach außen die Wand hinauf. Wer im richtigen Moment und im richtigen Maß hineinlenkt, fährt schneller.',
  keys: [
    ['Start', 'Viermal tippen: Pilot, zwei Anschieber, Bremser. Jedes Mal, wenn die Nadel im grünen Feld ist'],
    ['◀ ▶', 'In die Kurve lenken: Rechtskurve rechts halten, Linkskurve links. Am Ausgang loslassen'],
    ['Tipp', 'Außen auf der Taste lenkst du stark, innen sanft. Zu viel ist auch langsam'],
  ],
  pad: ['l', 'r', 'a'],
  lab: { l: '◀', r: '▶', a: 'Jetzt!' },
  tippen: 1,
  neig: 1,
  laut() {
    return {
      rumpel: this.ph === 'push' ? 0.12 : 0.15 + this.v * 0.022,
      kante: this.ph === 'push' ? 0.1 : 0.06 + Math.abs(this.fv) * 0.12 + 0.5 * (this.schab || 0),
    };
  },
  tasten() {
    return this.ph === 'push' ? 'a' : 'lr';
  },
  RR: 2.3,
  uebergang: 12, // weiche Ein- und Ausfahrten
  weit: 120, // Radius sanfter Kurven in Metern
  // Kamera: Anteil der Neigung, den das Bild mitkippt, Tempo dafür, Blick voraus in Metern, Weitwinkel je m/s
  ruhig: { kipp: 0.5, folgt: 5, vor: 9, weit: 0.6, mit: 0.8 },
  hint: 0.9, // die Kamera bleibt um so viel weiter zurück
  // bahn: Länge in Metern, kleinster Radius, danach die Fahrtrichtung in Grad nach jeder Kurve
  segmente() {
    const [lang, rmin, ...ri] = this.bahn;
    let vor = 0;
    const ku = ri.map((r) => {
      const w = r - vor,
        // Große Winkel eng, kleine weit: Die lassen den Schlitten fast unten
        rad = mix(this.weit, rmin, ss(15, 75, Math.abs(w)));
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
    // Halbe Länge der Übergänge zwischen Gerade und Kurve
    const ein = this.uebergang;
    const kap = (s) => {
      let k = 0;
      for (const [a, b, q] of bs) if (q) k += q * ss(a - ein, a + ein + 2, s) * (1 - ss(b - ein - 2, b + ein, s));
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
      v = Math.min(40, Math.sqrt(Math.max(30, v * v + 2 * (G * gr(i) - 0.35 - this.cd * v * v))));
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
          return [pt(f, a, Rr - 0.05), [(-s * i) / 7.5, 1 - j]];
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
      return (
        h -
        1.7 +
        Math.min(o, 8) * 0.12 +
        (fbm(x * 0.05, z * 0.05) - 0.3) * Math.min(o / 20, 1) * 9 +
        Math.min(o, 130) ** 2 * 0.0007 +
        Math.max(0, o - 130) * 0.04
      );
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
    this.bauten(lim, pt, near, N);
    const r = mkRng(3),
      t = [];
    for (let i = 0; i < 4200 && t.length < 1300; i++) {
      const X = x0 + r() * nx * cs,
        Z = z0 - r() * nz * cs;
      const m = near(X, Z)[1];
      if (m < 12 || r() < ss(40, 260, m) * 0.6) continue;
      if (this.belegt.some(([p, q, b]) => Math.hypot(p - X, q - Z) < b + 2)) continue;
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
  /* Bauten der Bahn: Dächer über den Kurven, Kurvenschilder, Starthaus, Steg und Lampen.
     lim, pt: Form der Rinne, near(x, z): Höhe und Abstand der Bahn */
  bauten(lim, pt, near, N) {
    const a = new Sammler(),
      li = new Sammler(),
      auf = (s, sd, h, ein = 0) => {
        // Punkt über der Bandenkante der Seite sd, h Meter höher, ein Meter zur Mitte hin
        const f = this.fr(s),
          e = pt(f, sd * lim(s, sd));
        e.addScaledVector(f.r, -sd * ein);
        e.y += h;
        return e;
      },
      viereck = (p, farbe) => {
        const g = new T.BufferGeometry();
        g.setAttribute(
          'position',
          new T.Float32BufferAttribute(
            [p[0], p[1], p[2], p[0], p[2], p[3]].flatMap((v) => [v.x, v.y, v.z]),
            3,
          ),
        );
        g.computeVertexNormals();
        a.dazu(g, farbe);
      },
      schilder = [];
    // Kurven suchen: zusammenhängende Stücke mit deutlicher Krümmung
    let nr = 0;
    for (let s = this.PL; s < this.L; s++) {
      const k = this.ka[s];
      if (Math.abs(k) < 0.008) continue;
      const sd = k > 0 ? -1 : 1;
      let e = s;
      while (e < N - 4 && this.ka[e] * k > 0 && Math.abs(this.ka[e]) >= 0.008) e++;
      nr++;
      schilder.push([s - 7, -sd, nr]);
      // Dach über der Außenwand: Stützen, Bretter, Schnee obenauf
      const st = 3,
        dach = [];
      for (let q = s + 1; q <= e - 1; q += st)
        dach.push([auf(q, sd, 0.2, -0.75), auf(q, sd, 2.0, -0.95), auf(q, sd, 2.35, 0.75)]);
      for (let i = 0; i + 1 < dach.length; i++) {
        const [u0, v0, w0] = dach[i],
          [u1, v1, w1] = dach[i + 1],
          o = V(0, 0.2, 0);
        viereck([v0, v1, w1, w0], i % 2 ? 0xb4794a : 0xa66c40);
        viereck([v0.clone().add(o), v1.clone().add(o), w1.clone().add(o), w0.clone().add(o)], 0xf6faff);
        // Vordere Kante mit Schneerand
        viereck([w0, w1, w1.clone().add(o), w0.clone().add(o)], 0xf6faff);
        // Rückwand aus Brettern, unten offen
        viereck([u0.clone().lerp(v0, 0.55), u1.clone().lerp(v1, 0.55), v1, v0], 0x8f5a35);
        if (i % 2 === 0) {
          const h = v0.y - u0.y + 2.2;
          a.kiste(0.16, h, 0.16, 0x7a4a2c, u0.x, v0.y - h / 2, u0.z);
        }
      }
      s = e;
    }
    // Kurvenschilder: ein Bild mit allen Nummern, ein Netz
    if (schilder.length) {
      const z = 5,
        zeilen = Math.ceil(schilder.length / z),
        bild = Object.assign(
          cv(z * 128, zeilen * 128, (g) => {
            schilder.forEach(([, , n], i) => {
              const x = (i % z) * 128,
                y = ((i / z) | 0) * 128;
              g.fillStyle = '#1d4fc4';
              g.fillRect(x, y, 128, 128);
              g.fillStyle = '#fff';
              g.fillRect(x + 7, y + 7, 114, 114);
              g.fillStyle = '#e2303a';
              g.fillRect(x + 7, y + 7, 114, 22);
              g.fillStyle = '#12235a';
              g.font = '800 92px "Saira Extra Condensed","Arial Narrow",Arial';
              g.textAlign = 'center';
              g.textBaseline = 'middle';
              g.fillText(n, x + 64, y + 80);
            });
          }),
          { eigen: 1 },
        ),
        P = [],
        U = [],
        X = [];
      schilder.forEach(([s, sd], i) => {
        const f = this.fr(Math.max(this.PL, s)),
          e = pt(f, sd * lim(Math.max(this.PL, s), sd)).addScaledVector(f.r, sd * 0.8),
          q = i * 4,
          u = (i % z) / z,
          v = 1 - ((i / z) | 0) / zeilen;
        a.kiste(0.09, 3.4, 0.09, 0x6f7fa6, e.x, e.y + 0.1, e.z);
        for (const [x, y, uu, vv] of [
          [-0.62, 1.2, 0, 1],
          [0.62, 1.2, 1, 1],
          [0.62, 2.44, 1, 0],
          [-0.62, 2.44, 0, 0],
        ]) {
          const p = e.clone().addScaledVector(f.r, x);
          P.push(p.x, e.y + y, p.z);
          U.push(u + (uu * 0.98 + 0.01) / z, v - (vv * 0.98 + 0.01) / zeilen);
        }
        X.push(q, q + 1, q + 2, q, q + 2, q + 3);
      });
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
      g.setIndex(X);
      g.computeVertexNormals();
      W.g.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: bild, side: T.DoubleSide })));
    }
    // Lampen auf der anderen Seite, abends und bei Schneefall an
    const an = SKYN !== 'tag' && SKYN !== 'gold';
    for (let s = this.PL + 8; s < this.L; s += 26) {
      const sd = this.ka[s] > 0 ? 1 : -1,
        p = auf(s, sd, 0, -0.9),
        f = this.fr(s);
      a.kiste(0.1, 5.2, 0.1, 0x5d6a8c, p.x, p.y + 1.4, p.z);
      const q = p.clone().addScaledVector(f.r, -sd * 0.6);
      (an ? li : a).kiste(0.7, 0.14, 0.7, an ? 0xfff1c4 : 0xdfe6f2, q.x, p.y + 4, q.z);
    }
    // Starthaus über der Anschubstrecke, seitlich ein langer Vorbau
    {
      const f = this.fr(2),
        w = -this.psi[2],
        m = stelle(f.p.x, f.p.y, f.p.z, w);
      for (const s of [-1, 1]) {
        a.kiste(0.5, 7, 12, 0xe8edf5, s * 3.6, 1.5, 5, m);
        a.kiste(0.55, 1.1, 12.1, 0x1d4fc4, s * 3.6, 4.2, 5, m);
      }
      a.kiste(9.4, 0.5, 14, 0x5d6a8c, 0, 5.1, 5, m);
      a.kiste(9.8, 0.6, 14.4, 0xf6faff, 0, 5.6, 5, m);
      a.kiste(8, 9, 0.5, 0xc9d3e4, 0, 1, 11, m);
      a.kiste(8.6, 0.8, 0.3, 0xe2303a, 0, 4.4, -1.9, m);
      for (let i = -3; i <= 3; i += 2) li.kiste(1.1, 0.12, 0.5, 0xfff1c4, i, 4.8, 0, m);
    }
    a.netz();
    li.netz(leuchtM);
    // Häuser und Felsen im Gelände
    this.belegt = verstreue(
      (r) => {
        const s = 20 + r() * (this.L - 20),
          f = this.fr(s),
          sd = r() < 0.5 ? -1 : 1,
          o = 14 + Math.pow(r(), 1.2) * 70,
          x = f.p.x + f.r.x * sd * o,
          z = f.p.z + f.r.z * sd * o,
          m = near(x, z)[1];
        return [x, z, m - 6, Math.atan2(f.p.x - x, f.p.z - z)];
      },
      this.gh,
      { haeuser: 0.9, felsen: 0.8 },
    );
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
      tn: 0,
      kip: 0,
      zlu: 0,
      rt: 0,
      pen: 0,
      done: 0,
      si: 0,
      fall: 0,
      hit: 0,
      t: 0,
      st: 0,
    });
    actor.run.forEach((a) => (a.visible = true));
    this.sitzen(0);
    this.place();
  },
  go() {
    say(this.wer[0] === 'Pilot' ? 'Einer nach dem anderen: tippen!' : 'Im Takt tippen!', 2.2);
    $('msg').style.color = '';
  },
  step(dt) {
    this.t += dt;
    const l = P.l,
      r = P.r,
      A = P.a;
    P.l = P.r = P.a = 0;
    if (this.ph === 'push') {
      // Die Mannschaft läuft von selbst an. Je Takt zählt, wie genau man die Stelle trifft
      const x = this.s / this.PL,
        z = this.takt[this.tn];
      if (z != null) {
        const w = 0.05 * gx.n,
          tipp = l || r || A;
        // Verpasst oder getippt: Weiter zum Nächsten
        if ((tipp && x > z - 0.09) || x > z + w + 0.03) {
          const q = tipp ? clamp(1.25 - Math.abs(x - z) / w, 0, 1) : 0;
          this.au = Math.max(0, this.au) + q / this.takt.length;
          this.tn++;
          this.sitzen(this.tn);
          // Ein guter Takt schiebt, ein schlechter bremst
          this.v += 0.55 * q - 0.2;
          if (tipp) {
            burst(q > 0.6 ? 900 : 420, 0.12, 0.28);
            buzz(q > 0.6 ? 30 : 12);
          }
        }
      }
      this.v = Math.max(1.6, this.v + (3.4 * gx.k * (1 - this.v / (11 * gx.k ** 2)) + G * this.gr(this.s) - 0.55) * dt);
      this.s += this.v * dt;
      this.rt += this.v * dt * 2.1;
      const c = Math.sin(this.rt);
      this.figur(dt);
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
        this.au = Math.max(0, this.au);
        this.v0 = this.v;
        runT0();
        this.sitzen(4);
        say(`Start ${de(this.v * 3.6, 0)} km/h`, 1.2);
      }
      this.place();
      return;
    }
    const f = this.fr(this.s);
    // Umgekippt rutscht der Schlitten auf der Seite weiter und lässt sich nicht lenken
    const liegt = this.kip > 0;
    this.kip -= dt;
    this.st = mix(this.st, this.done || liegt ? 0 : K.r - K.l, 1 - Math.exp(-12 * dt));
    this.fv += this.seitlich(this.f, this.fv, this.st, f.k, this.v, liegt) * dt;
    this.f += this.fv * dt;
    const e = Math.abs(this.f - f.i);
    let a =
      G * this.gr(this.s) -
      // Je stärker die Fliehkraft auf die Kufen drückt, desto mehr Reibung
      (0.05 + this.last * Math.hypot(1, (this.v * this.v * f.k) / G)) * gx.m -
      this.cd * gx.a * this.v * this.v -
      this.quer * gx.t * Math.min(this.fv * this.fv, 6) -
      this.neben * gx.t * Math.min(e, 1.1) -
      // Lenken stellt die Kufen quer
      this.lk * Math.abs(this.st);
    const lm = this.lim(this.s, Math.sign(this.f)) - 0.16;
    if (Math.abs(this.f) > lm) {
      const im = Math.abs(this.fv);
      this.f = Math.sign(this.f) * lm;
      if (im > 2.7 && this.v > 17 && !liegt && !this.done) {
        // So hart an den Rand: Der Schlitten kippt um
        this.kip = 1.7;
        this.kis = Math.sign(this.f);
        this.v *= 0.85;
        this.hit = 0.6;
        burst(150, 0.7, 0.9, 'lowpass');
        say('Umgekippt!', 1.2);
        groan();
        buzz(160, 1);
        $('msg').style.color = '#ffd0d0';
        puff(actor.position, 0, 2.5, 0, 40, 4);
      } else if (im > 1.2 && !liegt) {
        this.v *= 1 - Math.min(0.28, im * 0.045);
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
    // Schräg laufende Kufen schaben: Eis spritzt, das Handy brummt. Auf der ruhigen Bahn ist es still
    this.schab = this.done ? 0 : ss(0.35, 0.9, e);
    if (this.schab > 0.1 && Math.random() < this.schab * 0.5) puff(actor.position, Math.sign(this.f - f.i) * 1.5, 1, 0, 1, 1.4);
    if ((this.bz = (this.bz || 0) - dt) < 0 && this.schab > 0.4) {
      this.bz = 0.16;
      buzz(18, this.schab * 0.45);
    }
    if (this.done) a -= 5;
    if (liegt) {
      a -= 3;
      if (Math.random() < 0.5) puff(actor.position, 0, 1.2, 0, 2, 2);
    }
    this.v = Math.max(this.done ? 0 : 6, this.v + a * dt);
    this.s += this.v * dt;
    this.hit -= dt;
    this.figur(dt);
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
  // Nach dem Einsteigen duckt sich die Mannschaft, nur der Pilot schaut über die Haube
  figur(dt) {
    actor.crew.children.forEach((c, i) => {
      if (i) c.position.y = mix(c.position.y, this.ph === 'push' ? 0 : -0.13, 1 - Math.exp(-3 * dt));
    });
  },
  // n Mann sitzen im Schlitten, der Rest läuft noch
  sitzen(n) {
    actor.run.forEach((a, i) => (a.visible = i >= n));
    actor.crew.children.forEach((c, i) => (c.visible = i < n));
  },
  place() {
    const f = this.fr(this.s),
      n = f.r.clone().multiplyScalar(-Math.sin(this.f)).addScaledVector(f.u, Math.cos(this.f)),
      pos = this.pt(f, this.f, this.RR - 0.02),
      t = f.t
        .clone()
        .addScaledVector(f.r, clamp((this.fv * this.RR) / Math.max(this.v, 8) + this.st * 0.04, -0.4, 0.4) * Math.cos(this.f))
        .normalize(),
      x = V().crossVectors(t, n).normalize(),
      y = V().crossVectors(x, t);
    actor.position.copy(pos);
    actor.quaternion.setFromRotationMatrix(M4.makeBasis(x, y, t.clone().negate()));
    if (this.kip > 0) actor.rotateZ(this.kis * 1.45 * ss(0, 0.35, this.kip) * ss(1.7, 1.45, this.kip));
    this.nrm = y;
    this.tan = f.t;
  },
  cam(dt) {
    const q = this.ruhig,
      k = camSnap ? 1 : 1 - Math.exp(-q.folgt * dt);
    this.cn ??= V(0, 1, 0);
    if (camSnap) this.cn.copy(this.nrm);
    this.cn.lerp(
      this.nrm
        .clone()
        .multiplyScalar(q.kipp)
        .add(V(0, 1 - q.kipp, 0))
        .normalize(),
      k,
    );
    const b = this.fr(Math.max(0, this.s - (this.ph === 'push' ? 5.6 + this.hint : 4.2 + this.hint))),
      bp = this.pt(
        b,
        (this.kf = camSnap ? this.f * q.mit : mix(this.kf || 0, this.f * q.mit, 1 - Math.exp(-7 * dt))),
        this.RR,
      ).addScaledVector(this.cn, this.ph === 'push' ? 2.2 : 1.65 + this.hint * 0.6);
    if (this.ph === 'push') bp.addScaledVector(b.r, 1.2);
    camP.copy(bp);
    C.position.copy(bp);
    C.up.copy(this.cn);
    const h = this.fr(this.s + q.vor);
    C.lookAt(h.p.clone().lerp(actor.position, 0.35).addScaledVector(this.cn, 0.7));
    if (this.hit > 0) {
      C.rotation.z += Math.sin(this.t * 70) * 0.02;
    }
    camSnap = false;
    fov(60 + this.v * q.weit, dt);
  },
  spd() {
    return this.v * 1.2;
  },
  hud() {
    if (this.ph === 'push') {
      const z = this.takt[this.tn],
        w = 0.05 * gx.n,
        // Die Nadel läuft über den Teil der Strecke, auf dem getippt wird
        von = this.takt[0] - 0.32,
        u = (x) => (x - von) / (1.05 - von);
      z == null ? meter('Alle drin', 1, 0, 0) : meter(this.wer[this.tn], u(this.s / this.PL), u(z - w), u(z + w));
    } else if (!this.done && ueb) meter('Ideallinie', 0.5 + (this.f - this.fr(this.s).i) / 2.2, 0.4, 0.6);
    else meter();
    return [
      fmt(this.ph === 'push' ? 0 : runT),
      this.ph === 'push' ? `Noch ${Math.max(0, Math.round(this.PL - this.s))} m` : '',
      Math.round(this.v * 3.6) + ' km/h',
      `Zu schlagen ${fmt(rivals[0].v)}`,
    ];
  },
  // Beschleunigung quer zur Rinne aus Schwerkraft, Fliehkraft und Lenken
  seitlich(f, fv, st, k, v, liegt) {
    const a = (this.straff * (-G * Math.sin(f) - v * v * k * Math.cos(f))) / this.RR;
    if (liegt) return a - fv * 3;
    // w2: wie straff die Rinne den Schlitten führt. Lenkung und Dämpfung wachsen mit, so fühlt er sich überall gleich an
    const q = (v * v * k) / G,
      w2 = (this.straff * G * Math.hypot(1, q)) / this.RR;
    return a + w2 * (st * this.zw - this.trage(q)) - 2 * this.ruhe * Math.sqrt(w2) * fv;
  },
  // Wächst weich mit der Fliehkraft q, damit kleine Knicke den Schlitten nicht zur Seite stoßen
  trage(q) {
    return (this.aus * q) / Math.hypot(this.sanft, q);
  },
  // Gewünschter Einschlag, wenn er erst nach r Sekunden wirkt: den Schlitten vorausrechnen, dann das Pendeln bremsen
  lenke(r, fehler = 0) {
    let { f, fv, st, s } = this;
    const v = this.v,
      ziel = K.r - K.l,
      h = 1 / 60;
    for (let t = 0; t < r; t += h) {
      const k = this.fr(s).k;
      st += (ziel - st) * 0.18;
      fv += this.seitlich(f, fv, st, k, v) * h;
      f += fv * h;
      s += v * h;
    }
    // In die Kurve lenken, so viel wie es den Schlitten hinausträgt, dazu den Fehler ausgleichen
    const p = this.fr(s + v * 0.24),
      q = (v * v * p.k) / G;
    return (p.i + Math.atan(q) + this.trage(q)) / this.zw + (p.i - f - fv * 0.14) * 1.6 + fehler * 0.3;
  },
  bot() {
    if (this.ph === 'push') {
      if (this.s / this.PL >= this.takt[this.tn]) P.a = 1;
      return;
    }
    const u = this.lenke(0.03);
    K.r = u > 0.2 ? Math.min(1, u) : 0;
    K.l = u < -0.2 ? Math.min(1, -u) : 0;
  },
};
