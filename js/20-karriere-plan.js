/* ───────── Karriere: Tempo, Alter, Sommer, Bekanntheit, Etappen, Ruhmeshalle ───────── */
// Stellschrauben für das Tempo der Karriere. Nach Änderungen ganze Karrieren durchrechnen
const LGELD = [1, 1.9, 3.2], // Preisgeld je Liga
  REISE = [100, 300, 650], // Reisekosten je Woche
  ZIELGELD = [150, 300, 500],
  WDH = [1, 0.7, 0.45, 0.3], // dieselbe Einheit zum zweiten, dritten, vierten Mal in einer Woche
  ALT = 0.12, // so viel verliert ein Modell je Jahr
  NEUPREIS = 0.35; // Anteil des Preises für das neue Baujahr
const rund = (x) => Math.round(x / 10) * 10;
/* ── Alter ── */
const alter = () => 16 + car().sai,
  // Junge lernen schneller, ab 28 wird es zäh
  lernt = () => (alter() < 21 ? 1.1 : alter() < 28 ? 1 : alter() < 31 ? 0.85 : 0.7),
  // Über den Sommer geht etwas verloren, je mehr man hat. Ab 30 leidet der Körper stärker, der Kopf nicht
  verlust = (e, v, a) => Math.max(0, v - 10) * (0.1 + (a > 29 && 'ka'.includes(e) ? Math.min(0.15, 0.04 * (a - 29)) : 0));
/* ── Bekanntheit, 0 bis 100: bestimmt, was Sponsoren zahlen ── */
const rufWert = () => 0.7 + car().ruf * 0.033;
function rufNachRennen(p, fa) {
  const c = car(),
    z = [35, 65, 100][c.l] * [1, 0.85, 0.72, 0.58, 0.45, 0.32, 0.2, 0.1][p];
  c.ruf = clamp(c.ruf + (z - c.ruf) * (z > c.ruf ? (hatSt('n30', 1) ? 0.075 : 0.05) : 0.025) * fa, 0, 100);
}
/* ── Sommer: eine Wahl zwischen den Saisonen ── */
const SOMMER = {
  kraft: { n: 'Kraftlager', at: { k: 9, a: 7 }, g: [-400, -1200, -2800] },
  gletscher: { n: 'Gletschertraining', at: { t: 9, n: 7 }, g: [-400, -1200, -2800] },
  werbung: { n: 'Werbetour', at: {}, ruf: 6, g: [400, 1000, 2200], fr: 75 },
  urlaub: { n: 'Urlaub am See', at: { k: 2, t: 2, n: 2, a: 2 }, g: [0, 0, 0], ein: 1, t: 'Alle Werte +2, eine Einheit mehr' },
};
const sommerPlus = (e, g) => g * (1 - car().at[e] / 110) * lernt();
function seiteSommer() {
  const c = car();
  return `<h3>Sommerpause</h3><p>Du bist jetzt ${alter()}. Über den Sommer lässt jeder etwas nach, dein Material ist ein Jahr älter. Was machst du?</p><div class="spo zwei">${Object.keys(
    SOMMER,
  )
    .map((s) => {
      const u = SOMMER[s],
        g = u.g[c.l],
        t = [
          ...Object.keys(u.at).map((e) => `${EIG[e]} +${de(sommerPlus(e, u.at[e]), 1)}`),
          ...(u.ruf ? [`Bekanntheit +${u.ruf}`, 'weniger Frische'] : []),
        ];
      return `<button data-so="${s}" ${-g > c.geld ? 'disabled' : ''}><b>${u.n} <i>${g ? (g < 0 ? '−' : '+') + TA(Math.abs(g)) : 'kostenlos'}</i></b><small>${u.t || t.join(', ')}</small></button>`;
    })
    .join('')}</div>`;
}
function sommerWahl(s) {
  const c = car(),
    u = SOMMER[s];
  if (!u || !c.sommer || -u.g[c.l] > c.geld) return;
  for (const e in u.at) c.at[e] = Math.min(100, c.at[e] + sommerPlus(e, u.at[e]));
  c.ruf = Math.min(100, c.ruf + (u.ruf || 0));
  c.fr = u.fr || 95;
  c.ein += u.ein || 0;
  buche(u.n, u.g[c.l]);
  c.sommer = 0;
  // Die Angebote der Sponsoren richten sich nach der neuen Bekanntheit
  c.angebot = sponsorAngebote();
  store();
}
/* ── Etappen: der rote Faden vom ersten Podest bis zur Legende ── */
// Name, Kapitel, Text, Prämie, Bedingung. e: p Platz im Rennen, gross Meisterschaft, auf Aufstieg, ti Gesamtsieg
const KAPITEL = ['Nachwuchs', 'Aufsteiger', 'Weltspitze', 'Legende'];
const siege = () => Object.values(car().sg).reduce((a, x) => a + x, 0),
  siegArten = () => ORD.filter((k) => car().sg[k]).length;
