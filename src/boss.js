// La Volpe a Nove Code: nove entità da abbattere, tre fasi, attacchi annunciati.
import { Tail } from './tail.js?v=4';
import { audio } from './audio.js?v=4';
import { ui } from './ui.js?v=4';
import { TAUNT } from './levels.js?v=4';
const pick = Phaser.Utils.Array.GetRandom, rnd = Phaser.Math.FloatBetween;

export class Boss {
  constructor(g, left) {
    this.g = g; this.left = left; this.live = false; this.t = 0; this.cool = 2.2; this.teq = 1.5; this.open = 0; this.flinch = 0; this.a = 0; this.rise = 1; this.wkn = 14;
    const A = (k, d) => g.add.image(0, 0, k).setDepth(d);
    this.halo = A('glow', -30).setTint(0x8a3df0).setBlendMode('ADD').setScale(9); this.jaw = A('foxJaw', 1).setOrigin(.5, .1); this.mask = A('foxMask', 2).setOrigin(.5, 236 / 440); this.crack = A('crack0', 3).setOrigin(.5, 236 / 440).setVisible(false);
    this.eyes = [-1, 1].map((s) => A('foxEye', 4).setFlipX(s < 0)); this.eg = [-1, 1].map(() => A('glow', 5).setTint(0xffa020).setBlendMode('ADD')); this.paws = [-1, 1].map((s) => A('foxPaw', 6).setFlipX(s < 0));
    this.tails = []; for (let q = 0; q < left; q++) { const t = new Tail(g, 'tailFox', -8 + (q % 2)); t.a = this.angle(q, left); t.i = q; t.orb = A('rune' + q, 0).setScale(.62); t.og = A('glow', -1).setTint(0xc060ff).setBlendMode('ADD').setScale(1.3); this.tails.push(t); }
    this.place();
  }
  place() { const v = this.g.v; this.s = v.tall ? .78 : Math.min(.82, v.W / 1500 + .18); this.bx = v.W - (v.tall ? 190 : Math.max(180, v.W * .17)); this.by = v.tall ? -Math.min(560, v.ground * .5) : -345; this.tails.forEach((t) => { t.L = (v.tall ? 400 : 390) - Math.abs(t.i - 4) * 8; }); this.x = this.bx; this.y = this.by; }
  angle(k, n) { return n < 2 ? -.95 : -1.7 + k * Math.min(.4, 3.1 / (n - 1)); } // il ventaglio si richiude verso Matteo
  async enter(first) { this.rise = 1; this.g.tweens.add({ targets: this, rise: 0, a: 1, duration: first ? 1700 : 900, ease: 'Cubic.easeOut' }); this.open = 1.6; await this.g.wait(first ? 1.9 : 1); }
  begin() { this.live = true; ui.runes(this.left); }
  get phase() { return this.left > 6 ? 0 : this.left > 3 ? 1 : 2; }

