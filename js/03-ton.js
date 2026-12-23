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
  master.gain.value = save.snd ? 0.55 : 0;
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
/* Eigene Titelmusik: Halbtöne über C4, x = Pause; ein Takt pro Zeile */
const MEL = [
  [7, , 12, , 16, , 14, 12],
  [11, , 14, , 19],
  [9, , 12, , 16, , 14, 12],
  [14, , 12, , 11, , 7],
  [5, , 9, , 12, , 14, 12],
  [7, , 12, , 16, , 19],
  [17, 16, 14, , 12, , 11],
  [12, , , , 12],
  [16, , 16, 17, 19, , 16],
  [14, , 14, 16, 17, , 14],
  [12, , 12, 14, 16, , 12],
  [11, , 12, , 14],
  [21, , 19, , 17, , 16, 14],
  [19, , 16, , 12, , 16],
  [14, , 17, , 16, 14, 11],
  [12, , 12, 12, 12],
];
const CH = [0, 7, 9, 7, 5, 0, 7, 0, 0, 7, 9, 7, 5, 0, 7, 0],
  hz = (n) => 261.63 * 2 ** (n / 12);
let musG,
  mT = 0,
  mI = 0,
  mOn = false,
  mCnt = 0;
function music(on, count = 0) {
  if (!AC) return;
  if (on && !mOn) {
    mI = 0;
    mT = AC.currentTime + 0.08;
  }
  mOn = on;
  mCnt = count;
  if (musG) {
    musG.gain.cancelScheduledValues(AC.currentTime);
    musG.gain.setTargetAtTime(on && save.mus ? 0.5 : 0, AC.currentTime, 0.05);
  }
}
setInterval(() => {
  if (!AC || !mOn || !save.mus) return;
  if (mT < AC.currentTime) mT = AC.currentTime + 0.05;
  while (mT < AC.currentTime + 0.35) {
    const b = (mI >> 3) % 16,
      e = mI % 8,
      n = MEL[b][e],
      q = CH[b],
      mi = q === 9 ? 3 : 4;
    if (n != null) {
      fm(hz(n), mT, 0.42, 0.2);
      fm(hz(n - 12), mT, 0.3, 0.07, 1, 2);
    }
    fm(hz(q - 24 + (e % 4 === 2 ? 7 : 0)), mT, 0.2, 0.2, 1, 1.5);
    if (e % 2) {
      for (const c of [0, mi, 7]) fm(hz(q + c - (q > 6 ? 12 : 0)), mT, 0.12, 0.05, 3, 1);
    }
    if (e % 4 === 0) fm(62, mT, 0.14, 0.4, 0.5, 3);
    const s = AC.createBufferSource(),
      a = AC.createGain();
    s.buffer = audio.n;
    a.gain.setValueAtTime(e % 4 === 2 ? 0.16 : 0.04, mT);
    a.gain.exponentialRampToValueAtTime(0.001, mT + (e % 4 === 2 ? 0.12 : 0.04));
    s.connect(a).connect(musG);
    s.start(mT, Math.random());
    s.stop(mT + 0.13);
    mT += 0.215;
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
    if (!isTouch || !save.snd) return;
    if (window.Handy) Handy.vibriere(Array.isArray(p) ? p.join(',') : String(p), Math.round(clamp(s, 0.05, 1) * 255));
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
