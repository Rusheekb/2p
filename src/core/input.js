/* input.js: keys, gamepads and touch, turned into one small number per player per tick.
   Seat 0 is Dot (left half of the keyboard), seat 1 is Dash (right half).
   Keys are read by position (event.code), so other keyboard layouts work too. */
(function (G) {
  'use strict';
  const B = G.BTN;
  const ACTIONS = [['L', 'left'], ['R', 'right'], ['J', 'jump'], ['H', 'hold'], ['V', 'voice']];

  const DEFAULT_KEYS = [
    { L: ['KeyA'], R: ['KeyD'], J: ['KeyW'], H: ['KeyS'], V: ['KeyE', 'KeyQ', 'KeyF', 'Space'] },
    { L: ['ArrowLeft'], R: ['ArrowRight'], J: ['ArrowUp'], H: ['ArrowDown'], V: ['Enter', 'Period', 'NumpadEnter', 'Numpad0'] },
  ];
  /* Never bound: Shift, Ctrl, Alt and Tab belong to the browser or the system. */
  const NEVER = /^(Shift|Control|Alt|Meta|Tab|Escape|F\d+|Slash|Quote|CapsLock|ContextMenu)/;

  const clone = k => k.map(s => Object.fromEntries(Object.entries(s).map(([a, v]) => [a, v.slice()])));

  class Input {
    constructor() {
      this.keys = clone(DEFAULT_KEYS);
      this.down = new Set();          // codes held right now
      this.tapped = [0, 0];           // presses too quick to be seen by a tick
      this.touch = [0, 0];
      this.pads = [null, null];       // gamepad index per seat
      this.latch = [false, false];    // press-to-lock hold
      this.lock = [false, false];
      this.prevRaw = [0, 0];
      this.used = ['keys', 'keys'];   // what each seat touched last, for prompts
      this.listeners = [];            // UI hooks: fn(kind, detail) returns true if handled
      this.capture = null;            // set while rebinding a key
      this.lastPads = {};
      this.robot = null;              // tests replace both players here
    }

    attach(win) {
      win.addEventListener('keydown', e => this.onKey(e, true));
      win.addEventListener('keyup', e => this.onKey(e, false));
      win.addEventListener('blur', () => this.letGo());
      win.document.addEventListener('visibilitychange', () => { if (win.document.hidden) this.letGo(); });
      win.addEventListener('gamepaddisconnected', e => {
        const seat = this.pads.indexOf(e.gamepad.index);
        if (seat >= 0) { this.pads[seat] = null; this.tell('padlost', { seat }); }
      });
      this.nav = win.navigator;
    }
    tell(kind, detail) { let used = false; for (const f of this.listeners) used = f(kind, detail) || used; return used; }
    letGo() { this.down.clear(); this.touch = [0, 0]; this.lock = [false, false]; }

    onKey(e, on) {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) { if (!on) this.down.delete(e.code); return; }
      const mine = this.owner(e.code);
      if (on && this.capture) {
        e.preventDefault();
        if (!e.repeat) { const f = this.capture; this.capture = null; f(NEVER.test(e.code) ? null : e.code); }
        return;
      }
      if (on && !e.repeat && this.tell('key', { code: e.code, key: e.key, event: e, seat: mine ? mine.seat : -1, act: mine ? mine.act : null })) {
        e.preventDefault();
        return;
      }
      if (mine || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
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
        const ax = pad.axes[0] || 0;
        let m = 0;
        if (ax < -0.4 || b(14)) m |= B.L;
        if (ax > 0.4 || b(15)) m |= B.R;
        if (b(0) || b(12)) m |= B.J;
        if (b(1) || b(2) || b(4) || b(5) || b(6) || b(7) || b(13)) m |= B.H;
        if (b(3) || b(10) || b(11)) m |= B.V;
        const was = this.lastPads[pad.index] || { m: 0, start: false };
        const start = !!b(9);
        if (start && !was.start) this.tell('start', { pad: pad.index });
        this.lastPads[pad.index] = { m, start };
        let seat = this.pads.indexOf(pad.index);
        if (seat < 0 && m && !was.m && claim !== false) {
          seat = this.pads[1] === null ? 1 : this.pads[0] === null ? 0 : -1;
          if (seat >= 0) { this.pads[seat] = pad.index; this.tell('padjoin', { seat, pad: pad.index }); }
        }
        if (seat >= 0) { raw[seat] |= m; if (m) this.used[seat] = 'pad'; }
      }
      return raw;
    }
    swapSeats() { this.pads.reverse(); this.keys.reverse(); }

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
          const pressed = (raw[s] & B.H) && !(this.prevRaw[s] & B.H);
          this.prevRaw[s] = raw[s];
          if (pressed) this.lock[s] = !this.lock[s];
          raw[s] = this.lock[s] ? raw[s] | B.H : raw[s] & ~B.H;
        } else this.prevRaw[s] = raw[s];
      }
      return raw;
    }

    bind(seat, act, code) {
      if (!code || NEVER.test(code)) return false;
      for (const s of this.keys) for (const a in s) { const i = s[a].indexOf(code); if (i >= 0 && s[a].length > 1) s[a].splice(i, 1); else if (i >= 0 && !(s === this.keys[seat] && a === act)) { const mine = this.keys[seat][act][0]; s[a][0] = mine; } }
      this.keys[seat][act] = [code];
      return true;
    }
    resetKeys() { this.keys = clone(DEFAULT_KEYS); }
    label(seat, act) { return keyName(this.keys[this.half(seat)][act][0]); }
    half(seat) {
      if (this.pads[0] !== null && this.pads[1] === null && seat === 1) return 1;
      return seat;
    }
    save() { return { keys: this.keys, latch: this.latch }; }
    load(d) {
      if (!d) return;
      try {
        if (Array.isArray(d.keys) && d.keys.length === 2 && d.keys.every(s => ACTIONS.every(([a]) => Array.isArray(s[a]) && s[a].length && s[a].every(c => typeof c === 'string')))) this.keys = clone(d.keys);
        if (Array.isArray(d.latch)) this.latch = d.latch.map(Boolean).slice(0, 2);
      } catch (e) { /* a broken save keeps the usual keys */ }
    }
  }

  function keyName(code) {
    const named = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Space', Enter: 'Enter', Period: '.', Comma: ',', NumpadEnter: 'Enter', Semicolon: ';', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backslash: '\\', Backspace: '⌫' };
    if (named[code]) return named[code];
    return code.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ');
  }

  G.Input = Input;
  G.input = new Input();
  G.keyName = keyName;
  G.ACTIONS = ACTIONS;
})(globalThis.G = globalThis.G || {});
