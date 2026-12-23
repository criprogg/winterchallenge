// Zeichnet das App-Symbol und legt es in android/res ab. Mit "probe <datei>" nur eine Vorschau
import { mkdir, writeFile } from 'node:fs/promises';
import { starte } from '../tests/browser.mjs';

const s = await starte({ voll: true });
await s.page.evaluate(() => {
  const N = 1728, // 108 Einheiten des Android-Symbols zu je 16 Punkten
    E = N / 108,
    neu = () => Object.assign(document.createElement('canvas'), { width: N, height: N });
  // Rennläufer mit harter, dreistufiger Schattierung und schlankeren Proportionen
  NAT.ICO = ['', 0xe0202f, 0xffffff];
  const stufen = new T.DataTexture(new Uint8Array([84, 84, 84, 255, 176, 176, 176, 255, 255, 255, 255, 255]), 3, 1);
  stufen.minFilter = stufen.magFilter = T.NearestFilter;
  stufen.needsUpdate = true;
  const stoff = new T.MeshToonMaterial({ vertexColors: true, gradientMap: stufen }),
    sz = new T.Scene(),
    a = athlete({ skis: 1.88, nat: 'ICO', skiCol: 0xffc21a }),
    g = new T.Group();
  a.gl.he.scale.setScalar(0.86);
  a.to(
    pose({
      torso: -0.95,
      head: 0.72,
      arL: 1.25,
      arR: 1.0,
      arZ: 0.72,
      el: 0.5,
      thL: 1.75,
      shL: -2.15,
      thR: 0.75,
      shR: -0.75,
      outL: 0.05,
      outR: 0.12,
      pole: -1.2,
      hy: -0.15,
    }),
    1,
  );
  a.rotation.y = PI - 0.62;
  g.add(a);
  g.rotation.z = 0.78;
  sz.add(g);
  a.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material.map) o.visible = false;
    else o.material = stoff;
  });
  const l = new T.DirectionalLight(0xffffff, 3.3);
  l.position.set(-3, 4, 3.5);
  sz.add(l, new T.AmbientLight(0xffffff, 0.35));
  g.updateMatrixWorld(true);
  const m = new T.Box3()
      .setFromObject(g)
      .getCenter(new T.Vector3())
      .add(new T.Vector3(-0.17, 0.08, 0)),
    ka = new T.PerspectiveCamera(30.5, 1, 0.1, 50);
  // Etwas von unten: wuchtiger
  ka.position.set(m.x + 0.1, m.y - 0.35, m.z + 5.3);
  ka.lookAt(m);
  R.setRenderTarget(null);
  R.setPixelRatio(1);
  R.setSize(N, N, false);
  const lies = (c) => {
    sz.background = new T.Color(c);
    R.render(sz, ka);
    const k = neu(),
      q = k.getContext('2d');
    q.drawImage(R.domElement, 0, 0);
    return q.getImageData(0, 0, N, N);
  };
  // Vor Schwarz und Weiß gerendert ergibt sich die Deckkraft
  const x = lies(0),
    w = lies(0xffffff),
    fig = neu(),
    fq = fig.getContext('2d'),
    o = fq.createImageData(N, N);
  for (let i = 0; i < x.data.length; i += 4) {
    const al = 1 - clamp((w.data[i + 1] - x.data[i + 1]) / 255, 0, 1);
    for (let j = 0; j < 3; j++) o.data[i + j] = al > 0.02 ? clamp(x.data[i + j] / al, 0, 255) : 0;
    o.data[i + 3] = al * 255;
  }
  fq.putImageData(o, 0, 0);

  const r = mkRng(9),
    form = (q, f, ...p) => {
      q.fillStyle = f;
      q.beginPath();
      p.forEach(([a, b]) => q.lineTo(a * E, b * E));
      q.fill();
    };
  // Hintergrund: kalter Himmel, Grat, steiler Hang
  const hin = neu(),
    h = hin.getContext('2d'),
    v = h.createLinearGradient(0, 0, 0, N);
  v.addColorStop(0.15, '#0a2f6b');
  v.addColorStop(0.72, '#3f9be6');
  h.fillStyle = v;
  h.fillRect(0, 0, N, N);
  form(h, '#1c5fae', [34, 80], [77, 27], [112, 74], [112, 90]);
  form(h, '#154a8d', [77, 27], [112, 74], [112, 90], [84, 84], [80, 58], [84, 46]);
  form(h, '#ffffff', [0, 63], [108, 97], [108, 108], [0, 108]);
  form(h, '#cfe2f4', [0, 75], [108, 103], [108, 108], [0, 108]);
  // Vordergrund: Schneefahne hinter den Skiern, dann der Fahrer
  const vor = neu(),
    q = vor.getContext('2d');
  const [px, py] = [66, 79];
  for (let i = 0; i < 420; i++) {
    const t = Math.pow(r(), 0.8),
      wi = -0.5 + (r() - 0.5) * 1.1 * (0.35 + t),
      d = t * 50,
      z = (0.35 + r() * 1.9) * (1.15 - t * 0.75);
    q.fillStyle = ['#ffffff', '#e3effa', '#c4dcf1'][(r() * 3) | 0];
    q.beginPath();
    q.arc((px + Math.cos(wi) * d) * E, (py + Math.sin(wi) * d * 0.9) * E, z * E, 0, 7);
    q.fill();
  }
  q.drawImage(fig, 0, 0);
  window.icon = (art, z) => {
    const c = Object.assign(document.createElement('canvas'), { width: z, height: z }),
      d = c.getContext('2d');
    if (art === 'alt') {
      d.beginPath();
      d.roundRect(z * 0.03, z * 0.03, z * 0.94, z * 0.94, z * 0.21);
      d.clip();
    }
    for (const b of art === 'alt' || art === 'probe' ? [hin, vor] : [art === 'vorn' ? vor : hin]) {
      let k = b;
      // In Schritten halbieren, damit kleine Größen scharf bleiben
      while (k.width > z * 3) {
        const e = Object.assign(document.createElement('canvas'), { width: k.width >> 1, height: k.width >> 1 }),
          eq = e.getContext('2d');
        eq.imageSmoothingQuality = 'high';
        eq.drawImage(k, 0, 0, e.width, e.width);
        k = e;
      }
      d.imageSmoothingQuality = 'high';
      const u = k.width;
      art === 'vorn' || art === 'hinten'
        ? d.drawImage(k, 0, 0, z, z)
        : d.drawImage(k, u / 6, u / 6, (u * 2) / 3, (u * 2) / 3, 0, 0, z, z);
    }
    return c.toDataURL('image/png').split(',')[1];
  };
});
const bild = async (art, z) => Buffer.from(await s.page.evaluate(([a, z]) => icon(a, z), [art, z]), 'base64');
if (process.argv[2] === 'probe') {
  let t = '';
  for (const [x, y, z, r] of [
    [10, 10, 440, 50],
    [470, 10, 440, 24],
    [930, 10, 144, 50],
    [930, 175, 96, 50],
    [930, 290, 64, 50],
  ])
    t += `<img src="data:image/png;base64,${(await bild('probe', z)).toString('base64')}" style="position:absolute;left:${x}px;top:${y}px;border-radius:${r}%">`;
  const p = await s.browser.newPage({ viewport: { width: 1090, height: 460 } });
  await p.setContent(`<body style="background:#8b93a1">${t}`);
  await p.screenshot({ path: process.argv[3] });
} else
  for (const [d, f] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
    const ziel = new URL(`../android/res/mipmap-${d}/`, import.meta.url);
    await mkdir(ziel, { recursive: true });
    await writeFile(new URL('icon_hinten.png', ziel), await bild('hinten', 108 * f));
    await writeFile(new URL('icon_vorn.png', ziel), await bild('vorn', 108 * f));
    await writeFile(new URL('icon.png', ziel), await bild('alt', 48 * f));
  }
if (s.fehler.length) console.log(s.fehler);
await s.browser.close();
