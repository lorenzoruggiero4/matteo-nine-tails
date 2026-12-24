// Disegna Matteo in vettoriale su canvas e produce lo sprite sheet all'avvio.
import { lookFor } from './look.js?v=4';

export const INK = '#1a0f1f';
const TAU = Math.PI * 2;

export function path(c, pts, close = true) {
  // pts: [x,y] = retta, [cx,cy,x,y] = quadratica, 6 valori = bezier
  c.beginPath();
  pts.forEach((p, i) => {
    if (!i) c.moveTo(p[0], p[1]);
    else if (p.length === 2) c.lineTo(p[0], p[1]);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  });
  if (close) c.closePath();
}
export function shape(c, pts, fill, ink = 3) {
  path(c, pts);
  c.lineJoin = 'round';
  if (ink) { c.strokeStyle = INK; c.lineWidth = ink * 2; c.stroke(); }
  c.fillStyle = fill; c.fill();
}
export function clipped(c, pts, fn) { c.save(); path(c, pts); c.clip(); fn(); c.restore(); }
export function dot(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill();
}
export function line(c, pts, w, col, cap = 'round') {
  path(c, pts, false); c.lineCap = cap; c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke();
}

// ---------------------------------------------------------------- testa
// Origine al centro della testa, viso di tre quarti verso destra. ~72 unità di altezza.
export function drawHead(c, form = 0, expr = 'focus', t = 0) {
  const L = lookFor(form), sway = Math.sin(t * TAU) * 2.4;
  // cordino degli occhiali, dietro
  line(c, [[-22, -1], [-40 - sway, 14, -30 - sway, 34], [-24, 46, -12, 40]], 2.4, L.glasses);
  if (L.festa) { // cappuccio peloso, dietro
    const f = [[4, -50], [-14, -56, -26, -48], [-34, -46, -44 + sway, -42], [-40, -30, -46, -20], [-44, -8, -50 + sway, 4], [-42, 8, -42, 16], [-40, 26, -40 + sway, 38], [-26, 34, -16, 30], [6, 0]];
    shape(c, f, L.furShade);
  }
  if (L.mane) {
    // la chioma leggendaria (solo forma definitiva)
    const m = [[6, -44], [-14, -58, -34 + sway, -66], [-34, -52, -40, -46], [-54, -46, -68 + sway, -42], [-56, -30, -54, -22], [-68, -14, -78 + sway, -4], [-62, -2, -56, 4], [-66, 18, -72 + sway, 32], [-56, 28, -48, 28], [-48, 42, -46 + sway, 58], [-28, 44, -14, 20], [6, -10]];
    shape(c, m, L.maneShade);
    clipped(c, m, () => { for (const [x, y, ex, ey] of [[-20, -30, -40, -62], [-26, -22, -66, -38], [-28, -8, -74, -4], [-28, 6, -66, 28], [-24, 14, -44, 50]]) line(c, [[x, y], [(x + ex) / 2 - 4, (y + ey) / 2 - 4, ex, ey]], 9, L.maneCol); });
  }
  // cranio + viso
  const head = [[-25, 4], [-34, -8, -30, -24], [-24, -42, 0, -43], [22, -43, 28, -24], [31, -12, 29, 4], [28, 20, 20, 30], [13, 38, 4, 36], [-8, 33, -15, 20], [-18, 12, -20, 6]];
  shape(c, head, L.skin);
  clipped(c, head, () => {
    c.fillStyle = L.skinShade; c.globalAlpha = .75;
    path(c, [[-40, -40], [-26, -26, -18, 0], [-14, 18, 4, 26], [16, 30, 20, 40], [-40, 40]]); c.fill(); c.globalAlpha = 1;
    dot(c, 6, -31, 11, 5, 'rgba(255,255,255,.3)', -.12);            // riflesso sulla fronte
    // rasatura: attaccatura alta e stempiata
    const cap = [[-40, 2], [-40, -50], [32, -50], [27, -34], [22, -39, 16, -35], [8, -40, -1, -34], [-3, -25, -9, -23], [-13, -16, -12, -8], [-12, 2, -15, 7], [-22, 6, -24, 2]];
    c.fillStyle = L.hair; c.globalAlpha = L.mane ? 1 : .8; path(c, cap); c.fill();
    c.globalAlpha = .5; line(c, [[-26, -14], [-26, -32, -8, -38], [2, -41, 12, -40]], 3, '#8a7268'); c.globalAlpha = 1;
    // barba piena, baffi compresi, più alta sulle basette
    const beard = [[-17, -2], [-11, 0, -10, 8], [-7, 15, 1, 14.5], [6, 11.6, 13, 12.6], [20, 11.4, 24, 14], [28, 11, 32, 1], [34, 44], [-24, 44], [-22, 6]];
    c.fillStyle = L.beard; path(c, beard); c.fill();
    c.fillStyle = L.skin; path(c, [[2.5, 19.5], [12, 14.5, 22.5, 18], [22, 25, 13, 25.5], [5, 25.5, 2.5, 19.5]]); c.globalAlpha = .35; c.fill(); c.globalAlpha = 1;
    for (const [x, y, d] of [[-9, 16, 5], [-4, 23, 5], [2, 29, 4], [9, 31, 4], [17, 28, 4], [23, 20, 4]]) line(c, [[x, y], [x + d * .5, y + d]], 1.5, L.beardLight);
    dot(c, -3, 9.5, 5, 2.6, 'rgba(255,90,70,.3)'); dot(c, 25, 9, 3.4, 2.4, 'rgba(255,90,70,.3)');
  });
  // orecchio
  shape(c, [[-16, -5], [-28, -12, -28, 2], [-26, 12, -16, 9]], L.skin, 2.4);
  line(c, [[-18, -1], [-24, -4, -22, 4]], 1.8, L.skinShade);
  if (L.marks) for (let i = 0; i < 2; i++) { const m = form === 2 ? '#d8341a' : '#8a2a18'; line(c, [[-11, 4 + i * 4], [-5, 6 + i * 3.4]], 1.8, m); }
  drawEyes(c, L, form, expr);
  // naso
  shape(c, [[13, 0], [19, 7, 20.5, 10], [20, 14, 13, 12.4]], L.skin, 0);
  line(c, [[15.5, 1], [21, 8, 20.5, 10.4], [19.5, 13.4, 13.5, 12.2]], 2, '#a95f48');
  drawMouth(c, expr);
  // occhiali neri squadrati
  c.strokeStyle = L.glasses; c.lineWidth = 3.4; c.lineJoin = 'round';
  for (const g of [[[-9.5, -9], [0, -11, 11, -9.5], [12, 0, 9, 6], [2, 10, -5, 7.5], [-9, 3, -9.5, -9]], [[16.5, -9.5], [23, -11, 30.5, -9], [31, 0, 28.5, 6], [23, 9, 18.5, 6], [16, 0, 16.5, -9.5]]]) {
    path(c, g); c.fillStyle = L.glow ? 'rgba(255,220,120,.25)' : 'rgba(200,235,255,.16)'; c.fill(); c.stroke();
    clipped(c, g, () => { c.globalAlpha = .5; line(c, [[g[0][0] + 4, 6], [g[0][0] + 11, -12]], 2.6, '#fff'); c.globalAlpha = 1; });
  }
  line(c, [[-9.5, -9], [0, -11.5, 11, -9.8]], 4.6, L.glasses); line(c, [[16.5, -9.8], [23, -11.5, 30.5, -9]], 4.4, L.glasses);
  line(c, [[10.5, -4], [13.5, -7, 17, -4]], 3, L.glasses); line(c, [[-9, -6], [-22, -4]], 3.4, L.glasses);
  if (L.festa) { // il Guastanatale: cresta di pelo e corna addobbate; il viso resta quello di Matteo
    for (const [x, d] of [[-20, -1], [20, 1]]) { c.save(); c.translate(x, -38); c.scale(d, 1); shape(c, [[-9, 6], [-4, -18, 14, -24], [30, -30, 26, -48], [44, -34, 34, -14], [26, 4, 9, 8]], '#fff0d0', 2.8); for (const q of [[[2, -6], [11, -1]], [[12, -20], [20, -8]], [[25, -26], [34, -20]]]) line(c, q, 2.2, '#c9a878'); [[4, -13, '#ffd23e'], [19, -15, '#4ae0e8'], [30, -31, '#ff5a4a']].forEach(([a, b, k]) => { dot(c, a, b, 5, 5, INK); dot(c, a, b, 3.4, 3.4, k); }); c.restore(); }
    const f = [[-15, 24], [-22, 26, -30, 22], [-30, 10, -37 + sway * .4, 4], [-32, -8, -36, -20], [-34, -34, -28, -42], [-20, -50, -20 + sway * .4, -58], [-12, -54, -7, -53], [-2, -62, 4 + sway * .5, -72], [8, -60, 12, -53], [18, -54, 26 + sway * .4, -58], [26, -48, 31, -42], [40, -32, 35, -14], [31, -16, 29, -23], [25, -17, 21, -16], [18, -23, 14, -26], [9, -20, 5, -18], [1, -24, -3, -27], [-7, -18, -13, -14], [-13, -6, -18, 0], [-14, 8, -19, 13], [-15, 18, -15, 24]];
    shape(c, f, L.fur); clipped(c, f, () => { for (const q of [[[-30, -4], [-26, -20]], [[-26, 14], [-28, 2]], [[-24, -28], [-18, -46]], [[-2, -30], [3, -60]], [[20, -28], [24, -46]]]) line(c, q, 4, L.furLight); });
  }
  if (L.mane) {
    const f = [[-22, 8], [-36, -14, -32, -34], [-34, -50, -44 + sway, -58], [-28, -58, -20, -54], [-18, -72, -22 + sway, -88], [-4, -76, 0, -62], [10, -78, 24 + sway, -86], [20, -70, 20, -60], [34, -66, 48 + sway, -62], [36, -54, 34, -44], [44, -36, 46 + sway, -22], [36, -28, 30, -28], [30, -20, 25, -13], [22, -22, 16, -29], [14, -20, 7, -14], [5, -24, -2, -29], [-6, -20, -13, -14], [-15, 0, -17, 10]];
    shape(c, f, L.maneCol);
    clipped(c, f, () => { for (const q of [[[-28, -20], [-26, -44, -36, -54]], [[-14, -34], [-10, -60, -18, -82]], [[4, -36], [6, -62, 20, -80]], [[18, -34], [26, -52, 42, -58]]]) line(c, q, 5, L.maneLight); c.globalAlpha = .35; line(c, [[-20, 8], [-30, -10, -24, -28]], 7, L.maneShade); c.globalAlpha = 1; });
  }
}

