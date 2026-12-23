/* ───────── Ton ───────── */
let AC, wind, windF, master;
function audio() {
  if (AC) {
    AC.resume();
    return;
  }
  try {
    AC = new (window.AudioContext || webkitAudioContext)();
  } catch (e) {
    return;
  }
  master = AC.createGain();
  master.gain.value = tonStark();
  master.connect(AC.destination);
  musG = AC.createGain();
  musG.gain.value = 0;
  musG.connect(master);
  const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0, h = 0; i < d.length; i++) {
    if (i % 5 === 0) h = Math.round((Math.random() * 2 - 1) * 8) / 8;
    d[i] = h;
  }
  audio.n = b;
  const s = AC.createBufferSource();
  s.buffer = b;
  s.loop = true;
  windF = AC.createBiquadFilter();
  windF.type = 'bandpass';
  windF.Q.value = 0.7;
  wind = AC.createGain();
  wind.gain.value = 0;
  s.connect(windF).connect(wind).connect(master);
  s.start();
}
function setWind(v) {
  if (!AC) return;
  wind.gain.setTargetAtTime(clamp(v / 60, 0, 0.6), AC.currentTime, 0.1);
  windF.frequency.setTargetAtTime(250 + v * 32, AC.currentTime, 0.1);
}
function tone(f, t = 0.15, g = 0.25, type = 'square') {
  if (!AC) return;
  const o = AC.createOscillator(),
    a = AC.createGain();
  o.type = type;
  o.frequency.value = f;
  a.gain.setValueAtTime(g, AC.currentTime);
  a.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + t);
  o.connect(a).connect(master);
  o.start();
  o.stop(AC.currentTime + t);
}
function burst(f, t, g, type = 'bandpass', atk = 0.005) {
  if (!AC) return;
  const s = AC.createBufferSource(),
    q = AC.createBiquadFilter(),
    a = AC.createGain(),
    n = AC.currentTime;
  s.buffer = audio.n;
  s.loop = true;
  q.type = type;
  q.frequency.value = f;
  a.gain.setValueAtTime(0.001, n);
  a.gain.exponentialRampToValueAtTime(g, n + atk);
  a.gain.exponentialRampToValueAtTime(0.001, n + t);
  s.connect(q).connect(a).connect(master);
  s.start(n, Math.random());
  s.stop(n + t);
}
const groan = () => {
  buzz([60, 40, 90]);
  if (!AC) return;
  for (const f of [210, 262, 330])
    for (let i = 0; i < 3; i++) {
      const o = AC.createOscillator(),
        a = AC.createGain(),
        n = AC.currentTime + i * 0.03;
      o.type = 'triangle';
      o.frequency.setValueAtTime(f * (1 + Math.random() * 0.06), n);
      o.frequency.exponentialRampToValueAtTime(f * 0.62, n + 1);
      a.gain.setValueAtTime(0.001, n);
      a.gain.linearRampToValueAtTime(0.045, n + 0.15);
      a.gain.exponentialRampToValueAtTime(0.001, n + 1.1);
      o.connect(a).connect(master);
      o.start(n);
      o.stop(n + 1.2);
    }
  burst(420, 1.1, 0.3, 'bandpass', 0.12);
};
function fm(f, t, len, g, ratio = 2, ix = 3) {
  const c = AC.createOscillator(),
    m = AC.createOscillator(),
    d = AC.createGain(),
    a = AC.createGain();
  c.frequency.value = f;
  m.frequency.value = f * ratio;
  d.gain.setValueAtTime(f * ix, t);
  d.gain.exponentialRampToValueAtTime(f * 0.2, t + len);
  a.gain.setValueAtTime(0.001, t);
  a.gain.linearRampToValueAtTime(g, t + 0.012);
  a.gain.exponentialRampToValueAtTime(0.001, t + len);
  m.connect(d).connect(c.frequency);
  c.connect(a).connect(musG);
  c.start(t);
  m.start(t);
  c.stop(t + len);
  m.stop(t + len);
}
/* Eigene Musik: je Disziplin ein Thema. t Dauer einer Achtel, ch Grundton je Takt (m = Moll),
   mel Melodie in Halbtönen über C4 (- = Pause, ein Takt je Feld), kl Klang [Verhältnis, Schärfe, Lautstärke, Länge]
   b Bass (r Grundton, q Quinte, o Oktave), k/s/h große Trommel, kleine Trommel, Becken, ak Akkorde */
