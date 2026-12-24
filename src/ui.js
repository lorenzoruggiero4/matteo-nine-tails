// Interfaccia in HTML sopra il canvas: sempre nitida, responsive e accessibile.
import { audio } from './audio.js?v=4';
import { portrait } from './matteo-art.js?v=4';
import { ABIL } from './levels.js?v=4';
export const $ = (id) => document.getElementById(id);
const show = (id, v = true) => { $(id).hidden = !v; };
const again = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
export const fmt = (n) => Math.round(n).toLocaleString('it-IT');
const heart = '<svg viewBox="0 0 24 24"><path d="M12 20.5C4 15 2.5 11 2.5 8.2 2.5 5 5 3.2 7.4 3.2c2 0 3.6 1.1 4.6 2.8 1-1.7 2.6-2.8 4.6-2.8 2.4 0 4.9 1.8 4.9 5 0 2.8-1.500 6.800-9.500 12.300z"/></svg>';
$('hearts').innerHTML = `<span>${heart}</span>`.repeat(5);
$('runes').innerHTML = [...'一二三四五六七八九'].map((r) => `<i>${r}</i>`).join('');

let abil = ABIL;
let hintT, lastE = -1, storySkip = null, cutT;
export const ui = {
  show,
  screen(id) { for (const s of ['title', 'pause', 'over', 'end']) show(s, s === id); },
  playing(v) { show('foe', false); for (const s of ['hud', 'pad', 'bPause', 'progress']) show(s, v); },
  hearts(n, hit) { [...$('hearts').children].forEach((h, i) => { h.className = i < n ? '' : 'no'; if (hit && i === n) again(h, 'hit'); }); },
  runes(n) { [...$('runes').children].forEach((r, i) => r.classList.toggle('on', i < n)); },
  boss(v) { $('hud').classList.toggle('boss', v); show('progress', !v && !$('hud').hidden); },
  duel(v, list) { abil = v ? list : ABIL; lastE = -1; $('hud').classList.toggle('duel', v); show('foe', v && !$('hud').hidden); if (v) show('progress', false); },
  foe(p) { $('foeBar').style.width = Math.max(0, p) + '%'; },
  charm(v) { $('vig').classList.toggle('charm', v); $('pad').classList.toggle('charm', v); },
  score(n) { $('score').textContent = fmt(n); },
  combo(m, up) { $('combo').textContent = m > 1 ? `Combo ×${m}` : ''; if (up) again($('combo'), 'up'); },
  progress(p) { $('progress').firstElementChild.style.width = p * 100 + '%'; },
  energy(e, busy) {
    const k = Math.round(e) + (busy ? 1000 : 0); if (k === lastE) return; lastE = k;
    const b = $('tPower'); b.style.setProperty('--p', e); const t = busy ? 0 : e >= 100 ? 3 : e >= 66 ? 2 : e >= 33 ? 1 : 0;
    b.classList.remove('t1', 't2', 't3'); if (t) b.classList.add('t' + t); else b.classList.remove('tip');
    $('pwName').textContent = busy || abil[Math.max(0, t - 1)].name; const touch = matchMedia('(pointer:coarse)').matches;
    $('pwHint').textContent = busy ? 'attivo' : t ? (touch ? 'Tocca!' : 'Premi X') : 'Serve tequila';
  },
  tipPower(v) { $('tPower').classList.toggle('tip', v); },
  hint(t, s = 2.4) { const h = $('hint'); h.textContent = t; h.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => h.classList.remove('on'), s * 1000); },
  pop(x, y, text, col = '#fff', size = 22) { const p = document.createElement('div'); p.className = 'pop'; p.textContent = text; p.style.cssText = `left:${x * 100}%;top:${y * 100}%;color:${col};font-size:${size}px`; $('pops').append(p); setTimeout(() => p.remove(), 900); },
  flash(col = '#fff', ms = 350, a = .9) { const f = $('flash'); f.style.background = col; f.getAnimations().forEach((x) => x.cancel()); f.animate([{ opacity: a }, { opacity: 0 }], { duration: ms, easing: 'ease-out' }); },
  white(v, ms = 800) { $('flash').style.background = '#fff'; $('flash').animate([{ opacity: v ? 0 : 1 }, { opacity: v ? 1 : 0 }], { duration: ms, fill: 'forwards' }); },
  vig(c, v = true) { $('vig').classList.toggle(c, v); },
  card(l) { $('cKanji').textContent = l.kanji; $('cSub').textContent = l.sub; $('cName').textContent = l.name; show('card', false); void $('card').offsetWidth; show('card'); setTimeout(() => show('card', false), 2600); },
  cut(text, form, expr, gold) { portrait($('cutC'), form, expr, form === 2 ? .8 : 1.02); $('cutT').textContent = text; $('cut').classList.toggle('gold', !!gold); show('cut', false); void $('cut').offsetWidth; show('cut'); clearTimeout(cutT); cutT = setTimeout(() => show('cut', false), 950); },
  // Dialogo: avanza da solo, oppure con tocco o tasto
  async story(lines, who = 'Narratore', per = 3.4) {
    for (const l of lines) { $('sWho').textContent = who; $('sText').textContent = l; show('story'); await new Promise((r) => { const t = setTimeout(r, per * 1000); storySkip = () => { clearTimeout(t); r(); }; }); storySkip = null; }
    show('story', false);
  },
  skip() { if (storySkip) { storySkip(); return true; } return false; },
  hideStory() { show('story', false); storySkip = null; },
  mute() { $('bMute').classList.toggle('m', audio.muted); $('bMute').setAttribute('aria-pressed', audio.muted); },
};
$('story').addEventListener('click', () => ui.skip());
$('bMute').addEventListener('click', () => { audio.unlock(); audio.setMuted(!audio.muted); ui.mute(); $('bMute').blur(); });
ui.mute();
