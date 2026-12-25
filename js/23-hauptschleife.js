/* ───────── Hauptschleife ───────── */
let vw = 1,
  vh = 1,
  pr = 1;
// Das Spiel ist fest auf Querformat ausgelegt. Hochkant hält es an und bittet ums Drehen
function size() {
  const w = innerWidth,
    h = innerHeight,
    g = (playing() || mode === 'pause' || mode === 'replay') && !stg,
    falsch = w < h;
  let x = 0,
    y = 0,
    dh = 0;
  vw = w;
  vh = h;
  $('dreh').hidden = !falsch;
  if (falsch && (mode === 'run' || mode === 'count')) togglePause();
  const B = (e, o) => Object.assign($(e).style, Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v + 'px'])));
  B('c', { left: x, top: y, width: vw, height: vh });
  B('view', { left: x, top: y, width: vw, height: vh });
  document.documentElement.style.setProperty('--dh', dh + 'px');
  document.documentElement.style.setProperty('--vp', vw + 'px');
  $('map').style.display = $('dash').style.display = g ? '' : 'none';
  if (g) {
    const kg = cur && cur.karte ? 1.35 : 1,
      m = 14,
      k = h < 460;
    B('dash', { top: m });
    B('map', { top: k ? 72 : 86, width: (k ? 84 : 128) * kg, height: (k ? 128 : 196) * kg });
  }
  const d = devicePixelRatio || 1;
  pr = Math.min(d, stark ? 3 : 2) * save.qs;
  // Schatten nur, wenn das Handy genug Leistung hat
  const hi = save.qs > 0.55 && !soft;
  if (sun.castShadow !== hi) sun.castShadow = hi;
  skyU.cl.value = soft || save.qs < 0.45 ? 0 : 1;
  R.setPixelRatio(pr);
  R.setSize(vw, vh, false);
  C.aspect = vw / vh;
  C.updateProjectionMatrix();
}
addEventListener('resize', size);
size();
// Platz neben der Kamera am Displayrand: Die App meldet links und rechts, das Bild läuft darunter durch
window.__rand = (s) => {
  const [l, r] = String(s)
    .split(',')
    .map((x) => clamp(+x || 0, 0, 120));
  document.documentElement.style.setProperty('--sl', l + 'px');
  document.documentElement.style.setProperty('--sr', r + 'px');
};
if (window.Handy && Handy.rand) __rand(Handy.rand());
// Bilder je Sekunde, die das Display schafft
const bildHz = (window.Handy && Handy.bildrate && +Handy.bildrate()) || 60;
/* Schatten: Schachbrett-Raster statt Schattenkarte */
const shd = new T.Mesh(
  new T.PlaneGeometry(1.1, 2).rotateX(-PI / 2),
  new T.ShaderMaterial({
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
    vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    transparent: true,
    fragmentShader: 'varying vec2 u;void main(){gl_FragColor=vec4(.08,.2,.38,.5*smoothstep(.5,.1,length(u)));}',
  }),
);
shd.renderOrder = 1;
S.add(shd);
function shadow() {
  shd.visible = !stg && actor.visible && !sun.castShadow;
  if (!shd.visible) return;
  const p = actor.position;
  if (!W.h) {
    shd.position.copy(p);
    shd.quaternion.copy(actor.quaternion);
    return;
  }
  const g = (x, z) => (cur.y && typeof cur.y === 'function' && z > 0 ? cur.y(-z) : W.h(x, z)),
    y = g(p.x, p.z);
  shd.position.set(p.x, y + 0.05, p.z);
  shd.rotation.order = 'YXZ';
  shd.rotation.set(
    Math.atan((g(p.x, p.z - 0.7) - g(p.x, p.z + 0.7)) / 1.4),
    actor.rotation.y,
    Math.atan((g(p.x + 0.7, p.z) - g(p.x - 0.7, p.z)) / 1.4),
  );
}
const H = 1 / 120;
function sim(dt) {
  // ein fester Rechenschritt
  if (mode === 'menu') {
    cur.bot();
    cur.step(dt);
    runT += dt;
    if (endT > 0 && (endT -= dt) <= 0) {
      cur.reset();
      cur.go();
      camSnap = true;
    }
    return;
  }
  if (mode === 'count') {
    cd -= dt;
    const n = Math.ceil(cd);
    if (n < cn && n > 0) {
      cn = n;
      say(String(n), 0.8);
      tone(440, 0.15, 0.2);
    }
    if (cd <= 0) {
      mode = 'run';
      tone(880, 0.45, 0.25);
      say('Los!', 0.8);
      cur.go();
    }
    for (const k in P) delete P[k];
    return;
  }
  if (mode === 'run' || mode === 'end') {
    if (window.__bot) cur.bot();
    cur.step(dt);
    if (mode === 'run') {
      runT += dt;
      geistAufnahme();
    }
    record(dt);
    if (mode === 'end' && (endT -= dt) <= 0) {
      mode = 'res';
      results();
    }
  }
}
let acc = 0,
  last = 0;
