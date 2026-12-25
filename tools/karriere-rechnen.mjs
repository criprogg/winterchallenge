// Rechnet ganze Karrieren mit den echten Regeln des Spiels durch. Nur die Fahrt selbst ist ein Modell aus Messwerten
// Aufruf: node tools/karriere-rechnen.mjs tools/karriere-messwerte.json 12 12 geübt,mittel klug,faul,termin 1
// (Messwerte, Karrieren, Saisonen, Spieler, Strategien, Stufe der Gegner, optional Code zum Ausprobieren anderer Werte)
import { starte } from '../tests/browser.mjs';
import fs from 'fs';
const Q = JSON.parse(fs.readFileSync(process.argv[2])),
  N = +process.argv[3] || 12,
  SAI = +process.argv[4] || 10,
  wer = (process.argv[5] || 'geübt,mittel').split(','),
  arten = (process.argv[6] || 'klug').split(','),
  DIF = +(process.argv[7] ?? 1),
  EIN = process.argv[8] || '';
const jobs = [];
for (const w of wer) for (const a of arten) jobs.push([w, a]);
const raus = [];
await Promise.all(
  [0, 1, 2].map(async () => {
    let j;
    while ((j = jobs.shift())) {
      const s = await starte();
      const r = await s.page.evaluate(
        ({ Q, N, SAI, w, a, DIF, EIN }) => {
          (0, eval)(EIN);
          const G = () => {
            let q = 0;
            for (let i = 0; i < 6; i++) q += Math.random();
            return (q - 3) / 0.7;
          };
          const aus = [];
          save.dif = DIF;
          const qv = (k) => {
            const l = car().l,
              [p1, p2] = Q[k][w][l],
              x = staerkeIn(k) + (mitWachs(k) ? [4, -5, -11][wachsFehler()] : 0);
            const m = p1.q + ((p2.q - p1.q) * (x - p1.st)) / (p2.st - p1.st);
            return m + ((G() * (p1.sd + p2.sd)) / 2) * 0.8;
          };
          const klick = (d) => betriebKlick({ dataset: d });
          const waehle = () => {
            const c = car();
            if (c.er) ereignisWahl(a === 'faul' ? 1 : EREIGNIS[c.er.i][1][1].wette ? 0 : c.fr < 60 ? 1 : 0);
            if (c.er) ereignisWahl(1);
            for (const s in STAERKEN)
              if (stFrei(s)) {
                const i = { k30: 0, k60: 0, t30: n0 % 2, t60: 0, n30: 0, n60: 0, a30: 0, a60: 0 }[s];
                klick({ sk: s + '.' + i });
                klick({ sk: s + '.' + i });
              }
          };
          let n0 = 0;
          const kaufe = () => {
            const c = car();
            if (a === 'faul') return;
            // Wartung
            const w0 = wartung();
            if (w0 >= 10 && w0 <= c.geld && Object.values(c.halt).some((h) => h < 62)) klick({ c: 'warten' });
            if (typeof erneuern === 'function')
              for (const f in FACH) {
                fach = f;
                const e = erneuern(f);
                if (e && c.jahr[f][c.an[f]] >= 2 && e <= c.geld * 0.5) klick({ c: 'erneuern' });
              }
            const res = a === 'sparsam' ? 1500 : 250 * (c.l + 1);
            // Bester Nutzen je Taler, Geräte zuerst
            for (let n = 0; n < 4; n++) {
              let b = null;
              for (const f in FACH) {
                const l = FACH[f][2],
                  an = l[c.an[f]][3],
                  nz = (FACH[f][1].length ? FACH[f][1].length : 6) * (FACH[f][1].length ? 1 : 0.75);
                l.forEach(([m, li, p, x], i) => {
                  if (li > c.l || c.besitz[f].includes(i) || p > c.geld - res) return;
                  const g = (staerkeMit(f, i) - staerkeMit(f, c.an[f])) * nz * 0.35;
                  if (g <= 0.5) return;
                  const v = g / Math.pow(p, 0.55);
                  if (!b || v > b.v) b = { v, f, i };
                });
              }
              for (const f in FACH) {
                const p = schliffPreis(f);
                if (!p || p > c.geld - res) continue;
                const w = (l) => Object.values(l).reduce((x, y) => x + Math.max(0, y), 0),
                  g = w(FACH[f][2][c.an[f]][3]) * 0.06 * (FACH[f][1].length || 6) * 1.1,
                  v = g / Math.pow(p, 0.55);
                if (!b || v > b.v) b = { v, s: f };
              }
              for (const r of ['tr', 'ph', 'se', 'ma']) {
                const li = c.team[r];
                if (li > c.l || li > 2) continue;
                const p = typeof teamPreis === 'function' ? teamPreis(r) : TPREIS[li];
                if (p > c.geld - res - 500 * (c.l + 1)) continue;
                const v = { tr: 7, ph: 4, se: 2, ma: 3 }[r] / Math.pow(p, 0.55);
                if (!b || v > b.v) b = { v, r };
              }
              if (!b) break;
              if (b.s) {
                fach = b.s;
                klick({ c: 'schliff' });
              } else if (b.r) klick({ m: b.r });
              else {
                fach = b.f;
                klick({ a: String(b.i) });
              }
            }
          };
          const ueben = () => {
            const c = car();
            if (a === 'faul') return;
            let g = 0;
            while (c.ein > 0 && g++ < 9) {
              const r = 3 - c.ei; // auf die Woche verteilen
              if (a === 'termin') {
                trainiere('termin');
                continue;
              }
              if (c.fr < 62) {
                trainiere('ruhe');
                continue;
              }
              const o = ortJetzt(),
                k = o.ev[c.ei];
              // Am besten: Einheit mit größtem Zuwachs je Bedarf
              const u = ['kraft', 'technik', 'mental', 'ausdauer']
                .map((e) => [zuwachs(e) * { kraft: 1, technik: 1.5, mental: 0.8, ausdauer: 0.7 }[e], e])
                .sort((x, y) => y[0] - x[0]);
              if (k && c.erf[k] < 35 && Math.random() < 0.4) {
                trai = { k };
                ekey = k;
                cur = EV[k];
                ortSetzen(k, o.o[c.ei]);
                trainingStart();
                final = gegnerWert(EV[k], qv(k) - 0);
                trainingErgebnis();
                trai = null;
                continue;
              }
              trainiere(u[0][1]);
            }
          };
          for (let n = 0; n < N; n++) {
            n0 = n;
            save.car = null;
            save.frei = {};
            save.ruhm = [];
            cr = true;
            neu();
            const z = [];
            for (let sa = 0; sa < SAI; sa++) {
              let ein = 0,
                aus0 = 0,
                pl = [],
                si = 0;
              const g0 = car().geld;
              const bu = buche;
              let guard = 0;
              while (car().wo < 7 && guard++ < 40) {
                const c = car();
                if (!c.spon) {
                  const w1 = c.angebot
                    .map((s, i) => [
                      { sicher: 3, pod: w === 'geübt' ? 4 : 2, sieg: w === 'geübt' ? 3.5 : 0, duell: 2.5 }[SPART[s.i].a] *
                        (s.f || 1),
                      i,
                    ])
                    .sort((x, y) => y[0] - x[0])[0][1];
                  klick({ sp: String(w1) });
                }
                if (c.wo > 5 && !c.wm)
                  c.wm = ORD.slice()
                    .sort((x, y) => Q[x][w][c.l][0].q - Q[y][w][c.l][0].q)
                    .slice(0, 3);
                waehle();
                kaufe();
                ueben();
                waehle();
                const o = ortJetzt(),
                  k = o.ev[c.ei];
                ortSetzen(k, o.o[c.ei]);
                ekey = k;
                cur = EV[k];
                if (mitWachs(k)) {
                  const s = schnee(),
                    m = (s.von + s.bis) / 2;
                  c.wachs = a === 'faul' ? 'm' : m < -8 ? 'k' : m <= -2 ? 'm' : 'w';
                }
                carRivals(cur);
                const v = gegnerWert(cur, qv(k));
                const all = [...rivals, { n: myName(), na: save.nat, v, me: 1 }].sort((x, y) =>
                    cur.unit === 't' ? x.v - y.v : y.v - x.v,
                  ),
                  p = all.findIndex((x) => x.me);
                const b = c.geld;
                carScore(all, p);
                ein += car().geld - b;
                pl.push(p + 1);
                if (!p) si++;
              }
              const c = car(),
                l = stand(),
                p = l.findIndex((x) => x.me);
              z.push({
                l: c.l,
                p: p + 1,
                pl: pl.reduce((x, y) => x + y) / pl.length,
                si: si / pl.length,
                ein,
                geld: c.geld,
                at: (c.at.k + c.at.t + c.at.n + c.at.a) / 4,
                mx: Math.max(c.at.k, c.at.t, c.at.n, c.at.a),
                erf: ORD.reduce((x, k) => x + c.erf[k], 0) / 6,
                st: ORD.reduce((x, k) => x + staerkeIn(k), 0) / 6,
                top: Object.keys(FACH).filter((f) => FACH[f][2][c.an[f]][1] === 2).length,
                mi: Object.keys(FACH).filter((f) => FACH[f][2][c.an[f]][1] >= 1).length,
                sl: Object.keys(FACH).reduce((x, f) => x + schliff(f), 0),
                te: Object.values(c.team).reduce((x, y) => x + y),
                ruf: c.ruf || 0,
                fr: c.fr,
                et: Object.keys(c.et || {}).length,
              });
              if (typeof saisonWechsel === 'function') {
                saisonWechsel();
                const w = a === 'faul' ? 'urlaub' : a === 'termin' ? 'werbung' : ['gletscher', 'kraft', 'gletscher'][sa % 3];
                sommerWahl(-SOMMER[w].g[car().l] > car().geld * 0.5 ? 'urlaub' : w);
              } else {
                const up = p < 3 && c.l < 2,
                  ti = p === 0 && c.l === 2;
                if (ti) c.tit++;
                neu(up ? c.l + 1 : c.l, c);
              }
            }
            aus.push(z);
          }
          return aus;
        },
        { Q, N, SAI, w: j[0], a: j[1], DIF, EIN },
      );
      let t = `\n== ${j[0]}, ${j[1]}, Stufe ${DIF}\nSai Liga(%N/E/W) Platz  ØRennen Sieg% Einnahmen Geld   Können max Erf Stärke top mittel Team Ruf Schliff\n`;
      for (let i = 0; i < SAI; i++) {
        const m = (f) => r.reduce((x, z) => x + f(z[i]), 0) / r.length;
        t += `${String(i + 1).padStart(2)}  ${[0, 1, 2]
          .map((l) => Math.round(m((x) => (x.l === l ? 100 : 0))))
          .join('/')
          .padEnd(
            10,
          )}  ${m((x) => x.p).toFixed(1)}   ${m((x) => x.pl).toFixed(1)}    ${(m((x) => x.si) * 100).toFixed(0).padStart(3)}   ${m(
          (x) => x.ein,
        )
          .toFixed(0)
          .padStart(6)}  ${m((x) => x.geld)
          .toFixed(0)
          .padStart(6)}  ${m((x) => x.at)
          .toFixed(0)
          .padStart(4)} ${m((x) => x.mx)
          .toFixed(0)
          .padStart(4)} ${m((x) => x.erf)
          .toFixed(0)
          .padStart(4)} ${m((x) => x.st)
          .toFixed(0)
          .padStart(
            4,
          )}    ${m((x) => x.top).toFixed(1)}  ${m((x) => x.mi).toFixed(1)}  ${m((x) => x.te).toFixed(1)}  ${m((x) => x.ruf).toFixed(0)}  ${m((x) => x.sl).toFixed(0)}\n`;
      }
      const erst = (f) => {
        const l = r.map((z) => z.findIndex(f) + 1);
        return l.filter((x) => x).length
          ? `${(l.filter((x) => x).reduce((x, y) => x + y) / l.filter((x) => x).length).toFixed(1)} (${Math.round((100 * l.filter((x) => x).length) / l.length)}%)`
          : 'nie';
      };
      t +=
        'Etappen je Saison: ' +
        Array.from({ length: SAI }, (_, i) => (r.reduce((x, z) => x + z[i].et, 0) / r.length).toFixed(1)).join(' ') +
        '\n';
      t +=
        `Erster Europacup ${erst((x) => x.l === 1)}, Weltcup ${erst((x) => x.l === 2)}, Titel ${erst((x) => x.l === 2 && x.p === 1)}\n` +
        (s.fehler.join() || '');
      raus.push(t);
      await s.browser.close();
    }
  }),
);
console.log(raus.sort().join(''));
