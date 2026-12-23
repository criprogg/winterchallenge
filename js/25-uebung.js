/* ───────── Übungen: jede Disziplin in etwa 20 Sekunden lernen ───────── */
// Ein Schritt: t Text, ok(E) erfüllt?, h so viele Sekunden lang, neu(E) verpatzt, vor(E) Vorbereitung,
// k Taste, die blinkt, g Geste: tipp, seite, hoch, zieh, reib, halt
let uI = 0,
  uH = 0,
  uVor = false,
  uNeu = false,
  uFertig = 0;
const uLenk = [
    { t: () => (neigtJetzt() ? 'Kippe das Handy nach links' : 'Halte „Links“'), ok: () => K.l > 0.25, h: 0.35, k: 'l' },
    { t: () => (neigtJetzt() ? 'Kippe das Handy nach rechts' : 'Halte „Rechts“'), ok: () => K.r > 0.25, h: 0.35, k: 'r' },
    { t: 'Halte „Hocke“: Du wirst schneller', ok: () => K.u, h: 0.5, k: 'u' },
  ],
  uRinne = [
    {
      t: 'Tippe, sobald die Nadel im grünen Feld ist',
      g: 'tipp',
      ok: (E) => E.au > 0.35,
      neu: (E) => E.ph === 'ride' || (E.au >= 0 && E.au <= 0.35),
    },
    {
      t: () =>
        neigtJetzt() ? 'Kippe das Handy und halte die Nadel im grünen Feld' : 'Lenke mit ◀ ▶ und halte die Nadel im grünen Feld',
      ok: (E) => E.ph === 'ride' && Math.abs(E.f - E.fr(E.s).i) < 0.3,
      h: 2.5,
    },
  ],
  uTor = [
    ...uLenk,
    { t: 'Fahre zwischen den Stangen durch', vor: (E) => (E.ub = E.gi - E.miss), ok: (E) => E.gi - E.miss > E.ub },
  ],
  uTrick = [
    { t: 'Tippe zum Losfahren', g: 'tipp', ok: (E) => E.ph !== 'start' },
    { t: 'Wische zur Seite, sobald die Nadel grün ist', g: 'seite', ok: (E) => E.ph === 'luft' && E.q > 0.45 },
  ];