  update(dt) {
    const g = this.g, T = g.time0, s = this.s; this.t += dt; this.flinch = Math.max(0, this.flinch - dt * 2); this.open = Math.max(0, this.open - dt);
    const fl = Math.sin(T * 60) * this.flinch * 16; this.x = this.bx + Math.sin(T * .9) * 14 + fl; this.y = this.by + Math.sin(T * 1.4) * 16 + this.rise * 900; const { x, y } = this, o = this.open > 0 ? Math.min(1, this.open * 5) : .12 + Math.sin(T * 2) * .05, rot = Math.sin(T * .8) * .05;
    this.mask.setPosition(x, y).setScale(s / 1.4).setRotation(rot); this.crack.setPosition(x, y).setScale(s / 1.4).setRotation(rot); this.jaw.setPosition(x, y + (96 + o * 44) * s).setScale(s / 1.4 * .95, s / 1.4 * (.35 + o * .75)); this.halo.setPosition(x, y).setScale((8 + Math.sin(T * 5) * .5) * s).setAlpha(.55);
    const c = Math.cos(rot), q = Math.sin(rot); [-1, 1].forEach((d, i) => { const ex = d * 64 * s, ey = -14 * s, X = x + ex * c - ey * q, Y = y + ex * q + ey * c; this.eyes[i].setPosition(X, Y).setScale(s / 1.4 * .92); this.eg[i].setPosition(X, Y).setScale((1 + Math.sin(T * 9) * .12 + (this.phase === 2 ? .5 : 0)) * s).setAlpha(.7); this.paws[i].setPosition(x + d * 190 * s + Math.sin(T * 1.7 + d) * 10, y + (170 + Math.sin(T * 2 + d) * 16) * s).setScale(s / 1.4 * 1.05).setRotation(d * -.12); });
    for (const [k, t] of this.tails.entries()) { t.a += (this.angle(k, this.tails.length) - t.a) * Math.min(1, dt * 3); t.update(x + (t.i - 4) * 14 * s, y + 30 * s, T * (1 + this.phase * .35), s * 1.12); t.orb.setPosition(t.tip.x, t.tip.y); t.og.setPosition(t.tip.x, t.tip.y); }
    if (this.live && g.state === 'boss') this.fight(dt);
  }
  fight(dt) {
    const g = this.g, ph = this.phase; this.cool -= dt; this.teq -= dt; this.wkn -= dt; g.speed = [430, 480, 540][ph] * (g.v.tall ? .88 : 1); if (this.cool > 0) return;
    const v = [560, 620, 690][ph] * (g.v.tall ? .8 : 1), T = (this.x - 60 - g.v.px) / v, th = (k, d, o = {}) => g.wait(Math.max(0.01, d)).then(() => { if (!this.live) return; this.open = .3; audio.fx('jump2'); g.spawn(k, T, { v, from: -this.y - 70, ...o }); });
    const spear = (hi, d = 0) => { audio.fx('warn'); const e = g.spawn(hi ? 'spearHigh' : 'spearLow', 1.05 + d, { v: 1700 }); e.warn = g.add.image(g.v.W - 60, -(hi ? 150 : 44), 'warn').setScale(.55).setDepth(44); };
    const wine = (d, y) => [0, .13, .26].forEach((q) => g.spawn('wine', T + d + q + .3, { v: g.speed, y }));
    const A = { low: () => { th('bottle', 0); wine(0, 175); return .5; }, high: () => { th('fly', 0); wine(0, 40); return .5; }, low2: () => { th('bottle', 0); th('pack', .95); return 1.4; }, mix: () => { th('bottle', 0); th('fly', 1.0); return 1.4; }, mix2: () => { th('fly', 0); th('jug', .95); return 1.4; },
      sl: () => { spear(false); return .9; }, sh: () => { spear(true); return .9; }, wave: () => { audio.fx('warn'); g.spawn('wave', T + .5, { v }); this.open = .8; audio.fx('roar'); return 1.1; }, ss: () => { spear(false); spear(true, .95); return 1.9; }, mix3: () => { th('bottle', 0); th('fly', .9); th('bottle', 1.8); return 2.2; }, wf: () => { g.spawn('wave', T + .4, { v }); th('fly', 1.35); this.open = .8; return 1.9; } };
    const list = [['low', 'high', 'low2', 'mix', 'sl'], ['low2', 'mix', 'mix2', 'sl', 'sh', 'wave'], ['mix3', 'ss', 'wf', 'mix2', 'wave', 'mix']][ph]; let n; do n = pick(list); while (n === this.last); this.last = n; const len = A[n]();
    this.cool = len + [1.25, 1.0, .82][ph]; if (this.teq <= 0) { this.teq = [4.4, 4.2, 4.0][ph]; g.spawn('tequila', T + len + .42, { v: g.speed * T / T, y: pick([85, 120, 170]) }); this.cool += .35; } if (this.wkn <= 0) { this.wkn = 15; g.spawn('whisky', T + len + .2, { y: 90 }); }
  }
  hit() {
    if (!this.live || !this.tails.length) return; const g = this.g, t = this.tails.pop(); this.left--; this.flinch = 1; this.open = .7; audio.fx('tail'); if (this.left % 3 === 0) audio.fx('roar'); g.shake(20); g.buzz(70); ui.flash('#e6b0ff', 300, .6);
    const { x, y } = t.tip; g.pFire.explode(36, x, y); g.pFire.explode(24, this.x, this.y); g.pSpark.explode(24, this.x - 60, this.y); g.ringFx(this.x, this.y, 0xff9af0, 3.4); g.addScore(1500, this.x, this.y - 150, '#ffb0ff', `CODA ${9 - this.left}/9`); ui.runes(this.left);
    t.o.setDepth(7); g.tweens.add({ targets: t, len: 0, a: t.a * 2.2, duration: 620, ease: 'Cubic.easeIn', onUpdate: () => t.update(this.x, this.y + 30, g.time0, this.s), onComplete: () => { t.destroy(); } }); t.og.destroy(); g.tweens.add({ targets: t.orb, scale: 1.7, alpha: 0, duration: 500, onComplete: () => t.orb.destroy() });
    if (this.left === 6 || this.left === 3) { g.checkpoint = { left: this.left, score: g.score }; this.cool = Math.max(this.cool, 1.6); } const c = this.left <= 2 ? 2 : this.left <= 4 ? 1 : this.left <= 6 ? 0 : -1; if (c >= 0) this.crack.setVisible(true).setTexture('crack' + c);
    if (TAUNT[this.left] && this.left) ui.hint('“' + TAUNT[this.left] + '”', 2.6); if (!this.left) { this.live = false; g.finale(); }
  }
  async die() {
    const g = this.g; this.open = 9; this.flinch = 3; audio.fx('roar'); for (let i = 0; i < 7; i++) { g.pFire.explode(22, this.x + rnd(-130, 130), this.y + rnd(-120, 120)); g.shake(14); audio.fx('smash'); await g.wait(.06); }
    audio.fx('shatter'); ui.flash('#fff', 1500, 1); g.shake(40); g.buzz(400); g.pShard.explode(110, this.x, this.y); g.pFire.explode(90, this.x, this.y); g.ringFx(this.x, this.y, 0xffffff, 12, 1200); g.ringFx(this.x, this.y, 0xa04bff, 8, 900);
    for (const o of this.all()) o.setVisible(false);
  }
  all() { return [this.halo, this.jaw, this.mask, this.crack, ...this.eyes, ...this.eg, ...this.paws]; }
  destroy() { this.live = false; this.all().forEach((o) => o.destroy()); this.tails.forEach((t) => { t.destroy(); t.orb.destroy(); t.og.destroy(); }); this.tails = []; }
}
