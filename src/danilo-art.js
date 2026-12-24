// Danilo l'egoista, i Nani Mariachi e tutto quello che capita sotto mano a Danilo.
import { DANILO as L } from './look.js?v=4';
import { INK, shape, clipped, dot, line, limb, fk, drawEyes, drawMouth, bakeSheet } from './matteo-art.js?v=4';
import { make, P, grad, outline, tequilaBottle } from './art.js?v=4';
const TAU = Math.PI * 2, S = Math.sin;

export function drawDaniloHead(c, expr = 'stare', t = 0) {
  const w = S(t * TAU) * 2;
  shape(c, [[-6, -44], [-30, -44, -31, -16], [-32, -4, -28, 6], [-24, 8, -18, 4], [6, -10]], L.hair);
  const head = [[-22, 2], [-27, -10, -25, -26], [-18, -44, 2, -44], [23, -43, 28, -24], [31, -12, 29, 4], [28, 20, 21, 30], [14, 39, 4, 37], [-8, 34, -15, 20], [-18, 12, -20, 6]];
  shape(c, head, L.skin);
  clipped(c, head, () => {
    c.fillStyle = L.skinShade; c.globalAlpha = .6; c.beginPath(); c.moveTo(-40, -44); c.quadraticCurveTo(-18, -20, -14, 6); c.quadraticCurveTo(-8, 24, 10, 32); c.lineTo(16, 44); c.lineTo(-40, 44); c.fill(); c.globalAlpha = 1;
    // barba corta e baffi marcati
    c.globalAlpha = .8; c.fillStyle = L.beard; c.beginPath(); c.moveTo(-18, 2); c.quadraticCurveTo(-13, 10, -8, 18); c.quadraticCurveTo(-2, 24, 2, 25.5); c.lineTo(5, 27); c.quadraticCurveTo(13, 24.5, 21, 26); c.quadraticCurveTo(27, 18, 30, 4); c.lineTo(34, 44); c.lineTo(-24, 44); c.fill(); c.globalAlpha = 1;
    shape(c, [[1, 18], [5, 11.5, 13, 13.5], [20, 11.5, 25, 17], [20, 16.6, 13.5, 16.6], [6, 16.6, 1, 18]], L.beard, 0);
    for (const [x, y] of [[-8, 24], [0, 31], [9, 33], [18, 30]]) line(c, [[x, y], [x + 2, y + 3.4]], 1.3, L.beardLight);
  });
  shape(c, [[-16, -5], [-27, -12, -27, 2], [-25, 12, -16, 9]], L.skin, 2.4); line(c, [[-18, -1], [-23, -4, -21, 4]], 1.8, L.skinShade); dot(c, -22, 11.5, 2.6, 2.6, '#fff');
  drawEyes(c, { ...L }, 0, expr);
  shape(c, [[13.5, 0], [19.500, 7, 21, 10], [20, 13.6, 13, 12]], L.skin, 0); line(c, [[15.5, -1], [21.5, 8, 21, 10], [19.5, 12.8, 13.5, 11.800]], 2, '#965238');
  c.save(); c.translate(0, 2); drawMouth(c, expr === 'stare' ? 'focus' : expr); c.restore();
  // capelli neri lunghi sopra, riga laterale, ciuffo ribelle
  const f = [[-19, 8], [-25, 2, -28, -8], [-35 + w * .3, -24, -27, -38], [-18, -53, 2, -53], [22, -56, 32, -41], [38, -30, 32, -10], [30, -18, 26, -25], [20, -35, 8, -38], [-4, -36, -11, -27], [-17, -16, -16, -6], [-16, 2, -19, 8]];
  shape(c, f, L.hair); clipped(c, f, () => { line(c, [[-24, -22], [-18, -42, 2, -46]], 4.5, L.hairLight); line(c, [[13, -45], [26, -40, 29, -24]], 4, L.hairLight); line(c, [[-22, -8], [-22, -28, -4, -40]], 2.2, L.hairLight); });
  line(c, [[-6, -36], [-2, -20, 10, -23]], 4.2, L.hair); line(c, [[1, -39], [4, -27, 15 + w * .4, -28]], 2.6, L.hair);
}