const MU = {
  menu: {
    t: 0.215,
    ch: '0 7 9m 7 5 0 7 0 0 7 9m 7 5 0 7 0',
    mel: '7 - 12 - 16 - 14 12|11 - 14 - 19|9 - 12 - 16 - 14 12|14 - 12 - 11 - 7|5 - 9 - 12 - 14 12|7 - 12 - 16 - 19|17 16 14 - 12 - 11|12 - - - 12|16 - 16 17 19 - - 16|14 - 14 16 17 - - 14|12 - 12 14 16 - - 12|11 - 12 - 14|21 - 19 - 17 - 16 14|19 - 16 - 12 - - 16|14 - 17 - 16 14 11|12 - 12 12 12',
    kl: [2, 3, 0.2, 0.42],
    b: 'rrqrrrqr',
    k: 'x...x...',
    s: '..x...x.',
    h: 'xxxxxxxx',
    ak: '.x.x.x.x',
  },
  // Treibender Rock in a-Moll
  skicross: {
    t: 0.152,
    ch: '9m 9m 5 7 9m 9m 5 4 5 7 9m 0 5 7 4 4',
    mel: '21 - 21 19 21 - 24 -|- - 21 19 16 - 19 -|17 - 17 16 17 - 21 -|19 - - - 23 - 19 -|21 - 21 19 21 - 24 -|28 - 26 24 21 - 24 -|17 - 17 21 24 - 21 -|20 - - 16 20 - 23 -|24 - 24 - 21 - 24 26|- 26 - 23 19 - 23 -|24 - 24 - 21 - 16 21|- 19 - 16 12 - 16 -|17 21 24 21 17 21 24 29|19 23 26 23 19 23 26 31|28 - 28 26 28 - 23 -|20 - 20 - 23 - 20 -',
    kl: [1, 5, 0.17, 0.26],
    b: 'rrrrrror',
    k: 'x..xx...',
    s: '..x...x.',
    h: 'x.x.x.x.',
    ak: 'x..x..x.',
  },
  // Galopp durch den Eiskanal in D
  bob: {
    t: 0.138,
    ch: '2 2 7 2 11m 7 9 9 2 2 7 2 7 9 2 2',
    mel: '14 - 14 14 18 - 14 -|18 - 18 18 21 - 18 -|19 - 19 18 16 - 19 -|18 - - 14 18 - 21 -|23 - 23 21 18 - 23 -|19 - 19 18 19 - 23 -|21 - - 21 21 - 21 -|21 23 21 19 18 16 13 9|14 - 14 14 18 - 14 -|18 - 18 18 21 - 26 -|23 - 23 21 19 - 23 -|21 - - 18 21 - 26 -|19 - 23 - 26 - 23 -|21 - 25 - 28 - 25 -|26 - 26 26 26 - 21 -|26 - - - 14 - - -',
    kl: [2, 2.4, 0.18, 0.24],
    b: 'r.qrr.qr',
    k: 'x...x...',
    s: '..xx..xx',
    h: 'x.xxx.xx',
    ak: '..x...x.',
  },
  // Verfolgung in d-Moll, wird mit der Lawine schneller
  lawine: {
    t: 0.135,
    ch: '2m 2m 10 9 2m 2m 10 9 7m 7m 2m 2m 10 0 9 9',
    mel: '14 14 17 14 20 14 17 13|14 14 17 14 21 - 20 -|22 22 17 22 26 - 22 -|21 - 25 - 21 - 16 -|14 14 17 14 20 14 17 13|14 14 17 14 26 - 21 -|22 22 26 22 29 - 26 -|28 - 25 - 21 - 25 -|19 - 22 - 26 - 25 26|- 22 - 19 22 - 26 -|21 - 26 - 29 - 28 29|- 26 - 21 26 - 21 -|22 - 26 - 22 - 17 -|24 - 28 - 24 - 19 -|21 21 25 21 28 21 25 21|33 - 28 - 25 - 21 -',
    kl: [1.5, 4.5, 0.15, 0.2],
    b: 'rrorrror',
    k: 'x.x.x.x.',
    s: '..x...xx',
    h: '.x.x.x.x',
    ak: 'x.......',
  },
  // Gemütlicher Schunkler in F
  curling: {
    t: 0.235,
    ch: '5 5 0 0 0 0 5 5 10 10 5 5 0 0 5 5',
    mel: '12 - - 9 12 - 17 -|- - 16 - 14 - 12 -|10 - - 7 10 - 16 -|- - 14 - 12 - 10 -|7 - - 10 12 - 16 -|19 - 16 - 14 - 12 -|9 - - 12 17 - 21 -|- - 17 - - - - -|14 - - 17 22 - 21 22|- - 17 - 14 - - -|12 - - 17 21 - 19 21|- - 17 - 12 - - -|16 - 12 - 19 - 16 -|22 - 19 - 16 - 12 -|17 - 12 - 9 - 12 -|17 - - - 5 - - -',
    kl: [3, 1.4, 0.2, 0.34],
    b: 'r...q...',
    k: 'x.......',
    s: '....x...',
    h: '..x..xx.',
    ak: '..x...x.',
  },
  // Marsch in G. Am Schießstand wird es leise
  biathlon: {
    t: 0.182,
    ch: '7 7 0 7 4m 9m 2 2 7 7 0 7 0 2 7 7',
    mel: '19 - 14 19 23 - 19 -|26 - 23 - 19 - - -|24 - 24 23 21 - 24 -|23 - - - 19 - - -|16 - 19 - 23 - 19 -|21 - 24 - 21 - 16 -|18 - 21 - 26 - 24 -|21 - - - 14 - 18 -|19 - 14 19 23 - 19 -|26 - 23 - 31 - - -|28 - 28 26 24 - 28 -|26 - - - 23 - - -|24 - 28 - 24 - 19 -|21 - 26 - 24 - 18 -|19 - 19 19 23 - 19 -|19 - - - 7 - - -',
    kl: [2, 3.4, 0.17, 0.3],
    b: 'r.q.r.q.',
    k: 'x...x...',
    s: 'x.xxx.xx',
    h: '........',
    ak: '..x...x.',
  },
  // Klare, kühle Tropfen in e-Moll
  klettern: {
    t: 0.178,
    ch: '4m 4m 0 0 7 7 2 2 4m 4m 0 0 9m 9m 11 11',
    mel: '16 23 28 23 19 23 28 23|16 23 31 23 19 23 28 23|12 19 28 19 16 19 24 19|12 19 28 19 16 19 26 19|7 14 23 14 19 14 26 14|7 14 23 14 19 14 23 14|14 21 26 21 18 21 26 21|14 21 30 21 18 21 26 21|16 23 28 23 31 - 28 -|16 23 28 23 35 - 31 -|12 19 28 19 31 - 28 -|12 19 24 19 28 - 24 -|9 16 24 16 28 - 24 -|9 16 24 16 21 - 24 -|11 18 27 18 23 18 30 18|11 18 27 18 23 - 27 -',
    kl: [4, 1.2, 0.13, 0.4],
    b: 'r.....r.',
    k: 'x.....x.',
    s: '....x...',
    h: 'x.x.x.x.',
    ak: '........',
  },
  // Weite Bögen in B
  sprung: {
    t: 0.262,
    ch: '10 5 7m 3 10 5 3 5 7m 3 10 5 3 5 10 10',
    mel: '17 - - 14 17 - 22 -|21 - - - 17 - - -|19 - - 14 19 - 22 -|22 - 19 - 15 - - -|17 - - 14 17 - 26 -|24 - - - 21 - 17 -|19 - 22 - 27 - 26 -|24 - - - - - - -|26 - - 22 26 - 31 -|27 - - - 22 - - -|26 - - 22 17 - 22 -|24 - - - 21 - - -|19 - 22 - 27 - 31 -|29 - 27 - 24 - 21 -|22 - - - - - 17 -|22 - - - 10 - - -',
    kl: [1, 1.6, 0.2, 0.8],
    b: 'r...r.q.',
    k: 'x.......',
    s: '....x...',
    h: '..x...x.',
    ak: 'x...x...',
  },
  // Lässiger Beat in g-Moll
  pipe: {
    t: 0.17,
    ch: '7m 7m 3 5 7m 7m 3 2 0m 0m 7m 7m 3 5 2 2',
    mel: '19 - - 22 - - 19 -|- 17 - 19 - - 14 -|15 - - 19 - - 22 -|- 21 - 17 - - - -|19 - - 22 - - 26 -|- 24 - 22 - - 19 -|15 - - 19 - 22 - 26|- - 24 - 21 - 18 -|24 - - 27 - - 24 -|- 22 - 24 - - 19 -|22 - - 26 - - 22 -|- 19 - 22 - - 14 -|15 - 19 - 22 - 27 -|17 - 21 - 24 - 29 -|26 - - 24 - - 21 -|18 - - - 21 - - -',
    kl: [0.5, 3.2, 0.2, 0.36],
    b: 'r..r..o.',
    k: 'x..x..x.',
    s: '....x...',
    h: 'xxxxxxxx',
    ak: '....x...',
  },
};
for (const m of Object.values(MU)) {
  m.mel = m.mel.split('|').map((z) => z.split(' ').map((n) => (n === '-' ? null : +n)));
  m.ch = m.ch.split(' ').map((c) => [parseInt(c), c.endsWith('m') ? 3 : 4]);
}
const hz = (n) => 261.63 * 2 ** (n / 12),
  tonStark = () => (save.snd ? 0.55 * save.reg.ton : 0);