export function drawEyes(c, L, form, expr) {
  const near = { x: 1, w: 6.4 }, far = { x: 23, w: 5 };
  for (const e of [near, far]) {
    const { x, w } = e, y = -1.5;
    if (expr === 'hurt') line(c, e === near ? [[x - 5, y - 5], [x + 5, y], [x - 5, y + 5]] : [[x + 4, y - 5], [x - 4, y], [x + 4, y + 5]], 2.8, INK);
    else if (expr === 'happy' || (expr === 'wink' && e === near)) line(c, [[x - w, y + 3], [x, y - 6, x + w, y + 3]], 3.2, INK);
    else {
      const h = expr === 'stare' ? 8.4 : expr === 'shout' ? 7.6 : expr === 'smirk' ? 5.4 : 6.6;
      const eye = [[x - w, y], [x - w * .5, y - h, x + w * .5, y - h * .9], [x + w * 1.1, y - 2, x + w * .7, y + h * .7], [x - w * .5, y + h * .9, x - w, y]];
      if (L.glow) { c.save(); c.shadowColor = L.glow; c.shadowBlur = form === 2 ? 30 : 14; }
      shape(c, eye, form === 2 ? '#fffbe0' : '#fff', 0);
      if (L.glow) c.restore();
      clipped(c, eye, () => {
        const ix = x + 1.4; dot(c, ix, y, w * .66, h * .9, L.iris);
        if (form) dot(c, ix, y, 1.3, h * .8, '#4a1000'); else dot(c, ix, y - .5, w * .38, h * .5, '#1c0d08');
        dot(c, ix - 1.6, y - 2.6, 1.8, 2, '#fff');
      });
      line(c, [[x - w - .5, y], [x - w * .5, y - h - 1, x + w * .6, y - h], [x + w, y - 4, x + w, y - 2]], 2.4, INK);
    }
  }
  const up = expr === 'stare' ? -3 : expr === 'shout' ? -2 : expr === 'happy' || expr === 'hurt' ? -4 : 0, a = expr === 'hurt' ? -5 : expr === 'happy' ? -1 : 3;
  line(c, [[-10, -15.5 + up - a * .3], [0, -19 + up, 10, -14 + up + a * .5]], 4.4, L.brow);
  line(c, [[17, -14 + up + a * .5], [23, -18 + up, 29.5, -15 + up - a * .3]], 3.9, L.brow);
}