let fn = 0;
// Zeitlupe: t Sekunden lang läuft die Welt mit Faktor f, am Ende weich zurück
let luT = 0,
  luF = 1;
const lupe = (t, f = 0.35) => {
  luT = t;
  luF = f;
};
// Knapper Zieleinlauf: letzte Meter in Zeitlupe, wenn es um den Sieg geht
function zielLupe(rest, v, e) {
  if (ueb || e.zlu || rest > v * 0.45 || rest < 0 || mode !== 'run') return;
  e.zlu = 1;
  if (Math.abs(runT + (e.pen || 0) + rest / Math.max(v, 5) - rivals[0].v) < 0.6) lupe(0.9, 0.35);
}
function frame(dt) {
  if (mode === 'boot') return;
  if (mode === 'menu') {
    pollPad();
    return;
  }
  pollPad();
  if (luT > 0 && mode !== 'pause') {
    luT -= dt;
    dt *= mix(1, luF, ss(0, 0.18, luT));
  }
  lenkNeigung(dt);
  klang(dt);
  if (mode === 'count' && cur.ruhe && actor.to)
    actor.to(
      {
        ...cur.ruhe,
        torso: cur.ruhe.torso + 0.05 * Math.sin(clock * 2.4),
        hy: 0.5 * Math.sin(clock * 1.1),
        lift: 0.015 * Math.sin(clock * 2.4),
      },
      0.12,
    );
  clock += dt;
  fn++;
  tick = fn;
  if (stg) stageStep(dt);
  else if (mode === 'replay') repStep(dt);
  else if (mode !== 'pause') {
    acc += dt;
    while (acc >= H - 1e-6) {
      acc -= H;
      sim(H);
    }
  }
  if (stg);
  else if (mode === 'menu') {
    const t = clock * 0.1;
    const p = actor.position,
      hd = cur.hd * 0.4 + Math.sin(t) * 0.7 + PI + 0.25;
    chase(p, hd, 7.5, 2.1, 0, dt, 2.5, 1);
    fov(52, dt);
    if (C.aspect > 1) {
      C.setViewOffset(vw, vh, -vw * 0.2, 0, vw, vh);
    }
  } else {
    if (C.view && C.view.enabled) C.clearViewOffset();
    if (mode !== 'replay' && mode !== 'pause' && playing()) cur.cam(dt);
  }
  if (mode !== 'pause') uebStep(dt);
  if (mode !== 'pause') {
    puffStep(dt);
    windStep(dt);
    skyU.zt.value = clock;
    flakeStep(dt);
    wave(clock);
  }
  if (playing() && fn % 3 === 0) {
    // tasten(): 'a' nur die große Taste, 'lr' nur Links und Rechts, 'alle', 'keine'
    const z = cur.tasten ? cur.tasten() : 'alle',
      pk = $('pad').classList;
    pk.toggle('nura', z === 'a');
    pk.toggle('nurlr', z === 'lr');
    pk.toggle('keine', z === 'keine');
    pk.toggle('neigt', neigtJetzt());
    pk.toggle('hell', !!(cur.hell && cur.hell()));
    pk.toggle('jetzt', !!(cur.jetzt && cur.jetzt()));
    if (cur.knopf && $('tA').textContent !== cur.knopf()) $('tA').textContent = cur.knopf();
    if (cur.tasteU) {
      const b = document.querySelector('#pad [data-k=u]');
      if (b.textContent !== cur.tasteU()) b.textContent = cur.tasteU();
    }
    if (cur.karte) cur.karte();
    const h = cur.hud();
    for (let i = 0; i < 4; i++) {
      const e = $('h' + (i + 1));
      if (e.textContent !== h[i]) e.textContent = h[i];
    }
    mark();
    setWind(cur.spd());
  }
  if (msgT > 0 && mode !== 'pause' && (msgT -= dt) <= 0) $('msg').classList.remove('on');
  geistStep(dt);
  shadow();
  if (mode !== 'pause') spurStep();
  const a = stg ? V(0, 0, 0) : cur.fokus ? cur.fokus() : actor.position;
  sun.target.position.copy(a);
  sun.position.copy(a).addScaledVector(sunDir, 80);
  sun.target.updateMatrixWorld();
  sky.position.copy(C.position);
  mount.position.set(C.position.x, C.position.y + 225, C.position.z);
}
const draw = () => R.render(S, C);
function loop(t) {
  requestAnimationFrame(loop);
  let raw = (t - last) / 1000;
  last = t;
  // Kleine Schwankungen der Uhr glätten: Jedes Bild bekommt gleich viele Rechenschritte, sonst zittert die Bewegung
  const n = Math.round(raw * 120);
  if (n > 0 && n < 5 && Math.abs(raw - n / 120) < 0.0014) raw = n / 120;
  if (window.__hold) return;
  if (mode === 'boot') return;
  frame(Math.min(raw || 0, 0.1));
  if (mode === 'menu') return;
  draw();
  // Alle 40 Bilder prüfen: zu langsam -> weniger Pixel. Hilft das nicht, zurück und Ruhe geben.
  if (qHold || (mode === 'replay' && rs === 0) || raw > 0.4 || document.hidden) return;
  if (++qn <= 0) return;
  qs += raw;
  if (qn < 40) return;
  const av = qs / qn;
  qn = -15;
  qs = 0;
  if (qTry) {
    const ok = av < qTry.av * 0.9;
    if (!ok) {
      save.qs = qTry.q;
      // Mit weniger Pixeln nicht schneller: Das Display läuft wohl nur mit 60 Bildern
      if (qTry.flott) nur60 = 1;
      else qHold = 1;
      size();
      store();
      qTry = null;
      return;
    }
    qTry = null;
    store();
  }
  // Display mit 120 Bildern: Auflösung maßvoll senken, bis es sie auch erreicht
  if (stark && bildHz > 100 && !nur60 && av > 0.0098 && av <= 0.0215 && save.qs > 0.67) {
    qTry = { q: save.qs, av, flott: 1 };
    save.qs = Math.max(0.67, save.qs * 0.78);
    size();
    return;
  }
  if (av > 0.0215 && save.qs > 0.3) {
    qTry = { q: save.qs, av };
    save.qs = Math.max(0.3, save.qs * clamp(Math.sqrt(0.0155 / av), 0.45, 0.88));
    size();
  }
}
let qn = -60,
  qs = 0,
  qTry = null,
  nur60 = 0,
  qHold = 0;