const D0 = { hip: -54, lean: 0, head: 0, hx: 0, hy: 0, aF: [.3, .6], aB: [-.3, .6], lF: [.15, .1], lB: [-.2, .1], expr: 'stare', t: 0, rot: 0 };
export function drawDanilo(c, pose) {
  const p = { ...D0, ...pose }; c.save(); c.translate(0, p.hip - 5); c.rotate(p.rot); const sh = [S(p.lean) * 38, -Math.cos(p.lean) * 38];
  const leg = (hx, [a, b], dk) => { const k = fk(hx, 0, a, 27), f = fk(...k, a - b, 30); limb(c, [[hx, 0], k, f], 17, dk ? L.pantsShade : L.pants); c.save(); c.translate(...f); c.rotate(-(a - b) * .75); shape(c, [[-7, -7], [4, -8], [7, -2, 15, -1], [18, 3, 17, 7], [-8, 7]], L.shoes, 2.6); c.fillStyle = '#3a6cf0'; c.fillRect(-7.5, 4.2, 25, 3); c.restore(); };
  const arm = (x, y, [a, b], dk) => { const e = fk(x, y, a, 20), h = fk(...e, a + b, 22), m = fk(x, y, a, 17), wr = fk(...e, a + b, 14); limb(c, [[x, y], e, h], 10.5, dk ? L.skinShade : L.skin); if (!dk) line(c, [fk(...e, a + b, 12.5), wr], 12.5, '#15131c', 'butt'); dot(c, ...h, 9.6, 9.6, INK); dot(c, ...h, 7, 7, dk ? L.skinShade : L.skin); limb(c, [[x, y], m], 21, dk ? L.teeShade : L.tee); };
  arm(sh[0] + 8, sh[1] + 5, p.aB, true); leg(-4, p.lB, true); leg(4, p.lF, false);
  c.save(); c.rotate(p.lean); const torso = [[-18, 9], [-21, -20, -19, -40], [-6, -48, 10, -46], [23, -40, 22, -25], [21, -8, 20, 9], [0, 13, -18, 9]]; shape(c, torso, L.tee);
  clipped(c, torso, () => { c.fillStyle = L.teeShade; c.globalAlpha = .75; c.beginPath(); c.moveTo(-22, -48); c.quadraticCurveTo(-4, -20, -6, 14); c.lineTo(-26, 14); c.fill(); c.globalAlpha = 1; line(c, [[8, -4], [13, 2, 19, 0]], 1.8, L.teeShade); line(c, [[2, -14], [8, -10, 16, -12]], 1.8, L.teeShade); }); c.restore();
  limb(c, [[sh[0] + 2, sh[1] + 1], [sh[0] + 5, sh[1] - 9]], 13, L.skinShade); c.save(); c.translate(...sh); c.rotate(p.lean); line(c, [[-7, -5], [5, 9, 18, -4]], 7, L.skin); line(c, [[-10, -4], [5, 14, 21, -3]], 2.4, L.teeShade); c.restore();
  c.save(); c.translate(sh[0] + 7 + p.hx, sh[1] - 41 + p.hy); c.rotate(p.head); c.scale(.93, .9); drawDaniloHead(c, p.expr, p.t); c.restore();
  arm(sh[0] - 11, sh[1] + 7, p.aF, false); c.restore();
}
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n, S(i / n * TAU)));
export const DANIMS = {
  idle: { fps: 8, f: seq(6, (i, t, q) => ({ t, hip: -53 - q * 1.5, hy: q, aF: [.5, 1.3 + q * .1], aB: [.2, 1.5], lF: [.4, .35], lB: [-.45, .1] })) },
  throw: { fps: 14, loop: false, f: [{ t: 0, lean: -.3, aF: [-2.3, -.6], aB: [.9, .6], lF: [.6, .3], lB: [-.5, .2], expr: 'shout' }, { t: .3, lean: .1, aF: [2.4, .3], aB: [.2, .8], lF: [.6, .5], lB: [-.6, .1], expr: 'shout' }, { t: .5, lean: .35, hip: -50, aF: [1.35, .1], aB: [-.6, .5], lF: [.8, .9], lB: [-.7, .2], expr: 'shout' }, { t: .7, lean: .3, hip: -51, aF: [.9, .2], aB: [-.5, .5], lF: [.7, .7], lB: [-.6, .2], expr: 'smirk' }] },
  dance: { fps: 9, f: seq(8, (i, t, q) => { const s = i < 4 ? 1 : -1, k = i % 4 < 2 ? 1 : .8; return { t, hip: -50 - (i % 2) * 6, lean: .2 * s, head: -.22 * s, hx: 4 * s, aF: s > 0 ? [2.6 * k, .1] : [.5, 1.9], aB: s > 0 ? [-.5, -1.7] : [-2.5 * k, -.1], lF: [.55 + .2 * s, .8 - .4 * s], lB: [-.5 + .2 * s, .5 + .4 * s], expr: i % 4 === 3 ? 'wink' : 'happy' }; }) },
  hurt: { fps: 14, f: seq(4, (i, t) => ({ t, lean: -.45, head: -.3 + (i % 2) * .15, aF: [1.6 + (i % 2) * .4, .4], aB: [-1.7, -.3], lF: [.8, .3], lB: [-.1, .8], expr: 'hurt' })) },
  ko: { fps: 4, f: seq(2, (i, t) => ({ t, hip: -9, rot: -1.45, lean: -.05, head: .25, aF: [-1.2 - i * .05, -.2], aB: [2.5, .3], lF: [.25, .3], lB: [-.05, .1], expr: 'hurt' })) },
};
export const DFRAME = { w: 280, h: 250, ox: 140, oy: 214, s: 1.9 };

