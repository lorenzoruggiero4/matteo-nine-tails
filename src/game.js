import { bakeMatteo, FRAMES } from './matteo-art.js?v=4';
import { bakeItems, bakeFx, bakeBoss, TAU, PAD } from './art.js?v=4';
import { buildWorld, WORLDS, LW, LH } from './worlds.js?v=4';
import { LEVELS, PATTERNS, HURT, DEATH, TAUNT, ABIL, DUEL_ABIL, HURT_D, DEATH_D } from './levels.js?v=4';
import { audio } from './audio.js?v=4';
import { ui, $, fmt } from './ui.js?v=4';
import { view, setQuality } from './main.js?v=4';
import { Tail } from './tail.js?v=4';
import { Boss } from './boss.js?v=4';
import { Duel } from './duel.js?v=4';
import { bakeDuel } from './danilo-art.js?v=4';

const G = 2700, JUMP = 985, JUMP2 = 900, HEARTS = 5, SZ = .58; // SZ = grandezza degli ostacoli d'acqua
const rnd = Phaser.Math.FloatBetween, pick = Phaser.Utils.Array.GetRandom, lerp = Phaser.Math.Linear, clamp = Phaser.Math.Clamp;
// Hitbox volutamente più piccole del disegno: si perde solo quando è giusto perdere.
export const KIND = {
  bottle: { w: 30, lo: 0, hi: 78, oy: .955 }, pack: { w: 92, lo: 0, hi: 72, oy: .955 }, jug: { w: 66, lo: 0, hi: 104, oy: .965 }, tower: { w: 60, lo: 0, hi: 190, oy: .978 },
  roll: { w: 70, lo: 0, hi: 88, oy: .5, spin: true, cy: 58, extra: .3 }, fly: { w: 54, lo: 108, hi: 188, oy: .55, cy: 148 }, wave: { w: 92, lo: 0, hi: 112, oy: .97 },
  spearLow: { w: 280, lo: 0, hi: 66, cy: 44 }, spearHigh: { w: 280, lo: 108, hi: 190, cy: 150 },
  // quello che Danilo trova davanti a sé: basso si salta, alto si schiva
  glass: { w: 36, lo: 0, hi: 64, cy: 36, spin: true }, plate: { w: 50, lo: 0, hi: 78, cy: 46, spin: true }, chair: { w: 64, lo: 0, hi: 104, cy: 62 },
  spoon: { w: 44, lo: 108, hi: 184, cy: 148, spin: true }, slipper: { w: 54, lo: 108, hi: 180, cy: 146, spin: true }, phone: { w: 44, lo: 108, hi: 186, cy: 148, spin: true },
  wine: { get: 1 }, whisky: { get: 1 }, tequila: { get: 1 },
};

export class Game extends Phaser.Scene {
  constructor() { super('game'); }

