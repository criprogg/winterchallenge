/* ───────── Sportlerfigur ───────── */
const PK = [
  'torso',
  'head',
  'arL',
  'arR',
  'arZ',
  'el',
  'thL',
  'thR',
  'shL',
  'shR',
  'outL',
  'outR',
  'roll',
  'V',
  'pole',
  'lift',
  'tw',
  'hy',
];
const pose = (o) => {
  const p = {
    torso: -0.3,
    head: 0.2,
    arL: 0.6,
    arR: 0.6,
    arZ: 0.25,
    el: 0.7,
    th: 0.5,
    sh: -0.7,
    outL: 0,
    outR: 0,
    roll: 0,
    V: 0,
    pole: -0.9,
    lift: 0,
    tw: 0,
    hy: 0,
    ...o,
  };
  p.thL ??= p.th;
  p.thR ??= p.th;
  p.shL ??= p.sh;
  p.shR ??= p.sh;
  return p;
};
const PO = {
  stand: pose({}),
  carve: pose({ torso: -0.75, head: 0.6, arL: 1.25, arR: 1.25, arZ: 0.55, el: 0.5, th: 1.05, sh: -1.35, pole: -1 }),
  tuck: pose({ torso: -1.32, head: 1.1, arL: 2.35, arR: 2.35, arZ: -0.05, el: 0.55, th: 1.55, sh: -2.0, pole: -1.45 }),
  air: pose({ torso: -0.95, head: 0.7, arL: 1.3, arR: 1.3, arZ: 0.9, el: 0.4, th: 1.3, sh: -1.7, pole: -1.2 }),
  fall: pose({
    torso: -1.1,
    head: 0.2,
    arL: 2.4,
    arR: 0.3,
    arZ: 1.2,
    el: 0.3,
    thL: 1.5,
    thR: 0.2,
    shL: -0.6,
    shR: -1.6,
    outL: 0.5,
    outR: 0.7,
    roll: 1.35,
    V: 0.5,
  }),
  inrun: pose({ torso: -1.42, head: 1.2, arL: -0.05, arR: -0.05, arZ: 0.08, el: 0, th: 1.55, sh: -2.15 }),
  sit: pose({ torso: -0.2, head: 0.1, arL: 0.3, arR: 0.3, arZ: 0.35, el: 0.2, th: 1.35, sh: -1.3 }),
  fly: pose({
    torso: -1.22,
    head: 0.85,
    arL: -0.05,
    arR: -0.05,
    arZ: 0.2,
    el: 0,
    th: -1.0,
    sh: 0,
    V: 0.17,
    outL: 0.13,
    outR: 0.13,
  }),
  tele: pose({ torso: -0.15, head: 0.05, arL: 0.1, arR: 0.1, arZ: 1.45, el: 0, thL: 1.0, thR: -0.05, shL: -1.0, shR: -0.85 }),
  cheer: pose({ torso: 0.05, head: 0.1, arL: 2.9, arR: 2.9, arZ: 0.35, el: 0.1, th: 0.15, sh: -0.25, pole: 2.8 }),
  run: pose({ torso: -0.8, head: 0.6, arL: 1.5, arR: 1.5, arZ: 0.1, el: 0.2, th: 0.6, sh: -0.8 }),
};
const carve = (w) => {
  const k = clamp(w * 1.5, -1, 1),
    a = Math.max(0, k),
    b = Math.max(0, -k),
    c = Math.abs(k);
  return {
    ...PO.carve,
    torso: -0.72 - 0.12 * c,
    thL: 0.98 + 0.42 * b - 0.2 * a,
    thR: 0.98 + 0.42 * a - 0.2 * b,
    shL: -1.28 - 0.45 * b + 0.25 * a,
    shR: -1.28 - 0.45 * a + 0.25 * b,
    outL: 0.05 + 0.1 * a,
    outR: 0.05 + 0.1 * b,
    arL: 1.2 + 0.3 * b,
    arR: 1.2 + 0.3 * a,
    arZ: 0.55 + 0.2 * c,
    // Oberkörper bleibt talwärts, der Blick geht in die Kurve
    tw: 0.24 * k,
    hy: -0.5 * k,
  };
};
const numC = {},
  numT = () =>
    (numC.t ??= cv(128, 106, (g) => {
      g.fillStyle = '#12337f';
      g.font = '800 104px "Saira Extra Condensed","Arial Narrow",Arial';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('7', 64, 58);
    }));