function nano(c, hat, f) { // origine ai piedi, ~105 unità: un nano da fiaba in gran completo da mariachi
  const m = f === 1 ? 1 : 0, spit = f === 2;
  for (const x of [-13, 13]) shape(c, [[x - 10, -4], [x - 10, -20], [x + 9, -20], [x + 11, -8, x + 15, -5], [x + 15, 0], [x - 10, 0]], '#1c1626', 2.6);
  shape(c, [[-25, -14], [-30, -42, -18, -58], [18, -58], [30, -42, 25, -14], [0, -8, -25, -14]], '#241a36');
  for (const x of [-20, 20]) for (const y of [-46, -36, -26]) dot(c, x, y, 2.2, 2.2, '#ffd23e'); line(c, [[-10, -56], [-12, -30, -10, -13]], 2.6, '#ffd23e'); line(c, [[10, -56], [12, -30, 10, -13]], 2.6, '#ffd23e');
  const a = m ? [[-26, -48], [-46, -62], [-42, -88]] : [[-26, -48], [-44, -44], [-50, -66]], b = m ? [[26, -48], [44, -40], [54, -58]] : [[26, -48], [46, -62], [44, -90]];
  for (const q of [a, b]) { limb(c, q, 11, '#241a36'); const [x, y] = q[2]; line(c, [[x, y], [x, y - 14]], 8, INK); line(c, [[x, y], [x, y - 14]], 4, '#a8642c'); dot(c, x, y - 24, 13.5, 14.5, INK); dot(c, x, y - 24, 10.8, 11.8, hat); line(c, [[x - 9, y - 24], [x, y - 20, x + 9, y - 24]], 3, '#ffd23e'); dot(c, x, y, 7.6, 7.6, INK); dot(c, x, y, 5.2, 5.2, '#e0a07a'); }
  shape(c, [[-24, -74], [-24, -98, 0, -98], [24, -98, 24, -74], [22, -56, 0, -54], [-22, -56, -24, -74]], '#e6ab84'); // viso
  shape(c, [[-24, -76], [-20, -62, -8, -68], [0, -72, 8, -68], [20, -62, 24, -76], [30, -44, 0, -28], [-30, -44, -24, -76]], '#fbf6ff', 2.6); line(c, [[-10, -50], [-6, -40]], 2, '#cfc6e6'); line(c, [[8, -52], [5, -40]], 2, '#cfc6e6');
  if (spit) { dot(c, 6, -62, 8, 7, INK); dot(c, 6, -61, 5, 4.6, '#ff7a1c'); } else line(c, [[-6, -61], [0, -56, 7, -61]], 2.6, '#7a1522');
  shape(c, [[0, -71], [-10, -64, -22, -72], [-14, -78, 0, -74], [14, -78, 22, -72], [10, -64, 0, -71]], '#2a1c22', 1); dot(c, 1, -77, 6.4, 5.4, '#e88a68'); for (const x of [-9, 10]) { dot(c, x, -84, 3.2, 4, INK); dot(c, x - 1, -85.5, 1.2, 1.4, '#fff'); }
  shape(c, [[-20, -94], [-16, -126, 0, -128], [16, -126, 20, -94]], hat); line(c, [[-18, -99], [0, -94, 18, -99]], 5, '#ffd23e');
  const br = [[-54, -104], [-50, -90, 0, -88], [50, -90, 54, -104], [40, -96, 0, -97], [-40, -96, -54, -104]]; shape(c, br, hat); for (let i = -4; i <= 4; i++) dot(c, i * 10.500, -92.800 - Math.abs(i) * 1.2, 2, 2, '#ffd23e');
}

