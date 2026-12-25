/* input.js: keys, gamepads and touch, turned into one small number per player per tick.
   Seat 0 is Edie (left half of the keyboard), seat 1 is Gus (right half).
   Keys are read by position (event.code), so other keyboard layouts work too. */
(function (G) {
  'use strict';
  const B = G.BTN;
  const ACTIONS = [['L', 'left'], ['R', 'right'], ['J', 'jump, or do your trick'], ['B', 'bow'], ['C', 'CALL']];

  const DEFAULT_KEYS = [
    { L: ['KeyA'], R: ['KeyD'], J: ['KeyW'], B: ['KeyS'], C: ['Space', 'KeyE', 'KeyQ', 'KeyF'] },
    { L: ['ArrowLeft'], R: ['ArrowRight'], J: ['ArrowUp'], B: ['ArrowDown'], C: ['Enter', 'Period', 'Comma', 'KeyM', 'Numpad0', 'NumpadEnter'] },
  ];
  /* Never bound: Shift, Ctrl, Alt and Tab belong to the browser or the system. */
  const NEVER = /^(Shift|Control|Alt|Meta|Tab|Escape|F\d+|Slash|Quote|CapsLock|ContextMenu)/;
  const PADNAMES = { L: '◀', R: '▶', J: 'A', B: '▼', C: 'X' }, TOUCHNAMES = { L: '◀', R: '▶', J: '▲', B: '▼', C: 'CALL' };

  const clone = k => k.map(s => Object.fromEntries(Object.entries(s).map(([a, v]) => [a, v.slice()])));

  class Input {
    constructor() {
      this.keys = clone(DEFAULT_KEYS);
      this.down = new Set();          // codes held right now
      this.tapped = [0, 0];           // presses too quick to be seen by a tick
      this.touch = [0, 0];
      this.pads = [null, null];       // gamepad index per seat
      this.latch = [false, false];    // an assist: CALL is press-on, press-off
      this.lock = [false, false];
      this.prevRaw = [0, 0];
      this.used = ['keys', 'keys'];   // what each seat touched last, for prompts
      this.listeners = [];            // fn(kind, detail) returns true if it dealt with it, 'page' to leave it to the browser
      this.capture = null;            // set while a key is being rebound
      this.lastPads = {};
      this.robot = null;              // tests put two players here
    }

    attach(win) {
      win.addEventListener('keydown', e => this.onKey(e, true));
      win.addEventListener('keyup', e => this.onKey(e, false));
      win.addEventListener('blur', () => this.letGo());
      win.document.addEventListener('visibilitychange', () => { if (win.document.hidden) this.letGo(); });
      win.addEventListener('gamepaddisconnected', e => {
        const seat = this.pads.indexOf(e.gamepad.index);
        if (seat >= 0) { this.pads[seat] = null; this.used[seat] = 'keys'; this.tell('padlost', { seat }); }
      });
      this.nav = win.navigator;
    }
    tell(kind, detail) { let used = false; for (const f of this.listeners) used = f(kind, detail) || used; return used; }
    letGo() { this.down.clear(); this.touch = [0, 0]; this.tapped = [0, 0]; this.lock = [false, false]; }

    /* A thumb on one of the buttons on the screen. */
    thumb(seat, act, on) { if (on) { this.touch[seat] |= B[act]; this.tapped[seat] |= B[act]; } else this.touch[seat] &= ~B[act]; }

    onKey(e, on) {
      const t = e.target;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && e.code !== 'Escape') return;       // it is for the box, not for the stage
      if (e.ctrlKey || e.metaKey || e.altKey) { if (!on) this.down.delete(e.code); return; }
      const mine = this.owner(e.code);
      if (on && this.capture) {
        e.preventDefault();
        if (!e.repeat) { const f = this.capture; this.capture = null; f(NEVER.test(e.code) ? null : e.code); }
        return;
      }
      const dealt = on && !e.repeat && this.tell('key', { code: e.code, key: e.key || '', event: e, seat: mine ? mine.seat : -1, act: mine ? mine.act : null });
      if (dealt) { if (dealt !== 'page') e.preventDefault(); return; }                              // 'page': let the browser press the button
      if (on && (mine || e.code === 'Space' || e.code.startsWith('Arrow'))) e.preventDefault();
      if (on) {
        if (!e.repeat) {
          this.down.add(e.code);
          if (mine) { const s = this.seatFor(mine.seat); this.tapped[s] |= B[mine.act]; this.used[s] = 'keys'; }
        }
      } else this.down.delete(e.code);
    }
    owner(code) {
      for (let seat = 0; seat < 2; seat++) for (const a in this.keys[seat]) if (this.keys[seat][a].includes(code)) return { seat, act: a };
      return null;
    }
    /* With one gamepad in use, the person on the keyboard may use either half. */
    seatFor(half) {
      if (this.pads[0] !== null && this.pads[1] === null) return 1;
      if (this.pads[1] !== null && this.pads[0] === null) return 0;
      return half;
    }

    readPads(claim) {
      const raw = [0, 0];
      let list;
      try { list = this.nav && this.nav.getGamepads ? this.nav.getGamepads() : []; } catch (e) { return raw; }
      for (const pad of list || []) {
        if (!pad || !pad.connected) continue;
        const b = i => pad.buttons[i] && (pad.buttons[i].pressed || pad.buttons[i].value > 0.4);
        const ax = pad.axes[0] || 0, ay = pad.axes[1] || 0;
        let m = 0;
        if (ax < -0.4 || b(14)) m |= B.L;
        if (ax > 0.4 || b(15)) m |= B.R;
        if (b(0) || b(12)) m |= B.J;
        if (b(13) || ay > 0.75) m |= B.B;
        if (b(1) || b(2) || b(3) || b(4) || b(5) || b(6) || b(7)) m |= B.C;
        const was = this.lastPads[pad.index] || { m: 0, start: false };
        const start = !!b(9), up = b(12) || ay < -0.75, a = !!b(0), any = [0, 1, 2, 3, 4, 5, 6, 7, 12, 13, 14, 15].some(b);
        if (start && !was.start) this.tell('start', { pad: pad.index });
        this.lastPads[pad.index] = { m, start, up, a, any };
        /* For the menu: there the cross only goes up and down, and a button presses. */
        const hit = { m: m & ~was.m & ~B.J | (a && !was.a ? B.J : 0), up: up && !was.up }, news = hit.m || hit.up;
        let seat = this.pads.indexOf(pad.index);
        /* Only a button sits down. A worn stick leans by itself, and would take a chair that nobody asked for. */
        if (seat < 0 && any && !was.any && claim !== false) {
          seat = this.pads[1] === null ? 1 : this.pads[0] === null ? 0 : -1;
          if (seat >= 0) { this.pads[seat] = pad.index; this.tell('padjoin', { seat, pad: pad.index }); }
        }
        if (seat >= 0) { raw[seat] |= m; if (m) this.used[seat] = 'pad'; if (news) this.tell('pad', { seat, m: hit.m, up: hit.up }); }
        else if (claim === false && news) this.tell('pad', { seat, m: hit.m, up: hit.up });          // nobody's yet, but it can work the menu
      }
      return raw;
    }
    /* Somebody would rather have the keys. */
    putDown(seat) { this.pads[seat] = null; this.used[seat] = 'keys'; }
    /* The two of them keep their places and change parts, and what was set for somebody's hands goes with them. */
    swapSeats() { for (const l of [this.pads, this.keys, this.used, this.latch]) l.reverse(); this.lock = [false, false]; }

    /* Called once per tick. Quick taps are never lost, even at low frame rates. */
    read(world) {
      if (this.robot) return this.robot(world);
      const raw = this.readPads();
      for (let half = 0; half < 2; half++) {
        const seat = this.seatFor(half);
        for (const [a] of ACTIONS) if (this.keys[half][a].some(c => this.down.has(c))) raw[seat] |= B[a];
      }
      for (let s = 0; s < 2; s++) {
        raw[s] |= this.tapped[s] | this.touch[s];
        if (this.touch[s]) this.used[s] = 'touch';
        this.tapped[s] = 0;
        if ((raw[s] & B.L) && (raw[s] & B.R)) raw[s] &= ~(B.L | B.R);
        if (this.latch[s]) {
          const pressed = (raw[s] & B.C) && !(this.prevRaw[s] & B.C);
          this.prevRaw[s] = raw[s];
          const p = world && world.players && world.players[s];
          if (pressed) this.lock[s] = !this.lock[s];
          else if (p && !p.call && !(world.holds && world.holds(p.id))) this.lock[s] = false;       // no word to hold: it was only a press
          raw[s] = this.lock[s] ? raw[s] | B.C : raw[s] & ~B.C;
        } else this.prevRaw[s] = raw[s];
      }
      return raw;
    }

    bind(seat, act, code) {
      if (!code || NEVER.test(code)) return false;
      const old = this.keys[seat][act][0];
      for (const s of this.keys) for (const a in s) {
        const i = s[a].indexOf(code); if (i < 0) continue;
        if (s[a].length > 1) s[a].splice(i, 1); else if (!(s === this.keys[seat] && a === act)) s[a][0] = old;   // the two keys change places
      }
      this.keys[seat][act] = [code];
      return true;
    }
    resetKeys() { this.keys = clone(DEFAULT_KEYS); }
    /* What to print on a prompt for this seat. */
    label(seat, act) {
      if (this.used[seat] === 'pad' && this.pads[seat] !== null) return PADNAMES[act];
      if (this.used[seat] === 'touch') return TOUCHNAMES[act];
      const half = this.pads[0] !== null && this.pads[1] === null ? 1 : seat;
      return keyName(this.keys[half][act][0]);
    }
    keysOnly() { return this.used.every(u => u !== 'pad' && u !== 'touch') && !this.latch[0] && !this.latch[1]; }          // both on one keyboard, and holding
    /* How to get to the menu from where they are sitting. */
    door() { return this.used.includes('pad') ? 'Press START' : this.used.includes('touch') ? 'Touch the three lines at the top' : 'Press ESC'; }
    save() { return { keys: this.keys, latch: this.latch }; }
    load(d) {
      if (!d) return;
      try {
        if (Array.isArray(d.keys) && d.keys.length === 2 && d.keys.every(s => ACTIONS.every(([a]) => Array.isArray(s[a]) && s[a].length && s[a].every(c => typeof c === 'string')))) this.keys = clone(d.keys);
        if (Array.isArray(d.latch)) this.latch = [!!d.latch[0], !!d.latch[1]];
      } catch (e) { /* a broken save keeps the usual keys */ }
    }
  }

  function keyName(code) {
    const named = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'SPACE', Enter: 'ENTER', Period: '.', Comma: ',', NumpadEnter: 'ENTER', Semicolon: ';', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backslash: '\\', Backspace: '⌫' };
    if (named[code]) return named[code];
    return code.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ');
  }

  G.Input = Input;
  G.input = new Input();
  G.keyName = keyName;
  G.ACTIONS = ACTIONS;
})(globalThis.G = globalThis.G || {});
