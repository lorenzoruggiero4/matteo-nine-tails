// Bot di collaudo: gioca guardando gli stessi oggetti che vede il giocatore.
window.__bot = (o = {}) => { // o.miss = probabilità di sbagliare un ostacolo, o.sim = senza rendering
  const g = __matteo.scene.getScene('game'), p = g.p, L = (window.__log = []); let last = '', hp = -1; const t0 = performance.now(); g.p.hold = true;
  const s0 = g.state; if (s0 === 'title') document.getElementById('bStart').click();
  const swap = { ArrowUp: 'ArrowDown', ArrowDown: 'ArrowUp' }, key = (c, d) => dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: g.charm > 0 && swap[c] || c }));
  const tick = () => {
    for (const e of g.ents) if (!Number.isFinite(e.im.x + e.im.y)) window.__invisible = (window.__invisible || 0) + 1; // oggetti attivi ma non disegnati
    const st = g.state + (g.ln ?? '') + (g.boss ? ':' + g.boss.left : g.duel ? ':' + Math.ceil(g.duel.hp / 34) : ''); if (st !== last) { L.push([Math.round((performance.now() - t0) / 100) / 10, st, 'hp' + g.hp, 'r' + g.runes, 'e' + Math.round(g.en)]); last = st; } if (g.hp !== hp) { L.push(['hp', g.hp, g.ents.filter((e) => Math.abs(e.x - g.v.px) < 200 && !e.k.get).map((e) => e.kind).join()]); hp = g.hp; }
    if (!document.getElementById('story').hidden && !o.read) key('Enter', 1);
    if (g.state === 'dead' && !document.getElementById('over').hidden) document.getElementById('bRetry').click();
    if (!g.active() || g.mode) return;
    if (g.en >= (g.boss || g.duel ? (o.big || 33) : o.runPow || 100) && !(p.cast > 0)) { key('KeyX', 1); return; }
    const H = g.ents.filter((e) => !e.k.get && e.x > g.v.px - e.k.w / 2 - 20).map((e) => ({ e, t: (e.x - g.v.px - e.k.w / 2 - 17) / e.vx })).filter((h) => (h.e.miss ??= Math.random() < (o.miss || 0)) === false).sort((a, b) => a.t - b.t), n = H[0];
    if (n) { const hi = n.e.k.lo > 50, tall = n.e.k.hi > 150 && !hi; if (hi) { if (n.t < .16) { if (p.h > 0 || p.slide < .12) key('ArrowDown', 1), key('ArrowDown', 0); } } else if (p.h <= 0 && n.t < (tall ? .28 : .14)) { key('ArrowUp', 1); } else if (tall && p.jumps === 1 && p.vy < 250 && p.vy > -300) key('ArrowUp', 1); }
    if (p.h <= 0 && (!n || n.t > .75)) { const q = g.ents.find((e) => e.kind === 'tequila' && e.y > 150 && e.x > g.v.px && (e.x - g.v.px) / e.vx < .3); if (q) key('ArrowUp', 1); }
  };
  if (!o.sim) return setInterval(tick, 12);
  __matteo.loop.stop(); let T = performance.now(); const go = () => { for (let i = 0; i < 40; i++) { T += 16.67; __matteo.headlessStep(T, 16.67); tick(); if (i % 4 === 0) continue; } if (g.state === 'end' || g.clock > 900) { window.__done = 1; return; } const c = new MessageChannel(); c.port1.onmessage = go; c.port2.postMessage(0); }; go();
};