  create() {
    bakeItems(this); bakeFx(this); bakeBoss(this); bakeMatteo(this, 0); bakeMatteo(this, 1);
    document.querySelectorAll('[data-i]').forEach((cv) => { const s = this.textures.get(cv.dataset.i).getSourceImage(); cv.width = s.width; cv.height = s.height; cv.getContext('2d').drawImage(s, 0, 0); });
    this.v = view(); this.time0 = 0; this.run = 0; this.timers = []; this.ents = []; this.blasts = []; this.state = 'title'; this.slow = 1; this.scroll = 0; this.speed = 0; this.shakeA = 0;
    this.best = 0; try { this.best = +localStorage.getItem('mnt-best') || 0; } catch { /* ignora */ }

    this.sky = this.add.image(0, 0, 'glow').setOrigin(0).setDepth(-100);
    this.orbHalo = this.add.image(0, 0, 'glow').setDepth(-99).setBlendMode('ADD').setScale(7);
    this.orb = this.add.image(0, 0, 'glow').setDepth(-98); this.orbDisc = this.add.circle(0, 0, 96, 0xffffff).setDepth(-98);
    this.layers = [];
    this.fxB = this.add.particles(0, 0, 'flame', { emitting: false, speed: { min: 40, max: 220 }, angle: { min: 150, max: 260 }, scale: { start: .7, end: 0 }, lifespan: 480, blendMode: 'ADD', tint: [0xff8a1c, 0xffc62e, 0xff4a1c] }).setDepth(18);
    this.shadow = this.add.image(0, 2, 'shadow').setDepth(9);
    this.aura = this.add.image(0, 0, 'glow').setBlendMode('ADD').setDepth(17).setTint(0xff8a1c).setAlpha(0);
    this.tails = [];
    this.mt = this.add.sprite(0, 0, 'matteo0', 'idle0').setDepth(20);
    const E = (k, o, d = 30) => this.add.particles(0, 0, k, { emitting: false, ...o }).setDepth(d);
    this.pSpark = E('spark', { speed: { min: 80, max: 420 }, scale: { start: .8, end: 0 }, rotate: { min: 0, max: 360 }, lifespan: { min: 300, max: 700 }, blendMode: 'ADD' });
    this.pDrop = E('dot', { speed: { min: 120, max: 520 }, angle: { min: 200, max: 340 }, gravityY: 1300, scale: { start: .75, end: .1 }, lifespan: 700, tint: [0x58c4ff, 0xc9f1ff, 0x2a86e6] });
    this.pPois = E('smoke', { speed: { min: 20, max: 120 }, scale: { start: .3, end: 1.1 }, alpha: { start: .9, end: 0 }, lifespan: 900, tint: [0x35d0ff, 0x7a5bff] });
    this.pDust = E('smoke', { speed: { min: 20, max: 110 }, angle: { min: 190, max: 260 }, scale: { start: .16, end: .6 }, alpha: { start: .55, end: 0 }, lifespan: 420, tint: 0xfff0dc }, 10);
    this.pShard = E('shard', { speed: { min: 200, max: 1100 }, gravityY: 700, rotate: { start: 0, end: 540 }, scale: { start: 1.1, end: 0 }, lifespan: { min: 700, max: 1500 } }, 60);
    this.pFire = E('flame', { speed: { min: 60, max: 420 }, scale: { start: 1.1, end: 0 }, lifespan: { min: 400, max: 1000 }, blendMode: 'ADD', tint: [0xa04bff, 0xff5cf0, 0x58c4ff] }, 32);
    this.pAmb = null;
    this.sealC = this.add.container(0, 0).setDepth(-60).setVisible(false);
    this.sealI = this.add.image(0, 0, 'seal').setScale(1 / 1.2).setBlendMode('ADD'); this.sealRunes = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU - TAU / 4; return this.add.image(Math.cos(a) * 252, Math.sin(a) * 252, 'rune' + i).setScale(.72); });
    this.sealC.add([this.add.image(0, 0, 'glow').setScale(7).setBlendMode('ADD').setTint(0xff5a2e).setAlpha(.35), this.sealI, ...this.sealRunes]);

    this.p = { h: 0, vy: 0, jumps: 0, slide: 0, inv: 0, hurt: 0, cast: 0, grab: 0, form: 0, hold: false, buf: 0, dx: 0, lift: 0 };
    this.world(0); this.layout(this.v); this.bind(); this.home();
    $('bStart').disabled = false; $('bStart').textContent = 'START THE LEGEND'; this.bakeFinal = () => { if (!this.textures.exists('matteo2')) bakeMatteo(this, 2); };
  }

  // ------------------------------------------------------------ mondo e layout
  world(n) {
    this.layers.forEach((l) => l.im.forEach((i) => i.destroy())); this.pAmb?.destroy();
    buildWorld(this, n); this.wn = n; const w = WORLDS[n];
    this.sky.setTexture('w_sky');
    this.layers = [['cloud', .04, -90, LW, 420], ['far', .12, -80, LW, LH], ['mid', .32, -70, LW, LH], ['near', .62, -50, LW, LH], ['ground', 1, -10, 1024, 800], ['fore', 1.55, 70, 1024, 150]].map(([k, par, d, lw, lh]) => {
      const n2 = Math.ceil(2400 / lw) + 1, im = Array.from({ length: n2 }, () => this.add.image(0, 0, 'w_' + k).setOrigin(0).setDepth(d).setDisplaySize(lw + 1, lh)); return { k, par, lw, lh, im };
    });
    this.orb.setTint(w.orbHalo).setScale(4); this.orbHalo.setTint(w.orbHalo); this.orbDisc.setFillStyle(w.orb);
    const slowFall = n === 2;
    this.pAmb = this.add.particles(0, 0, w.particle, { x: { min: 0, max: 2200 }, y: slowFall ? { min: -40, max: 60 } : { min: -900, max: -300 }, speedX: { min: -190, max: -70 }, speedY: slowFall ? { min: -130, max: -50 } : { min: 50, max: 120 }, rotate: slowFall ? 0 : { start: 0, end: 360 }, scale: slowFall ? { start: .45, end: 0 } : { min: .4, max: .95 }, alpha: slowFall ? .8 : 1, lifespan: slowFall ? 3600 : 9000, frequency: slowFall ? 130 : 190, tint: w.pTint, blendMode: slowFall ? 'ADD' : 'NORMAL', advance: 6000 }).setDepth(slowFall ? 12 : 40);
    this.layout(this.v);
  }
  layout(v) {
    v.g0 ??= v.ground; v.ground = v.tall && this.state === 'title' ? v.H * .5 : v.g0; // nel titolo verticale il testo sta sotto
    this.v = v; const cam = this.cameras.main; cam.setOrigin(0, 0).setZoom(v.R); this.camBase(0, 0);
    this.sky.setPosition(-60, -v.ground - 60).setDisplaySize(v.W + 120, v.ground + 90);
    const ox = v.tall ? v.W * .52 : v.W * .6, oy = this.wn === 0 ? -430 : v.tall ? -v.ground * .72 : -455; for (const o of [this.orb, this.orbDisc, this.orbHalo]) o.setPosition(ox, oy);
    this.layers.forEach((l) => l.im.forEach((i) => i.setY(l.k === 'ground' ? -12 : l.k === 'fore' ? v.H - v.ground - (v.tall ? 90 : 96) : l.k === 'cloud' ? -Math.min(v.ground, 1000) - 10 + (v.tall ? 60 : 0) : -LH - 8)));
    this.sealC.setPosition(this.sealPos().x, this.sealPos().y); this.boss?.place(); this.duel?.place();
  }
  sealPos() { const v = this.v; return v.tall ? { x: v.W * .5, y: -v.ground * .52 } : { x: v.W * .3, y: -330 }; }
  camBase(x, y) { this.cameras.main.setScroll(x, y - this.v.ground); }
  scr(x, y) { return [x / this.v.W, (y + this.v.ground) / this.v.H]; }
  pop(x, y, t, c, s = 18) { const [a, b] = this.scr(x, y), m = Math.min(.45, t.length * s * .47 / innerWidth); ui.pop(clamp(a, m, 1 - m), Math.max(.12, b), t, c, s); }

  // ------------------------------------------------------------ input
  bind() {
    const K = { ArrowUp: 'j', Space: 'j', KeyW: 'j', ArrowDown: 's', KeyS: 's', KeyX: 'x' }, act = { j: () => { this.p.hold = true; this.jump(); }, s: () => { this.p.down = true; this.slide(); }, x: () => this.power() };
    const press = (k) => act[this.charm > 0 ? { j: 's', s: 'j', x: 'x' }[k] : k](); // sotto incantesimo i comandi si invertono
    addEventListener('keydown', (e) => {
      if (e.repeat) { if (K[e.code]) e.preventDefault(); return; }
      if (e.code === 'KeyM') return $('bMute').click(); if (e.code === 'Escape' || e.code === 'KeyP') return this.pause(!this.paused);
      if (['Space', 'Enter', 'ArrowUp', 'KeyX'].includes(e.code) && ui.skip()) { e.preventDefault(); return; }
      const k = K[e.code]; if (!k || !this.active()) return; e.preventDefault(); audio.unlock(); press(k);
    });
    addEventListener('keyup', (e) => { if (K[e.code] === 'j' || K[e.code] === 's') this.p.hold = this.p.down = false; });
    const btn = (id, k) => { const b = $(id); const up = () => { b.classList.remove('dn'); if (k !== 'x') this.p.hold = this.p.down = false; };
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); audio.unlock(); b.classList.add('dn'); if (this.active()) press(k); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, up); b.addEventListener('contextmenu', (e) => e.preventDefault()); };
    btn('tJump', 'j'); btn('tSlide', 's'); btn('tPower', 'x');
    // Tocco libero sullo schermo: tap = salto, trascinamento in giù = scivolata
    let sy = 0, used = true; const g = $('game');
    g.addEventListener('pointerdown', (e) => { audio.unlock(); if (ui.skip() || !this.active()) return; sy = e.clientY; used = false; });
    g.addEventListener('pointermove', (e) => { if (!used && e.clientY - sy > 34) { used = true; press('s'); this.p.down = false; } else if (!used && sy - e.clientY > 24) { used = true; press('j'); } });
    addEventListener('pointerup', () => { if (!used) { used = true; press('j'); this.wait(.18).then(() => { this.p.hold = this.p.down = false; }); } else if (!$('tJump').classList.contains('dn')) this.p.hold = false; });
    document.addEventListener('touchmove', (e) => { if (!e.target.closest?.('.scr')) e.preventDefault(); }, { passive: false }); document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (this.active()) this.pause(true); else audio.suspend(true); } else if (!this.paused) audio.suspend(false); });
    const on = (id, f) => $(id).addEventListener('click', () => { audio.unlock(); audio.fx('ui'); $(id).blur(); f(); });
    on('bStart', () => this.start()); on('bAgain', () => this.start()); on('bRetry', () => this.retry()); on('bHome', () => this.home()); on('bQuit', () => { this.pause(false); this.home(); });
    on('bPause', () => this.pause(true)); on('bResume', () => this.pause(false)); on('bShare', () => this.share());
  }
  active() { return !this.paused && (this.state === 'run' || this.state === 'boss' || this.state === 'duel'); }
  pause(v) { if (v && !this.active()) return; if (!v && !this.paused) return; this.paused = v; ui.screen(v ? 'pause' : null); audio.suspend(v); if (v) this.tweens.pauseAll(); else this.tweens.resumeAll(); }
  async share() {
    const url = location.href.split('#')[0], text = `Ho sconfitto la Volpe a Nove Code con ${fmt(this.score)} punti. L’acqua è veleno. Tocca a te:`;
    try { if (navigator.share) { await navigator.share({ title: document.title, text, url }); return; } throw 0; }
    catch (e) { if (e?.name === 'AbortError') return; try { await navigator.clipboard.writeText(text + ' ' + url); $('bShare').textContent = 'Link copiato!'; } catch { $('bShare').textContent = 'Copia il link dalla barra degli indirizzi'; } }
  }

  // Attese legate al tempo di gioco: si fermano in pausa e muoiono se la partita cambia
  wait(s) { const run = this.run; return new Promise((r) => this.timers.push({ s, r, run })); }
  tw(targets, props, dur, ease = 'Sine.easeInOut', extra = {}) { return new Promise((r) => this.tweens.add({ targets, ...props, duration: dur * 1000, ease, ...extra, onComplete: r })); }
  shake(a) { this.shakeA = Math.max(this.shakeA, a); }
  buzz(ms) { try { navigator.vibrate?.(ms); } catch { /* non supportato */ } }

  // ------------------------------------------------------------ flusso di gioco
  clear() {
    this.run++; this.timers = []; this.ents.forEach((e) => this.drop(e)); this.ents = []; this.blasts.forEach((b) => b.im.destroy()); this.blasts = []; this.boss?.destroy(); this.boss = null; this.duel?.destroy(); this.duel = null; this.charm = 0; ui.charm(false); ui.duel(false); this.tails.forEach((t) => t.destroy()); this.tails = []; this.tweens.killAll();
    this.sealC.setVisible(false).setScale(1).setAlpha(1).setDepth(-60); this.slow = 1; this.mode = null; this.beam?.destroy(); this.beam = null; this.dark?.destroy(); this.dark = null; this.cameras.main.setAlpha(1);
    Object.assign(this.p, { h: 0, vy: 0, jumps: 0, slide: 0, inv: 0, hurt: 0, cast: 0, grab: 0, form: 0, dx: 0, lift: 0, pose: null, scale: 1 }); this.mt.setAlpha(1).clearTint(); ui.vig('power', false); ui.vig('poison', false); ui.hideStory(); ui.boss(false); $('flash').getAnimations().forEach((a) => a.cancel()); $('hint').classList.remove('on');
  }
  home() {
    this.clear(); this.state = 'title'; if (this.wn !== 0) this.world(0); else this.layout(this.v); ui.playing(false); ui.screen('title'); this.speed = 60; this.p.pose = 'idle';
    $('best').textContent = this.best ? `Record: ${fmt(this.best)} punti` : ''; audio.play('title');
    this.sealC.setVisible(true).setAlpha(.55).setScale(.86); this.sealRunes.forEach((r) => r.setTint(0xffe0b0)); this.sealI.setTint(0xffb070);
  }
  start() { this.score = 0; this.mult = 1; this.chain = 0; this.hp = HEARTS; this.en = 0; this.runes = 0; this.deaths = 0; this.teq = 0; this.clock = 0; this.tips = {}; this.level(0); }
  async level(n) {
    this.clear(); const run = this.run, L = LEVELS[n]; this.state = 'intro'; this.ln = n; ui.screen(null); ui.playing(false); this.speed = L.speed[0] * .7; this.p.pose = 'run'; audio.play(L.music);
    if (this.wn !== n) { ui.flash('#1a0f1f', 700, 1); this.world(n); } else this.layout(this.v);
    this.save = { score: this.score, runes: this.runes, en: this.en };
    await ui.story(L.story); if (run !== this.run) return;
    ui.card(L); audio.fx('thud'); await this.wait(1.5);
    this.p.pose = null; this.state = 'run'; this.lt = 0; this.next = .2; this.ti = 0; this.wk = 12; this.queue = n === 0 ? ['one', 'duck'] : []; this.sync(); ui.playing(true); ui.boss(false);
    if (n === 0) ui.hint(matchMedia('(pointer:coarse)').matches ? 'Tocca SALTA sopra le bottiglie' : 'Salta con ↑ o SPAZIO', 2.8);
  }
  sync() { ui.hearts(this.hp); ui.runes(this.state === 'boss' ? this.boss?.left ?? 9 : this.runes); ui.score(this.score); ui.combo(this.mult); ui.energy(this.en); }
  retry() { const b = this.checkpoint; this.hp = HEARTS; this.mult = 1; this.chain = 0; if (b?.duel) { this.score = b.score; this.en = 40; this.startDuel(b.duel); } else if (b) { this.score = b.score; this.en = 40; this.startBoss(b.left); } else { Object.assign(this, this.save); this.level(this.ln); } }
  async die() {
    this.state = 'dead'; this.deaths++; this.p.pose = 'hurt'; this.slow = .25; audio.stop(); audio.fx('over'); this.shake(16); const run = this.run; await this.wait(.32); if (run !== this.run) return; this.slow = 1; this.speed = 0; ui.playing(false);
    $('oWhy').textContent = pick(this.duel ? DEATH_D : DEATH); $('oScore').textContent = fmt(this.score); ui.screen('over');
  }
  async levelEnd() {
    this.state = 'clear'; this.p.pose = this.p.h > 0 ? null : 'run'; ui.playing(false); const run = this.run; this.endMode(); this.ents.forEach((e) => e.k.lo !== undefined && this.smash(e, false));
    this.hp = Math.min(HEARTS, this.hp + 2); this.score += 1000; audio.fx('victory'); this.pop(this.v.W / 2, -260, 'LIVELLO SUPERATO +1000', '#ffc62e', 28); await this.wait(1.7); if (run !== this.run) return;
    this.checkpoint = null; if (this.ln < 2) this.level(this.ln + 1); else this.sealScene();
  }

  // ------------------------------------------------------------ il sigillo e la Volpe
  async sealScene() {
    this.clear(); const run = this.run, dead = () => run !== this.run, v = this.v; this.state = 'cine'; ui.playing(false); audio.stop(1.2); this.bakeFinal();
    this.p.pose = 'run'; this.speed = 300; this.sealC.setVisible(true).setAlpha(0).setScale(.4).setDepth(-20); const x = v.tall ? v.W * .55 : v.W * .64, y = v.tall ? -v.ground * .55 : -310; this.sealC.setPosition(x, y); this.sealRunes.forEach((r) => r.setTint(0x55406a)); this.sealI.setTint(0xff4a3a);
    this.tw(this.sealC, { alpha: 1, scale: v.tall ? 1.05 : .9 }, 2, 'Cubic.easeOut'); await this.wait(1.4); if (dead()) return; this.tweens.add({ targets: this, speed: 0, duration: 500 }); await this.wait(.4); this.p.pose = 'idle';
    await ui.story(['Il Sigillo della Volpe a Nove Code…', 'Nove simboli. Nove tequile. Matteo ha studiato per questo momento.']); if (dead()) return;
    this.p.pose = 'power'; audio.fx('charge', 3); this.aura.setAlpha(.9); ui.vig('power');
    for (let i = 0; i < 9; i++) { const r = this.sealRunes[i], o = this.add.image(this.mt.x, -90, 'glow').setTint(0xffb02e).setBlendMode('ADD').setScale(.8).setDepth(50); const a = i / 9 * TAU - TAU / 4, s = this.sealC.scale;
      await this.tw(o, { x: x + Math.cos(a) * 252 * s, y: y + Math.sin(a) * 252 * s }, .26, 'Quad.easeIn'); o.destroy(); if (dead()) return; r.setTint(0xffe27a); this.tweens.add({ targets: r, scale: { from: 1.3, to: .8 }, duration: 260 }); audio.fx('rune', i); this.pSpark.setParticleTint?.(0xffc62e); this.pSpark.explode(8, o.x, o.y); this.shake(3 + i); }
    this.tweens.add({ targets: this.sealC, angle: 200, scale: this.sealC.scale * 1.12, duration: 1100, ease: 'Cubic.easeIn' }); this.shake(12); await this.wait(1); if (dead()) return;
    audio.fx('shatter'); audio.fx('roar'); ui.flash('#fff', 900, 1); this.buzz(200); this.shake(34); this.pShard.explode(90, x, y); this.pFire.explode(60, x, y); this.sealC.setVisible(false).setAngle(0); this.ringFx(x, y, 0xff5a2e, 9); await this.wait(.5); if (dead()) return;
    this.runes = 9; this.startBoss(9, true);
  }
  async startBoss(left, first) {
    if (!first) { this.clear(); if (this.wn !== 2) this.world(2); } this.bakeFinal();
    const run = this.run; this.state = 'cine'; this.speed = 0; this.p.pose = 'idle'; ui.vig('power', false); ui.screen(null); ui.playing(false); this.checkpoint = { left, score: this.score };
    this.boss = new Boss(this, left); audio.fx('roar'); this.shake(22); await this.boss.enter(first); if (run !== this.run) return;
    if (first) { await ui.story(['CHI OSA SVEGLIARMI SENZA NEMMENO UN BICCHIERE D’ACQUA?', TAUNT[9]], 'Volpe a Nove Code', 3); if (run !== this.run) return; await ui.story(['Io l’acqua non la bevo. Io la supero.'], 'Matteo', 2.4); if (run !== this.run) return; }
    ui.card({ kanji: '九', sub: 'Scontro finale', name: 'La Volpe a Nove Code' }); audio.play('boss'); await this.wait(1.4); this.p.pose = null; this.speed = 430; this.state = 'boss'; this.wk = 13; ui.playing(true); ui.boss(true); this.sync(); this.boss.begin();
    if (first) ui.hint('Raccogli tequila, poi colpisci le code col potere!', 3.4);
  }

  // ------------------------------------------------------------ finale
  async finale() {
    const run = this.run, dead = () => run !== this.run, v = this.v; this.state = 'cine'; this.endMode(); ui.playing(false); audio.stop(.3); this.slow = .3; this.ents.forEach((e) => this.drop(e)); this.ents = []; this.p.h = 0; this.p.vy = 0; this.p.slide = 0; this.p.dx = 0; this.p.pose = 'idle';
    this.checkpoint = null; await this.boss.die(); if (dead()) return; this.slow = 1; this.boss.destroy(); this.boss = null;
    this.tweens.add({ targets: this, speed: 0, duration: 900 }); this.score += 9000 + this.hp * 500; await this.wait(.8); if (dead()) return;
    await ui.story(['Silenzio. Le nove code sono cadute.', 'Ma il potere non svanisce. Cerca un corpo. Preferibilmente con la barba.', 'Solo che è la vigilia di Natale. E qualcosa va leggermente storto…']); if (dead()) return;
    // primo risveglio: il Guastanatale a Nove Code
    this.p.pose = 'power'; audio.fx('charge', 2); this.aura.setAlpha(1); ui.vig('power'); this.shake(8); for (let i = 0; i < 6; i++) { this.ringFx(v.px, -90, [0xff7ac8, 0xffc62e][i % 2], 2.4, 520); audio.fx('rune', i); await this.wait(.26); if (dead()) return; }
    bakeDuel(this); if (!this.textures.exists('matteo3')) bakeMatteo(this, 3); ui.cut('Il Guastanatale!', 3, 'shout'); audio.fx('awaken'); await this.wait(.7); if (dead()) return;
    ui.flash('#fff', 1300, 1); this.world(3); this.p.form = 3; this.duelTails(true); audio.fx('shatter'); this.buzz([80, 60, 200]); this.shake(28); this.ringFx(v.px, -100, 0xff7ac8, 8); this.pSpark.explode(50, v.px, -100); await this.wait(1.6); if (dead()) return; ui.vig('power', false); this.p.pose = 'idle';
    await ui.story(['Pelliccia fucsia, corna con le lucine, nove code e un alito che piega i lampioni.', 'Cassino festeggia. Finché, dal bancone in fondo, una voce…']); if (dead()) return; this.startDuel(100, true);
  }
  duelTails(anim) { for (let i = 0; i < 9; i++) { const t = new Tail(this, 'tailFesta', 16, 18); t.a = (i - 4) * .27 - 1.0; t.i = i; t.L = 150 + (i % 3) * 16; t.w = .4; t.len = anim ? 0 : 1; this.tails.push(t); if (anim) this.tweens.add({ targets: t, len: 1, duration: 500, delay: i * 90, ease: 'Back.easeOut' }); } }
  async startDuel(hp, first) {
    if (!first) { this.clear(); bakeDuel(this); if (!this.textures.exists('matteo3')) bakeMatteo(this, 3); if (this.wn !== 3) this.world(3); this.p.form = 3; this.duelTails(); } this.bakeFinal();
    const run = this.run, dead = () => run !== this.run; this.state = 'cine'; this.speed = 0; this.p.pose = 'idle'; this.checkpoint = { duel: hp, score: this.score }; if (first) this.hp = HEARTS; ui.screen(null); ui.playing(false);
    this.duel = new Duel(this, hp); await this.duel.enter(); if (dead()) return;
    if (first) { await ui.story(['Fermi tutti. Quella tequila è MIA. Pure il vino. Pure le sedie.'], 'Danilo l’egoista', 3); if (dead()) return; await ui.story(['Danilo. Non hai mai offerto un giro. Stasera paghi tutto.'], 'Matteo', 3); if (dead()) return; }
    ui.card({ kanji: '酒', sub: 'Duello all’ultimo sorso', name: 'Danilo l’Egoista' }); audio.play('duel'); await this.wait(1.5); if (dead()) return; this.p.pose = null; this.state = 'duel'; ui.playing(true); ui.duel(true, DUEL_ABIL); ui.foe(hp); ui.hearts(this.hp); ui.score(this.score); ui.combo(this.mult); this.duel.begin(); if (first) ui.hint('Schiva tutto. Bevi tequila. RUTTA.', 3.2);
  }
  async duelWon() {
    const run = this.run, dead = () => run !== this.run; this.state = 'cine'; this.endMode(); this.charm = 0; ui.charm(false); ui.playing(false); ui.duel(false); audio.stop(.3); this.ents.forEach((e) => this.drop(e)); this.ents = []; this.checkpoint = null; Object.assign(this.p, { h: 0, vy: 0, slide: 0, pose: 'idle' }); this.slow = .3; this.score += 15000 + this.hp * 1000; await this.wait(.45); if (dead()) return; this.slow = 1; audio.fx('victory'); await this.wait(1.2); if (dead()) return;
    await ui.story(['E va bene… va bene! Stavolta… offro io.'], 'Danilo l’egoista', 3); if (dead()) return; await ui.story(['Cassino ammutolisce. Qualcuno piange. Un miracolo di Natale.', 'E davanti a un gesto simile, il potere di Matteo trova finalmente la sua vera forma.']); if (dead()) return; this.ascend();
  }

  async ascend() {
    const run = this.run, dead = () => run !== this.run, v = this.v; const old = this.tails; this.tails = []; old.forEach((t) => this.tweens.add({ targets: t, len: 0, duration: 500, onUpdate: () => this.poseTail(t), onComplete: () => t.destroy() }));
    // il potere delle code entra in Matteo
    const hero = this.heroPos(); this.p.pose = 'power'; audio.fx('charge', 3.4);
    this.dark = this.add.rectangle(-60, -v.ground - 60, v.W + 120, v.H + 120, 0x0c0418).setOrigin(0).setAlpha(0).setDepth(14); this.tw(this.dark, { alpha: .82 }, 1.6);
    this.tw(this.p, { dx: hero.x - v.px, lift: 60, scale: hero.s }, 2.8); this.beam = this.add.image(hero.x, 0, 'beam').setDepth(15).setBlendMode('ADD').setTint(0xffc62e).setOrigin(.5, 1).setDisplaySize(10, v.ground + 80).setAlpha(0); this.tw(this.beam, { alpha: .85, displayWidth: 330 }, 3, 'Cubic.easeIn'); this.tw(this.aura, { alpha: 1 }, 2);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, o = this.add.image(hero.x + Math.cos(a) * 520, hero.y + Math.sin(a) * 420, 'glow').setTint([0xa04bff, 0xff5cf0, 0xffc62e][i % 3]).setBlendMode('ADD').setScale(1.5).setDepth(50); this.tweens.add({ targets: o, x: () => this.mt.x, y: () => this.mt.y - 90, scale: .3, duration: 900, delay: i * 240, ease: 'Cubic.easeIn', onComplete: () => { o.destroy(); audio.fx('rune', i); this.shake(4 + i); this.pSpark.explode(10, this.mt.x, this.mt.y - 90); } }); }
    await this.wait(3.1); if (dead()) return; ui.cut('Matteo Definitivo', 2, 'shout', true); audio.fx('awaken'); await this.wait(.75); if (dead()) return;
    // trasformazione
    ui.flash('#fff', 1600, 1); this.duel?.destroy(); this.duel = null; this.buzz([80, 60, 300]); audio.fx('shatter'); audio.fx('victory'); this.shake(36); this.p.form = 2; this.p.pose = 'power'; this.ringFx(hero.x, hero.y, 0xffc62e, 10); this.ringFx(hero.x, hero.y, 0xffffff, 6); this.pSpark.explode(70, hero.x, hero.y); this.pShard.explode(30, hero.x, hero.y);
    this.aura.setTint(0xffc62e); await this.wait(.9); if (dead()) return; audio.play('final');
    for (let i = 0; i < 9; i++) { const q = [4, 3, 5, 2, 6, 1, 7, 0, 8][i], t = new Tail(this, 'tailGold', 16, 18.5); t.a = (q - 4) * .37 - .05; t.i = q; t.len = 0; t.L = (v.tall ? 400 : 330) - Math.abs(q - 4) * 9; t.w = 1.02; this.tails.push(t); this.tweens.add({ targets: t, len: 1, duration: 620, ease: 'Back.easeOut' }); audio.fx('thud'); audio.fx('rune', i); this.shake(9); await this.wait(.27); if (dead()) return; }
    this.p.pose = 'float'; if (v.tall) this.tw(this.p, { lift: v.ground * .37 }, 1.2); this.tw(this.dark, { alpha: .45 }, 1.5); await this.wait(1); if (dead()) return; this.state = 'end'; this.finish();
  }
  heroPos() { const v = this.v; return v.tall ? { x: v.W * .5, y: -v.ground * .42, s: 1.75 } : { x: v.W * .27, y: -200, s: 1.7 }; }
  finish() {
    const rec = this.score > this.best; if (rec) { this.best = Math.round(this.score); try { localStorage.setItem('mnt-best', this.best); } catch { /* ignora */ } }
    const m = Math.floor(this.clock / 60), s = String(Math.floor(this.clock % 60)).padStart(2, '0');
    $('eScore').textContent = fmt(this.score); $('eInfo').textContent = `${this.teq} tequile, ${this.deaths} ${this.deaths === 1 ? 'idratazione' : 'idratazioni'}, ${m}:${s} di leggenda${rec ? '. Nuovo record!' : ''}`; $('bShare').textContent = 'Sfida gli amici'; ui.screen('end');
  }

  // ------------------------------------------------------------ azioni
  jump() {
    const p = this.p; if (p.h <= 0 || p.jumps === 0) { p.h = Math.max(p.h, 1); p.vy = JUMP; p.jumps = 1; p.slide = 0; p.buf = 0; audio.fx('jump'); this.pDust.explode(7, this.mt.x - 6, -4); }
    else if (p.jumps === 1) { p.vy = JUMP2; p.jumps = 2; p.slide = 0; audio.fx('jump2'); this.ringFx(this.mt.x, -p.h - 8, 0xfff3dc, .5, 260); } else p.buf = .13;
    if (this.state === 'run' && this.ln === 0) this.tips.j = 1;
  }
  slide() { const p = this.p; if (p.h > 0) { p.vy = -1500; p.want = true; return; } if (p.slide <= 0) audio.fx('slide'); p.slide = .62; this.pDust.explode(6, this.mt.x + 20, -4); }
  power() {
    if (this.mode || this.p.cast > 0) return; const AB = this.duel ? DUEL_ABIL : ABIL, t = this.en >= 100 ? 2 : this.en >= 66 ? 1 : this.en >= 33 ? 0 : -1; if (t < 0) { this.pop(this.mt.x, -this.p.h - 210, 'Serve tequila!', '#ffc62e', 18); return; }
    this.en -= AB[t].need; this.tips.x = 1; ui.tipPower(false); $('hint').classList.remove('on'); this.pop(this.v.W * .5, -this.v.ground * .55, AB[t].shout, '#ffe27a', this.v.tall ? 17 : 36);
    (this.duel ? [() => this.duel.burp(0), () => this.duel.burp(1), () => this.duel.mariachi()] : [() => this.castBlast(), () => this.castSpeed(), () => this.castAwaken()])[t](); ui.energy(this.en, this.mode && AB[t].name);
  }
  castBlast(free) {
    const p = this.p; if (!free) { p.cast = .34; audio.fx('blast'); this.shake(12); ui.flash('#ffb02e', 260, .5); this.buzz(40); } const x = this.mt.x + 60, y = -p.h - 88;
    const im = this.add.image(x, y, 'blast').setScale(.25).setDepth(28).setBlendMode('ADD'); this.tweens.add({ targets: im, scaleX: .8, scaleY: .95, duration: 160 }); const b = { im, x, y, vx: 1350, vy: 0 };
    if (this.boss) { const T = Math.max(.2, (this.boss.x - x) / b.vx); b.vy = (this.boss.y - y) / T; im.setRotation(Math.atan2(b.vy, b.vx)); } this.blasts.push(b); this.ringFx(x, y, 0xffb02e, .9, 300); this.pSpark.explode(14, x, y);
  }
  castSpeed() {
    this.mode = { k: 'speed', t: this.boss ? 1.5 : 3.8, hits: 0 }; audio.fx('speed'); this.shake(8); ui.vig('power'); ui.cut('Fox Speed!', 1, 'smirk');
    if (this.boss) { const p = this.p, to = this.boss.x - this.v.px - 60, up = -this.boss.y - 90; p.h = 0; p.vy = 0; this.tweens.chain({ targets: p, tweens: [{ dx: to, lift: up, duration: 260, delay: 380, ease: 'Cubic.easeIn', onComplete: () => this.boss?.hit() }, { dx: to - 260, duration: 200, ease: 'Cubic.easeOut' }, { dx: to, duration: 160, ease: 'Cubic.easeIn', onComplete: () => this.boss?.hit() }, { dx: 0, lift: 0, duration: 330, ease: 'Cubic.easeInOut' }] }); }
  }
  castAwaken() {
    this.mode = { k: 'awaken', t: this.boss ? 5 : 7.5, shot: 1 }; this.p.form = 1; audio.fx('awaken'); ui.cut('Nine Tails Awakening!', 1, 'shout'); ui.flash('#ff8a1c', 500, .8); this.shake(22); this.buzz([40, 40, 120]); ui.vig('power'); this.slow = .15; const run = this.run; this.wait(.13).then(() => { if (run === this.run) this.slow = 1; });
    for (let i = 0; i < 9; i++) { const t = new Tail(this, 'tailEmber', 10, 18); t.a = (i - 4) * .27 - 1.0; t.i = i; t.len = 0; t.L = 128 + (i % 3) * 16; t.w = .34; this.tails.push(t); this.tweens.add({ targets: t, len: 1, duration: 420, delay: i * 35, ease: 'Back.easeOut' }); }
  }
  endMode() { if (!this.mode) return; const k = this.mode.k; this.mode = null; this.p.inv = Math.max(this.p.inv, 1.1); this.p.form = this.duel ? 3 : 0; ui.vig('power', false); ui.energy(this.en); if (k === 'awaken') { const ts = this.tails; this.tails = []; ts.forEach((t) => this.tweens.add({ targets: t, len: 0, duration: 260, onUpdate: () => this.poseTail(t), onComplete: () => t.destroy() })); } }
  ringFx(x, y, c, s, d = 600) { const r = this.add.image(x, y, 'ring').setTint(c).setBlendMode('ADD').setScale(.05).setDepth(45); this.tweens.add({ targets: r, scale: s, alpha: 0, duration: d, ease: 'Cubic.easeOut', onComplete: () => r.destroy() }); }

  // ------------------------------------------------------------ oggetti
  spawn(kind, arrive, o = {}) { // arriva sul giocatore fra "arrive" secondi
    if (kind === 'heal') kind = 'whisky'; const k = KIND[kind], v = (o.v || this.speed) * (1 + (k.extra || 0)), tex = kind === 'fly' ? 'fly0' : kind.startsWith('spear') ? 'tailFox' : kind; const e = { kind, k, vx: v, x: this.v.px + arrive * v, t: rnd(0, 6), live: true, from: o.from, y: o.y ?? k.cy ?? 0 };
    e.im = this.add.image(e.x, -e.y, tex).setDepth(k.get ? 15 : 13); const water = !k.get && !kind.startsWith('spear'), H = e.im.height; e.im.setOrigin(.5, water ? ((k.oy ?? .5) * (H - PAD * 2) + PAD) / H : k.oy ?? .5).setScale(kind.startsWith('spear') ? .72 : water ? SZ : .5);
    if (water) e.halo = this.add.image(e.x, 0, 'glow').setTint(0xeafcff).setDepth(12); if (kind.startsWith('spear')) e.im.setFlipX(true).setTint(0xe0b0ff);
    if (kind === 'tequila') { e.halo = this.add.image(e.x, 0, 'glow').setTint(0xffb02e).setBlendMode('ADD').setScale(1.9).setDepth(14); e.ring = this.add.image(e.x, 0, 'ring').setTint(0xffe27a).setBlendMode('ADD').setScale(.34).setDepth(14); e.im.setScale(.58); }
    else if (k.get) e.halo = this.add.image(e.x, 0, 'glow').setTint(kind === 'wine' ? 0xff5c8a : 0xffb060).setBlendMode('ADD').setScale(.8).setAlpha(.6).setDepth(14);
    this.ents.push(e); return e;
  }
  drop(e) { e.live = false; e.im.destroy(); e.halo?.destroy(); e.ring?.destroy(); e.warn?.destroy(); }
  smash(e, toWine = true) { // il potere trasforma l'acqua in vino
    const y = -Math.max(e.y, 45); (this.duel ? this.pShard : this.pDrop).explode(this.duel ? 6 : 14, e.x, y); this.pSpark.explode(5, e.x, y); audio.fx('smash'); this.addScore(100, e.x, y); if (toWine && !e.kind.startsWith('spear')) { const w = this.spawn('wine', 0, { y: Math.max(60, e.y) }); w.x = e.x; w.vx = this.duel ? 420 : this.speed; w.pull = true; } this.drop(e);
  }
  addScore(n, x, y, col = '#fff', label) { const q = n * this.mult * (this.mode?.k === 'awaken' ? 2 : 1); this.score += q; this.pop(x, y, label || '+' + q, col, label ? 24 : 18); }
  collect(e) {
    const x = e.x, y = -e.y; this.chain++; const m = Math.min(5, 1 + Math.floor(this.chain / 12)); if (m > this.mult) { this.mult = m; ui.combo(m, true); }
    if (e.kind === 'wine') { this.addScore(50, x, y); this.gain(1.5); audio.fx('wine', this.chain); this.pSpark.explode(3, x, y); }
    else if (e.kind === 'whisky') { this.hp = Math.min(HEARTS, this.hp + 1); ui.hearts(this.hp); this.addScore(200, x, y, '#ffb060', 'WHISKY +1 VITA'); audio.fx('whisky'); this.pSpark.explode(12, x, y); }
    else { this.teq++; this.addScore(500, x, y, '#ffe27a', 'TEQUILA!'); this.gain(34); audio.fx('tequila'); this.buzz(30); ui.flash('#ffb02e', 420, .55); this.shake(6); this.ringFx(x, y, 0xffc62e, 2.6); this.ringFx(this.mt.x, -90, 0xff7a1c, 1.4, 450); this.pSpark.explode(34, x, y); this.p.glow = 1; this.slow = .35; this.wait(.05).then(() => { if (this.slow === .35) this.slow = 1; });
      if (this.state === 'run' && this.runes < 9) { this.runes++; ui.runes(this.runes); audio.fx('rune', this.runes); }
      if (!this.tips.x) { ui.tipPower(true); ui.hint(matchMedia('(pointer:coarse)').matches ? 'Potere pronto: tocca TEQUILA BLAST' : 'Potere pronto: premi X!', 4); } if (this.p.h <= 0) this.p.grab = .22; }
    this.drop(e);
  }
  gain(n) { this.en = Math.min(100, this.en + n); }
  hurt(e) {
    const p = this.p; if (p.inv > 0 || this.mode || p.cast > 0) return; this.hp--; p.inv = 1.4; p.hurt = .42; this.chain = 0; this.mult = 1; this.en = Math.max(0, this.en - 8); ui.combo(1); ui.hearts(this.hp, true); audio.fx(this.duel ? 'bonk' : 'hurt'); this.buzz(120); this.shake(16); ui.flash(this.duel ? '#ff5a4a' : '#28b7ff', 380, .6); if (!this.duel) ui.vig('poison'); const run = this.run; this.wait(.5).then(() => run === this.run && ui.vig('poison', false));
    if (this.duel) this.pSpark.explode(18, this.mt.x + 16, -p.h - 90); else { this.pDrop.explode(26, this.mt.x + 16, -p.h - 70); this.pPois.explode(9, this.mt.x, -p.h - 80); } this.pop(this.mt.x + 40, -p.h - 215, pick(this.duel ? HURT_D : HURT), this.duel ? '#ffb0a0' : '#7fe0ff', 26); this.slow = .3; this.wait(.05).then(() => { if (this.slow === .3) this.slow = 1; });
    if (!e.kind.startsWith('spear')) this.drop(e); else e.hit = true; if (this.hp <= 0) this.die();
  }
  poseTail(t) { const m = this.mt, s = this.p.scale || 1; t.update(m.x - 14 * s, m.y - 58 * s, this.time0, s === 1 ? 1 : s * .82); }

  // ------------------------------------------------------------ ciclo principale
  update(_, ms) {
    if (this.paused) return; this.perf(ms); const raw = Math.min(ms / 1000, .034), dt = raw * this.slow; this.time0 += dt;
    for (let i = this.timers.length; i--;) { const q = this.timers[i]; if (q.run !== this.run) this.timers.splice(i, 1); else if ((q.s -= dt) <= 0) { this.timers.splice(i, 1); q.r(); } }
    const v = this.v, p = this.p, play = playing(this), fast = this.mode?.k === 'speed' && !this.boss ? 1.9 : 1;
    if (play) { this.clock += dt; this.score += dt * 20; ui.score(this.score); ui.energy(this.en, this.mode && ({ speed: 'Fox Speed', awaken: 'Awakening', nani: '¡Olé!' })[this.mode.k]); }
    if (this.state === 'run') this.updateRun(dt * fast);
    if (this.boss) this.boss.update(dt); if (this.duel) this.duel.update(dt);
    this.updatePlayer(dt, v, p); if (this.mode) this.updateMode(dt); this.updateEnts(dt, fast);
    this.scroll += this.speed * fast * dt; this.drawWorld(v);
    this.shakeA *= Math.exp(-raw * 7); const s = this.shakeA > .3 ? this.shakeA : 0; this.camBase(rnd(-s, s), rnd(-s, s) * .7);
  }
  perf(ms) { // qualità adattiva: se il dispositivo arranca, abbassa la risoluzione interna
    const q = (this.pf ??= { n: 0, t: 0 }); if (ms > 200) return; q.n++; q.t += ms; if (q.t < 2500) return; const avg = q.t / q.n; q.n = q.t = 0; if (avg > 22 && setQuality()) dispatchEvent(new Event('resize'));
  }
  updateRun(dt) {
    const L = LEVELS[this.ln], v = this.v; this.lt += dt; const k = clamp(this.lt / L.dur, 0, 1); this.speed = lerp(...L.speed, k) * (v.tall ? .86 : 1); ui.progress(k); this.next -= dt; this.wk -= dt;
    const need = this.ln === 2 && k >= 1 && this.runes < 9; // il sigillo pretende nove tequile
    if (k >= 1 && !need) { if (!this.ents.some((e) => e.x > v.px && !e.k.get)) this.levelEnd(); return; }
    if (this.next > 0 || (k > .96 && !need)) return;
    let name; if (need) { name = pick(L.tq); if (!this.tips.n) { this.tips.n = 1; ui.hint('Il sigillo vuole altra tequila!', 3); } } else if (this.queue.length) { name = this.queue.shift(); if (name === 'duck') ui.hint(matchMedia('(pointer:coarse)').matches ? 'Tocca SCIVOLA sotto quelle volanti' : 'Scivola con ↓', 2.6); }
    else if (this.ti < L.teq.length && k >= L.teq[this.ti]) name = L.tq[this.ti++]; else { do name = pick(L.p); while (name === this.last && L.p.length > 1); } this.last = name;
    const P = PATTERNS[name], T = (v.W + 90 - v.px) / this.speed; let wh = this.wk <= 0 && name !== 'tower'; for (const it of P.it) { const heal = wh && it.k === 'wine' && Math.abs(it.t - P.len / 2) < .12; if (heal) { wh = false; this.wk = 15; } this.spawn(heal ? 'whisky' : it.k, T + it.t, { y: it.y }); } this.next = P.len + lerp(...L.gap, k);
  }
  updatePlayer(dt, v, p) {
    for (const k of ['inv', 'hurt', 'cast', 'grab', 'buf']) if (p[k] > 0) p[k] -= dt; p.glow = Math.max(0, (p.glow || 0) - dt * 1.4);
    if (p.h > 0) { if (!p.hold && p.vy > 520 && p.jumps === 1) p.vy = 520; p.vy -= G * dt * (p.vy < 0 ? 1.12 : 1); p.h += p.vy * dt; if (p.h <= 0) { p.h = 0; p.vy = 0; p.jumps = 0; this.pDust.explode(5, this.mt.x, -4); if (p.want) { p.want = false; p.slide = .62; audio.fx('slide'); } else if (p.buf > 0) this.jump(); } }
    else if (p.slide > 0) { p.slide -= dt; if (p.down && p.slide < .1) p.slide = .1; if (Math.random() < .4) this.pDust.explode(1, this.mt.x + 10, -4); }
    const m = this.mt, s = p.scale || 1, bob = p.pose === 'float' ? Math.sin(this.time0 * 2) * 9 : 0;
    const hero = this.state === 'title' || this.state === 'end' ? this.heroPos() : null; if (this.state === 'title') p.scale = v.tall ? 1.7 : 2; else if (this.state === 'end') p.scale = hero.s; const x = this.state === 'title' ? hero.x : this.state === 'end' ? hero.x : v.px + p.dx, y = -p.h - p.lift + bob;
    const F = FRAMES[p.form]; m.setPosition(x, y + 3).setOrigin(F.ox / F.w, F.oy / F.h).setScale(s / F.s); this.shadow.setPosition(x, 4).setScale(s * clamp(1 - (p.h + p.lift) / 500, .3, 1)); if (this.beam) this.beam.x = x;
    const duel = p.form === 3; let a = p.pose; if (duel && (a === 'idle' || a === 'run')) a = 'guard'; if (!a) a = p.hurt > 0 ? 'hurt' : p.cast > 0 ? 'cast' : p.h > 0 ? (p.jumps === 2 && p.vy > -500 ? 'flip' : p.vy > -60 ? 'jump' : 'fall') : p.slide > 0 ? 'slide' : duel ? 'guard' : this.mode ? 'dash' : p.grab > 0 ? 'grab' : 'run'; m.anims.play(a + p.form, true); m.anims.timeScale = (a === 'run' ? clamp(this.speed / 480, .7, 1.35) : 1) * this.slow;
    m.setAlpha(p.inv > 0 && !this.mode && playing(this) && Math.floor(p.inv * 14) % 2 ? .35 : 1); if (p.hurt > 0) m.setTint(this.duel ? 0xffa090 : 0x8ad8ff); else if (this.charm > 0) m.setTint(0xf0b0ff); else m.clearTint();
    const glow = p.form === 2 ? 1 : p.pose === 'power' ? .9 : this.mode ? .85 : p.glow; if (this.state !== 'cine') this.aura.setAlpha(glow); this.aura.setPosition(x, y - 85 * s).setScale((3.1 + Math.sin(this.time0 * 14) * .25) * s);
    if (glow > .3 && Math.random() < .8) this.fxB.emitParticleAt(x + rnd(-26, 20) * s, y - rnd(10, 130) * s, 1);
    this.tails.forEach((t) => this.poseTail(t));
  }
  updateMode(dt) {
    const M = this.mode; M.t -= dt; if (M.k === 'nani') { if (M.t <= 0) this.endMode(); return; } M.g = (M.g || 0) - dt; if (M.g <= 0) { M.g = .045; const m = this.mt, g = this.add.image(m.x, m.y, m.texture.key, m.frame.name).setOrigin(m.originX, m.originY).setScale(m.scale).setTint(0xff7a1c).setBlendMode('ADD').setAlpha(.5).setDepth(16); this.tweens.add({ targets: g, x: g.x - 130, alpha: 0, duration: 260, onComplete: () => g.destroy() }); const s = this.add.image(this.v.W + 100, -rnd(20, 520), 'streak').setBlendMode('ADD').setAlpha(.6).setDepth(41); this.tweens.add({ targets: s, x: -200, duration: 260, onComplete: () => s.destroy() }); }
    if (M.k === 'awaken' && (M.shot -= dt) <= 0 && M.t > .4) { M.shot = this.boss ? 1.25 : .85; audio.fx('blast'); this.castBlast(true); } if (M.t <= 0) this.endMode();
  }
  updateEnts(dt, fast) {
    const p = this.p, live = playing(this), px = this.v.px, ph = p.h, top = ph + (p.slide > 0 && p.h <= 0 ? 84 : 132), mag = this.mode ? 330 : 0;
    for (const b of this.blasts) { b.x += b.vx * dt; b.y += b.vy * dt; b.im.setPosition(b.x, b.y); this.fxB.emitParticleAt(b.x + 20, b.y + rnd(-70, 70), 1); if (this.boss && this.boss.live && b.x > this.boss.x - 90) { b.x = 1e5; this.boss.hit(); } if (this.duel?.live && b.x > this.duel.x - 50) { b.x = 1e5; this.duel.hit(b.dmg); } }
    for (const e of this.ents) {
      if (!e.live) continue; e.t += dt; e.x -= e.vx * fast * dt; const k = e.k; let y = e.y;
      if (e.warn) { e.warn.setAlpha(.5 + Math.sin(e.t * 26) * .5); if (e.x < this.v.W + 260) { e.warn.destroy(); e.warn = null; } }
      if (e.from) { e.f = Math.min(1, (e.f || 0) + dt / .42); y = lerp(e.from, e.y, 1 - (1 - e.f) ** 2); e.im.setAngle((1 - e.f) * 300); }
      if (k.get) {
        if (live && (mag || e.pull) && e.x < px + (e.pull ? 420 : mag) && e.x > px - 120) { const q = Math.min(1, dt * 11); e.x += (px - e.x) * q; e.y += (ph + 70 - e.y) * q; }
        y = e.y + Math.sin(e.t * 5) * 5; const near = e.kind === 'tequila' ? 62 : 50; if (live && Math.abs(e.x - px) < near && y > ph - 24 && y < top + 42) { this.collect(e); continue; }
        if (e.kind === 'tequila') { e.im.setAngle(Math.sin(e.t * 3) * 9); e.ring.setPosition(e.x, -y).setScale(.34 + (e.t * .6 % 1) * .3).setAlpha(1 - (e.t * .6 % 1)); e.halo.setScale(1.9 + Math.sin(e.t * 8) * .25); if (Math.random() < .3) this.pSpark.emitParticleAt(e.x + rnd(-24, 24), -y + rnd(-40, 40), 1); } e.halo?.setPosition(e.x, -y);
      } else {
        if (e.kind === 'fly') { e.im.setTexture('fly' + (Math.floor(e.t * 11) % 2)); y += Math.sin(e.t * 6) * 5; } if (k.spin) e.im.angle -= 420 * dt; if (e.kind === 'bottle' && !e.from) e.im.setScale(SZ, SZ + Math.sin(e.t * 12) * .02);
        if (live && !e.hit && Math.abs(e.x - px) < k.w / 2 + 17 && ph < k.hi && top > k.lo) { if (this.mode) { this.smash(e); this.shake(5); continue; } this.hurt(e); if (!e.live) continue; }
        for (const b of this.blasts) if (Math.abs(b.x - e.x) < 80 && e.x < this.v.W + 60) { this.smash(e); break; } if (!e.live) continue;
      }
      if (!k.get && e.halo) e.halo.setPosition(e.x, -y - (k.cy ? 0 : k.hi * .55)).setScale((k.hi - k.lo + 130) / 128 * (1 + Math.sin(e.t * 9) * .08)).setAlpha(.6);
      e.im.setPosition(e.x, -y + (k.oy && !k.cy ? 6 : 0)); if (e.x < -260) this.drop(e);
    }
    this.ents = this.ents.filter((e) => e.live); this.blasts = this.blasts.filter((b) => b.x < this.v.W + 200 || (b.im.destroy(), false));
  }
  drawWorld(v) { for (const l of this.layers) { const o = -((this.scroll * l.par + (l.k === 'cloud' ? this.time0 * 8 : 0)) % l.lw); l.im.forEach((i, n) => { i.x = o + n * l.lw - (l.k === 'ground' ? 40 : 0) + (l.k === 'ground' && o + (l.im.length - 1) * l.lw < v.W + 80 ? 0 : 0); }); } if (this.sealC.visible && this.state === 'title') { this.sealI.rotation = this.time0 * .06; } }
}
const playing = (g) => g.state === 'run' || g.state === 'boss' || g.state === 'duel';
