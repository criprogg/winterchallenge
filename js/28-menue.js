/* ───────── Startseite: Plakatkacheln mit den Figuren aus dem Spiel ───────── */
const TON = {
  Tempo: ['#c4182a', '#ec3946'],
  Präzision: ['#124a9c', '#2577d8'],
  Luft: ['#d07a00', '#ffab12'],
  Los: ['#0b2a5c', '#17417f'],
};
// Haltung, Drehung und Bildausschnitt je Disziplin: v Kamera, z Blickpunkt, w Öffnung
const BILD = {
  skicross() {
    const a = athlete({});
    a.to({ ...PO.carve, tw: 0.2, hy: -0.2, arZ: 0.8 }, 1);
    a.rotation.set(0, -2.35, 0.3, 'YXZ');
    return { a, z: [0, 0.68, 0], w: 24 };
  },
  bob() {
    const a = bobsled();
    a.rotation.y = -2.3;
    return { a, v: [0, 2, 8], z: [0, 0.5, 0], w: 24 };
  },
  lawine() {
    const a = schneemobil();
    a.rotation.set(0.16, -2.3, 0.1, 'YXZ');
    return { a, v: [0, 1.2, 8], z: [0, 0.85, 0], w: 21 };
  },
  curling() {
    const a = new T.Group(),
      m = athlete({ skis: 0, poles: false, kopf: 'muetze', gesicht: 1 }),
      s = new T.Mesh(
        merge([
          [new T.CylinderGeometry(0.21, 0.21, 0.13, 26).translate(0, 0.11, 0), 0x8d9ab0],
          [new T.CylinderGeometry(0.15, 0.19, 0.05, 26).translate(0, 0.2, 0), 0xffc21a],
          [new T.BoxGeometry(0.05, 0.1, 0.05).translate(0, 0.26, 0.08), 0xffc21a],
          [new T.BoxGeometry(0.05, 0.04, 0.24).translate(0, 0.31, 0), 0xffc21a],
        ]),
        bakeM,
      );
    m.to(EV.curling.gleit, 1);
    s.position.set(0.12, 0, -1.08);
    a.add(m, s);
    a.rotation.y = -2.1;
    return { a, z: [0.25, 0.55, 0], w: 23 };
  },
  biathlon() {
    const a = athlete({ skis: 1.96, kopf: 'muetze', rifle: true, gesicht: 1, skiCol: 0xf7c81e });
    a.to(
      pose({
        torso: -0.65,
        head: 0.45,
        arL: 1.5,
        arR: 0.2,
        arZ: 0.2,
        el: 0.5,
        thL: 0.9,
        thR: -0.25,
        shL: -0.8,
        shR: -0.4,
        pole: -0.8,
        outL: 0.1,
        outR: 0.1,
      }),
      1,
    );
    a.rotation.y = -2.2;
    return { a, z: [0, 0.85, 0], w: 24 };
  },
  klettern() {
    const a = new T.Group(),
      m = athlete({ skis: 0, poles: false }),
      l = EV.klettern.pickel(),
      r = EV.klettern.pickel();
    m.to(
      pose({
        torso: -0.12,
        head: -0.3,
        arL: 2.9,
        arR: 2.2,
        arZ: 0.35,
        el: 0.3,
        thL: 1.5,
        thR: 0.5,
        shL: -1.7,
        shR: -0.8,
        outL: 0.5,
        outR: 0.4,
        tw: 0.25,
      }),
      1,
    );
    m.updateMatrixWorld(true);
    [l, r].forEach((p, i) => {
      m.gl[i ? 'aR' : 'aL'].f.localToWorld(p.position.set(0, -0.33, 0));
      p.position.y += 0.42;
      p.position.z -= 0.05;
    });
    a.add(m, l, r);
    a.rotation.y = -0.75;
    return { a, z: [0, 1.2, 0], w: 27 };
  },
  sprung() {
    const a = athlete({ skis: 2.4, poles: false });
    a.to(PO.fly, 1);
    a.rotation.set(0.12, -2.1, 0.1, 'YXZ');
    return { a, z: [0.15, 0.95, 0], w: 25 };
  },
  pipe() {
    const a = EV.pipe.mk();
    a.to(EV.pipe.griff, 1);
    a.rotation.set(0.75, -0.9, -0.35, 'YXZ');
    return { a, z: [0.1, 0.72, 0.4], w: 19 };
  },
};
function kachelGrund(g, w, h, [f1, f2]) {
  g.fillStyle = f1;
  g.fillRect(0, 0, w, h);
  g.fillStyle = f2;
  g.beginPath();
  g.moveTo(w * 0.12, h);
  g.lineTo(w * 0.52, 0);
  g.lineTo(w * 0.98, 0);
  g.lineTo(w * 0.58, h);
  g.fill();
  // Berge und Schneehang
  const zug2 = (f, l) => {
    g.fillStyle = f;
    g.beginPath();
    for (let i = 0; i < l.length; i += 2) g.lineTo(l[i] * w, l[i + 1] * h);
    g.fill();
  };
  zug2('rgba(255,255,255,.22)', [0, 0.7, 0.16, 0.36, 0.27, 0.52, 0.42, 0.26, 0.6, 0.56, 0.78, 0.3, 1, 0.66, 1, 1, 0, 1]);
  zug2('rgba(255,255,255,.3)', [0.42, 0.26, 0.5, 0.39, 0.44, 0.43, 0.4, 0.38, 0.35, 0.42]);
  zug2('#f4faff', [0, 0.74, 1, 0.88, 1, 1, 0, 1]);
  zug2('#c9dff2', [0, 0.86, 1, 0.94, 1, 1, 0, 1]);
}
function kachelBild(c, k) {
  c.width = 330;
  c.height = 220;
  const g = c.getContext('2d'),
    n = 'k' + k + JSON.stringify(meinLook()),
    gr = GRUPPE.find((x) => x[1].includes(k))[0],
    da = bildSpeicher[n];
  kachelGrund(g, 330, 220, TON[gr]);
  if (da) {
    // Weiße Kontur wie bei einem Aufkleber, so geht kein Anzug im Grund unter
    const q = document.createElement('canvas'),
      u = q.getContext('2d');
    q.width = 330;
    q.height = 220;
    u.drawImage(da, 0, 0);
    u.globalCompositeOperation = 'source-in';
    u.fillStyle = '#fff';
    u.fillRect(0, 0, 330, 220);
    for (let i = 0; i < 16; i++) g.drawImage(q, 4 * Math.cos((i * PI) / 8), 4 * Math.sin((i * PI) / 8) - 26);
    g.drawImage(da, 0, -26);
  } else icon2(g, k);
  return !!da;
}
// Bis die Figur gerechnet ist, steht das Zeichen der Disziplin da
function icon2(g, k) {
  const q = document.createElement('canvas');
  icon(q, k, '#fff');
  g.drawImage(q, 100, 35, 130, 130);
}
function kachelZufall(c) {
  c.width = 330;
  c.height = 220;
  const g = c.getContext('2d');
  kachelGrund(g, 330, 220, TON.Los);
  for (const [x, y, d, p] of [
    [118, 118, -0.22, [-1, -1, 1, 1, 0, 0, 1, -1, -1, 1]],
    [212, 92, 0.3, [-1, -1, 1, 1, 0, 0]],
  ]) {
    g.save();
    g.translate(x, y);
    g.rotate(d);
    g.fillStyle = '#c4182a';
    g.beginPath();
    g.roundRect(-34, -30, 76, 76, 10);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.roundRect(-38, -38, 76, 76, 10);
    g.fill();
    g.fillStyle = '#0b2a5c';
    for (let i = 0; i < p.length; i += 2) {
      g.beginPath();
      g.arc(p[i] * 20, p[i + 1] * 20, 8, 0, 7);
      g.fill();
    }
    g.restore();
  }
}
// Figuren nach und nach rechnen, damit das Menü sofort da ist
let kachelUhr = 0;
function kachelnRechnen() {
  clearTimeout(kachelUhr);
  const l = [...$('ev').querySelectorAll('button[data-e]')].filter((b) => BILD[b.dataset.e] && !b.fertig);
  if (!l.length || mode !== 'menu') return;
  const b = l[0],
    k = b.dataset.e,
    n = 'k' + k + JSON.stringify(meinLook());
  if (!bildSpeicher[n]) {
    const { a, v = [0, 1.25, 6.4], z, w } = BILD[k](),
      ka = new T.PerspectiveCamera(w, 1.5, 0.1, 60);
    ka.position.set(...v);
    ka.lookAt(...z);
    bildSpeicher[n] = freistellen(a, ka, 330, 220);
  }
  b.fertig = kachelBild(b.querySelector('canvas'), k);
  kachelUhr = setTimeout(kachelnRechnen, 30);
}
function list() {
  $('ev').replaceChildren(
    ...GRUPPE.flatMap(([n, l]) =>
      [...l, ...(l.length < 3 ? ['zufall'] : [])].map((k) => {
        const b = document.createElement('button'),
          c = document.createElement('canvas'),
          t = document.createElement('span'),
          s = document.createElement('small');
        b.dataset.e = k;
        t.textContent = k === 'zufall' ? 'Zufall' : EV[k].n;
        s.textContent = k === 'zufall' ? '' : save.best[k] != null ? val(EV[k], save.best[k]) : '';
        if (k === 'zufall') kachelZufall(c);
        else b.fertig = kachelBild(c, k);
        t.append(s);
        b.append(c, t);
        return b;
      }),
    ),
  );
  $('carT').textContent = save.car ? 'Karriere fortsetzen' : 'Karriere starten';
  $('carS').textContent = save.car
    ? `${LIGA[save.car.l]}, Saison ${save.car.sai}, ${save.car.geld.toLocaleString('de')} Taler`
    : 'Vom Nachwuchscup bis in den Weltcup' + (save.spar ? `, ${save.spar} Taler gespart` : '');
  const { cup5, cupAlle } = save.best;
  $('tip').textContent =
    cup5 != null || cupAlle != null
      ? 'Turnierrekord: ' + [cup5 != null && `kurz ${cup5}`, cupAlle != null && `komplett ${cupAlle}`].filter(Boolean).join(', ')
      : '';
  tagZeigen();
  bildnis($('mI'), null, '#c4182a', '#ec3946', -1);
  kachelUhr = setTimeout(kachelnRechnen, 60);
}
$('tagB').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  audio();
  cup = null;
  intro(b.dataset.e);
});
/* Regler in den Einstellungen */
const REGLER = [
  ['ton', 'Lautstärke', 0, 1.6],
  ['mus', 'Musik', 0, 2],
  ['lenk', 'Lenken mit Tasten', 0.6, 1.4],
  ['neig', 'Lenken durch Neigen', 0.5, 1.8],
  ['wisch', 'Wischen und Zielen', 0.5, 1.8],
  ['vib', 'Vibration', 0, 1.6],
];
$('reg').innerHTML = REGLER.map(
  ([k, n, a, b]) =>
    `<label>${n}<output id="rg_${k}"></output><input type="range" data-r="${k}" min="${a}" max="${b}" step="0.05"></label>`,
).join('');
function reglerZeigen() {
  for (const i of $('reg').querySelectorAll('input')) {
    i.value = save.reg[i.dataset.r];
    $('rg_' + i.dataset.r).textContent = +i.value ? Math.round(i.value * 100) + ' %' : 'aus';
  }
}
$('reg').addEventListener('input', (e) => {
  const k = e.target.dataset.r;
  save.reg[k] = +e.target.value;
  reglerZeigen();
  if (k === 'ton' && master) master.gain.value = tonStark();
});
$('reg').addEventListener('change', (e) => {
  store();
  const k = e.target.dataset.r;
  if (k === 'vib') buzz(60, 0.7);
  if (k === 'ton') tone(660, 0.2, 0.2, 'triangle');
});
$('regZ').onclick = () => {
  save.reg = { ton: 1, mus: 1, lenk: 1, neig: 1, wisch: 1, vib: 1 };
  store();
  if (master) master.gain.value = tonStark();
  reglerZeigen();
};
reglerZeigen();
