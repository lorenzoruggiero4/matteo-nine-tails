// Duello finale: Danilo l'egoista. Lancia quello che trova; la sua mossa finale è un balletto che inverte i comandi.
import { DFRAME } from './danilo-art.js?v=4';
import { TAU } from './art.js?v=4';
import { audio } from './audio.js?v=4';
import { ui } from './ui.js?v=4';
import { TAUNT_D } from './levels.js?v=4';
const pick = Phaser.Utils.Array.GetRandom, rnd = Phaser.Math.FloatBetween;
const LOW = ['glass', 'plate', 'chair'], HIGH = ['spoon', 'spoon', 'slipper', 'phone'], SCALE = 1.12;

export class Duel {
  constructor(g, hp) {
    this.g = g; this.hp = hp; this.live = false; this.cool = 1.6; this.teq = .8; this.wk = 14; this.off = 420; this.pose = null; this.poseT = 0; this.danceT = 0; this.lights = []; this.extra = []; this.nextDance = hp > 66 ? 66 : hp > 33 ? 33 : 12;
    this.shadow = g.add.image(0, 4, 'shadow').setDepth(9).setScale(1.2); this.im = g.add.sprite(0, 0, 'danilo', 'idle0').setOrigin(DFRAME.ox / DFRAME.w, DFRAME.oy / DFRAME.h).setScale(SCALE / DFRAME.s).setFlipX(true).setDepth(12); this.place();
  }
  place() { const v = this.g.v; this.bx = v.W - (v.tall ? 105 : Math.max(150, v.W * .15)); this.x = this.bx + this.off; }
  async enter() { this.g.tweens.add({ targets: this, off: 0, duration: 800, ease: 'Back.easeOut' }); this.set('throw', .9); await this.g.wait(1.1); }
  begin() { this.live = true; }
  set(p, t) { this.pose = p; this.poseT = t; }
  get phase() { return this.hp > 66 ? 0 : this.hp > 33 ? 1 : 2; }

