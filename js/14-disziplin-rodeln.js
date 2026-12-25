/* Rodeln: engere Rinne, eigener Kurvenplan, liegender Fahrer */
EV.rodel = {
  ...EV.bob,
  n: 'Rodeln',
  par: 45.6,
  streu: 2,
  sp: [0.494, 0.769],
  drang: 1.5,
  zug: 6.5,
  daempf: 0.25,
  PL: 24,
  // Erst an den Griffen abziehen, dann dreimal mit den Dornen paddeln
  takt: [0.3, 0.52, 0.74, 0.95],
  wer: ['Abziehen', 'Paddeln', 'Paddeln', 'Paddeln'],
  RR: 2.0,
  hint: 0,
  cd: 0.00018,
  desc: 'Allein auf dem Schlitten. Zieh dich an den Griffen ab und paddle dreimal im Takt. Danach zählt eine ruhige Fahrt: Der Schlitten pendelt schneller als der Bob.',
  keys: [
    ['Start', 'Viermal tippen: einmal abziehen, dreimal paddeln, jeweils im grünen Feld'],
    ['◀ ▶', 'Dem Pendeln entgegenlenken, sanft und früh'],
    ['Tipp', 'Am Ende einer Kurve rechtzeitig gerade werden, sonst schießt du an der anderen Wand hoch'],
  ],
  // Am Start sitzend abziehen und paddeln, danach flach auf den Rücken
  figur(dt) {
    const a = actor.fahrer,
      sitzt = this.ph === 'push';
    if (this.tn !== this.tnA) {
      this.tnA = this.tn;
      this.zug0 = 1;
    }
    this.zug0 = Math.max(0, (this.zug0 || 0) - dt * 3.2);
    // Arme holen vor dem Takt nach vorn aus und ziehen dann durch
    const s = Math.sin(this.zug0 * PI) * 1.5;
    a.to(
      sitzt
        ? pose({ torso: -0.35 - s * 0.12, head: 0.35, arL: 1.3 - s, arR: 1.3 - s, arZ: 0.35, el: 0.15, th: 1.5, sh: -0.05 })
        : pose({ torso: 1.42, head: -0.75, arL: -0.16, arR: -0.16, arZ: 0.05, el: 0, th: 1.5, sh: -0.05 }),
      1 - Math.exp(-(sitzt ? 14 : 5) * dt),
    );
  },
  mk() {
    const g = new T.Group(),
      a = athlete({ skis: 0, poles: false });
    a.to(pose({ torso: 1.42, head: -0.75, arL: -0.16, arR: -0.16, arZ: 0.05, el: 0, th: 1.5, sh: -0.05 }), 1);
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
    g.fahrer = a;
    g.run = [];
    return g;
  },
};