export function drawMouth(c, expr) {
  if (expr === 'shout' || expr === 'hurt') {
    const m = expr === 'shout' ? [[3, 17], [12, 15, 23, 16.5], [22, 28, 13, 28.5], [5, 28, 3, 17]] : [[5, 21], [9, 17, 13, 19.5], [17, 17, 21, 20], [19, 26, 13, 25.5], [7, 27, 5, 21]];
    shape(c, m, '#7a1522', 1.3);
    clipped(c, m, () => { c.fillStyle = '#fff'; c.fillRect(0, 13, 28, 6); dot(c, 13, 28, 6, 3.6, '#f0616a'); });
  } else if (expr === 'happy' || expr === 'wink') {
    const m = [[3, 17.5], [13, 20, 23, 16], [22, 25, 13, 26], [6, 25.5, 3, 17.5]];
    shape(c, m, '#fff', 1.3); line(c, [[5, 21.5], [13, 23.5, 21, 20]], .9, '#cbb');
  } else { line(c, [[4, 18.5], [13, 22.5, 22, 17]], 4.4, '#e08a7c'); line(c, [[4, 18.5], [13, 22, 22.5, 16.4]], 1.7, '#5a1f1c'); }
}

// ---------------------------------------------------------------- corpo
export const fk = (x, y, a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l];
export function limb(c, p, w, col, hi) {
  line(c, p, w + 6, INK); line(c, p, w, col);
  if (hi) { c.save(); c.translate(w * .16, -w * .1); line(c, p, w * .34, hi); c.restore(); }
}
function shoe(c, x, y, a, L) {
  c.save(); c.translate(x, y); c.rotate(-a);
  c.fillStyle = INK; c.fillRect(-9, -12, 17, 9); c.fillStyle = '#fff'; c.fillRect(-6.5, -10.5, 12, 8);   // calzini bianchi
    shape(c, [[-7, -6], [4, -7], [7, -2, 15, -1], [18, 3, 17, 7], [-8, 7]], L.shoes, 2.6);
  c.fillStyle = L.flame; c.fillRect(-7.5, 4.2, 25, 3);
  c.restore();
}
function leg(c, hx, hy, [a, b], L, dark) {
  const k = fk(hx, hy, a, 27), f = fk(...k, a - b, 31), kn = fk(...k, a - b, 1);
  limb(c, [k, f], 10.5, dark ? L.bodyShade || L.skinShade : L.body || L.skin);
  if (!dark) { const q = fk(...k, a - b, 15); line(c, [[q[0] - 2, q[1]], [q[0] + 1, q[1] + 2]], 1.2, '#8a5a48'); }
  shoe(c, f[0], f[1], (a - b) * .75, L);
  // jeans chiari sopra al ginocchio, strappati
  limb(c, [[hx, hy], k, kn], 19.5, dark ? L.denimShade : L.denim);
  if (!dark && !L.body) {
    const m = fk(hx, hy, a, 15), n = [Math.cos(a), -Math.sin(a)];
    for (const [d, w] of [[-3, 6], [0, 7.5], [3, 6]]) { const o = fk(...m, a, d); line(c, [[o[0] - n[0] * w * .3, o[1] - n[1] * w * .3], [o[0] + n[0] * w, o[1] + n[1] * w]], 1.5, d ? '#fff' : '#3d5c7d'); }
    const n2 = [Math.cos(a - b), -Math.sin(a - b)], e = fk(...k, a - b, 9);
    line(c, [[e[0] - n2[0] * 9, e[1] - n2[1] * 9], [e[0] + n2[0] * 9, e[1] + n2[1] * 9]], 3, '#eaf6ff', 'butt');
  }
}
function arm(c, sx, sy, [a, b], L, dark, bottle) {
  const e = fk(sx, sy, a, 20), h = fk(...e, a + b, 22), m = fk(...e, a + b, 5), w1 = fk(...e, a + b, 14), n = a + b;
  limb(c, [e, h], 10.5, dark ? L.bodyShade || L.skinShade : L.body || L.skin);
  if (bottle) { c.save(); c.translate(...h); c.rotate(-n + Math.PI / 2 + .1); miniTequila(c); c.restore(); }
  dot(c, h[0], h[1], 9.6, 9.6, INK); dot(c, h[0], h[1], 7, 7, dark ? L.bodyShade || L.skinShade : L.body || L.skin);
  c.save(); c.translate(...w1); c.rotate(-n);
  if (dark) { c.fillStyle = '#c23a2a'; c.fillRect(-6, 0, 12, 2.6); }
  else { c.fillStyle = INK; c.fillRect(-7.5, -2.5, 15, 6); c.beginPath(); c.roundRect(-4.5, -4, 10, 9, 2.5); c.fill(); c.fillStyle = '#5fd0ff'; c.fillRect(-1.5, -1.6, 4.6, 4); }
  c.restore();
  // manica ampia del mantello, orlo a fiamme
  limb(c, [[sx, sy], e, m], 19, dark ? L.cloakShade : L.cloak);
  c.save(); c.translate(...m); c.rotate(-Math.atan2(m[0] - e[0], m[1] - e[1]));
  shape(c, [[-12, -2], [-9, -8], [-6, -2], [-3, -10], [0, -2], [3, -10], [6, -2], [9, -8], [12, -2], [13, 7], [-13, 7]], L.flame, 1.4); c.restore();
  return h;
}
function miniTequila(c) {
  shape(c, [[-7, 12], [-7, -6], [-3, -12], [-3, -22], [3, -22], [3, -12], [7, -6], [7, 12]], '#ffe08a', 2.4);
  c.fillStyle = '#17a673'; c.fillRect(-7, -3, 14, 9); c.fillStyle = '#d8dde6'; c.fillRect(-3.4, -25, 6.8, 6);
}

