/* Super-G: ein Lauf, weite Tore, viel Tempo, zwei Sprünge */
EV.superg = {
  ...PISTE,
  n: 'Super-G',
  par: 61,
  streu: 2.8,
  sp: [0.399, 0.701],
  desc: 'Ein Lauf, volles Tempo. Lange Schwünge von Tor zu Tor. Perfekte Tore hintereinander machen immer schneller. Verpasste Tore kosten immer mehr: 4, dann 7, dann je 10 Sekunden.',
  keys: [
    ['◀ ▶', 'Früh einlenken, die Schwünge sind lang'],
    ['Hocke', 'Nur zwischen den Toren: schneller, aber du drehst kaum'],
    ['Ideallinie', 'Knapp an der Innenstange vorbei, schon auf das nächste Tor ausgerichtet: Das gibt Schwung'],
    ['Landung', 'Hocke kurz vor dem Aufsetzen neu drücken'],
  ],
  L: 1800,
  ju: [610, 1290],
  sg: 0.35,
  // Abstand der Tore in Metern
  gs: 62,
  tor: 4.6,
  kratz: 0.075,
  ver: 6.5,
  strafe: [4, 7, 10],
  // Um so viel rücken die Gegner näher an die Sollzeit: je Stufe im Training, je Liga in der Karriere
  vor: [0.02, 0, 0],
  vorK: [0.005, -0.02, -0.01],
  hb: 19,
  nz: 21,
  wende: 0.8,
  mitte: 0.7,
  dk: [0.0026, 0.0015],
  himmel: 'gold',
  kv: (d) => 34 * Math.sin(d / 118 + vp()) + 14 * Math.sin(d / 61 + 1 + vp() * 2),
};