window.__t = {
  K,
  opening,
  skip,
  R,
  frame,
  draw,
  EV,
  begin,
  intro,
  menu,
  replay,
  get gx() {
    return gx;
  },
  hub,
  get geist() {
    return { f: gF, a: actor, op: gM.opacity, fahrt: gB };
  },
  get car() {
    return save.car;
  },
  get q() {
    return save.qs;
  },
  get s() {
    return { splits, rivals, mode, runT, final, cur };
  },
};
const klein = (isTouch && !stark) || soft;
panoC = makePano(klein ? 2048 : 4096, klein ? 480 : 854, klein ? 312 : 555, klein ? 960 : 1707);
save.qs = clamp((+save.qs || 1) * 1.2, 0.3, 1);
if (soft && save.qs > 0.5) save.qs = 0.5;
paintMenu();
if (document.fonts)
  for (const f of ['800 60px "Saira Extra Condensed"', '600 20px "Saira Condensed"']) document.fonts.load(f).catch(() => {});
mode = 'boot';
$('bT').innerHTML = '<b>Tippe zum Start</b>';
requestAnimationFrame(loop);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && (mode === 'run' || mode === 'count')) togglePause();
  // Im Hintergrund wirklich still: Wind und Publikum laufen sonst als Schleife weiter
  if (AC) document.hidden ? AC.suspend() : AC.resume();
});