const DEF = { hip: -54, lean: 0, head: 0, hx: 0, hy: 0, aF: [.3, .6], aB: [-.3, .6], lF: [.1, .1], lB: [-.1, .1], expr: 'focus', t: 0, rot: 0 };
// Origine ai piedi, y verso l'alto negativa. Altezza ~172 unità.
export function drawBody(c, pose, form = 0) {
  const p = { ...DEF, ...pose }, L = lookFor(form), fly = p.fly ?? .5;
  c.save(); if (p.low) { c.beginPath(); c.rect(-300, -400, 600, 402); c.clip(); }
  c.translate(0, p.hip - (p.low ? 0 : 5)); c.rotate(p.rot);
  const sh = [Math.sin(p.lean) * 38, -Math.cos(p.lean) * 38], w = Math.sin(p.t * TAU) * 5;
  // mantello che sventola dietro
  const tx = -16 - fly * 46, ty = 34 - fly * 26;
  const cl = [[sh[0] - 4, sh[1] - 6], [sh[0] - 26, sh[1] + 8, -24 - fly * 12, -4 + w * .4], [-28 - fly * 20, 10 + w, tx - 10, ty - 10 + w], [tx - 2, ty + w * 1.4], [tx + 8, ty - 1 + w], [tx + 8, ty + 13 + w * 1.2], [tx + 20, ty + 4 + w], [tx + 24, ty + 18 + w], [-2, 24 - fly * 4], [10, 4], [sh[0] + 10, sh[1]]];
  shape(c, cl, L.cloak);
  clipped(c, cl, () => {
    c.fillStyle = L.cloakShade; path(c, [[sh[0] - 6, sh[1]], [-18, -4, tx + 22, ty + 24], [30, 40], [30, -40]]); c.fill();
    c.fillStyle = L.flame; c.save(); c.translate(tx - 10, ty - 10 + w); c.rotate(Math.atan2(28, 34));
    path(c, [[-14, -4], [-4, -9], [0, -2], [8, -15], [13, -3], [22, -17], [27, -3], [36, -14], [40, -2], [52, -10], [60, 30], [-20, 30]]); c.fill(); c.restore();
  });
  arm(c, sh[0] + 7, sh[1] + 4, p.aB, L, true, p.bottleB);
  leg(c, -4, 0, p.lB, L, true);
  leg(c, 4, 1, p.lF, L, false);
  c.save(); c.rotate(p.lean);
  const torso = [[-13, 6], [-19, -20, -17, -40], [-6, -48, 10, -46], [23, -40, 22, -25], [18, -10, 16, 6]];
  shape(c, torso, L.body || L.skin);
  clipped(c, torso, () => {
    c.fillStyle = L.bodyShade || L.skinShade; c.globalAlpha = .6; path(c, [[-20, -48], [4, -30, 3, 8], [-24, 8]]); c.fill(); c.globalAlpha = 1;
    line(c, [[4, -25], [11, -20, 20, -25]], 1.6, '#b0705a');                                              // pettorali
    c.globalAlpha = .6; for (const [x, y] of [[6, -29], [10, -31], [14, -29], [9, -26], [12, -19], [11, -15], [12, -11], [15, -26], [17, -30]]) line(c, [[x, y], [x + 1.6, y + 2.4]], 1.1, '#5a3a30'); c.globalAlpha = 1;
    // boxer, jeans, cintura
    c.fillStyle = L.denim; c.fillRect(-22, 0, 44, 12);
    c.fillStyle = '#211d2a'; c.fillRect(-22, -6, 44, 4);
    c.fillStyle = L.belt; c.fillRect(-22, -3, 44, 6); c.fillStyle = '#d6dbe4'; c.fillRect(7, -3.4, 7, 6.6); c.fillStyle = L.belt; c.fillRect(9, -1.4, 3, 2.6);
    // lembo aperto del mantello sul davanti
    c.fillStyle = L.cloak; path(c, [[-20, -50], [-1, -50], [-2, -26, -6, 10], [-24, 10]]); c.fill();
    c.fillStyle = L.cloakShade; path(c, [[-22, -40], [-12, -16, -11, 10], [-26, 10]]); c.fill();
    line(c, [[-1, -50], [-2, -26, -6, 10]], 4.6, L.flame);
  });
  c.restore();
  limb(c, [[sh[0] + 2, sh[1] + 1], [sh[0] + 4, sh[1] - 9]], 13, L.skinShade);
  // catenina
  c.save(); c.translate(sh[0], sh[1]); c.rotate(p.lean);
  line(c, [[-7, -2], [7, 19, 20, -1]], 4.4, INK); line(c, [[-7, -2], [7, 19, 20, -1]], 2.4, L.chain); c.setLineDash([1.6, 2.4]); line(c, [[-7, -2], [7, 19, 20, -1]], 1.3, '#8a95a8', 'butt'); c.setLineDash([]); c.restore();
  c.save(); c.translate(sh[0] + 7 + p.hx, sh[1] - 40 + p.hy); c.rotate(p.head); c.scale(.93, .89); drawHead(c, form, p.expr, p.t); c.restore();
  // colletto rialzato
  c.save(); c.translate(sh[0], sh[1]); c.rotate(p.lean);
  shape(c, [[-20, 3], [-25, -12, -18, -15], [-11, -7, -4, -2], [-2, 4, -5, 9]], L.cloak, 2.6); c.restore();
  arm(c, sh[0] - 11, sh[1] + 6, p.aF, L, false, p.bottle);
  c.restore();
}

