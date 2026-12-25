/* ───────── Kulissen: Bergkette und Tal je Landschaft, als Bild rund um die Strecke ───────── */
// Farben eines Gipfels: Licht, Schatten, Schnee im Licht, Schnee im Schatten
const FELS = {
  fern: ['#b9d4f0', '#93b7e0', '#e4f0fb', '#b6d1ee'],
  mitte: ['#7fa9d8', '#4c79b4', '#ffffff', '#a8c8ea'],
  nah: ['#4f82bd', '#2f5c98', '#e3effb', '#7fa9d8'],
  firn: ['#a9c6ea', '#6f97cc', '#ffffff', '#c2d9f3'],
  kalk: ['#a7b7cf', '#6d7fa6', '#ffffff', '#b2cbe9'],
  dolomit: ['#d8beb4', '#9a8aa6', '#ffffff', '#bdd0ea'],
  kaiser: ['#c4c8d8', '#7f8cb0', '#ffffff', '#b9cfec'],
  dolomitFern: ['#cfcbd9', '#a9b1d2', '#eef5fd', '#c4d6ee'],
  rot: ['#a9a0b4', '#6a6b96', '#ffffff', '#b0c8e8'],
};
/* ketten: [Anzahl, kleinste und größte Höhe, Breite, Farben, Form], von hinten nach vorn. Höhen in Rad über dem Horizont
   vor: Vorgebirge [Farbe, Höhe, Unruhe, Baumgröße, Schneisen], tal: Zahl der Waldstücke, Seen, Dörfer */