const ETAPPE = [
  ['pod', 0, 'Erstes Podest', 150, (c, e) => e.p < 3],
  ['sieg', 0, 'Erster Sieg', 200, (c, e) => e.p === 0],
  ['med', 0, 'Medaille bei einer Meisterschaft', 300, (c, e) => e.gross && e.p < 3],
  ['auf1', 0, 'Aufstieg in den Europacup', 400, (c, e) => e.auf === 1 || c.l > 0],
  ['podE', 1, 'Podest im Europacup', 400, (c, e) => c.l > 0 && e.p < 3],
  ['siegE', 1, 'Sieg im Europacup', 600, (c, e) => c.l > 0 && e.p === 0],
  ['drei', 1, 'Siege in drei Disziplinen', 800, () => siegArten() > 2],
  ['auf2', 1, 'Aufstieg in den Weltcup', 1200, (c, e) => e.auf === 2 || c.l > 1],
  ['podW', 2, 'Podest im Weltcup', 1200, (c, e) => c.l > 1 && e.p < 3],
  ['siegW', 2, 'Sieg im Weltcup', 2000, (c, e) => c.l > 1 && e.p === 0],
  ['wm', 2, 'Gold bei der Weltmeisterschaft', 3000, (c, e) => c.l > 1 && e.gross && e.p === 0],
  ['titel', 2, 'Gesamtsieg im Weltcup', 4000, (c, e) => e.ti || c.tit > 0],
  ['alle', 3, 'Siege in allen sechs Disziplinen', 2500, () => siegArten() >= ORD.length],
  ['ruf', 3, 'Bekanntheit 80', 2500, (c) => c.ruf >= 80],
  ['fuenfzig', 3, '50 Siege', 3000, () => siege() >= 50],
  ['titel3', 3, 'Dreimal Weltcupsieger', 5000, (c, e) => c.tit + (e.ti ? 1 : 0) > 2],
];
// Zuerst, was zur eigenen Liga passt, dann der Rest
const naechste = () => ETAPPE.find(([k, i]) => !car().et[k] && i >= car().l) || ETAPPE.find(([k]) => !car().et[k]);
// Hakt ab, was geschafft ist, und liefert den Text dazu
function etappen(e) {
  const c = car();
  return ETAPPE.filter(([k, , , , ok]) => !c.et[k] && ok(c, e))
    .map(([k, , n, g]) => {
      c.et[k] = c.sai;
      buche(`Etappe: ${n}`, g);
      return ` Etappe geschafft: ${n}, +${TA(g)}!`;
    })
    .join('');
}
const seitePlan = () => {
  const c = car(),
    n = naechste();
  return `<div class="bev" data-r="plan"><div class="kopf"><h3>Karriereplan</h3><small>${n ? `Nächste Etappe: ${n[2]}` : 'Alles erreicht. Du bist eine Legende.'}</small><button data-c="neu">Neu starten</button><button data-t="chronik">Chronik</button></div><div class="pl">${KAPITEL.map(
    (t, i) =>
      `<div><h4>${t}</h4>${ETAPPE.filter((x) => x[1] === i)
        .map(
          (x) =>
            `<p class="${c.et[x[0]] ? 'ok' : x === n ? 'on' : ''}">${x[2]}<small>${c.et[x[0]] ? 'Geschafft' : `${TA(x[3])} Taler${{ drei: ` · ${siegArten()} von 3`, alle: ` · ${siegArten()} von ${ORD.length}`, fuenfzig: ` · ${siege()} von 50`, ruf: ` · jetzt ${Math.round(c.ruf)}`, titel3: ` · ${c.tit} von 3` }[x[0]] || ''}`}</small></p>`,
        )
        .join('')}</div>`,
  ).join('')}</div></div>`;
};
/* ── Ruhmeshalle: abgeschlossene Karrieren ── */
const ruhmPunkte = (c) =>
  c.tit * 100 +
  c.med[0] * 40 +
  c.med[1] * 20 +
  c.med[2] * 10 +
  Object.keys(c.et).length * 15 +
  Object.values(c.sg).reduce((a, x) => a + x, 0) * 2;
// Rückfrage vor dem Neustart, erreichbar aus Einstellungen, Karriereplan und Chronik
let neuAusMenu = false;
function neustartFragen(ausMenu) {
  neuAusMenu = ausMenu;
  reiter = 'neustart';
  hub();
}
const seiteNeustart = () => {
  const c = car(),
    n = c.hist.length;
  return `<div class="bev" data-r="neustart"><h3>Karriere neu starten?</h3><p>Du fängst wieder mit 17 im Nachwuchscup an, mit 500 Talern und Leihmaterial.</p><div class="ch"><p><b>Das geht verloren</b>${LIGA[c.l]}, Saison ${c.sai}, ${TA(c.geld)} Taler, Können, Stärken, Ausrüstung, Team und Etappen</p><p><b>Das bleibt</b>Bestenlisten, Namen, Farben und Einstellungen. ${n ? `Diese Karriere kommt mit ${ruhmPunkte(c)} Punkten in die Ruhmeshalle.` : 'In die Ruhmeshalle kommt sie erst nach einer ganzen Saison.'}</p></div><div class="row"><button class="go" data-c="neuJa">Ja, neu starten</button><button data-c="neuNein">Abbrechen</button></div></div>`;
};
function karriereBeenden() {
  const c = car();
  if (c.hist.length) {
    (save.ruhm ??= []).push({ n: myName(), p: ruhmPunkte(c), s: c.hist.length, t: c.tit, g: c.med[0] });
    save.ruhm.sort((a, b) => b.p - a.p);
    save.ruhm.length = Math.min(save.ruhm.length, 5);
  }
  save.car = null;
  neu();
}
/* ── Saisonwechsel ── */
const saisonPlatz = () => stand().findIndex((x) => x.me),
  // Die ersten drei steigen auf, der Letzte ab
  ligaNach = (p) => {
    const l = car().l;
    return p < 3 && l < 2 ? l + 1 : p > 6 && l > 0 ? l - 1 : l;
  };
function saisonWechsel() {
  const c = car(),
    p = saisonPlatz();
  if (p === 0 && c.l === 2) c.tit++;
  neu(ligaNach(p), c);
}
