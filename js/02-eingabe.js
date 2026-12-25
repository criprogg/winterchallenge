/* ───────── Eingabe ───────── */
const K = { l: 0, r: 0, u: 0, d: 0, a: 0 },
  P = {}; // K: gehalten, P: gerade gedrückt
const MAP = {
  ArrowLeft: 'l',
  KeyA: 'l',
  ArrowRight: 'r',
  KeyD: 'r',
  ArrowUp: 'u',
  KeyW: 'u',
  ArrowDown: 'd',
  KeyS: 'd',
  Space: 'a',
  Enter: 'a',
};
const press = (k) => {
    if (!K[k]) P[k] = 1;
    K[k] = 1;
  },
  rel = (k) => (K[k] = 0),
  // Einschlag je Richtungstaste, 0,35 bis 1: am inneren Rand sanft, außen voll
  ein = { l: 1, r: 1 };
let mdx = 0,
  mdy = 0;
addEventListener('keydown', (e) => {
  if (/INPUT|SELECT/.test(e.target.tagName)) return;
  if (mode === 'open' || mode === 'boot') {
    skip();
    return;
  }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (mode === 'replay') endReplay();
    else togglePause();
    return;
  }
  const k = MAP[e.code];
  if (!k || !playing()) return;
  e.preventDefault();
  if (!e.repeat) press(k);
});
addEventListener('keyup', (e) => {
  const k = MAP[e.code];
  if (k) rel(k);
});
// Tastatur und Gamepad lenken immer voll
addEventListener('keydown', (e) => MAP[e.code] && (ein.l = ein.r = 1));
addEventListener('blur', () => {
  for (const k in K) K[k] = 0;
  if (mode === 'run') togglePause();
});
document.querySelectorAll('#pad button').forEach((b) => {
  let on = null;
  // Wo der Daumen auf der Taste liegt, bestimmt die Stärke
  const kraft = (e) => {
    const k = on && on.dataset.k;
    if (k !== 'l' && k !== 'r') return;
    const r = on.getBoundingClientRect();
    ein[k] = clamp(0.35 + (0.95 * (k === 'l' ? r.right - e.clientX : e.clientX - r.left)) / (r.width || 1), 0.35, 1);
    on.style.setProperty('--k', ein[k]);
  };
  const set = (e) => {
    if (on === e) return;
    if (on) {
      on.classList.remove('dn');
      rel(on.dataset.k);
    }
    on = e;
    if (e) {
      e.classList.add('dn');
      press(e.dataset.k);
    }
  };
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      b.setPointerCapture(e.pointerId);
    } catch (_) {}
    set(b);
    kraft(e);
  });
  // Daumen darf zwischen Links und Rechts gleiten, ohne abzuheben
  b.addEventListener('pointermove', (e) => {
    if (!on || !/[lr]/.test(b.dataset.k)) return;
    kraft(e);
    if ($('pad').classList.contains('wide')) return;
    const t = document.elementFromPoint(e.clientX, e.clientY);
    if (t && t !== on && t.dataset && /^[lr]$/.test(t.dataset.k || '')) {
      set(t);
      kraft(e);
    }
  });
  for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(x, () => set(null));
});
let lp = null;
// Ziehen auf dem Bild: Startpunkt, aktueller Punkt, an = Finger liegt auf, los = gerade losgelassen
const zug = { x0: 0, y0: 0, x: 0, y: 0, an: 0, los: 0, id: -1, n: 0 };
addEventListener('pointermove', (e) => {
  if (zug.an && e.pointerId === zug.id) {
    zug.x = e.clientX;
    zug.y = e.clientY;
  }
});
for (const n of ['pointerup', 'pointercancel'])
  addEventListener(n, (e) => {
    if (!zug.an || e.pointerId !== zug.id) return;
    zug.an = 0;
    zug.los = n === 'pointerup' ? 1 : 0;
  });
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') {
    mdx += e.movementX;
    mdy += e.movementY;
  } else if (lp && lp.id === e.pointerId) {
    mdx += (e.clientX - lp.x) * 1.3 * save.reg.wisch;
    mdy += (e.clientY - lp.y) * 1.3 * save.reg.wisch;
    lp = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }
});
document.addEventListener('pointerdown', (e) => {
  if (e.target.id !== 'c') return;
  Object.assign(zug, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, an: 1, los: 0, id: e.pointerId, n: zug.n + 1 });
  if (e.pointerType === 'mouse') {
  } else {
    if (playing() && cur && cur.tippen) P.a = 1;
    lp = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }
});
addEventListener('pointerup', () => {
  if (mode === 'open' || mode === 'boot') setTimeout(skip, 0);
});
addEventListener('contextmenu', (e) => e.preventDefault());
const isTouch = matchMedia('(pointer:coarse)').matches;
if (isTouch) document.body.classList.add('touch');
const padWas = {};
function pollPad() {
  const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean);
  if (!g) return;
  const b = (i) => g.buttons[i] && g.buttons[i].pressed,
    s = {
      l: g.axes[0] < -0.35 || b(14),
      r: g.axes[0] > 0.35 || b(15),
      u: g.axes[1] < -0.45 || b(12) || b(7),
      d: g.axes[1] > 0.45 || b(13) || b(6),
      a: b(0),
    };
  for (const k in s) {
    if (s[k] && !padWas[k]) press(k);
    if (!s[k] && padWas[k]) rel(k);
    padWas[k] = s[k];
  }
}

/* Lenken durch Neigen. Die App liefert den Wert über Handy.neigung(), im Browser kommt er aus devicemotion.
   Gemessen wird die Beschleunigung entlang der Bildschirmbreite: rechte Seite tiefer = negativ */
const neig = { x: 0, da: 0 };
addEventListener('devicemotion', (e) => {
  const a = e.accelerationIncludingGravity;
  if (!a || a.x == null) return;
  const w = ((((screen.orientation && screen.orientation.angle) || 0) % 360) + 360) % 360;
  neig.x = w === 90 ? -a.y : w === 270 ? a.y : w === 180 ? -a.x : a.x;
  neig.da = 1;
});
const kannNeigen = () => !!(window.Handy || neig.da),
  neigtJetzt = () => !!(save.neig && cur && cur.neig && kannNeigen());
let nGlatt = 0;
function lenkNeigung(dt) {
  if (window.__bot || mode !== 'run') return;
  if (!neigtJetzt()) {
    // Tasten: Der Regler bestimmt, wie stark der Einschlag ist
    if (cur.neig) for (const k of ['l', 'r']) if (K[k]) K[k] = Math.min(1, save.reg.lenk * ein[k]);
    return;
  }
  const t = clamp(-(window.Handy ? Handy.neigung() : neig.x) / 9.81, -1, 1);
  nGlatt = mix(nGlatt, t, 1 - Math.exp(-22 * dt));
  // Kleine Ruhezone, danach feinfühlig, voller Einschlag bei rund 22 Grad
  const s = Math.sign(nGlatt) * Math.pow(clamp(((Math.abs(nGlatt) - 0.025) * save.reg.neig) / 0.35, 0, 1), 1.2);
  K.r = Math.max(0, s);
  K.l = Math.max(0, -s);
}
