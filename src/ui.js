/* ui.js: the stage door. Pause, settings, the running order, and touch buttons. Ordinary page elements,
   so that they can be read aloud, tabbed through and made bigger. */
(function (G) {
  'use strict';
  const el = (tag, attrs, ...kids) => { const n = document.createElement(tag); for (const k in attrs || {}) { if (k === 'class') n.className = attrs[k]; else if (k.startsWith('on')) n.addEventListener(k.slice(2), attrs[k]); else if (attrs[k] !== undefined && attrs[k] !== false) n.setAttribute(k, attrs[k] === true ? '' : attrs[k]); } for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) n.append(c); return n; };

  class UI {
    constructor(game) {
      this.game = game; this.open = false; this.held = new Set();
      window.addEventListener('blur', () => { this.held.clear(); this.undo = null; });          // whatever is let go elsewhere, nobody tells us
      this.root = document.getElementById('door'); this.panel = document.getElementById('panel');
      document.getElementById('menu').addEventListener('click', () => this.toggle());
      /* The second half of a double click is not an answer to whatever has come up under it. */
      this.panel.addEventListener('click', e => { if (e.detail > 1 && e.target.closest('button')) { e.preventDefault(); e.stopPropagation(); } }, true);
      /* On the card for writing, the arrows go to the words that lie ready. */
      document.getElementById('write').addEventListener('keydown', e => { const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.code]; if (!by || e.target === this.writing && /Left|Right/.test(e.code)) return; e.preventDefault(); this.walk(by, e.currentTarget); });
      this.touch(); this.rest();
    }
    /* Nobody has moved the mouse for a while: the arrow and the menu button get out of the way of the picture. */
    rest() {
      let t = 0; const wake = () => { document.body.classList.remove('resting'); clearTimeout(t); t = setTimeout(() => { if (!this.open && !this.writing && this.game.d.index > 0) document.body.classList.add('resting'); }, 3500); };
      for (const k of ['pointermove', 'pointerdown', 'focusin']) window.addEventListener(k, wake, { passive: true }); wake();
    }
    toggle(on) { G.input.capture = null; this.page = null; this.open = on === undefined ? !this.open : on; this.root.hidden = !this.open; for (const id of ['house', 'touch']) document.getElementById(id).inert = this.open; document.getElementById('menu').setAttribute('aria-expanded', this.open); this.game.pause(this.open); if (this.open) this.main(); else { G.input.letGo(); (this.writing || document.getElementById('stage')).focus(); } }
    /* The same page again, with something changed on it, stays where it was. */
    show(title, ...kids) {
      const same = this.page === title, top = same ? this.root.scrollTop : 0, i = same ? this.list().indexOf(document.activeElement) : 0; this.page = title; G.input.capture = null;
      this.panel.replaceChildren(el('h2', {}, title), ...kids.flat()); const l = this.list(), f = l[i] || l[0]; if (f) f.focus({ preventScroll: same }); this.root.scrollTop = top;
    }
    list(home) { return [...(home || this.panel).querySelectorAll('button:not([disabled]), input, select')]; }
    /* On to the next button, or back to the one before; round and round. */
    walk(by, home) { const l = this.list(home), i = l.indexOf(document.activeElement), n = l[i < 0 ? (by > 0 ? 0 : l.length - 1) : (i + by + l.length) % l.length]; if (n) n.focus(); }
    /* Left and right on something that has a value change it. */
    turn(by) {
      const a = document.activeElement; if (!a) return false;
      if (a.type === 'range') { a.value = +a.value + by * 10; a.dispatchEvent(new Event('input')); return true; }
      if (a.tagName === 'SELECT') { a.selectedIndex = (a.selectedIndex + by + a.options.length) % a.options.length; a.dispatchEvent(new Event('change')); return true; }
      return false;
    }
    main() {
      const g = this.game, d = g.d, def = d.def || {};
      this.show('The stage door',
        el('p', { class: 'dim' }, def.act ? `You are in ${g.actName(def.act) ? '“' + g.actName(def.act) + '”' : def.title.toLowerCase()}.` : 'The house is not open yet.'),
        el('div', { class: 'stack' },
          el('button', { onclick: () => this.toggle(false) }, 'Go on'),
          d.cue ? el('button', { onclick: () => { d.ask(); this.toggle(false); } }, 'Ask the prompter for a hint') : null,
          def.act ? el('button', { onclick: () => { this.toggle(false); g.retry(); } }, 'Start this scene again') : null,
          def.act ? el('button', { onclick: () => { this.toggle(false); g.skip(); } }, 'Skip this scene. Nobody will mention it.') : null,
          el('button', { onclick: () => this.order() }, 'The running order'),
          el('button', { onclick: () => this.settings() }, 'Settings and keys'),
          document.fullscreenEnabled ? el('button', { onclick: () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } }, document.fullscreenElement ? 'Leave full screen' : 'Full screen') : null));
    }
    order() {
      const g = this.game, far = g.saved.far || 0;
      this.show('The running order',
        el('p', { class: 'dim' }, 'Start any item you have already reached.'),
        el('ol', { class: 'bill' }, g.acts().map(a => { const ok = a.first <= far; return el('li', {}, el('button', { disabled: !ok, onclick: () => { this.toggle(false); g.go(a.first); } }, el('span', {}, ok ? a.title : '. . . . . .'), el('small', {}, ok ? a.sub : 'not yet'))); })),
        el('div', { class: 'stack' },
          el('button', { onclick: () => this.sure('Start the evening again from the top?', () => { g.fresh(); this.toggle(false); }) }, 'From the top'),
          el('button', { onclick: () => this.main() }, 'Back')));
    }
    sure(q, yes) { this.show(q, el('div', { class: 'stack' }, el('button', { onclick: yes }, 'Yes'), el('button', { onclick: () => this.order() }, 'No'))); }
    settings() {
      const g = this.game, s = g.saved.set, A = G.audio;
      const slider = (label, key) => { const id = 'v-' + key; return el('label', { class: 'row', for: id }, el('span', {}, label), el('input', { id, type: 'range', min: 0, max: 100, value: Math.round(s.vol[key] * 100), oninput: e => { s.vol[key] = e.target.value / 100; A.setVolume(key, s.vol[key]); g.save(); } })); };
      const tick = (label, get, set, note) => { const i = el('input', { type: 'checkbox', onchange: e => { set(e.target.checked); g.apply(); g.save(); } }); i.checked = !!get(); return el('label', { class: 'row tick' }, i, el('span', {}, label, note ? el('small', {}, note) : null)); };
      const pick = (label, opts, get, set) => el('label', { class: 'row' }, el('span', {}, label), (() => { const n = el('select', { onchange: e => { set(+e.target.value); g.apply(); g.save(); } }, opts.map(([v, t]) => el('option', { value: v }, t))); n.value = String(get()); return n; })());
      const seat = i => el('fieldset', {}, el('legend', {}, i ? 'Gus' : 'Edie'),
        tick('Words last a moment longer', () => s.linger[i], v => { s.linger[i] = v ? 18 : 0; }, 'When this player lets go of CALL.'),
        tick('CALL is press-on, press-off', () => G.input.latch[i], v => { G.input.latch[i] = v; }, 'No holding. Also helps if a keyboard drops keys.'),
        G.input.pads[i] === null ? null : el('div', { class: 'stack' }, el('button', { onclick: () => { G.input.putDown(i); this.settings(); } }, 'Put the gamepad down')),
        el('div', { class: 'keys' }, G.ACTIONS.map(([a, name]) => el('button', { onclick: e => { const b = e.currentTarget; b.textContent = 'press a key'; G.input.capture = code => { if (code) G.input.bind(i, a, code); g.save(); this.settings(); }; }, title: name }, el('small', {}, name), ' ', G.keyName(G.input.keys[i][a][0])))));
      this.show('Settings and keys',
        el('fieldset', {}, el('legend', {}, 'Sound'), slider('Everything', 'all'), slider('The band', 'music'), slider('Effects', 'sfx'), slider('Voices', 'voice')),
        el('fieldset', {}, el('legend', {}, 'Picture and words'), pick('Size of speech', [[1, 'usual'], [1.18, 'large'], [1.36, 'larger']], () => s.text, v => { s.text = v; }), tick('No shaking or flashing', () => s.calm, v => { s.calm = v; }), pick('Hints', [[1, 'when you need them'], [2.2, 'early'], [0, 'only if asked']], () => s.hints, v => { s.hints = v; })),
        seat(0), seat(1),
        el('fieldset', {}, el('legend', {}, 'Does your keyboard keep up?'), el('p', {}, 'Cheap keyboards lose keys when several are held. Hold these four at once:'), el('div', { class: 'check', id: 'check' }), el('p', { id: 'checksay', class: 'dim', 'aria-live': 'polite' }, 'If they do not all light, turn on press-on, press-off.')),
        el('div', { class: 'stack' }, el('button', { onclick: () => { G.input.swapSeats(); g.save(); this.settings(); } }, 'Swap sides'), el('button', { onclick: () => { G.input.resetKeys(); g.save(); this.settings(); } }, 'Put the usual keys back'), el('button', { onclick: () => this.main() }, 'Back')));
      this.check();
    }
    check() {
      const box = document.getElementById('check'); if (!box) return;
      const want = [[0, 'R'], [0, 'C'], [1, 'R'], [1, 'C']], codes = want.map(([s, a]) => G.input.keys[s][a][0]); let best = 0;
      box.replaceChildren(...codes.map(c => el('kbd', { 'data-code': c }, G.keyName(c))));
      const run = () => { if (!box.isConnected) return; let n = 0; for (const k of box.children) { const on = this.held.has(k.dataset.code); k.classList.toggle('on', on); if (on) n++; } if (n > best) { best = n; if (n === 4) document.getElementById('checksay').textContent = 'All four. You are ready.'; } requestAnimationFrame(run); }; run();
    }
    /* While the door is open the arrow keys and WASD walk the buttons. */
    key(e, down) {
      if (down) this.held.add(e.code); else { this.held.delete(e.code); this.undo = null; }
      if (!down || !this.open || G.input.capture || e.defaultPrevented) return;          // a key that has just been given a new job does not walk about as well
      const four = document.getElementById('check'); if (four && [...four.children].filter(k => this.held.has(k.dataset.code)).length > 1) { e.preventDefault(); if (this.undo) this.undo(); this.undo = null; document.activeElement.blur(); return; }          // trying the four keys presses nothing else, and changes nothing
      const list = this.list(), i = list.indexOf(document.activeElement), by = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[e.code], side = { ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1 }[e.code];
      if (e.code === 'Tab') { if (e.shiftKey ? i <= 0 : i === list.length - 1) { e.preventDefault(); list[e.shiftKey ? list.length - 1 : 0].focus(); } return; }          // round and round, not out of the door
      const a = document.activeElement, was = a.value;
      if (by) { e.preventDefault(); this.walk(by); }
      else if (side && this.turn(side)) { e.preventDefault(); if (!e.repeat) this.undo = () => { a.value = was; a.dispatchEvent(new Event(a.tagName === 'SELECT' ? 'change' : 'input')); }; }
      else if (e.target.tagName === 'SELECT') this.held.delete(e.code);          // its list comes down, and keeps the letting go to itself
    }
    /* And a gamepad can do the same. */
    pad(m, up) {
      const B = G.BTN, home = this.open ? this.panel : document.getElementById('write'), a = document.activeElement;
      if (up) this.walk(-1, home); else if (m & (B.L | B.R)) { const by = m & B.R ? 1 : -1; if (!this.turn(by)) this.walk(by, home); } else if (m & B.B) this.walk(1, home); else if (m & (B.C | B.J) && home.contains(a) && a.type !== 'text') a.click();
    }
    touch() {
      const box = document.getElementById('touch'); let on = false;
      window.addEventListener('touchstart', () => { if (on) return; on = true; box.hidden = false; document.body.classList.add('touching'); G.input.used = ['touch', 'touch']; this.game.size(); }, { passive: true });
      const press = (b, v) => { const seat = +b.dataset.seat, bit = G.BTN[b.dataset.act]; if (v) { G.input.touch[seat] |= bit; G.audio.start(); } else G.input.touch[seat] &= ~bit; b.classList.toggle('on', v); };
      for (const b of box.querySelectorAll('button')) {
        const set = v => e => { e.preventDefault(); press(b, v); };
        b.addEventListener('pointerdown', e => { set(true)(e); try { b.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } });
        /* Nobody lifts a thumb to turn round. If it slides on to another button of the same person, that one is pressed and this one is not. */
        b.addEventListener('pointermove', e => {
          if (!b.hasPointerCapture(e.pointerId)) return; const at = document.elementFromPoint(e.clientX, e.clientY), n = at && at.closest('#touch button'); if (!n || n === b || n.dataset.seat !== b.dataset.seat) return;
          try { n.setPointerCapture(e.pointerId); } catch (x) { return; } press(b, false); press(n, true);
        });
        for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(k, set(false)); b.addEventListener('contextmenu', e => e.preventDefault());
      }
    }
    /* A line of writing, for the cards that ask for one. Returns nothing: calls back with the text. */
    write(o) {
      const box = document.getElementById('write'), input = el('input', { type: 'text', maxlength: o.max || 24, 'aria-label': o.label || 'Write here', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done' }); input.value = o.value || '';
      const done = v => { this.unwrite(); document.getElementById('stage').focus(); o.done(String(v || '').trim().slice(0, o.max || 24)); };
      const send = () => { if (this.writing === input && input.value.trim()) done(input.value); };          // no <form>: a page inside a frame may not be allowed to send one
      this.writing = input; this.pen = false; this.still = 0; this.kept = ''; this.shut = o.shut; this.typed = false;
      input.addEventListener('input', () => { this.typed = !!input.value.trim(); });
      /* Somebody is still leaning on a key when the card comes up. That is not writing. */
      input.addEventListener('keydown', e => { if (e.repeat && (e.code === 'Enter' || e.key.length === 1) || e.code === 'Space' && !input.value.trim()) e.preventDefault(); else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); send(); } });
      box.replaceChildren(el('p', { class: 'ask' }, o.ask), ...(o.note ? [el('p', { class: 'dim' }, o.note)] : []), el('div', { class: 'line' }, input, el('button', { type: 'button', onclick: send }, 'That’s it')), el('div', { class: 'picks' }, (o.list || []).map(t => el('button', { type: 'button', onclick: () => done(t) }, t))));
      box.hidden = false;
      /* They are running about when the card comes up, and that is not writing either. The pen comes out when their hands have been quiet for half a second. */
      const wait = n => { if (this.writing !== input || this.pen) return; this.still = G.input.down.size && n < 30 ? 0 : this.still + 1; if (this.still > 3) this.kept = ''; if (this.still > 5 || n > 40) input.focus(); else setTimeout(() => wait(n + 1), 100); };
      input.addEventListener('focus', () => { this.pen = true; }); wait(0);
    }
    /* A key before the pen is out. Nobody runs about with a G, so that is somebody writing already, and the keys just before it began the word. */
    early(e) {
      const c = e.key.length === 1 && e.key.trim(); this.still = 0; if (e.code === 'Tab') { this.writing.focus(); return true; }
      if (c && e.seat < 0) { this.writing.value = /(.)\1/.test(this.kept) ? '' : this.kept; this.writing.focus(); return 'page'; }
      if (c) this.kept += c; return true;
    }
    /* The card goes away with nothing written on it: they have gone to another scene. */
    unwrite() { if (!this.writing) return; const box = document.getElementById('write'); box.hidden = true; box.replaceChildren(); this.writing = null; G.input.letGo(); }
  }
  G.UI = UI; G.el = el;
})(globalThis.G = globalThis.G || {});
