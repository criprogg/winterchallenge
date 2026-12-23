// Zeichnet das App-Symbol mit den Figuren des Spiels und legt es in android/res ab
import { mkdir, writeFile } from 'node:fs/promises';
import { starte } from '../tests/browser.mjs';

const s = await starte({ voll: true });
await s.page.evaluate(() => {
  const N = 1080;
  const neu = () => Object.assign(document.createElement('canvas'), { width: N, height: N });
  // Figur vor Schwarz und vor Weiß rendern, daraus die Deckkraft bestimmen
  const sz = new T.Scene(),
    g = EV.pipe.mk(),
    ka = new T.PerspectiveCamera(24, 1, 0.1, 50);
  g.to({ ...EV.pipe.griff, arL: 2.1, arZ: 0.75, torso: -0.75, head: 0.45 }, 1);
  g.rotation.set(0.35, 5.35, 0.45, 'YXZ');
  sz.add(g);
  const li = (c, i, x, y, z) => {
    const l = new T.DirectionalLight(c, i);
    l.position.set(x, y, z);
    sz.add(l);
  };
  li(0xfff0dc, 3.6, 2.5, 4, 5);
  li(0xff7a3c, 4.2, -5, 1, -2);
  li(0x6aa0ff, 2.2, 4, -2, -2);
  sz.add(new T.HemisphereLight(0xcfe0ff, 0x8a5aa8, 1.3));
  g.updateMatrixWorld(true);
  const m = new T.Box3().setFromObject(g).getCenter(new T.Vector3());
  ka.position.set(m.x, m.y + 0.2, m.z + 5.6);
  ka.lookAt(m);
  R.setRenderTarget(null);
  R.setPixelRatio(1);
  R.setSize(N, N, false);
  const bild = (c) => {
    sz.background = new T.Color(c);
    R.render(sz, ka);
    const k = neu(),
      q = k.getContext('2d');
    q.drawImage(R.domElement, 0, 0);
    return q.getImageData(0, 0, N, N);
  };
  const a = bild(0x000000),
    b = bild(0xffffff),
    fig = neu(),
    fq = fig.getContext('2d'),
    o = fq.createImageData(N, N);
  let x0 = N,
    x1 = 0,
    y0 = N,
    y1 = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    const al = 1 - clamp((b.data[i + 1] - a.data[i + 1]) / 255, 0, 1);
    for (let j = 0; j < 3; j++) o.data[i + j] = al > 0.02 ? clamp((a.data[i + j] / al - 128) * 1.08 + 134, 0, 255) : 0;
    o.data[i + 3] = al * 255;
    if (al > 0.5) {
      const x = (i / 4) % N,
        y = (i / 4 / N) | 0;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  fq.putImageData(o, 0, 0);

  // Vordergrund: Figur mit dunklem Rand, im sicheren Kreis der Mitte
  const vorn = neu(),
    v = vorn.getContext('2d'),
    k = (N * 0.53) / Math.max(x1 - x0, y1 - y0),
    w = (x1 - x0) * k,
    h = (y1 - y0) * k,
    male = (q, bi, dx, dy) => q.drawImage(bi, x0, y0, x1 - x0, y1 - y0, (N - w) / 2 + dx, (N - h) / 2 + dy, w, h);
  const sch = neu(),
    sq = sch.getContext('2d');
  sq.drawImage(fig, 0, 0);
  sq.globalCompositeOperation = 'source-in';
  sq.fillStyle = '#1a0f3d';
  sq.fillRect(0, 0, N, N);
  for (let i = 0; i < 40; i++) male(v, sch, Math.cos((i / 40) * 2 * PI) * 13, Math.sin((i / 40) * 2 * PI) * 13);
  male(v, fig, 0, 0);

  // Hintergrund: Abendhimmel, Sonne, Gipfel, Schneefahne
  const hin = neu(),
    q = hin.getContext('2d'),
    r = mkRng(5),
    ver = (y, z, ...c) => {
      const l = q.createLinearGradient(0, y, 0, z);
      c.forEach((f, i) => l.addColorStop(i / (c.length - 1), f));
      return l;
    };
  q.fillStyle = ver(0, 800, '#2a1470', '#7a1f9e', '#f0447c', '#ffb14a');
  q.fillRect(0, 0, N, N);
  const so = q.createRadialGradient(560, 520, 60, 560, 520, 520);
  so.addColorStop(0, 'rgba(255,246,200,1)');
  so.addColorStop(0.34, 'rgba(255,226,140,.95)');
  so.addColorStop(0.36, 'rgba(255,200,110,.5)');
  so.addColorStop(1, 'rgba(255,150,90,0)');
  q.fillStyle = so;
  q.fillRect(0, 0, N, N);
  const berg = (p, hell, dunkel, schnee) => {
    for (const [x, y, br] of p) {
      const f = (c, ...l) => {
        q.fillStyle = c;
        q.beginPath();
        l.forEach(([a, b]) => q.lineTo(a, b));
        q.fill();
      };
      const u = y + br * 1.05;
      f(hell, [x, y], [x - br, u], [x + br * 0.1, u]);
      f(dunkel, [x, y], [x + br * 0.1, u], [x + br, u]);
      f(
        schnee,
        [x, y],
        [x - br * 0.4, y + br * 0.42],
        [x - br * 0.22, y + br * 0.36],
        [x - br * 0.1, y + br * 0.5],
        [x + br * 0.04, y + br * 0.38],
      );
      f(
        '#b9a4e6',
        [x, y],
        [x + br * 0.04, y + br * 0.38],
        [x + br * 0.16, y + br * 0.5],
        [x + br * 0.24, y + br * 0.34],
        [x + br * 0.38, y + br * 0.4],
      );
    }
  };
  berg([[150, 520, 420], [900, 480, 440]], '#7b3fae', '#54298c', '#ffd9e2'); // prettier-ignore
  berg([[330, 640, 380], [780, 680, 360]], '#4a2f9e', '#2c1c70', '#ffffff'); // prettier-ignore
  q.fillStyle = ver(820, N, '#f4f0ff', '#9fb4f0');
  q.beginPath();
  q.moveTo(0, 900);
  q.bezierCurveTo(260, 800, 520, 1010, N, 820);
  q.lineTo(N, N);
  q.lineTo(0, N);
  q.fill();
  // Schneestaub hinter dem Brett
  for (let i = 0; i < 260; i++) {
    const t = Math.pow(r(), 0.7),
      x = 90 + t * 520 + (r() - 0.5) * 150 * (1.2 - t),
      y = 930 - t * 260 + (r() - 0.5) * 190 * (1.2 - t),
      z = 5 + r() * 26 * (1.15 - t);
    q.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.6})`;
    q.beginPath();
    q.arc(x, y, z, 0, 7);
    q.fill();
  }
  window.icon = (art, z) => {
    const c = Object.assign(document.createElement('canvas'), { width: z, height: z }),
      d = c.getContext('2d');
    d.imageSmoothingQuality = 'high';
    if (art === 'alt') {
      // Ältere Geräte: fertiges Bild mit runden Ecken, sichtbarer Ausschnitt wie beim neuen Symbol
      d.beginPath();
      d.roundRect(z * 0.04, z * 0.04, z * 0.92, z * 0.92, z * 0.2);
      d.clip();
      for (const b of [hin, vorn]) d.drawImage(b, N / 6, N / 6, (N * 2) / 3, (N * 2) / 3, 0, 0, z, z);
    } else {
      // Halbieren in Schritten, damit kleine Größen scharf bleiben
      let b = art === 'vorn' ? vorn : hin;
      while (b.width > z * 2) {
        const e = Object.assign(document.createElement('canvas'), { width: b.width >> 1, height: b.width >> 1 }),
          eq = e.getContext('2d');
        eq.imageSmoothingQuality = 'high';
        eq.drawImage(b, 0, 0, e.width, e.width);
        b = e;
      }
      d.drawImage(b, 0, 0, z, z);
    }
    return c.toDataURL('image/png').split(',')[1];
  };
});
for (const [d, f] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
  const ziel = new URL(`../android/res/mipmap-${d}/`, import.meta.url);
  await mkdir(ziel, { recursive: true });
  for (const [n, art, z] of [
    ['icon', 'alt', 48 * f],
    ['icon_vorn', 'vorn', 108 * f],
    ['icon_hinten', 'hinten', 108 * f],
  ])
    await writeFile(new URL(n + '.png', ziel), Buffer.from(await s.page.evaluate(([a, z]) => icon(a, z), [art, z]), 'base64'));
}
if (s.fehler.length) console.log(s.fehler);
await s.browser.close();
