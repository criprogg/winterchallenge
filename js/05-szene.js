/* ───────── Szene ───────── */
// Harte Schattenstufen wie auf einem gedruckten Plakat
const stufen = (() => {
  const b = (v) => [v, v, v, 255],
    t = new T.DataTexture(new Uint8Array([...b(96), ...b(182), ...b(255), ...b(255)]), 4, 1);
  t.minFilter = t.magFilter = T.NearestFilter;
  t.needsUpdate = true;
  return t;
})();
const stoff = (o = {}) => new T.MeshToonMaterial({ ...o, gradientMap: stufen });
let R,
  soft = false,
  // Handys der Oberklasse ab etwa 2022 (Galaxy S22 und S23, Pixel 7 ...): volle Displayauflösung und feinere Bilder
  stark = false;
{
  const g = document.createElement('canvas').getContext('webgl'),
    e = g && g.getExtension('WEBGL_debug_renderer_info');
  const gpu = g ? String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : '';
  soft = !window.__hard && /swiftshader|llvmpipe|software|basic render/i.test(gpu);
  stark = window.__stark ?? /Adreno \(TM\) (7[3-9]|8\d)\d|Mali-G7[1-9]\d|Immortalis|Xclipse 9/i.test(gpu);
}
// Schwächere Handys bekommen kleinere Bilder
const klein = (isTouch && !stark) || soft;
R = new T.WebGLRenderer({ canvas: $('c'), antialias: !soft, powerPreference: 'high-performance' });
R.shadowMap.enabled = true;
// Einfache Schattenabfrage, an der Kante aus vier Punkten gemittelt, damit nichts ausfranst
{
  const alt = 'shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );',
    neu = T.ShaderChunk.shadowmap_pars_fragment.lastIndexOf(alt);
  if (neu > 0)
    T.ShaderChunk.shadowmap_pars_fragment =
      T.ShaderChunk.shadowmap_pars_fragment.slice(0, neu) +
      `vec2 kp=shadowCoord.xy*shadowMapSize-.5,kf=smoothstep(.0,1.,fract(kp)),kb=(floor(kp)+.5)/shadowMapSize,ks=1./shadowMapSize;
shadow=mix(mix(texture2DCompare(shadowMap,kb,shadowCoord.z),texture2DCompare(shadowMap,kb+vec2(ks.x,0.),shadowCoord.z),kf.x),mix(texture2DCompare(shadowMap,kb+vec2(0.,ks.y),shadowCoord.z),texture2DCompare(shadowMap,kb+ks,shadowCoord.z),kf.x),kf.y);` +
      T.ShaderChunk.shadowmap_pars_fragment.slice(neu + alt.length);
}
// Harte Schattenkante: passt zum Plakatstil und kostet einen Bruchteil der weichen
R.shadowMap.type = T.BasicShadowMap;
const S = new T.Scene(),
  C = new T.PerspectiveCamera(60, 1, 0.15, 7000);
S.fog = new T.Fog(0xffffff, 120, 950);
const sun = new T.DirectionalLight(0xffffff, 2.3),
  hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1);
