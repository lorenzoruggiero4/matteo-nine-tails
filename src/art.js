// Oggetti, effetti e boss: tutto disegnato via codice (nessun asset di terzi).
export const INK = '#1a0f1f', TAU = Math.PI * 2;
export const FONT = '"Dela Gothic One", sans-serif';

export function make(scene, key, w, h, s, fn) {
  const cv = document.createElement('canvas'); cv.width = Math.ceil(w * s); cv.height = Math.ceil(h * s);
  const c = cv.getContext('2d'); c.scale(s, s); c.lineJoin = c.lineCap = 'round'; fn(c, w, h);
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, cv);
}
export const P = (c, d, fill, ink = 0, inkCol = INK) => { const p = new Path2D(d); if (ink) { c.strokeStyle = inkCol; c.lineWidth = ink; c.stroke(p); } if (fill) { c.fillStyle = fill; c.fill(p); } return p; };
export const grad = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((q, i) => Array.isArray(q) ? g.addColorStop(q[0], q[1]) : g.addColorStop(i / (st.length - 1), q)); return g; };
const rad = (c, x, y, r, ...st) => { const g = c.createRadialGradient(x, y, 0, x, y, r); st.forEach((q) => g.addColorStop(q[0], q[1])); return g; };
const ell = (c, x, y, rx, ry, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = f; c.fill(); };

function evilEyes(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  P(c, 'M-13 -5 L-2 0 Q-3 7 -8 7 Q-14 6 -13 -5Z', '#fff', 2.6); P(c, 'M13 -5 L2 0 Q3 7 8 7 Q14 6 13 -5Z', '#fff', 2.6);
  ell(c, -6, 3, 2.2, 2.8, '#d0103a'); ell(c, 6, 3, 2.2, 2.8, '#d0103a');
  c.restore();
}
function skull(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); ell(c, 0, -1, 7, 6.4, '#fff'); c.fillStyle = '#fff'; c.fillRect(-4, 3, 8, 5);
  ell(c, -2.7, -.6, 1.8, 2, '#12357a'); ell(c, 2.7, -.6, 1.8, 2, '#12357a'); c.fillStyle = '#12357a'; c.fillRect(-1.6, 5, 1, 3); c.fillRect(.8, 5, 1, 3); c.restore();
}
function waterBottle(c, x, y) { // origine in basso al centro, 44x94
  c.save(); c.translate(x, y);
  const d = 'M-19 -3 Q-20 0 -16 0 H16 Q20 0 19 -3 L18 -26 Q15 -31 18 -36 L19 -58 Q18 -70 8 -76 V-84 H-8 V-76 Q-18 -70 -19 -58 L-18 -36 Q-15 -31 -18 -26Z';
  const p = P(c, d, grad(c, -20, 0, 20, 0, '#4fb4ff', '#c9f1ff', '#7fd3ff', '#2a86e6'), 6);
  c.save(); c.clip(p); c.fillStyle = 'rgba(20,90,220,.35)'; c.fillRect(-22, -64, 44, 70);
  c.fillStyle = '#1b57c8'; c.fillRect(-22, -33, 44, 22); c.fillStyle = '#fff'; c.fillRect(-22, -34, 44, 2.4); c.fillRect(-22, -12, 44, 2.4);
  c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-14, -66, 4, 60); c.restore();
  skull(c, 0, -23, .95); evilEyes(c, 0, -52, 1.05);
  c.fillStyle = INK; c.beginPath(); c.roundRect(-12, -95, 24, 14, 4); c.fill(); c.fillStyle = '#ff3d6e'; c.beginPath(); c.roundRect(-9.5, -92.5, 19, 9.5, 2.5); c.fill();
  c.restore();
}
function jug(c, face = true) { // boccione, origine in basso, 92x122
  const p = P(c, 'M-42 -6 Q-42 0 -36 0 H36 Q42 0 42 -6 V-74 Q42 -92 16 -98 V-112 H-16 V-98 Q-42 -92 -42 -74Z', grad(c, -42, 0, 42, 0, '#2f8ff0', '#b9ecff', '#62bdfb', '#1a63c9'), 7);
  c.save(); c.clip(p); c.fillStyle = 'rgba(20,80,210,.35)'; c.fillRect(-50, -80, 100, 90);
  for (const y of [-26, -52]) { c.fillStyle = 'rgba(10,50,150,.4)'; c.fillRect(-50, y, 100, 5); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-50, y + 5, 100, 2); }
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.roundRect(-34, -82, 7, 74, 4); c.fill(); c.restore();
  if (face) { evilEyes(c, 0, -66, 1.7); P(c, 'M-20 -40 Q0 -30 20 -40 L15 -28 L9 -34 L4 -25 L-2 -33 L-8 -26 L-13 -34Z', '#fff', 3); }
  c.fillStyle = INK; c.beginPath(); c.roundRect(-20, -124, 40, 18, 5); c.fill(); c.fillStyle = '#ff3d6e'; c.beginPath(); c.roundRect(-17, -121, 34, 12, 3); c.fill();
}
export function tequilaBottle(c, s = 1) { // origine al centro, ~46x100: squadrata come quella della leggenda
  c.save(); c.scale(s, s);
  const p = P(c, 'M-22 44 Q-22 48 -18 48 H18 Q22 48 22 44 V-8 Q22 -20 8 -24 V-44 H-8 V-24 Q-22 -20 -22 -8Z', grad(c, -22, -20, 22, 48, '#fffbe0', '#ffe27a', '#ffb52e', '#ff8a1c'), 6);
  c.save(); c.clip(p); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-17, -14, 4.5, 58); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-9, -14, 2.5, 58); c.restore();
  c.fillStyle = INK; c.beginPath(); c.roundRect(-16, 0, 32, 32, 3); c.fill(); c.fillStyle = '#fff8e0'; c.beginPath(); c.roundRect(-14, 2, 28, 28, 2); c.fill();
  for (let i = -3; i <= 3; i++) { c.save(); c.translate(0, 26); c.rotate(i * .36); P(c, 'M-2.6 0 L0 -20 L2.6 0Z', i % 2 ? '#0f8a5f' : '#19b57b'); c.restore(); }
  c.fillStyle = '#57c8c0'; c.save(); c.rotate(.12); c.fillRect(-4, -34, 7, 26); c.restore();
  c.fillStyle = INK; c.beginPath(); c.roundRect(-11, -58, 22, 17, 4); c.fill(); c.fillStyle = '#dfe6f0'; c.beginPath(); c.roundRect(-8.5, -55.5, 17, 12, 2.5); c.fill();
  c.restore();
}

