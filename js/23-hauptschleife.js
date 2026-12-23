/* ───────── Hauptschleife ───────── */
let vw = 1,
  vh = 1;
const post = (() => {
  const V0 = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    O = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    Z = new T.Scene(),
    M = new T.Mesh(new T.PlaneGeometry(2, 2));
  M.frustumCulled = false;
  Z.add(M);
  const mk = (u, f) =>
    new T.ShaderMaterial({ uniforms: u, vertexShader: V0, fragmentShader: f, depthTest: false, depthWrite: false });
  const hell = mk(
      { t: { value: null }, p: { value: new T.Vector2() } },
      'uniform sampler2D t;uniform vec2 p;varying vec2 u;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.);c+=min(texture2D(t,u+o*p).rgb,vec3(8.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.98,1.7,l),1.);}',
    ),
    weich = mk(
      { t: { value: null }, d: { value: new T.Vector2() } },
      'uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.2;float w[4];w[0]=.16;w[1]=.12;w[2]=.08;w[3]=.04;for(int i=0;i<4;i++){vec2 o=d*(float(i)*1.6+1.3);c+=(texture2D(t,u+o).rgb+texture2D(t,u-o).rgb)*w[i];}gl_FragColor=vec4(c,1.);}',
    ),
    film = mk(
      { t: { value: null }, b: { value: null }, s: { value: 0 }, n: { value: 0 }, a: { value: 1 } },
      `uniform sampler2D t,b;uniform float s,n,a;varying vec2 u;vec3 k(vec3 x){vec3 h=max(x-.66,0.);return min(x,.66)+h/(1.+h/.36);}
  void main(){vec2 q=u-vec2(.5,.46);float r=dot(q,q);vec3 c=texture2D(t,u).rgb;if(s>.01){float m=s*smoothstep(.05,.42,r);for(int i=1;i<7;i++)c+=texture2D(t,u-q*m*float(i)/7.).rgb;c/=7.;}
  c+=texture2D(b,u).rgb*.55;c=k(c*1.02);float l=dot(c,vec3(.25,.65,.10));c=mix(vec3(l),c,1.14);c=mix(c*vec3(.93,.985,1.07),c*vec3(1.012,1.003,.988),smoothstep(.05,.8,l));c=mix(c,c*c*(3.-2.*c),.24);c*=1.-smoothstep(.16,.62,r*mix(1.,a,.2))*.26;
  c=mix(c*12.92,1.055*pow(max(c,0.),vec3(.41666))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+n,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(c,1.);}`,
    );
  let A,
    B,
    D,
    w0 = 0,
    h0 = 0,
    rr = null;
  const go = (m, z) => {
    M.material = m;
    R.setRenderTarget(z);
    R.render(Z, O);
  };
  return {
    on: false,
    size(w, h) {
      if (w === w0 && h === h0 && rr === R) return;
      for (const q of [A, B, D]) q && q.dispose();
      w0 = w;
      h0 = h;
      rr = R;
      const o = { type: T.HalfFloatType, generateMipmaps: false };
      A = new T.WebGLRenderTarget(w, h, { ...o, samples: 4 });
      B = new T.WebGLRenderTarget(Math.max(1, w >> 2), Math.max(1, h >> 2), { ...o, depthBuffer: false });
      D = B.clone();
    },
    go() {
      R.setRenderTarget(A);
      R.render(S, C);
      hell.uniforms.t.value = A.texture;
      hell.uniforms.p.value.set(1 / w0, 1 / h0);
      go(hell, B);
      for (const e of [1, 2.4]) {
        weich.uniforms.t.value = B.texture;
        weich.uniforms.d.value.set(e / B.width, 0);
        go(weich, D);
        weich.uniforms.t.value = D.texture;
        weich.uniforms.d.value.set(0, e / B.height);
        go(weich, B);
      }
      const v = !stg && (mode === 'run' || mode === 'end') && cur.ph !== 'shoot' ? cur.spd() : 0;
      film.uniforms.s.value += (clamp((v - 16) / 26, 0, 1) * 0.065 - film.uniforms.s.value) * 0.08;
      film.uniforms.t.value = A.texture;
      film.uniforms.b.value = B.texture;
      film.uniforms.n.value = fn % 97;
      film.uniforms.a.value = vw / vh;
      go(film, null);
    },
  };
})();
// Im Rennen: Karte links, Tafel unten, 3D-Bild im Fenster. Sonst füllt das Bild den Schirm.
function size() {
  const w = innerWidth,
    h = innerHeight,
    g = (playing() || mode === 'pause' || mode === 'replay') && !stg,
    port = w < h * 1.12;
  let x = 0,
    y = 0,
    dh = 0,
    mw = 0;
  vw = w;
  vh = h;
  document.body.classList.toggle('port', port);
  const B = (e, o) => Object.assign($(e).style, Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v + 'px'])));
  B('c', { left: x, top: y, width: vw, height: vh });
  B('view', { left: x, top: y, width: vw, height: vh });
  document.documentElement.style.setProperty('--dh', dh + 'px');
  document.documentElement.style.setProperty('--mw', mw + 'px');
  document.documentElement.style.setProperty('--vp', vw + 'px');
  $('map').style.display = $('dash').style.display = g ? '' : 'none';
  if (g) {
    const kg = cur && cur.karte ? 1.35 : 1,
      m = port ? 10 : 14,
      k = h < 460;
    B('dash', { left: m, right: m, top: m });
    port
      ? B('map', { left: m, top: 136, width: 78 * kg, height: 118 * kg })
      : B('map', { left: m, top: k ? 72 : 86, width: (k ? 84 : 128) * kg, height: (k ? 128 : 196) * kg });
  }
  const d = devicePixelRatio || 1,
    px = retro() ? Math.max(1, Math.round((Math.min(w, h) * d) / save.gr2)) : 1 / save.qs;
  pr = retro() ? d / px : Math.min(d, 2) * save.qs;
  const hi = !retro() && save.qs > 0.55 && !soft;
  // Der Plakatstil braucht keine Nachbearbeitung, das spart viel Rechenzeit
  post.on = hi && !PLAK;
  fein.value = hi ? 1 : 0;
  if (post.on) post.size(Math.round(vw * pr), Math.round(vh * pr));
  if (sun.castShadow !== hi) sun.castShadow = hi;
  skyU.cl.value = retro() || soft || save.qs < 0.45 ? 0 : 1;
  R.setPixelRatio(pr);
  R.setSize(vw, vh, false);
  C.aspect = vw / vh;
  C.updateProjectionMatrix();
}
addEventListener('resize', size);
size();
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
  last = 0,
  slow = 0;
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
  tick = retro() ? (clock * 18) | 0 : fn;
  if (stg) stageStep(dt);
  else if (mode === 'replay') repStep(dt);
  else if (mode !== 'pause') {
    acc += dt;
    while (acc >= H) {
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
    flakeStep(dt);
    wave(clock);
  }
  if (playing() && fn % 3 === 0) {
    $('pad').classList.toggle('aim', cur.ph === 'shoot');
    // tasten(): 'a' nur die große Taste, 'lr' nur Links und Rechts, 'alle', 'keine'
    const z = cur.tasten ? cur.tasten() : 'alle',
      pk = $('pad').classList;
    pk.toggle('nura', z === 'a');
    pk.toggle('nurlr', z === 'lr');
    pk.toggle('keine', z === 'keine');
    pk.toggle('neigt', neigtJetzt());
    pk.toggle('hell', !!(cur.hell && cur.hell()));
    if (cur.knopf && $('tA').textContent !== cur.knopf()) $('tA').textContent = cur.knopf();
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
const draw = () => (post.on ? post.go() : R.render(S, C));
function loop(t) {
  requestAnimationFrame(loop);
  const raw = (t - last) / 1000;
  last = t;
  if (window.__hold) return;
  if (mode === 'boot') return;
  frame(Math.min(raw || 0, 0.1));
  if (mode === 'menu') return;
  draw();
  // Alle 40 Bilder prüfen: zu langsam -> weniger Pixel. Hilft das nicht, zurück und Ruhe geben.
  if (retro() || qHold || (mode === 'replay' && rs === 0) || raw > 0.4 || document.hidden) return;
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
      qHold = 1;
      size();
      store();
      qTry = null;
      return;
    }
    qTry = null;
    store();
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
panoC = (PLAK ? panoPlakat : makePano)(
  isTouch || soft ? 2048 : 4096,
  isTouch || soft ? 480 : 854,
  isTouch || soft ? 312 : 555,
  isTouch || soft ? 960 : 1707,
);
save.qs = clamp((+save.qs || 1) * 1.2, 0.3, 1);
if (soft && save.qs > 0.5) save.qs = 0.5;
paintMenu();
if (document.fonts)
  for (const f of ['800 60px "Saira Extra Condensed"', '22px VT323', '22px "Press Start 2P"'])
    document.fonts.load(f).catch(() => {});
mode = 'boot';
$('bT').innerHTML = '<b>Taste drücken oder tippen</b>';
requestAnimationFrame(loop);
// Nach einem Wechsel des Grafikstils gleich zurück ins Menü
try {
  if (sessionStorage.getItem('weiter')) {
    sessionStorage.removeItem('weiter');
    menu();
  }
} catch (e) {}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && (mode === 'run' || mode === 'count')) togglePause();
});
