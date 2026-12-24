// Le tre ambientazioni: strati di parallasse dipinti via codice, ripetibili in orizzontale.
import { make, P, grad, TAU, INK } from './art.js?v=4';

export const LW = 2048, LH = 640;        // dimensioni di uno strato
const rng = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5 | 0), ((s ^ (s >>> 14)) >>> 0) / 4294967296);
const wrap = (c, x, half, fn) => { for (const o of [0, -LW, LW]) if (x + o > -half && x + o < LW + half) { c.save(); c.translate(x + o, 0); fn(); c.restore(); } };
const R = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const O = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };

export const WORLDS = [
  { sky: ['#1d2066', '#6a3594', '#e8567a', '#ff9a5e', '#ffe0a0'], orb: 0xfff0b8, orbHalo: 0xffb45a, cloud: ['#ffd6b8', '#ff9a8c', '#b9568f'], haze: '255,150,110', particle: 'petal', pTint: [0xffb7d0, 0xffd9e4, 0xff8fb3] },
  { sky: ['#070b2e', '#142a63', '#2c5f8f', '#5fa3a0', '#ffd9a0'], orb: 0xf6fbff, orbHalo: 0x8fd6ff, cloud: ['#a7d0de', '#5c8fb4', '#2a4f86'], haze: '70,140,160', particle: 'leaf', pTint: [0xff5a2e, 0xffa02e, 0xd8301f] },
  { sky: ['#07030f', '#200a34', '#5a0f3f', '#b3203a', '#ff6a3a'], orb: 0xff5a48, orbHalo: 0xff2a3a, cloud: ['#8a2348', '#4a1440', '#1f0a2b'], haze: '150,20,60', particle: 'flame', pTint: [0x58f0ff, 0x8a6bff, 0x58f0ff] },
  { sky: ['#060a2a', '#152660', '#2f4f96', '#7f8fc8', '#ffd9c0'], orb: 0xfffbe6, orbHalo: 0xbcd4ff, cloud: ['#c9d6f2', '#8398cf', '#41579c'], haze: '120,140,210', particle: 'dot', pTint: [0xffffff, 0xe4efff, 0xffffff] },
];

function ridge(c, r, y, amp, col, step = 60) {
  const pts = []; for (let x = 0; x < LW; x += step) pts.push(y - r() * amp); pts.push(pts[0]);
  c.beginPath(); c.moveTo(0, LH); c.lineTo(0, pts[0]);
  for (let i = 1; i < pts.length; i++) { const x = i * step; c.quadraticCurveTo(x - step / 2, Math.min(pts[i], pts[i - 1]) - 6, Math.min(x, LW), pts[i]); }
  c.lineTo(LW, LH); c.fillStyle = col; c.fill();
}
function haze(c, rgb, a, from = .45) { c.globalCompositeOperation = 'source-atop'; R(c, 0, 0, LW, LH, grad(c, 0, LH * from, 0, LH, `rgba(${rgb},0)`, `rgba(${rgb},${a})`)); c.globalCompositeOperation = 'source-over'; }

