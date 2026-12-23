/* ───────── Gemalte Bilder ───────── */
const pn = (x, y, w) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    f = ss(0, 1, x - i),
    g = ss(0, 1, y - j),
    a = ((i % w) + w) % w,
    b = (a + 1) % w;
  return mix(mix(hash(a, j), hash(b, j), f), mix(hash(a, j + 1), hash(b, j + 1), f), g);
};
// Höhenfeld aus Gratrauschen, nahtlos kachelbar
const HN = 512,
  HM = new Float32Array(HN * HN);
{
  const tb = new Float32Array(4096),
    q = mkRng(91);
  for (let i = 0; i < 4096; i++) tb[i] = q();
  const nz = (x, y, p) => {
    const i = x | 0,
      j = y | 0,
      f = x - i,
      g = y - j,
      u = f * f * (3 - 2 * f),
      v = g * g * (3 - 2 * g),
      a = i % p,
      b = (i + 1) % p,
      c = (j % p) * 57 + p * 13,
      e = ((j + 1) % p) * 57 + p * 13,
      m = (n, o) => tb[(n * 131 + o * 17 + ((n * o) & 255)) & 4095],
      l = m(a, c),
      k = m(a, e);
    return (l + (m(b, c) - l) * u) * (1 - v) + (k + (m(b, e) - k) * u) * v;
  };
  for (let y = 0; y < HN; y++)
    for (let x = 0; x < HN; x++) {
      let z = 0,
        a = 0.5,
        w = 1,
        f = 6;
      for (let o = 0; o < 6; o++) {
        let n = 1 - Math.abs(2 * nz((x / HN) * f, (y / HN) * f, f) - 1);
        n *= n;
        z += n * a * w;
        w = Math.min(1, n * 1.7);
        a *= 0.52;
        f *= 2;
      }
      HM[y * HN + x] = z;
    }
}
const hm = (x, y) => {
  x = ((x % HN) + HN) % HN;
  y = ((y % HN) + HN) % HN;
  const i = x | 0,
    j = y | 0,
    f = x - i,
    g = y - j,
    b = (i + 1) % HN,
    c = j * HN,
    e = ((j + 1) % HN) * HN,
    p = HM[c + i],
    q = HM[e + i];
  return (p + (HM[c + b] - p) * f) * (1 - g) + (q + (HM[e + b] - q) * f) * g;
};
let panoC = null;
function makePano(w, h, hz, ppr) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d'),
    im = g.createImageData(w, h),
    D = im.data,
    K = 230,
    top = new Float32Array(w).fill(h),
    baum = [];
  const el = (u, t) => {
    const m = ss(0.3, 0.72, t),
      f = ss(0, 0.12, t) * (1 - ss(0.26, 0.44, t));
    return (
      0.012 +
      f * (0.004 + 0.105 * hm(u + 40, t * 90 + 9) * (0.5 + 0.9 * hm(u + 200, 30))) +
      m * (0.045 + 0.27 * hm(u, t * 190) * (1 - 0.35 * ss(0.85, 1, t)) + 0.035 * hm(u * 4, t * 820))
    );
  };
  for (let k = 0; k < K; k++) {
    const t = k / (K - 1),
      hz2 = 0.46 * ss(0.2, 1, t);
    for (let x = 0; x < w; x++) {
      const u = (x / w) * HN,
        e = el(u, t);
      let y = hz - e * ppr;
      const fo = t < 0.42 && e < 0.085 + hash(x >> 2, k) * 0.012;
      const y1 = top[x];
      if (y >= y1) continue;
      if (fo && t > 0.03 && hash(x, k * 5 + 1) < ((hm(u * 2 + 9, t * 300) > 0.42 ? 0.085 : 0.02) * 3072) / w)
        baum.push([x, y, t]);
      let sh = 0;
      if (t > 0.3) {
        for (let i = 1; i < 5; i++) sh = Math.max(sh, el(u - i * 2.2, t - i * 0.004) - e - i * 0.0105);
        sh = clamp(sh * 60, 0, 1);
      }
      const du = (el(u + 0.8, t) - e) * 30 + (hm(u * 11, t * 2100) - 0.42) * (t > 0.34 ? 0.34 : 0.05),
        dv = (el(u, t + 0.006) - e) * 24,
        l = 1 / Math.hypot(du, dv, 0.42);
      let R1, G1, B1;
      const li = clamp((-du * -0.62 + 0.42 * 0.55 + dv * -0.35) * l * 1.15 + 0.12, 0, 1),
        st = 0.42 * l;
      const lj = li * (1 - sh * 0.86);
      {
        const rk = ss(0.7, 0.4, st + (hash(x >> 1, k) - 0.5) * 0.1 + (t > 0.38 ? 0 : 0.4) - 0.1 * (hm(u * 5, t * 900) - 0.4)),
          sw = 0.8 + 0.2 * hm(u * 7, t * 1300);
        R1 = mix(mix(104, 255, lj), mix(38, 146, lj), rk) * sw;
        G1 = mix(mix(142, 250, lj), mix(48, 128, lj), rk) * sw;
        B1 = mix(mix(205, 243, lj), mix(72, 118, lj), rk) * sw;
      }
      R1 = mix(R1, 186, hz2);
      G1 = mix(G1, 218, hz2);
      B1 = mix(B1, 246, hz2);
      const a = Math.max(0, y | 0),
        b = Math.min(h, Math.ceil(y1));
      for (let yy = a; yy < b; yy++) {
        const i = (yy * w + x) * 4;
        D[i] = R1;
        D[i + 1] = G1;
        D[i + 2] = B1;
        D[i + 3] = yy === a ? 255 * (1 - (y - a)) : 255;
      }
      if (a < h && a > 0) {
        const i = (a * w + x) * 4;
        D[i + 3] = 255;
      }
      top[x] = y;
    }
  }
  g.putImageData(im, 0, 0);
  const hz3 = [0, 0.14, 0.28, 0.42].map((a) =>
    TI.map((t) => {
      const c = document.createElement('canvas');
      c.width = 48;
      c.height = 96;
      const q = c.getContext('2d');
      q.drawImage(t, 0, 0, 48, 96);
      q.globalCompositeOperation = 'source-atop';
      q.fillStyle = `rgba(176,208,236,${a})`;
      q.fillRect(0, 0, 48, 96);
      return c;
    }),
  );
  for (let i = baum.length; i--;) {
    const [x, y, t] = baum[i],
      z = (h / 640) * mix(34, 11, ss(0.03, 0.42, t)) * (0.75 + hash(i, 3) * 0.5);
    g.drawImage(hz3[Math.min(3, (t * 8) | 0)][i % 3], x - z * 0.25, y - z * 0.94, z * 0.5, z);
  }
  const gr = g.createLinearGradient(0, hz - 22, 0, hz + 8);
  gr.addColorStop(0, 'rgba(216,236,249,0)');
  gr.addColorStop(1, 'rgba(216,236,249,1)');
  g.fillStyle = gr;
  g.fillRect(0, hz - 22, w, h);
  tal(g, w, h, hz, hz3[2]);
  return c;
}
// Talboden mit Wäldern, zugefrorenem See und Dörfern. Gerechnet in Winkel und Log-Abstand, dadurch nahtlos und perspektivisch
function tal(g, w, h, hz, baum) {
  const y0 = hz + 4,
    n = h - y0,
    im = g.createImageData(w, n),
    D = im.data,
    wald = [],
    haus = [];
  for (let y = 0; y < n; y++) {
    const t = (y + 1) / n,
      v = -Math.log(t + 0.03) * 163,
      dunst = Math.max(mix(0.9, 0.12, ss(0, 0.45, t)), ss(0.9, 1, t));
    for (let x = 0; x < w; x++) {
      const u = (x / w) * HN,
        a = hm(u, v),
        f = hm(u * 3 + 70, v * 3 + 30),
        see = ss(0.115, 0.085, hm(u + 300, v * 1.3 + 120)),
        wa = ss(0.4, 0.5, a * 0.75 + f * 0.3) * (1 - see),
        li = (hm(u + 1.5, v + 1) - a) * 1.6;
      let q = mix(236 + li * 90, 196, see),
        e = mix(244 + li * 70, 222, see),
        b = mix(252 + li * 30, 238, see);
      q = mix(q, 58, wa * 0.8);
      e = mix(e, 98, wa * 0.8);
      b = mix(b, 92, wa * 0.8);
      const i = (y * w + x) * 4;
      D[i] = mix(q, 216, dunst);
      D[i + 1] = mix(e, 236, dunst);
      D[i + 2] = mix(b, 249, dunst);
      D[i + 3] = 255;
      const k = hash(x + 0.5, y + 900) * w;
      if (t > 0.06 && t < 0.97) {
        if (wa > 0.4 ? k < 130 * (1.15 - t) : wa < 0.1 && see < 0.1 && k < 2.2) wald.push([x, y0 + y, t]);
        else if (wa < 0.05 && see < 0.05 && hm(u + 150, v + 60) > 0.62 && k > w - 24 * (1.1 - t)) haus.push([x, y0 + y, t]);
      }
    }
  }
  g.putImageData(im, 0, y0);
  const s = h / 640,
    alle = [...wald.map((p) => [...p, 0]), ...haus.map((p) => [...p, 1])].sort((a, b) => a[1] - b[1]);
  alle.forEach(([x, y, t, d], i) => {
    const z = s * mix(5, 24, t);
    g.globalAlpha = mix(0.35, 1, ss(0.04, 0.4, t)) * (1 - ss(0.9, 0.99, t));
    if (!d) {
      g.drawImage(baum[i % 3], x - z * 0.25, y - z * 0.94, z * 0.5, z);
      return;
    }
    const b = z * 0.62,
      o = z * 0.3;
    g.fillStyle = ['#a8693f', '#c08a58', '#8d5433', '#dcc6a2'][i % 4];
    g.fillRect(x, y - o, b, o);
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(x - b * 0.15, y - o);
    g.lineTo(x + b / 2, y - o * 2.1);
    g.lineTo(x + b * 1.15, y - o);
    g.fill();
  });
  g.globalAlpha = 1;
}

