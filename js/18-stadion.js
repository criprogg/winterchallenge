/* ───────── Stadion: Eröffnung und Siegerehrung ───────── */
let stg = null;
function stage(top) {
  newWorld('nacht');
  builtKey = '';
  W.h = null;
  flakes.visible = true;
  if (actor) actor.visible = false;
  stg = { t: 0, top, f: [] };
  grid(
    9,
    9,
    (i, j) => {
      const x = (j - 4) * 14,
        z = (4 - i) * 14;
      return [V(x, 0, z), [x / 8, z / 8], [0.85, 0.9, 1]];
    },
    stoff({ color: 0xeef6fc, map: snowTex, vertexColors: true }),
  );
  const wall = (r0, y0, r1, y1, c) =>
    grid(
      25,
      2,
      (i, j) => {
        const a = (i / 24) * PI * 2,
          q = j ? r1 : r0;
        return [V(Math.cos(a) * q, j ? y1 : y0, -Math.sin(a) * q)];
      },
      mat(c, { side: T.DoubleSide }),
    );
  wall(33, 0, 33, 2.4, 0x2c4cc8);
  wall(33, 2.4, 60, 15, 0x1c2454);
  wall(60, 15, 60, 17, 0xe4222d);
  const r = mkRng(5),
    l = [];
  for (let k = 0; k < 11; k++)
    for (let i = 0; i < 112; i++) {
      const a = ((i + r() * 0.7) / 112) * 2 * PI,
        q = 34.5 + k * 2.3;
      if (r() < 0.1) continue;
      l.push([Math.cos(a) * q, 2.2 + k * 1.07, Math.sin(a) * q, 1.35, 2.7, 8 + ((r() * 4) | 0) * 2, 1, r()]);
    }
  for (let i = 0; i < 70; i++) {
    const a = r() * 2 * PI,
      k = r() * 11;
    l.push([Math.cos(a) * (34 + k * 2.3), 4 + k * 1.07, Math.sin(a) * (34 + k * 2.3), 3, 6, 6, 4, r()]);
  }
  const C6 = [
    [0.95, 0.12, 0.15],
    [0.15, 0.4, 1],
    [1, 0.85, 0.1],
    [0.15, 0.75, 0.35],
    [1, 0.45, 0.1],
  ];
  if (!top) {
    for (let i = 0; i < 170; i++) l.push([(r() - 0.5) * 56, -1, (r() - 0.5) * 56, 1.5, 3, 3, 2, r(), C6[i % 5]]);
    for (let i = 0; i < 46; i++) l.push([(r() - 0.5) * 8, 1, (r() - 0.5) * 8, 1.7, 3.4, 4, 3, r()]);
  }
  sprites(l);
  const by = top ? -24 : 0,
    p = box(1.6, top ? 9 : 7, 1.6, mat(0xdfe6fb));
  p.position.set(top ? 9 : 0, top ? 4.5 : 3.5, top ? 14 : 0);
  const bo = new T.Mesh(new T.CylinderGeometry(2.4, 1, 1.5, 8), mat(0xd8a828));
  bo.position.copy(p.position);
  bo.position.y = top ? 9.6 : 7.6;
  W.g.add(p, bo);
  stg.fire = [bo.position.x, bo.position.y + 0.4, bo.position.z];
  if (top) light();
  const pole = (k, x, z, h, y) => {
    const q = box(0.16, h, 0.16, mat(0xf4f6ff));
    q.position.set(x, h / 2, z);
    const t = new T.CanvasTexture(flag(k).c);
    t.colorSpace = T.SRGBColorSpace;
    t.magFilter = t.minFilter = T.NearestFilter;
    t.generateMipmaps = false;
    const f = new T.Mesh(new T.PlaneGeometry(2.7, 1.8, 6, 1), new T.MeshBasicMaterial({ map: t, side: T.DoubleSide }));
    f.position.set(x, y, z);
    if (top) f.rotation.y = PI;
    W.g.add(q, f);
    stg.f.push(f);
    f.x0 = x;
    return f;
  };
  if (top) {
    [
      [1, 0, 1.5],
      [0, -2.1, 1],
      [2, 2.1, 0.65],
    ];
    const X = [0, 2.1, -2.1],
      Hh = [1.5, 1, 0.65];
    stg.a = top.map((x, i) => {
      const b = box(2, Hh[i], 1.7, mat([0xe8b820, 0xb8c4dc, 0xb87840][i]));
      b.position.set(X[i], Hh[i] / 2, 0);
      const a = athlete({ skis: 0, poles: false, kopf: 'muetze', nat: x.me ? null : x.n || x.na, gesicht: 1 });
      a.position.set(X[i], Hh[i], 0);
      a.to(PO.stand, 1);
      const m = box(0.2, 0.2, 0.05, mat([0xfcd83c, 0xe0e8f8, 0xd89050][i]));
      m.position.set(X[i], Hh[i] + 1.22, -0.33);
      W.g.add(b, a, m);
      const f = pole(x.na, X[i] * 1.75, 6, [9.5, 8.4, 7.6][i], 2);
      f.y1 = [8.4, 7.2, 6.4][i];
      return a;
    });
  } else
    Object.keys(NAT).forEach((k, i, A) => {
      const a = (i / A.length) * 2 * PI + 0.2;
      pole(k, Math.cos(a) * 25, Math.sin(a) * 25, 7, 6);
    });
  C.fov = 50;
}
function light() {
  sprites([[...stg.fire, 4.4, 8.8, 7, 5, 0]]);
}
const CAP = [
  [0.3, 'Willkommen!'],
  [4.2, 'Das Feuer brennt'],
  [8.2, 'Die Spiele sind eröffnet'],
];
function stageStep(dt) {
  stg.t += dt;
  const t = stg.t,
    k = clamp(t / 5, 0, 1);
  W.excite = stg.top ? 0.75 : 0.55 + 0.4 * ss(4, 5, t);
  stg.f.forEach((f, i) => {
    if (stg.top) f.position.y = mix(2, f.y1, k);
    const p = f.geometry.attributes.position,
      s = stg.top ? 1 : 1;
    for (let q = 0; q < p.count; q++) {
      const u = (p.getX(q) + 1.35) / 2.7;
      p.setZ(q, Math.sin(t * 6 + u * 5 + i) * 0.28 * u);
    }
    p.needsUpdate = true;
    f.position.x = f.x0 + (stg.top ? -1.4 : 1.4);
  });
  if (stg.top) {
    stg.a.forEach((a, i) => a.to(t % 4 > 1 + i * 0.5 ? PO.cheer : PO.stand, 1 - Math.exp(-6 * dt)));
    const q = Math.sin(t * 0.25) * 0.25;
    C.position.set(Math.sin(q) * 13, 3.4, -Math.cos(q) * 13);
    C.up.set(0, 1, 0);
    C.lookAt(0, 3.1, 0);
    const p = C.aspect < 1;
    C.fov = p ? 66 : 46;
    C.updateProjectionMatrix();
    p ? C.setViewOffset(vw, vh, 0, vh * 0.29, vw, vh) : C.setViewOffset(vw, vh, -vw * 0.2, 0, vw, vh);
  } else {
    const a = t * 0.16 + 0.8;
    C.position.set(Math.cos(a) * 22, mix(17, 8, ss(0, 9, t)), Math.sin(a) * 22);
    C.up.set(0, 1, 0);
    C.lookAt(0, mix(5, 10, ss(3, 8, t)), 0);
    C.fov = C.aspect < 1 ? 80 : 60;
    C.updateProjectionMatrix();
    if (t > 4 && !stg.lit) {
      stg.lit = 1;
      light();
      cheer();
    }
    for (const c of CAP)
      if (t - dt < c[0] && t >= c[0]) {
        $('msg').style.color = '#fcf054';
        say(c[1], 3.2);
      }
    if (t > 12.5) skip();
  }
}
function skip() {
  if (mode === 'boot') {
    audio();
    save.ich ? menu() : wer();
    return;
  }
  if (mode === 'open') {
    mode = 'x';
    $('msg').classList.remove('on');
    music(false);
    intro(cup.l[0]);
  }
}
function opening() {
  stage(null);
  mode = 'open';
  show('open');
  $('hud').classList.add('on');
  music(true);
}