function roof(c, w, h, col, hi, up = 16) { // tetto curvo, base a y=0
  P(c, `M${-w / 2 - 22} ${-up} Q${-w / 2 + 6} -4 ${-w * .28} ${-h * .55} Q${-w * .2} ${-h} ${-w * .12} ${-h} H${w * .12} Q${w * .2} ${-h} ${w * .28} ${-h * .55} Q${w / 2 - 6} -4 ${w / 2 + 22} ${-up} L${w / 2 + 10} 4 H${-w / 2 - 10}Z`, col);
  P(c, `M${-w / 2 - 20} ${-up + 1} Q${-w / 2 + 6} -2 ${-w * .28} ${-h * .55} Q${-w * .2} ${-h + 1} ${-w * .12} ${-h + 1} H${w * .12}`, null, 3, hi);
  c.globalAlpha = .28; for (let i = -4; i <= 4; i++) P(c, `M${i * w * .026} ${-h + 4} Q${i * w * .06} ${-h * .5} ${i * w * .115} -2`, null, 2, INK); c.globalAlpha = 1;
}
function windowGlow(c, x, y, w, h, col = '#ffd98a') { R(c, x - 3, y - 3, w + 6, h + 6, '#2a1526'); R(c, x, y, w, h, grad(c, 0, y, 0, y + h, '#fff0b8', col)); c.fillStyle = '#5a2c36'; for (let i = 1; i < 3; i++) c.fillRect(x + w * i / 3 - 1, y, 2, h); c.fillRect(x, y + h * .4, w, 2); }
function house(c, y, w, h, pal) {
  c.save(); c.translate(0, y); R(c, -w / 2, -h, w, h, pal.wall); R(c, w * .18, -h, w * .32, h, 'rgba(40,10,50,.22)');
  for (const x of [-w / 2, -w * .16, w * .16, w / 2 - 7]) R(c, x, -h, 7, h, pal.wood); R(c, -w / 2, -h * .28, w, 6, pal.wood);
  windowGlow(c, -w * .42, -h * .78, w * .2, h * .42, pal.lit); windowGlow(c, w * .24, -h * .78, w * .18, h * .42, pal.lit);
  R(c, -w * .1, -h * .8, w * .2, h * .8, '#3a1a30'); R(c, -w * .1, -h * .8, w * .2, h * .3, pal.noren); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-1, -h * .8, 2, h * .3);
  c.translate(0, -h); roof(c, w * 1.14, h * .72, pal.roof, pal.roofHi); c.restore();
}
function pagoda(c, y, s, n, pal) {
  c.save(); c.translate(0, y); c.scale(s, s);
  for (let i = 0; i < n; i++) { const w = 170 - i * 22; R(c, -w * .33, -52, w * .66, 54, pal.wall); for (let k = -2; k <= 2; k++) R(c, k * w * .15 - 2, -52, 4, 54, pal.wood); if (pal.lit) { R(c, -w * .12, -40, w * .24, 26, pal.lit); } c.translate(0, -48); roof(c, w, 34, pal.roof, pal.roofHi, 12); c.translate(0, -30); }
  R(c, -2.5, -50, 5, 52, pal.roof); for (let i = 0; i < 4; i++) R(c, -8 + i, -44 + i * 9, 16 - i * 2, 3, pal.roofHi); c.restore();
}
export function torii(c, y, s, a, b, dark) {
  c.save(); c.translate(0, y); c.scale(s, s);
  for (const x of [-76, 76]) { P(c, `M${x - 9} 0 L${x - 7 + (x < 0 ? 4 : -4)} -190 H${x + 7 + (x < 0 ? 4 : -4)} L${x + 9} 0Z`, a); R(c, x - 12, -16, 24, 16, dark); P(c, `M${x + 3} -14 L${x + 3 + (x < 0 ? 4 : -4)} -188`, null, 4, b); }
  R(c, -92, -156, 184, 14, a); R(c, -92, -156, 184, 4, b); R(c, -10, -190, 20, 36, dark);
  P(c, 'M-128 -222 Q0 -196 128 -222 L120 -190 Q0 -176 -120 -190Z', dark); P(c, 'M-122 -204 Q0 -186 122 -204 L118 -186 Q0 -174 -118 -186Z', a); P(c, 'M-120 -202 Q0 -184 120 -202', null, 3, b); c.restore();
}
function tree(c, r, y, s, trunk, cols, spread = 1) {
  c.save(); c.translate(0, y); c.scale(s, s); P(c, 'M-12 0 Q-4 -50 -20 -96 Q-34 -120 -52 -128 L-46 -136 Q-22 -130 -8 -106 Q-2 -140 -8 -166 L4 -168 Q8 -130 6 -108 Q26 -126 44 -134 L50 -126 Q24 -110 14 -88 Q4 -50 16 0Z', trunk);
  const bl = []; for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 86; bl.push([Math.cos(a) * d * 1.25 * spread, -168 + Math.sin(a) * d * .62, 22 + r() * 20]); }
  cols.forEach((col, k) => bl.forEach(([x, by, q]) => O(c, x - k * 5, by - k * 8, q * (1 - k * .25), col))); c.restore();
}
function lantern(c, x, y, s, col = '#ff4a2e') { c.save(); c.translate(x, y); c.scale(s, s); const g = c.createRadialGradient(0, 14, 2, 0, 14, 46); g.addColorStop(0, 'rgba(255,180,80,.75)'); g.addColorStop(1, 'rgba(255,120,40,0)'); O(c, 0, 14, 46, g); R(c, -1, -14, 2, 12, INK); P(c, 'M-10 -2 H10 Q18 14 10 30 H-10 Q-18 14 -10 -2Z', grad(c, -14, 0, 14, 0, col, '#ffd07a', col)); R(c, -8, -5, 16, 4, INK); R(c, -8, 29, 16, 4, INK); c.restore(); }
function stoneLantern(c, y, s, a, b, lit) { c.save(); c.translate(0, y); c.scale(s, s); const g = c.createRadialGradient(0, -74, 2, 0, -74, 70); g.addColorStop(0, lit); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = .55; O(c, 0, -74, 70, g); c.globalAlpha = 1; P(c, 'M-26 0 H26 L20 -12 H9 L7 -48 H22 L18 -58 H-18 L-22 -48 H-7 L-9 -12 H-20Z', a); R(c, -15, -88, 30, 30, a); R(c, -9, -83, 18, 21, '#fff3c0'); P(c, 'M-36 -84 Q-16 -92 -8 -112 H8 Q16 -92 36 -84Z', b); O(c, 0, -116, 6, b); c.restore(); }
function bamboo(c, r, x, h, a, b) { const l = (r() - .5) * 40; P(c, `M${x} ${LH} Q${x + l * .3} ${LH - h / 2} ${x + l} ${LH - h}`, null, 13, a); P(c, `M${x - 3} ${LH} Q${x - 3 + l * .3} ${LH - h / 2} ${x - 3 + l} ${LH - h}`, null, 3, b); for (let i = 1; i < h / 56; i++) R(c, x - 8 + l * (i * 56 / h) ** 2, LH - i * 56, 16, 3, b); for (let i = 0; i < 9; i++) { const y = LH - h + r() * h * .5, s = r() < .5 ? -1 : 1; P(c, `M${x + l * .7} ${y} q${s * 26} -10 ${s * 54} 10 q${-s * 28} 2 ${-s * 54} -10Z`, i % 3 ? a : b); } }
function foxStatue(c, y, s, a, b) { c.save(); c.translate(0, y); c.scale(s, s); R(c, -44, -40, 88, 40, a); R(c, -50, -46, 100, 10, b); P(c, 'M-30 -46 Q-44 -90 -20 -120 L-34 -160 L-12 -146 L-2 -166 L6 -138 L30 -122 L8 -114 Q26 -90 22 -46Z M20 -46 Q60 -60 48 -110 Q36 -84 18 -74Z', a); P(c, 'M-30 -60 Q-40 -92 -18 -122', null, 4, b); O(c, 4, -134, 4.5, '#58f0ff'); const g = c.createRadialGradient(4, -134, 1, 4, -134, 30); g.addColorStop(0, 'rgba(88,240,255,.7)'); g.addColorStop(1, 'rgba(88,240,255,0)'); O(c, 4, -134, 30, g); c.restore(); }