sun.shadow.mapSize.setScalar(stark ? 3072 : 2048);
sun.shadow.bias = -0.0008;
sun.shadow.normalBias = 0.03;
const swt = stark ? 8.2 : 5.5; // so weit um den Sportler reichen Schatten
Object.assign(sun.shadow.camera, { left: -swt, right: swt, top: swt, bottom: -swt, near: 20, far: 140 });
S.add(sun, sun.target, hemi);
const skyU = {
  a: { value: new T.Color() },
  b: { value: new T.Color() },
  c: { value: new T.Color() },
  g: { value: new T.Color() },
  s: { value: V(0, 1, 0) },
  st: { value: 0 },
  cl: { value: 1 },
  zt: { value: 0 },
  f: { value: new T.Color() },
};
const sky = new T.Mesh(
  new T.SphereGeometry(5500, 32, 20),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: skyU,
    vertexShader:
      'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 a,b,c,g,s,f;uniform float st,cl,zt;varying vec3 d;float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 q=fract(sin(vec4(dot(i,vec2(12.9,78.2)),dot(i+vec2(1.,0.),vec2(12.9,78.2)),dot(i+vec2(0.,1.),vec2(12.9,78.2)),dot(i+1.,vec2(12.9,78.2))))*43758.5);return mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y);}float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
  void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 k=mix(c,b,smoothstep(0.,.22,y));k=mix(k,a,smoothstep(.15,.75,y));k=mix(k,f,smoothstep(-.02,-.1,n.y));float m=max(dot(n,s),0.);
  k=floor(k*18.+.5)/18.;k=mix(k,g,smoothstep(.9962,.9966,m));k+=g*.13*smoothstep(.982,.9825,m)+g*.07*smoothstep(.95,.9505,m);if(cl>.5&&y>.03){vec2 p=n.xz/(y+.12)*1.5+vec2(zt*.006,zt*.002);float w=vn(p*vec2(1.,1.7))*.5+vn(p*2.3+7.)*.27+vn(p*5.1)*.14+vn(p*11.)*.09;float e=smoothstep(.605,.63,w)*smoothstep(.05,.12,y)*.9;k=mix(k,mix(c,vec3(1.),.75-st*.7),e*.8);}vec3 q=floor(n*170.);k+=st*step(.9975,h(q))*smoothstep(.05,.3,y)*(1.-smoothstep(.1,.45,length(fract(n*170.)-.5)));
  gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`,
  }),
);
sky.frustumCulled = false;
// Nach dem Gelände zeichnen: Verdeckter Himmel muss nicht gerechnet werden
sky.renderOrder = 8;
S.add(sky);
const SKY = {
  tag: [0x1f6fe4, 0x4ba3f8, 0xd8ecf9, 0xfff8e8, [-0.62, 0.5, 0.36], 0xfff0d8, 3.5, 0x9fcbff, 0xcfe4f6, 1.45, 0],
  // Bedeckt, bei Schneefall
  grau: [0x8fa3b8, 0xb3c2d0, 0xdde6ee, 0xf4f7fa, [-0.35, 0.8, 0.3], 0xf2f5fa, 2.5, 0xc3d2e2, 0xdbe4ec, 1.7, 0],
  nacht: [0x040823, 0x10205c, 0x35488f, 0x9db4ff, [0.5, 0.75, -0.1], 0xe8efff, 2.1, 0x5a74d8, 0x8fa4e8, 0.95, 1],
  abend: [0x2a2a86, 0xb4558c, 0xffb079, 0xffa35a, [-0.6, 0.26, -0.6], 0xffc49a, 2.2, 0x9a8be8, 0xf0b8c8, 1.3, 0.25],
  // Eishalle: helles Licht von der Decke, kein Himmel
  halle: [0xc9d6e6, 0xdfe8f2, 0xeef3f8, 0xffffff, [0.18, 1, 0.22], 0xffffff, 2.3, 0xd3deee, 0xc2cedd, 1.55, 0],
  gold: [0x2c84e4, 0x70bcf8, 0xf0f0dc, 0xffe0a0, [0.64, 0.42, 0.36], 0xffdfb0, 3.7, 0xa6ccfa, 0xd8e6f2, 1.4, 0],
};
const sunDir = V(0, 1, 0),
  sonneU = { value: 1 },
  // 1 bei Nachtrennen: Flutlicht auf der Piste
  nachtU = { value: 0 };
let mount,
  SKYN = 'tag'; // Himmel der laufenden Welt
function setSky(n) {
  const s = SKY[n];
  SKYN = n;
  skyU.a.value.set(s[0]);
  skyU.b.value.set(s[1]);
  skyU.c.value.set(s[2]);
  skyU.g.value.set(s[3]);
  sunDir.set(...s[4]).normalize();
  skyU.s.value.copy(sunDir);
  sun.color.set(s[5]);
  sonneU.value = s[6] * new T.Color(s[5]).g;
  SF.hell.value.set({ tag: 0xf6faff, nacht: 0xaebfe8, abend: 0xfff1ee, gold: 0xfbfcff, grau: 0xf1f5f9, halle: 0xffffff }[n]);
  SF.dunkel.value.set({ tag: 0xa3c4e6, nacht: 0x4f66ad, abend: 0xa99bd0, gold: 0xabc3e4, grau: 0xb3c4d6, halle: 0xc0cfde }[n]);
  EIS.hell.value.set({ tag: 0xe9f6fd, nacht: 0x9db8ea, abend: 0xf3e6f0, gold: 0xecf6fb, grau: 0xe6f0f6, halle: 0xf5fafd }[n]);
  EIS.dunkel.value.set({ tag: 0xa9cce6, nacht: 0x5570b8, abend: 0xa99fce, gold: 0xb0cce2, grau: 0xafc4d4, halle: 0xcfe2ee }[n]);
  sun.intensity = s[6];
  nachtU.value = n === 'nacht' ? 1 : 0;
  hemi.color.set(s[7]);
  hemi.groundColor.set(s[8]);
  hemi.intensity = s[9];
  skyU.st.value = s[10];
  // Abends ist das Tal violett, nicht orange wie der Horizont
  S.fog.color.set(n === 'abend' ? 0xcf86a8 : s[2]);
  sprU.li.value.setRGB(1, 1, 1).lerp(new T.Color(s[7]), n === 'nacht' ? 0.6 : n === 'abend' ? 0.4 : 0.08);
  if (n === 'nacht') sprU.li.value.multiplyScalar(0.8);
  sprU.fc.value.copy(S.fog.color);
  skyU.f.value.copy(S.fog.color);
  sprU.fr.value.set(S.fog.near, S.fog.far);
  if (mount) {
    S.remove(mount);
    mount.geometry.dispose();
    mount = null;
  }
  sky.visible = n !== 'halle';
  if (n === 'halle') return;
  mount = new T.Mesh(
    new T.CylinderGeometry(3000, 3000, 1500, 64, 1, true),
    new T.MeshBasicMaterial({ map: panorama(n), side: T.BackSide, fog: false, transparent: true, depthWrite: false }),
  );
  mount.frustumCulled = false;
  mount.renderOrder = 9;
  mount.material.transparent = false;
  mount.material.blending = T.CustomBlending;
  mount.material.blendSrc = T.SrcAlphaFactor;
  mount.material.blendDst = T.OneMinusSrcAlphaFactor;
  S.add(mount);
}
// Kulisse zum Ort. Nur das zuletzt benutzte Bild bleibt im Grafikspeicher
let pano;
const panoMass = () => (klein ? [2048, 480, 312, 960] : [4096, 854, 555, 1707]);
function panorama(himmel) {
  const art = (ven && ven.land) || 'alpen',
    k = art + himmel;
  if (pano && pano.k === k) return pano.t;
  if (pano) pano.t.dispose();
  const t = new T.CanvasTexture(makePano(...panoMass(), art, himmel));
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = T.RepeatWrapping;
  t.repeat.x = 2;
  t.anisotropy = 4;
  pano = { k, t };
  return t;
}

/* Texturen */
function cv(w, h, f) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const snowTex = cv(1024, 1024, (g, w) => {
  g.fillStyle = '#fbfdff';
  g.fillRect(0, 0, w, w);
  const r = mkRng(4);
  for (let i = 0; i < 90; i++) {
    const x = r() * w,
      y = r() * w,
      q = 40 + r() * 150;
    for (const a of [-w, 0, w])
      for (const b of [-w, 0, w]) {
        const e = g.createRadialGradient(x + a, y + b, 0, x + a, y + b, q);
        e.addColorStop(0, i % 2 ? 'rgba(190,222,242,.17)' : 'rgba(255,255,255,.3)');
        e.addColorStop(1, 'rgba(230,245,255,0)');
        g.fillStyle = e;
        g.fillRect(x + a - q, y + b - q, q * 2, q * 2);
      }
  }
  for (let i = 0; i < w; i += 8) {
    g.fillStyle = 'rgba(120,170,205,.10)';
    g.fillRect(i, 0, 3, w);
  }
  g.lineWidth = 3;
  for (let i = 0; i < 10; i++) {
    const x = r() * w,
      a = (r() - 0.5) * 220;
    for (const o of [0, 13]) {
      g.strokeStyle = 'rgba(110,165,205,.20)';
      g.beginPath();
      g.moveTo(x + o, 0);
      g.bezierCurveTo(x + a + o, 340, x - a + o, 680, x + o, w);
      g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.7)';
      g.beginPath();
      g.moveTo(x + o + 3, 0);
      g.bezierCurveTo(x + a + o + 3, 340, x - a + o + 3, 680, x + o + 3, w);
      g.stroke();
    }
  }
});
snowTex.wrapS = snowTex.wrapT = T.RepeatWrapping;
snowTex.anisotropy = 8;
const iceTex = cv(512, 1024, (g, w, h) => {
  g.fillStyle = '#fff';
  g.fillRect(0, 0, w, h);
  const r = mkRng(8);
  // Kaum sichtbare Wolken im Eis und wenige haarfeine Kratzer
  for (let i = 0; i < 46; i++) {
    const x = r() * w,
      y = r() * h,
      q = 60 + r() * 130;
    for (const a of [-w, 0, w])
      for (const b of [-h, 0, h]) {
        const e = g.createRadialGradient(x + a, y + b, 0, x + a, y + b, q);
        e.addColorStop(0, 'rgba(150,196,226,.10)');
        e.addColorStop(1, 'rgba(150,196,226,0)');
        g.fillStyle = e;
        g.fillRect(x + a - q, y + b - q, q * 2, q * 2);
      }
  }
  for (let i = 0; i < 26; i++) {
    const y = r() * h,
      l = 120 + r() * 300,
      x = r() * w;
    g.fillStyle = 'rgba(120,175,210,.16)';
    g.fillRect(x, y, 1, l);
    g.fillRect(x, y - h, 1, l);
  }
});
iceTex.wrapS = iceTex.wrapT = T.RepeatWrapping;
iceTex.anisotropy = 8;
// Eis spiegelt den Himmel, je flacher der Blick, desto stärker
const EIS = { hell: { value: new T.Color() }, dunkel: { value: new T.Color() } };
const iceM = () => {
  const m = new T.MeshLambertMaterial({ map: iceTex });
  m.customProgramCacheKey = () => 'eis';
  m.onBeforeCompile = (o) => {
    Object.assign(o.uniforms, { hb: skyU.b, hc: skyU.c, eh: EIS.hell, ed: EIS.dunkel, si: sonneU });
    o.fragmentShader = o.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 hb,hc,eh,ed;uniform float si;')
      .replace(
        '#include <opaque_fragment>',
        `{// Zwei Eistöne weich nach Licht gemischt, dazu flach gesehen der Himmel als Spiegelung
float r=reflectedLight.directDiffuse.g*3.14159/(max(diffuseColor.g,.05)*si),f=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),4.);
outgoingLight=mix(mix(ed,eh,smoothstep(.02,.75,r))*(.35+.65*diffuseColor.rgb),mix(hb,hc,.65),.05+.38*f);}
#include <opaque_fragment>`,
      );
  };
  return m;
};
// Farbe unter dem Eis: Struktur und Glanz scheinen durch
const eisFarbe = (c, a = 0.62) => stoff({ color: c, transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide });
// Werbebande, auch im Schatten lesbar
const bandeM = () =>
  stoff({
    map: netTex,
    emissive: 0xffffff,
    emissiveMap: netTex,
    emissiveIntensity: 0.22,
    side: T.DoubleSide,
  });
