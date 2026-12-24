// Musica ed effetti originali, sintetizzati al volo con Web Audio (nessun file audio).
let ac, master, music, sfx, verb, noise;
let muted = false, cur = null, step = 0, next = 0, timer = 0, bar = 0;
try { muted = localStorage.getItem('mnt-mute') === '1'; } catch { /* storage non disponibile */ }

const hz = (m) => 440 * 2 ** ((m - 69) / 12);

export const audio = {
  get muted() { return muted; },
  unlock() { // va chiamato da un gesto dell'utente (Safari/Chrome)
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); master = ac.createGain(); master.gain.value = muted ? 0 : .8;
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; master.connect(comp); comp.connect(ac.destination);
      music = ac.createGain(); music.gain.value = .5; music.connect(master); sfx = ac.createGain(); sfx.gain.value = .75; sfx.connect(master);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      verb = ac.createConvolver(); const ir = ac.createBuffer(2, ac.sampleRate * 1.3, ac.sampleRate); for (let ch = 0; ch < 2; ch++) { const q = ir.getChannelData(ch); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3.2; }
      verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = .32; verb.connect(vg); vg.connect(music);
    }
    if (ac.state !== 'running') ac.resume?.();
    if (!timer) timer = setInterval(tick, 40);
  },
  setMuted(m) { muted = m; try { localStorage.setItem('mnt-mute', m ? '1' : '0'); } catch { /* ignora */ } if (ac) master.gain.setTargetAtTime(m ? 0 : .8, ac.currentTime, .03); },
  suspend(s) { if (ac) s ? ac.suspend() : ac.resume(); },
  play(name) { if (cur === name) return; cur = name; step = bar = 0; if (ac) { next = ac.currentTime + .08; music.gain.cancelScheduledValues(0); music.gain.setValueAtTime(.5, ac.currentTime); } },
  stop(fade = .6) { cur = null; if (ac) music.gain.setTargetAtTime(0, ac.currentTime, fade / 3); },
  fx(name, a) { if (ac && !muted && ac.state === 'running') FX[name]?.(ac.currentTime, a); },
};

// ------------------------------------------------------------ strumenti
function env(t, a, peak, d, dest) { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(dest); return g; }
function osc(type, f, t, dur, dest, slide) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur); o.connect(dest); o.start(t); o.stop(t + dur + .05); return o; }
function hiss(t, dur, type, f, q, peak, dest, f2) { const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; const b = ac.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur); b.Q.value = q; s.connect(b); b.connect(env(t, .004, peak, dur, dest)); s.start(t, Math.random() * .5); s.stop(t + dur + .1); }
function koto(t, m, v = .3, d = .55) { const g = env(t, .003, v, d, music); g.connect(verb); osc('triangle', hz(m), t, d, g); const h = env(t, .002, v * .45, d * .35, music); osc('square', hz(m) * 2, t, d * .35, h); }
function lead(t, m, d, v = .16) { // flauto/synth con vibrato
  const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.setValueAtTime(v, t + d * .7); g.gain.linearRampToValueAtTime(.0001, t + d); g.connect(music); g.connect(verb);
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; f.connect(g);
  for (const [type, det] of [['sawtooth', -6], ['square', 5]]) { const o = osc(type, hz(m) * .985, t, d, f, hz(m)); o.frequency.cancelScheduledValues(t); o.frequency.setValueAtTime(hz(m) * .97, t); o.frequency.exponentialRampToValueAtTime(hz(m), t + .05); o.detune.value = det; const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(14, t + Math.min(.3, d)); l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t + d); }
}
function bass(t, m, d, v = .32) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(180, t + d); f.connect(env(t, .005, v, d, music)); osc('sawtooth', hz(m), t, d, f); osc('sine', hz(m), t, d, f); }
function pad(t, notes, d, v = .045) { for (const n of notes) { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .25); g.gain.linearRampToValueAtTime(.0001, t + d * 1.05); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; f.connect(g); g.connect(music); g.connect(verb); osc('sawtooth', hz(n), t, d, f).detune.value = 7; } }
function taiko(t, v = .8, f = 105) { const g = env(t, .002, v, .3, music); g.connect(verb); osc('sine', f, t, .28, g, f * .4); hiss(t, .05, 'lowpass', 900, 1, v * .5, music); }
function snare(t, v = .3) { hiss(t, .14, 'bandpass', 1900, .8, v, music); osc('triangle', 210, t, .08, env(t, .002, v * .7, .08, music), 130); }
function hat(t, v = .08, d = .04) { hiss(t, d, 'highpass', 7500, 1, v, music); }