  update(dt) {
    const g = this.g; this.poseT -= dt; if (this.poseT <= 0 && this.pose !== 'ko') this.pose = null; const a = this.danceT > 0 && this.pose !== 'hurt' ? 'dance' : this.pose || 'idle';
    this.x = this.bx + this.off + (a === 'hurt' ? Math.sin(g.time0 * 60) * 7 : 0) + (a === 'dance' ? Math.sin(g.time0 * 5) * 16 : 0); this.im.setPosition(this.x, 3).anims.play(a + 'D', true); this.shadow.setX(this.x);
    if (this.danceT > 0) { this.danceT -= dt; this.lights.forEach((l, i) => l.setRotation(Math.sin(g.time0 * 2.4 + i * 1.3) * .5).setAlpha(.35 + Math.sin(g.time0 * 9 + i) * .15)); if ((this.ring = (this.ring || 0) - dt) <= 0) { this.ring = .34; const r = g.add.image(this.x, -110, 'ring').setTint(pick([0xff7af0, 0x7af0ff, 0xffe27a])).setBlendMode('ADD').setScale(.15).setDepth(11), n = g.add.image(this.x, -170, 'note').setScale(.6).setDepth(25); g.tweens.add({ targets: r, x: g.v.px, scale: 1.1, alpha: 0, duration: 900, onComplete: () => r.destroy() }); g.tweens.add({ targets: n, x: n.x - rnd(60, 280), y: rnd(-330, -230), angle: rnd(-40, 40), alpha: 0, duration: 1100, onComplete: () => n.destroy() }); } if (this.danceT <= 0) this.stopDance(); }
    if (g.charm > 0) { g.charm -= dt; if (g.charm <= 0) { ui.charm(false); if (g.state === 'duel') ui.hint('Comandi normali!', 1.2); } }
    if (this.live && g.state === 'duel') this.fight(dt);
  }
  toss(kind, delay, v) { const g = this.g; g.wait(Math.max(.01, delay)).then(() => { if (!this.live || g.state !== 'duel') return; if (this.danceT <= 0) this.set('throw', .34); audio.fx('throwIt'); g.spawn(kind, (this.x - 40 - g.v.px) / v, { v, from: 120 }); }); }
  fight(dt) {
    const g = this.g, ph = this.phase; this.cool -= dt; this.teq -= dt; this.wk -= dt; if (g.mode?.k === 'nani' || this.cool > 0) return;
    const v = [500, 570, 640][ph] * (g.v.tall ? .82 : 1) * (g.charm > 0 ? .85 : 1), T = (this.x - 40 - g.v.px) / v, lo = () => pick(LOW), hi = () => pick(HIGH);
    if (this.hp <= this.nextDance && this.danceT <= 0) return this.dance();
    const A = [[[lo(), 0]], [[hi(), 0]], [[lo(), 0], [hi(), 1.0]], [[hi(), 0], [lo(), .95]], [[lo(), 0], [lo(), .95]], [[lo(), 0], [hi(), .9], [lo(), 1.8]], [[hi(), 0], [hi(), .5], [lo(), 1.45]]], pool = g.charm > 0 ? [0, 1, 2] : [[0, 1, 2, 3, 0, 1], [2, 3, 4, 1, 5], [3, 4, 5, 6, 2]][ph]; let n; do n = pick(pool); while (n === this.last && pool.length > 1); this.last = n;
    const s = A[n], len = s[s.length - 1][1]; s.forEach(([k, d]) => { this.toss(k, d, v); const y = LOW.includes(k) ? 180 : 40; [0, .13, .26].forEach((q) => g.spawn('wine', T + d + q - .1, { v: 430, y })); });
    this.cool = len + [1.3, 1.1, .95][ph] + (g.charm > 0 ? .3 : 0); if (this.teq <= 0) { this.teq = [4.0, 3.8, 3.6][ph]; g.spawn('tequila', T + len + .5, { v: 430, y: pick([80, 110, 165]) }); this.cool += .35; } if (this.wk <= 0) { this.wk = 15; g.spawn('whisky', T + len + .25, { v: 430, y: 90 }); }
    if (Math.random() < .28) g.pop(this.x - 30, -265, pick(TAUNT_D), '#ffd0c0', g.v.tall ? 15 : 20);
  }
  dance() { // BALLETTO INCANTATORE
    const g = this.g, d = this.phase === 2 ? 6.2 : 5.2; this.nextDance = this.hp > 33 ? 33 : this.hp > 12 ? 12 : -1; g.checkpoint = { duel: Math.max(this.hp, 5), score: g.score }; this.danceT = d + 1.2; this.cool = 1.9; g.charm = d + 1.2; ui.charm(true); audio.fx('charm'); audio.fx('warn'); g.shake(8); g.p.hold = g.p.down = false;
    ui.hint('BALLETTO INCANTATORE! Comandi invertiti: SALTA e SCIVOLA scambiati!', 3.6); [0xff4ad0, 0x4ad8ff, 0xffd23e, 0x7aff6a].forEach((c, i) => this.lights.push(g.add.image(g.v.W * (.2 + i * .2), -g.v.ground - 40, 'beam').setOrigin(.5, 0).setDisplaySize(150, g.v.ground + 160).setTint(c).setBlendMode('ADD').setDepth(8)));
  }
  stopDance() { this.danceT = 0; this.lights.forEach((l) => l.destroy()); this.lights = []; }

