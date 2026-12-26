// Misst, wie stark die Karrierewerte in jeder Disziplin wirken, und schreibt sie für karriere-rechnen.mjs auf.
// Aufruf: node tools/karriere-messen.mjs superg,bob 6 [Datei]. Ausgabe: Rückstand q (ohne Zuschlag) je Liga bei wenig und viel Ausbau
import { execFile } from 'child_process';
import fs from 'fs';
const ks = (process.argv[2] || 'superg,skicross,bob,rodel,sprung,curling').split(','),
  N = process.argv[3] || 6,
  datei = process.argv[4],
  // Anteil des Höchstwerts, typisch für den Anfang und das Ende der Zeit in einer Liga
  X = [
    [0.04, 0.32],
    [0.22, 0.52],
    [0.32, 0.76],
  ],
  jobs = [],
  Q = {};
for (const k of ks) for (let l = 0; l < 3; l++) for (let i = 0; i < 2; i++) jobs.push([k, l, i]);
const lauf = ([k, l, i]) =>
  new Promise((fertig) => {
    // Jede Disziplin auf allen Werten gleich weit ausgebaut
    const ein = `gear = () => { const [u, o] = SPANNE['${k}'], x = u + (o - u) * ${X[l][i]};
      gx.m = 1 - 0.035 * 12 * x; gx.a = 1 - 0.011 * 12 * x; gx.k = 1 + 0.0064 * 15 * x; gx.t = 1 - 0.0187 * 18 * x; gx.n = 1 + 0.028 * 15 * x };
      window.__q = 1`;
    execFile('node', ['tools/schwierigkeit.mjs', N, k, JSON.stringify({ ORTNR: l, DIF: l }), ein], (_, aus) => {
      const r = { st: Math.round(X[l][i] * 112) };
      for (const w of ['geübt', 'mittel']) {
        const m = aus.match(new RegExp(`${w}\\s+([\\d.-]+) ±([\\d.]+)\\s+([\\d.]+) %`));
        r[w] = m ? { q: +m[3] / 100 - 1, s: (+m[2] / Math.max(1, +m[1])) * (+m[3] / 100) } : null;
      }
      ((((Q[k] ??= [])[l] ??= [])[i] = r), fertig());
    });
  });
await Promise.all(
  [0, 1].map(async () => {
    let j;
    while ((j = jobs.shift())) await lauf(j);
  }),
);
const { starte } = await import('../tests/browser.mjs'),
  s = await starte(),
  E = await s.page.evaluate(() =>
    Object.fromEntries(ORD.map((k) => [k, [EV[k].streu ?? (EV[k].unit === 't' ? 1 : 1.35), SPANNE[k][2]]])),
  );
await s.browser.close();
const alt = datei && fs.existsSync(datei) ? JSON.parse(fs.readFileSync(datei)) : {};
for (const k in Q) {
  alt[k] = {};
  for (const w of ['geübt', 'mittel']) {
    alt[k][w] = Q[k].map((l) =>
      l.map((r) => ({ st: r.st, q: +(r[w].q / E[k][0] - E[k][1]).toFixed(4), sd: +(r[w].s / E[k][0]).toFixed(4) })),
    );
    console.log(k.padEnd(9), w.padEnd(7), alt[k][w].map((l) => l.map((p) => `${p.st}: ${p.q} ±${p.sd}`).join('  ')).join(' | '));
  }
}
if (datei) fs.writeFileSync(datei, JSON.stringify(alt));
