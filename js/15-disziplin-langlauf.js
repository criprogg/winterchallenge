/* Langlauf: Rhythmus und Kräfte einteilen */
EV.langlauf = {
  ...EV.biathlon,
  n: 'Langlauf',
  par: 97,
  L: 760,
  R: [],
  am: 0.13,
  sd: 33,
  desc: 'Finde den Takt und teile dir die Kraft ein. Bergauf wird der Takt schneller, bergab gehst du in die Hocke und der Puls erholt sich. Über Puls 184 werden die Beine schwer.',
  keys: [
    ['Links, Rechts …', 'Im Takt abwechseln: drücken, wenn die Nadel das grüne Feld erreicht'],
    ['Hoch', 'Bergab in die Hocke gehen'],
  ],
  pad: ['l', 'r', 'u'],
};
