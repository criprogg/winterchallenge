// Misst die Schwierigkeit mit simulierten Menschen: Reaktionszeit r, Streuung s, Ungenauigkeit e.
// Aufruf: node tools/schwierigkeit.mjs 6 superg,bob '{"ORTNR":1}'. Ausgabe: Mittelwert, Anteil an par, Platz auf Leicht/Normal/Profi
import { starte } from '../tests/browser.mjs';
const N = +process.argv[2] || 6,
  nur = (process.argv[3] || 'superg,rodel,skicross,curling,sprung,bob').split(','),
  XX = process.argv[4] || '{}',
  EIN = process.argv[5] || '';
const LL = [
  ['profi', { r: 0.12, s: 0.03, e: 0.35, m: 0 }],
  ['geübt', { r: 0.17, s: 0.05, e: 0.6, m: 0 }],
  ['mittel', { r: 0.24, s: 0.09, e: 1, m: 0.06 }],
  ['Anfänger', { r: 0.33, s: 0.15, e: 1.7, m: 0.18 }],
  ['nichts', { r: 0.2, s: 0.1, e: 1, m: 1, nix: 1 }],
];
const jobs = [];
for (const k of nur) for (const l of LL) jobs.push([k, l]);
const aus = [];
await Promise.all(
  [0, 1, 2, 3].map(async () => {
    const s = await starte();
    const p = s.page;
    let j;
    while ((j = jobs.shift())) {
      const [k, [nm, L]] = j;
      const w = await p.evaluate(
        ({ k, L, N, X, EIN }) => {
          (0, eval)(EIN);
          const G = () => {
              let q = 0;
              for (let i = 0; i < 6; i++) q += Math.random();
              return (q - 3) / 0.7;
            },
            E = EV[k];
          E.__o ??= E.bot;
          let q = [],
            tz = 0,
            last = -1,
            ziel = {},
            wz = {},
            drift = 0;
          const mensch = (f, z, mehr, ana) => {
            const t = runT;
            if (t < last) {
              q = [];
              tz = 0;
            }
            last = t;
            if (t >= tz) {
              const e = f();
              tz = t + 0.06 + Math.random() * L.r * 0.6;
              q.push([t + L.r * (0.8 + Math.random() * 0.4), e]);
            }
            while (q.length && q[0][0] <= t) {
              const e = q.shift()[1];
              K.l = e < -z ? (ana ? Math.min(1, -e) : 1) : 0;
              K.r = e > z ? (ana ? Math.min(1, e) : 1) : 0;
              mehr && mehr(e);
            }
          };
          const einmal = (id, f) => {
            if (ziel.id !== id) ziel = { id, v: f() };
            return ziel.v;
          };
          const landen = () => {
            if (E.air > 0.12) {
              const z = einmal('ld' + Math.floor(E.d / 40), () => 0.17 + G() * L.s * 1.2);
              K.u = E.boden() < z ? 1 : 0;
            }
          };
          // Wellen: Hocke mit Ungenauigkeit kurz vorher lösen. Ungeübte bleiben manchmal einfach drin
          const wellen = () => {
            if (E.air > 0.12) return;
            const b = E.bisWelle(),
              n = 'w' + E.zo.findIndex(([, x]) => E.d < x),
              g = (wz[n] ??= Math.random() < L.m ? -1 : 0.3 + G() * L.s * 2);
            if (b < Math.max(0.6, g + 0.3)) K.u = b > g ? 1 : g < 0 ? 1 : 0;
          };
          const takte = () => {
            const z = E.takt && E.takt[E.tn];
            if (z == null) return;
            const g = einmal('p' + E.tn, () => z + G() * L.s * (k === 'rodel' ? 0.5 : 0.3));
            if (E.s / E.PL > g) P.a = 1;
          };
          const B = {
            bob() {
              if (E.ph === 'push') {
                if (E.takt) takte();
                else {
                  const g = einmal('p0', () => 0.92 + G() * L.s * 0.35);
                  if (E.s / E.PL > g && E.au < 0) P.a = 1;
                }
                return;
              }
              if (L.nix) {
                K.l = K.r = 0;
                return;
              }
              mensch(() => E.lenke(L.r, G() * L.e), E.zh ?? 0.45);
            },
            skicross() {
              if (!E.weg) {
                if (E.tw <= 0 && E.rz > einmal('start', () => L.r + 0.08 + Math.abs(G()) * L.s * 1.5)) P.u = 1;
                return;
              }
              if (L.nix) {
                K.l = K.r = 0;
                K.u = 1;
                return;
              }
              mensch(
                () => {
                  const v = 14 + E.v * L.r * 0.5,
                    kr = (W.cx(E.d + 26) - 2 * W.cx(E.d + 14) + W.cx(E.d + 2)) / 144;
                  let u = L.e < 0.8 ? E.innen(kr) : E.spur(E.d + 8 + E.v * L.r, kr);
                  for (const a of E.gg) {
                    const e = a.d - E.d;
                    if (e > 0 && e < 9 && Math.abs(a.x - u) < 1.7) u = a.x + (a.x > 0 ? -2.3 : 2.3);
                  }
                  return Math.atan2(W.cx(E.d + v) + u - E.x, v) - mix(E.mo, E.hd, 0.7) - E.w * L.r * 0.8 + G() * 0.05 * L.e;
                },
                0.07,
                (e) => {
                  K.u = Math.abs(e) < 0.2 ? 1 : 0;
                  K.d = 0;
                },
              );
              wellen();
              landen();
            },
            superg() {
              if (L.nix) {
                K.l = K.r = 0;
                K.u = 1;
                return;
              }
              mensch(
                () => {
                  // Gefühl für die eigene Bewegung: Lage in einer Reaktionszeit, schon unterwegs befindliche Griffe eingerechnet
                  let { x, hd, mo, ein, w, v } = E,
                    st = K.r - K.l;
                  const h = 1 / 60,
                    t0 = runT;
                  for (let t = 0; t < L.r; t += h) {
                    for (const [a, c] of q) if (a <= t0 + t) st = Math.abs(c) > 0.28 ? Math.sign(c) : 0;
                    const auf = st * ein < 0 || Math.abs(st) < Math.abs(ein) ? 8 : E.kante[Math.abs(ein) < 0.5 ? 0 : 1];
                    ein += clamp(st - ein, -auf * h, auf * h);
                    w += (ein * Math.min(1.6, 36 / v) * E.wende - w) * 0.23;
                    hd += w * h;
                    const qq = clamp((hd - mo) * 10 * v, -E.griff, E.griff);
                    mo += (qq / v) * h;
                    x += Math.sin(mo) * v * h;
                  }
                  const vor = v * L.r,
                    [tx, td, r1] = E.linieTor([1.3, 1.6, 2.6, 3.4][L.e < 0.5 ? 0 : L.e < 0.8 ? 1 : L.e < 1.2 ? 2 : 3], vor),
                    qs = E.zugkraft(tx, td, r1, mo, x) * (1 + G() * 0.14 * L.e) + G() * 2.2 * L.e;
                  // Gebraucht wird Kante es; gedrückt wird, solange die jetzige nicht reicht
                  const es = clamp(qs / Math.min(E.griff, v * Math.min(1.6, 36 / v) * E.wende), -1, 1),
                    jetzt = ein;
                  return Math.abs(es) < 0.12
                    ? 0
                    : Math.sign(es) * (Math.sign(es) * jetzt < Math.abs(es) - 0.04 ? 1 : 0) + 1e-6 * es;
                },
                0.28,
                (e) => {
                  K.u = Math.abs(e) < 0.28 && Math.abs(E.ein) < 0.3 ? 1 : 0;
                  K.d = 0;
                },
              );
              wellen();
              landen();
            },
            curling() {
              if (E.ph !== 'ziel' || E.t < 0.4) return;
              const p = L.e < 1.2 ? cuTaktik(E.st, 'ich', E.rest.ich) : { ...cuPlan(0, CU.T, E.sp), sp: E.sp };
              E.spiele(p.zx + G() * 0.2 * L.e, p.v * (1 + G() * 0.013 * L.e), p.sp);
            },
            sprung() {
              if (E.ph === 'sit') {
                if (E.t > 0.4) P.a = 1;
              } else if (E.ph === 'in') {
                if (L.nix) return;
                const g = einmal('a' + E.rd, () => 0.11 + G() * L.s * 0.9);
                if (E.d > -E.v * g && !E.jp) P.a = 1;
              } else if (E.ph === 'fly') {
                if (L.nix) return;
                mensch(() => -(E.e + (E.st || 0) * 1.5 * L.r * 0.8) + G() * 0.09 * L.e, 0.08);
                const h = E.py - E.y(E.d),
                  g = einmal('l' + E.rd, () => (Math.random() < L.m ? -9 : 2.4 + G() * L.s * 9));
                if (E.t > 1.5 && h < g) P.a = 1;
              }
            },
          };
          B.rodel = B.bob;
          E.bot = function () {
            B[k]();
          };
          const o1 = [],
            mi = [],
            hi = [];
          window.__bot = 1;
          save.dif = X.DIF ?? 1;
          save.ortw = { [k]: X.ORTNR | 0 };
          for (let i = 0; i < N; i++) {
            __t.intro(k);
            __t.begin();
            q = [];
            tz = 0;
            last = -1;
            ziel = {};
            wz = {};
            let n = 0,
              ha = 0,
              hv = 0;
            while (mode !== 'res' && n++ < 30000) {
              __t.frame(1 / 60);
              if ((E.hit > 0 || E.fall > 0) && !hv) ha++;
              hv = E.hit > 0 || E.fall > 0;
            }
            o1.push(final);
            mi.push(E.miss || 0);
            hi.push(ha);
          }
          E.bot = E.__o;
          const pl = [0, 1, 2].map((d) => {
            save.dif = d;
            let q = 0,
              si = 0;
            for (let i = 0; i < 400; i++) {
              cr = false;
              mkRivals(k);
              const v = o1[i % N],
                b = rivals.filter((r) => (E.unit === 't' ? r.v < v : r.v > v)).length;
              q += 1 + b;
              if (!b) si++;
            }
            return (q / 400).toFixed(1);
          });
          save.dif = 1;
          const m = o1.reduce((a, b) => a + b) / N,
            sd = Math.sqrt(o1.reduce((a, b) => a + (b - m) ** 2, 0) / N);
          return [
            m.toFixed(1) + ' ±' + sd.toFixed(1),
            ((E.unit === 't' ? m / E.par : 2 - m / E.par) * 100).toFixed(1) + ' %',
            pl.join(' / '),
            'Tore weg ' + (mi.reduce((a, b) => a + b) / N).toFixed(1),
            'Bande/Sturz ' + (hi.reduce((a, b) => a + b) / N).toFixed(1),
          ];
        },
        { k, L, N, X: JSON.parse(XX), EIN },
      );
      aus.push([
        k,
        LL.findIndex((l) => l[0] === nm),
        `${k.padEnd(9)} ${nm.padEnd(9)} ${w[0].padEnd(12)} ${w[1].padEnd(9)} Platz L/N/P ${w[2].padEnd(16)} ${w[3]} ${w[4]}`,
      ]);
    }
    if (s.fehler.length) console.log(s.fehler.join());
    await s.browser.close();
  }),
);
console.log(
  aus
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]))
    .map((x) => x[2])
    .join('\n'),
);
