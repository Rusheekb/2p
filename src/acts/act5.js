/* act5.js: The Back Half. They are seven: a star, a sheep, and one camel with two opinions. */
(function (G) {
  'use strict';
  const { clamp, approach, lerp } = G.util, { L, R, J, B, C } = G.BTN, { GRAV, FALL } = G.FEEL;
  const F = G.STAGE.floor, up = h => Math.sqrt(2 * GRAV * h), way = pad => (pad & R ? 1 : 0) - (pad & L ? 1 : 0), other = id => (id === 'edie' ? 'gus' : 'edie');

  /* ---- parts in a nativity ----
     Sizes for a child. Every scene here hands them out again, in case another act has let them out at the seams. */
  const either = (o, n) => Object.assign(o, { edie: n, gus: n });
  const PARTS = {
    STAR: either({ how: 'hang', does: 'twinkle', tint: 'straw' }, { w: 38, h: 38, run: 2.3, acc: 0.085, hang: 250, max: 4, top: false, weight: 0, wind: 0, glow: 40, reach: 232, half: 0.4 }),
    SHEEP: either({ how: 'trot', does: 'baa', tint: 'pearl' }, { w: 36, h: 28, run: 2.7, acc: 0.3, stop: 0.42, jump: up(104), g: GRAV, max: 9.5, top: false, weight: 1, wind: 0.1 }),
    FRONT: either({ how: 'plod', does: 'step', tint: 'sand' }, { w: 56, h: 107, g: 0.6, max: 12, top: false, weight: 1, wind: 0 }),
    BACK: either({ how: 'plod', does: 'step', tint: 'sand' }, { w: 56, h: 90, g: 0.6, max: 12, top: false, weight: 1, wind: 0 }),
  };
  const cast = () => { for (const k in PARTS) G.word(k, PARTS[k]); };
  cast();

  const Body = G.Player.prototype;
  /* A star goes up on a string and stays up. */
  Body.hang = function (pad, hit) {
    if (this.stuck) { this.vx = approach(this.vx, 0, 0.1); this.fallBy(0.25, 3); return; }              // the word is over, and there is something overhead: down, until there is room
    const n = this.as, dir = way(pad); if (dir) this.face = dir;
    this.vx = approach(this.vx, dir * n.run, dir ? n.acc : 0.055);
    this.vy = approach(this.vy, clamp((n.hang - this.cy) * 0.07, -4.2, 1.8), 0.34);
    if (this.vy < 0 && !G.phys.free(this.world, this, this.x, this.y - 1)) this.vy = 0;             // something overhead: slide along it
    const round = dir && (this.mate.cx - this.cx) * dir > 24 && !G.phys.free(this.world, this, this.x + dir, this.y);
    this.lean = approach(this.lean, round ? dir * 0.32 : 0, 0.02);                                     // something in between: lean on it, and shine underneath
    if (hit & J) { this.act = 24; this.world.emit('sfx', { name: 'twinkle', x: this.cx }); }
    this.ground = null; this.coyote = 0;
  };
  /* A sheep is mostly hop, and it only has the one size of hop. */
  Body.trot = function (pad, hit) {
    const n = this.as, dir = way(pad); if (dir) this.face = dir;
    if (this.ground) this.coyote = 8; else if (this.coyote) this.coyote--;
    this.vx = approach(this.vx, dir * n.run, this.ground ? (dir ? n.acc : n.stop) : dir ? 0.26 : 0.05);
    if (hit & J) this.buf = 8; else if (this.buf) this.buf--;
    if (this.buf && this.coyote) { this.leave(); this.vy = Math.min(this.vy, 0) - n.jump; this.buf = this.coyote = 0; this.act = 20; this.world.emit('sfx', { name: 'boing', x: this.cx, v: 0.7 }); }
    this.fallBy(this.vy < 0 ? n.g : n.g * FALL, n.max);
  };
  /* Half a camel goes nowhere by itself. */
  Body.plod = function () { this.vx = 0; this.fallBy(this.as.g, this.as.max); };

  /* ---- other people ---- */
  class Teacher extends G.Extra {
    constructor(o) { super(Object.assign({ h: 92, pose: 'plain', puffed: 0 }, o)); }
    get mouth() { return { x: this.x + this.face * 6, y: this.feet - 92 }; }
    draw(r) { G.art5.teacher(r, this); }
  }
  class King extends G.Extra {
    constructor(o) { super(Object.assign({ h: 62, n: 0, offer: 0, off: false, speed: 1.3 }, o)); this.home = this.x; }
    tick() { this.offer = approach(this.offer, this.want && this.to === null ? 1 : 0, 0.07); }
    draw(r) { G.art5.king(r, this); }
  }
  /* Somebody small, with something to do in the background. */
  class Child extends G.Prop { draw(r) { G.art5.child(r, this); } }

  /* ---- 5.1 Parts ---- */
  const BALE = 48, HIGH = 90;                                          // a sheep can hop that, and a child cannot
  const ONE = 300, INN = 436, TWO = 572, LOW = 340, CRIB = 762, FOLD = 681;

  /* Up it goes, and there is room for something else. */
  const flown = o => { if (o.fly) o.up = Math.min(480, (o.up || 0) * 1.07 + 0.5); };
  const strike = (w, o) => { w.drop(o.solid); o.fly = true; };
  class Bales extends G.Prop {
    enter(w) { this.solid = w.solid(this.x, F - HIGH, BALE, HIGH, { skin: 'none' }); this.give = 0; this.v = 0; }
    step() { this.t++; flown(this); this.v = (this.v - this.give * 0.16) * 0.84; this.give += this.v; }
    late(w) { for (const e of w.events) if (e.kind === 'land' && e.on === this.solid) { this.v += 0.35; w.emit('puff', { x: this.x + BALE / 2, y: F - HIGH, n: 4, s: 0.7 }); w.emit('sfx', { name: 'hay', x: this.x }); } }
    draw(r) { G.art5.bales(r, this); }
  }
  /* The inn. It is full, and it hangs a little low. */
  class Inn {
    constructor(o) { Object.assign(this, { x: INN, w: BALE, foot: LOW, a: 0, va: 0, t: 0, knock: 0, layer: 'mid' }, o); }
    enter(w) { this.solid = w.solid(this.x, -600, this.w, this.foot + 600, { skin: 'none' }); }
    step() { this.t++; flown(this); if (this.knock > 0) this.knock--; this.va = (this.va - this.a * 0.02) * 0.965; this.a += this.va; }
    late(w) {
      const p = w.edie, on = p.shape === 'STAR' && p.y < this.foot, k = w.raw.edie, s = !on ? 0 : k & R && Math.abs(p.x + p.w - this.x) < 1 ? 1 : k & L && Math.abs(p.x - this.x - this.w) < 1 ? -1 : 0;
      if (s && !this.at) { this.va += s * 0.011; this.knock = 90; w.emit('sfx', { name: 'knock', x: this.x + 24 }); w.emit('burst', { x: this.x + 24 - s * 24, y: p.cy, r: 14, tint: 'straw' }); }
      this.at = s;
    }
    draw(r) { G.art5.inn(r, this); }
    glow(r) { G.art5.innGlow(r, this); }
  }
  /* What a foot would come down on at x. The inn does not count: it has no top. */
  const top = (w, x) => { let y = F; for (const s of w.solids) if (s.on && s.y > 150 && x > s.x && x < s.x + s.w) y = Math.min(y, s.y); return y; };
  /* He will not put a foot where the star is not. */
  class Timid {
    constructor() { this.n = 0; this.last = -400; }
    step(w) {
      const p = w.gus; let no = 0; if (p.shy > 0) p.shy--;
      if (w.dark && !w.holy && !p.away) for (const [key, s] of [[L, -1], [R, 1]]) {
        const toe = s > 0 ? p.x + p.w + 4 : p.x - 4;
        if (!(w.raw.gus & key) || toe < 102 || toe > 858 || w.sees(toe - s * 5, top(w, toe) - 3)) continue;
        w.raw.gus &= ~key; no = s; p.face = s; if (p.vx * s > 0) p.vx = approach(p.vx, 0, p.ground ? 1 : 0.3);
      }
      this.n = no && p.ground ? this.n + 1 : 0; if (this.n) p.shy = 18;
      if (this.n === 14 && w.tick - this.last > 280) { this.last = w.tick; w.emit('shy', { who: 'gus' }); }
    }
  }
  class Pool { constructor() { this.layer = 'mid'; } glow(r) { G.art5.pool(r); } light(r) { return G.art5.herLight(r); } }
  class Crib extends G.Prop { tick(w) { this.lit = approach(this.lit || 0, w.holy ? 1 : 0, 0.03); } light(r) { return G.art5.cribLight(r, this); } draw(r) { G.art5.crib(r, this); } }

  /* He sits at the back, for now. When he speaks, the light finds him and the hat goes up. */
  const HAT = { x: 716, y: 462 };
  const tall = {
    seen(v, e) { if (e.kind === 'line' && e.who === 'hatman') v.house.tall.hop = 2.6; },
    after(v, d) { const n = d.lines.find(q => q.who === 'hatman'); if (n) G.art5.tall(v, Math.min(1, n.t / 14, Math.max(0, n.life - n.t) / 24)); },
  };

  /* The joke goes as usual, and the House does not. Then one cough, and the band knows better than to come back in. */
  class Flat { step(w) { const d = w.director, g = d.gag; if (g && g.state === 'done' && g.t === 84) { d.emit('cough', {}); d.emit('stopdead', {}); w.teacher.pose = 'stern'; } } }

  G.scene({
    id: '5.1', act: 5, title: 'Parts', set: 'nativity', then: true, music: 'school', board: 'A NATIVITY', young: true, dress: 'school', words: ['STAR', 'SHEEP'],
    bill: { title: 'The Back Half', sub: 'A nativity, by two people old enough to know better.' },
    build(w) {
      cast(); w.floor(F, [[30, 930]]); w.walls();
      w.add(new Timid()); w.add(new Flat()); w.add(new Crib({ x: CRIB, y: F }));
      w.add(new Child({ x: CRIB - 46, y: F - 5, kind: 'mary' })); w.add(new Child({ x: CRIB + 50, y: F - 5, kind: 'joseph' }));
      w.bales = [ONE, TWO].map((x, i) => w.add(new Bales({ x, n: i, layer: 'mid' }))); w.inn = w.add(new Inn()); w.add(new Pool());
      w.teacher = w.add(new Teacher({ x: 134, layer: 'back' }));
      w.edie.place(198, F, -1); w.gus.place(246, F, -1);
    },
    seen: tall.seen, after: tall.after,
    heard(d, e) {
      const w = d.world, U = w.gus;
      if (e.kind === 'shy' && U.shape === 'SHEEP' && !d.lines.some(n => n.who === 'gus')) { d.speak('gus', 'Baa?', { life: 66, mood: 'worry' }); d.sfx('baa', { who: 'gus', x: U.cx }); }
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, T = w.teacher; d.voices.teacher = T.mouth; d.cards(null, null);
      yield* d.number(5, 'The Back Half', 'A nativity, by two people old\u00a0enough\u00a0to\u00a0know\u00a0better.');          // half on each line
      d.still(true); E.pose = U.pose = 'me';
      d.speak('edie', 'Miss! Miss!', { life: 96 }); yield 18; d.speak('gus', 'MISS!', { life: 74 }); yield 66;
      d.hush(); d.sfx('ruler', { x: 134 }); T.pose = 'stern'; E.pose = U.pose = 'shoes';
      yield* d.say('teacher', 'Edith. Augustus. One at a TIME.', { mood: 'shout' });
      E.pose = U.pose = null; d.still(false); T.pose = 'plain';
      d.cards(null, 'STAR'); U.key = false; d.glow('gus', 'C', 'hold');                              // a key that is down already will do
      d.hint('There’s a word on Gus’s card.', 'Gus: HOLD the key under your card.', 'Gus: press and hold the lit key. Keep holding.');
      yield () => E.shape === 'STAR';
      d.dim(); d.sfx('hoist', { x: E.cx }); yield d.until(() => E.y < 286, 50);                           // she goes past where the words will be
      d.speak('gus', 'You’re a STAR!', { big: true, mood: 'glad', life: 104 }); yield 12; d.emit('ahh', {}); yield 58;

      d.cards('SHEEP', 'STAR'); E.key = false; d.glow('edie', 'C', 'hold');
      d.hint('Edie has a word, too.', 'Edie: HOLD the key under your card.', 'Edie: hold CALL. Gus: keep holding yours.');
      yield () => U.shape === 'SHEEP';
      d.dim(); d.speak('edie', 'You’re a SHEEP!', { big: true, mood: 'glad', life: 116 }); yield 84;

      /* somebody has not put a shilling in the meter */
      w.dark = true; d.light.tone = '#0f1c3c'; d.light.darkTo = 0.86; d.light.footTo = 0.1; d.sfx('fuse'); T.pose = 'dark'; yield 56;
      d.chat([['gus', 'It’s dark.', { mood: 'worry' }], ['edie', 'That’s the COUNCIL.', { mood: 'smug' }]]);
      const says = {
        go: ['Sheep don’t like the dark.', 'The star goes first.', 'Gus: hold CALL. Edie: wait a second, hold CALL, and move the star. Gus: trot under it. Hop with ↑.'],
        inn: ['No room at the inn. Not for a star.', 'Let her down. She can run under it.', 'Gus: let go of CALL. Edie: keep holding yours, and run under the inn. Gus: hold CALL again. Edie: shine on the sheep.'],
        under: ['The sheep is still in the dark.', 'Lean on the inn. Shine underneath.', 'Gus: hold CALL. Edie: push the star back against the inn, and the light goes under it. Gus: trot through.'],
        back: ['Somebody has been left behind.', 'Go back for the sheep.', 'Gus: hold CALL. Edie: bring the star back to the inn. Gus: let go. Edie: run back under it. Gus: hold CALL again. Edie: shine on the sheep.'],
      };
      let was = null, n = 0; yield () => {                                                               // which of these it is depends on who is on which side of the inn
        const far = E.cx > INN + BALE / 2, here = U.x < INN + BALE - 6, over = U.x > ONE + BALE - 2, now = here ? (over ? (far ? 'under' : E.cx < ONE + BALE ? 'go' : 'inn') : far ? 'back' : 'go') : far ? 'go' : 'inn'; if (now !== was) { was = now; d.hint(...says[now]); }
        n = E.shape === 'STAR' && Math.abs(E.cx - CRIB) < 50 && U.ground && U.x > TWO + BALE + 6 && w.sees(U.cx, F - 5) ? n + 1 : 0; return n > 20;
      };

      /* a star, a sheep, a crib. Nobody is holding anything. For about two seconds it is a nativity */
      d.hint(); d.hush(); w.holy = true; w.instead = 'none'; d.emit('ahh', {}); d.light.darkTo = 0.6;
      const to = (x, near, slide) => p => { const q = x - p.cx - p.vx * Math.abs(p.vx) * slide; return Math.abs(q) < near ? 0 : q > 0 ? R : L; };
      for (const p of w.players) { p.call = null; p.linger = 0; p.dressed = true; } if (!U.shape) U.become('SHEEP'); E.steer = to(CRIB, 4, 9); U.steer = to(FOLD, 3, 1.2);
      let still = 0; yield d.until(() => (still = Math.abs(E.vx) < 0.1 && !U.vx ? still + 1 : 0) > 6, 110); U.face = 1; d.sfx('triangle', { x: CRIB }); yield 126;
      w.dark = false; w.holy = false; d.light.darkTo = 0; d.light.footTo = 1; d.sfx('mains'); T.pose = 'plain'; d.cards(null, null);
      for (const p of w.players) { p.steer = null; p.dressed = false; p.revert(); }
      yield 40; w.instead = null; strike(w, w.inn); strike(w, w.bales[1]); d.sfx('hoist', { x: 520 }); yield 44;
      if (E.cx > U.cx) d.marks(620, 478); else d.marks(478, 620);
      yield* d.closing('school');
      yield 66; d.heckle('hatman', 'I don’t get it.', { life: 130, at: HAT }); yield 150;
    },
  });

  /* ---- the camel ----
     Two people and eleven yards of sacking. The front goes, then the back, then the front.
     Both together, and it sits down. */
  const NEAR = 6, FAR = 45, STEP = 26, SIT = 40, ARM = 32, EDGE = 46;  // ARM: from the middle of a camel to the middle of either half. EDGE: as near as a leg gets to a bale
  const half = () => ({ at: 0, to: 0, y: 0, vy: 0, leg: 0, push: 0, over: 0, drag: 0, kick: 0, early: -99 });
  class Camel {
    constructor(o) { Object.assign(this, { x: 480, front: 'gus', layer: 'mid', t: 0, keys: false, race: false, dist: 0, v: 0, go: 0, gear: 0, streak: 0, steps: 0, sat: 0, sit: 0, last: null, lastAt: -99, f: half(), b: half(), turn: 0, buttons: 3, chew: 0, fancy: 0, lunge: 0, snap: 0, marks: [], hurdle: null, turnOf: null, turnAt: -20 }, o); this.turnOf = this.front; }
    get back() { return other(this.front); }
    part(id) { return id === this.front ? this.f : this.b; }
    /* The more often they sit down, the less it minds. After eighteen goes it does not mind at all. */
    get tight() { return Math.max(0, NEAR - Math.floor(this.sat / 3)); }
    /* Whose go is it? The front starts, if anybody asks. */
    get next() { const h = this.hurdle; if (h && this.near(h)) return h.f ? this.back : this.front; return this.last ? other(this.last) : this.front; }
    get key() { const h = this.hurdle; return h && this.near(h) ? 'J' : 'R'; }
    near(h) { return h.f || h.at - this.dist - ARM < Math.max(170, EDGE + this.v * 34); }

    step(w) {
      if (this.gone) return;
      this.t++; if (this.turn > 0) this.turn = Math.max(0, this.turn - 0.035); if (this.chew > 0) this.chew--; if (this.snap > 0) this.snap--; this.lunge *= 0.93; this.fancy = approach(this.fancy, this.smells ? 1 : 0, 0.045); this.smells = false;
      const f = w[this.front], b = f.mate;
      for (const p of [f, b]) { const hit = this.keys ? w.raw[p.id] & ~p.pad : 0; if (hit & J) this.jump(w, p); if (hit & R) this.tap(w, p); if (hit & B && !this.sit) { if (p === f) this.lunge = Math.max(this.lunge, 0.55); else this.wagged = this.t; w.emit('sfx', { name: 'squeak', x: p.cx, v: 0.5 }); } }
      if (this.sit > 0) { this.sit--; if (!this.sit) { w.emit('sfx', { name: 'creak', x: this.x }); this.lastAt = this.t; } }
      if (this.race) this.roll(w);
      for (const h of [this.f, this.b]) {
        h.at += (h.to - h.at) * 0.2; h.push *= 0.85; if (h.kick > 0) h.kick--;
        if (h.y < 0 || h.vy < 0) { h.vy += 0.42; h.y += h.vy; if (h.y >= 0) { h.y = 0; h.vy = 0; } }
        const air = h.y < 0 || h.over > 2; h.leg = approach(h.leg, air ? 1 : -1, air ? 0.17 : 0.02 + this.v * 0.022);
      }
      const go = this.next; if (go !== this.turnOf) { this.turnOf = go; this.turnAt = this.t; }
      for (const [p, h, s] of [[f, this.f, 1], [b, this.b, -1]]) { p.x = this.x + s * ARM + h.at + h.push + h.drag - p.w / 2; p.y = F - p.h; p.vx = p.vy = 0; p.face = 1; }
    }
    /* A step counts if it comes after the other one's, and not on top of it. */
    tap(w, p) {
      const me = this.part(p.id), gap = this.t - this.lastAt, h = this.hurdle; me.kick = 10;
      if (this.sit > 0 || (h && h.f)) return;
      if (this.last === p.id) {                                         // the same half twice: the middle stretches, and lets go again
        me.push = 20 * (me === this.f ? 1 : -0.7); if (this.t - (this.tugged || -99) > 24) { this.tugged = this.t; this.streak = Math.max(0, this.streak - 1); w.emit('sfx', { name: 'boing', x: this.x, v: 0.45 }); } return;
      }
      if (this.last && gap < this.tight) { this.sitDown(w, 'together'); return; }
      const slow = this.last && gap > FAR; this.streak = slow ? this.streak >> 1 : this.streak + 1;
      this.last = p.id; this.lastAt = this.t; this.steps++;
      me.vy = -(1.7 + 2.3 * this.gear); me.y = Math.min(me.y, -0.1);
      if (this.race) { this.v += lerp(2.3, 2.05, this.gear); me.push = 9; } else me.to += STEP;
      this.marks.push({ who: p.id, x: this.dist + (me === this.f ? ARM + 12 : 10 - ARM) + me.to, t: this.t }); if (this.marks.length > 44) this.marks.shift();
      w.emit('sfx', { name: 'clop', who: p.id, up: me === this.b, x: p.cx }); w.emit('step', { who: p.id, streak: this.streak });
    }
    sitDown(w, why) {
      this.sit = SIT; this.sat++; this.why = why; this.streak = 0; this.last = null; this.v *= 0.12; for (const h of [this.f, this.b]) h.y = h.vy = h.over = 0;
      if (!this.race) this.f.to = this.b.to = Math.min(this.f.to, this.b.to);          // the front comes back for the rest of it
      w.emit('sfx', { name: 'sitdown', x: this.x }); w.emit('puff', { x: this.x, y: F, n: 10, s: 1.2 }); w.emit('sat', { why });
    }
    jump(w, p) {
      const h = this.hurdle, me = this.part(p.id), front = me === this.f; me.kick = 10; if (this.sit > 0) return;
      if (h && front && !h.f && this.near(h)) { this.leap(w, h); if (this.t - this.b.early < 12) this.follow(w, h); return; }
      if (h && !front && h.f && !h.b) { this.follow(w, h); return; }
      me.early = this.t; if (me.y === 0 && !me.over) { me.vy = -3.4; me.y = -0.1; w.emit('sfx', { name: 'boing', x: p.cx, v: 0.35 }); }
    }
    leap(w, h) { h.f = Math.max(EDGE, h.at - this.dist - ARM); h.went = this.t; this.v = Math.max(this.v, 5); this.f.y = this.f.vy = 0; w.emit('sfx', { name: 'boing', x: this.x, v: 0.8 }); }
    /* The back lets go of the floor, and eleven yards of sacking does the rest. */
    follow(w, h) { h.b = this.t; h.from = this.b.drag; h.long = clamp((h.at - this.dist + ARM - h.from + 70) / 8, 20, 40); this.v = Math.max(this.v, 6) + 1.2; this.b.y = this.b.vy = 0; w.emit('sfx', { name: 'whoosh', x: this.x }); }

    /* ---- at a gallop ----
       It runs on what the last few steps gave it. An unbroken run makes for longer strides. */
    roll(w) {
      this.gear += (clamp(this.streak / 15, 0, 1) - this.gear) * (this.streak ? 0.035 : 0.07);
      this.v = Math.min(this.v * (1 - lerp(0.07, 0.021, this.gear)), 10.5);
      const h = this.hurdle; let v = this.sit > 0 ? this.v * 0.5 : this.v;
      if (h) {
        if (!h.f && this.near(h) && this.t - this.f.early < 10 && !this.sit) this.leap(w, h);
        const rf = h.at - this.dist - ARM, rb = rf + ARM * 2;
        if (!h.f) {
          if (rf - v < EDGE) { if (!h.safe) { this.crash(w, h); v = 0; } else { v = Math.max(0, rf - EDGE); if (!h.met) { h.met = this.t; w.emit('sfx', { name: 'bump', x: this.x + 60, v: 3 }); } this.v = Math.min(this.v, 0.6); } }
        } else {
          const air = Math.sin(Math.PI * clamp((h.f - rf) / (h.f + 66), 0, 1)); this.f.over = 64 * Math.pow(air, 0.6);
          if (!h.b) {                                                   // the front has gone on ahead. The back is still at the bale, and the middle is getting longer
            v = Math.max(4.4, this.v * 0.8); this.b.drag = Math.min(0, rb - EDGE);
            if (h.safe) v = Math.min(v, Math.max(0, 150 + this.b.drag) * 0.1); else if (this.t - h.went > SIT) { this.crash(w, h); v = 0; }
          } else {
            v = Math.max(v, 5); this.v = Math.max(this.v, 3.2);         // it is in the air. It has to come down somewhere
            const u = clamp((this.t - h.b) / h.long, 0, 1); this.b.drag = h.from * Math.pow(1 - u, 1.6); this.b.over = 74 * Math.pow(Math.sin(Math.PI * u), 0.6);
            if (u >= 1 && rf < -66) { h.done = true; this.hurdle = null; this.last = null; this.lastAt = this.t; this.streak += 2; this.snap = 14; this.f.over = this.b.over = this.b.drag = 0; w.emit('sfx', { name: 'thud', x: this.x }); w.emit('puff', { x: this.x - 30, y: F, n: 7, s: 1 }); w.emit('cleared', { x: this.x }); }
          }
        }
      }
      if (this.halt !== undefined) v = Math.min(this.keys ? v : Math.max(v, 3.4), Math.max(0, (this.halt - this.dist) * 0.05));
      const end = this.rest !== undefined; this.slid = end ? Math.min((this.rest - this.x) * 0.045, Math.max(0, this.slid || 0) + 0.3) : (lerp(372, 316, this.gear) - this.x) * 0.02; this.x += this.slid; if (end) v += this.slid;          // at the end the hall stands still and the camel comes to the middle of it
      this.dist += v; this.go = v;
    }
    crash(w, h) { h.done = h.burst = true; h.t = 0; this.hurdle = null; this.b.drag = 0; w.emit('sfx', { name: 'hay', x: this.x + 60 }); w.emit('jolt', { size: 4 }); w.emit('crash', { x: h.x }); this.sitDown(w, 'bale'); }
    draw(r) { G.art5.camel(r, this); }
    over(r) { G.art5.camelOver(r, this); }
  }
  /* Put the two of them in it, and do it up. */
  function button(w, o) {
    const c = w.camel = w.add(new Camel(o)), f = w[c.front];
    for (const p of w.players) { p.call = null; p.linger = 0; p.dressed = p.unseen = true; if (!p.shape) p.become(p === f ? 'FRONT' : 'BACK'); }
    return c;
  }
  const NAME = { edie: 'Edie', gus: 'Gus' };
  const trot = c => ['Like walking. His feet, her feet.', 'Take turns. Never together.', `${NAME[c.front]} is the front. Tap forward one after the other: front, back, front, back.`];

  /* ---- 5.2 You Be the Front ---- */
  const MID = 408, DOOR = 742;
  /* Left and right turn your card over. The card only ever says what the other one is. */
  class Suit {
    constructor() { this.n = 0; this.held = 0; this.pair = ''; this.turned = 0; this.did = {}; this.open = this.tell = false; }
    step(w) {
      if (!this.open || this.done) return;
      for (const p of w.players) if (w.director.hit(p.id, L | R)) { p.card = p.card === 'FRONT' ? 'BACK' : 'FRONT'; this.turned++; this.did[p.id] = true; p.again = !!p.call; w.emit('sfx', { name: 'flick', x: p.cx, who: p.id }); }
    }
    late(w) {
      for (const p of w.players) if (p.again && !p.call) { p.key = p.again = false; p.anew = w.tick; }                 // still holding: then say the other side
      if (this.done) return; const e = w.edie, u = w.gus, on = p => p.shape && p.mate.call && p.mate.call.state === 'on', was = this.pair;
      this.pair = on(e) && on(u) ? e.shape[0] + u.shape[0] : ''; this.held = this.pair && this.pair === was ? this.held + 1 : 0;
      this.n = this.pair === 'FB' || this.pair === 'BF' ? this.n + 1 : Math.max(0, this.n - 3);
      e.face = e.shape === 'FRONT' ? -1 : 1; u.face = u.shape === 'BACK' ? -1 : u.shape ? 1 : -1;                       // whatever they are, they face outwards
    }
  }
  class Door extends G.Prop { tick() { this.open = approach(this.open || 0, this.to || 0, 0.045); } draw(r) { G.art5.door(r, this); } }

  G.scene({
    id: '5.2', act: 5, title: 'You Be the Front', set: 'pegs', then: true, music: 'school', board: 'A NATIVITY', young: true, dress: 'school', words: ['FRONT', 'BACK'],
    build(w) {
      cast(); w.floor(F, [[30, 930]]); w.walls();
      w.suit = w.add(new Suit()); w.holds = who => w[who].anew === w.tick; w.door = w.add(new Door({ x: DOOR, y: F }));
      w.kings = [[206, 1], [626, -1], [668, -1]].map(([x, face], n) => w.add(new King({ x, face, n, layer: 'back' })));
      w.teacher = w.add(new Teacher({ x: 146, layer: 'back' }));
      w.edie.place(MID - 46, F, 1); w.gus.place(MID + 46, F, -1);
    },
    heard(d, e) {
      const w = d.world;
      if (e.kind === 'beeps') { d.sfx('ruler', { x: w.teacher.x }); w.teacher.pose = 'stern'; w.teacher.until = w.tick + 90; d.speak('teacher', 'One at a TIME!', { mood: 'shout', life: 92 }); }
      if (e.kind === 'sat' && !w.sat) { w.sat = true; d.chat([['teacher', 'One at a TIME!', { mood: 'shout' }]]); }
    },
    after(v, d) { const s = d.world.suit; if (s.open && !s.done && !d.change) G.art5.turning(v, s); },
    *play(d, w) {
      const E = w.edie, U = w.gus, s = w.suit, T = w.teacher, K = w.kings; d.voices.teacher = T.mouth;
      for (const p of w.players) { p.still = true; p.mayCall = true; }
      d.fork(function* () { for (;;) { if (T.until && w.tick > T.until) { T.until = 0; T.pose = 'plain'; } yield 5; } });
      d.cards('FRONT', 'FRONT'); yield 34;
      yield* d.talk([['edie', 'You be the FRONT.'], ['gus', 'YOU be the front.']]);
      s.open = true; d.hint('You can’t both be the front.', 'Turn one card over.', 'One of you says FRONT, the other says BACK. Hold CALL, one after the other.');

      /* the keys, once each: say it, and turn it over. After that they are on their own */
      const joke = {}; d.fork(function* () {
        d.glow('edie', 'C', 'hold'); yield () => U.shape || E.shape || s.turned > 1; d.dim(); yield 50;
        if (!s.pair && s.turned < 2) { const who = E.call ? 'gus' : 'edie'; d.glow(who, 'C', 'hold'); yield () => s.pair || s.turned > 1; d.dim(); }
        yield () => joke.said || s.n > 20 || s.turned > 0; yield 20;
        yield () => !d.lines.length; if (!s.turned && !s.done) { s.tell = true; d.glow('edie', 'LR'); d.glow('gus', 'LR'); yield () => s.turned || s.n > 20; d.dim(); }
      });
      while (s.n < 60) {
        if (s.pair === 'FF' && s.held === 40 && !joke.f) { joke.f = joke.said = true; d.chat([['gus', 'There’s nowhere to put the hay.', { mood: 'worry' }]]); }
        if (s.pair === 'BB' && s.held === 40 && !joke.b) { joke.b = joke.said = true; d.chat([['gus', 'Who’s steering?'], ['edie', 'I thought YOU were.']]); }
        const gold = s.pair === 'BB' && s.held > 60; for (const [k, x] of [[K[0], MID - 138], [K[1], MID + 138]]) { k.want = gold; const to = gold ? x : k.home; if (k.x !== to) k.to = to; else if (!gold) k.face = k.n ? -1 : 1; }
        yield 1;
      }

      /* each has been called a different end for long enough. That is a camel */
      s.done = true; d.dim(); d.hint(); d.hush(); for (const k of K) { k.want = false; k.to = k.home; }
      const front = d.memo.front = E.shape === 'FRONT' ? 'edie' : 'gus', c = button(w, { x: MID, front, buttons: 0 }); c.f.at = 14; c.b.at = -14;
      d.cards(null, null); d.sfx('buttons', { x: MID }); for (let i = 1; i <= 3; i++) { c.buttons = i; w.emit('burst', { x: MID, y: F - 62 + i * 13, r: 9, tint: 'straw' }); yield 16; }
      if (front === 'edie') { c.turn = 1; d.sfx('whoosh', { x: MID }); yield 34; } yield 14;
      for (const p of w.players) p.still = false;

      /* a few careful steps */
      c.keys = c.star = c.names = true; d.hint(...trot(c));
      const far = DOOR - MID - 126; yield () => { if (c.f.to > far * 0.55 && !w.door.to) { w.door.to = 1; d.sfx('swingdoor', { x: DOOR }); } return Math.min(c.f.to, c.b.to) >= far - STEP && Math.max(c.f.to, c.b.to) >= far; };
      c.keys = false; d.hint(); yield 34; yield* d.black(26);
    },
  });

  /* ---- 5.3 Bethlehem at a Gallop ---- */
  /* Things on the hall floor. The camel stays where it is, and they go by. */
  class Rolling extends G.Prop {
    enter(w) { this.x = w.camel.x + this.at - w.camel.dist; this.dx = 0; }
    step(w) { this.t++; const c = w.camel, was = this.x; this.x = c.x + this.at - c.dist; this.dx = this.x - was; if (this.x < -120) this.gone = true; if (this.tick) this.tick(w); }
    draw(r) { G.art5[this.kind](r, this); }
  }
  class Hurdle extends Rolling { constructor(o) { super(Object.assign({ kind: 'hurdle', layer: 'mid', f: 0, b: 0, y: F }, o)); } }
  /* Three kings, on foot, with presents. They hear it before they see it. */
  class Runner extends Rolling {
    constructor(o) { super(Object.assign({ kind: 'runner', layer: 'back', state: 'stroll', n: 0, y: F - 7, s: 0, lift: 0 }, o)); }
    tick(w) {
      const c = w.camel, rel = this.at - c.dist; this.s++;
      if (this.state === 'stroll') { this.at += Math.min(0.5, c.go * 0.5); if (rel < 420 + this.n * 46) { this.state = 'run'; this.s = 0; this.rel = rel; if (!this.n) w.emit('sfx', { name: 'scatter', x: this.x }); } }
      else if (this.state === 'run') {
        this.rel -= Math.max(0.9, c.v * (this.n === 2 && this.rel < 290 ? 0.26 : 0.16)); this.at = c.dist + this.rel; if (this.n === 2 && this.rel < 190) c.smells = true;
        if (this.rel < (this.n === 2 ? 128 : 290)) { this.state = this.n === 2 ? 'bitten' : 'dive'; this.s = 0; if (this.n === 2) { c.lunge = 1; c.chew = 150; w.emit('sfx', { name: 'crunch', x: this.x }); w.emit('bitten', { x: this.x }); } else w.emit('sfx', { name: this.n ? 'flop' : 'whoosh', x: this.x }); }
      } else if (this.state === 'dive') this.lift = Math.min(1, this.s / 26);
      else if (this.state === 'bitten') { if (c.v > 2.6 && this.x < 178) { this.state = 'chase'; this.s = 0; } }                      // he wants it back
      else if (this.state === 'chase') this.at += this.s < 156 ? c.go + (158 - this.x) * 0.06 : c.go * 0.5;
    }
  }
  /* Nobody is to run. She is not running. She is walking extremely fast. */
  class Strider extends Rolling {
    constructor(o) { super(Object.assign({ kind: 'passer', layer: 'back', y: F - 7 }, o)); }
    tick(w) { const c = w.camel, rel = this.at - c.dist; if (rel < 430 && rel > 96) this.at += Math.max(0, c.go * 0.72 - 0.4); }
  }
  class Hall extends G.Prop { tick() { this.dim = approach(this.dim || 0, this.hush && !this.laugh ? 1 : 0, this.laugh ? 0.012 : 0.03); } draw(r) { G.art5.hall(r, this); } }
  class Rush { constructor() { this.layer = 'front'; } draw(r) { G.art5.rush(r); } }
  /* One button, on its edge, with the whole hall listening. */
  class Loose extends G.Prop {
    tick(w) { const u = clamp(this.t / 118, 0, 1), was = this.x; this.x = lerp(this.from, this.to, 1 - Math.pow(1 - u, 1.7)); this.roll = (this.roll || 0) + (this.x - was) / 6; this.fall = clamp((this.t - 112) / 26, 0, 1); if (this.t === 124) w.emit('sfx', { name: 'tick', x: this.x }); }
    draw(r) { G.art5.loose(r, this); }
  }

  G.scene({
    id: '5.3', act: 5, title: 'Bethlehem at a Gallop', set: 'hall', then: true, music: 'school', board: 'A NATIVITY', young: true, dress: 'school', cut: true, cards: false, words: ['FRONT', 'BACK'],
    build(w, d) {
      cast(); w.floor(F, [[30, 930]], { skin: 'none' }); w.walls();
      const front = d.memo.front === 'edie' ? 'edie' : 'gus'; w.edie.place(front === 'edie' ? 404 : 340, F, 1); w.gus.place(front === 'edie' ? 340 : 404, F, 1);
      const c = button(w, { x: 372, front, race: true }); c.hurdle = null;
      w.hall = w.add(new Hall({ layer: 'back' })); w.add(new Rush());
      w.add(new Rolling({ kind: 'post', at: 236, layer: 'back', y: F - 4 }));
    },
    *play(d, w) {
      const c = w.camel, E = w.edie, U = w.gus, H = w.hall, ahead = n => c.dist + n, brisk = () => c.gear > 0.4, far = (n, m) => (brisk() ? n : m);                    // somebody taking it gently has less of a hall to cross
      const words = trot(c), jump = [words[0], 'Take turns. Never together. At a bale, jump.', `${NAME[c.front]} is the front. Tap forward one after the other: front, back, front, back. Jump key at a bale, front first.`];
      d.band('school', { level: 0.45, speed: 1 }); yield 30; c.keys = c.star = true; d.hint(...words);
      /* the band goes as fast as the camel does */
      let pace = 0; d.fork(function* () { for (;;) { const p = c.halt !== undefined ? pace : c.gear > 0.86 ? 3 : c.gear > 0.55 ? 2 : c.gear > 0.28 ? 1 : 0; if (p !== pace) { pace = p; d.band('school', { level: 0.45 + p * 0.17, speed: [1, 1.18, 1.4, 1.62][p] }); } yield 24; } });
      const bale = (n, o) => { const h = c.hurdle = w.add(new Hurdle(Object.assign({ at: ahead(n) }, o))); return () => h.done; };

      yield () => c.streak >= 9 || c.steps > 18;
      d.hint(...jump); yield bale(c.streak >= 9 ? 640 : 534, { safe: true }); d.emit('ooh', {});

      yield d.until(() => c.gear > 0.62, 60 * 8);
      const T = w.teacher = w.add(new Strider({ at: ahead(far(700, 540)) })); yield () => T.x < 770;
      d.speak('teacher', 'WALK, Edith!', { mood: 'shout', life: 96, at: () => ({ x: Math.max(T.x, c.x + 150), y: T.y - 92 }) });
      d.hint(...jump); yield () => T.x < 200;
      yield bale(far(700, 534)); if (brisk()) yield bale(820);

      const kings = [0, 1, 2].map(n => w.add(new Runner({ n, at: ahead(far(980, 540) + n * 74) }))), K = kings[2];
      yield () => K.state === 'bitten'; yield d.until(() => K.state === 'chase', c.go > 2.6 ? 90 : 12); const behind = K.state === 'chase';          // from wherever he is not in the way
      d.speak('king', 'Miss! It’s eaten my FRANKINCENSE!', { mood: 'shout', life: 128, at: () => ({ x: behind ? K.x : Math.max(K.x, c.x + 158), y: F - 74 }) });
      d.hint(...jump); yield d.until(() => c.gear > 0.7 && !d.lines.some(n => n.who === 'king'), 60 * 6); yield bale(far(860, 534)); if (brisk()) yield bale(620);

      /* the last straight. Nothing in the way, for once */
      d.hint(); d.hint(...words); const from = c.dist; let n = 0; yield () => c.dist - from > far(1160, 130) || ++n > 60 * 20;
      const crib = w.crib = w.add(new Rolling({ kind: 'stable', at: ahead(far(1240, 1150)), layer: 'back', y: F }));
      c.halt = crib.at - 270; yield () => c.dist > c.halt - 330;
      c.keys = false; c.rest = 480; c.star = false; d.hint(); d.dim(); d.hush(); d.sfx('squeak', { x: 480 });
      yield () => c.go < 0.6; d.emit('stopdead', {}); yield () => Math.abs(c.x - 480) < 3 && c.go < 0.1;

      /* it comes undone in the middle */
      yield 22; for (let i = 2; i >= 0; i--) { c.buttons = i; c.f.to += 5; c.b.to -= 5; d.sfx('pop', { x: 480 }); w.emit('burst', { x: 480, y: F - 24 - i * 13, r: 9, tint: 'straw' }); yield i ? 15 : 9; }
      d.sfx('rip', { x: 480 }); c.apart = c.t; c.f.to += 34; c.b.to -= 34; yield 30;
      c.go = 0; w.remove(c); w.husks = w.add(new Husks({ front: c.front, x: c.x, fx: w[c.front].cx, bx: w[c.back].cx }));
      for (const p of w.players) { p.dressed = p.unseen = false; p.revert(); p.mood = 'worry'; } w[c.front].face = -1; w[c.back].face = 1; d.still(true);
      d.sfx('flop', { x: 480 }); w.emit('puff', { x: 480, y: F, n: 12, s: 1.3 });
      d.light.darkTo = 0.6; d.light.footTo = 0.2; d.light.spotsTo = 1; d.light.tone = '#1a1c30'; H.hush = true;
      /* whatever they try now, the whole hall hears it. A bow gets exactly nothing */
      E.steer = U.steer = q => {
        const k = d.pad[q.seat], hit = k & ~d.was[q.seat], dir = way(hit); if (dir) q.face = dir; if (hit & J && q.ground && !q.bow) { q.leave(); q.vy = -2.4; }
        if ((dir || hit & J) && w.tick - (q.fid || -99) > 24) { q.fid = w.tick; d.sfx('squeak', { x: q.cx, v: 0.5 }); } return k & (B | C);
      };
      yield 34; d.sfx('clop', { x: 820 }); yield 11; d.sfx('clop', { x: 820, up: true }); yield 34; d.sfx('clop', { x: 820 });          // the boy with the coconuts has not been watching
      yield 40; E.lookAt = U.lookAt = w.add(new Loose({ from: 486, to: HAT.x - 6, x: 486, y: F + 7, layer: 'front' }));
      yield 96; E.pose = U.pose = 'shoes'; d.emit('cough', {}); yield 96;

      /* it has taken him two scenes */
      H.got = 1; d.speak('hatman', '…HA! CHICKEN!', { life: 150, mood: 'laugh', at: HAT }); d.sfx('hat', { x: HAT.x }); E.steer = U.steer = E.pose = U.pose = null; E.lookAt = U.lookAt = { x: HAT.x, y: HAT.y };
      yield 40; H.laugh = w.tick; d.laugh(0.3); d.light.spotsTo = 0.4; yield 34; d.laugh(0.6); d.light.darkTo = 0.12; d.light.footTo = 1; yield 38; d.laugh(1); d.light.darkTo = 0; d.light.spotsTo = 0; H.warm = 1;
      yield 40; d.clap(0.9); d.laugh(1); yield 44;

      /* as if somebody had handed them the moon */
      E.lookAt = U.lookAt = null; for (const p of w.players) { p.mood = 'glad'; p.face = p.mate.cx > p.cx ? 1 : -1; } d.laugh(0.9);
      d.light.tone = '#2a1a2c'; d.light.darkTo = 0.42; d.light.spotsTo = 1; yield 66; d.band('school', { level: 0.42, speed: 0.9 }); yield 96; d.light.darkTo = 0; d.light.spotsTo = 0; yield 18;          // the band is there when the laughing dies down
      d.still(false); d.glow('edie', 'B', 'bow'); d.glow('gus', 'B', 'bow'); const bowed = {}; w.onBow = p => { if (bowed[p.id]) return; bowed[p.id] = true; d.glow(p.id, null); d.laugh(0.7); d.clap(1); };
      yield d.until(() => bowed.edie && bowed.gus, 60 * 9); d.dim(); d.clap(1); yield 50;
      const P = w.teacher = w.add(new Teacher({ x: 128, face: 1, to: 232, speed: 1.5, layer: 'back', puffed: 1 })); d.voices.teacher = P.mouth; yield () => P.to === null; d.voices.teacher = P.mouth; yield 24;
      yield* d.say('teacher', 'Very good. BOTH of you.', { mood: 'glad' }); d.regular('teacher'); d.clap(0.8); yield 60;
      yield* d.curtainDown();
    },
    /* Dust goes back with the floor. */
    seen(v, e) { tall.seen(v, e); const c = v.d && v.d.world.camel; if (!c || !(c.go > 1) || !['step', 'puff', 'crash'].includes(e.kind)) return; if (e.kind === 'step') { const h = c.part(e.who); v.puff(c.x + (h === c.f ? ARM : -ARM) - 8, F, 1 + Math.round(c.gear * 3), 0.6 + c.gear * 0.6); } for (const f of v.fx) if (f.kind === 'puff' && !f.t && !f.swept) { f.swept = true; f.vx -= c.go * 0.8; } },
    after: tall.after,
    heard(d, e) { const w = d.world; if (e.kind === 'bow' && w.onBow) w.onBow(w[e.who]); },
  });
  /* What is left of a camel. */
  class Husks extends G.Prop { constructor(o) { super(Object.assign({ layer: 'mid', y: F }, o)); } draw(r) { G.art5.husks(r, this); } over(r) { G.art5.husksOver(r, this); } }
})(globalThis.G = globalThis.G || {});