// ---------------------------------------------------------------- animazioni
const S = Math.sin, C = Math.cos;
function run(i, n, o = {}) {
  const t = i / n, a = t * TAU, l = (q) => [S(q) * 1.0 + .22, .3 + 1.45 * Math.max(0, C(q)) + (S(q) < -.4 ? .35 : 0)];
  return { t, fly: .85, hip: -53 - Math.abs(S(a + .5)) * 7, lean: .2, head: -.04 + S(a * 2) * .03, hy: Math.abs(S(a)) * 1.5,
    lF: l(a), lB: l(a + Math.PI), aF: [-S(a) * 1.15 - .1, 1.45], aB: [S(a) * 1.15 - .1, 1.45], ...o };
}
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i, n));
export const ANIMS = {
  idle: { fps: 7, f: seq(6, (i, n) => { const t = i / n, b = S(t * TAU) * 1.6; return { t, fly: .12, bottle: true, hip: -54, hy: b, aF: [.45 + b * .03, 1.0], aB: [-.35, .4], lF: [.16, .06], lB: [-.2, .06], expr: 'smirk' }; }) },
  run: { fps: 22, f: seq(12, (i, n) => run(i, n)) },
  dash: { fps: 30, f: seq(8, (i, n) => run(i, n, { fly: 1.15, lean: .62, head: -.28, hip: -48, hx: 6, aF: [-1.5, -.12 + S(i) * .05], aB: [-1.75, -.1], expr: 'shout' })) },
  guard: { fps: 9, f: seq(6, (i, n) => { const q = S(i / n * TAU); return { t: i / n, fly: .45, hip: -50 - q * 2, lean: .1, hy: q, aF: [.75 + q * .06, 1.5], aB: [.35 - q * .06, 1.7], lF: [.55, .55], lB: [-.6, .1], expr: 'smirk' }; }) },
  jump: { fps: 12, loop: false, f: [
    { t: .2, hip: -62, lean: .1, aF: [1.35, .75], aB: [-1.3, .7], lF: [1.0, 1.5], lB: [-.45, .4], expr: 'shout' },
    { t: .45, hip: -62, lean: .1, aF: [1.5, .6], aB: [-1.6, .6], lF: [1.25, 1.8], lB: [-.6, .7], expr: 'smirk' }] },
  fall: { fps: 10, f: seq(2, (i) => ({ t: .6 + i * .3, hip: -62, lean: .05, aF: [1.45 + i * .12, .4], aB: [-1.9 - i * .15, -.4], lF: [.7, .9], lB: [-.3, .9], expr: 'focus' })) },
  flip: { fps: 24, f: seq(8, (i, n) => ({ t: i / n, hip: -78, rot: i / n * TAU, lean: .5, head: .15, aF: [1.0, 1.4], aB: [.8, 1.4], lF: [1.7, 2.1], lB: [1.4, 2.0], expr: 'smirk' })) },
  slide: { fps: 12, f: seq(3, (i, n) => ({ t: i / n, low: true, fly: .7, hip: -15, rot: -1.15, lean: .12, head: .85, hx: 6, hy: 2, aF: [1.2, .3], aB: [-1.3, .4], lF: [.38 + i * .02, .04], lB: [1.0, 1.3], expr: 'smirk' })) },
  hurt: { fps: 14, f: seq(4, (i) => ({ t: i / 4, hip: -57, lean: -.38, head: -.25 + (i % 2) * .12, aF: [1.2 + (i % 2) * .3, .5], aB: [-1.9 - (i % 2) * .4, -.3], lF: [.8, .3], lB: [-.2, .9], expr: 'hurt' })) },
  grab: { fps: 16, loop: false, f: seq(4, (i) => ({ ...run(i + 2, 12), aF: [1.6 - i * .1, .5], expr: 'happy' })) },
  cast: { fps: 16, loop: false, f: seq(4, (i) => ({ t: i / 4, hip: -48, lean: i ? .3 : -.2, aF: i ? [1.45, .1] : [-.6, 1.6], aB: i ? [1.25, .25] : [-.8, 1.6], lF: [.75, .9], lB: [-.75, .25], expr: 'shout' })) },
  power: { fps: 12, f: seq(4, (i) => ({ t: i / 4, hip: -47 - (i % 2), lean: 0, head: -.12, hy: -(i % 2), aF: [.75, .75], aB: [-.95, -.7], lF: [.5, .55], lB: [-.6, -.1], expr: 'shout' })) },
  float: { fps: 6, f: seq(6, (i, n) => { const s = S(i / n * TAU); return { t: i / n, fly: .55, bottle: false, hip: -66, lean: -.04, head: -.06, hy: s, aF: [.85 + s * .06, .3], aB: [-1 - s * .06, -.3], lF: [.22, .5 + s * .05], lB: [-.12, .2], expr: 'smirk' }; }) },
};
const S0 = { w: 236, h: 250, ox: 122, oy: 216, s: 1.75 };
// La forma definitiva ha pochissime pose ma una chioma enorme: riquadro più grande
export const FRAMES = [S0, S0, { w: 250, h: 300, ox: 140, oy: 266, s: 2.4 }, { w: 236, h: 276, ox: 122, oy: 242, s: 1.75 }];
const ONLY = [null, ['dash', 'jump', 'fall', 'flip', 'slide', 'cast'], ['power', 'float'], ['guard', 'jump', 'fall', 'flip', 'slide', 'cast', 'hurt', 'power', 'float']];

