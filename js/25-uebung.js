/* ───────── Übungen: jede Disziplin in etwa 20 Sekunden lernen ───────── */
// Ein Schritt: t Text, ok(E) erfüllt?, h so viele Sekunden lang, neu(E) verpatzt, vor(E) Vorbereitung,
// k Taste, die blinkt, g Geste: tipp, seite, hoch, zieh, reib, halt
let uI = 0,
  uH = 0,
  uVor = false,
  uNeu = false,
  uFertig = 0;
const uLenk = [
    { t: () => (neigtJetzt() ? 'Kippe das Handy nach links' : 'Halte ◀'), ok: () => K.l > 0.12, h: 0.35, k: 'l' },
    { t: () => (neigtJetzt() ? 'Kippe das Handy nach rechts' : 'Halte ▶'), ok: () => K.r > 0.12, h: 0.35, k: 'r' },
    { t: 'Halte „Hocke“: Du wirst schneller', ok: () => K.u, h: 0.5, k: 'u' },
  ],
  uRinne = [
    {
      t: 'Viermal tippen, immer wenn die Nadel im grünen Feld ist',
      g: 'tipp',
      ok: (E) => E.tn > 3 && E.au > 0.45,
      neu: (E) => E.ph === 'ride' || (E.tn > 3 && E.au <= 0.45),
    },
    {
      t: () =>
        neigtJetzt() ? 'Kippe das Handy und halte die Nadel im grünen Feld' : 'Lenke mit ◀ ▶ und halte die Nadel im grünen Feld',
      ok: (E) => E.ph === 'ride' && Math.abs(E.f - E.fr(E.s).i) < 0.3,
      h: 2.5,
    },
  ];
const LEHRE = {
  skicross: [
    {
      t: 'Start: Tippe, wenn die Nadel ins grüne Feld kommt. Genau dann fällt das Tor',
      g: 'tipp',
      ok: (E) => E.weg && E.ab > 0.4,
      neu: (E) => E.weg && !(E.ab > 0.4),
    },
    ...uLenk,
    {
      t: 'Wellen schlucken: Hocke halten und bei den orangen Fahnen loslassen',
      ok: (E) => E.welle(E.d) && !K.u && E.fri > 0.4,
      h: 0.4,
    },
    { t: 'Im Sprung: Hocke loslassen und kurz vor der Landung neu drücken', vor: (E) => (E.ub = E.pl), ok: (E) => E.pl > E.ub },
  ],
  bob: uRinne,
  sprung: [
    { t: 'Tippe zum Losfahren', g: 'tipp', ok: (E) => E.ph !== 'sit' },
    {
      t: 'Tippe, wenn die Nadel im grünen Feld ist. Beim Üben in Zeitlupe',
      g: 'tipp',
      ok: (E) => E.ph === 'fly' && E.q > 0.5,
      neu: (E) => E.ph === 'fly' && E.q <= 0.5,
    },
    {
      t: 'Böen drücken dich weg: Halte die Nadel im grünen Feld. Der Pfeil zeigt, wohin du drückst',
      ok: (E) => E.ph === 'fly' && Math.abs(E.e) < 0.45,
      h: 1.1,
      neu: (E) => E.ph === 'out',
    },
    { t: 'Tippe, sobald „LANDEN: TIPPEN!“ erscheint', g: 'tipp', ok: (E) => E.tm >= 0, neu: (E) => E.ph === 'out' && E.tm < 0 },
  ],
  curling: [
    { t: 'Wähle den Drall: ↺ oder ↻', vor: (E) => (E.gew = 0), ok: (E) => E.gew, k: 'l' },
    { t: 'Finger aufs Bild: seitlich zielen, runterziehen gibt Kraft', g: 'zieh', ok: (E) => E.kr > 0.25 },
    { t: 'Lass im grünen Bereich los', g: 'zieh', ok: (E) => E.ph === 'lauf' },
    { t: 'Reibe schnell übers Bild: Der Stein läuft weiter', g: 'reib', ok: (E) => E.w > 0.35, h: 0.4 },
  ],
  superg: [
    ...uLenk,
    { t: 'Fahre zwischen den Stangen durch', vor: (E) => (E.ub = E.gi - E.miss), ok: (E) => E.gi - E.miss > E.ub },
  ],
  rodel: uRinne,
};
function uebStart() {
  uI = uH = uFertig = 0;
  uVor = uNeu = false;
  // Geübt wird immer am ersten Ort
  if (ORTE[ekey].indexOf(ven) > 0) ortSetzen(ekey, 0);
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