let musG,
  mT = 0,
  mI = 0,
  mOn = false,
  mCnt = 0,
  mTh = 'menu';
function music(on, count = 0, thema = 'menu') {
  if (!AC) return;
  if (!MU[thema]) thema = 'menu';
  if (on && (!mOn || mTh !== thema)) {
    mI = 0;
    mT = AC.currentTime + 0.08;
  }
  mOn = on;
  mCnt = count;
  mTh = thema;
  musLaut();
}
// Im Rennen leiser, damit man Kanten und Signale hört, in der Pause fast weg
function musLaut() {
  if (!musG) return;
  const r = mTh !== 'menu',
    v =
      !mOn || !save.mus || document.hidden
        ? 0
        : 0.5 * save.reg.mus * (r ? 0.5 * (cur && cur.musik ? cur.musik() : 1) : 1) * (mode === 'pause' ? 0.25 : 1);
  musG.gain.cancelScheduledValues(AC.currentTime);
  musG.gain.setTargetAtTime(v, AC.currentTime, 0.08);
}
function schlagzeug(t, g, len) {
  const s = AC.createBufferSource(),
    a = AC.createGain();
  s.buffer = audio.n;
  a.gain.setValueAtTime(g, t);
  a.gain.exponentialRampToValueAtTime(0.001, t + len);
  s.connect(a).connect(musG);
  s.start(t, Math.random());
  s.stop(t + len + 0.01);
}
setInterval(() => {
  if (!AC || !musG) return;
  musLaut();
  if (!mOn || !save.mus) return;
  if (mT < AC.currentTime) mT = AC.currentTime + 0.05;
  const m = MU[mTh];
  while (mT < AC.currentTime + 0.35) {
    const b = (mI >> 3) % m.mel.length,
      e = mI % 8,
      n = m.mel[b][e],
      [q, mi] = m.ch[b],
      [ra, sch, la, len] = m.kl,
      t = m.t / (cur && cur.hetze && mTh !== 'menu' ? cur.hetze() : 1);
    if (n != null) {
      fm(hz(n), mT, len, la, ra, sch);
      fm(hz(n - 12), mT, len * 0.7, la * 0.35, 1, 2);
    }
    const ba = m.b[e];
    if (ba !== '.') fm(hz(q - 24 + (ba === 'q' ? 7 : ba === 'o' ? 12 : 0)), mT, Math.min(0.24, t * 1.3), 0.2, 1, 1.5);
    if (m.ak[e] === 'x') for (const c of [0, mi, 7]) fm(hz(q + c - (q > 6 ? 12 : 0)), mT, 0.13, 0.05, 3, 1);
    if (m.k[e] === 'x') fm(62, mT, 0.14, 0.4, 0.5, 3);
    if (m.s[e] === 'x') schlagzeug(mT, 0.16, 0.12);
    if (m.h[e] === 'x') schlagzeug(mT, 0.04, 0.04);
    mT += t;
    mI++;
    if (mCnt && mI >= mCnt) {
      mOn = false;
      break;
    }
  }
}, 90);
// Vibration: p Dauer oder Muster in ms, s Stärke 0 bis 1 (nur in der App)
const buzz = (p, s = 0.6) => {
  try {
    if (!isTouch || !save.reg.vib) return;
    if (window.Handy)
      Handy.vibriere(Array.isArray(p) ? p.join(',') : String(p), Math.round(clamp(s * save.reg.vib, 0.05, 1) * 255));
    else if (navigator.vibrate) navigator.vibrate(p);
  } catch (e) {}
};
const cheer = () => {
  burst(1100, 3.4, 0.45, 'bandpass', 0.5);
  burst(2300, 2.6, 0.2, 'bandpass', 0.4);
  for (let i = 0; i < 14; i++)
    setTimeout(() => tone(700 + Math.random() * 500, 0.18, 0.05, 'triangle'), i * 170 + Math.random() * 90);
};