export function buildWorld(scene, n) {
  const W = WORLDS[n], r = rng(77 + n * 13), S = 1;
  for (const k of ['sky', 'cloud', 'far', 'mid', 'near', 'ground', 'fore']) if (scene.textures.exists('w_' + k)) scene.textures.remove('w_' + k);
  make(scene, 'w_sky', 8, 1024, 1, (c) => R(c, 0, 0, 8, 1024, grad(c, 0, 0, 0, 1024, ...W.sky)));
  make(scene, 'w_cloud', LW, 420, S, (c) => {
    for (let i = 0; i < 11; i++) { const x = r() * LW, y = 90 + r() * 280, w = 90 + r() * 190; const bl = Array.from({ length: 12 }, () => [(r() - .5) * w * 2, -r() * 40 * (w / 150), 16 + r() * 34 * (w / 150)]);
      W.cloud.slice().reverse().forEach((col, k) => wrap(c, x, w * 1.6, () => { c.globalAlpha = .6; c.beginPath(); c.rect(-w * 2, y - 200, w * 4, 200 + 8 - k * 7); c.save(); c.clip(); c.beginPath(); bl.forEach(([bx, by, q]) => { c.moveTo(bx + q, y + by); c.arc(bx - k * 6, y + by - k * 9, Math.max(3, q - k * 6), 0, TAU); }); c.fillStyle = col; c.fill(); c.restore(); })); }
  });
  const T = [
    { far: (c) => {
        ridge(c, r, 380, 60, '#b0508f'); wrap(c, 1300, 560, () => { P(c, `M-520 ${LH} Q-240 420 -70 130 Q0 100 70 130 Q240 420 520 ${LH}Z`, '#7d3f94'); P(c, 'M-124 226 Q-90 162 -70 130 Q0 100 70 130 Q92 164 126 228 L88 206 L62 246 L30 204 L-4 256 L-36 208 L-70 244 L-92 208Z', '#ffe3dc'); P(c, 'M0 112 Q60 118 126 228 L88 206 L62 246 L30 204Z', 'rgba(160,70,140,.35)'); });
        ridge(c, r, 470, 90, '#8f4390'); ridge(c, r, 540, 70, '#6f3585'); haze(c, W.haze, .75); },
      mid: (c) => { const pal = { wall: '#8a4472', wood: '#4d2458', roof: '#4a2560', roofHi: '#c0608c', lit: '#ffd88a', noren: '#c23a4a' };
        ridge(c, r, 560, 60, '#5c2c70'); for (const [x, s, k] of [[330, 1, 5], [1500, .8, 4]]) wrap(c, x, 160, () => pagoda(c, 590, s, k, pal));
        for (let i = 0; i < 9; i++) { const x = 90 + i * 226 + r() * 50, w = 130 + r() * 60, h = 62 + r() * 24; if (Math.abs(x - 330) < 90 || Math.abs(x - 1500) < 80) continue; wrap(c, x, 180, () => house(c, 640, w, h, pal)); }
        for (let i = 0; i < 6; i++) { const q = rng(i + 5); wrap(c, 180 + i * 345, 160, () => tree(c, q, 640, .8, '#4a2350', ['#a04a86', '#d8689a', '#f08fae'])); } haze(c, W.haze, .4); },
      near: (c) => { const pal = { wall: '#f1d3a6', wood: '#6a3436', roof: '#32305f', roofHi: '#7a79c0', lit: '#ffc65a', noren: '#d8362e' }, pal2 = { ...pal, wall: '#e4b890', roof: '#7a2c3c', roofHi: '#d0626a', noren: '#2b3f8f' };
        for (let i = 0; i < 3; i++) { const q = rng(i + 31); wrap(c, [360, 1010, 1760][i], 220, () => tree(c, q, 640, 1.45, '#4a2430', ['#d0507f', '#f583a8', '#ffc0d2'], 1.15)); }
        [[140, 236, 112, pal], [640, 280, 124, pal2], [1330, 250, 116, pal], [1990, 0, 0, null]].forEach(([x, w, h, p]) => p && wrap(c, x, 260, () => { house(c, 640, w, h, p); for (const d of [-1, 1]) lantern(c, d * (w / 2 + 2), 640 - h + 14, .8); }));
        wrap(c, 1010, 200, () => torii(c, 640, 1.12, '#dc3a2a', '#ff7a5a', '#33182c')); wrap(c, 1580, 90, () => stoneLantern(c, 640, .85, '#8d7f92', '#b8a9bb', '#ffc070'));
        P(c, 'M1760 470 Q1900 540 2048 500 M0 500 Q30 492 60 470', null, 2, '#33182c'); for (const x of [1800, 1870, 1940, 2010]) lantern(c, x, 512 - Math.abs(1900 - x) * .12, .62, ['#ff4a2e', '#ffb02e'][x % 4 ? 1 : 0]); },
      ground: ['#f0b56e', '#d98a52', '#7a3f4a', '#5a2c42', '#2d1530', '#ffdf9e'] },
    { far: (c) => {
        ridge(c, r, 380, 110, '#3f7f98', 90); ridge(c, r, 460, 90, '#2f6784'); wrap(c, 700, 220, () => pagoda(c, 520, 1.2, 5, { wall: '#28587a', wood: '#1d4566', roof: '#1f4a6c', roofHi: '#5fa6b0', lit: '#ffdf94' })); ridge(c, r, 555, 60, '#24506f'); haze(c, W.haze, .75); },
      mid: (c) => { const pal = { wall: '#8c3038', wood: '#4a1826', roof: '#16314e', roofHi: '#4f93a6', lit: '#ffcf6a', noren: '#163d5c' };
        ridge(c, r, 575, 50, '#173a55'); [[300, 380, 120], [1240, 460, 140]].forEach(([x, w, h]) => wrap(c, x, 340, () => { house(c, 640, w, h, pal); c.translate(0, -h * 1.58); house(c, 640, w * .55, h * .5, pal); }));
        wrap(c, 780, 160, () => pagoda(c, 640, 1.15, 5, pal)); for (let i = 0; i < 5; i++) { const q = rng(i + 15); wrap(c, [560, 960, 1590, 1800, 40][i], 180, () => tree(c, q, 640, 1.05, '#1d2438', ['#7a1f34', '#b3363a', '#e0603a'])); } haze(c, W.haze, .42); },
      near: (c) => { for (let i = 0; i < 26; i++) { const x = r() * 640 + (i % 2 ? 700 : 1560); if (x < LW - 30) bamboo(c, r, x, 380 + r() * 220, i % 3 ? '#1f6a58' : '#2d8a63', '#7ad0a0'); }
        for (const [x, s] of [[250, 1.35], [1410, 1.35]]) wrap(c, x, 220, () => torii(c, 640, s, '#c92f2a', '#ff7a5a', '#141a2e'));
        for (let i = 0; i < 2; i++) { const q = rng(i + 51); wrap(c, [560, 1900][i], 260, () => tree(c, q, 640, 1.5, '#241a2c', ['#a02528', '#e0482a', '#ff8f3a'], 1.15)); }
        for (const x of [60, 440, 1130, 1230, 1600]) wrap(c, x, 90, () => stoneLantern(c, 640, 1, '#5d6f88', '#8ba3b6', '#ffc860')); },
      ground: ['#a9c0bd', '#7893a0', '#3b5670', '#294058', '#0e1c34', '#e4f4e6'] },
    { far: (c) => {
        for (let i = 0; i < 9; i++) { const x = i * 228 + r() * 70, h = 260 + r() * 250, w = 60 + r() * 60; wrap(c, x, 160, () => P(c, `M${-w} ${LH} L${-w * .5} ${LH - h * .6} L${-w * .15} ${LH - h} L${w * .25} ${LH - h * .7} L${w} ${LH}Z`, i % 2 ? '#5a1445' : '#46103c')); }
        for (let i = 0; i < 6; i++) { const x = 160 + i * 340, y = 130 + r() * 170; wrap(c, x, 120, () => { P(c, `M-70 ${y} Q0 ${y - 20} 70 ${y} Q40 ${y + 46} 6 ${y + 88} Q-34 ${y + 40} -70 ${y}Z`, '#521340'); P(c, `M-68 ${y} Q0 ${y - 19} 68 ${y}`, null, 5, '#c23a5a'); if (i % 2) torii(c, y - 6, .3, '#2a0a2a', '#8a2348', '#1a0620'); }); }
        ridge(c, r, 580, 60, '#3a0c34'); haze(c, '255,70,60', .5); },
      mid: (c) => { ridge(c, r, 590, 50, '#210a2c'); for (let i = 0; i < 7; i++) wrap(c, 120 + i * 292, 180, () => torii(c, 640, 1 + (i % 3) * .28, '#3c0f33', '#a32a4c', '#1c0822'));
        for (let i = 0; i < 4; i++) wrap(c, 270 + i * 520, 90, () => P(c, `M-16 640 Q-6 520 -30 440 Q-60 380 -96 372 M-22 470 Q14 420 50 400 M-10 540 Q30 500 70 500`, null, 13, '#1c0822')); haze(c, '200,30,70', .35); },
      near: (c) => { for (const x of [220, 900, 1640]) wrap(c, x, 90, () => foxStatue(c, 640, 1.25, '#2e2146', '#7460a8'));
        for (const x of [520, 1280]) wrap(c, x, 240, () => { torii(c, 640, 1.6, '#7c1630', '#ff4a5a', '#140618'); P(c, 'M-120 412 Q0 452 120 412', null, 9, '#d8c8a8'); for (const k of [-60, 0, 60]) P(c, `M${k} 428 l-12 16 l12 14 l-12 16 h14 l12 -16 l-12 -14 l10 -16Z`, '#fff4dc'); });
        for (const x of [60, 730, 1080, 1470, 1880]) wrap(c, x, 90, () => stoneLantern(c, 640, .95, '#33244c', '#6a559c', '#58f0ff')); },
      ground: ['#5a4078', '#3d2a5c', '#24163c', '#190e2c', '#08040f', '#58f0ff'] },
    { far: (c) => { // Cassino sotto la neve, con l'abbazia in cima al monte
        ridge(c, r, 420, 90, '#5f78b8', 120); wrap(c, 1250, 640, () => { P(c, `M-600 ${LH} Q-300 430 -170 216 H170 Q330 430 620 ${LH}Z`, '#4a619f'); P(c, 'M-170 216 H170 L206 262 L150 246 L96 290 L40 244 L-20 284 L-80 242 L-140 282 L-200 256Z', '#e8efff');
          R(c, -168, 150, 336, 68, '#f0dcc0'); R(c, 40, 150, 128, 68, 'rgba(60,40,110,.25)'); for (let i = 0; i < 15; i++) for (const y of [164, 188]) R(c, -156 + i * 22, y, 8, 13, '#ffcf5a'); for (const x of [-168, 118]) { R(c, x, 128, 50, 90, '#f6e6cc'); R(c, x - 4, 122, 58, 9, '#fff'); } R(c, -24, 96, 48, 60, '#f6e6cc'); P(c, 'M-30 98 L0 66 L30 98Z', '#fff'); R(c, -7, 106, 14, 20, '#ffcf5a'); R(c, -172, 143, 344, 9, '#fff'); });
        ridge(c, r, 540, 70, '#3f538f'); haze(c, W.haze, .6); },
      mid: (c) => { const col = ['#8f4a5e', '#b0785a', '#5a5f9a', '#9a5a7a', '#6a7a9a']; for (let i = 0; i < 12; i++) { const x = 85 + i * 171, w = 150, h = 150 + r() * 110; wrap(c, x, 120, () => { R(c, -w / 2, LH - h, w, h, col[i % 5]); R(c, w * .2, LH - h, w * .3, h, 'rgba(20,10,50,.25)'); P(c, `M${-w / 2 - 10} ${LH - h} L0 ${LH - h - 46} L${w / 2 + 10} ${LH - h}Z`, '#eef3ff'); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) R(c, -52 + a * 40, LH - h + 22 + b * 48, 22, 30, r() < .7 ? '#ffd98a' : '#2a2f5a'); }); }
        haze(c, W.haze, .35); },
      near: (c) => { const L = ['#ff4a4a', '#ffd23e', '#4ae08a', '#5ab8ff'];
        for (const [x, s] of [[210, 1.25], [900, 1.5], [1620, 1.3]]) wrap(c, x, 200, () => { c.save(); c.translate(0, LH); c.scale(s, s); R(c, -10, -34, 20, 34, '#5a3426'); for (let k = 0; k < 4; k++) { const w = 100 - k * 20, y = -26 - k * 52; P(c, `M${-w} ${y} Q0 ${y + 18} ${w} ${y} L${w * .3} ${y - 74} H${-w * .3}Z`, k % 2 ? '#1f7a4a' : '#186a44'); P(c, `M${-w} ${y} Q${-w * .5} ${y + 13} 0 ${y + 9} Q${-w * .4} ${y - 6} ${-w * .72} ${y - 24}Z`, '#eaf3ff'); for (let q = -2; q <= 2; q++) O(c, q * w * .32, y - 14 + Math.abs(q) * -4, 5, L[(q + k + 8) % 4]); } P(c, 'M0 -286 l8 20 l21 1 l-17 13 l6 21 l-18 -12 l-18 12 l6 -21 l-17 -13 l21 -1Z', '#ffd23e', 3); c.restore(); });
        for (const x of [545, 1260, 1930]) wrap(c, x, 180, () => { R(c, -100, 520, 200, 120, '#7a4030'); R(c, -92, 540, 184, 52, '#ffd890'); for (const q of [-66, -22, 22, 66]) { R(c, q - 9, 562, 18, 30, ['#c23a4a', '#3a8a5a', '#d88a2e'][Math.abs(q) % 3]); } R(c, -104, 590, 208, 12, '#a85a3a'); for (let q = 0; q < 7; q++) P(c, `M${-119 + q * 34} 488 H${-85 + q * 34} V522 Q${-102 + q * 34} 540 ${-119 + q * 34} 522Z`, q % 2 ? '#fff' : '#d8202c'); P(c, 'M-126 490 Q-60 468 0 474 Q70 466 126 490Z', '#f2f6ff'); });
        for (let i = 0; i < 4; i++) { P(c, `M${i * 512} 330 Q${i * 512 + 256} 430 ${i * 512 + 512} 330`, null, 3, '#1a1c44'); for (let q = 1; q < 12; q++) { const t = q / 12, y = 330 + 200 * t * (1 - t); O(c, i * 512 + t * 512, y + 9, 13, 'rgba(255,240,190,.18)'); O(c, i * 512 + t * 512, y + 9, 6.500, L[(q + i) % 4]); } } },
      ground: ['#f4f8ff', '#c6d4f2', '#5a6aa8', '#3b4884', '#141a40', '#ffffff'] },
  ][n];
  for (const k of ['far', 'mid', 'near']) make(scene, 'w_' + k, LW, LH, S, (c) => { T[k](c); if (k === 'near') haze(c, ['120,40,90', '16,50,80', '40,6,40', '30,40,100'][n], .42, .2); });
  const [g0, g1, g2, g3, g4, edge] = T.ground;
  make(scene, 'w_ground', 1024, 800, 1.25, (c) => {
    const q = rng(9 + n); R(c, 0, 0, 1024, 800, grad(c, 0, 0, 0, 800, [0, g2], [.12, g3], [.5, g4], [1, g4]));
    R(c, 0, 0, 1024, 44, grad(c, 0, 0, 0, 44, g0, g1)); R(c, 0, 0, 1024, 4, edge); R(c, 0, 40, 1024, 7, 'rgba(20,5,30,.55)');
    c.globalAlpha = .4; for (let i = 0; i < 16; i++) { const x = i * 64; P(c, `M${x + 22} 4 L${x} 42`, null, 3, g2); } P(c, 'M0 20 H1024', null, 2.4, g2); c.globalAlpha = 1;
    for (let row = 0; row < 9; row++) { const y = 50 + row * 50, off = row % 2 ? 48 : 0; c.globalAlpha = Math.max(.06, .75 - row * .09); for (let i = -1; i < 11; i++) { const x = i * 102.4 + off, w = 96; c.beginPath(); c.roundRect(x, y, w, 45, 9); c.fillStyle = q() < .5 ? g2 : g3; c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x + 7, y + 3, w - 16, 3); if (n === 2 && q() < .22) { c.globalAlpha *= 1; P(c, `M${x + 20} ${y + 6} l14 14 l-8 10 l18 14`, null, 2.6, '#58f0ff'); } } } c.globalAlpha = 1;
  });
  make(scene, 'w_fore', 1024, 150, .5, (c) => { // sagome sfocate in primo piano
    c.filter = 'blur(3px)'; const q = rng(3 + n), col = ['#3a1536', '#071c30', '#0a0414', '#dfe8ff'][n]; for (let i = 0; i < 60; i++) { const x = 60 + q() * 900, h = 40 + q() * 80 * Math.abs(Math.sin(x / 163)); P(c, `M${x - 9} 150 Q${x} ${150 - h * .6} ${x + (q() - .5) * 44} ${150 - h} Q${x + 8} ${150 - h * .5} ${x + 10} 150Z`, col); }
  });
}