const netTex = cv(2048, 96, (g, w, h) => {
  const B = ['#1d4fc4', '#ffffff', '#e2303a', '#ffffff'];
  for (let i = 0; i < 4; i++) {
    g.fillStyle = B[i];
    g.fillRect(i * 512, 0, 512, h);
    g.fillStyle = i % 2 ? '#1d4fc4' : '#fff';
    g.font = '800 64px "Saira Extra Condensed","Arial Narrow",Arial';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(['WINTER GAMES', 'WINTERSPIELE', 'WINTER GAMES', 'BERGWELT'][i], i * 512 + 256, h * 0.54, 430);
  }
  g.fillStyle = 'rgba(0,20,60,.18)';
  g.fillRect(0, h - 10, w, 10);
});
netTex.wrapS = netTex.wrapT = T.RepeatWrapping;
netTex.anisotropy = 8;
const sign = (t, bg, fg = '#fff', w = 1024, h = 192) =>
  Object.assign(
    cv(w, h, (g) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.fillStyle = fg;
      g.font = `800 ${h * 0.8}px "Saira Extra Condensed","Arial Narrow",Arial,sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, w / 2, h * 0.54);
    }),
    { eigen: 1 },
  );
const mat = (c, o = {}) => stoff({ color: c, ...o });
const box = (w, h, d, m) => {
  const b = new T.Mesh(new T.BoxGeometry(w, h, d), m);
  b.castShadow = true;
  return b;
};
function merge(list) {
  const p = [],
    n = [],
    c = [],
    k = new T.Color();
  for (const [g0, col] of list) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    k.set(col);
    p.push(...g.attributes.position.array);
    n.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) c.push(k.r, k.g, k.b);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  return g;
}
/* Fichten aus tausenden Zweigen, einmal mit Licht und Schatten gerendert, dann als Bild benutzt */
// Fichten als klare Dreiecksformen mit Licht- und Schattenseite
const fein = stark ? 2 : 1;
function fichten() {
  return [0, 1, 2].map((k) => {
    const c = document.createElement('canvas'),
      g = c.getContext('2d'),
      r = mkRng(60 + k);
    c.width = 256 * fein;
    c.height = 512 * fein;
    g.scale(fein, fein);
    const f = (q, ...p) => {
      g.fillStyle = q;
      g.beginPath();
      p.forEach(([x, y]) => g.lineTo(x, y));
      g.fill();
    };
    f('#3a2a3c', [118, 512], [138, 512], [136, 440], [120, 440]);
    const n = [5, 6, 5][k],
      br = [104, 92, 114][k];
    for (let i = n - 1; i >= 0; i--) {
      const o = 14 + (i / n) * 350,
        u = 14 + ((i + 1.75) / (n + 0.75)) * 452,
        w = br * (0.2 + (0.8 * (i + 1)) / n) * (0.94 + r() * 0.12),
        z = 12 + r() * 10;
      f('#1f5a5e', [128, o], [128 - w, u], [128 - w * 0.45, u - z * 0.4], [128, u + z * 0.5]);
      f('#123b4a', [128, o], [128, u + z * 0.5], [128 + w * 0.5, u - z * 0.4], [128 + w, u]);
      // Schnee auf der Lichtseite
      f(
        '#f4faff',
        [128, o],
        [128 - w * 0.62, o + (u - o) * 0.62],
        [128 - w * 0.34, o + (u - o) * 0.56],
        [128 - w * 0.2, o + (u - o) * 0.74],
        [128, o + (u - o) * 0.5],
      );
      f('#a9c9ea', [128, o], [128, o + (u - o) * 0.5], [128 + w * 0.18, o + (u - o) * 0.6], [128 + w * 0.4, o + (u - o) * 0.44]);
    }
    return c;
  });
}
const TI = fichten();
/* Sprite-Bogen: 8×3 Felder zu je 256×512 Pixeln. Oben Fichten und Allerlei, dann Zuschauer, unten andere Bäume und Leute an der Strecke */
const atlas = cv(2048 * fein, 1536 * fein, (g) => {
  g.scale(fein, fein);
  for (let k = 0; k < 3; k++) g.drawImage(TI[k], k * 256 + 2, 2, 252, 508);
  const E = (q, x, y, a, b, s = 0, e = 7, ro = 0) => {
      g.fillStyle = q;
      g.beginPath();
      g.ellipse(x, y, a, b, ro, s, e);
      g.fill();
    },
    Rr = (q, x, y, w, h, a) => {
      g.fillStyle = q;
      g.beginPath();
      g.roundRect(x, y, w, h, a);
      g.fill();
    };
  {
    const x = 896,
      q = g.createRadialGradient(x - 28, 352, 4, x, 384, 84);
    q.addColorStop(0, '#fff');
    q.addColorStop(0.35, '#d8d8d8');
    q.addColorStop(1, '#8c8c8c');
    E(q, x, 384, 72, 84);
    g.fillStyle = '#a0a0a0';
    g.beginPath();
    g.moveTo(x - 9, 478);
    g.lineTo(x + 9, 478);
    g.lineTo(x, 464);
    g.fill();
    g.strokeStyle = '#e8e8e8';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x, 478);
    g.lineTo(x, 508);
    g.stroke();
  }
  for (let f = 0; f < 2; f++) {
    const x = 1152 + f * 256;
    E('#fff', x - 4, 400, 58, 22);
    E('#fff', x + 54, 386, 22, 19);
    E('#ffb040', x + 80, 388, 10, 5);
    E('#223', x + 60, 382, 3, 3);
    g.fillStyle = '#e4ecf8';
    g.beginPath();
    g.moveTo(x - 50, 396);
    g.lineTo(x - 106, 382);
    g.lineTo(x - 102, 414);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(x - 28, 398);
    if (f) {
      g.quadraticCurveTo(x - 60, 460, x - 34, 490);
      g.quadraticCurveTo(x + 16, 450, x + 26, 400);
    } else {
      g.quadraticCurveTo(x - 64, 320, x - 40, 272);
      g.quadraticCurveTo(x + 22, 330, x + 28, 396);
    }
    g.fill();
  }
  {
    const x = 1664,
      y = 384,
      q = g.createRadialGradient(x, y, 0, x, y, 100);
    q.addColorStop(0, '#fff');
    q.addColorStop(1, '#cfe6ff');
    g.fillStyle = q;
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * PI) / 8,
        b = i % 2 ? 22 : i % 4 ? 62 : 110;
      g.lineTo(x + Math.cos(a) * b, y + Math.sin(a) * b);
    }
    g.fill();
  }
  for (const [c, m] of [
    ['#e2401c', 1],
    ['#ff9a28', 0.74],
    ['#ffe27a', 0.46],
  ]) {
    const x = 1920;
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x, 506);
    g.bezierCurveTo(x - 130 * m, 500, x - 104 * m, 506 - 210 * m, x - 26 * m, 506 - 270 * m);
    g.quadraticCurveTo(x - 34 * m, 506 - 350 * m, x + 14 * m, 506 - 430 * m);
    g.bezierCurveTo(x + 22 * m, 506 - 330 * m, x + 112 * m, 506 - 250 * m, x + 92 * m, 506 - 110 * m);
    g.quadraticCurveTo(x + 70 * m, 502, x, 506);
    g.fill();
  }
  // Zuschauer mit erwachsenen Proportionen: Jacke mit Schattenseite, Schal, Mütze. Zwei Haltungen je Farbe
  const cl = [
      ['#d92b3a', '#9a1a2b', '#f2f5fa'],
      ['#2a62cf', '#1a3f8f', '#f5b52e'],
      ['#f0b429', '#b67d12', '#24365e'],
      ['#23395f', '#142340', '#e2404d'],
    ],
    haut = ['#e9b58d', '#d99f78', '#f0c6a4', '#c98a62'],
    F = (q, ...p) => {
      g.fillStyle = q;
      g.beginPath();
      p.forEach(([a, b]) => g.lineTo(a, b));
      g.fill();
    };
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (let k = 0; k < 4; k++)
    for (let f = 0; f < 2; f++) {
      const x = (k * 2 + f) * 256 + 128,
        y = 512,
        [a, b, c] = cl[k];
      // Beine
      F('#1d2742', [x - 40, y + 320], [x - 2, y + 320], [x - 8, y + 508], [x - 38, y + 508]);
      F('#141b30', [x + 2, y + 320], [x + 40, y + 320], [x + 38, y + 508], [x + 8, y + 508]);
      // Arme
      const arm = (s, q) => {
        g.strokeStyle = q;
        g.lineWidth = 29;
        g.beginPath();
        g.moveTo(x + s * 44, y + 160);
        if (f) {
          g.lineTo(x + s * 76, y + 96);
          g.lineTo(x + s * 62, y + 26);
        } else {
          g.lineTo(x + s * 66, y + 240);
          g.lineTo(x + s * 40, y + 296);
        }
        g.stroke();
        E('#1b2238', x + s * (f ? 61 : 38), y + (f ? 18 : 302), 15, 16);
      };
      arm(1, b);
      arm(-1, a);
      // Jacke
      F(a, [x - 30, y + 134], [x + 30, y + 134], [x + 56, y + 158], [x + 50, y + 344], [x - 50, y + 344], [x - 56, y + 158]);
      F(b, [x + 12, y + 134], [x + 30, y + 134], [x + 56, y + 158], [x + 50, y + 344], [x + 16, y + 344]);
      F(c, [x - 53, y + 226], [x + 53, y + 226], [x + 52, y + 246], [x - 52, y + 246]);
      // Kopf, Schal, Mütze
      E(haut[k], x, y + 88, 27, 34);
      g.fillStyle = 'rgba(70,25,20,.2)';
      g.beginPath();
      g.ellipse(x, y + 88, 27, 34, 0, -PI / 2, PI / 2);
      g.fill();
      Rr(c, x - 31, y + 116, 62, 22, 9);
      if (f) E('#5b1f1f', x - 2, y + 104, 8, 6);
      E(b, x, y + 74, 30, 32, PI, 2 * PI);
      Rr(c, x - 31, y + 66, 62, 13, 5);
    }
  g.save();
  g.translate(0, 1024);
  // Laubabwerfende Bäume im Winter: Stamm und Äste verzweigen sich, auf den oberen Ästen liegt Schnee
  const ast = (r, x, y, w, l, b, t, farbe, schnee) => {
    const x1 = x + Math.cos(w) * l,
      y1 = y + Math.sin(w) * l;
    g.strokeStyle = farbe;
    g.lineWidth = b;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x1, y1);
    g.stroke();
    if (schnee && t < 4 && Math.abs(Math.cos(w)) > 0.35) {
      g.strokeStyle = '#f6faff';
      g.lineWidth = b * 0.6;
      g.beginPath();
      g.moveTo(x, y - b * 0.45);
      g.lineTo(x1, y1 - b * 0.45);
      g.stroke();
    }
    if (t > 0)
      for (const s of [-1, 1])
        ast(r, x1, y1, w + s * (0.32 + r() * 0.3), l * (0.68 + r() * 0.14), b * 0.66, t - 1, farbe, schnee);
  };
  {
    // Lärche: gerader Stamm, feine hängende Äste ohne Nadeln, rötlich braun
    const r = mkRng(71),
      x = 128;
    for (let i = 0; i < 46; i++) {
      const k = i / 46,
        y = 40 + k * 400,
        l = (10 + k * 92) * (0.7 + r() * 0.45),
        s = i % 2 ? 1 : -1,
        h = 4 + k * 22 + r() * 8,
        q = s < 0 ? '#96705c' : '#6c4f4c';
      g.strokeStyle = q;
      g.lineWidth = 3 + k * 2.5;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + s * l * 0.5, y + h * 0.1, x + s * l, y + h);
      g.stroke();
      // Hängende Zweige
      g.lineWidth = 2;
      for (let n = 2; n < 6; n++) {
        const a = x + (s * l * n) / 5.5,
          b = y + h * (n / 5.5) ** 1.7;
        g.beginPath();
        g.moveTo(a, b);
        g.lineTo(a + s * 5, b + 8 + r() * 12);
        g.stroke();
      }
      if (i % 3) {
        g.strokeStyle = '#f6faff';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x + s * l * 0.15, y - 2);
        g.quadraticCurveTo(x + s * l * 0.5, y + h * 0.1 - 3, x + s * l * 0.85, y + h * 0.72 - 3);
        g.stroke();
      }
    }
    F('#5d4540', [x - 8, 512], [x + 8, 512], [x + 1, 16], [x - 1, 16]);
    F('#8a665a', [x - 8, 512], [x - 2, 512], [x, 16], [x - 1, 16]);
  }
  {
    // Birke: weißer Stamm mit dunklen Marken, feine Krone
    const r = mkRng(18),
      x = 384;
    ast(r, x, 510, -PI / 2 + 0.03, 170, 15, 5, '#8d7f86', 1);
    F('#f2f1f4', [x - 8, 512], [x + 8, 512], [x + 11, 330], [x - 1, 330]);
    F('#bfc1d0', [x + 3, 512], [x + 8, 512], [x + 11, 330], [x + 7, 330]);
    for (let i = 0; i < 7; i++) Rr('#4a4450', x - 7 + r() * 5, 350 + i * 23, 7, 4, 1);
  }
  {
    // Zirbe: buschige Krone aus vielen Nadelballen, oben auf jedem Ballen etwas Schnee
    const r = mkRng(33),
      x = 640,
      l = [];
    F('#4d3a3c', [x - 9, 512], [x + 9, 512], [x + 5, 380], [x - 5, 380]);
    for (let i = 0; i < 64; i++) {
      const y = 46 + Math.pow(r(), 0.9) * 408,
        k = (y - 20) / 440,
        b = 96 * Math.pow(Math.sin(Math.min(1, k * 1.06) * PI * 0.62), 0.9);
      l.push([y, x + (r() * 2 - 1) * b * 0.82, 20 + r() * 15, r()]);
    }
    l.sort((a, b) => a[0] - b[0]);
    for (const [y, a, b, z] of l) {
      const licht = a < x + 12;
      E('#113848', a + 4, y + 5, b, b * 0.72);
      E(licht ? '#2a6a60' : '#1a5054', a, y, b * 0.9, b * 0.62);
      if (z < 0.72) E(licht ? '#f4faff' : '#b4cfea', a - b * 0.16, y - b * 0.4, b * 0.6, b * 0.24);
    }
  }
  {
    // Latsche: niedriger Busch
    const x = 896;
    for (const [a, b, c, d] of [
      [-52, 470, 56, 36],
      [48, 474, 60, 34],
      [0, 448, 70, 44],
    ]) {
      E('#123b4a', x + a + 6, b + 6, c, d);
      E('#235f5a', x + a, b, c * 0.9, d * 0.86);
      E('#f4faff', x + a - 8, b - d * 0.55, c * 0.6, d * 0.32);
    }
  }
  // Leute an der Strecke: Streckenposten, Fotograf, Fan mit Fahne in zwei Bildern
  for (let k = 0; k < 4; k++) {
    const x = 1152 + k * 256,
      [a, b, c] = [
        ['#f07a1c', '#b4540f', '#f2f5fa'],
        ['#2b3550', '#1a2136', '#f5b52e'],
        ['#d92b3a', '#9a1a2b', '#f2f5fa'],
        ['#d92b3a', '#9a1a2b', '#f2f5fa'],
      ][k],
      arm = (q, ...p) => {
        g.strokeStyle = q;
        g.lineWidth = 28;
        g.beginPath();
        p.forEach(([u, v]) => g.lineTo(x + u, v));
        g.stroke();
      };
    F('#1d2742', [x - 40, 320], [x - 2, 320], [x - 8, 508], [x - 38, 508]);
    F('#141b30', [x + 2, 320], [x + 40, 320], [x + 38, 508], [x + 8, 508]);
    if (k > 1) {
      const s = k === 2 ? 1 : -1;
      g.strokeStyle = '#d8dfea';
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(x + 40, 210);
      g.lineTo(x + 40 + s * 22, 6);
      g.stroke();
      const fx = x + 40 + s * 22,
        w = k === 2 ? -1 : -1;
      F('#1d4fc4', [fx, 8], [fx + w * 100, 18 + s * 8], [fx + w * 96, 48 + s * 8], [fx, 44]);
      F('#f2f5fa', [fx, 40], [fx + w * 97, 46 + s * 8], [fx + w * 93, 76 + s * 8], [fx, 76]);
      F('#e2303a', [fx, 72], [fx + w * 94, 74 + s * 8], [fx + w * 90, 104 + s * 8], [fx, 108]);
    }
    arm(b, [44, 160], k > 1 ? [66, 200] : [62, 230], k > 1 ? [42, 196] : k ? [30, 190] : [50, 292]);
    F(a, [x - 30, 134], [x + 30, 134], [x + 56, 158], [x + 50, 344], [x - 50, 344], [x - 56, 158]);
    F(b, [x + 12, 134], [x + 30, 134], [x + 56, 158], [x + 50, 344], [x + 16, 344]);
    // Leuchtweste
    if (!k) {
      F('#ffe27a', [x - 52, 200], [x + 52, 200], [x + 51, 222], [x - 51, 222]);
      F('#ffe27a', [x - 51, 262], [x + 51, 262], [x + 50, 284], [x - 50, 284]);
    } else F(c, [x - 53, 226], [x + 53, 226], [x + 52, 244], [x - 52, 244]);
    arm(a, [-44, 160], k === 1 ? [-66, 210] : [-62, 236], k === 1 ? [-26, 150] : k > 1 ? [-40, 296] : [-84, 292]);
    E('#e9b58d', x, 88, 27, 34);
    Rr(c, x - 31, 116, 62, 20, 9);
    E(b, x, 74, 30, 32, PI, 2 * PI);
    Rr(c, x - 31, 66, 62, 13, 5);
    if (!k) {
      // Gelbe Fahne des Postens
      g.strokeStyle = '#d8dfea';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(x - 84, 300);
      g.lineTo(x - 96, 160);
      g.stroke();
      F('#ffd21e', [x - 96, 160], [x - 36, 172], [x - 40, 214], [x - 92, 208]);
    } else if (k === 1) {
      Rr('#10151f', x - 34, 78, 62, 38, 7);
      Rr('#e8ecf4', x - 86, 84, 56, 28, 6);
      E('#5f7ba8', x - 86, 98, 7, 14);
    }
  }
  g.restore();
});
atlas.premultiplyAlpha = true;
atlas.anisotropy = 4;
/* Alle Sprites einer Welt liegen in einem einzigen Zeichenaufruf; bewegt werden sie im Shader.
   Art: 0 fest, 1 Zuschauer, 2 Ballon, 3 Taube, 4 Blitzlicht, 5 Feuer */
const sprU = {
  map: { value: atlas },
  t: { value: 0 },
  ex: { value: 0.3 },
  li: { value: new T.Color() },
  fc: { value: new T.Color() },
  fr: { value: new T.Vector2() },
};
const sprM = new T.ShaderMaterial({
  uniforms: sprU,
  side: T.DoubleSide,
  alphaToCoverage: true,
  vertexShader: `attribute vec3 aP;attribute vec4 aS;attribute vec2 aM;attribute vec3 aC;uniform float t,ex;varying vec2 u;varying float f;varying vec3 c;varying float gl;
 void main(){vec3 p=aP;float a=aM.x,ph=aM.y,k=aS.z,on=1.;gl=0.;vec2 q=position.xy;
 if(a>.5&&a<1.5){float w=sin(t*7.+ph*40.);p.y+=max(0.,w)*ex*.4;if(w>1.2-ex*1.6)k+=1.;}
 else if(a>1.5&&a<2.5){float h=mod(t*(2.6+ph*2.)+ph*60.,60.);p.y+=h;p.x+=sin(t+ph*30.)*1.5;}
 else if(a>2.5&&a<3.5){float h=mod(t*.09+ph,1.);p+=vec3((ph-.5)*90.*h,h*34.,(fract(ph*7.)-.5)*90.*h);if(fract(t*4.+ph*9.)>.5)k+=1.;}
 else if(a>3.5&&a<4.5){on=step(fract(t*.45+ph),.035);gl=1.;}
 else if(a>4.5){if(fract(t*7.)>.5)q.x=-q.x;p.y+=0.;gl=1.;}
 vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));vec4 m=viewMatrix*vec4(p+r*position.x*aS.x*on+vec3(0.,position.y*aS.y*on,0.),1.);
 float tx=mod(k,8.),ty=floor(k/8.);u=vec2((tx+.5+q.x*.98)/8.,1.-(ty+1.-q.y*.99)/3.);f=-m.z;c=aC;gl_Position=projectionMatrix*m;}`,
  fragmentShader: `uniform sampler2D map;uniform vec3 li,fc;uniform vec2 fr;varying vec2 u;varying float f;varying vec3 c;varying float gl;void main(){vec4 k=texture2D(map,u);if(k.a<.42)discard;k.rgb/=k.a;vec3 o=k.rgb*c*mix(li,vec3(1.),gl);gl_FragColor=vec4(mix(o,fc,smoothstep(fr.x,fr.y,f)*(1.-gl)),clamp((k.a-.42)*3.,0.,1.));
#include <colorspace_fragment>
}`,
});
function sprites(l) {
  if (!l.length) return;
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const P = [],
    Z = [],
    M = [],
    c = [];
  for (const q of l) {
    P.push(q[0], q[1], q[2]);
    Z.push(q[3], q[4], q[5], 0);
    M.push(q[6] || 0, q[7] || 0);
    c.push(...(q[8] || [1, 1, 1]));
  }
  for (const [n, a, k] of [
    ['aP', P, 3],
    ['aS', Z, 4],
    ['aM', M, 2],
    ['aC', c, 3],
  ])
    g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(a), k));
  g.instanceCount = l.length;
  const m = new T.Mesh(g, sprM);
  m.frustumCulled = false;
  W.g.add(m);
}

let W = null; // aktuelle Welt
const M4 = new T.Matrix4(),
  Q = new T.Quaternion();
const treeG = 0;
const shT = (() => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  g.filter = 'blur(3px)';
  g.translate(0, 128);
  g.rotate(PI / 2);
  g.drawImage(TI[0], -112, -505, 224, 500);
  g.filter = 'none';
  g.globalCompositeOperation = 'source-in';
  const q = g.createLinearGradient(0, 0, 0, -512);
  q.addColorStop(0, 'rgba(38,84,140,.62)');
  q.addColorStop(1, 'rgba(38,84,140,.34)');
  g.fillStyle = q;
  g.fillRect(-128, -512, 256, 512);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
})();
// Wald: l Stellen [x, y, z, Größe, _, Streckung]. Baumarten und Dichte richten sich nach der Landschaft
function inst(_, l) {
  const u = umland();
  if (!u.baum.length) return;
  if (u.dicht < 1) l = l.filter((_, i) => hash(i, 41) < u.dicht);
  sprites(
    l.map((p, i) => {
      const k = u.baum[(hash(i, 7) * u.baum.length) | 0],
        // Leicht verschiedene Farbtöne, damit der Wald nicht gestempelt aussieht
        t = 0.86 + hash(i, 13) * 0.2,
        s = k === 18 ? 0.8 : k > 15 ? 0.9 : 1;
      return [
        p[0],
        p[1],
        p[2],
        4.5 * p[3] * s * (hash(i, 17) < 0.5 ? -1 : 1),
        9 * p[3] * s * (p[5] || 1),
        k,
        0,
        0,
        [t, t * (0.98 + hash(i, 19) * 0.05), t],
      ];
    }),
  );
  const H = W.h || cur.gh;
  if (!H) return;
  const P = [],
    U = [],
    X = [],
    sx = -sunDir.x,
    sz = -sunDir.z,
    n = Math.hypot(sx, sz) || 1,
    ax = sx / n,
    az = sz / n;
  l.forEach((p) => {
    const q = p[3],
      k = P.length / 3;
    for (const [a, b, u, v] of [
      [0, -2.1, 0, 0],
      [0, 2.1, 0, 1],
      [3, -2.1, 0.33, 0],
      [3, 2.1, 0.33, 1],
      [6, -2.1, 0.66, 0],
      [6, 2.1, 0.66, 1],
      [9, -2.1, 1, 0],
      [9, 2.1, 1, 1],
    ]) {
      const x = p[0] + (ax * a - az * b) * q,
        z = p[2] + (az * a + ax * b) * q;
      P.push(x, H(x, z) + 0.14, z);
      U.push(u, v);
    }
    for (let i = 0; i < 6; i += 2) X.push(k + i, k + i + 1, k + i + 2, k + i + 1, k + i + 3, k + i + 2);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setIndex(X);
  const m = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      map: shT,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  m.frustumCulled = false;
  W.g.add(m);
}
const crowd = (l) => sprites(l.map((p, i) => [p[0], p[1], p[2], 1.05 * p[3], 2.1 * p[3], 8 + ((i * 7) % 4) * 2, 1, hash(i, 3)]));
function wave(t) {
  sprU.t.value = t;
  if (W.bew) for (const f of W.bew) f(t);
  sprU.ex.value = W.excite || 0.3;
}
function grid(rows, cols, f, m, uvs = 20) {
  const p = [],
    uv = [],
    c = [],
    ix = [];
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const [a, u, k] = f(i, j);
      p.push(a.x, a.y, a.z);
      uv.push(...(u || [a.x / uvs, a.z / uvs]));
      if (k) c.push(...k);
      if (i < rows - 1 && j < cols - 1) {
        const q = i * cols + j;
        ix.push(q, q + 1, q + cols, q + 1, q + cols + 1, q + cols);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  if (c.length) g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  const o = new T.Mesh(g, m);
  o.receiveShadow = true;
  o.frustumCulled = false;
  // Schnee zuletzt vom Festen: Was Bäume, Häuser und Banden verdecken, wird dann nicht gerechnet
  if (m.schnee) o.renderOrder = 1;
  W.g.add(o);
  return o;
}
// b: halbe Breite der gewalzten Piste in Metern, 0 für freies Gelände. Schnee: kühles, ruhiges Weiß mit weichem Relief, auf der Piste glatter. Keine Streifen und keine Flecken
const SF = { hell: { value: new T.Color() }, dunkel: { value: new T.Color() } };
const snowM = (b = 0) => {
  // Die Textur dient nur den Koordinaten, die Farbe rechnet der Shader
  const m = new T.MeshLambertMaterial({ color: 0xffffff, map: snowTex });
  m.customProgramCacheKey = () => 'schnee';
  m.schnee = 1;
  m.onBeforeCompile = (o) => {
    Object.assign(o.uniforms, { sd: { value: sunDir }, wb: { value: b }, sh: SF.hell, sk: SF.dunkel, si: sonneU, na: nachtU });
    o.vertexShader = o.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 wP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=position;');
    o.fragmentShader = o.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 wP;uniform vec3 sd,sh,sk;uniform float wb,si,na;float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}`,
      )
      .replace(
        '#include <opaque_fragment>',
        `{float r=reflectedLight.directDiffuse.g*3.14159/(max(diffuseColor.g,.05)*si)/max(sd.y,.2);
vec2 q=vMapUv*20.,l=normalize(sd.xz+.0001);float ds=distance(cameraPosition,wP),im=wb>0.?smoothstep(wb+1.,wb-1.5,abs(q.x)):0.;
// Weiches Relief: Höhenunterschied zweier Punkte in Lichtrichtung. Gedreht, damit kein Raster zu sehen ist
mat2 dr=mat2(.8,.6,-.6,.8);vec2 p=dr*wP.xz,z=dr*l;
float g1=vs(p*.09+z*.3)-vs(p*.09),g2=0.;if(ds<70.)g2=vs(dr*p*.55+z*.35)-vs(dr*p*.55);
float re=g1*.30*(1.-im*.6)*smoothstep(400.,100.,ds)+g2*.13*(1.-im*.45)*smoothstep(70.,12.,ds);
r=min(r,1.3);float li=smoothstep(.08,1.22,r+re*1.25*smoothstep(.05,.4,r));
outgoingLight=mix(sk,sh,li);
// Flutlicht: gleichmäßiges warmes Lichtband auf der Piste
if(na>.5&&wb>0.){float mx=abs(q.x)-wb*.55,k=exp(-mx*mx*.007);outgoingLight+=vec3(.56,.53,.39)*k*(.35+.65*li);}}
#include <opaque_fragment>`,
      );
  };
  return m;
};
function ribbon(a, b, h, col, step = 3, o = {}) {
  const n = Math.ceil((b - a) / step) + 1;
  return grid(
    n,
    2,
    (i, j) => {
      const d = Math.min(a + i * step, b),
        x = h(d, j);
      return [V(x[0], W.h(x[0], -d) + (x[1] || 0.04), -d), [d / 2, j]];
    },
    stoff({ color: col, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, ...o }),
  );
}
function arch(x, y, z, w, txt, col) {
  const g = new T.Group(),
    h = w / 2,
    cu = new T.CatmullRomCurve3(
      [
        [-h, -1],
        [-h, 2.4],
        [-h * 0.96, 4.6],
        [-h * 0.74, 6.2],
        [-h * 0.36, 6.85],
        [0, 7],
        [h * 0.36, 6.85],
        [h * 0.74, 6.2],
        [h * 0.96, 4.6],
        [h, 2.4],
        [h, -1],
      ].map((p) => V(p[0], p[1], 0)),
    ),
    t = new T.Mesh(new T.TubeGeometry(cu, 70, 0.62, 18), stoff({ color: col }));
  t.castShadow = true;
  g.add(t);
  const q = sign(txt, 'rgba(0,0,0,0)'),
    b = new T.Mesh(new T.PlaneGeometry(7.4, 1.39), new T.MeshBasicMaterial({ map: q, transparent: true }));
  b.position.set(0, 6.05, 0.2);
  b.scale.setScalar(Math.min(1, w / 11));
  const pl = new T.Mesh(new T.BoxGeometry(w * 0.72, 1.35, 0.12), mat(col));
  pl.position.y = 6.0;
  g.add(pl, b);
  g.position.set(x, y, z);
  W.g.add(g);
}
// Gibt Geometrie und eigene Texturen frei, sonst wächst der Grafikspeicher mit jedem Rennen
function frei(o) {
  if (!o) return;
  o.removeFromParent();
  o.traverse((q) => {
    if (q.geometry) q.geometry.dispose();
    if (q.skeleton) q.skeleton.dispose();
    if (q.isInstancedMesh) q.dispose();
    for (const m of [q.material].flat()) if (m && m.map && m.map.eigen) m.map.dispose();
  });
}
// Flutlichtmasten entlang einer Linie: ort(d, seite) liefert [x, Höhe, z]. Zwei Zeichenaufrufe
function flutlicht(von, bis, ort, h = 9) {
  if (!nachtU.value) return;
  const l = [],
    p = [];
  for (let d = von; d <= bis; d += 40)
    for (const s of [-1, 1]) {
      const [x, y, z] = ort(d, s);
      l.push([new T.CylinderGeometry(0.09, 0.14, h, 7).translate(x, y + h / 2, z), 0x39456b]);
      l.push([new T.BoxGeometry(0.25, 0.7, 1.9).translate(x - s * 0.2, y + h, z), 0xfff6d8]);
      p.push(x - s * 0.4, y + h, z);
    }
  W.g.add(new T.Mesh(merge(l), new T.MeshBasicMaterial({ vertexColors: true })));
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  const m = new T.Points(
    g,
    new T.PointsMaterial({
      size: 7,
      color: 0xffe9b0,
      map: dotT,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: T.AdditiveBlending,
      fog: false,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 6;
  W.g.add(m);
}
function newWorld(s) {
  if (W) frei(W.g);
  W = { g: new T.Group() };
  S.add(W.g);
  S.fog.near = ven && ven.fog ? 25 : 120;
  S.fog.far = (ven && ven.fog) || 950;
  setSky(ven && s !== 'nacht' && s !== 'halle' ? ven.sky : s);
  puffClear();
}
const COLS = [-420, -250, -150, -90, -55, -34, -23, -17, -8, 0, 8, 17, 23, 34, 55, 90, 150, 250, 420];
/* Höhenfeld entlang einer Mittellinie; d = zurückgelegte Strecke, z = -d */
function field({
  L,
  slope,
  cx,
  W0,
  flatR,
  pre = 60,
  post = 420,
  bank,
  trees = Math.max(1100, L * 1.4) | 0,
  seed = 5,
  side = 0.13,
  quer, // (d, u) zusätzliche Höhe auf der Piste, u seitlicher Abstand zur Mitte
  spalten = COLS,
  reihe = 3, // Abstand der Netzreihen in Metern
}) {
  const Y = [0];
  for (let i = 1; i <= L + post + pre + 2; i++) Y[i] = Y[i - 1] - slope(i - 0.5 - pre);
  const y0 = Y[pre],
    by = (d) => {
      const q = clamp(d + pre, 0, Y.length - 2),
        i = q | 0;
      return mix(Y[i], Y[i + 1], q - i) - y0;
    };
  W.cx = cx;
  W.by = quer ? (d) => by(d) + quer(d, 0) : by;
  W.h = (x, z) => {
    const d = -z,
      u = x - cx(d);
    let o = Math.max(0, Math.abs(u) - W0),
      fl = flatR && u > 0 ? flatR(d) : 0;
    o = mix(o, Math.max(0, o - 62), fl);
    return (
      (bank ? bank(d) * clamp(u, -W0, W0) : 0) +
      by(d) +
      (quer ? quer(d, u) : 0) +
      o * side +
      o * o * 0.0007 +
      (fbm(x * 0.045, z * 0.045) - 0.35) * Math.min(o / 14, 1) * 5
    );
  };
  grid(
    Math.ceil((L + post + pre) / reihe),
    spalten.length,
    (i, j) => {
      const d = i * reihe - pre,
        s = spalten[j],
        x = cx(d) + s * (Math.abs(s) < 20 && spalten === COLS ? W0 / 17 : 1),
        z = -d;
      return [V(x, W.h(x, z), z), [(x - cx(d)) / 20, z / 20], Math.abs(s) > 20 ? [0.9, 0.94, 1] : [1, 1, 1]];
    },
    snowM(W0),
  );
  // Lift auf einer Seite, Häuser und Felsen links und rechts der Piste
  const ls = seed % 2 ? 1 : -1,
    lu = ls * (W0 + 30),
    bei = new Sammler();
  if (L > 700)
    lift(
      bei,
      (d) => {
        const x = cx(d) * 0.75 + lu;
        return [x, W.h(x, -d), -d];
      },
      L,
    );
  const belegt = verstreue(
    (r) => {
      const d = r() * (L + 40),
        s = r() < 0.5 ? -1 : 1,
        o = 5 + Math.pow(r(), 1.3) * 90,
        x = cx(d) + s * (W0 + o);
      // Unter dem Lift bleibt es frei
      return Math.abs(x - cx(d) * 0.75 - lu) < 9 ? [x, -d, 0, 0] : [x, -d, o, s > 0 ? -PI / 2 : PI / 2];
    },
    W.h,
    { haeuser: L > 700 ? 1 : 0.6 },
  );
  // Schneekanonen am Rand, abwechselnd links und rechts
  for (let d = 130, s = 1; d < L - 60; d += 170, s = -s) {
    const x = cx(d) + s * (W0 + 5.5);
    kanone(bei, x, W.h(x, -d) - 0.1, -d, s > 0 ? -2 : 2);
  }
  bei.netz();
  const r = mkRng(seed),
    l = [];
  trees *= Math.max(1, umland().dicht);
  for (let i = 0; i < trees * 3 && l.length < trees; i++) {
    const d = r() * (L + post - 20) - 40,
      sd = r() < 0.5 ? -1 : 1,
      u = W0 + 8 + Math.pow(r(), 1.8) * 230;
    if (flatR && sd > 0 && flatR(d) > 0.02 && u < 90) continue;
    if (fbm(d * 0.02 + sd * 9, u * 0.03) < 0.42) continue;
    const x = cx(d) + sd * u;
    if (L > 700 && Math.abs(x - cx(d) * 0.75 - lu) < 6) continue;
    if (belegt.some(([p, q, b]) => Math.hypot(p - x, q + d) < b + 2)) continue;
    l.push([x, W.h(x, -d) - 0.3, -d, 0.8 + r() * 1.1, r() * 6, 0.9 + r() * 0.5]);
  }
  inst(treeG, l);
  flutlicht(0, L + 20, (d, s) => {
    const x = cx(d) + s * (W0 + 5);
    return [x, W.h(x, -d) - 0.3, -d];
  });
}
function fansAlong(a, b, off, n, seed = 2) {
  const r = mkRng(seed),
    l = [];
  for (let i = 0; i < n; i++) {
    const d = mix(a, b, r()),
      s = r() < 0.5 ? -1 : 1,
      x = W.cx(d) + s * (off + r() * 7);
    l.push([x, W.h(x, -d), -d, 0.95 + r() * 0.2, s > 0 ? -PI / 2 : PI / 2]);
  }
  crowd(l);
}
