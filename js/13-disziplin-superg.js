/* Super-G: ein Lauf, weite Tore, viel Tempo, zwei Sprünge */
EV.superg = {
  ...PISTE,
  n: 'Super-G',
  par: 61,
  streu: 1.6,
  sp: [0.399, 0.701],
  desc: 'Ein Lauf, volles Tempo. Lange Schwünge von Tor zu Tor. Wer die Hocke zu lange hält, kommt nicht mehr herum. Ein verpasstes Tor kostet vier Sekunden.',
  keys: [
    ['Links / Rechts', 'Früh einlenken, die Schwünge sind lang'],
    ['Hocke', 'Nur zwischen den Toren: schneller, aber du drehst kaum'],
    ['Bremse', 'Nur wenn es zu eng wird'],
  ],
  L: 1800,
  ju: [610, 1290],
  sg: 0.35,
  // Abstand der Tore in Metern
  gs: 62,
  tor: 4.6,
  ver: 6.5,
  strafe: 4,
  hb: 19,
  nz: 21,
  wende: 0.8,
  mitte: 0.7,
  dk: [0.0026, 0.0015],
  himmel: 'gold',
  kv: (d) => 34 * Math.sin(d / 118 + vp()) + 14 * Math.sin(d / 61 + 1 + vp() * 2),
};