function bake(g) {
  g.renderOrder = 2;
  const l = [],
    k = [],
    kg = [];
  for (const c of [...g.children]) {
    if (c.isMesh && !c.isSkinnedMesh && !c.material.map) {
      c.updateMatrix();
      const q = (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone()).applyMatrix4(c.matrix);
      (c.material.userData.g ? kg : k).push([q, c.material.color]);
      g.remove(c);
    } else l.push(c);
  }
  for (const [q, t] of [
    [k, bakeM],
    [kg, bakeG],
  ])
    if (q.length) {
      const m = new T.Mesh(merge(q), t);
      m.castShadow = m.receiveShadow = true;
      m.renderOrder = 2;
      g.add(m);
    }
  l.forEach((c) => {
    c.isMesh ? (c.renderOrder = 2) : bake(c);
  });
}
// Stoff und Lack: zwei Materialien, Lack spiegelt den Himmel
const rim = (m) => {
  m.onBeforeCompile = (o) => {
    o.fragmentShader = o.fragmentShader.replace(
      '#include <opaque_fragment>',
      'outgoingLight+=vec3(.60,.78,1.)*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.)*.20;\n#include <opaque_fragment>',
    );
  };
  return m;
};
const bakeM = PLAK
    ? stoff({ vertexColors: true })
    : rim(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, envMapIntensity: 0.35 })),
  bakeG = PLAK
    ? bakeM
    : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.14, metalness: 0.12, envMapIntensity: 0.9 });
let tick = 0;
const GL = (c) => {
  const m = mat(c);
  m.userData.g = 1;
  return m;
};
function umgebung() {
  if (PLAK) return;
  const q = new T.Scene();
  q.add(
    new T.Mesh(
      new T.SphereGeometry(10, 32, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 d;void main(){vec3 n=normalize(d);vec3 k=n.y>0.?mix(vec3(.75,.88,1.),vec3(.10,.30,.75),smoothstep(0.,.8,n.y)):mix(vec3(.62,.74,.86),vec3(.80,.87,.94),smoothstep(0.,-.5,n.y));k*=mix(1.,.35,smoothstep(.05,.0,abs(n.y-.06)));k+=vec3(9.,8.,6.5)*smoothstep(.985,.998,dot(n,normalize(vec3(-.5,.62,.42))));gl_FragColor=vec4(k,1.);}',
      }),
    ),
  );
  const p = new T.PMREMGenerator(R);
  bakeM.envMap = bakeG.envMap = p.fromScene(q, 0.01).texture;
  p.dispose();
}
// Schlauch aus einem Profil, dessen unterer Teil am zweiten Gelenk hängt
const HAUT = [];
function haut(a, b, pts, j, col, sx = 1, sz = 1, form) {
  const cu = new T.CatmullRomCurve3(
      pts.map((p) => V(p[0], p[1], 0)),
      false,
      'centripetal',
    )
      .getPoints(54)
      .map((p) => new T.Vector2(Math.max(p.x, 0.0001), p.y)),
    g = new T.LatheGeometry(cu, 28),
    p = g.attributes.position,
    n = p.count,
    I = new Uint16Array(n * 4),
    U = new Float32Array(n * 4),
    K = new Float32Array(n * 3),
    c = new T.Color();
  const up = form;
  for (let i = 0; i < n; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      w = up ? ss(-0.05, 0.11, y) : ss(j + 0.075, j - 0.075, y);
    I[i * 4 + 1] = 1;
    U[i * 4] = 1 - w;
    U[i * 4 + 1] = w;
    c.set(col(Math.atan2(x, z), y));
    K.set([c.r, c.g, c.b], i * 3);
    const f = form ? form(x, y, z) : [x * sx, y, z * sz];
    p.setXYZ(i, ...f);
  }
  g.computeVertexNormals();
  /* Naht glätten */ {
    const N = g.attributes.normal,
      m = 55;
    for (let i = 0; i < m; i++) {
      const e = 28 * m + i,
        x = N.getX(i) + N.getX(e),
        y = N.getY(i) + N.getY(e),
        z = N.getZ(i) + N.getZ(e),
        l = Math.hypot(x, y, z) || 1;
      N.setXYZ(i, x / l, y / l, z / l);
      N.setXYZ(e, x / l, y / l, z / l);
    }
  }
  g.setAttribute('skinIndex', new T.BufferAttribute(I, 4));
  g.setAttribute('skinWeight', new T.BufferAttribute(U, 4));
  g.setAttribute('color', new T.BufferAttribute(K, 3));
  const m = new T.SkinnedMesh(g, bakeM);
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  m.renderOrder = 2;
  a.add(m);
  HAUT.push([m, a, b]);
}
const lathe = (p, a = 0, b = 2 * PI, n = 18, k = 1) =>
  new T.LatheGeometry(
    p.map(([q, y]) => new T.Vector2(Math.max(q * k, 0.0001), y)),
    b < 4 ? Math.max(4, n >> 1) : n,
    a,
    b,
  );
