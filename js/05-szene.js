/* ───────── Szene ───────── */
const CS0 = T.ShaderChunk.colorspace_fragment,
  DITH = `
{vec2 qa=floor(mod(gl_FragCoord.xy,4.)),qh=floor(qa*.5);float qb=fract(qh.x*.5+qh.y*qh.y*.75)*.25+fract(qa.x*.5+qa.y*qa.y*.75);gl_FragColor.rgb=floor(clamp(gl_FragColor.rgb,0.,1.)*22.+qb)/22.;}
`;
// Harte Schattenstufen wie auf einem gedruckten Plakat
const stufen = (() => {
  const b = (v) => [v, v, v, 255],
    t = new T.DataTexture(new Uint8Array([...b(96), ...b(182), ...b(255), ...b(255)]), 4, 1);
  t.minFilter = t.magFilter = T.NearestFilter;
  t.needsUpdate = true;
  return t;
})();
const stoff = (o = {}) => (PLAK ? new T.MeshToonMaterial({ ...o, gradientMap: stufen }) : new T.MeshLambertMaterial(o));
let R,
  soft = false;
{
  const g = document.createElement('canvas').getContext('webgl'),
    e = g && g.getExtension('WEBGL_debug_renderer_info');
  soft =
    !window.__hard &&
    /swiftshader|llvmpipe|software|basic render/i.test(
      g ? String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : '',
    );
}
function makeR() {
  const o = $('c');
  let c = o;
  if (R) {
    c = o.cloneNode();
    o.replaceWith(c);
    R.dispose();
    R.forceContextLoss();
  }
  const m = !retro();
  T.ShaderChunk.colorspace_fragment = CS0 + (m ? '' : DITH);
  document.body.classList.toggle('vga', !m);
  R = new T.WebGLRenderer({ canvas: c, antialias: m && !soft, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  if (makeR.u) makeR.u();
}
makeR();
const S = new T.Scene(),
  C = new T.PerspectiveCamera(60, 1, 0.15, 7000);
S.fog = new T.Fog(0xffffff, 120, 950);
const sun = new T.DirectionalLight(0xffffff, 2.3),
  hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1);
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0008;
sun.shadow.normalBias = 0.03;
sun.shadow.radius = 3;
Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 20, far: 140 });
S.add(sun, sun.target, hemi);
const skyU = {
  a: { value: new T.Color() },
  b: { value: new T.Color() },
  c: { value: new T.Color() },
  g: { value: new T.Color() },
  s: { value: V(0, 1, 0) },
  st: { value: 0 },
  cl: { value: 1 },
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
    fragmentShader: `uniform vec3 a,b,c,g,s,f;uniform float st,cl;varying vec3 d;float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 q=fract(sin(vec4(dot(i,vec2(12.9,78.2)),dot(i+vec2(1.,0.),vec2(12.9,78.2)),dot(i+vec2(0.,1.),vec2(12.9,78.2)),dot(i+1.,vec2(12.9,78.2))))*43758.5);return mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y);}float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
  void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 k=mix(c,b,smoothstep(0.,.22,y));k=mix(k,a,smoothstep(.15,.75,y));k=mix(k,f,smoothstep(-.02,-.1,n.y));float m=max(dot(n,s),0.);
  ${PLAK ? 'k=floor(k*18.+.5)/18.;k=mix(k,g,smoothstep(.9962,.9966,m));k+=g*.13*smoothstep(.982,.9825,m)+g*.07*smoothstep(.95,.9505,m);' : 'k+=g*(pow(m,900.)*2.+pow(m,40.)*.35+pow(m,6.)*.16);'}if(cl>.5&&y>.03){vec2 p=n.xz/(y+.12)*1.5;float w=vn(p*vec2(1.,1.7))*.5+vn(p*2.3+7.)*.27+vn(p*5.1)*.14+vn(p*11.)*.09;float e=${PLAK ? 'smoothstep(.605,.63,w)*smoothstep(.05,.12,y)*.9' : 'smoothstep(.52,.78,w)*smoothstep(.03,.2,y)'};k=mix(k,${PLAK ? 'mix(c,vec3(1.),.75-st*.7)' : 'mix(c,vec3(1.),.75)*(1.-st*.75)'},e*.8);}vec3 q=floor(n*170.);k+=st*step(.9975,h(q))*smoothstep(.05,.3,y)*(1.-smoothstep(.1,.45,length(fract(n*170.)-.5)));
  gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`,
  }),
);
sky.frustumCulled = false;
sky.renderOrder = -10;
S.add(sky);
const SKY = {
  tag: [0x1f6fe4, 0x4ba3f8, 0xd8ecf9, 0xfff8e8, [-0.62, 0.5, 0.36], 0xfff0d8, 3.5, 0x9fcbff, 0xcfe4f6, 1.45, 0],
  nacht: [0x040823, 0x10205c, 0x35488f, 0x9db4ff, [0.5, 0.75, -0.1], 0xe8efff, 2.1, 0x5a74d8, 0x8fa4e8, 0.95, 1],
  abend: [0x2a2a86, 0xb4558c, 0xffb079, 0xffa35a, [-0.6, 0.26, -0.6], 0xffc49a, 2.2, 0x9a8be8, 0xf0b8c8, 1.3, 0.25],
  gold: [0x2c84e4, 0x70bcf8, 0xf0f0dc, 0xffe0a0, [0.64, 0.42, 0.36], 0xffdfb0, 3.7, 0xa6ccfa, 0xd8e6f2, 1.4, 0],
};
const sunDir = V(0, 1, 0),
  sonneU = { value: 1 };