  burp(big) { // RUTTO A ULTRASUONI: spezza anche l'incantesimo
    const g = this.g, p = g.p, n = big ? 3 : 1; p.cast = big ? .75 : .42; audio.fx('burp', big); g.shake(big ? 24 : 13); g.buzz(big ? 160 : 70); ui.flash('#c8ff4a', 300, .45); g.pop(g.mt.x + 150, -p.h - 190, big ? 'BUUUUUUURP!!!' : 'BUUURP!', '#d6ff4a', big ? 40 : 30); if (g.charm > 0) { g.charm = .01; this.stopDance(); }
    for (let i = 0; i < n; i++) g.wait(.01 + i * .17).then(() => { if (g.duel !== this) return; const x = g.mt.x + 55, y = -p.h - 110, im = g.add.image(x, y, 'burp').setScale(.2).setDepth(28); g.tweens.add({ targets: im, scale: big ? 1.0 : .82, duration: 420 }); g.blasts.push({ im, x, y, vx: 1050, vy: 0, dmg: big ? 9 : 12 }); });
  }
  mariachi() { // MOSSA FINALE: i Nani Mariachi
    const g = this.g, ok = () => g.duel === this && this.live; g.mode = { k: 'nani', t: 5.1 }; g.charm = g.charm > 0 ? .01 : 0; this.stopDance(); this.cool = 5.6; ui.cut('¡Los Nani Mariachi!', 3, 'happy', true); audio.fx('mariachi'); g.shake(14); g.buzz([40, 40, 100]); const gap = (this.bx - g.v.px) / 4.6, N = [0, 1, 2].map((i) => { const o = g.add.image(-120 - i * 90, 4, `nano${i}0`).setOrigin(.5, 144 / 150).setScale(.5 * 1.1).setDepth(22 + i); o.tx = g.v.px + gap * (i + .95); this.extra.push(o); g.tweens.add({ targets: o, x: o.tx, duration: 700, delay: 250 + i * 130, ease: 'Sine.easeOut' }); g.tweens.add({ targets: o, y: -24, duration: 150, yoyo: true, repeat: 15 }); return o; });
    const beat = (k) => { if (!ok()) return; N.forEach((o, i) => o.setTexture(`nano${i}${k % 2}`)); }; for (let k = 0; k < 14; k++) g.wait(.4 + k * .16).then(() => beat(k));
    for (let k = 0; k < 6; k++) g.wait(1.3 + k * .24).then(() => { if (!ok()) return; const o = N[k % 3], m = g.add.image(o.x + 20, -100, 'maraca').setScale(.5).setDepth(27); this.extra.push(m); audio.fx('throwIt'); g.tweens.add({ targets: m, x: this.x, angle: 720, duration: 420 }); g.tweens.add({ targets: m, y: -260, duration: 210, yoyo: true, ease: 'Sine.easeOut', onComplete: () => { m.destroy(); if (ok()) { audio.fx('bonk'); this.hit(3); } } }); });
    for (let k = 0; k < 24; k++) g.wait(3.1 + k * .055).then(() => { if (!ok()) return; if (k === 0) { audio.fx('fire'); g.pop(g.v.W / 2, -300, '¡TEQUILA INFUOCATA!', '#ffb02e', g.v.tall ? 24 : 38); N.forEach((o, i) => o.setTexture(`nano${i}2`)); } g.shake(7); N.forEach((o) => { for (let q = 0; q < 2; q++) { const f = g.add.image(o.x + 26, o.y - 62, 'flame').setTint(pick([0xff5a1c, 0xffb02e, 0xffe27a])).setBlendMode('ADD').setScale(.4).setAngle(90).setDepth(29); g.tweens.add({ targets: f, x: this.x + rnd(-20, 40), y: rnd(-190, -40), scale: rnd(1, 1.9), alpha: .2, duration: rnd(260, 420), onComplete: () => f.destroy() }); } }); if (k % 6 === 5) this.hit(6); });
    g.wait(4.7).then(() => { if (g.duel !== this) return; audio.fx('victory'); g.pop(g.v.W / 2, -300, '¡OLÉ!', '#ffe27a', 40); N.forEach((o, i) => { o.setTexture(`nano${i}1`).setFlipX(true); g.tweens.add({ targets: o, x: -160, duration: 700, delay: i * 90, onComplete: () => o.destroy() }); }); });
  }
  hit(d) {
    if (!this.live) return; const g = this.g; this.hp = Math.max(0, this.hp - d); ui.foe(this.hp); this.set('hurt', .5); audio.fx('bonk'); g.shake(9); g.pSpark.explode(12, this.x - 20, -110); g.addScore(d * 100, this.x, -230, '#d6ff4a'); if (this.hp <= 0) this.ko();
  }
  ko() { const g = this.g; this.live = false; this.stopDance(); this.pose = 'ko'; audio.fx('tail'); audio.fx('shatter'); ui.flash('#fff', 700, .9); g.shake(34); g.buzz(300); g.ringFx(this.x, -80, 0xffffff, 7); g.pSpark.explode(50, this.x, -90); ui.pop(.5, .34, 'K.O.!', '#ffc62e', g.v.tall ? 70 : 110); this.clearExtra(1200); g.duelWon(); }
  clearExtra(ms = 0) { const l = this.extra; this.extra = []; if (!ms) return l.forEach((o) => o.destroy()); l.forEach((o) => o.active && this.g.tweens.add({ targets: o, x: -200, duration: ms, onComplete: () => o.destroy() })); }
  destroy() { this.live = false; this.stopDance(); this.clearExtra(); this.im.destroy(); this.shadow.destroy(); }
}