/* Dauergeräusche: Kanten im Schnee, Rumpeln im Eiskanal, Publikum. Lautstärken kommen je Bild aus klang() */
const kan = {};
function kanal(n, art, f, q) {
  const s = AC.createBufferSource(),
    b = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = audio.n;
  s.loop = true;
  b.type = art;
  b.frequency.value = f;
  b.Q.value = q;
  g.gain.value = 0;
  s.connect(b).connect(g).connect(master);
  s.start(0, Math.random());
  kan[n] = { g, b };
}
let kTick = 0;
function klang(dt) {
  if (!AC || !audio.n) return;
  if (!kan.kante) {
    kanal('kante', 'highpass', 2600, 0.5);
    kanal('rumpel', 'lowpass', 130, 0.8);
    kanal('volk', 'bandpass', 720, 0.6);
    kanal('volk2', 'bandpass', 1500, 1.2);
  }
  if ((kTick += dt) < 0.05) return;
  kTick = 0;
  const an = mode === 'run' || mode === 'end' || mode === 'count',
    k = an && mode !== 'count' && cur.laut ? cur.laut() : {},
    x = an || stg ? clamp((W && W.excite) || 0.3, 0, 1) : 0,
    set = (n, v, f) => {
      kan[n].g.gain.setTargetAtTime(v, AC.currentTime, 0.06);
      if (f) kan[n].b.frequency.setTargetAtTime(f, AC.currentTime, 0.08);
    };
  set('kante', clamp(k.kante || 0, 0, 1) * 0.32, 2200 + 1800 * (k.kante || 0));
  set('rumpel', clamp(k.rumpel || 0, 0, 1) * 0.9, 90 + 90 * (k.rumpel || 0));
  // Das Raunen schwankt, sonst klingt es nach Rauschen
  const w = 0.75 + 0.25 * Math.sin(clock * 1.7) * Math.sin(clock * 0.63 + 1);
  set('volk', (0.03 + 0.2 * x * x) * w * (x ? 1 : 0));
  set('volk2', 0.09 * x * x * x * w);
  // Kuhglocken
  if (x > 0.45 && Math.random() < 0.05 * x) {
    const f = 1700 + Math.random() * 900;
    tone(f, 0.1, 0.018 * x, 'square');
    setTimeout(() => tone(f * 1.02, 0.12, 0.014 * x, 'square'), 130 + Math.random() * 60);
  }
}