// Contorno bianco + bordo scuro: gli ostacoli devono staccare da qualunque fondale
export const PAD = 20;
export function outline(scene, key) {
  const src = scene.textures.get(key).getSourceImage(), w = src.width + PAD * 2, h = src.height + PAD * 2, mk = () => { const q = document.createElement('canvas'); q.width = w; q.height = h; return q; };
  const cv = mk(), c = cv.getContext('2d');
  for (const [r, col] of [[17, INK], [12, '#ffffff']]) { const t = mk(), x = t.getContext('2d'); for (let a = 0; a < 28; a++) x.drawImage(src, PAD + Math.cos(a / 28 * TAU) * r, PAD + Math.sin(a / 28 * TAU) * r); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, w, h); c.drawImage(t, 0, 0); }
  c.drawImage(src, PAD, PAD); scene.textures.remove(key); scene.textures.addCanvas(key, cv);
}

export function bakeItems(scene) {
  const S = 2;
  make(scene, 'bottle', 60, 108, S, (c) => waterBottle(c, 30, 103));
  make(scene, 'pack', 124, 108, S, (c) => {
    waterBottle(c, 42, 98); waterBottle(c, 82, 98); waterBottle(c, 24, 103); waterBottle(c, 62, 103); waterBottle(c, 100, 103);
    P(c, 'M4 60 Q62 70 120 60 V104 H4Z', 'rgba(210,240,255,.28)'); P(c, 'M4 70 Q62 80 120 70', null, 3, 'rgba(255,255,255,.7)');
  });
  make(scene, 'jug', 104, 136, S, (c) => { c.translate(52, 131); jug(c); });
  make(scene, 'tower', 110, 226, S, (c) => { c.translate(55, 221); jug(c); c.translate(0, -118); c.scale(.82, .82); waterBottle(c, -22, 4); waterBottle(c, 22, 4); });
  make(scene, 'roll', 112, 112, S, (c) => {
    c.translate(56, 56); ell(c, 0, 0, 52, 52, INK); ell(c, 0, 0, 48, 48, rad(c, -14, -14, 66, [0, '#d8f6ff'], [.5, '#5bb8fb'], [1, '#1a5cc4']));
    c.strokeStyle = 'rgba(10,50,150,.45)'; c.lineWidth = 5; for (const r of [38, 27]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
    evilEyes(c, 0, -10, 1.6); P(c, 'M-20 14 Q0 26 20 14 L14 28 L8 21 L2 31 L-4 22 L-10 29Z', '#fff', 3);
  });
  for (let f = 0; f < 2; f++) make(scene, 'fly' + f, 150, 110, S, (c) => {
    c.translate(75, 58);
    for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.rotate(f ? .5 : -.35); P(c, 'M14 0 Q34 -34 68 -30 Q58 -18 62 -4 Q50 -8 46 6 Q36 -2 30 12 Q22 8 14 14Z', '#5a2bb5', 6); P(c, 'M16 2 Q34 -24 60 -26 Q44 -12 40 0 Q30 -2 16 10Z', '#8d5bff'); c.restore(); }
    c.rotate(-.12); c.translate(0, 40); c.scale(.86, .86); waterBottle(c, 0, 4);
  });
  make(scene, 'wave', 190, 180, S, (c) => {
    const p = P(c, 'M6 176 Q10 90 52 50 Q90 14 134 34 Q104 34 98 62 Q92 88 124 86 Q150 84 146 62 Q176 90 170 130 Q168 160 186 176Z', grad(c, 0, 20, 0, 176, '#e9fbff', '#58c4ff', '#1b62d8', '#132f8f'), 8);
    c.save(); c.clip(p); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 5; for (const o of [0, 18, 36]) { c.beginPath(); c.moveTo(24 + o, 176); c.quadraticCurveTo(30 + o, 100, 74 + o * .7, 62 + o); c.stroke(); } c.restore();
    evilEyes(c, 96, 122, 2);
  });
  make(scene, 'wine', 52, 70, S, (c) => {
    c.translate(26, 35); P(c, 'M-15 -28 H15 Q19 2 2.5 6 V24 H12 V29 H-12 V24 H-2.5 V6 Q-19 2 -15 -28Z', 'rgba(255,255,255,.85)', 6);
    P(c, 'M-14.5 -14 Q-7 -18 0 -14 Q7 -10 14.8 -14 Q15 1 0 3 Q-15 1 -14.5 -14Z', grad(c, 0, -16, 0, 4, '#ff3c6c', '#8d0c3c')); P(c, 'M-10 -23 Q-11 -8 -6 -2', null, 3, 'rgba(255,255,255,.9)');
  });
  make(scene, 'whisky', 64, 82, S, (c) => {
    c.translate(32, 47); const p = P(c, 'M-22 -24 H22 L18 26 Q18 28 15 28 H-15 Q-18 28 -18 26Z', 'rgba(255,255,255,.8)', 6);
    c.save(); c.clip(p); c.fillStyle = grad(c, 0, -10, 0, 24, '#ffc04a', '#d9640f'); c.fillRect(-24, -9, 48, 31); c.save(); c.rotate(.3); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-10, -14, 15, 15); c.restore(); c.save(); c.rotate(-.25); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, 0, 13, 13); c.restore(); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(-16, -22, 4, 44); c.restore();
    P(c, 'M8 -34 q-6 -7 -11 -1 q-4 6 11 14 q14 -9 10 -15 q-5 -6 -10 2Z', '#ff3b5c', 4);
  });
  make(scene, 'tequila', 80, 128, S, (c) => { c.translate(40, 68); tequilaBottle(c); });
  for (const k of ['bottle', 'pack', 'jug', 'tower', 'roll', 'fly0', 'fly1', 'wave']) outline(scene, k);
}

