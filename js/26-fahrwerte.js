/* ───────── Fahrwerte: Wo wurde Zeit gewonnen oder verloren? ───────── */
let werte = null;
const FW = { ich: '#3987e5', alt: '#c98500', gut: '#3987e5', schlecht: '#e66767' };
// Fortschritt entlang der Strecke in Metern. In der Rinne zählt der nächste Punkt der Mittellinie
function fwWeg(p) {
  if (!cur.RR) return p.map((q) => -q[2]);
  let i = 0;
  const m = cur.p;
  return p.map((q) => {
    let b = i,
      w = 1e9;
    for (let k = Math.max(0, i - 6); k < Math.min(m.length, i + 26); k++) {
      const e = (m[k].x - q[0]) ** 2 + (m[k].y - q[1]) ** 2 + (m[k].z - q[2]) ** 2;
      if (e < w) {
        w = e;
        b = k;
      }
    }
    return (i = b);
  });
}
// Zeit und Tempo in gleichmäßigen Streckenabschnitten
function fwReihe(p, N = 60) {
  const d = fwWeg(p),
    L = cur.L,
    t = [],
    v = [],
    a = Math.max(0, d[0]);
  let i = 0;
  for (let n = 0; n <= N; n++) {
    const z = mix(a, L, n / N);
    while (i < d.length - 2 && d[i + 1] < z) i++;
    const s = Math.max(0.01, d[i + 1] - d[i]);
    t.push((i + clamp((z - d[i]) / s, 0, 1.5)) / GHZ);
  }
  for (let n = 0; n <= N; n++) {
    const x = Math.max(0, n - 1),
      y = Math.min(N, n + 1);
    v.push(((((y - x) / N) * (L - a)) / Math.max(0.02, t[y] - t[x])) * 3.6);
  }
  return { t, v, a };
}
// Wird im Ziel aufgerufen, bevor eine neue Bestfahrt die alte ersetzt
function werteMerken(v) {
  werte = null;
  if (cur.unit !== 't') {
    if (cur.prot && cur.prot.length) werte = { art: 'tricks', l: cur.prot.slice(), v };
    return;
  }
  if (gR.length < GHZ * 5) return;
  const alt = cr ? null : geistLesen(schl());
  werte = { art: 'zeit', v, pen: cur.pen || 0, ich: fwReihe(gR.map((r) => [r[0] / 1000, r[1] / 1000, r[2] / 1000])) };
  if (alt) {
    const p = [];
    for (let i = 0; i < alt.n; i++) p.push([alt.p[i * 3], alt.p[i * 3 + 1], alt.p[i * 3 + 2]]);
    werte.alt = fwReihe(p);
    werte.altV = alt.v;
  }
}
const fwS = (x) => (Math.abs(x) < 0.005 ? '±' : x > 0 ? '+' : '−') + de(Math.abs(x), 2) + ' s';
function fwBild(titel, reihen, o) {
  // Ein Diagramm mit einer Achse. reihen: [{ n, f, y }]
  const B = 340,
    H = 150,
    l = 38,
    r = 10,
    ob = 10,
    un = 20,
    n = reihen[0].y.length - 1,
    al = reihen.flatMap((q) => q.y);
  let lo = Math.min(...al),
    hi = Math.max(...al);
  if (o.null0) {
    lo = Math.min(lo, 0);
    hi = Math.max(hi, 0);
  }
  const sp = Math.max(hi - lo, o.min),
    st = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50].find((s) => sp / s <= 4) || 100;
  // Winzige Unterschreitungen öffnen keinen eigenen Achsenabschnitt
  lo = Math.floor(lo / st + 0.12) * st;
  hi = Math.max(lo + st, Math.ceil(hi / st) * st);
  const X = (i) => l + (i / n) * (B - l - r),
    Y = (v) => ob + (1 - (v - lo) / (hi - lo)) * (H - ob - un),
    pf = (y) => y.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
  let s = '';
  for (let v = lo; v <= hi + 1e-6; v += st)
    s += `<line x1="${l}" x2="${B - r}" y1="${Y(v)}" y2="${Y(v)}" class="${Math.abs(v) < 1e-6 && o.null0 ? 'n' : 'g'}"/><text x="${l - 5}" y="${Y(v) + 4}" text-anchor="end">${o.ach(v)}</text>`;
  for (const q of [0, 0.5, 1])
    s += `<text x="${l + q * (B - l - r)}" y="${H - 5}" text-anchor="${['start', 'middle', 'end'][q * 2]}">${Math.round(mix(o.a, cur.L, q))} m</text>`;
  if (o.null0) {
    const f = pf(reihen[0].y) + `L${X(n)} ${Y(0)}L${X(0)} ${Y(0)}Z`;
    s += `<clipPath id="fo"><rect x="0" y="0" width="${B}" height="${Y(0)}"/></clipPath><clipPath id="fu"><rect x="0" y="${Y(0)}" width="${B}" height="${H}"/></clipPath>`;
    for (const [c, k] of [
      ['fo', FW.schlecht],
      ['fu', FW.gut],
    ])
      s += `<g clip-path="url(#${c})"><path d="${f}" fill="${k}" opacity=".3"/><path d="${pf(reihen[0].y)}" fill="none" stroke="${k}" stroke-width="2.4" stroke-linejoin="round"/></g>`;
  } else
    for (const q of [...reihen].reverse())
      s += `<path d="${pf(q.y)}" fill="none" stroke="${q.f}" stroke-width="2.2" stroke-linejoin="round"${q.s ? ' stroke-dasharray="5 4"' : ''}/>`;
  s += `<line class="z" x1="0" x2="0" y1="${ob}" y2="${H - un}" visibility="hidden"/>`;
  const le =
    reihen.length > 1
      ? `<div class="le">${reihen.map((q) => `<span><i style="background:${q.f}"></i>${q.n}</span>`).join('')}</div>`
      : '';
  return `<figure data-l="${l}" data-r="${r}" data-b="${B}"><figcaption>${titel}</figcaption>${le}<svg viewBox="0 0 ${B} ${H}" role="img" aria-label="${titel}">${s}</svg><output></output></figure>`;
}
function fahrwerte() {
  const w = werte;
  if (!w) return;
  let h = '';
  if (w.art === 'tricks') {
    $('wT').textContent = 'Deine Sprünge';
    $('wP').textContent = cur.lehrsatz ? cur.lehrsatz(w.l) : '';
    h = `<table><tr>${w.l[0].map((q) => `<th>${q[0]}</th>`).join('')}</tr>${w.l.map((z) => `<tr>${z.map((q) => `<td>${esc(q[1])}</td>`).join('')}</tr>`).join('')}</table>`;
  } else {
    const a = w.ich,
      b = w.alt,
      N = a.t.length - 1;
    $('wT').textContent = 'Fahrwerte';
    if (!b) {
      const m = a.v.indexOf(Math.max(...a.v));
      $('wP').textContent =
        `Höchsttempo ${Math.round(a.v[m])} km/h bei ${Math.round(mix(a.a, cur.L, m / N))} m. ${cr ? 'Den Vergleich mit deiner Bestfahrt gibt es im Training.' : 'Ab der nächsten Fahrt siehst du hier den Vergleich mit deiner Bestfahrt.'}`;
      h = `<div class="fb">${fwBild('Tempo in km/h', [{ n: 'Diese Fahrt', f: FW.ich, y: a.v }], { min: 20, a: a.a, ach: (v) => Math.round(v) })}</div>`;
    } else {
      const g = a.t.map((t, i) => t - b.t[i] - (a.t[0] - b.t[0])),
        ab = [0, 1, 2, 3, 4].map((k) => {
          const i = Math.round((k / 5) * N),
            j = Math.round(((k + 1) / 5) * N);
          return {
            von: Math.round(mix(a.a, cur.L, k / 5)),
            bis: Math.round(mix(a.a, cur.L, (k + 1) / 5)),
            z: g[j] - g[i],
            v: a.v.slice(i, j + 1).reduce((s, x) => s + x) / (j - i + 1),
            o: b.v.slice(i, j + 1).reduce((s, x) => s + x) / (j - i + 1),
          };
        }),
        x = [...ab].sort((p, q) => q.z - p.z),
        ges = w.v - w.altV;
      $('wP').textContent =
        (ges < 0 ? `${de(-ges, 2)} s schneller als deine bisherige Bestfahrt. ` : `${de(ges, 2)} s hinter deiner Bestfahrt. `) +
        (x[0].z > 0.03
          ? `Am meisten verloren zwischen ${x[0].von} und ${x[0].bis} m (${fwS(x[0].z)}). `
          : 'Nirgends nennenswert Zeit verloren. ') +
        (x[4].z < -0.03 ? `Am meisten gewonnen zwischen ${x[4].von} und ${x[4].bis} m (${fwS(x[4].z)}). ` : '') +
        (w.pen ? `Dazu ${w.pen} s Strafe.` : '');
      h =
        `<div class="fb">${fwBild('Rückstand in Sekunden (unter null: schneller)', [{ n: 'Rückstand', f: FW.schlecht, y: g }], { null0: 1, min: 0.4, a: a.a, ach: (v) => de(v, 1) })}` +
        `${fwBild(
          'Tempo in km/h',
          [
            { n: 'Diese Fahrt', f: FW.ich, y: a.v },
            { n: 'Bestfahrt', f: FW.alt, y: b.v, s: 1 },
          ],
          { min: 20, a: a.a, ach: (v) => Math.round(v) },
        )}</div>` +
        `<table><tr><th>Abschnitt</th><th>Zeit</th><th>Tempo</th><th>Bestfahrt</th></tr>${ab.map((q) => `<tr><td>${q.von} bis ${q.bis} m</td><td>${q.z > 0.03 ? '▲ ' : q.z < -0.03 ? '▼ ' : ''}${fwS(q.z)}</td><td>${Math.round(q.v)} km/h</td><td>${Math.round(q.o)} km/h</td></tr>`).join('')}</table>`;
      w.g = g;
    }
  }
  $('wB').innerHTML = h;
  show('werte');
  $('werte').scrollTop = 0;
}
// Finger auf dem Diagramm: Werte an dieser Stelle, in beiden Bildern zugleich
$('wB').addEventListener('pointermove', fwLies);
$('wB').addEventListener('pointerdown', fwLies);
function fwLies(e) {
  const f = e.target.closest('figure');
  if (!f || !werte || !werte.ich) return;
  const k = f.querySelector('svg').getBoundingClientRect(),
    { l, r, b } = f.dataset,
    x = clamp((((e.clientX - k.left) / k.width) * b - l) / (b - l - r), 0, 1),
    a = werte.ich,
    n = Math.round(x * (a.t.length - 1));
  document.querySelectorAll('#wB figure').forEach((q, i) => {
    const z = q.querySelector('.z'),
      p = +l + (n / (a.t.length - 1)) * (b - l - r);
    z.setAttribute('x1', p);
    z.setAttribute('x2', p);
    z.setAttribute('visibility', 'visible');
    const m = Math.round(mix(a.a, cur.L, n / (a.t.length - 1)));
    q.querySelector('output').textContent =
      werte.alt && !i
        ? `${m} m: ${fwS(werte.g[n])}`
        : `${m} m: ${Math.round(a.v[n])} km/h${werte.alt ? `, Bestfahrt ${Math.round(werte.alt.v[n])}` : ''}`;
  });
}
$('wZ').onclick = () => show('res');
