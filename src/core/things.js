/* things.js: the props department. Things sit on the stage, take part in the rules, and can be drawn.
   A thing may have: enter(w), step(w) before the players move, late(w) after, bow(w, p), slam(w, p, v),
   and draw(r), over(r) (drawn in front of the players), glow(r) (drawn on top of the dark).
   Only drawing code may touch G.props, which tests do not load. */
(function (G) {
  'use strict';
  const { clamp, approach } = G.util;
  const { J } = G.BTN;

  /* A word card lying about. Walk into it with empty hands to take it; bow to lay yours down.
     With `swap`, walking into it changes it for the one you have. */
  class Card {
    constructor(o) { Object.assign(this, { x: 0, feet: G.STAGE.floor, word: 'TAXI', idle: 0, layer: 'mid', only: null, on: true, vy: 0, falls: true }, o); }
    get y() { return this.feet - 34; }
    near(p) { return Math.abs(p.cx - this.x) < p.w / 2 + 13 && this.feet > p.y + 6 && this.feet - 30 < p.feet + 2; }
    step(w) {
      if (this.idle > 0) this.idle--;
      if (!this.on) return;
      if (this.falls && !this.held) {          // cards drop to whatever is under them
        this.vy = Math.min(this.vy + 0.3, 6); let to = this.feet + this.vy, hit = null;
        for (const s of w.solids) if (s.on && !s.hush === !s.hush && this.x > s.x && this.x < s.x + s.w && this.feet <= s.y + 1 && to >= s.y) { to = s.y; hit = s; }
        this.feet = to; if (hit) { this.vy = 0; if (hit.dy) this.feet = hit.y; }
      }
      if (this.idle) return;
      for (const p of w.players) {
        const here = !p.away && this.near(p), near = here && !p.shape && !p.still && (!this.only || this.only === p.id), was = this['at' + p.id]; this['at' + p.id] = near;
        if (this.by === p.id) { if (here) continue; this.by = null; }                    // whoever laid it has to walk away before it is theirs again
        if (near && !p.card) { this.take(w, p); return; }
        if (near && !was && this.swap && !p.call) { const mine = p.card; p.card = this.word; this.word = mine; w.emit('pickup', { who: p.id, word: p.card, swap: true }); if (this.taken) this.taken(w, p); }
      }
    }
    take(w, p) { p.card = this.word; this.gone = true; w.emit('pickup', { who: p.id, word: this.word }); if (this.taken) this.taken(w, p); }
    draw(r) { if (this.on && G.props) G.props.looseCard(r, this); }
  }
  /* Laying cards down, for scenes with fewer cards than people. */
  class Hands {
    constructor(o) { Object.assign(this, { spot: null }, o); }
    bow(w, p) {
      if (!p.card || p.call || p.shape) return;
      const at = this.spot ? this.spot(w, p) : null;       // a tray, a table: somewhere that wants a card
      if (this.spot && !at) return;
      const c = new Card(Object.assign({ x: p.cx + p.face * 4, feet: p.feet, word: p.card, idle: 12, by: p.id }, at || {}));
      w.emit('laid', { who: p.id, word: p.card }); p.card = null; w.add(c);
      if (this.laid) this.laid(w, p, c);
    }
  }

  /* A rope with a tassel, held down with the "up" key. A red one hangs where only Gus can reach, about 108
     above the boards he stands on; a yellow one, with only: 'edie', about 72. */
  class Tassel {
    constructor(o) { Object.assign(this, { x: 0, y: G.STAGE.floor - 108, only: 'gus', pull: 0, held: false, layer: 'mid', span: 22, top: G.STAGE.y }, o); }
    reach(p) { return !p.away && !p.shape && !p.flat && p.ground && (!this.only || p.id === this.only) && Math.abs(p.cx - this.x) < this.span && p.y - 34 < this.y && p.y > this.y - 6; }
    step(w) {
      const was = this.held; this.held = false; this.by = null;
      for (const p of w.players) if (this.reach(p)) { p.hands = this; if ((w.raw ? w.raw[p.id] : 0) & J && p.bow <= 0) { this.held = true; this.by = p; } }
      this.pull = approach(this.pull, this.held ? 1 : 0, this.held ? 0.11 : 0.07);
      if (this.held && !was) w.emit('tassel', { who: this.by.id, on: true }); else if (!this.held && was) w.emit('tassel', { on: false });
      if (this.on) this.on(w, this.pull, this.held);
    }
    draw(r) { if (G.props) G.props.tassel(r, this); }
    glow(r) { if (G.props) G.props.tasselKey(r, this); }
  }

  /* A mat, a plate, a pedal: down while enough weight is on it. */
  class Plate {
    constructor(o) { Object.assign(this, { x: 0, y: G.STAGE.floor, w: 48, need: 1, down: false, sink: 0, layer: 'back', kind: 'mat', only: null }, o); }
    step(w) {
      let n = 0;
      for (const p of w.players) if (!p.away && (!this.only || p.id === this.only) && Math.abs(p.feet - this.y) < 4 && (p.ground || p.shape) && p.x + p.w > this.x && p.x < this.x + this.w) { n += p.weight; if (p.mate.ground === p) n += p.mate.weight; }
      const was = this.down; this.down = n >= this.need; this.sink = approach(this.sink, this.down ? 1 : 0, 0.2);
      if (this.down !== was) { w.emit('plate', { on: this.down, x: this.x + this.w / 2 }); if (this.down && this.press) this.press(w); if (!this.down && this.lift) this.lift(w); }
      if (this.on) this.on(w, this.down);
    }
    draw(r) { if (G.props) G.props.plate(r, this); }
  }

  /* Anything solid that travels: doors, lifts, trapdoors. `to` is where it is going, 0 to 1. */
  class Mover {
    constructor(o) { Object.assign(this, { x: 0, y: 0, w: 48, h: 12, dx: 0, dy: 0, at: 0, to: 0, speed: 0.02, skin: 'board', solid: null }, o); }
    enter(w) { this.solid = w.solid(this.x, this.y, this.w, this.h, Object.assign({ skin: this.skin, ent: this }, this.opts)); if (this.at) { const s = this.solid; s.x += this.dx * this.at; s.y += this.dy * this.at; } }
    step(w) {
      const v = clamp(this.to, 0, 1), was = this.at; this.at = approach(this.at, v, this.speed);
      if (this.at === was) return;
      const s = this.solid; w.moveSolid(s, this.x + this.dx * this.at - s.x, this.y + this.dy * this.at - s.y);
      if (this.at === v) w.emit('arrive', { x: s.x + s.w / 2, tag: this.tag }); else if (was === Math.round(was)) w.emit('depart', { x: s.x + s.w / 2, tag: this.tag });
    }
  }

  /* A switch on a wall. Edie has to jump at it, or somebody has to walk into it. */
  class Switch {
    constructor(o) { Object.assign(this, { x: 0, y: 0, w: 22, h: 30, done: false, layer: 'back', only: null, once: true, throwT: 0 }, o); }
    step(w) {
      if (this.throwT > 0) this.throwT--;
      for (const p of w.players) {
        const in_ = !p.away && !p.shape && (!this.only || p.id === this.only) && p.x < this.x + this.w && p.x + p.w > this.x && p.y < this.y + this.h && p.y + p.h > this.y;
        if (in_ && !this['in' + p.id] && !(this.once && this.done)) { this.done = this.once || !this.done; this.throwT = 20; w.emit('switch', { who: p.id, x: this.x, on: this.done }); if (this.hit) this.hit(w, p); }
        this['in' + p.id] = in_;
      }
    }
    draw(r) { if (G.props) G.props.lever(r, this); }
  }

  /* A notice that drops in on two strings, has its say, and goes back up. */
  class Sign {
    constructor(o) { Object.assign(this, { x: 480, y: 170, text: '', t: 0, stay: 190, layer: 'top' }, o); }
    step() { if (++this.t > this.stay + 40) this.gone = true; }
    get drop() { const t = this.t; if (t < 34) { const u = t / 34; return 1 - Math.pow(1 - u, 2) * Math.cos(u * 9); } return t > this.stay ? 1 - Math.pow((t - this.stay) / 40, 2) : 1; }
    draw(r) { if (G.props) G.props.sign(r, this); }
  }

  /* Anything drawn that takes no part in the rules. */
  class Prop {
    constructor(o) { Object.assign(this, { x: 0, y: 0, layer: 'back', t: 0 }, o); }
    step(w) { this.t++; if (this.tick) this.tick(w); }
  }

  /* Somebody else on the stage: draws itself, says things, has a place to be. */
  class Extra {
    constructor(o) { Object.assign(this, { x: 0, feet: G.STAGE.floor, w: 40, h: 90, face: 1, mood: 'plain', t: 0, layer: 'mid', to: null, speed: 1.6 }, o); }
    get cx() { return this.x; }
    get y() { return this.feet - this.h; }
    step(w) { this.t++; this.vx = 0; if (this.to !== null) { const d = this.to - this.x; if (Math.abs(d) <= this.speed) { this.x = this.to; this.to = null; } else { this.face = Math.sign(d); this.vx = this.face * this.speed; this.x += this.vx; } } if (this.tick) this.tick(w); }
  }

  Object.assign(G, { Card, Hands, Tassel, Plate, Mover, Switch, Sign, Prop, Extra });
})(globalThis.G = globalThis.G || {});