// ------------------------------------------------------------ brani
// Progressioni "da sigla anime" in Re minore: Bb – C – Am – Dm. Un passo = 1/16.
const CH = { Bb: [46, 58, 62, 65], C: [48, 60, 64, 67], Am: [45, 57, 60, 64], Dm: [50, 62, 65, 69], Gm: [43, 58, 62, 67], F: [41, 57, 60, 65], A: [45, 57, 61, 64], D: [50, 62, 66, 69], Eb: [51, 58, 63, 67] };
const _ = 0;
const SONGS = {
  title: { bpm: 84, ch: ['Dm', 'Bb', 'Gm', 'A'], soft: true, mel: [[74, _, _, 77, 81, _, 79, 77], [74, _, _, _, 70, _, 72, 74], [79, _, 77, 74, 70, _, 74, _], [73, _, _, _, 76, _, _, _]] },
  l0: { bpm: 132, ch: ['Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'Dm', 'Dm'], mel: [[74, _, 74, 77, _, 74, 72, _], [76, _, 76, 79, _, 76, 74, _], [72, _, 76, 81, _, 79, 76, 72], [74, _, _, 77, 74, 72, 69, _], [74, _, 77, 82, _, 81, 77, _], [79, _, 76, 79, _, 84, 83, 79], [81, _, _, _, 77, 79, 81, _], [74, _, _, _, _, _, _, _]] },
  l1: { bpm: 142, ch: ['Dm', 'Dm', 'Gm', 'Gm', 'Bb', 'C', 'A', 'A'], mel: [[69, 70, 74, _, 75, 74, 70, 69], [62, _, 69, 70, 69, _, _, _], [70, 74, 75, _, 79, 75, 74, 70], [67, _, 70, 74, 70, _, _, _], [77, _, 74, 70, 77, _, 81, 82], [79, _, 76, 72, 79, _, 84, _], [81, _, 82, 81, 77, 76, 73, 76], [69, _, _, _, 73, _, 76, _]] },
  l2: { bpm: 150, dark: true, ch: ['Dm', 'Eb', 'Dm', 'C', 'Gm', 'Eb', 'A', 'A'], mel: [[62, 62, 69, _, 68, 69, _, 62], [63, 63, 70, _, 69, 67, _, 63], [62, 62, 69, _, 74, 75, 74, 69], [67, _, 64, 60, 64, 67, _, _], [70, 70, 74, _, 79, _, 77, 74], [75, _, 74, 70, 67, _, 70, 75], [73, 76, 81, _, 79, 76, 73, 70], [69, _, _, 73, _, _, 76, _]] },
  boss: { bpm: 172, dark: true, hard: true, ch: ['Dm', 'Dm', 'Bb', 'C', 'Gm', 'Bb', 'A', 'A'], mel: [[74, 74, 77, 74, 81, _, 79, 77], [74, 74, 77, 79, 77, 74, 72, 69], [74, _, 77, 82, _, 81, 77, 74], [76, _, 79, 84, _, 82, 79, 76], [82, 81, 79, _, 74, _, 79, 82], [86, _, 82, 77, 82, _, 81, 79], [81, _, 85, 81, 88, _, 85, 81], [81, _, _, _, 85, 86, 88, _]] },
  duel: { bpm: 164, hard: true, bells: true, ch: ['F', 'F', 'Bb', 'C', 'Dm', 'Bb', 'C', 'C'], mel: [[77, _, 81, 84, _, 82, 81, _], [77, 79, 81, _, 72, _, 77, _], [82, _, 86, 84, _, 82, 79, _], [79, 81, 82, _, 76, _, 72, _], [81, _, 86, _, 84, 81, 77, 81], [82, 81, 79, _, 86, _, 82, _], [84, _, 88, 86, 84, _, 82, 79], [84, _, _, _, 79, 81, 82, 83]] },
  final: { bpm: 126, ch: ['Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'D', 'D'], big: true, mel: [[82, _, _, 81, 77, _, 74, 77], [79, _, _, 76, 79, _, 84, _], [81, _, _, 79, 76, _, 72, 76], [77, _, 74, _, 69, _, 74, 77], [82, _, _, 81, 82, _, 86, _], [84, _, _, 83, 84, _, 88, _], [86, _, _, _, 90, _, 88, 86], [86, _, _, _, _, _, _, _]] },
};
function tick() {
  if (!cur || !ac || ac.state !== 'running') return;
  const s = SONGS[cur], len = 60 / s.bpm / 4; if (next < ac.currentTime - .3) next = ac.currentTime + .05;
  while (next < ac.currentTime + .16) { note(s, step, next, len); next += len; step = (step + 1) % 16; if (!step) bar++; }
}
function note(s, i, t, l) {
  const c = CH[s.ch[bar % s.ch.length]], m = s.mel[bar % s.mel.length], full = bar >= (s.soft || s.big || s.hard ? 0 : 4), half = Math.floor(bar / s.ch.length) % 2;
  if (i % 2 === 0) { const n = m[i / 2]; if (n) { let k = 1; while (i / 2 + k < 8 && !m[i / 2 + k]) k++; if (s.soft) koto(t, n, .3, 1.2); else if (full) lead(t, n, k * l * 2 * .95, s.hard || s.big ? .14 : .12); else koto(t, n, .28); if (s.big && full) koto(t, n + 12, .14); } }
  if (!i) pad(t, c.slice(1), l * 16, s.big ? .06 : .04);
  if (s.soft) { if (i % 4 === 0) koto(t, c[1 + (i / 4) % 3] - 12, .16, 1); if (!i && bar % 2 === 0) taiko(t, .5, 80); return; }
  const arp = [1, 2, 3, 2, 1, 3, 2, 3][(i + (half ? 2 : 0)) % 8]; if (i % 2 || s.hard) koto(t, c[arp] + (s.dark ? 0 : 12), s.hard ? .07 : .1, .22);
  if (s.hard ? i % 2 === 0 : [0, 3, 6, 8, 11, 14].includes(i)) bass(t, c[0] - (c[0] > 47 ? 12 : 0) + (i % 8 === 6 ? 12 : 0), l * 1.8, s.hard ? .36 : .3);
  if (s.hard) { if ([0, 3, 6, 8, 10, 13].includes(i)) taiko(t, i % 8 ? .55 : .85, i % 3 ? 120 : 92); } else if ([0, 6, 8].includes(i) || (s.dark && i === 11)) taiko(t, i ? .5 : .8);
  if (i === 4 || i === 12) snare(t, .28); if (bar % 4 === 3 && i > 11) { taiko(t, .45, 90 + (i - 11) * 25); }
  if (s.bells && i % 2 === 0) hiss(t, .09, 'bandpass', 8800, 9, i % 4 ? .16 : .3, music);
  hat(t, i % 4 === 2 ? .1 : .045, i % 4 === 2 ? .09 : .03);
}

// ------------------------------------------------------------ effetti
const tone = (type, a, b, t, d, v) => osc(type, a, t, d, env(t, .004, v, d, sfx), b);
const arpS = (t, ns, gap, v = .2, d = .22, type = 'triangle') => ns.forEach((n, i) => tone(type, hz(n), hz(n), t + i * gap, d, v));
const FX = {
  jump(t) { tone('triangle', 260, 620, t, .16, .3); hiss(t, .12, 'bandpass', 900, 1, .12, sfx, 2600); },
  jump2(t) { tone('triangle', 420, 980, t, .18, .3); hiss(t, .16, 'bandpass', 1400, 1, .14, sfx, 4000); },
  slide(t) { hiss(t, .32, 'bandpass', 2200, .8, .3, sfx, 500); },
  wine(t, k = 0) { const n = 76 + [0, 2, 5, 7, 9, 12][k % 6]; tone('sine', hz(n), hz(n), t, .16, .22); tone('triangle', hz(n + 12), hz(n + 12), t + .04, .2, .12); },
  whisky(t) { arpS(t, [69, 74, 78, 81], .05, .2); hiss(t, .08, 'highpass', 5000, 1, .12, sfx); },
  tequila(t) { arpS(t, [74, 77, 81, 86, 89, 93], .055, .22, .4); tone('sawtooth', 90, 360, t, .5, .16); hiss(t, .6, 'highpass', 3000, 1, .1, sfx, 9000); },
  hurt(t) { tone('square', 320, 60, t, .35, .24); hiss(t, .25, 'lowpass', 1600, 1, .4, sfx, 200); for (let i = 0; i < 4; i++) tone('sine', 300 + i * 90, 700 + i * 60, t + .12 + i * .06, .07, .14); },
  smash(t) { hiss(t, .22, 'bandpass', 2600, .7, .4, sfx, 700); tone('triangle', 900, 180, t, .12, .18); },
  blast(t) { tone('sawtooth', 700, 55, t, .55, .32); hiss(t, .6, 'lowpass', 5000, 1, .5, sfx, 160); tone('sine', 120, 38, t, .6, .6); },
  speed(t) { hiss(t, .9, 'bandpass', 400, 1.2, .5, sfx, 6000); tone('sawtooth', 110, 880, t, .6, .18); },
  awaken(t) { tone('sawtooth', 55, 440, t, 1.1, .25); hiss(t, 1.2, 'bandpass', 300, .8, .5, sfx, 7000); arpS(t + .5, [62, 69, 74, 81, 86], .09, .22, .6, 'sawtooth'); tone('sine', 90, 34, t + 1, .9, .7); },
  roar(t) { for (const f of [62, 71, 93]) { const o = tone('sawtooth', f * 1.9, f * .8, t, 1.3, .2); const l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = 27; g.gain.value = 320; l.connect(g); g.connect(o.detune); l.start(t); l.stop(t + 1.4); } hiss(t, 1.3, 'bandpass', 700, .7, .5, sfx, 200); },
  warn(t) { tone('square', 880, 880, t, .07, .12); tone('square', 880, 880, t + .12, .07, .12); },
  tail(t) { tone('sine', 150, 30, t, .8, .8); hiss(t, .7, 'lowpass', 7000, 1, .5, sfx, 200); arpS(t + .05, [86, 81, 77, 74, 69], .06, .16, .3, 'square'); },
  rune(t, i = 0) { tone('sine', hz(62 + i * 2), hz(62 + i * 2), t, .7, .3); tone('triangle', hz(74 + i * 2), hz(74 + i * 2), t, .4, .15); tone('sine', 90, 45, t, .25, .5); },
  shatter(t) { hiss(t, 1.4, 'highpass', 1500, .6, .7, sfx, 5000); tone('sine', 100, 28, t, 1.4, .9); for (let i = 0; i < 12; i++) tone('triangle', 1200 + Math.random() * 3000, 700, t + Math.random() * .7, .15, .1); },
  thud(t) { tone('sine', 120, 36, t, .4, .8); },
  charge(t, d = 2) { tone('sawtooth', 60, 720, t, d, .16); hiss(t, d, 'bandpass', 250, 1, .4, sfx, 8000); },
  victory(t) { arpS(t, [62, 66, 69, 74, 78, 81, 86, 90, 93], .08, .24, 1, 'sawtooth'); tone('sine', 73, 73, t, 2, .6); hiss(t, 2, 'highpass', 5000, .5, .25, sfx); },
  over(t) { arpS(t, [69, 68, 65, 62, 57], .17, .22, .4); for (let i = 0; i < 6; i++) tone('sine', 220 + i * 30, 520, t + .9 + i * .09, .08, .16); },
  burp(t, big) { const d = big ? 1.5 : .95, g = env(t, .02, .5, d, sfx), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 7; f.frequency.setValueAtTime(320, t); f.frequency.linearRampToValueAtTime(950, t + d * .35); f.frequency.linearRampToValueAtTime(260, t + d); f.connect(g); const o = osc('sawtooth', 88, t, d, f, 52), l = ac.createOscillator(), lg = ac.createGain(); l.type = 'square'; l.frequency.setValueAtTime(34, t); l.frequency.linearRampToValueAtTime(19, t + d); lg.gain.value = 420; l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t + d + .1); tone('sine', 2200, 7200, t, d * .8, .06); hiss(t, d, 'bandpass', 500, 2, .16, sfx, 220); },
  charm(t) { for (let i = 0; i < 10; i++) tone('sine', hz([69, 72, 76, 79, 81][i % 5] + (i > 4 ? 12 : 0)), hz([70, 73, 77, 80, 82][i % 5] + (i > 4 ? 12 : 0)), t + i * .11, .3, .15); },
  mariachi(t) { [[74, 0], [74, .14], [74, .28], [78, .42], [81, .7], [78, .98], [81, 1.12], [86, 1.4]].forEach(([n, q]) => { for (const k of [0, 4]) tone('sawtooth', hz(n + k) * .98, hz(n + k), t + q, .24, .09); }); for (let i = 0; i < 14; i++) hiss(t + i * .13, .05, 'highpass', 5000, 1, .2, sfx); },
  fire(t) { hiss(t, 1.3, 'lowpass', 3000, 1, .55, sfx, 500); },
  throwIt(t) { hiss(t, .16, 'bandpass', 1100, 1.5, .3, sfx, 3200); },
  bonk(t) { tone('triangle', 640, 130, t, .16, .4); hiss(t, .1, 'bandpass', 3200, 2, .3, sfx); },
  ui(t) { tone('triangle', 520, 780, t, .08, .22); },
};