// Körperformen als Drehprofile: [Radius, Höhe]
const TH = [
    [0.064, -0.45],
    [0.074, -0.37],
    [0.094, -0.24],
    [0.109, -0.1],
    [0.108, -0.01],
    [0.075, 0.06],
    [0, 0.08],
  ],
  SHI = [
    [0.043, -0.45],
    [0.05, -0.36],
    [0.068, -0.22],
    [0.069, -0.13],
    [0.062, -0.03],
    [0.045, 0.04],
    [0, 0.06],
  ],
  UA = [
    [0.043, -0.31],
    [0.052, -0.23],
    [0.06, -0.12],
    [0.066, -0.02],
    [0.055, 0.05],
    [0, 0.08],
  ],
  FA = [
    [0.034, -0.29],
    [0.041, -0.21],
    [0.051, -0.09],
    [0.048, -0.01],
    [0.035, 0.035],
    [0, 0.05],
  ],
  TO = [
    [0.09, -0.07],
    [0.142, -0.01],
    [0.143, 0.08],
    [0.14, 0.16],
    [0.158, 0.27],
    [0.18, 0.38],
    [0.183, 0.45],
    [0.163, 0.52],
    [0.105, 0.575],
    [0.058, 0.61],
    [0.05, 0.68],
  ];