export function bakeDuel(scene) {
  if (scene.textures.exists('danilo')) return;
  bakeSheet(scene, 'danilo', 'D', DFRAME, DANIMS, Object.keys(DANIMS), drawDanilo, '#fff3dc');
  ['#e0302e', '#1f9a56', '#8a3df0'].forEach((h, i) => { for (let f = 0; f < 3; f++) make(scene, `nano${i}${f}`, 140, 150, 2, (c) => { c.translate(70, 144); nano(c, h, f); }); });
  const it = (k, w, h, fn) => { make(scene, k, w, h, 2, (c) => { c.translate(w / 2, h / 2); fn(c); }); outline(scene, k); };
  it('maraca', 40, 74, (c) => { line(c, [[0, 0], [0, 30]], 10, INK); line(c, [[0, 0], [0, 30]], 5, '#a8642c'); dot(c, 0, -15, 16, 18, INK); dot(c, 0, -15, 13, 15, '#ff4a2e'); line(c, [[-11, -16], [0, -11, 11, -16]], 4, '#ffd23e'); });
  it('glass', 60, 70, (c) => { const p = P(c, 'M-21 -28 H21 L16 27 Q0 32 -16 27Z', 'rgba(235,250,255,.92)', 6); c.save(); c.clip(p); c.fillStyle = grad(c, 0, -10, 0, 28, '#ff9a4a', '#f0405a'); c.fillRect(-24, -8, 48, 40); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(-14, -26, 5, 50); c.restore(); });
  it('spoon', 40, 104, (c) => { line(c, [[0, -10], [0, 42]], 13, INK); line(c, [[0, -10], [0, 42]], 7.5, '#b9c6da'); dot(c, 0, -26, 16.5, 22, INK); dot(c, 0, -26, 13.5, 19, '#dfe8f6'); dot(c, 1, -25, 8.5, 13, '#9fb0ca'); line(c, [[-6, -34], [-4, -40]], 3, '#fff'); });
  it('plate', 88, 88, (c) => { dot(c, 0, 0, 41, 41, INK); dot(c, 0, 0, 38, 38, '#ffffff'); dot(c, 0, 0, 33, 33, '#3a6cf0'); dot(c, 0, 0, 29, 29, '#fff'); dot(c, 0, 0, 21, 21, '#dfe5f2'); dot(c, 4, 3, 9, 7, '#e0503a'); line(c, [[-8, 6], [0, 12, 10, 8]], 3, '#ffd23e'); });
  it('chair', 96, 124, (c) => { for (const q of [[[-28, 4], [-32, 54]], [[28, 4], [32, 54]], [[-26, 4], [-28, -54]], [[-28, 32], [28, 32]]]) { line(c, q, 14, INK); line(c, q, 8, '#c9782e'); } shape(c, [[-36, -2], [34, -2], [36, 10], [-36, 10]], '#f0a040', 3); for (const y of [-50, -32]) shape(c, [[-34, y], [-20, y - 3], [-20, y + 9], [-34, y + 9]], '#f0a040', 3); });
  it('slipper', 100, 56, (c) => { shape(c, [[-44, 12], [-46, 0, -30, 2], [20, 0, 40, 4], [48, 10, 40, 17], [-38, 17]], '#2f8ff0', 3); shape(c, [[-2, 4], [4, -20, 24, -14], [40, -8, 40, 6]], '#ff5a7a', 3); });
  it('phone', 58, 84, (c) => { c.fillStyle = INK; c.beginPath(); c.roundRect(-23, -37, 46, 74, 9); c.fill(); c.fillStyle = '#37e0a0'; c.beginPath(); c.roundRect(-18, -30, 36, 60, 4); c.fill(); c.fillStyle = '#0c5a42'; c.font = '900 13px sans-serif'; c.textAlign = 'center'; c.fillText('0 €', 0, 4); });
  make(scene, 'burp', 170, 240, 1.5, (c) => { [[30, 12, .5], [62, 15, .75], [98, 19, 1]].forEach(([x, w, a]) => { c.globalAlpha = a; for (const [q, col] of [[w + 9, '#2f7a12'], [w, '#c8ff4a'], [w * .35, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = q; c.beginPath(); c.moveTo(x - 14, 120 - x * 1.02); c.quadraticCurveTo(x + 44, 120, x - 14, 120 + x * 1.02); c.stroke(); } }); });
  make(scene, 'note', 40, 50, 2, (c) => { P(c, 'M13 38 V8 L34 4 V32', null, 8, INK); P(c, 'M13 38 V8 L34 4 V32', null, 4, '#fff'); dot(c, 9, 39, 8, 6.500, INK); dot(c, 9, 39, 5.500, 4.200, '#fff'); dot(c, 30, 34, 8, 6.500, INK); dot(c, 30, 34, 5.500, 4.200, '#fff'); });
}
