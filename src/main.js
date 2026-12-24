import { Game } from './game.js?v=3';
// Unità logiche: il gioco ragiona su una "finestra" alta 720 (orizzontale) o larga 780 (verticale).
let quality = 1;
export const setQuality = () => { if (quality <= .55) return false; quality -= .15; return true; };
export function view() {
  const w = Math.max(200, innerWidth), h = Math.max(200, innerHeight), asp = w / h, touch = matchMedia('(pointer:coarse)').matches; // col touch la corsia sta più in alto: i pollici non la coprono
  const W = Math.max(780, 720 * asp), H = W / asp, tall = asp < 1;
  const px = Math.min(devicePixelRatio || 1, 2) * w, R = Math.max(.7, Math.min(px, 2200) / W * quality);
  return { W, H, R, tall, ground: tall ? H * .62 : H - (touch ? 195 : 140), px: tall ? 120 : touch ? Math.min(360, W * .24) : Math.min(290, W * .22) };
}
async function boot() {
  try { await Promise.all([document.fonts.load('40px "Dela Gothic One"', '封九A'), document.fonts.load('900 16px "Zen Maru"')]); } catch { /* si gioca anche coi font di sistema */ }
  const v = view();
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', width: Math.round(v.W * v.R), height: Math.round(v.H * v.R), backgroundColor: '#1d1440', banner: false,
    scale: { mode: Phaser.Scale.NONE }, audio: { noAudio: true }, input: { keyboard: false, mouse: false, touch: false }, render: { antialias: true, powerPreference: 'high-performance' }, scene: [Game],
  });
  let t; const fit = () => { clearTimeout(t); t = setTimeout(() => { const q = view(); game.scale.resize(Math.round(q.W * q.R), Math.round(q.H * q.R)); game.scene.getScene('game')?.layout?.(q); }, 80); };
  addEventListener('resize', fit); addEventListener('orientationchange', fit);
  window.__matteo = game;
}
boot();