function skiG(w, l, h, lift) {
  const g = new T.BoxGeometry(w, h, l, 2, 1, 28).translate(0, 0, -l * 0.08),
    p = g.attributes.position,
    a = -l * 0.58,
    b = l * 0.42;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i),
      t = clamp((a + l * 0.17 - z) / (l * 0.17), 0, 1),
      e = clamp((z - b + l * 0.05) / (l * 0.05), 0, 1),
      m = (z - (a + b) / 2) / (l / 2);
    p.setY(i, p.getY(i) + t * t * lift + e * e * 0.012);
    p.setX(i, p.getX(i) * (0.8 + 0.22 * m * m) * (1 - t * t * 0.62));
  }
  g.computeVertexNormals();
  return g;
}
function athlete({
  skis = 1.9,
  poles = true,
  rifle = false,
  skiCol = 0xe4222d,
  nat = save.nat,
  kopf = 'helm',
  gesicht = 0,
} = {}) {
  const [, c1, c2] = NAT[nat] || NAT.AUT,
    dk = new T.Color(c1).multiplyScalar(0.38),
    ton = [...nat].reduce((s, c) => s + c.charCodeAt(0), 0),
    SKC = [0xe8b48c, 0xf0c4a0, 0xdca27a, 0xe8b48c, 0xc98d66][ton % 5],
    HAAR = [0x3c2414, 0x7a5226, 0xc99a45, 0x1f1a1a, 0x8c3f1c][(ton >> 1) % 5],
    A = mat(c1),
    B = mat(c2),
    C2 = mat(dk),
    D = mat(0x15193a),
    SK = mat(SKC),
    WH = mat(0xffffff),
    GY = mat(0x8b95a8),
    r = new T.Group(),
    hip = new T.Group();
  r.add(hip);
  const M = (g, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
      const k = new T.Mesh(g, m);
      k.position.set(x, y, z);
      k.scale.set(sx, sy, sz);
      return k;
    },
    SP = (q, m, ...a) => M(new T.SphereGeometry(q, 20, 14), m, ...a);
  const to = new T.Group();
  hip.add(to);
  haut(
    hip,
    to,
    [
      [0, -0.135],
      [0.06, -0.13],
      [0.112, -0.095],
      [0.142, -0.04],
      [0.146, 0.02],
      [0.137, 0.09],
      [0.134, 0.15],
      [0.15, 0.25],
      [0.172, 0.35],
      [0.18, 0.43],
      [0.168, 0.5],
      [0.118, 0.555],
      [0.066, 0.59],
      [0.052, 0.63],
      [0.05, 0.66],
    ].map((p) => [p[0], p[1]]),
    0.02,
    (f, y) => {
      const se = Math.abs(Math.abs(f) - PI / 2) < 0.42;
      if (y > 0.6) return SKC;
      if (y > 0.125 && y < 0.515) return y < 0.142 || y > 0.5 ? dk : 0xffffff;
      return y < 0.125 && se ? dk : c1;
    },
    1,
    1,
    (x, y, z) => {
      const t = ss(-0.02, 0.16, y),
        b = Math.exp(-(((y + 0.035) / 0.062) ** 2));
      return [
        x * mix(1.1, 1.13, t),
        y,
        z * mix(0.9, 0.76, t) + (z > 0 ? b * 0.036 * (0.55 + 0.45 * Math.min(1, Math.abs(x) / 0.06)) : 0),
      ];
    },
  );
  HAUT[HAUT.length - 1].inv = 1;
  to.add(SP(0.052, SK, 0, 0.64, 0, 1, 1.3, 1));
  const nr = M(
    lathe(
      [
        [0.166, 0.2],
        [0.171, 0.27],
        [0.193, 0.38],
        [0.195, 0.43],
      ],
      -0.62,
      1.24,
      16,
    ),
    stoff({ map: numT(), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }),
    0,
    0,
    0,
    1.09,
    1,
    0.76,
  );
  to.add(nr);
  // Kopf: Gesicht, dann Helm, Mütze oder Rennhaube
  const he = new T.Group();
  he.position.y = 0.66;
  to.add(he);
  const band = (q, y, h, m, a = 0, b = 2 * PI) =>
    M(
      lathe(
        [
          [q * 0.97, y - h],
          [q, y - h * 0.5],
          [q, y + h * 0.5],
          [q * 0.96, y + h],
        ],
        a,
        b,
        26,
      ),
      m,
      0,
      0,
      0,
      0.9,
      1,
      1.06,
    );
  he.add(
    SP(0.108, SK, 0, 0.115, -0.012, 0.92, 1.22, 1.03),
    SP(0.019, SK, 0, 0.095, -0.128, 1, 1.3, 1.1),
    SP(0.05, SK, 0, 0.02, -0.062, 1, 0.8, 1),
  );
  he.add(M(new T.BoxGeometry(0.05, 0.008, 0.02), mat(0xa8503f), 0, 0.048, -0.106));
  const lens = GL(kopf === 'helm' ? 0xff7a14 : 0x142440);
  if (kopf === 'helm') {
    const HB = GL(c2),
      HA = GL(c1);
    const sh = M(new T.SphereGeometry(0.143, 40, 28, 0, 2 * PI, 0, 1.72), HB, 0, 0.145, 0.012, 0.93, 1.04, 1.1);
    sh.rotation.x = 0.3;
    he.add(sh);
    const st = M(new T.SphereGeometry(0.1445, 8, 28, PI / 2 - 0.2, 0.4, 0, 1.6), HA, 0, 0.145, 0.012, 0.93, 1.04, 1.1);
    st.rotation.x = 0.3;
    he.add(st);
    for (const e of [-1, 1]) he.add(SP(0.045, HB, e * 0.108, 0.085, 0.01, 0.55, 1.2, 1));
    he.add(
      band(0.146, 0.142, 0.019, D),
      band(0.142, 0.138, 0.043, GY, PI - 0.98, 1.96),
      band(0.147, 0.138, 0.034, lens, PI - 0.88, 1.76),
    );
  } else {
    const hut = kopf === 'haube' ? A : B;
    const sh = M(
      new T.SphereGeometry(kopf === 'haube' ? 0.121 : 0.129, 26, 18, 0, 2 * PI, 0, kopf === 'haube' ? 1.95 : 1.38),
      hut,
      0,
      0.135,
      0.008,
      0.93,
      1.1,
      1.05,
    );
    sh.rotation.x = 0.34;
    he.add(sh);
    if (kopf !== 'haube') {
      he.add(band(0.134, 0.17, 0.023, A));
      for (const e of [-1, 1]) he.add(SP(0.022, SK, e * 0.102, 0.1, 0.005, 0.5, 1.4, 1));
    }
    if (!gesicht) he.add(band(0.121, 0.122, 0.019, lens, PI - 0.95, 1.9), band(0.12, 0.127, 0.005, D));
    // Haare unter der Mütze
    if (kopf !== 'haube') {
      const ha = M(
        new T.SphereGeometry(0.116, 24, 16, PI * 0.02, PI * 0.96, 0.9, 1.15),
        mat(HAAR),
        0,
        0.12,
        0.004,
        0.95,
        1.15,
        1.06,
      );
      ha.rotation.y = PI;
      he.add(ha);
    }
  }
  // Gesicht mit Augen, Brauen und Mund. Die Lider liegen in einer eigenen Gruppe zum Blinzeln
  let lid = null;
  if (gesicht) {
    const H2 = mat(HAAR),
      IR = mat([0x2f6ab0, 0x5a3a1e, 0x3f7a4a, 0x2b2b38][ton % 4]);
    lid = new T.Group();
    lid.position.set(0, 0.117, 0);
    for (const e of [-1, 1]) {
      lid.add(
        SP(0.0185, WH, e * 0.036, 0, -0.1, 1, 0.8, 0.7),
        SP(0.0105, IR, e * 0.035, 0, -0.1105, 1, 1, 0.5),
        SP(0.0055, D, e * 0.035, 0, -0.1155, 1, 1, 0.4),
      );
      const b = M(new T.CapsuleGeometry(0.0045, 0.026, 4, 8), H2, e * 0.037, 0.146, -0.109);
      b.rotation.z = PI / 2 + e * 0.16;
      he.add(b, SP(0.016, mat(new T.Color(SKC).lerp(new T.Color(0xe0554a), 0.35)), e * 0.052, 0.088, -0.087, 1, 0.8, 0.5));
    }
    he.add(lid);
    const mu = M(new T.TorusGeometry(0.027, 0.0052, 8, 18, PI), mat(0xb0453c), 0, 0.066, -0.106);
    mu.rotation.set(0.25, 0, PI);
    he.add(mu, M(new T.CapsuleGeometry(0.005, 0.026, 4, 8).rotateZ(PI / 2), WH, 0, 0.052, -0.112));
  }
  const streif = (p, s, k, w = 0.5) => lathe(p, (s > 0 ? PI / 2 : PI * 1.5) - w / 2, w, 16, k);
  const arm = (s) => {
    const a = new T.Group();
    a.position.set(s * 0.205, 0.5, 0);
    to.add(a);
    const f = new T.Group();
    f.position.y = -0.31;
    a.add(f);
    haut(
      a,
      f,
      [
        [0.0, -0.61],
        [0.034, -0.6],
        [0.037, -0.54],
        [0.047, -0.44],
        [0.051, -0.37],
        [0.047, -0.31],
        [0.049, -0.25],
        [0.058, -0.16],
        [0.066, -0.06],
        [0.07, 0.005],
        [0.058, 0.055],
        [0.03, 0.08],
        [0, 0.088],
      ],
      -0.31,
      (q, y) => (Math.abs(q - (s * PI) / 2) < 0.34 && y < 0.03 ? c2 : c1),
    );
    f.add(
      M(
        lathe([
          [0.05, -0.31],
          [0.052, -0.27],
          [0.044, -0.225],
        ]),
        D,
      ),
    );
    f.add(SP(0.05, D, 0, -0.335, 0, 0.82, 1.18, 0.95), SP(0.022, D, -s * 0.034, -0.32, -0.03, 1, 1.5, 1));
    const p = new T.Group();
    p.position.y = -0.335;
    f.add(p);
    if (poles) {
      p.add(
        M(new T.CylinderGeometry(0.011, 0.007, 1.28, 9), GY, 0, -0.56, 0),
        M(new T.CylinderGeometry(0.017, 0.015, 0.17, 10), D, 0, 0.02, 0),
        SP(0.02, D, 0, 0.11, 0),
        M(new T.CylinderGeometry(0.011, 0.0105, 0.4, 9), A, 0, -0.34, 0, 1.12, 1, 1.12),
        M(new T.CylinderGeometry(0.012, 0.05, 0.022, 12), D, 0, -1.13, 0),
      );
    }
    return { a, f, p };
  };
  const leg = (s) => {
    const t = new T.Group();
    t.position.set(s * 0.098, -0.01, 0);
    hip.add(t);
    const k = new T.Group();
    k.position.y = -0.45;
    t.add(k);
    haut(
      t,
      k,
      [
        [0, -0.91],
        [0.042, -0.9],
        [0.047, -0.82],
        [0.062, -0.71],
        [0.07, -0.62],
        [0.064, -0.53],
        [0.063, -0.45],
        [0.069, -0.38],
        [0.087, -0.27],
        [0.102, -0.15],
        [0.108, -0.05],
        [0.098, 0.03],
        [0.06, 0.08],
        [0, 0.095],
      ],
      -0.45,
      (q, y) => (Math.abs(q - (s * PI) / 2) < 0.36 ? c2 : y < -0.5 && kopf === 'helm' && skis < 2.2 ? dk : c1),
    );
    const f = new T.Group();
    f.position.y = -0.45;
    k.add(f);
    const ren = skis > 1.5 && skis < 1.9,
      SH = skis && skis < 1 ? WH : D;
    f.add(
      M(
        lathe(
          ren
            ? [
                [0.068, -0.03],
                [0.072, 0.05],
                [0.07, 0.14],
                [0.076, 0.2],
                [0.066, 0.215],
              ]
            : [
                [0.05, -0.03],
                [0.055, 0.04],
                [0.052, 0.1],
                [0.046, 0.13],
              ],
        ),
        SH,
        0,
        0,
        0.01,
        1,
        1,
        1.12,
      ),
    );
    const sole = M(new T.CapsuleGeometry(ren ? 0.056 : 0.047, 0.17, 6, 14), SH, 0, -0.012, -0.05, 1.02, 1, 0.95);
    sole.rotation.x = PI / 2;
    f.add(sole);
    f.add(M(new T.BoxGeometry(ren ? 0.1 : 0.075, 0.028, 0.28), ren ? GY : D, 0, -0.056, -0.045));
    if (ren) for (const y of [0.03, 0.09, 0.15]) f.add(M(new T.BoxGeometry(0.05, 0.016, 0.012), GY, 0, y, -0.074));
    if (skis) {
      const y = new T.Group();
      y.position.y = -0.075;
      f.add(y);
      if (skis < 1)
        y.add(
          M(new T.BoxGeometry(0.01, 0.05, skis), GY, 0, -0.006, -0.04),
          M(new T.BoxGeometry(0.03, 0.02, 0.06), D, 0, 0.02, 0.05),
          M(new T.BoxGeometry(0.03, 0.02, 0.06), D, 0, 0.02, -0.12),
        );
      else {
        const w = skis > 2.2 ? 0.118 : skis > 1.9 ? 0.056 : 0.082;
        y.add(
          M(skiG(w, skis, 0.02, skis > 2.2 ? 0.09 : 0.13), GL(skiCol)),
          M(skiG(w * 0.55, skis * 0.94, 0.022, skis > 2.2 ? 0.08 : 0.115), GL(0xffffff), 0, 0.0035, -0.012),
          M(new T.BoxGeometry(w * 0.9, 0.034, 0.12), D, 0, 0.022, -0.14),
          M(new T.BoxGeometry(w * 0.9, 0.034, 0.1), D, 0, 0.022, 0.09),
        );
      }
      f.sk = y;
    }
    return { t, k, f };
  };
  const aL = arm(-1),
    aR = arm(1),
    lL = leg(-1),
    lR = leg(1);
  if (rifle) {
    const g = new T.Group(),
      s = box(0.042, 0.52, 0.075, mat(0x9a6238)),
      b = M(new T.CylinderGeometry(0.011, 0.011, 0.8, 10), D, 0, 0.42, -0.01),
      z = box(0.05, 0.14, 0.05, D),
      q = box(0.05, 0.1, 0.12, mat(0x7c4a28));
    z.position.set(0, 0.16, -0.035);
    q.position.y = -0.27;
    g.add(s, b, z, q);
    const v = box(0.03, 0.03, 0.03, WH);
    v.position.y = 0.8;
    g.add(v);
    for (const e of [-1, 1]) {
      const w = M(
        lathe(
          [
            [0.192, 0.2],
            [0.196, 0.5],
          ],
          e > 0 ? 0.25 : PI * 2 - 0.45,
          0.2,
          10,
        ),
        D,
        0,
        0,
        0,
        1.09,
        1,
        0.8,
      );
      to.add(w);
    }
    g.position.set(0.02, 0.35, 0.2);
    g.rotation.z = 0.5;
    to.add(g);
  }
  const p = { ...PO.stand };
  if (PLAK) he.scale.setScalar(0.87);
  r.gl = { aL, aR, lL, lR, he, to, hip };
  r.p = p;
  r.apply = () => {
    to.rotation.set(p.torso, p.tw, 0, 'YXZ');
    he.rotation.set(p.head, p.hy, 0, 'YXZ');
    if (lid) lid.scale.y = (clock * 0.9 + ton) % 3.3 < 0.13 ? 0.1 : 1;
    for (const [a, x, s] of [
      [aL, p.arL, -1],
      [aR, p.arR, 1],
    ]) {
      a.a.rotation.set(x, 0, s * p.arZ);
      a.f.rotation.x = p.el;
      a.p.rotation.x = p.pole - (p.torso + x + p.el);
    }
    for (const [l, t, s, o, g] of [
      [lL, p.thL, p.shL, p.outL, -1],
      [lR, p.thR, p.shR, p.outR, 1],
    ]) {
      l.t.rotation.set(t, 0, g * o);
      l.k.rotation.x = s;
      l.f.rotation.set(-(t + s), 0, -g * o);
      if (l.f.sk) l.f.sk.rotation.y = -g * p.V;
    }
    const y = (t, s) => 0.45 * Math.cos(t) + 0.45 * Math.cos(t + s),
      z = (t, s) => 0.45 * Math.sin(t) + 0.45 * Math.sin(t + s);
    hip.position.set(0, Math.max(y(p.thL, p.shL), y(p.thR, p.shR)) + 0.09 + p.lift, (z(p.thL, p.shL) + z(p.thR, p.shR)) / 2);
    hip.rotation.z = 0;
    r.children[0].parent.rotation.order = 'YXZ';
    r.rz = p.roll;
  };
  // Haltungswechsel federn leicht nach, statt nur auszulaufen. a ist die Geschwindigkeit je Schritt
  const vp2 = {};
  for (const n of PK) vp2[n] = 0;
  r.to = (o, k) => {
    if (o === PO.cheer) {
      const s = Math.sin(clock * 9 + ton),
        c = Math.sin(clock * 4.5 + ton);
      o = { ...o, arL: 2.75 + 0.3 * s, arR: 2.75 - 0.3 * c, lift: 0.05 * Math.max(0, s), hy: 0.35 * c, tw: 0.15 * c };
    }
    if (k >= 0.5)
      for (const n of PK) {
        p[n] += ((o[n] ?? 0) - p[n]) * k;
        vp2[n] = 0;
      }
    else {
      const a = -Math.log(1 - k) * 1.45;
      for (const n of PK) {
        vp2[n] += a * a * ((o[n] ?? 0) - p[n]) - 1.42 * a * vp2[n];
        p[n] += vp2[n];
      }
    }
    if (r.tk !== tick || k === 1) {
      r.tk = tick;
      r.apply();
    }
  };
  r.updateMatrixWorld(true);
  for (const h of HAUT.splice(0)) h[0].bind(new T.Skeleton([h[1], h[2]]), h[0].matrixWorld);
  r.apply();
  bake(r);
  if (skis) r.ft = [lL.f, lR.f];
  return r;
}
makeR.u = umgebung;
umgebung();
// Schale aus Querschnitten [z, halbe Breite, unten, oben], Winkel 0 zeigt nach unten
function schale(l, a, b, k = 1, innen) {
  const p = [],
    ix = [],
    N = 22;
  l.forEach(([z, w, u, o], i) => {
    for (let j = 0; j <= N; j++) {
      const q = mix(a, b, j / N),
        s = Math.sin(q),
        c = -Math.cos(q),
        e = (x) => Math.sign(x) * Math.pow(Math.abs(x), 0.72);
      p.push(e(s) * w * k, (u + o) / 2 + (e(c) * (o - u) * k) / 2, z);
      if (i && j) {
        const n = i * (N + 1) + j,
          m = n - N - 1;
        ix.push(...(innen ? [m - 1, n - 1, m, m, n - 1, n] : [m - 1, m, n - 1, m, n, n - 1]));
      }
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
function bobsled() {
  const [, c1, c2] = NAT[save.nat] || NAT.AUT,
    r = new T.Group(),
    A = GL(c1),
    B = GL(c2),
    D = mat(0x14183a),
    E = GL(0xcfd6e6),
    dazu = (g, m, x = 0, y = 0, z = 0) => {
      const q = new T.Mesh(g, m);
      q.position.set(x, y, z);
      r.add(q);
      return q;
    };
  const bug = [
      [-1.72, 0.02, 0.32, 0.36],
      [-1.66, 0.11, 0.24, 0.42],
      [-1.5, 0.2, 0.18, 0.5],
      [-1.2, 0.29, 0.14, 0.62],
      [-0.8, 0.35, 0.12, 0.76],
      [-0.45, 0.375, 0.12, 0.86],
      [-0.2, 0.38, 0.12, 0.88],
    ],
    heck = [
      [-0.2, 0.38, 0.12, 0.88],
      [0.3, 0.385, 0.12, 0.88],
      [0.8, 0.375, 0.13, 0.86],
      [1.12, 0.35, 0.16, 0.82],
    ];
  // Geschlossener Bug, hinten offen. Der Streifen liegt knapp darüber
  dazu(schale(bug, -PI, PI), A);
  dazu(schale(heck, -2.5, 2.5), A);
  dazu(schale(heck, -2.5, 2.5, 0.93, 1), D);
  dazu(schale(bug, PI - 0.42, PI + 0.42, 1.008), B);
  for (const s of [-1, 1])
    dazu(
      s > 0 ? schale([...bug, ...heck.slice(1)], 1.5, 1.85, 1.012) : schale([...bug, ...heck.slice(1)], -1.85, -1.5, 1.012),
      B,
    );
  // Rückwand, Trittblech und Griffe
  dazu(new T.BoxGeometry(0.6, 0.3, 0.03), D, 0, 0.33, 1.08);
  dazu(new T.BoxGeometry(0.5, 0.05, 0.05), E, 0, 0.5, 1.1);
  for (const s of [-1, 1]) {
    dazu(new T.CapsuleGeometry(0.018, 0.3, 4, 10).rotateX(PI / 2), E, s * 0.36, 0.74, 1.12);
    for (const z of [-0.95, 0.72]) {
      dazu(new T.CapsuleGeometry(0.02, 0.72, 4, 10).rotateX(PI / 2), E, s * 0.33, 0.02, z);
      dazu(new T.BoxGeometry(0.02, 0.09, 0.5), E, s * 0.33, 0.065, z);
      dazu(new T.BoxGeometry(0.1, 0.05, 0.12), D, s * 0.29, 0.12, z);
    }
  }
  r.crew = new T.Group();
  for (const z of [0.05, 0.6]) {
    const m = (g, q, x, y, zz) => {
      const k = new T.Mesh(g, q);
      k.position.set(x, y, zz);
      r.crew.add(k);
      return k;
    };
    const y = 0.97 - z * 0.1;
    m(new T.SphereGeometry(0.15, 28, 20), GL(z > 0.3 ? c2 : 0xffffff), 0, y, z).scale.set(0.95, 1.02, 1.1);
    m(new T.SphereGeometry(0.152, 10, 20, PI / 2 - 0.22, 0.44, 0, 1.9), A, 0, y, z).scale.set(0.95, 1.02, 1.1);
    m(new T.SphereGeometry(0.135, 20, 14), D, 0, y - 0.01, z - 0.045).scale.set(1, 0.5, 1);
    // Rücken und Schultern
    const b = m(new T.CapsuleGeometry(0.16, 0.22, 6, 20), mat(c1), 0, 0.64, z + 0.08);
    b.scale.set(1.25, 1, 0.85);
    b.rotation.x = -0.25;
    for (const s of [-1, 1]) m(new T.SphereGeometry(0.085, 16, 12), mat(c1), s * 0.2, 0.74, z + 0.04);
  }
  r.add(r.crew);
  bake(r);
  r.run = [-1, 1].map((s) => {
    const a = athlete({ skis: 0, poles: false });
    a.position.set(s * 0.62, 0, s > 0 ? 1.25 : 0.35);
    r.add(a);
    return a;
  });
  return r;
}