// Bergkette im Plakatstil: gestaffelte Gipfel aus Licht- und Schattenflächen, Waldstreifen, Tal mit See
function panoPlakat(w, h, hz, ppr) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d'),
    r = mkRng(23),
    f = (q, p) => {
      g.fillStyle = q;
      g.beginPath();
      p.forEach(([x, y]) => g.lineTo(x, y));
      g.fill();
    },
    // An beiden Rändern doppelt zeichnen, damit das Bild rundum passt
    rund = (x, b, fn) => {
      for (const o of [-w, 0, w]) if (x + o + b > 0 && x + o - b < w) fn(x + o);
    };
  for (const [n, h0, h1, br, hell, dunkel, s1, s2] of [
    [15, 0.1, 0.2, 1.5, '#b9d4f0', '#93b7e0', '#e4f0fb', '#b6d1ee'],
    [12, 0.13, 0.27, 1.25, '#7fa9d8', '#4c79b4', '#ffffff', '#a8c8ea'],
    [13, 0.05, 0.13, 1.7, '#4f82bd', '#2f5c98', '#e3effb', '#7fa9d8'],
  ])
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.2 + r() * 0.6) / n) * w,
        ho = mix(h0, h1, Math.pow(r(), 1.3)) * ppr,
        b = ho * br * (0.8 + r() * 0.5),
        y = hz - ho,
        k = r() * 0.3 - 0.1,
        j = [r(), r(), r(), r(), r(), r()];
      rund(x, b * 1.2, (x) => {
        // Grat vom Gipfel nach unten, gezackt
        const gr = [
          [x, y],
          [x + b * (0.06 + j[0] * 0.08), y + ho * 0.24],
          [x - b * (0.02 + j[1] * 0.08), y + ho * 0.46],
          [x + b * (0.1 + j[2] * 0.12), y + ho * 0.72],
          [x + b * k, hz + 4],
        ];
        f(hell, [...gr, [x - b, hz + 4], [x - b * 0.52, y + ho * (0.5 + j[3] * 0.1)], [x - b * 0.36, y + ho * 0.42]]);
        f(dunkel, [...gr, [x + b, hz + 4], [x + b * 0.6, y + ho * (0.56 + j[4] * 0.1)], [x + b * 0.44, y + ho * 0.5]]);
        // Schneekappen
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
        if (j[5] > 0.4)
          f(dunkel, [
            [x - b * 0.5, y + ho * 0.56],
            [x - b * 0.3, y + ho * 0.7],
            [x - b * 0.44, hz],
            [x - b * 0.66, hz],
          ]);
      });
    }
  // Vorgebirge mit Waldkante
  for (const [q, y0, am, z] of [
    ['#2f6c86', 0.045, 0.02, 0.5],
    ['#1d4c62', 0.024, 0.016, 0.8],
  ]) {
    const y = (x) => hz - ppr * (y0 + am * (pn((x / w) * 22, y0 * 90, 22) + 0.5 * pn((x / w) * 60, 5, 60)));
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(0, hz + 6);
    for (let x = 0; x <= w; x += 4) g.lineTo(x, y(x));
    g.lineTo(w, hz + 6);
    g.fill();
    for (let i = 0; i < w / 5; i++) {
      const x = r() * w,
        s = (h / 640) * (9 + r() * 12) * z;
      f(q, [
        [x - s * 0.36, y(x) + 2],
        [x, y(x) - s],
        [x + s * 0.36, y(x) + 2],
      ]);
    }
  }
  // Tal: helle Felder, Waldflächen, zugefrorener See, nach hinten im Dunst
  const n = h - hz,
    v = g.createLinearGradient(0, hz, 0, h);
  v.addColorStop(0, '#d5e8f8');
  v.addColorStop(0.5, '#eef6fd');
  v.addColorStop(1, '#d8ecf9');
  g.fillStyle = v;
  g.fillRect(0, hz, w, n);
  const fleck = (q, x, y, b, ho) =>
    rund(x, b * 1.2, (x) => {
      const p = [];
      const s = mkRng((x * 7 + y * 13) | 0 || 1);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 2 * PI,
          k = 0.72 + s() * 0.42;
        p.push([x + Math.cos(a) * b * k, y + Math.sin(a) * ho * k]);
      }
      f(q, p);
    });
  for (let i = 0; i < 9; i++) {
    const t = 0.12 + r() * 0.6;
    fleck('#b4dbf3', r() * w, hz + n * t, (50 + r() * 120) * (0.4 + t) * (w / 2048), n * 0.05 * (0.4 + t));
  }
  const wa = [];
  for (let i = 0; i < 46; i++) {
    const t = 0.05 + Math.pow(r(), 0.9) * 0.76;
    wa.push([t, r() * w, (40 + r() * 130) * (0.35 + t) * (w / 2048)]);
  }
  wa.sort((a, b) => a[0] - b[0]).forEach(([t, x, b]) => {
    const q = t < 0.25 ? '#8fb7cf' : t < 0.5 ? '#5c93ad' : '#3a7189',
      y = hz + n * t;
    fleck(q, x, y, b, n * 0.035 * (0.5 + t));
    for (let i = 0; i < b / 5; i++) {
      const xx = x + (r() - 0.5) * 1.5 * b,
        s = (h / 640) * mix(5, 17, t),
        yy = y + (r() - 0.5) * n * 0.04 * (0.5 + t);
      rund(xx, s, (xx) =>
        f(q, [
          [xx - s * 0.32, yy],
          [xx, yy - s],
          [xx + s * 0.32, yy],
        ]),
      );
    }
  });
  const u = g.createLinearGradient(0, h - n * 0.14, 0, h);
  u.addColorStop(0, 'rgba(216,236,249,0)');
  u.addColorStop(1, 'rgba(216,236,249,1)');
  g.fillStyle = u;
  g.fillRect(0, h - n * 0.14, w, n * 0.14);
  return c;
}

