/* Rodeln: engere Rinne, eigener Kurvenplan, liegender Fahrer */
EV.rodel = {
  ...EV.bob,
  n: 'Rodeln',
  par: 45,
  sp: [0.494, 0.769],
  drang: 2.6,
  zug: 5,
  daempf: 5,
  PL: 24,
  RR: 2.0,
  cd: 0.0004,
  desc: 'Allein auf dem Schlitten. Stoße dich im richtigen Moment ab und halte dann die blaue Ideallinie. Der Schlitten reagiert schneller als der Bob.',
  keys: [
    ['Start', 'Tippe zum Abstoßen, sobald die Nadel im grünen Feld ist'],
    ['◀ ▶', 'Im Eiskanal lenken'],
    ['Tipp', 'Gegen Ende einer Kurve früh zurücklenken'],
  ],
  SEG: [
    [60, 0],
    [66, -1 / 50],
    [40, 0],
    [92, 1 / 38],
    [36, 0],
    [96, -1 / 36],
    [44, 0],
    [30, -1 / 44],
    [14, 0],
    [30, 1 / 44],
    [14, 0],
    [30, -1 / 44],
    [36, 0],
    [104, 1 / 36],
    [40, 0],
    [70, -1 / 38],
    [30, 0],
    [80, 1 / 40],
    [150, 0],
  ].map(([l, k]) => [l, -k]),
  mk() {
    const g = new T.Group(),
      a = athlete({ skis: 0, poles: false });
    a.to(pose({ torso: 1.42, head: -0.75, arL: 0.1, arR: 0.1, arZ: 0.12, el: 0.05, th: 1.5, sh: -0.05 }), 1);
    a.position.set(0, 0.2, -0.75);
    const D = mat(0x202850),
      q = mat(0xf0c020);
    for (const s of [-1, 1]) {
      const k = box(0.05, 0.12, 1.35, q);
      k.position.set(s * 0.2, 0.08, 0.1);
      const t = box(0.05, 0.05, 0.35, q);
      t.position.set(s * 0.2, 0.2, -0.68);
      t.rotation.x = 0.7;
      g.add(k, t);
    }
    const p = box(0.42, 0.05, 0.8, D);
    p.position.set(0, 0.18, 0.2);
    g.add(p);
    bake(g);
    g.add(a);
    g.crew = new T.Group();
    g.run = [];
    return g;
  },
};