const LEHRE = {
  abfahrt: uTor,
  alpin: uTor,
  skicross: [
    ...uLenk,
    { t: 'Gleich kommt eine Schanze: In der Luft übers Bild wischen', g: 'seite', ok: (E) => E.tr || E.trn },
    { t: 'Drehung fertig landen gibt Turbo', ok: (E) => E.turbo > 0 },
  ],
  bob: uRinne,
  rodel: uRinne,
  sprung: [
    { t: 'Tippe zum Losfahren', g: 'tipp', ok: (E) => E.ph !== 'sit' },
    {
      t: 'Tippe, sobald „Jetzt!“ erscheint',
      g: 'tipp',
      ok: (E) => E.ph === 'fly' && E.q > 0.5,
      neu: (E) => E.ph === 'fly' && E.q <= 0.5,
    },
    {
      t: 'Halte die Nadel mit ◀ ▶ in der Mitte',
      ok: (E) => E.ph === 'fly' && Math.abs(E.e) < 0.45,
      h: 1.1,
      neu: (E) => E.ph === 'out',
    },
    { t: 'Tippe, sobald „Landen“ erscheint', g: 'tipp', ok: (E) => E.tm >= 0, neu: (E) => E.ph === 'out' && E.tm < 0 },
  ],
  pipe: [
    ...uTrick,
    { t: 'Nächster Sprung: nach dem Wisch den Finger liegen lassen', g: 'halt', ok: (E) => E.grz > 0.2 },
    { t: 'Finger weg und sauber landen', vor: (E) => (E.ub = E.saub || 0), ok: (E) => (E.saub || 0) > E.ub },
  ],
  bigair: [
    ...uTrick,
    { t: 'Nochmal wischen: zweite Drehung', g: 'seite', ok: (E) => E.dr.length > 1, neu: (E) => E.ph === 'aus' },
    {
      t: 'Drehung fertig, dann sauber landen',
      vor: (E) => (E.ub = E.saub || 0),
      ok: (E) => (E.saub || 0) > E.ub,
      neu: (E) => E.ph === 'start',
    },
  ],
  curling: [
    { t: 'Wähle den Drall: ↺ oder ↻', vor: (E) => (E.gew = 0), ok: (E) => E.gew, k: 'l' },
    { t: 'Finger aufs Bild: seitlich zielen, runterziehen gibt Kraft', g: 'zieh', ok: (E) => E.kr > 0.25 },
    { t: 'Lass im grünen Bereich los', g: 'zieh', ok: (E) => E.ph === 'lauf' },
    { t: 'Reibe schnell übers Bild: Der Stein läuft weiter', g: 'reib', ok: (E) => E.w > 0.35, h: 0.4 },
  ],
  biathlon: [
    { t: 'Halte „Schneller“', ok: () => K.r > 0, h: 0.5, k: 'r' },
    { t: 'Halte „Ruhiger“: Der Puls sinkt', ok: () => K.l > 0, h: 0.5, k: 'l' },
    {
      t: 'Am Schießstand: wischen, bis der Punkt auf einer schwarzen Scheibe liegt',
      g: 'seite',
      vor: (E) => {
        E.d = E.R[E.stg] - 2;
        E.pu = 110;
      },
      ok: (E) => E.ph === 'shoot' && [0, 1, 2, 3, 4].some((i) => Math.hypot(E.cx * 50.4 - (i - 2) * 0.72, E.cy * 50.4) < 0.17),
      h: 0.12,
    },
    { t: 'Jetzt „Schuss“', k: 'a', ok: (E) => E.tg.some((r) => r.some((m) => m.hit)), neu: (E) => E.stg > 1 },
  ],
  penalty: [
    {
      t: 'Finger liegen lassen und seitlich ziehen: Du führst den Puck',
      g: 'seite',
      ok: (E) => E.wer === 'ich' && Math.abs(E.px) > 0.9,
    },
    { t: 'Schnell nach oben wischen: Schuss', g: 'hoch', ok: (E) => E.wer === 'ich' && E.ph === 'flug' },
    {
      t: 'Jetzt stehst du im Tor: Die Fanghand folgt dem Finger',
      g: 'seite',
      ok: (E) => E.wer === 'er' && Math.hypot(E.hx, E.hy - 0.7) > 0.3,
    },
    { t: 'Bring die Hand zum gelben Ring', ok: (E) => E.wer === 'er' && E.ph === 'nach' && !E.tor },
  ],
};
function uebStart() {
  uI = uH = uFertig = 0;
  uVor = uNeu = false;
  begin(1);
  uebZeig();
}
function uebZeig() {
  const an = ueb && (mode === 'run' || mode === 'count') && !uFertig,
    s = LEHRE[ekey] && LEHRE[ekey][uI];
  $('ub').hidden = !an || !s;
  for (const b of document.querySelectorAll('#pad .zeig')) b.classList.remove('zeig');
  if (!an || !s) return;
  $('uT').textContent = typeof s.t === 'function' ? s.t() : s.t;
  $('uP').innerHTML = LEHRE[ekey].map((_, i) => `<i class="${i < uI ? 'f' : i === uI ? 'j' : ''}"></i>`).join('');
  $('uF').className = s.g ? 'g-' + s.g : '';
  if (s.k && !(neigtJetzt() && /[lr]/.test(s.k))) document.querySelector(`#pad [data-k=${s.k}]`).classList.add('zeig');
}
// Je Bild nach der Physik
function uebStep(dt) {
  if (!ueb) return;
  if (uNeu) {
    uebStart();
    say('Nochmal von vorn', 1.2);
    return;
  }
  if (uFertig) {
    if ((uFertig -= dt) <= 0) {
      uFertig = 0;
      (save.geu ??= {})[ekey] = 1;
      store();
      ueb = 0;
      setWind(0);
      intro(ekey);
      $('iP').textContent = 'Übung geschafft! Jetzt gilt es. ' + $('iP').textContent;
    }
    return;
  }
  if (mode !== 'run') return;
  const s = LEHRE[ekey][uI];
  if (!uVor) {
    uVor = true;
    uH = 0;
    if (s.vor) s.vor(cur);
    uebZeig();
  }
  if (s.ok(cur)) uH += dt;
  if (uH >= (s.h || 0) && uH > 0) {
    tone(660 + uI * 110, 0.12, 0.16, 'triangle');
    buzz(25, 0.7);
    uI++;
    uVor = false;
    if (uI >= LEHRE[ekey].length) {
      uFertig = 1.8;
      uebZeig();
      say('Geschafft!', 1.6);
      $('msg').style.color = '#8dffb8';
      cheer();
    } else uebZeig();
  } else if (s.neu && s.neu(cur)) uNeu = true;
}
$('iUe').onclick = uebStart;