let mount;
function setSky(n) {
  const s = SKY[n];
  skyU.a.value.set(s[0]);
  skyU.b.value.set(s[1]);
  skyU.c.value.set(s[2]);
  skyU.g.value.set(s[3]);
  sunDir.set(...s[4]).normalize();
  skyU.s.value.copy(sunDir);
  sun.color.set(s[5]);
  sonneU.value = s[6] * new T.Color(s[5]).g;
  SF.hell.value.set({ tag: 0xf6fbff, nacht: 0x9fb6ea, abend: 0xffd3cf, gold: 0xfffcf6 }[n]);
  SF.dunkel.value.set({ tag: 0xa9cdf0, nacht: 0x4a62b4, abend: 0x9a78cc, gold: 0xbacfee }[n]);
  sun.intensity = s[6];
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
  }
  pano ??= (() => {
    const t = new T.CanvasTexture(panoC);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = T.RepeatWrapping;
    t.repeat.x = 2;
    t.anisotropy = 4;
    return t;
  })();
  mount = new T.Mesh(
    new T.CylinderGeometry(3000, 3000, 1500, 64, 1, true),
    new T.MeshBasicMaterial({
      map: pano,
      side: T.BackSide,
      fog: false,
      transparent: true,
      depthWrite: false,
      color: { tag: 0xffffff, nacht: 0x5068b8, abend: 0xf0a0b8, gold: 0xfff4e0 }[n],
    }),
  );
  mount.frustumCulled = false;
  mount.renderOrder = -5;
  mount.material.transparent = false;
  mount.material.blending = T.CustomBlending;
  mount.material.blendSrc = T.SrcAlphaFactor;
  mount.material.blendDst = T.OneMinusSrcAlphaFactor;
  S.add(mount);
}
let pano;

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
  g.fillStyle = '#d3eef8';
  g.fillRect(0, 0, w, h);
  const r = mkRng(8);
  for (let i = 0; i < 340; i++) {
    const y = r() * h,
      l = 60 + r() * 380,
      x = r() * w;
    g.fillStyle = r() < 0.55 ? `rgba(255,255,255,${0.12 + r() * 0.35})` : `rgba(95,170,210,${0.06 + r() * 0.16})`;
    const q = 1 + r() * 4;
    g.fillRect(x, y, q, l);
    g.fillRect(x, y - h, q, l);
  }
});
iceTex.wrapS = iceTex.wrapT = T.RepeatWrapping;
iceTex.anisotropy = 8;
// Eis spiegelt den Himmel, je flacher der Blick, desto stärker
const iceM = () => {
  const m = new T.MeshPhongMaterial({ map: iceTex, specular: 0x5f7f90, shininess: 90 });
  if (retro()) return m;
  m.customProgramCacheKey = () => (PLAK ? 'eisplakat' : 'eis');
  m.onBeforeCompile = (o) => {
    o.uniforms.hb = skyU.b;
    o.uniforms.hc = skyU.c;
    o.fragmentShader = o.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 hb,hc;').replace(
      '#include <opaque_fragment>',
      `{float f=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),3.);outgoingLight=mix(outgoingLight*vec3(.93,.98,1.02),mix(hb,hc,f),.10+.55*f);${PLAK ? '{float l=dot(outgoingLight,vec3(.3,.6,.1));outgoingLight*=(floor(l*9.+.5)/9.+.02)/max(l,.02);}' : ''}}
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
    g.fillText(['WINTER CHALLENGE', 'WINTERSPIELE', 'WINTER CHALLENGE', 'BERGWELT'][i], i * 512 + 256, h * 0.54, 430);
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
function fichtenPlakat() {
  return [0, 1, 2].map((k) => {
    const c = document.createElement('canvas'),
      g = c.getContext('2d'),
      r = mkRng(60 + k);
    c.width = 256;
    c.height = 512;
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
function fichten() {
  const w = soft ? 256 : 512,
    h = w * 2,
    q = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  q.setSize(w, h, false);
  q.setClearColor(0, 0);
  q.shadowMap.enabled = true;
  q.shadowMap.type = T.PCFSoftShadowMap;
  const sc = new T.Scene(),
    ca = new T.OrthographicCamera(-0.5, 0.5, 1.98, -0.02, 0.1, 10);
  ca.position.set(0, 0.55, 4);
  ca.lookAt(0, 0.55, 0);
  ca.position.y = 0.7;
  const su = new T.DirectionalLight(0xfff2dc, 3.1);
  su.position.set(-2.4, 3.4, 2.6);
  su.castShadow = true;
  su.shadow.mapSize.set(1024, 1024);
  su.shadow.bias = -0.004;
  Object.assign(su.shadow.camera, { left: -1.1, right: 1.1, top: 1.3, bottom: -1.3, near: 0.5, far: 9 });
  su.target.position.set(0, 0.95, 0);
  sc.add(su, su.target, new T.HemisphereLight(0xbfdcff, 0x5b7a92, 1.25));
  const out = [];
  for (let v = 0; v < 3; v++) {
    const r = mkRng(40 + v),
      P = [],
      N = [],
      C = [],
      tri = (a, b, c, n, k) => {
        for (const p of [a, b, c]) {
          P.push(p[0], p[1], p[2]);
          N.push(...n);
          C.push(...k);
        }
      },
      K = 38,
      slim = [1, 0.82, 1.08][v];
    for (let i = 0; i < K; i++) {
      const t = i / (K - 1),
        y0 = 0.13 + t * 1.74 + (r() - 0.5) * 0.02,
        L = (Math.pow(1 - t, 0.82) * 0.4 + 0.018) * slim * (0.86 + r() * 0.24),
        nb = (9 + (1 - t) * 9) | 0,
        of = r() * 6;
      for (let b = 0; b < nb; b++) {
        const a = of + (b / nb) * 2 * PI + (r() - 0.5) * 0.35,
          l = L * (0.78 + r() * 0.35),
          dx = Math.cos(a),
          dz = Math.sin(a),
          dr = (0.3 + (1 - t) * 0.34) * l,
          sn = r() < 0.8,
          pt = (s) => [dx * l * s, y0 - dr * s * s + 0.1 * l * Math.max(0, s - 0.75) * 4 * 0.3, dz * l * s];
        const M = 11;
        for (let j = 0; j < M; j++) {
          const s = 0.1 + (j / M) * 0.88,
            p = pt(s),
            w = l * (0.34 * (1 - s * 0.62)) * (0.8 + r() * 0.4),
            e = pt(Math.min(1.06, s + 0.24)),
            ao = 0.22 + 0.78 * s * s,
            g = [(0.03 + r() * 0.022) * ao * 2, (0.105 + r() * 0.05) * ao * 2, (0.062 + r() * 0.026) * ao * 2];
          for (const o of [-1, 1]) {
            const q2 = [e[0] - dz * w * o, e[1] - 0.022 * l - r() * 0.012, e[2] + dx * w * o],
              n = [dx * 0.45 - dz * o * 0.25, 0.82, dz * 0.45 + dx * o * 0.25],
              z = 0.03 * l + 0.006;
            tri([p[0] - dx * z, p[1], p[2] - dz * z], q2, [p[0] + dx * z * 2, p[1] - 0.004, p[2] + dz * z * 2], n, g);
            if (sn && s > 0.22 && r() < 0.82) {
              const c = 0.8 + 0.2 * r(),
                u = 0.01 + 0.008 * r(),
                f = 0.62 + r() * 0.3;
              tri(
                [p[0] - dx * z, p[1] + u, p[2] - dz * z],
                [mix(p[0], q2[0], f), mix(p[1], q2[1], f) + u, mix(p[2], q2[2], f)],
                [p[0] + dx * z * 2.6, p[1] + u * 0.7, p[2] + dz * z * 2.6],
                [n[0] * 0.5, 1, n[2] * 0.5],
                [c, c, c],
              );
            }
          }
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    const m = new T.Mesh(g, stoff({ vertexColors: true, side: T.DoubleSide }));
    m.material.onBeforeCompile = (o) => {
      o.fragmentShader = o.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;',
      );
    };
    m.castShadow = m.receiveShadow = true;
    const st = new T.Mesh(new T.CylinderGeometry(0.008, 0.032, 1.8, 8).translate(0, 0.88, 0), stoff({ color: 0x4a3527 }));
    sc.add(m, st);
    q.render(sc, ca);
    sc.remove(m, st);
    g.dispose();
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    c.getContext('2d').drawImage(q.domElement, 0, 0);
    out.push(c);
  }
  q.dispose();
  q.forceContextLoss();
  return out;
}
const TI = PLAK ? fichtenPlakat() : fichten();
/* Sprite-Bogen: 8×2 Felder zu je 256×512 Pixeln */
const atlas = cv(2048, 1024, (g) => {
  const r = mkRng(12);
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
 float tx=mod(k,8.),ty=floor(k/8.);u=vec2((tx+.5+q.x*.98)/8.,1.-(ty+1.-q.y*.99)/2.);f=-m.z;c=aC;gl_Position=projectionMatrix*m;}`,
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
  Q = new T.Quaternion(),
  UP = V(0, 1, 0);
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
function inst(_, l) {
  sprites(l.map((p, i) => [p[0], p[1], p[2], 4.5 * p[3], 9 * p[3] * (p[5] || 1), i % 3, 0, 0, [1, 1, 1]]));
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
  W.g.add(o);
  return o;
}
const fein = { value: 1 };
// b: halbe Breite der gewalzten Piste in Metern, 0 für freies Gelände
// Schnee im Plakatstil: zwei Töne nach Licht und Schatten, dazu längs gezogene Flecken für das Tempogefühl
const SF = { hell: { value: new T.Color() }, dunkel: { value: new T.Color() } };
const schneePlakat = (b) => {
  const m = new T.MeshLambertMaterial({ color: 0xffffff, map: snowTex });
  m.customProgramCacheKey = () => 'plakatschnee';
  m.onBeforeCompile = (o) => {
    Object.assign(o.uniforms, { sd: { value: sunDir }, wb: { value: b }, sh: SF.hell, sk: SF.dunkel, si: sonneU });
    o.vertexShader = o.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 wP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=position;');
    o.fragmentShader = o.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 wP;uniform vec3 sd,sh,sk;uniform float wb,si;float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}`,
      )
      .replace(
        '#include <opaque_fragment>',
        `{float r=reflectedLight.directDiffuse.g*3.14159/(max(diffuseColor.g,.05)*si)/max(sd.y,.2),e=fwidth(r)*.7+.012;
float t=smoothstep(.62-e,.62+e,r);vec2 q=vMapUv*20.;float ds=distance(cameraPosition,wP),w=vs(vec2(q.x*.85,q.y*.075))*.65+vs(vec2(q.x*2.3+9.,q.y*.16))*.35,ew=fwidth(w)*.8+.01;
float fl=smoothstep(.60-ew,.60+ew,w)*smoothstep(260.,60.,ds);
if(wb>0.){float x=abs(q.x),ln=smoothstep(.10,.06,abs(fract(q.x*.9)-.5))*smoothstep(34.,12.,ds)*step(x,wb-1.);fl=max(fl,ln*.5);}
outgoingLight=mix(mix(sk,sh,.0),mix(sh,sk,fl*.34),t);outgoingLight=mix(outgoingLight,outgoingLight*.86,(1.-t)*fl);}
#include <opaque_fragment>`,
      );
  };
  return m;
};
const snowM = (b = 0) => {
  if (PLAK) return schneePlakat(b);
  const m = stoff({ color: 0xeef6fc, map: snowTex, vertexColors: true });
  if (retro()) return m;
  m.customProgramCacheKey = () => 'schnee';
  m.onBeforeCompile = (o) => {
    o.uniforms.sd = { value: sunDir };
    o.uniforms.gz = fein;
    o.uniforms.wb = { value: b };
    o.vertexShader = o.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 wP,wN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=position;wN=normal;');
    o.fragmentShader = o.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 wP,wN;uniform vec3 sd;uniform float gz,wb;float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}`,
      )
      .replace(
        '#include <opaque_fragment>',
        `if(gz>.5){vec3 V=normalize(cameraPosition-wP);float ds=distance(cameraPosition,wP),n=vs(wP.xz*.055)*.6+vs(wP.xz*vec2(.35,.13))*.4;outgoingLight*=mix(vec3(.86,.94,1.03),vec3(1.07,1.05,1.01),n);
  float nf=smoothstep(70.,6.,ds);if(nf>0.){vec2 q=wP.xz,e=vec2(.045,0.);float h0=vs(q*1.3)*.30+vs(q*vec2(5.,2.2))*.045+vs(q*17.)*.017,hx=vs((q+e.xy)*1.3)*.30+vs((q+e.xy)*vec2(5.,2.2))*.045+vs((q+e.xy)*17.)*.017,hz=vs((q+e.yx)*1.3)*.30+vs((q+e.yx)*vec2(5.,2.2))*.045+vs((q+e.yx)*17.)*.017;float b=dot(vec2(h0-hx,h0-hz)/.045,sd.xz)*nf;outgoingLight*=1.+clamp(b*.60,-.24,.20);outgoingLight+=vec3(-.012,.0,.03)*min(b,0.)*-1.;}
  if(wb>0.){float x=vMapUv.x*20.,w=fwidth(x)*48.;outgoingLight*=1.+sin(x*48.)*.075*smoothstep(2.2,.5,w)*smoothstep(wb,wb-1.5,abs(x))*smoothstep(.25,.6,n);}
  float fr=pow(1.-max(dot(V,normalize(wN)),0.),4.);outgoingLight+=vec3(.10,.13,.15)*fr;vec2 c=floor(wP.xz*70.);float g=step(.9965,hs(c))*step(.55,fract(hs(c+7.)+dot(V,vec3(5.,3.,4.))));outgoingLight+=g*smoothstep(18.,3.,ds)*2.2;}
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
    t = new T.Mesh(
      new T.TubeGeometry(cu, 70, 0.62, 18),
      PLAK
        ? stoff({ color: col })
        : new T.MeshStandardMaterial({ color: col, roughness: 0.42, envMap: bakeM.envMap || null, envMapIntensity: 0.45 }),
    );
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
    for (const m of [q.material].flat()) if (m && m.map && m.map.eigen) m.map.dispose();
  });
}
function newWorld(s) {
  if (W) frei(W.g);
  W = { g: new T.Group() };
  S.add(W.g);
  S.fog.near = ven && ven.fog ? 25 : 120;
  S.fog.far = (ven && ven.fog) || 950;
  setSky(ven && s !== 'nacht' ? ven.sky : s);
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
  W.by = by;
  W.h = (x, z) => {
    const d = -z,
      u = x - cx(d);
    let o = Math.max(0, Math.abs(u) - W0),
      fl = flatR && u > 0 ? flatR(d) : 0;
    o = mix(o, Math.max(0, o - 62), fl);
    return (
      (bank ? bank(d) * clamp(u, -W0, W0) : 0) +
      by(d) +
      o * side +
      o * o * 0.0007 +
      (fbm(x * 0.045, z * 0.045) - 0.35) * Math.min(o / 14, 1) * 5
    );
  };
  grid(
    Math.ceil((L + post + pre) / 3),
    COLS.length,
    (i, j) => {
      const d = i * 3 - pre,
        x = cx(d) + COLS[j] * (Math.abs(COLS[j]) < 20 ? W0 / 17 : 1),
        z = -d,
        o = Math.abs(COLS[j]) > 20 ? 1 : 0;
      return [V(x, W.h(x, z), z), [(x - cx(d)) / 20, z / 20], o ? [0.9, 0.94, 1] : [1, 1, 1]];
    },
    snowM(W0),
  );
  const r = mkRng(seed),
    l = [];
  for (let i = 0; i < trees * 3 && l.length < trees; i++) {
    const d = r() * (L + post - 20) - 40,
      sd = r() < 0.5 ? -1 : 1,
      u = W0 + 8 + Math.pow(r(), 1.8) * 230;
    if (flatR && sd > 0 && flatR(d) > 0.02 && u < 90) continue;
    if (fbm(d * 0.02 + sd * 9, u * 0.03) < 0.42) continue;
    const x = cx(d) + sd * u;
    l.push([x, W.h(x, -d) - 0.3, -d, 0.8 + r() * 1.1, r() * 6, 0.9 + r() * 0.5]);
  }
  inst(treeG, l);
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