export function bakeMatteo(scene, form) {
  bakeSheet(scene, 'matteo' + form, form, FRAMES[form], ANIMS, ONLY[form] || Object.keys(ANIMS), (c, p) => drawBody(c, p, form), ['#fff3dc', '#ff9a2e', '#ffd65a', '#fff3dc'][form]);
}
// Prepara uno sprite sheet a partire da una funzione di disegno e dalle sue pose
export function bakeSheet(scene, key, suffix, { w, h, ox, oy, s }, anims, names, draw, rim) {
  const all = [];
  for (const k of names) anims[k].f.forEach((p, i) => all.push([k, i, p]));
  const cols = 8, rows = Math.ceil(all.length / cols), fw = Math.round(w * s), fh = Math.round(h * s);
  const cv = document.createElement('canvas'); cv.width = cols * fw; cv.height = rows * fh;
  const c = cv.getContext('2d');
  const tmp = document.createElement('canvas'); tmp.width = fw; tmp.height = fh; const tc = tmp.getContext('2d');
  // sagoma chiara attorno: resta leggibile su qualunque sfondo
  const sil = document.createElement('canvas'); sil.width = fw; sil.height = fh; const sc = sil.getContext('2d');
  all.forEach(([, , p], n) => {
    tc.setTransform(1, 0, 0, 1, 0, 0); tc.clearRect(0, 0, fw, fh); tc.setTransform(s, 0, 0, s, ox * s, oy * s); draw(tc, p);
    sc.globalCompositeOperation = 'source-over'; sc.clearRect(0, 0, fw, fh); sc.drawImage(tmp, 0, 0);
    sc.globalCompositeOperation = 'source-in'; sc.fillStyle = rim; sc.fillRect(0, 0, fw, fh);
    const x = (n % cols) * fw, y = Math.floor(n / cols) * fh, r = 2.1 * s;
    for (let a = 0; a < 12; a++) c.drawImage(sil, x + C(a / 12 * TAU) * r, y + S(a / 12 * TAU) * r);
    c.drawImage(tmp, x, y);
  });
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.addCanvas(key, cv);
  let n = 0;
  for (const k of names) {
    const fr = anims[k].f.map((_, i) => { const x = (n % cols) * fw, y = Math.floor(n / cols) * fh, id = k + i; tex.add(id, 0, x, y, fw, fh); n++; return { key, frame: id }; });
    scene.anims.remove(k + suffix); scene.anims.create({ key: k + suffix, frames: fr, frameRate: anims[k].fps, repeat: anims[k].loop === false ? 0 : -1 });
  }
}

// Ritratto grande per cut-in e schermate
export function portrait(canvas, form, expr, scale = 1) {
  const c = canvas.getContext('2d'), u = canvas.height / 120 * scale;
  c.clearRect(0, 0, canvas.width, canvas.height); c.save();
  c.translate(canvas.width * .5, canvas.height * .56); c.scale(u, u); drawHead(c, form, expr, .1); c.restore();
}