export function bakeFx(scene) {
  make(scene, 'glow', 128, 128, 1, (c) => { c.fillStyle = rad(c, 64, 64, 64, [0, 'rgba(255,255,255,1)'], [.25, 'rgba(255,255,255,.55)'], [.6, 'rgba(255,255,255,.14)'], [1, 'rgba(255,255,255,0)']); c.fillRect(0, 0, 128, 128); });
  make(scene, 'dot', 24, 24, 1, (c) => ell(c, 12, 12, 10, 10, '#fff'));
  make(scene, 'spark', 48, 48, 1, (c) => { c.translate(24, 24); P(c, 'M0 -23 Q2 -2 23 0 Q2 2 0 23 Q-2 2 -23 0 Q-2 -2 0 -23Z', '#fff'); });
  make(scene, 'ring', 256, 256, 1, (c) => { c.strokeStyle = '#fff'; c.lineWidth = 12; c.beginPath(); c.arc(128, 128, 116, 0, TAU); c.stroke(); c.globalAlpha = .3; c.lineWidth = 26; c.beginPath(); c.arc(128, 128, 106, 0, TAU); c.stroke(); });
  make(scene, 'petal', 26, 20, 1, (c) => P(c, 'M2 10 Q8 -2 20 4 L17 10 L23 14 Q10 22 2 10Z', '#fff'));
  make(scene, 'leaf', 28, 28, 1, (c) => { c.translate(14, 14); for (let i = -2; i <= 2; i++) { c.save(); c.rotate(i * .7); P(c, 'M-4 2 L0 -13 L4 2Z', '#fff'); c.restore(); } c.fillStyle = '#fff'; c.fillRect(-1, 0, 2, 12); });
  make(scene, 'flame', 48, 64, 1, (c) => P(c, 'M24 2 Q30 18 40 30 Q50 52 24 62 Q-2 52 9 32 Q14 34 16 28 Q18 14 24 2Z', rad(c, 24, 46, 44, [0, '#fff'], [.5, 'rgba(255,255,255,.8)'], [1, 'rgba(255,255,255,.1)'])));
  make(scene, 'smoke', 96, 96, 1, (c) => { for (const [x, y, r] of [[48, 48, 46], [36, 40, 30], [60, 56, 30]]) { c.fillStyle = rad(c, x, y, r, [0, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']); c.fillRect(0, 0, 96, 96); } });
  make(scene, 'streak', 256, 8, 1, (c) => { c.fillStyle = grad(c, 0, 0, 256, 0, 'rgba(255,255,255,0)', '#fff', 'rgba(255,255,255,0)'); c.fillRect(0, 2, 256, 4); });
  make(scene, 'shard', 40, 40, 1, (c) => P(c, 'M4 8 L30 2 L38 26 L16 38Z', '#fff', 3));
  make(scene, 'beam', 128, 16, 1, (c) => { c.fillStyle = grad(c, 0, 0, 128, 0, [0, 'rgba(255,255,255,0)'], [.35, 'rgba(255,255,255,.7)'], [.5, '#fff'], [.65, 'rgba(255,255,255,.7)'], [1, 'rgba(255,255,255,0)']); c.fillRect(0, 0, 128, 16); });
  make(scene, 'shadow', 128, 32, 1, (c) => { c.scale(1, .25); c.fillStyle = rad(c, 64, 64, 62, [0, 'rgba(10,0,20,.6)'], [.6, 'rgba(10,0,20,.4)'], [1, 'rgba(10,0,20,0)']); c.fillRect(0, 0, 128, 128); });
  make(scene, 'blast', 220, 240, 1.5, (c) => {
    P(c, 'M40 8 Q216 20 212 120 Q216 220 40 232 Q140 190 140 120 Q140 50 40 8Z', grad(c, 40, 0, 215, 0, 'rgba(255,120,20,0)', '#ff8a1c', '#ffe27a', '#ffffff'));
    P(c, 'M70 40 Q168 60 166 120 Q168 180 70 200 Q118 170 118 120 Q118 70 70 40Z', 'rgba(255,255,255,.55)');
  });
  const tail = (key, a, b, d, e) => make(scene, key, 512, 120, 1, (c) => {
    const body = 'M0 52 C60 40 120 34 200 22 C260 10 320 2 372 10 C350 14 360 18 384 20 C420 14 440 22 452 28 C436 30 440 34 456 38 C480 42 500 52 511 62 C490 60 480 66 470 72 C478 74 480 78 476 84 C456 82 440 90 426 94 C430 98 424 104 416 106 C392 100 370 112 340 112 C260 110 180 94 110 78 C60 70 20 70 0 68Z';
    const p = P(c, body, grad(c, 0, 0, 512, 0, [0, a], [.45, b], [.72, d], [1, e]));
    c.save(); c.clip(p); c.globalAlpha = .45; c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(30, 54); c.bezierCurveTo(160, 40, 280, 20, 420, 40); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(180, 70); c.bezierCurveTo(280, 80, 360, 70, 460, 62); c.stroke();
    c.globalAlpha = .3; c.fillStyle = INK; c.beginPath(); c.moveTo(0, 70); c.bezierCurveTo(150, 74, 260, 100, 430, 92); c.lineTo(430, 130); c.lineTo(0, 130); c.fill(); c.restore();
  });
  tail('tailFox', '#3a1a8f', '#7a35e8', '#d35cff', '#fff0ff');
  tail('tailGold', '#ff5a12', '#ff9a1f', '#ffd84a', '#fffbe0');
  tail('tailFesta', '#7a1f6a', '#e255aa', '#ffb03a', '#fff3c0');
  tail('tailEmber', '#d8321a', '#ff6a1f', '#ffb03a', '#fff0b0');
  make(scene, 'warn', 90, 90, 2, (c) => { P(c, 'M45 8 L84 78 H6Z', '#ffd23e', 8); c.fillStyle = INK; c.beginPath(); c.roundRect(40, 30, 10, 26, 4); c.fill(); ell(c, 45, 66, 5.4, 5.4, INK); });
}

const RUNES = '一二三四五六七八九';
export function bakeBoss(scene) {
  // Il Sigillo: base e nove simboli separati, così si accendono uno a uno
  make(scene, 'seal', 640, 640, 1.2, (c) => {
    c.translate(320, 320); c.strokeStyle = '#fff'; c.fillStyle = '#fff';
    for (const [r, w] of [[306, 7], [290, 2], [214, 4], [200, 2], [112, 5]]) { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
    c.lineWidth = 3; for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = 0; i < 3; i++) { const a = (i * 3 + k) / 9 * TAU - TAU / 4; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 200, Math.sin(a) * 200); } c.closePath(); c.stroke(); }
    for (let i = 0; i < 72; i++) { c.save(); c.rotate(i / 72 * TAU); c.fillRect(-1.2, -289, 2.4, i % 8 ? 7 : 16); c.restore(); }
    c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(0, 0, 108, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over';
    c.font = `150px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('封', 0, 6);
  });
  [...RUNES].forEach((r, i) => make(scene, 'rune' + i, 96, 96, 1.4, (c) => {
    c.beginPath(); c.arc(48, 48, 36, 0, TAU); c.fillStyle = 'rgba(20,5,30,.75)'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#fff'; c.font = `40px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(r, 48, 50);
  }));
  // Maschera della Volpe (kitsune): laccata bianca, segni vermigli
  const both = (c, fn) => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); fn(s); c.restore(); } };
  make(scene, 'foxMask', 440, 440, 1.4, (c) => {
    c.translate(220, 236);
    both(c, () => { // ciuffi di fuoco e orecchie
      P(c, 'M80 -60 L196 -96 L150 -34 L208 -18 L148 24 L186 66 L110 74Z', '#4b1fa3', 10); P(c, 'M90 -50 L170 -78 L128 -26 L176 -8 L124 26 L150 58 L100 64Z', '#8a3df0');
      P(c, 'M30 -110 Q70 -200 134 -224 Q158 -150 128 -62Z', '#f7f1ff', 11); P(c, 'M62 -106 Q88 -164 124 -188 Q132 -136 112 -78Z', '#d3203f');
    });
    const head = 'M0 -132 Q70 -138 116 -84 Q148 -36 128 18 Q112 50 82 62 Q62 90 46 128 Q30 156 0 158 Q-30 156 -46 128 Q-62 90 -82 62 Q-112 50 -128 18 Q-148 -36 -116 -84 Q-70 -138 0 -132Z';
    const p = P(c, head, grad(c, 0, -140, 0, 160, '#ffffff', '#f4eaff', '#cbb4ec'), 12);
    c.save(); c.clip(p); both(c, () => { P(c, 'M150 -60 Q100 10 60 70 Q50 110 40 170 L160 170Z', 'rgba(110,60,190,.28)'); }); c.restore();
    both(c, () => {
      P(c, 'M10 -124 Q34 -100 22 -58 Q14 -80 4 -92Z', '#d3203f'); P(c, 'M44 -112 Q74 -98 84 -66 Q64 -84 42 -90Z', '#d3203f');
      P(c, 'M22 8 Q46 -48 108 -52 Q100 -8 62 14 Q40 22 22 8Z', INK);
      P(c, 'M108 -52 Q132 -66 140 -88 Q146 -50 118 -30Z', '#d3203f', 4);
      P(c, 'M72 26 Q100 24 122 2', null, 7, '#d3203f'); P(c, 'M70 42 Q92 44 110 26', null, 6, '#d3203f'); P(c, 'M62 58 Q78 62 92 52', null, 5, '#d3203f');
    });
    P(c, 'M0 66 Q22 66 26 78 Q14 98 0 100 Q-14 98 -26 78 Q-22 66 0 66Z', INK); P(c, 'M-12 74 Q0 70 10 74', null, 4, 'rgba(255,255,255,.7)');
    P(c, 'M0 100 V116 M0 116 Q-24 136 -46 116 M0 116 Q24 136 46 116', null, 6, INK);
    P(c, 'M0 -122 L12 -98 L0 -70 L-12 -98Z', '#ffc62e', 4);
  });
  make(scene, 'foxJaw', 160, 120, 1.4, (c) => { c.translate(80, 10);
    P(c, 'M-52 0 Q-40 96 0 100 Q40 96 52 0Z', '#e6d6fa', 11); P(c, 'M-40 0 Q-30 74 0 78 Q30 74 40 0Z', '#5a0c24'); P(c, 'M-18 60 Q0 34 18 60 Q0 80 -18 60Z', '#ff5a78');
    for (const x of [-34, -18, 18, 34]) P(c, `M${x - 7} 78 L${x} ${Math.abs(x) > 20 ? 34 : 50} L${x + 7} 78Z`, '#fff', 2); });
  make(scene, 'foxEye', 110, 80, 1.4, (c) => { c.translate(55, 40); P(c, 'M-40 26 Q-16 -26 42 -30 Q34 10 0 28 Q-22 34 -40 26Z', grad(c, 0, -30, 0, 30, '#fff7a8', '#ffb400', '#ff3c00')); P(c, 'M2 -22 Q10 0 0 26 Q-8 2 2 -22Z', '#2a0400'); });
  const cracks = ['M-60 -120 L-44 -86 L-66 -60 L-48 -30', 'M90 -70 L70 -40 L96 -10 L74 20 L88 44 M70 -40 L44 -30', 'M-10 -60 L10 -30 L-12 0 L12 30 L-4 60 M10 -30 L40 -40 M-12 0 L-46 12 L-60 44 M12 30 L40 60 L30 100'];
  for (let i = 0; i < 3; i++) make(scene, 'crack' + i, 440, 440, 1.4, (c) => { c.translate(220, 236); for (let k = 0; k <= i; k++) { P(c, cracks[k], null, 9, INK); P(c, cracks[k], null, 4, '#ff9a2e'); } });
  make(scene, 'foxPaw', 130, 130, 1.4, (c) => { c.translate(65, 64); P(c, 'M-52 -28 L-44 -54 L-30 -42 L-18 -60 L-4 -46 L12 -60 L22 -44 L42 -54 L48 -24Z', '#7a35e8', 9); P(c, 'M-44 -40 Q0 -56 40 -36 Q60 0 50 36 L34 52 L28 36 L12 52 L4 38 L-12 52 L-20 36 L-36 48 L-46 24Z', '#f7f1ff', 10); P(c, 'M-40 -20 Q0 -34 44 -14', null, 7, '#d3203f'); P(c, 'M34 52 L28 34 L22 46Z M12 52 L4 36 L-2 48Z M-12 52 L-20 34 L-26 44Z', '#ffc62e', 3); });
}