const LAND = {
  alpen: {
    ketten: [
      [15, 0.1, 0.2, 1.5, 'fern'],
      [12, 0.13, 0.27, 1.25, 'mitte'],
      [13, 0.05, 0.13, 1.7, 'nah'],
    ],
    vor: [
      ['#2f6c86', 0.045, 0.02, 0.5],
      ['#1d4c62', 0.024, 0.016, 0.8],
    ],
    tal: { wald: 46, see: 9, dorf: 2 },
  },
  // Kitzbühel: grüne Buckel mit Schneisen vor schroffem Kalk
  kitz: {
    ketten: [
      [13, 0.1, 0.17, 1.6, 'fern'],
      [5, 0.17, 0.25, 1.25, 'kaiser', 'turm'],
    ],
    vor: [
      ['#7fa8c6', 0.075, 0.045, 0, 9],
      ['#3b7590', 0.045, 0.03, 0.5, 8],
      ['#1d4c62', 0.022, 0.016, 0.8],
    ],
    tal: { wald: 34, see: 0, dorf: 5, kirche: 2 },
  },
  dolomiten: {
    ketten: [
      [12, 0.07, 0.13, 1.7, 'fern'],
      [6, 0.15, 0.2, 0.85, 'dolomitFern', 'turm'],
      [4, 0.21, 0.29, 0.8, 'dolomit', 'turm'],
    ],
    vor: [
      ['#4c86a0', 0.055, 0.025, 0.5, 5],
      ['#1d4c62', 0.026, 0.016, 0.85],
    ],
    tal: { wald: 40, see: 0, dorf: 4, kirche: 2 },
  },
  // Val Thorens: über der Baumgrenze, nur Schnee, Fels und Gletscher
  gletscher: {
    ketten: [
      [13, 0.12, 0.22, 1.35, 'fern'],
      [11, 0.15, 0.3, 1.05, 'firn'],
      [12, 0.06, 0.15, 1.6, 'firn'],
    ],
    vor: [
      ['#c9dff5', 0.05, 0.03, 0],
      ['#e6f1fc', 0.022, 0.018, 0],
    ],
    tal: { wald: 0, see: 6, dorf: 0, hotels: 3 },
  },
  rockies: {
    ketten: [
      [11, 0.12, 0.2, 2, 'fern'],
      [10, 0.17, 0.27, 1.55, 'rot'],
    ],
    vor: [
      ['#5a88a4', 0.07, 0.04, 0.35, 12],
      ['#2c6078', 0.042, 0.026, 0.6, 7],
      ['#163f52', 0.026, 0.016, 1],
    ],
    tal: { wald: 74, see: 3, dorf: 2 },
  },
  // Innsbruck: geschlossene Felswand über der Stadt
  stadt: {
    ketten: [
      [12, 0.08, 0.15, 1.7, 'fern'],
      [15, 0.2, 0.27, 1.05, 'kalk'],
      [17, 0.12, 0.17, 1.3, 'kalk'],
    ],
    vor: [
      ['#4d86a2', 0.06, 0.02, 0.4, 4],
      ['#25586f', 0.034, 0.014, 0.6],
    ],
    tal: { wald: 14, see: 0, dorf: 0, stadt: 1, fluss: 1, kirche: 5 },
  },
  // St. Moritz: Gletscherberge über dem zugefrorenen See
  engadin: {
    ketten: [
      [13, 0.11, 0.2, 1.5, 'fern'],
      [10, 0.16, 0.28, 1.3, 'firn'],
      [12, 0.06, 0.13, 1.6, 'mitte'],
    ],
    vor: [
      ['#3c7a92', 0.05, 0.026, 0.5, 4],
      ['#1d4c62', 0.022, 0.012, 0.75],
    ],
    tal: { wald: 22, see: 0, bergsee: 2, dorf: 2, hotels: 2, kirche: 1 },
  },
  // Thüringer Wald, Erzgebirge, Sauerland: runde, bewaldete Rücken
  mittel: {
    ketten: [],
    vor: [
      ['#c3d9ec', 0.105, 0.03, 0],
      ['#9dc0da', 0.082, 0.032, 0, 5],
      ['#6c9dbb', 0.06, 0.03, 0.3, 8],
      ['#3a728d', 0.04, 0.024, 0.55, 7],
      ['#1c4a60', 0.02, 0.014, 0.9],
    ],
    turm: 1,
    tal: { wald: 62, see: 3, dorf: 4, kirche: 2 },
  },
  // Sigulda: flaches Land, Fluss und eine rote Backsteinburg
  flach: {
    ketten: [],
    vor: [
      ['#a9c8dd', 0.03, 0.008, 0.25],
      ['#6d9cb8', 0.02, 0.009, 0.4],
      ['#33667e', 0.01, 0.008, 0.7],
    ],
    burg: 1,
    tal: { wald: 84, see: 0, dorf: 2, fluss: 1, kirche: 1 },
  },
};
// Tönung der gemalten Farben je Himmel. Lichter in Fenstern bleiben davon ausgenommen
const TOEN = { tag: 0xffffff, nacht: 0x5068b8, abend: 0xf0a0b8, gold: 0xfff4e0, grau: 0xdfe6ec };
function makePano(w, h, hz, ppr, art = 'alpen', himmel = 'tag') {
  const L = LAND[art],
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d'),
    r = mkRng(23 + Object.keys(LAND).indexOf(art) * 11),
    u = h / 640,
    ton = new T.Color(TOEN[himmel]),
    dunkel = himmel === 'nacht' || himmel === 'abend',
    farben = {},
    q = (x) => (himmel === 'tag' ? x : (farben[x] ??= '#' + new T.Color(x).multiply(ton).getHexString())),
    f = (x, p) => {
      g.fillStyle = q(x);
      g.beginPath();
      p.forEach(([x, y]) => g.lineTo(x, y));
      g.fill();
    },
    // An beiden Rändern doppelt zeichnen, damit das Bild rundum passt
    rund = (x, b, fn) => {
      for (const o of [-w, 0, w]) if (x + o + b > 0 && x + o - b < w) fn(x + o);
    };
  // Spitzer Berg aus Licht- und Schattenseite mit gezacktem Grat und Schneefeldern
  const spitz = (x, ho, b, F, j, k) => {
    const y = hz - ho,
      [hell, schatten, s1, s2] = F,
      gr = [
        [x, y],
        [x + b * (0.06 + j[0] * 0.08), y + ho * 0.24],
        [x - b * (0.02 + j[1] * 0.08), y + ho * 0.46],
        [x + b * (0.1 + j[2] * 0.12), y + ho * 0.72],
        [x + b * k, hz + 4],
      ];
    f(hell, [...gr, [x - b, hz + 4], [x - b * 0.52, y + ho * (0.5 + j[3] * 0.1)], [x - b * 0.36, y + ho * 0.42]]);
    f(schatten, [...gr, [x + b, hz + 4], [x + b * 0.6, y + ho * (0.56 + j[4] * 0.1)], [x + b * 0.44, y + ho * 0.5]]);
    f(s1, [
      [x, y],
      [x - b * 0.36, y + ho * 0.42],
      [x - b * 0.25, y + ho * 0.36],
      [x - b * 0.2, y + ho * 0.52],
      [x - b * 0.1, y + ho * 0.38],
      gr[2],
      gr[1],
    ]);
    f(s2, [
      [x, y],
      gr[1],
      [x + b * 0.13, y + ho * 0.36],
      [x + b * 0.2, y + ho * 0.28],
      [x + b * 0.3, y + ho * 0.42],
      [x + b * 0.36, y + ho * 0.4],
    ]);
    // Rippen und Rinnen gliedern die Flanken
    for (let i = 0; i < 3; i++) {
      const a = j[i] * 0.3 + i * 0.2,
        x0 = x - b * (0.2 + a * 0.75),
        y0 = y + ho * (0.4 + a * 0.62);
      f(i % 2 ? s1 : schatten, [
        [x0, y0],
        [x0 + b * 0.07, y0 + ho * 0.16],
        [x0 - b * 0.02, y0 + ho * 0.34],
        [x0 - b * 0.09, y0 + ho * 0.3],
      ]);
      const x1 = x + b * (0.24 + a * 0.7),
        y1 = y + ho * (0.44 + a * 0.6);
      f(i % 2 ? hell : s2, [
        [x1, y1],
        [x1 + b * 0.09, y1 + ho * 0.24],
        [x1 + b * 0.02, y1 + ho * 0.36],
        [x1 - b * 0.05, y1 + ho * 0.2],
      ]);
    }
  };
  // Dolomitenmassiv: senkrechte Türme auf einem Sockel aus Schnee und Schutt
  const turm = (x, ho, b, F, saat) => {
    const e = mkRng(saat),
      y = hz - ho,
      [hell, schatten, s1, s2] = F,
      riss = '#' + new T.Color(schatten).multiplyScalar(0.72).getHexString(),
      n = 5 + ((e() * 3) | 0),
      l = [];
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n - 0.5;
      l.push([x + t * b * 1.25, b * (0.15 + e() * 0.12), Math.abs(t) * 0.75 * ho + e() * ho * 0.2, e(), e(), e()]);
    }
    // Hohe Türme stehen hinten
    for (const [tx, tb, ab, a1, a2, a3] of l.sort((a, b) => a[2] - b[2])) {
      const o = y + ab,
        fuss = hz - ho * 0.26,
        m = tx + tb * (a1 * 0.3 - 0.05),
        kr = [
          [tx - tb, o + ho * (0.05 + a2 * 0.07)],
          [tx - tb * 0.55, o + ho * 0.015],
          [tx - tb * 0.2, o + ho * a3 * 0.04],
          [m, o],
        ];
      f(hell, [[tx - tb * 1.14, fuss], ...kr, [m + tb * 0.08, o + ho * 0.3], [m - tb * 0.06, fuss]]);
      f(schatten, [
        [m, o],
        [tx + tb * 0.5, o + ho * 0.03],
        [tx + tb, o + ho * (0.08 + a1 * 0.06)],
        [tx + tb * 1.12, fuss],
        [m - tb * 0.06, fuss],
        [m + tb * 0.08, o + ho * 0.3],
      ]);
      for (const [p, s] of [
        [-0.62, 0.5],
        [0.55, 0.38],
      ])
        f(riss, [
          [tx + tb * p, o + ho * 0.09],
          [tx + tb * (p + 0.07), o + ho * (0.12 + s * 0.5)],
          [tx + tb * (p - 0.02), fuss],
          [tx + tb * (p - 0.05), o + ho * 0.3],
        ]);
      // Schnee auf Gipfel und Bändern
      f(s1, [
        ...kr,
        [m - tb * 0.1, o + ho * 0.03],
        [tx - tb * 0.5, o + ho * 0.055],
        [tx - tb * 0.92, o + ho * (0.08 + a2 * 0.07)],
      ]);
      for (const k of [0.32 + a1 * 0.1, 0.55 + a2 * 0.1]) {
        const yy = mix(o, fuss, k);
        f(s1, [
          [tx - tb * 1.05, yy + ho * 0.02],
          [tx - tb * 0.5, yy],
          [m, yy + ho * 0.012],
          [m, yy + ho * 0.024],
          [tx - tb * 0.6, yy + ho * 0.018],
        ]);
        f(s2, [
          [m, yy + ho * 0.012],
          [tx + tb * 1.02, yy + ho * 0.03],
          [m, yy + ho * 0.026],
        ]);
      }
    }
    // Schuttkegel mit Schnee, der zwischen die Türme hinaufzieht
    const p = [[x - b * 1.15, hz + 4]];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12 - 0.5;
      p.push([x + t * b * 1.75, hz - ho * (0.13 + (0.25 - t * t) * 0.72 + (i % 2) * 0.075)]);
    }
    p.push([x + b * 1.15, hz + 4]);
    f(s1, p);
    for (let i = 1; i < 12; i += 2) {
      const t = i / 12 - 0.5,
        px = x + t * b * 1.75;
      f(s2, [
        [px, hz - ho * (0.205 + (0.25 - t * t) * 0.72)],
        [px + b * 0.16, hz - ho * 0.1],
        [px + b * 0.2, hz + 4],
        [px + b * 0.03, hz + 4],
      ]);
    }
  };
  for (const [n, h0, h1, br, F, form] of L.ketten)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.2 + r() * 0.6) / n) * w,
        ho = mix(h0, h1, Math.pow(r(), form ? 0.8 : 1.3)) * ppr,
        b = ho * br * (0.8 + r() * 0.5),
        k = r() * 0.3 - 0.1,
        j = [r(), r(), r(), r(), r(), r()],
        saat = 1 + ((r() * 1e6) | 0),
        // Vorgipfel, damit kein Berg wie ein Zelt dasteht
        nb = [-1, 1].map((s) => [s * b * (0.42 + r() * 0.22), 0.5 + r() * 0.2, r()]);
      rund(x, b * 1.4, (x) => {
        if (form) return turm(x, ho, b, FELS[F], saat);
        spitz(x, ho, b, FELS[F], j, k);
        for (const [dx, m, a] of nb) spitz(x + dx, ho * m, b * m * 0.8, FELS[F], [a, j[1], j[0], a, j[2], j[3]], k);
      });
    }
  // Dunst vor den fernen Bergen: unten heller, das gibt Tiefe
  g.globalCompositeOperation = 'source-atop';
  const du = g.createLinearGradient(0, hz - 0.2 * ppr, 0, hz);
  du.addColorStop(0, 'rgba(216,234,250,0)');
  du.addColorStop(1, dunkel ? 'rgba(150,170,220,.18)' : 'rgba(216,234,250,.55)');
  g.fillStyle = du;
  g.fillRect(0, 0, w, hz + 6);
  g.globalCompositeOperation = 'source-over';

  /* Vorgebirge: Rücken mit Waldkante, Skipisten als helle Schneisen, Turm oder Burg */
  L.vor.forEach(([farbe, y0, am, z, schneisen], nr) => {
    const y = (x) => {
      const t = (((x % w) + w) % w) / w;
      return hz - ppr * (y0 + am * (pn(t * 22, y0 * 90, 22) + 0.5 * pn(t * 60, 5, 60)));
    };
    g.fillStyle = q(farbe);
    g.beginPath();
    g.moveTo(0, hz + 6);
    for (let x = 0; x <= w; x += 4) g.lineTo(x, y(x));
    g.lineTo(w, hz + 6);
    g.fill();
    for (let i = 0; i < (schneisen || 0); i++) {
      const x0 = ((i + r()) / schneisen) * w,
        t = r() < 0.5 ? -1 : 1,
        br = (0.012 + r() * 0.014) * ppr,
        weit = (0.05 + r() * 0.05) * ppr * t,
        wel = r() * 6;
      rund(x0, Math.abs(weit) * 2 + br * 3, (x) => {
        const l = [],
          m = [],
          o = y(x) - 1;
        for (let s = 0; s <= 10; s++) {
          const k = s / 10,
            yy = mix(o, hz + 5, k),
            xx = x + weit * k + Math.sin(k * 5 + wel) * br * 0.9,
            bb = br * (0.35 + k * 0.9);
          l.push([xx - bb, yy]);
          m.unshift([xx + bb, yy]);
        }
        f('#eef6fd', [...l, ...m]);
      });
    }
    if (z)
      for (let i = 0; i < w / 5; i++) {
        const x = r() * w,
          s = u * (9 + r() * 12) * z;
        f(farbe, [
          [x - s * 0.36, y(x) + 2],
          [x, y(x) - s],
          [x + s * 0.36, y(x) + 2],
        ]);
      }
    const x = w * 0.3,
      s = u * 9;
    // Aussichtsturm auf dem höchsten Rücken
    if (L.turm && nr === 1) {
      const o = y(x);
      f('#e8eef6', [
        [x - s * 0.5, o + 4],
        [x - s * 0.36, o - s * 3],
        [x, o - s * 3],
        [x, o + 4],
      ]);
      f('#8ea6c4', [
        [x, o + 4],
        [x, o - s * 3],
        [x + s * 0.36, o - s * 3],
        [x + s * 0.5, o + 4],
      ]);
      f('#33506e', [
        [x - s * 0.7, o - s * 3],
        [x - s * 0.5, o - s * 3.9],
        [x + s * 0.5, o - s * 3.9],
        [x + s * 0.7, o - s * 3],
      ]);
      f('#c23a44', [
        [x - s * 0.1, o - s * 3.9],
        [x, o - s * 6],
        [x + s * 0.1, o - s * 3.9],
      ]);
    }
    // Burg aus rotem Backstein über dem Flusstal
    if (L.burg && nr === 1) {
      const o = y(x) + s * 0.6;
      f('#b4553f', [
        [x - s * 3, o + 3],
        [x - s * 3, o - s * 1.6],
        [x + s * 3, o - s * 1.6],
        [x + s * 3, o + 3],
      ]);
      f('#7f3a36', [
        [x + s * 0.6, o + 3],
        [x + s * 0.6, o - s * 1.6],
        [x + s * 3, o - s * 1.6],
        [x + s * 3, o + 3],
      ]);
      f('#f4f8fd', [
        [x - s * 3.3, o - s * 1.6],
        [x - s * 2.6, o - s * 2.5],
        [x + s * 2.6, o - s * 2.5],
        [x + s * 3.3, o - s * 1.6],
      ]);
      f('#c4604a', [
        [x - s * 0.8, o],
        [x - s * 0.8, o - s * 5.6],
        [x + s * 0.1, o - s * 5.6],
        [x + s * 0.1, o],
      ]);
      f('#8a3f3a', [
        [x + s * 0.1, o],
        [x + s * 0.1, o - s * 5.6],
        [x + s * 0.8, o - s * 5.6],
        [x + s * 0.8, o],
      ]);
      f('#46607c', [
        [x - s, o - s * 5.6],
        [x, o - s * 8],
        [x + s, o - s * 5.6],
      ]);
    }
  });

  /* Tal: helle Felder, Waldstücke, Seen, Dörfer, nach hinten im Dunst */
  const n = h - hz,
    B = w / 2048,
    v = g.createLinearGradient(0, hz, 0, h);
  v.addColorStop(0, q('#d5e8f8'));
  v.addColorStop(0.5, q('#eef6fd'));
  v.addColorStop(1, q('#d8ecf9'));
  g.fillStyle = v;
  g.fillRect(0, hz, w, n);
  const fleck = (farbe, x, y, b, ho) => {
    const e = mkRng((x * 7 + y * 13) | 0 || 1),
      k = Array.from({ length: 14 }, () => 0.72 + e() * 0.42);
    rund(x, b * 1.2, (x) =>
      f(
        farbe,
        k.map((k, i) => [x + Math.cos((i / 14) * 2 * PI) * b * k, y + Math.sin((i / 14) * 2 * PI) * ho * k]),
      ),
    );
  };
  const ta = L.tal,
    // Lichter in Fenstern, erst zum Schluss gemalt, damit sie nachts leuchten
    lichter = [];
  for (let i = 0; i < (ta.see || 0); i++) {
    const t = 0.12 + r() * 0.6;
    fleck('#b4dbf3', r() * w, hz + n * t, (50 + r() * 120) * (0.4 + t) * B, n * 0.05 * (0.4 + t));
  }
  for (let i = 0; i < (ta.bergsee || 0); i++) {
    const x = ((i + 0.5) / ta.bergsee) * w;
    fleck('#ffffff', x, hz + n * 0.3, 330 * B, n * 0.135);
    fleck('#bfe0f5', x, hz + n * 0.3, 316 * B, n * 0.12);
    fleck('#d3ebf9', x - 60 * B, hz + n * 0.27, 170 * B, n * 0.05);
  }
  if (ta.fluss) {
    const l = [],
      m = [];
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * 2 * PI,
        y = hz + n * (0.36 + 0.09 * Math.sin(a * 3) + 0.03 * Math.sin(a * 7)),
        b = n * (0.012 + 0.006 * Math.sin(a * 5));
      l.push([(i / 120) * w, y - b]);
      m.unshift([(i / 120) * w, y + b]);
    }
    f('#8fc3e6', [...l, ...m]);
  }
  const wa = [];
  for (let i = 0; i < ta.wald; i++) {
    const t = 0.05 + Math.pow(r(), 0.9) * 0.76;
    wa.push([t, r() * w, (40 + r() * 130) * (0.35 + t) * B, 'wald']);
  }
  // Orte: Mittelpunkt, Zahl der Häuser, Art
  const orte = [];
  for (let i = 0; i < (ta.dorf || 0); i++)
    orte.push([((i + 0.25 + r() * 0.5) / ta.dorf) * w, 0.18 + r() * 0.34, 16 + r() * 12, 'dorf', 150]);
  for (let i = 0; i < (ta.hotels || 0); i++)
    orte.push([((i + 0.3 + r() * 0.4) / ta.hotels) * w, 0.14 + r() * 0.2, 13, 'hotel', 130]);
  if (ta.stadt) for (let i = 0; i < 7; i++) orte.push([((i + 0.5) / 7) * w, 0.2 + r() * 0.22, 52, 'stadt', 260]);
  let kirchen = ta.kirche || 0;
  for (const [x, t, zahl, stil, weit] of orte) {
    const kirche = kirchen-- > 0;
    for (let i = 0; i < zahl; i++) {
      const tt = clamp(t + (r() - 0.5) * (stil === 'stadt' ? 0.3 : 0.12), 0.05, 0.7);
      wa.push([tt, x + (r() + r() - 1) * weit * B * (0.6 + tt), 0, stil, r(), r()]);
    }
    if (kirche) wa.push([t + 0.02, x, 0, 'kirche', r(), r()]);
  }
  const haus = (x, y, s, stil, a1, a2) => {
    const [bh, hh] =
        stil === 'hotel'
          ? [2.1 + a1, 2.2 + a2 * 1.4]
          : stil === 'stadt'
            ? [0.9 + a1 * 0.7, 1.1 + a2 * 1.2]
            : [1 + a1 * 0.4, 0.85],
      wand =
        stil === 'dorf'
          ? ['#a8683f', '#c8925e', '#8a5236'][(a2 * 3) | 0]
          : stil === 'hotel'
            ? ['#b98a62', '#e6ddd2'][(a2 * 2) | 0]
            : ['#f0dcb4', '#e9b9a0', '#f3ead9', '#bcd3c6', '#e8cf8f'][(a1 * 5) | 0],
      schatten = '#' + new T.Color(wand).multiplyScalar(0.55).getHexString(),
      o = y - s * hh;
    f(wand, [
      [x - s * bh, y],
      [x - s * bh, o],
      [x + s * bh * 0.35, o],
      [x + s * bh * 0.35, y],
    ]);
    f(schatten, [
      [x + s * bh * 0.35, y],
      [x + s * bh * 0.35, o],
      [x + s * bh, o],
      [x + s * bh, y],
    ]);
    f('#ffffff', [
      [x - s * bh * 1.15, o + s * 0.1],
      [x - s * bh * 0.6, o - s * 0.75],
      [x + s * bh * 0.6, o - s * 0.75],
      [x + s * bh * 1.15, o + s * 0.1],
    ]);
    f('#b8d0ea', [
      [x + s * bh * 0.35, o + s * 0.1],
      [x + s * bh * 0.6, o - s * 0.75],
      [x + s * bh * 1.15, o + s * 0.1],
    ]);
    for (let i = 0; i < (stil === 'dorf' ? 2 : 4); i++)
      if (((a1 * 97 + i * 3.7) | 0) % 3)
        lichter.push([x - s * bh * (0.78 - (i % 2) * 0.5), y - s * hh * (0.42 + (i >> 1) * 0.36), s * 0.24]);
  };
  const kirche = (x, y, s, gruen) => {
    f('#f6efe2', [
      [x - s * 1.6, y],
      [x - s * 1.6, y - s * 1.5],
      [x, y - s * 1.5],
      [x, y],
    ]);
    f('#ffffff', [
      [x - s * 1.8, y - s * 1.4],
      [x - s * 1.3, y - s * 2.3],
      [x, y - s * 2.3],
      [x, y - s * 1.4],
    ]);
    f('#fbf6ec', [
      [x, y],
      [x, y - s * 3.4],
      [x + s * 0.5, y - s * 3.4],
      [x + s * 0.5, y],
    ]);
    f('#b5a893', [
      [x + s * 0.5, y],
      [x + s * 0.5, y - s * 3.4],
      [x + s * 0.9, y - s * 3.4],
      [x + s * 0.9, y],
    ]);
    f(
      gruen ? '#4f9b84' : '#a8433f',
      gruen
        ? [
            [x - s * 0.1, y - s * 3.4],
            [x - s * 0.12, y - s * 4.1],
            [x + s * 0.2, y - s * 4.6],
            [x + s * 0.45, y - s * 5.8],
            [x + s * 0.7, y - s * 4.6],
            [x + s * 1.02, y - s * 4.1],
            [x + s, y - s * 3.4],
          ]
        : [
            [x - s * 0.15, y - s * 3.4],
            [x + s * 0.45, y - s * 6],
            [x + s * 1.05, y - s * 3.4],
          ],
    );
    lichter.push([x + s * 0.25, y - s * 2.7, s * 0.24]);
  };
  for (const [t, x, b, art2, a1, a2] of wa.sort((a, b) => a[0] - b[0])) {
    const y = hz + n * t;
    if (art2 !== 'wald') {
      const s = u * mix(6, 17, t);
      rund(x, s * 6, (x) => (art2 === 'kirche' ? kirche(x, y, s, L.tal.stadt || a1 > 0.5) : haus(x, y, s, art2, a1, a2)));
      continue;
    }
    const farbe = t < 0.25 ? '#8fb7cf' : t < 0.5 ? '#5c93ad' : '#3a7189';
    fleck(farbe, x, y, b, n * 0.035 * (0.5 + t));
    for (let i = 0; i < b / (5 * Math.max(1, B * 0.7)); i++) {
      const xx = x + (r() - 0.5) * 1.5 * b,
        s = u * mix(5, 17, t),
        yy = y + (r() - 0.5) * n * 0.04 * (0.5 + t);
      rund(xx, s, (xx) =>
        f(farbe, [
          [xx - s * 0.32, yy],
          [xx, yy - s],
          [xx + s * 0.32, yy],
        ]),
      );
    }
  }
  // Fenster: am Tag dunkel, abends und nachts warm erleuchtet mit einem Schein im Schnee
  for (const [x, y, s] of lichter) {
    if (dunkel) {
      g.fillStyle = 'rgba(255,196,96,.16)';
      g.beginPath();
      g.arc(x, y, s * 5, 0, 7);
      g.fill();
    }
    g.fillStyle = dunkel ? '#ffdf94' : q('#4a4038');
    g.fillRect(x - s * 0.7, y - s, s * 1.4, s * 2);
  }
  const un = new T.Color('#d8ecf9').multiply(ton),
    rgb = un
      .getStyle()
      .match(/[\d.]+/g)
      .slice(0, 3)
      .join(','),
    z = g.createLinearGradient(0, h - n * 0.14, 0, h);
  z.addColorStop(0, `rgba(${rgb},0)`);
  z.addColorStop(1, `rgba(${rgb},1)`);
  g.fillStyle = z;
  g.fillRect(0, h - n * 0.14, w, n * 0.14);
  return c;
}
