/* act3.js: The Good Ship Perhaps. A sea on rollers, the bath from act 2, and Derek, who does the wind. */
(function (G) {
  'use strict';
  const { approach, clamp, lerp, sign, smooth } = G.util, { L, R, J, B } = G.BTN, F = G.STAGE.floor, Q = F - 80;
  const both = (w, f) => w.players.every(p => !p.away && p.ground && f(p));
  const dirOf = k => (k & R ? 1 : 0) - (k & L ? 1 : 0);
  const moon = w => w.players.find(p => p.shape === 'MOON' && !p.away);
  const talking = d => d.jobs.some(j => j.chat);
  const noise = (w, name, x) => w.emit('sfx', { name, x });
  const seen = (view, e) => G.art3.seen(view, e);
  /* A moon hangs too high for words over its head: they go under its chin; or beside it, if there is somebody coming up underneath: on his left, because his keys are on the right. */
  const chin = (p, o, off) => Object.assign({ at() {
    const up = p.shape === 'MOON' || p.y < 140; this.up = 0;
    if (off && p.shape && Math.abs(p.cx - off.x) < 110) return { x: p.cx - p.w / 2 - 4, y: p.cy + 18, side: -1, mouth: { x: p.cx - p.w / 2 + 3, y: p.cy + 4 } };          // beside her, and not across what she is looking at
    this.up = up ? -54 : 0; return { x: p.cx, y: up ? p.feet : p.y - 4 };
  } }, o);
  const aside = o => Object.assign({ side: -1 }, o);
  /* Under a shelf with a fish on it, they stand clear of the fish. */
  const below = (p, b, o) => Object.assign({ at() { return { x: p.cx, y: p.y - 4, push: G.art3.below(p, b.x) }; } }, o);

  /* ---- the sea ----
     Painted card on rollers. It comes up to have a look at the moon. */
  class Sea {
    constructor(o) { Object.assign(this, { y: 400, to: 400, amp: 0, mx: 480, shore: [-999, 1999], wet: {}, layer: 'back', t: 0 }, o); }
    enter(w) { w.sea = this; w.killY = 440; }
    lift(x) { return this.amp ? this.amp * Math.exp(-Math.pow((x - this.mx) / 130, 2)) : 0; }
    at(x) { return this.y - this.lift(x); }
    step(w) {
      const m = moon(w); let want = 0; this.t++; this.y = approach(this.y, this.to, 0.3);
      if (m) {
        const over = clamp((Math.min(m.cx - this.shore[0], this.shore[1] - m.cx) - 70) / 70, 0.15, 1);        // no sea under him, no tide
        want = (26 + 104 * m.lean) * m.as.tide * over * (m.cy < 200 ? 1 : 0.3); this.mx = this.amp < 3 ? m.cx : approach(this.mx, m.cx, 6);
      }
      this.amp = approach(this.amp, want, 2.2);
    }
    late(w) { for (const p of w.players) { const y = this.at(p.cx), wet = !p.away && !p.tub && p.feet > y + 3; if (wet && !this.wet[p.id] && p.vy > 1) w.emit('spray', { x: p.cx, y, n: p.id === 'gus' ? 15 : 9 }); this.wet[p.id] = wet; } }
    draw(r) { G.art3.sea(r, this); }
  }
  /* The strips in front of everybody. */
  class Near {
    constructor() { this.layer = 'front'; }
    draw(r) { G.art3.near(r, this.world.sea); }
  }

  /* ---- the bath ----
     Whoever is in it is in it: left and right paddle, up only splashes, and it slides downhill. */
  class Bath {
    constructor(o) { Object.assign(this, { x: 200, vx: 0, who: 'edie', walls: [], layer: 'mid', t: 0, tilt: 0, dip: 0, stroke: 0, ducks: [], aground: null, perched: false }, o); }
    enter(w) { w.bath = this; this.at = w.sea.at(this.x); const n = (w.director && w.director.memo.ducks) || 0; for (let i = 0; i < n; i++) this.duck(w, true); this.board(w[this.who]); }
    board(p) {
      const me = this; this.rider = p; p.tub = this; p.unseen = true; p.pose = 'row'; p.h = p.body.h - 9;
      p.carries = () => false;
      p.walk = function (pad, hit) {
        const d = dirOf(pad); if (d) this.face = d; if (this.bow > 0) this.bow--;
        if ((hit & J) && !me.dip) { me.dip = 18; this.world.emit('splash', { x: me.x + this.face * 34, y: me.at, small: true }); }
        if ((hit & B) && !this.bow) { this.bow = this.body.bow; this.world.emit('bow', { who: this.id }); this.world.bowed(this); }
      };
      p.move = function () { this.x = me.x - this.w / 2; this.y = me.at - 6 - this.h; this.vx = me.vx; this.vy = 0; this.ground = null; };
      p.move();
    }
    empty() { const p = this.rider, f = p.feet; this.rider = null; for (const k of ['walk', 'move', 'carries']) delete p[k]; p.tub = null; p.unseen = false; p.pose = null; p.h = p.body.h; p.y = f - p.h; return p; }
    /* Like a cork. */
    cork(w, vx, vy) { const p = this.empty(); p.vx = vx; p.vy = vy; p.y -= 4; this.dip = 18; w.emit('pop', { x: this.x, y: this.at }); w.emit('spray', { x: this.x, y: this.at, n: 12 }); }
    duck(w, quiet) { if (this.ducks.length < 7) this.ducks.push({ x: this.x - (quiet ? 60 + this.ducks.length * 20 : 14), hop: quiet ? 0 : 20 }); if (!quiet) { w.emit('duck', { x: this.x }); if (w.director) w.director.memo.ducks = this.ducks.length; } }
    step(w) {
      const s = w.sea, d = this.rider && !this.aground ? dirOf(w.raw[this.rider.id]) : 0; this.t++; if (this.dip > 0) this.dip--;
      if (this.aground) this.vx = 0;
      else if (this.drive) this.vx = this.drive(w, d);
      else this.vx = approach(this.vx, d * 2.4, d ? 0.07 : 0.03) - (s.lift(this.x + 4) - s.lift(this.x - 4)) / 8 * 0.05;
      this.stroke = d ? this.stroke + 1 : 0; if (this.stroke % 28 === 1) noise(w, 'paddle', this.x);
      let to = this.x + this.vx, on = null;
      for (const q of this.walls) {
        const a = Math.max(to - 32, q.x), b = Math.min(to + 32, q.x + q.w); if (a >= b) continue;
        if (Math.max(s.at(a), s.at(b)) + 10 <= q.top) { on = q; continue; }                 // clean over it
        if (this.x + 32 > q.x && this.x - 32 < q.x + q.w) on = q; else if (Math.abs(this.vx) > 0.8) { noise(w, 'bump', this.x); this.dip = 6; }
        to = this.x; this.vx *= -0.2;
      }
      this.x = to; let y = s.at(this.x); this.perched = !!on && y > on.top - 10; if (this.perched) y = on.top - 10; if (w.bed && w.bed.on) y = Math.min(y, F - 10);
      this.at += clamp(y - this.at, -7, 7);
      const lean = this.perched ? Math.sin(this.t * 0.07) * 0.14 : this.aground ? (this.aground === true ? 0.1 : -0.17) : Math.atan2(s.at(this.x + 22) - s.at(this.x - 22), 44) * 0.8 + Math.sin(this.t * 0.05) * 0.03; this.tilt += (lean - this.tilt) * 0.15;
      this.ducks.forEach((q, i) => { if (q.hop > 0) q.hop--; q.x += clamp((this.x - 56 - i * 21 - q.x) * 0.06, -3, 3); });
    }
    draw(r) { G.art3.bath(r, this); }
  }

  /* Whoever is in the bath leans when it leans, and what she says comes from up there. It sits close: at high water the moon is just above. */
  const aboard = (w, o) => Object.assign({ up: -6, at: () => { const b = w.bath, e = w.edie; return b.rider ? { x: b.x + Math.sin(b.tilt) * 55, y: b.at - Math.cos(b.tilt) * 55 } : { x: e.cx, y: e.y - 10 }; } }, o);
  /* And from a bath, with somebody shining over it, they go underneath. */
  const keel = (b, o) => Object.assign({ up: -58, at: () => ({ x: b.x, y: b.at }) }, o);

  /* What goes with a moon: some shine, and a key at his elbow, because there is no room over his head. (Nor in a bath, under a lamp.) */
  class Nudge {
    constructor(o) { Object.assign(this, { who: 'gus', key: null, note: '', layer: 'mid' }, o); }
    show(key, note) { this.key = key; this.note = note || ''; }
    draw(r) { G.art3.halo(r); }
    glow(r) { const b = this.world.bath; if (b && b.who === 'edie') G.art3.string(r, b); G.art3.face(r, this.who); if (this.key) G.art3.nudge(r, this); }
  }

  /* ---- 3.1 High Water ---- */
  G.scene({
    id: '3.1', act: 3, title: 'High Water', set: 'harbour', music: 'sea', board: 'THE GOOD SHIP PERHAPS', beds: { sea: 0.4 }, words: ['MOON'],
    bill: { title: 'The Good Ship Perhaps', sub: 'With real water (cup).' }, seen,
    build(w) {
      w.sky = 141; w.walls(); w.add(new Sea({ shore: [130, 654] }));
      w.solid(30, Q, 122, 140, { skin: 'quay', seed: 3 }); w.solid(636, Q, 290, 140, { skin: 'quay', seed: 4 }); w.wall = w.solid(440, 330, 24, 160, { skin: 'wall', seed: 0 });
      w.add(new G.Prop({ layer: 'back' })).draw = r => G.art3.gauge(r);
      w.add(new Bath({ x: 330, walls: [{ x: -200, w: 352, top: -999 }, { x: 440, w: 24, top: 330 }, { x: 636, w: 400, top: -999 }] }));
      w.gus.place(118, Q, 1); w.nudge = w.add(new Nudge());
      w.returnTo = p => (p.id === 'gus' && !w.over ? { x: 118, feet: Q } : { x: 706, feet: Q });
      w.add(new Near()); const arrow = w.add(new G.Prop({ layer: 'front' })); arrow.draw = r => G.art3.float(r, arrow);
    },
    *play(d, w) {
      const U = w.gus, tub = w.bath, sea = w.sea, key = w.nudge;
      d.cards(null, null);
      yield* d.number(3, 'The Good Ship Perhaps', 'With real water (cup).'); yield 24;
      yield* d.talk([['gus', 'You kept the bath.'], ['edie', 'It was a nice bath.'], 24]);
      d.cards('MOON', null); d.glow('edie', 'C', 'hold');
      d.hint('There’s a new word on Edie’s card.', 'Edie: HOLD the key under your card.', 'Edie: press and hold the lit key. Keep holding.');
      yield () => U.shape;
      d.dim(); d.laugh(0.5, 20);
      d.hint('The sea follows the moon about.', 'Hold ↑ to pull the water higher.', 'Edie: hold CALL and paddle right. Gus: float over the wall and hold ↑ until she’s across.');
      d.chat([50, ['gus', 'What’s my motivation?', chin(U)], ['edie', 'You’re the moon.', aboard(w)], ['gus', 'And?', aside()], ['edie', 'Go up. Be round.', aboard(w)]]);
      let far = 0, up = 0, rowed = 0, said = 0; key.show('LR', 'float'); d.glow('edie', 'LR', 'paddle');
      const patter = () => {                                                  // in this order, and only when there is room
        if (talking(d)) return;
        if (!said && (w.over || sea.amp > 60)) { said = 1; d.chat([['gus', 'The sea likes me.', aside({ mood: 'glad' })], ['edie', 'Everybody likes you.', aboard(w)]]); }
        else if (said === 1 && U.shape) { said = 2; d.chat([30, ['edie', 'Left a bit.', aboard(w)]]); }
      };
      yield () => {
        if (U.shape) { far += Math.abs(U.vx); if (U.lean > 0.8) up++; } if (Math.abs(tub.vx) > 1) rowed++;
        if (rowed > 40) d.dim(); if (far > 90 && key.key === 'LR') key.show('J', 'pull'); if (up > 40) key.show(null);
        patter(); return tub.x > 520;
      };
      w.over = true; key.show(null); d.dim(); d.sfx('found'); d.laugh(0.3, 18);
      d.hint('That’s a quay, over there.', 'She can put him down now. Gently.', 'Edie: paddle right until the bath bumps the quay. Let go of CALL when Gus is over it.');
      yield () => { patter(); return tub.x > 596; };
      tub.cork(w, 3.2, -10.4); d.laugh(0.6, 16);
      yield () => { patter(); return said && !talking(d) && both(w, p => p.x > 638); };
      d.hint(); d.marks(650, 790, Q, Q); if (said < 2) { yield 24; yield* d.say('edie', 'Left a bit.'); }             // the actor's left, that is
      yield* d.closing('fish');
    },
  });

  /* ---- 3.2 The Rocks ----
     Nobody goes anywhere. The scenery goes past, until the bath sticks; and then the scenery sticks. */
  class Way {
    constructor(o) { Object.assign(this, { at: 0, len: 3520, v: 0, on: false, layer: 'back', rocks: [], sails: [], t: 0 }, o); }
    enter(w) { w.way = this; for (let x = 620; x < this.len + 40; x += 340) { this.sails.push({ x, s: w.solid(x, 206, 72, 120, { cloth: true, skin: 'sail' }) }); if (x > 620) { const n = this.rocks.length; this.rocks.push({ x: x + (n && n < 5 ? 170 + w.rng.range(-15, 15) : 138 + w.rng.range(-6, 6)), n }); } } }          // the first one and the last few come right behind a sail, while the sea is down
    step(w) {
      const b = w.bath, q = this.on && this.rocks.find(k => Math.abs(k.x - this.at - b.x) < 44), fast = q && w.sea.lift(b.x) <= (q.off ? 22 : 40); this.t++;        // once off, a moon of any sort will keep you off
      if (fast && !b.aground) { b.aground = q; w.emit('rock', { x: q.x - this.at, y: 372, first: !q.hit }); if (!q.hit) b.duck(w); q.hit = true; } else if (!fast && b.aground) { b.aground.off = true; b.aground = null; w.emit('afloat', { x: b.x, y: b.at }); }
      this.v = fast ? 0 : approach(this.v, this.on ? 1.6 : 0, 0.08); this.at += this.v;
      /* it is only a washing line. If one of them is hanging between two people who are stuck, the wind takes it along */
      for (const k of this.sails) { const x = k.x - this.at, slip = b.aground && x + 72 > b.x - 70 && x < b.x + 30 ? 0.9 : 0; k.x -= slip; k.s.x = k.x - this.at; k.s.dx = -this.v - slip; }
    }
    draw(r) { G.art3.way(r, this); }
  }
  G.scene({
    id: '3.2', act: 3, title: 'The Rocks', board: 'THE GOOD SHIP PERHAPS', set: 'sea', music: 'sea', beds: { sea: 0.5 }, words: ['MOON'], seen,
    build(w) {
      w.sky = 141; w.walls(); w.add(new Sea()); w.add(new Way());
      w.ledge(96, 190, 768, { skin: 'none' }); const c = w.add(new G.Prop({ y: 190, dent: 0 })); c.tick = () => { c.dent = approach(c.dent, w.gus.ground ? 1 : 0, 0.12); }; c.draw = r => G.art3.cloud(r, c);
      w.add(new Bath({ x: 300, walls: [{ x: -200, w: 308, top: -999 }, { x: 852, w: 200, top: -999 }] }));
      w.gus.place(300, 190, 1); w.nudge = w.add(new Nudge());
      w.add(new Near());
    },
    heard(d, e) { if (e.kind === 'hush') d.world.hushed = true; if (e.kind === 'rock') d.world.bumped = true; },
    *play(d, w) {
      const U = w.gus, way = w.way, tub = w.bath, key = w.nudge, help = () => d.hint('Velvet between you and the moon, and he can’t hear you.', 'Say it again in the gap.', 'Gus: stay over the bath and hold ↑ at rocks. Edie: call again as soon as a sail has gone by.');
      d.cards('MOON', null); d.glow('edie', 'C', 'hold'); help();
      yield () => U.shape;
      d.dim(); way.on = true; let next = 700, stuck = 0, deaf = 0, said = {};
      /* said when it is true, once each, and never on top of each other */
      const patter = () => {
        if (talking(d)) return;
        if (w.hushed && !said.hush) { said.hush = 1; d.chat([['gus', 'Keep talking!', aside({ mood: 'shout' })], ['edie', 'What about?', aboard(w)], ['gus', 'ANYTHING!', aside({ mood: 'shout' })]]); }
        else if (w.bumped && !said.rock) { said.rock = 1; d.chat([['edie', 'Was that a rock?', aboard(w, { mood: 'worry' })], () => d.laugh(0.4, 'It WAS.'), ['gus', 'It WAS.', aside()], 24]); }
        else if (said.rock && !said.stuck && stuck > 12) { said.stuck = 1; d.chat([['edie', 'We’ve stopped.', aboard(w)], ['gus', 'I’ll get the sea.', aside({ mood: 'smug' })]]); }
        else if (!said.far && way.at > 1700 && U.shape && !tub.aground) { said.far = 1; d.chat([['edie', 'Can you see where we’re going?', aboard(w)], ['gus', 'I can see where we’ve BEEN.', aside({ mood: 'smug' })], ...(tub.ducks.length ? [['edie', 'What’s it like?', aboard(w)], 16, ['gus', '…Ducks.', aside()]] : [])]); }
        /* with a sail between them, so that he does not hear it */
        else if (said.far && !said.kept && way.at > 2500 && way.sails.some(k => Math.abs(k.s.x + 36 - tub.x) < 30)) { said.kept = 1; d.chat([['edie', 'I kept your number.', aboard(w)], ['gus', 'WHAT?', aside({ mood: 'shout' })], ['edie', 'I said MOON!', aboard(w, { mood: 'shout' })]]); }
      };
      yield () => {
        stuck = tub.aground ? stuck + 1 : 0; if (w.bumped && !tub.aground) w.freed = true; key.show(tub.aground && !w.freed ? 'J' : null, 'pull');
        deaf = tub.aground && !U.shape && !w.edie.call ? deaf + 1 : 0; d.lit.edie = deaf > 90 ? { key: 'C', note: 'again' } : null;          // stuck, and no moon
        if (way.at > next) { next += 700; help(); } patter(); return way.at >= way.len;
      };
      way.on = false; key.show(null); d.hint(); d.hush(); d.sfx('shipbell'); yield 70;
    },
  });

  /* ---- 3.3 A Very Small Tide ----
     A goldfish, a cork, and a key on a string. An inch short. */
  class Bowl {
    constructor(o) { Object.assign(this, { x: 436, y: 312, roll: 0, off: 0, rise: 0, spill: 0, look: 0, swim: 0, wob: 0, layer: 'mid', t: 0, ready: false }, o); }
    enter(w) {
      const me = this, c = this.cork = w.add(new G.Tassel({ x: this.x + 40, y: F - 108, only: 'gus', quiet: true, on(w_, pull, held) {
        if (held && !c.was && me.spill < 0.9) { me.wob = 24; noise(w_, 'china', me.x); } c.was = held;
        if (me.spill >= 0.9 && pull > 0.95) { w_.keyed = true; me.wob = 30; c.gone = true; w_.emit('key', { x: me.x }); }
      } }));
      c.draw = () => {}; c.glow = r => { c.quiet = me.spill < 0.9; G.art3.dangle(r, me); G.props.tasselKey(r, c); };
    }
    step(w) {
      const m = moon(w), on = !!m && m.lean > 0.9, here = on && Math.abs(m.cx - this.x) < 40 && this.ready && !w.keyed; this.t++; if (this.wob > 0) this.wob--;
      if (here) { this.off = 0; if (!this.roll++) w.emit('hark', { on: true }); } else if (this.roll && ++this.off > 34) { this.roll = Math.max(0, this.roll - 4); if (!this.roll) w.emit('hark', { on: false }); }
      if (here && this.roll === 90) w.emit('inch', { x: this.x, y: this.y - 44 });
      this.rise = approach(this.rise, w.keyed ? 0 : clamp(this.roll / 90, 0, 1), 0.012); this.spill = approach(this.spill, this.roll >= 90 && !w.keyed ? 1 : 0, 0.05);
      const to = m && m.lean > 0.4 ? clamp((m.cx - this.x) / 60, -1, 1) : Math.sin(this.t * 0.013) * 0.7; this.look += (to - this.look) * 0.06; this.swim = m && m.lean > 0.4 ? 1 : 0;
    }
    draw(r) { G.art3.bowl(r, this); }
  }
  G.scene({
    id: '3.3', act: 3, title: 'A Very Small Tide', board: 'THE GOOD SHIP PERHAPS', set: 'quay', music: 'sea', beds: { sea: 0.25 }, words: ['MOON'], seen,
    build(w) {
      w.sky = 226; w.floor(F, [[30, 930]], { seed: 1 }); w.walls();
      w.ledge(404, 312, 64, { skin: 'none' }); w.bowl = w.add(new Bowl());
      w.solid(620, -600, 24, F + 600 - 152, { skin: 'none' });
      w.gate = w.add(new G.Mover({ x: 624, y: F - 152, w: 16, h: 152, dy: -150, speed: 0.016, skin: 'none', tag: 'door' })); w.gate.layer = 'mid'; w.gate.draw = r => G.art3.gate(r, w.gate);
      w.glass = w.add(new G.Prop({ x: 752, y: 176, layer: 'top', down: 0, left: 100 })); w.glass.tick = () => { const g = w.glass; g.down = approach(g.down, (w.keyed ? g.left-- > 0 : w.bowl.roll > 6) ? 1 : 0, 0.03); }; w.glass.draw = r => G.art3.enlarged(r, w.glass, w.bowl);
      w.lum = w.add(new G.Prop({ layer: 'front' })); w.lum.light = r => G.art3.small(r, w.bowl); w.lum.draw = r => G.art3.inHand(r, w);
      w.nudge = w.add(new Nudge({ who: 'edie' }));
      w.edie.place(150, F, 1); w.gus.place(206, F, 1);
    },
    heard(d, e) {
      if (e.kind === 'hark') { d.emit('drumroll', e.on ? {} : { on: false }); if (!d.world.keyed) { d.light.darkTo = e.on ? 0.62 : 0; d.light.footTo = e.on ? 0.3 : 1; d.house.lean = e.on ? 1 : 0; } if (e.on) for (const n of d.lines) n.life = Math.min(n.life, n.t + 20); }
      if (e.kind === 'inch') { d.emit('drumroll', { on: false }); d.sfx('pop'); d.sfx('plop', { x: e.x }); }
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, bowl = w.bowl;
      d.cards(null, 'MOON'); yield 26; d.glow('gus', 'C', 'hold');
      const help = () => d.hint('He’s too big. He’d have the fish out.', 'It only has to come up an inch.', 'Gus: hold CALL. Edie: float right over the bowl and hold W. Gus: reach (↑).'); help();
      yield () => E.shape;
      d.dim(); d.speak('gus', 'You’re a MOON!', { big: true, mood: 'glad', life: 104 }); d.laugh(0.6, 'You’re a MOON!'); yield 84;
      U.mood = 'shout'; yield 38; U.mood = 'plain'; yield* d.say('edie', 'Don’t.', chin(E, { mood: 'shut' }));
      let asked = false, said = false, hung = 0; const small = () => { if (said) return; said = true; d.chat([12, ['gus', 'It’s a very small tide.', below(U, bowl)], ['edie', 'Is it enough?', chin(E, null, bowl)]]); };
      yield () => {
        if (!asked && !talking(d) && E.shape && E.lean > 0.85) { asked = true; d.chat([['gus', 'Is that all of it?', below(U, bowl, { life: 84 })], ['edie', 'That’s all of it.', chin(E, { over: true }, bowl)]]); }
        bowl.ready = asked && !talking(d) || bowl.roll > 0; if (bowl.spill > 0.5) small();
        hung = E.shape && Math.abs(E.cx - bowl.x) < 40 && E.lean < 0.5 ? hung + 1 : 0; w.nudge.show(hung > 120 ? 'J' : null, 'pull');          // so far it has always been his key that did that
        return w.keyed;
      };
      /* however quick he was, the question gets asked */
      bowl.ready = false; d.hint(); d.house.lean = 0; small(); yield () => !talking(d); yield 16;
      yield* d.say('gus', '…It’s exactly enough.', below(U, bowl, { mood: 'glad' })); d.light.darkTo = 0; d.light.footTo = 1; d.emit('ahh', {}); d.clap(0.6); yield 20;
      d.hint('That’s a key. That’s a lock.', 'Gus has the key in his hand.', 'Gus: let go of CALL and walk right, up to the gate. Then both go through.');
      yield () => U.ground && !U.away && U.cx > 560;
      w.emit('unlock', { x: 612, y: F - 74 }); w.unlocked = true; d.sfx('bolt'); yield 26; w.gate.to = 1; d.sfx('hoist');
      yield () => both(w, p => p.x > 642);
      d.hint(); d.marks(664, 800); yield* d.closing('storm');
    },
  });

  /* ---- 3.4 Lighthouse ----
     Rocks that come up for a look round, and go down again. */
  class Teeth {
    constructor(o) { Object.assign(this, { xs: [340, 520, 700], t: 0, down: 0, layer: 'back', off: false }, o); }
    phase(i) { return (this.t + i * 60) % 240; }
    up(i) { return !this.off && this.phase(i) < 120; }
    step() { this.t++; this.down = approach(this.down, this.off ? 1 : 0, 0.02); }
    draw(r) { G.art3.teeth(r, this); }
    glow(r) { G.art3.edges(r, this.world); }
  }
  const POSTS = [250, 430, 610, 790], TOP = 300;
  /* If she comes down in the bath, she stays for a moment. It is a nice bath. */
  class Splashdown {
    late(w) {
      const e = w.edie, b = w.bath; if (!e.away) b.visit = null; if (e.away || !b.rider || e.feet < b.at - 14 || e.vy <= 0) return;
      if (Math.abs(e.cx - b.x) < 46) { w.emit('spray', { x: b.x, y: b.at, n: 8 }); noise(w, 'bath', b.x); w.fall(e, 'bath'); e.away = w.nice ? 116 : 186; b.dip = 18; b.visit = e; }
    }
    light(r) { return G.art3.guest(r); }
  }
  G.scene({
    id: '3.4', act: 3, title: 'Lighthouse', board: 'THE GOOD SHIP PERHAPS', set: 'night', dark: 0.93, foot: 0.08, music: 'sea', level: 0.35, beds: { sea: 0.4 }, words: ['LAMP'], seen,
    build(w) {
      w.walls(); w.add(new Sea()); w.teeth = w.add(new Teeth()); w.add(new Splashdown());
      w.posts = POSTS.map((x, i) => w.solid(x - 24, TOP, 48, 12, { skin: 'post', oneway: true, seed: i })); w.bed = w.solid(30, F, 900, 40, { skin: 'stage', on: false, seed: 2 });
      w.add(new Bath({ x: 130, who: 'gus', walls: [{ x: -200, w: 297, top: -999 }], drive(w_, d) {
        const lit = this.lit = !!w_.beams && w_.sees(this.x, 392); let v = approach(this.vx, lit ? d * 1.5 : -0.5, 0.05);
        /* a post behind him is something to fetch up against in the dark */
        if (!lit) for (const p of POSTS) if (v < 0 && this.x >= p + 46 && this.x + v < p + 46) { if (this.vx < -0.2) noise(w_, 'creak', this.x); v = 0; }
        w_.teeth.xs.forEach((x, i) => {
          if (!w_.teeth.up(i)) return; const off = this.x - x;
          if (Math.abs(off + v) < 38) { if (this.shoved !== i || Math.abs(off) >= 38) { this.dip = 10; w_.emit('rock', { x, y: 384, first: false }); } this.shoved = i; v = 1.6 * (sign(off) || 1); } else if (this.shoved === i) this.shoved = -1;
        });
        return v;
      } }));
      w.edie.place(POSTS[0], TOP, 1); w.at = 0; w.nudge = w.add(new Nudge()); w.returnTo = p => (p.id === 'edie' && !w.bed.on ? { x: POSTS[w.at], feet: TOP } : null);
      w.add(new Near());
    },
    heard(d, e) {
      const w = d.world, b = w.bath; if (w.bed.on) return;
      if (e.kind === 'fall' && e.why === 'bath' && !w.nice) { w.nice = true; d.laugh(0.4, 16); d.chat([48, ['edie', 'Room for a small one?', { at: () => (w.edie.away ? { x: b.x - 18, y: b.at - 78 } : { x: w.edie.cx, y: w.edie.y - 4 }) }], () => d.laugh(0.5, 'It’s a nice bath.'), ['gus', 'It’s a nice bath.', { mood: 'smug' }]]); }
      if (e.kind === 'turn' && e.who === 'edie' && !talking(d)) {
        w.ups = (w.ups || 0) + 1;
        if (w.ups === 1) d.chat([['gus', 'Is that all of it?', keel(b)], ['edie', 'You’ve ASKED me that.']]);
      }
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, tub = w.bath, key = w.nudge;
      d.cards(null, 'LAMP'); yield 24; d.glow('gus', 'C', 'hold');
      const help = () => d.hint('Her light only goes so far.', 'In the dark, she can jump.', 'Gus: hold CALL and paddle where it’s lit, then let go. Edie: jump to the next post. Gus: hold CALL again.');
      d.hint('He can’t paddle in the dark.', 'The light goes where she leans.', 'Gus: hold CALL. Edie: lean left, until the light is on the bath. Gus: paddle right, and stay in it.');
      yield () => E.shape;
      let rowed = 0, best = 0, lost = 0, said = 0, alone = false, lit = '';
      /* Which keys are of any use now. Left behind in the dark, he can only let go of her, and she can only come back. */
      const keys = () => {
        const now = w.behind ? (lost < 45 ? '' : E.shape ? 'let go' : 'go back') : rowed > 59 ? '' : E.shape ? 'paddle' : 'hold'; if (now === lit) return; lit = now; d.dim(); key.show(now === 'paddle' ? 'LR' : null, now);
        if (now === 'paddle') d.glow('edie', 'LR', 'lean the light'); else if (now === 'go back') d.glow('edie', 'L', now); else if (now) d.glow('gus', 'C', now);
      };
      const patter = () => {                                                  // she is up there again, and nobody is talking
        if (!E.shape || talking(d)) return;
        if (w.behind) { if (!alone && lost > 30) { alone = true; d.chat([['gus', 'Where have you gone?', keel(tub)], ['edie', 'I went on ahead.'], ['gus', 'Lighthouses don’t go on AHEAD.', keel(tub)]]); } return; }
        if (!said && w.at > 0) { said = 1; d.chat([['edie', 'I can’t see you!'], ['gus', 'That’s the idea! I can see YOU.', keel(tub)]]); }
        else if (said === 1 && w.at > 1) { said = 2; d.chat([['gus', 'Which way?', keel(tub)], ['edie', 'TOWARDS!', { mood: 'shout' }]]); }
      };
      yield () => {
        patter();
        if (Math.abs(tub.vx) > 0.8 && ++rowed === 60) help();
        const i = w.posts.indexOf(E.ground), was = !!w.behind; if (i >= 0) w.at = i; w.behind = tub.x < POSTS[w.at] - 240;
        if (w.behind && !was) d.hint('He’s back there, in the dark.', 'A lighthouse ought to be somewhere near the ship.', 'Gus: let go of CALL. Edie: jump back to the post nearest the bath. Then Gus: hold CALL and paddle right.');
        else if (was !== w.behind || !w.behind && i > best) help();
        best = Math.max(best, i);
        lost = w.behind ? lost + 1 : 0; keys();
        return tub.x > 770;
      };
      /* home; and somebody winds the sea in */
      d.dim(); d.hint(); key.show(null); w.teeth.off = true; tub.drive = null; tub.aground = true; w.bed.on = true; w.sea.to = 419; d.light.darkTo = 0.6; d.light.footTo = 0.4; d.sfx('shipbell'); d.clap(0.4); yield 30; d.sfx('crank');
      yield () => { for (const s of w.posts) if (s.on && s.y < F) w.moveSolid(s, 0, Math.min(2, F - s.y)); return w.posts.every(s => s.y >= F) && w.sea.y >= 419; };
      for (const s of w.posts.slice()) w.drop(s); tub.empty(); d.sfx('clunk'); yield 20;
      d.marks(410, 550);
      /* the one joke of the evening that nobody laughs at */
      w.add({ step() { if (d.gag && d.gag.state === 'done' && d.gag.t === 118) d.emit('cough', {}); } });
      yield* d.closing('ships'); yield 40;
    },
  });

  /* ---- 3.5 Blow ----
     Derek winds for a second, and then it blows for a bit less than two. Any shorter, and they can creep across in the lulls without ever hiding. */
  const CALM = 120, WIND = 60, GUST = 104, MUM = { x: 588, y: 462 };          // she has a seat in the middle, where her words are not in front of anybody
  class Blow {
    constructor(o) { Object.assign(this, { half: 1, dir: -1, t: 0, on: false, long: GUST, wound: 0, gale: 0, lift: 0, hold: true, calm: false, gusts: 0, misses: 0, sulk: false, tried: false, said: 0, got: 0, slow: 0, layer: 'front' }, o); }
    enter(w) { w.blow = this; this.air = { on: false, x: 0, y: -999, w: 9999, h: 9999, fx: 6 * this.dir, lee: p => this.lee(p) }; w.winds.push(this.air); }
    /* There is a corner to fetch up in at either end, with room for one behind the other. And a wind that will only just lift a card lifts the card first. */
    lee(p) { const a = p.mate, d = a.cx - p.cx, end = p.id === 'gus' ? 58 : 0; if (this.dir < 0 ? p.x < 150 + end : p.x + p.w > (this.mild ? 752 : 812 - end) || this.mild && this.t < 56) return true; return a.shape === 'ANVIL' && (this.half === 1 ? d > 0 && d < a.w / 2 + 80 : Math.abs(d) < (a.w + p.w) / 2 + 26); }
    go() { if (this.hold) { this.hold = false; this.t = Math.max(this.t, CALM - WIND - 1); } }
    /* One, for nothing, so that everybody knows. */
    tease() { this.go(); this.once = true; }
    about() { Object.assign(this, { half: 2, dir: 1, t: 0, misses: 0, tried: false, calm: false, hold: true }); this.air.fx = 6; }
    step(w) {
      if (w.players.some(p => p.shape === 'ANVIL' && (this.half === 1 || p.id === 'edie'))) { this.tried = true; if (this.on) this.said++; }          // his mother only speaks up for people who are trying, and only while they are
      if (!this.calm && w.players.some(p => !p.away && (this.half === 1 ? p.cx > 380 : p.cx < w.helm.x - 110))) this.go();       // he waits for them, unless they set off without him
      const rest = this.hold || this.calm || (this.half === 1 && w.helm.on && w.players.every(p => w.helm.near(p)));
      if (this.on) {
        if (++this.t >= this.long) {
          const got = Math.min(...w.players.map(p => -p.cx * this.dir)); this.on = false; this.t = this.mild ? 50 : -this.slow; w.emit('lull', {});
          if (this.once) { this.once = false; this.hold = true; }
          else if (this.said > 15 && !this.mild && got < this.got + 30 && ++this.misses >= 3) { this.misses = 0; this.sulk = true; this.slow = Math.min(this.slow + 30, 90); this.t = -90; w.emit('mercy', {}); }          // three gusts and nothing to show for it. He never winds quite so fast again
          this.got = got; this.said = 0;
        }
      } else if (rest) this.t = Math.max(0, this.t - 3);
      else {
        if (++this.t === CALM - WIND) w.emit('crank', { x: w.derek.x });
        if (this.t >= CALM) { this.on = true; this.t = 0; this.gusts++; this.mild = this.post; this.long = this.once ? 54 : this.mild ? 76 : this.sulk ? 48 : GUST; this.air.fx = this.dir * (this.mild ? 2.2 : 6); this.post = false; this.sulk = false; w.emit('gust', { x: w.derek.x }); }
      }
      /* if she has not put it down by now, it goes without being asked */
      if (this.on && this.t === 8 && this.half === 2 && w.edie.card) { const p = w.edie, c = new G.Card({ x: p.cx + 14, feet: p.feet - 10, word: p.card, only: 'gus', by: 'edie' }); windborne(c); w.emit('laid', { who: 'edie', word: p.card }); p.card = null; w.add(c); }
      this.wound = this.on ? 1 : approach(this.wound, clamp((this.t - CALM + WIND) / WIND, 0, 1), 0.05); this.air.on = this.on;
      this.gale = approach(this.gale, this.on ? 1 : 0, this.on ? 0.12 : 0.045); this.lift = approach(this.lift, (this.on ? 1 : this.wound * 0.3) * this.dir, 0.07);
      /* hanging on to her, he goes out like a flag */
      const g = w.gus, e = w.edie, flap = this.gale > 0.5 && !this.mild && this.half === 2 && e.shape === 'ANVIL' && !g.away && !g.shape && Math.abs(g.cx - e.cx) < 80 && this.lee(g); if (flap && !this.flap) w.emit('flap', { x: g.cx }); this.flap = flap; g.unseen = flap;
      if (flap) g.x += clamp(clamp(e.cx + this.dir * 28, 116, 844) - g.cx, -4, 4);
    }
    draw(r) { G.art3.blow(r, this); }
  }
  class Derek {
    constructor(o) { Object.assign(this, { x: 830, feet: F, face: -1, to: null, turn: 0, t: 0, layer: 'mid', puffed: 0 }, o); }
    enter(w) { w.derek = this; }
    step(w) {
      const b = w.blow; this.t++; this.turn += b.on ? 0.34 : b.wound * 0.26; this.puffed = Math.max(0, this.puffed - 1);
      if (this.to !== null) { const d = this.to - this.x; this.face = sign(d) || this.face; if (Math.abs(d) <= 5.2) { this.x = this.to; this.to = null; this.face = this.x < 480 ? 1 : -1; this.puffed = 150; w.emit('sfx', { name: 'sigh', x: this.x }); } else { this.x += this.face * 5.2; if (this.t % 9 === 0) noise(w, 'step', this.x); } }
    }
    draw(r) { G.art3.derek(r, this); }
  }
  /* The wheel. It wants two people. */
  class Helm {
    constructor(o) { Object.assign(this, { x: 698, y: F, turn: 0, v: 0, hands: 0, on: false, done: false, layer: 'back', t: 0 }, o); }
    enter(w) { w.helm = this; }
    near(p) { return !p.away && !p.shape && !p.flat && !!p.ground && Math.abs(p.cx - this.x) < 54; }
    step(w) {
      let n = 0; this.t++; if (this.on && !this.done) for (const p of w.players) if (this.near(p)) { p.hands = this; if (w.raw[p.id] & J) n++; }
      if (n !== this.hands && n) noise(w, 'creak', this.x); this.hands = n;
      this.v = approach(this.v, n === 2 || this.done && this.spin > 0 ? 0.075 : 0, 0.004); if (this.spin > 0) this.spin--; if (this.v > 0.02 && this.t % 42 === 0) noise(w, 'wheel', this.x);
      this.turn += this.v; if (n === 1) this.turn += Math.sin(this.t * 0.8) * 0.006;
      if (!this.done && this.turn > 5) { this.done = true; this.spin = 120; w.emit('about', { x: this.x }); }
    }
    draw(r) { G.art3.helm(r, this); }
  }
  /* Her card, once the wind has got hold of it. */
  const windborne = c => {
    const lie = c.step; c.step = function (w) {
      const g = w.gus; if (!this.fly && w.blow.on && w.blow.t > 6 && !g.away) { this.fly = 1; this.falls = false; this.x0 = this.x; this.f0 = this.feet; w.emit('caught', {}); }
      if (!this.fly) { this.idle = 2; lie.call(this, w); return; }                         // it is no use picking it up. It is going somewhere
      const u = Math.min(1, this.fly++ / 60), k = smooth(u), up = Math.sin(u * Math.PI); this.x = lerp(this.x0, g.cx, k) + up * 44 * w.blow.dir; this.feet = lerp(this.f0, g.y + 62, k) - up * 146; this.turn = Math.sin(this.fly * 0.22) * 0.8 * (1 - u);
      if (u >= 1 && !g.away && !g.card) this.take(w, g);
    };
  };
  G.scene({
    id: '3.5', act: 3, title: 'Blow', board: 'THE GOOD SHIP PERHAPS', set: 'deck', music: 'sea', beds: { sea: 0.3, wind: 0.12 }, words: ['ANVIL'], seen,
    build(w) {
      w.floor(F, [[30, 930]], { seed: 3 }); w.walls(); w.turned = 0; w.slide = 0;
      w.add(new Helm()); w.add(new Derek()); w.add(new Blow());
      w.add(new G.Hands({ spot: (w_, p) => (w_.blow.half === 2 && p.id === 'edie' ? { only: 'gus' } : null), laid: (w_, p, c) => windborne(c) }));
      w.edie.place(322, F, 1); w.gus.place(368, F, 1);
      w.add({ step() { if (w.slide && w.turned < 1) w.turned = Math.min(1, w.turned + 1 / 130); } });
    },
    heard(d, e) {
      const w = d.world;
      if (e.kind === 'mercy') { d.heckle('mother', 'Derek! Give them a CHANCE.', { at: MUM, life: 170, mood: 'shout' }); d.laugh(0.5, 'Derek! Give them a CHANCE.'); }
      if (e.kind === 'caught') { d.sfx('flutter'); d.speak('edie', 'Catch.', { life: 66 }); }
      if (e.kind === 'flap' && !w.flown && !w.chatting) { w.flown = true; d.laugh(0.7, 16); d.chat([['gus', 'Don’t let go!', { mood: 'shout', at: () => ({ x: w.edie.cx + 70, y: F - 74 }) }], ['edie', 'YOU’RE holding ME!']]); }
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, blow = w.blow, helm = w.helm;
      d.def.keysAt = null; d.cards('ANVIL', null); yield 40;
      /* room to talk in, and later on to bow in */
      const part = (n, gap) => () => { const [a, b] = E.cx <= U.cx ? [E, U] : [U, E]; if (!E.shape && !U.shape && b.cx - a.cx < gap) { a.vx = Math.min(a.vx, -1.4); b.vx = Math.max(b.vx, 1.4); } return --n < 0; };
      blow.tease(); helm.on = true; yield () => blow.gusts && !blow.on; d.laugh(0.4); yield part(18, 46);
      yield* d.talk([['gus', 'Who’s doing that?'], ['edie', 'That’s Derek. He does the\u00a0wind.']]);
      yield* d.voice('mother', 'That’s my Derek. He does ALL the\u00a0wind.', { at: MUM, mood: 'smug' }); d.laugh(0.5); yield 16;
      /* out: he is the windbreak */
      blow.go(); let shown = false, there = null;
      yield () => {
        const now = there ? w.players.every(p => Math.abs(p.cx - helm.x) < 96) : both(w, p => helm.near(p));
        if (now !== there) {
          there = now; d.dim(); const s = E.cx <= U.cx ? 62 : -62; d.def.keysAt = now ? { edie: { x: helm.x - 14 - s, y: 276 }, gus: { x: helm.x - 14 + s, y: 276 } } : null; if (now) { d.glow('edie', 'J', 'heave'); d.glow('gus', 'J', 'heave'); d.hint('It’s a very big wheel.', 'It wants both of them.', 'Both: stand at the wheel and hold jump (W and ↑).'); }
          else d.hint('Heavy things don’t blow away.', 'Hide behind him when Derek winds up.', 'Edie: hold CALL just before each gust and stand behind Gus. Run when it drops.');
        }
        if (!shown && !now) { if (U.shape) { shown = true; d.dim(); } else if (blow.wound > 0.1 && !d.lit.edie) d.glow('edie', 'C', 'hold'); }
        return helm.done;
      };
      /* the ship comes about, and so does Derek */
      d.dim(); d.def.keysAt = null; d.hint(); d.hush(); blow.calm = true; w.slide = 1; d.emit('jolt', { size: 3 }); yield 26; w.derek.to = 122;
      yield () => w.derek.to === null; blow.about(); d.laugh(0.6); yield 20;
      w.chatting = true; yield* d.talk([['gus', 'It’s coming from the\u00a0other\u00a0side.'], ['edie', 'WE’RE coming from the\u00a0other\u00a0side.', { mood: 'smug' }]]); w.chatting = false;
      /* back: she is the anvil */
      const home = () => blow.tried && both(w, p => p.cx < 252); if (E.card) d.glow('edie', 'B', 'put it down');
      d.hint('The wind’s the other way. So is the word.', 'One of them should be very small and very heavy.', 'Edie: bow (S) to put ANVIL down. The wind will take it to Gus.');
      /* he has just run the length of a ship: he waits for her */
      yield () => !E.card; d.dim(); if (blow.hold) { blow.post = true; blow.go(); }
      yield () => U.card; d.glow('gus', 'C', 'hold');
      d.hint('One ounce, but it doesn’t move.', 'She’s the heavy one now.', 'Gus: hold CALL before each gust and stay touching her. Walk when it drops.');
      yield () => { if (E.shape && d.lit.gus) d.dim(); return home(); };
      /* port */
      blow.calm = true; d.dim(); d.hint(); yield () => !blow.on; w.port = true; d.hush(); d.sfx('shipbell');
      yield part(46, 78); d.house.lean = 3.4; d.clap(1); yield part(40, 78); d.face(E.cx < U.cx ? 1 : -1, E.cx < U.cx ? -1 : 1);
      /* neither of them will be last */
      const bows = w.stats.bows, turn = function* (who, note) { const n = bows[who]; d.glow(who, 'B', note); d.hint('They want a bow.', 'After you. No, after YOU.', 'Gus: bow (↓). Edie: bow (S). Take turns.'); yield () => bows[who] > n; d.dim(); d.clap(0.7); yield 30; };
      yield* turn('gus', 'bow'); yield* turn('edie', 'and you'); yield* turn('gus', 'no, you'); yield* turn('edie', 'after you');
      d.hint(); d.clap(1); d.laugh(0.5); yield 40; d.house.lean = 0;
      d.marks(262, 404); yield* d.closing('biscuit');
      d.regular('mother'); d.clap(0.6); yield 70;
      yield* d.curtainDown();
    },
  });

  G.act3 = { Sea, Near, Bath, Nudge };          // the last taxi of the evening comes this way too
})(globalThis.G = globalThis.G || {});
