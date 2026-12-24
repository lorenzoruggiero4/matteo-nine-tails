// Livelli, pattern e testi. I tempi sono in secondi: la difficoltà resta equa a ogni velocità.
// Tipi: bottle pack jug tower fly roll  |  wine whisky tequila        y = altezza da terra
const arc = (t0, top = 185, k = 'wine') => [-.2, -.1, 0, .1, .2].map((d) => ({ t: t0 + d, k, y: top - (d * 10) ** 2 * 18 }));
const row = (t0, n, y, gap = .13) => Array.from({ length: n }, (_, i) => ({ t: t0 + i * gap, k: 'wine', y }));
const o = (t, k) => ({ t, k });
export const PATTERNS = {
  one: { len: .4, it: [o(.2, 'bottle'), ...arc(.2)] },
  pack: { len: .5, it: [o(.25, 'pack'), ...arc(.25, 200)] },
  jug: { len: .5, it: [o(.25, 'jug'), ...arc(.25, 215)] },
  duck: { len: .5, it: [o(.25, 'fly'), ...row(.02, 5, 38)] },
  free: { len: .7, it: row(0, 6, 60) },
  high: { len: .7, it: [o(.35, 'bottle'), ...row(.1, 5, 250), ...arc(.35, 170).slice(2, 3)] },
  twin: { len: 1.4, it: [o(.2, 'bottle'), ...arc(.2), o(1.2, 'bottle'), ...arc(1.2)] },
  jumpduck: { len: 1.4, it: [o(.2, 'bottle'), ...arc(.2), o(1.25, 'fly'), ...row(1.05, 4, 38)] },
  duckjump: { len: 1.4, it: [o(.2, 'fly'), ...row(0, 4, 38), o(1.2, 'pack'), ...arc(1.2, 200)] },
  tower: { len: .7, it: [o(.4, 'tower'), ...arc(.4, 300), o(.4, 'heal')] },
  roll: { len: .7, it: [o(.5, 'roll'), ...arc(.35, 200)] },
  duckduck: { len: 1.0, it: [o(.2, 'fly'), o(.75, 'fly'), ...row(0, 8, 38)] },
  triple: { len: 2.3, it: [o(.2, 'bottle'), ...arc(.2), o(1.15, 'pack'), ...arc(1.15, 200), o(2.1, 'fly'), ...row(1.95, 4, 38)] },
  // la tequila è sempre un premio con un piccolo rischio
  teqEasy: { len: .8, it: [{ t: .4, k: 'tequila', y: 90 }, ...row(0, 3, 60), ...row(.55, 3, 60)] },
  teqJump: { len: .6, it: [o(.3, 'bottle'), { t: .3, k: 'tequila', y: 185 }] },
  teqHigh: { len: .8, it: [o(.4, 'jug'), { t: .4, k: 'tequila', y: 270 }] },
  teqDuck: { len: .8, it: [o(.3, 'fly'), { t: .55, k: 'tequila', y: 50 }] },
};
export const LEVELS = [
  { kanji: '村', name: 'The Awakening', sub: 'Livello 1 · Il villaggio', dur: 48, speed: [420, 490], gap: [1.25, .95], music: 'l0',
    p: ['one', 'one', 'duck', 'pack', 'free', 'high', 'twin', 'jumpduck'], teq: [.13, .36, .62, .86], tq: ['teqEasy', 'teqEasy', 'teqJump', 'teqJump'],
    story: ['Cassino, ore 18:59. Matteo sente che gli manca qualcosa.', 'Non è l’acqua. L’acqua per lui è veleno.', 'È la tequila. E una volpe gigante lo sa.'] },
  { kanji: '寺', name: 'The Sacred Temple', sub: 'Livello 2 · Il tempio', dur: 54, speed: [490, 560], gap: [1.0, .76], music: 'l1',
    p: ['one', 'pack', 'duck', 'jug', 'twin', 'jumpduck', 'duckjump', 'tower', 'duckduck', 'high'], teq: [.08, .27, .46, .66, .87], tq: ['teqJump', 'teqDuck', 'teqHigh', 'teqJump', 'teqDuck'],
    story: ['Il Sacro Tempio. I monaci pregano, fanno yoga, bevono due litri al giorno.', 'Orribile. Matteo stringe il cordino degli occhiali e accelera.'] },
  { kanji: '狐', name: 'The Nine Tails Sanctuary', sub: 'Livello 3 · Il santuario', dur: 58, speed: [560, 640], gap: [.84, .62], music: 'l2',
    p: ['pack', 'jug', 'duck', 'roll', 'twin', 'jumpduck', 'duckjump', 'tower', 'duckduck', 'triple', 'roll'], teq: [.06, .24, .43, .63, .84], tq: ['teqJump', 'teqHigh', 'teqDuck', 'teqHigh', 'teqJump'],
    story: ['Il Santuario. Qui è sigillata la Volpe a Nove Code.', 'Servono nove tequile per risvegliare i nove simboli.', 'Matteo ha già iniziato a contare.'] },
];
export const HURT = ['IDRATATO!', 'VELENO!', 'ACQUA NATURALE!', 'CHE SCHIFO!', 'DILUITO!', 'GLU GLU…'];
export const DEATH = ['Causa del decesso: idratazione.', 'Aveva bevuto un sorso. Uno solo.', 'I medici parlano di “acqua frizzante”.', 'Due litri al giorno. Non ha retto.', 'Cassino osserva un minuto di aperitivo.'];
export const TAUNT = { 9: 'Bevi due litri al giorno, mortale!', 8: 'Una coda? Ne ho altre otto. Fai i conti.', 6: 'Impossibile… è completamente DISIDRATATO!', 5: 'Hai provato con una tisana?', 3: 'Basta! Ti sommergerò di acqua minerale!', 2: 'Ma quanta tequila hai bevuto?!', 1: 'Aspetta. Parliamone. Offro io.' };
export const ABIL = [
  { need: 33, name: 'Tequila Blast', short: 'BLAST', shout: 'TEQUILA BLAST!' },
  { need: 66, name: 'Fox Speed', short: 'SPEED', shout: 'FOX SPEED!' },
  { need: 100, name: 'Nine Tails Awakening', short: 'AWAKEN', shout: 'NINE TAILS AWAKENING!' },
];

// Il duello finale: Danilo l'egoista
export const DUEL_ABIL = [
  { need: 33, name: 'Super Rutto', short: 'RUTTO', shout: 'SUPER RUTTO A ULTRASUONI!' },
  { need: 66, name: 'Mega Rutto', short: 'MEGA', shout: 'MEGA RUTTO SUPERSONICO!' },
  { need: 100, name: 'Nani Mariachi', short: 'NANI', shout: '¡ARRIBA I NANI MARIACHI!' },
];
export const HURT_D = ['CUCCHIAINATO!', 'AHIA!', 'PURE IL SERVIZIO BUONO?!', 'TIRCHIATA!', 'IN FACCIA!', 'SENZA CHIEDERE!'];
export const DEATH_D = ['Danilo ha vinto. E non ha offerto neanche stavolta.', 'Steso da un cucchiaino. Succede ai migliori.', 'Il conto, naturalmente, lo paga Matteo.', 'Ipnotizzato da un balletto. Che fine.'];
export const TAUNT_D = ['È MIA! Tutto mio!', 'Offrire? Non conosco questa parola.', 'Il conto? L’ho lasciato a te.', 'Questo bicchiere è mio. Anzi, TIENI!', 'Io ho preso solo un’acqua!', 'Dividere? Al massimo ti divido in due!'];