const tr2 = (g, x, y, k = 1) => g.drawImage(TI[Math.abs((x * 7) | 0) % 3], x - 4.4 * k, y - 17.2 * k, 8.8 * k, 17.6 * k);
const IC = {
  abfahrt: [
    [22, 11],
    [19, 13, 10, 15, 17, 19, 12, 24],
    [19, 14, 26, 16],
    [4, 27, 28, 23],
  ],
  alpin: [
    [19, 7],
    [17, 11, 12, 18, 17, 22, 12, 26],
    [16, 13, 23, 15],
    [23, 15, 18, 26],
    [3, 29, 26, 24],
  ],
  rodel: [
    [7, 16],
    [9, 19, 23, 20, 28, 16],
    [5, 25, 26, 25, 29, 22],
    [12, 21, 12, 25],
    [22, 21, 22, 25],
  ],
  bob: [
    [12, 14, 20, 14],
    [4, 18, 25, 18, 29, 23, 27, 26, 6, 26, 4, 18],
    [7, 22, 26, 22],
  ],
  sprung: [
    [23, 8],
    [21, 11, 10, 20],
    [19, 13, 13, 14],
    [4, 24, 28, 12],
  ],
  penalty: [
    [13, 7],
    [13, 10, 11, 17, 15, 22, 11, 28],
    [11, 17, 6, 22, 4, 28],
    [13, 13, 18, 17],
    [19, 14, 24, 28, 30, 28],
  ],
  bigair: [
    [20, 8],
    [18, 10, 13, 13, 17, 18, 11, 20],
    [17, 11, 25, 5],
    [14, 13, 8, 9],
    [6, 17, 8, 21, 17, 25, 21, 24],
  ],
  pipe: [
    [19, 6],
    [18, 9, 14, 14, 17, 19, 13, 23],
    [17, 11, 24, 8],
    [16, 12, 9, 16],
    [6, 20, 9, 23, 18, 27, 22, 27],
  ],
  skicross: [
    [21, 7, 9, 14],
    [19, 10, 13, 15, 19, 20, 14, 25],
    [18, 12, 26, 15],
    [8, 17, 5, 22, 9, 25],
    [3, 29, 27, 22],
  ],
  curling: [
    [15, 8],
    [13, 11, 11, 17, 16, 21, 14, 27],
    [11, 17, 5, 22, 2, 28],
    [13, 12, 20, 17, 24, 21],
    [21, 24, 29, 24, 29, 28, 21, 28, 21, 24, 25, 21, 28, 21],
  ],
  biathlon: [
    [13, 7],
    [12, 11, 12, 20, 8, 29],
    [12, 20, 17, 29],
    [12, 13, 20, 13],
    [9, 11, 29, 10],
  ],
};
function icon(c, k, col = '#143080') {
  const g = c.getContext('2d');
  c.width = c.height = 128;
  g.scale(4, 4);
  g.strokeStyle = g.fillStyle = col;
  g.lineWidth = 3;
  g.lineJoin = g.lineCap = 'round';
  const [h, ...l] = IC[k];
  for (let i = 0; i < h.length; i += 2) {
    g.beginPath();
    g.arc(h[i], h[i + 1], 3, 0, 7);
    g.fill();
  }
  l.forEach((p, i) => {
    g.lineWidth = i === l.length - 1 ? 2 : 3.4;
    g.beginPath();
    for (let j = 0; j < p.length; j += 2) g.lineTo(p[j], p[j + 1]);
    g.stroke();
  });
}
// Pixelbild fürs Menü: Himmel, Hang und Sportler in 48×32 Punkten, ohne weiche Kanten
function schild(c, k) {
  const w = (c.width = 48),
    h = (c.height = 32),
    g = c.getContext('2d'),
    r = mkRng(k.length * 13 + k.charCodeAt(0)),
    eis = k === 'curling' || k === 'penalty' || k === 'bob' || k === 'rodel',
    fl = (x) => (eis ? 26 : Math.round(20 + x * 0.17)),
    B = (q, x, y, b, z) => {
      g.fillStyle = q;
      g.fillRect(x, y, b, z);
    };
  ['#1c50c8', '#3478e4', '#58a0f8', '#8cc4fc'].forEach((q, i) => B(q, 0, i * 6, w, 14));
  for (let x = 0; x < w; x++) {
    const y = Math.round(6 + Math.abs(((x + k.length * 5) % 22) - 11) * 0.8 + r() * 1.4);
    B('#7c90b8', x, y, 1, h);
    B('#f4fcff', x, y, 1, 3 + ((r() * 3) | 0));
    B(eis ? '#bce4f4' : '#f4fcff', x, fl(x), 1, h);
    if (x % 2) B(eis ? '#7cc0e0' : '#c4dcf0', x, fl(x) + 3, 1, 1);
  }
  for (let i = 0; i < 5; i++) {
    const x = [2, 7, 38, 42, 46][i],
      y = fl(x) + 1;
    for (let j = 0; j < 7; j++) B(j % 2 ? '#0c5c34' : '#148048', x - (j >> 1), y - 8 + j, (j >> 1) * 2 + 1, 1);
  }
  const m = document.createElement('canvas');
  m.width = m.height = 32;
  const q = m.getContext('2d', { willReadFrequently: true }),
    [kopf, ...l] = IC[k];
  const teil = (f, col, dx = 0, dy = 0) => {
    q.clearRect(0, 0, 32, 32);
    q.lineJoin = q.lineCap = 'round';
    f();
    const d = q.getImageData(0, 0, 32, 32).data;
    g.fillStyle = col;
    for (let i = 0; i < 1024; i++) if (d[i * 4 + 3] > 120) g.fillRect(8 + (i % 32) + dx, (i >> 5) + dy, 1, 1);
  };
  const linie = (p, b) => {
      q.lineWidth = b;
      q.beginPath();
      for (let j = 0; j < p.length; j += 2) q.lineTo(p[j], p[j + 1]);
      q.stroke();
    },
    rund = (z) => {
      for (let i = 0; i < kopf.length; i += 2) {
        q.beginPath();
        q.arc(kopf[i], kopf[i + 1], z, 0, 7);
        q.fill();
      }
    },
    alle = () => {
      l.forEach((p, i) => linie(p, i === l.length - 1 ? 2 : 3.4));
      rund(3);
    };
  // dunkler Umriss, dann Anzug, Gerät und Helm
  for (const [x, y] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    teil(alle, '#08144c', x, y);
  l.forEach((p, i) => teil(() => linie(p, i === l.length - 1 ? 2 : 3.4), i === l.length - 1 ? '#fcd020' : '#e02c34'));
  teil(() => rund(3), '#fff');
}
// Würfel für „Zufall“
function wuerfel(c) {
  c.width = 48;
  c.height = 32;
  const g = c.getContext('2d'),
    B = (q, x, y, b, h) => {
      g.fillStyle = q;
      g.fillRect(x, y, b, h);
    };
  B('#143090', 0, 0, 48, 32);
  for (let i = 0; i < 48; i += 4) for (let j = (i / 4) % 2 ? 2 : 0; j < 32; j += 4) B('#1c48b8', i, j, 2, 2);
  for (const [x, y, p] of [
    [
      7,
      9,
      [
        [2, 2],
        [8, 8],
        [5, 5],
        [8, 2],
        [2, 8],
      ],
    ],
    [
      26,
      5,
      [
        [2, 2],
        [8, 8],
        [5, 5],
      ],
    ],
  ]) {
    B('#08144c', x + 2, y + 2, 15, 15);
    B('#fff', x, y, 15, 15);
    B('#a0b4d4', x + 13, y, 2, 15);
    B('#a0b4d4', x, y + 13, 15, 2);
    for (const [a, b] of p) B('#d82c34', x + a, y + b, 3, 3);
  }
}
// Rechnet ein Bild auf grobe Punkte und wenige Farbstufen herunter, Zwischentöne als Punktraster
function vga(c, w, h) {
  const k = document.createElement('canvas'),
    q = k.getContext('2d', { willReadFrequently: true }),
    M = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  k.width = w;
  k.height = h;
  q.imageSmoothingQuality = 'high';
  q.drawImage(c, 0, 0, w, h);
  const D = q.getImageData(0, 0, w, h),
    d = D.data;
  for (let i = 0; i < d.length; i++) {
    if (i % 4 === 3) continue;
    const p = i >> 2,
      b = (M[(((p / w) | 0) % 4) * 4 + ((p % w) % 4)] + 0.5) / 16,
      v = clamp((d[i] / 255 - 0.5) * 1.22 + 0.5, 0, 1);
    d[i] = Math.min(6, Math.floor(v * 6 + b)) * 42.5;
  }
  c.width = w;
  c.height = h;
  c.getContext('2d').putImageData(D, 0, 0);
}
function face(c) {
  const g = c.getContext('2d'),
    n = NAT[save.nat] || NAT.AUT,
    B = (q, x, y, w, h) => {
      g.fillStyle = q;
      g.fillRect(x, y, w, h);
    },
    H = '#' + new T.Color(n[1]).getHexString(),
    r = mkRng([...(save.name || 'Du')].reduce((a, q) => (a * 31 + q.charCodeAt(0)) | 0, 7)),
    hair = ['#3c2414', '#785020', '#d8a848', '#201c1c'][(r() * 4) | 0];
  c.width = 192;
  c.height = 240;
  g.scale(6, 6);
  const E = (q, x, y, a, b, s = 0, e = 7) => {
      g.fillStyle = q;
      g.beginPath();
      g.ellipse(x, y, a, b, 0, s, e);
      g.fill();
    },
    bg = g.createLinearGradient(0, 0, 0, 40);
  bg.addColorStop(0, '#5fb4f4');
  bg.addColorStop(1, '#d8f0fc');
  g.fillStyle = bg;
  g.fillRect(0, 0, 32, 40);
  E(H, 16, 41, 15, 9);
  E('#ffffff30', 10, 38, 4, 5);
  B('#d99a72', 12.6, 25, 6.8, 8);
  E('#c4835c', 16, 27.5, 3.6, 2);
  E('#fff', 16, 34, 5, 2.4);
  E('#d99a72', 16, 33, 3.9, 1.8);
  E('#e2a57c', 7.6, 18.5, 1.5, 2.5);
  E('#e2a57c', 24.4, 18.5, 1.5, 2.5);
  const sk = g.createLinearGradient(8, 0, 25, 0);
  sk.addColorStop(0, '#f8cda8');
  sk.addColorStop(0.6, '#efb68e');
  sk.addColorStop(1, '#d2916a');
  g.fillStyle = sk;
  g.beginPath();
  g.moveTo(8, 13);
  g.bezierCurveTo(7.6, 24, 10, 30, 16, 30.4);
  g.bezierCurveTo(22, 30, 24.4, 24, 24, 13);
  g.bezierCurveTo(22, 6, 10, 6, 8, 13);
  g.fill();
  g.fillStyle = hair;
  g.beginPath();
  g.moveTo(7.4, 17);
  g.bezierCurveTo(5.5, 4, 12, 3, 17, 3.2);
  g.bezierCurveTo(25, 3.4, 26.4, 9, 24.6, 17);
  g.bezierCurveTo(24, 12.6, 22.6, 11, 20, 10.4);
  g.bezierCurveTo(15, 11.4, 10.5, 10.6, 9, 12);
  g.bezierCurveTo(8, 13.4, 7.8, 15, 7.4, 17);
  g.fill();
  for (const x of [12.4, 19.6]) {
    E('#fff', x, 17.6, 1.9, 1.15);
    E('#2f6ab0', x, 17.6, 1.02, 1.1);
    E('#101828', x, 17.6, 0.5, 0.55);
    E('#fff', x - 0.35, 17.2, 0.28, 0.28);
    g.strokeStyle = hair;
    g.lineWidth = 0.85;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - 2.2, 15.3);
    g.quadraticCurveTo(x, 14.2, x + 2.1, 15.2);
    g.stroke();
  }
  g.strokeStyle = '#c17f5a';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(16.4, 18);
  g.quadraticCurveTo(17.8, 21.6, 15.4, 21.9);
  g.stroke();
  g.fillStyle = '#fff';
  g.strokeStyle = '#a8493e';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(12.6, 24.2);
  g.quadraticCurveTo(16, 25.2, 19.4, 24.2);
  g.quadraticCurveTo(16, 28, 12.6, 24.2);
  g.fill();
  g.stroke();
}
(() => {
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const g = c.getContext('2d');
  [
    '.......##.......',
    '......#..#......',
    '.#...#....#...#.',
    '#.#.#......#.#.#',
    '.#...#....#...#.',
    '......#..#......',
    '.......##.......',
    '................',
    '##..........##..',
    '..#........#..#.',
    '...#..##..#....#',
    '....##..##......',
    '...#..##..#....#',
    '..#........#..#.',
    '##..........##..',
    '................',
  ].forEach((l, y) =>
    [...l].forEach((q, x) => {
      if (q === '#') {
        g.fillStyle = '#6494f4';
        g.fillRect(x, y, 1, 1);
      }
    }),
  );
  document.documentElement.style.setProperty('--knit', `url(${c.toDataURL()})`);
})();
function paintMenu() {
  const c = $('mP'),
    g = c.getContext('2d'),
    r = mkRng(77),
    W1 = 1600,
    H1 = 900;
  c.width = W1;
  c.height = H1;
  const sk = g.createLinearGradient(0, 0, 0, 460);
  sk.addColorStop(0, '#1f6fe0');
  sk.addColorStop(0.6, '#69b7fb');
  sk.addColorStop(1, '#d6effc');
  g.fillStyle = sk;
  g.fillRect(0, 0, W1, H1);
  const k = panoC.width / 3072;
  g.drawImage(panoC, 300 * k, 0, 1500 * k, 440 * k, 0, -20, W1, 500);
  const q = g.createLinearGradient(0, 430, 0, H1);
  q.addColorStop(0, '#cfeaf7');
  q.addColorStop(0.35, '#eef9fe');
  q.addColorStop(1, '#b9dff0');
  g.fillStyle = q;
  g.beginPath();
  g.moveTo(0, 455);
  g.bezierCurveTo(300, 380, 520, 470, 800, 430);
  g.bezierCurveTo(1100, 390, 1350, 470, W1, 410);
  g.lineTo(W1, H1);
  g.lineTo(0, H1);
  g.fill();
  const lanes = [
      [230, 440, 60, 950, 60],
      [430, 440, 640, 950, 54],
      [690, 450, 520, 950, 44],
      [900, 430, 1120, 950, 62],
      [1120, 430, 900, 880, 40],
      [1280, 440, 1520, 950, 64],
    ],
    on = (x, y) => {
      for (const [a, b, e, z, w] of lanes) {
        const t = (y - b) / (z - b);
        if (t < 0) continue;
        if (Math.abs(x - (mix(a, e, t) + Math.sin(t * 7 + a) * 38 * (t + 0.2))) < w * (0.3 + t) * 0.62 + 8) return 1;
      }
      return 0;
    };
  for (const [a, b, e, z, w] of lanes)
    for (let i = 0; i <= 500; i++) {
      const t = i / 500,
        x = mix(a, e, t) + Math.sin(t * 7 + a) * 38 * (t + 0.2),
        v = w * (0.3 + t);
      g.fillStyle = 'rgba(120,185,220,.10)';
      g.fillRect(x - v / 2 - 5, mix(b, z, t), v + 10, 2.2);
      g.fillStyle = 'rgba(255,255,255,.75)';
      g.fillRect(x - v / 2, mix(b, z, t), v, 1.4);
    }
  const im = [];
  for (let i = 0; i < 2100; i++) {
    const y = 440 + Math.pow(r(), 0.85) * 470,
      x = r() * W1;
    if (on(x, y) || fbm(x * 0.006 + 2, y * 0.011) < 0.38) continue;
    im.push([x, y, 1.5 + (y - 440) / 110]);
  }
  for (let i = 0; i < 34; i++) {
    const x = 600 + r() * 420,
      y = 735 + r() * 110;
    if (!on(x, y)) im.push([x, y, 0]);
  }
  im.sort((a, b) => a[1] - b[1]).forEach(([x, y, z], i) => {
    if (z) {
      g.fillStyle = 'rgba(40,90,140,.22)';
      g.beginPath();
      g.ellipse(x + z * 4, y, z * 6, z * 1.5, 0, 0, 7);
      g.fill();
      tr2(g, x, y, z);
      return;
    }
    const w = 26 + (i % 5) * 4,
      h = 16;
    g.fillStyle = 'rgba(40,90,140,.25)';
    g.beginPath();
    g.ellipse(x + w * 0.6, y + h, w * 0.8, 5, 0, 0, 7);
    g.fill();
    g.fillStyle = ['#b9683a', '#d18a4c', '#9c4f2c', '#e0bd8e'][i % 4];
    g.fillRect(x, y, w, h);
    g.fillStyle = '#ffe38a';
    for (let j = 0; j < 3; j++) g.fillRect(x + 4 + j * 8, y + 6, 4, 5);
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(x - 4, y + 2);
    g.lineTo(x + w / 2, y - 11);
    g.lineTo(x + w + 4, y + 2);
    g.fill();
    g.fillStyle = '#cfe6f4';
    g.beginPath();
    g.moveTo(x + w / 2, y - 11);
    g.lineTo(x + w + 4, y + 2);
    g.lineTo(x + w / 2, y + 2);
    g.fill();
  });
  g.strokeStyle = '#2c3f57';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(1010, 850);
  g.lineTo(790, 420);
  g.stroke();
  for (let i = 0; i < 9; i++) {
    const x = 1010 - i * 26,
      y = 850 - i * 51;
    g.fillStyle = '#2c3f57';
    g.fillRect(x - 1.5, y, 3, 26);
    g.fillStyle = '#e2303a';
    g.beginPath();
    g.roundRect(x - 20, y - 22, 15, 12, 4);
    g.fill();
  }
  // Die Karriere zeigt dasselbe Bild ungerastert
  const f = $('cP');
  f.width = W1;
  f.height = H1;
  f.getContext('2d').drawImage(c, 0, 0);
  vga(c, 480, 270);
}
/* Streckenkarte: von oben gesehen, Start oben */
let mapT = null;
function drawMap() {
  $('mk').style.display = '';
  if (cur.karte) {
    mapT = null;
    cur.karte();
    return;
  }
  const c = $('mapC'),
    g = c.getContext('2d'),
    w = 150,
    h = 230,
    r = mkRng(31);
  c.width = 450;
  c.height = 690;
  g.scale(3, 3);
  const kl = 1;
  g.fillStyle = '#f4fcff';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = 'rgba(150,205,230,.13)';
    g.beginPath();
    g.ellipse(r() * w, r() * h, 6 + r() * 16, 2 + r() * 5, 0.3, 0, 7);
    g.fill();
  }
  const L = cur.mapPts(),
    dot = (p, q, z = 2) => {
      g.fillStyle = q;
      g.beginPath();
      g.arc(p[0], p[1], z * 0.62, 0, 7);
      g.fill();
    };
  let a = 1e9,
    b = -1e9,
    e = 1e9,
    f = -1e9;
  for (const p of L) {
    a = Math.min(a, p[0]);
    b = Math.max(b, p[0]);
    e = Math.min(e, p[1]);
    f = Math.max(f, p[1]);
  }
  const side = cur.side,
    sy = (h - 44) / (f - e),
    sx = side ? (w - 20) / (b - a) : Math.min((w - 46) / Math.max(b - a, 1), sy * 3.4);
  let S1 = [sx, sy];
  if (cur.iso) {
    const q = Math.min(sx, sy);
    S1 = [q, q];
  }
  const mx = (a + b) / 2,
    my = (e + f) / 2,
    k = side ? 1 : -1;
  mapT = (x, y) => [w / 2 + k * (x - mx) * S1[0], h / 2 + (y - my) * S1[1]];
  const pt = L.map((p) => mapT(...p));
  if (kl) {
    g.clearRect(0, 0, w, h);
    g.lineCap = g.lineJoin = 'round';
    const li = (q, z, l = pt) => {
      g.strokeStyle = q;
      g.lineWidth = z;
      g.beginPath();
      l.forEach((p) => g.lineTo(...p));
      g.stroke();
    };
    li('rgba(255,255,255,.16)', 13);
    li('#fff', 4.5);
    for (const q of cur.gates || [])
      if (q.d) {
        const m = mapT(q.x, q.d);
        dot([m[0] + (q.c ? 7 : -7), m[1]], q.c ? '#5b9dff' : '#ff3b46', 3.4);
      }
    for (const q of cur.R || []) {
      const m = mapT(W.cx(q), q);
      dot(m, '#0b1322', 9);
      dot(m, '#ffd166', 6);
    }
    const z = pt[pt.length - 1];
    if (!cur.iso) {
      dot(z, '#0b1322', 13);
      dot(z, '#fff', 9);
      dot(z, '#ff3b46', 5);
    }
    if (cur.mapX) cur.mapX(g, mapT);
    return;
  }
  if (side) {
    g.fillStyle = '#58acfc';
    g.fillRect(0, 0, w, h);
    {
      const k = panoC.width / 3072;
      g.drawImage(panoC, 200 * k, 0, 900 * k, 440 * k, 0, 56, 150, 74);
    }
    g.fillStyle = '#dcf8fc';
    g.fillRect(0, 126, w, h);
    g.fillStyle = '#dcf8fc';
    g.beginPath();
    g.moveTo(-5, h);
    g.lineTo(-5, pt[0][1] + 14);
    pt.forEach((p, i) => g.lineTo(p[0], p[1] + (L[i][0] < 0 ? 10 : 2)));
    g.lineTo(w + 5, pt[pt.length - 1][1]);
    g.lineTo(w + 5, h);
    g.fill();
    const tl = [];
    for (let i = 0; i < 110; i++) {
      const q = pt[(r() * pt.length) | 0];
      tl.push([q[0] + r() * 4, q[1] + 18 + r() * 90]);
    }
    tl.sort((a, b) => a[1] - b[1]).forEach((q) => tr2(g, q[0], q[1], 0.9));
    g.strokeStyle = '#1c50c8';
    g.lineWidth = 2;
    g.beginPath();
    pt.forEach((p, i) => (L[i][0] <= 0 ? g.lineTo(p[0], p[1]) : 0));
    g.stroke();
    return;
  }
  const near = (x, y) => {
    let m = 1e9;
    for (let i = 0; i < pt.length; i += 2) m = Math.min(m, (pt[i][0] - x) ** 2 + (pt[i][1] - y) ** 2);
    return Math.sqrt(m);
  };
  const tl = [];
  for (let i = 0; i < 620; i++) {
    const x = r() * w,
      y = r() * h;
    if (
      fbm(x * 0.035 + 3, y * 0.035) < 0.43 ||
      near(x, y - 3) < (cur.iso ? 11 : 9) ||
      (cur.mapX && Math.abs(x - 75) < 30 && Math.abs(y - 115) < 85) ||
      Math.abs(y - 60 - x * 0.75) < 5
    )
      continue;
    tl.push([x, y]);
  }
  for (const q of tl) {
    g.fillStyle = 'rgba(50,110,150,.2)';
    g.beginPath();
    g.ellipse(q[0] + 3, q[1], 4, 1.4, 0, 0, 7);
    g.fill();
  }
  for (const [q, z] of [
    ['#a4e0f0', 7],
    ['#fff', 5],
    ['#2c84f0', 3],
  ]) {
    g.strokeStyle = q;
    g.lineWidth = z;
    g.lineJoin = 'round';
    g.beginPath();
    pt.forEach((p) => g.lineTo(...p));
    g.stroke();
  }
  if (!cur.iso) {
    g.strokeStyle = '#606c7c';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, 60);
    g.lineTo(w, 60 + w * 0.75);
    g.stroke();
    for (let x = 6; x < w; x += 16) {
      if (near(x, 60 + x * 0.75) < 6) continue;
      g.fillStyle = '#404c5c';
      g.fillRect(x, (58 + x * 0.75) | 0, 1, 8);
      g.fillRect(x - 3, (58 + x * 0.75) | 0, 7, 1);
    }
  }
  for (const q of cur.gates || [])
    if (q.d) dot([mapT(q.x, q.d)[0] + (q.c ? 5 : -5), mapT(q.x, q.d)[1]], q.c ? '#1c48e0' : '#e42c2c');
  for (const q of cur.R || []) {
    const p = mapT(W.cx(q), q);
    g.fillStyle = '#fff';
    g.fillRect((p[0] - 26) | 0, (p[1] - 4) | 0, 18, 9);
    g.fillStyle = '#143080';
    g.fillRect((p[0] - 26) | 0, (p[1] - 4) | 0, 3, 9);
    for (let i = 0; i < 4; i++) dot([p[0] - 20 + i * 4, p[1]], '#e42c2c');
  }
  tl.sort((a, b) => a[1] - b[1]).forEach((q) => tr2(g, ...q));
  const hut = (p, q) => {
    g.fillStyle = '#8c4c20';
    g.fillRect((p[0] - 7) | 0, (p[1] - 5) | 0, 14, 8);
    g.fillStyle = '#fff';
    g.fillRect((p[0] - 8) | 0, (p[1] - 7) | 0, 16, 3);
    g.fillStyle = q;
    g.fillRect((p[0] + 8) | 0, (p[1] - 13) | 0, 1, 14);
    g.fillRect((p[0] + 9) | 0, (p[1] - 13) | 0, 6, 4);
  };
  if (!cur.iso) {
    const z = pt[pt.length - 1];
    hut([pt[0][0] - 12, pt[0][1] - 3], '#1c48e0');
    hut([z[0] + 13, z[1] + 3], '#e42c2c');
    for (let i = 0; i < 46; i++)
      dot([z[0] - 8 - r() * 22, z[1] - 4 + r() * 13], ['#e42c2c', '#f8c820', '#1c60e0', '#28a050'][i % 4]);
  }
  if (cur.mapX) cur.mapX(g, mapT);
}
function mark() {
  if (!mapT || !actor) return;
  const p = actor.position,
    q = cur.side ? mapT(-p.z, -p.y) : mapT(p.x, -p.z);
  $('mk').style.left = clamp(q[0] / 1.5, 2, 98) + '%';
  $('mk').style.top = clamp(q[1] / 2.3, 2, 98) + '%';
}
