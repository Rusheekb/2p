/* act2.js: Rooms to Let. A boarding house with the front off, a landlady who sleeps lightly, and two words:
   one that goes down and one that goes up. */
(function (G) {
  'use strict';
  const F = G.STAGE.floor, { approach, clamp } = G.util, { L, R } = G.BTN;
  const TOP = F - 256, MID = F - 128;                    // the floors of the house: 168, 296 and 424
  const both = (w, f) => w.players.every(p => !p.away && p.ground && f(p));
  const calm = w => { for (const p of w.players) p.mood = 'plain'; };

  /* Talk over the top of play, and stop as soon as they have got on with it. */
  function* over(d, gen, got) { d.hush(); const j = d.fork(gen); j.chat = true; yield () => got() || !d.jobs.includes(j); if (d.jobs.includes(j)) { d.hush(); calm(d.world); } }
  /* A lid on the top floor, just out of sight. A jump that turns into a feather halfway goes up for a week, and comes down in the wrong room. */
  const ceiling = w => w.solid(96, -8, 768, 12, { skin: 'none' });
  /* What it is all going to cost. */
  const owe = (w, what) => { const m = w.director && w.director.memo; if (m) { m.rent = m.rent || {}; m.rent[what] = (m.rent[what] || 0) + 1; } };

  /* There are no cats in this house. This is the one. */
  class Cat extends G.Prop {
    late(w) { if (this.up > 0) this.up--; for (const e of w.events) if (e.kind === 'smash' || e.kind === 'crockery' || e.kind === 'slammed' || (e.kind === 'clang' && e.v > 5)) this.up = 110; }
    draw(r) { G.art2.cat(r, this); }
  }
  /* A door with frosted glass. You can tell who it is by the curlers. */
  class Pane extends G.Prop {
    tick() { this.near = approach(this.near || 0, this.here ? 1 : 0, 0.04); if (this.rattle > 0) this.rattle--; }
    draw(r) { G.art2.pane(r, this); }
  }
  /* A bolt, and a rope that goes up to the stairs. The same one on every floor. */
  class Bolt extends G.Switch {
    /* a good flight goes over the top of it, so a feather can have it by the rope */
    step(w) {
      super.step(w); const p = w.edie; if (this.done || p.shape !== 'FEATHER' || p.away || Math.abs(p.cx - this.x - this.w / 2) > 16 || p.y > this.y + this.h || p.feet < this.up) return;
      this.done = true; this.throwT = 20; this.caught = p.cy; w.emit('switch', { who: p.id, x: this.x, on: true }); w.emit('puff', { x: p.cx, y: p.cy, n: 3, s: 0.5 }); this.hit(w, p);
    }
    draw(r) { G.art2.bolt(r, this); }
  }
  /* Stairs that are put away at ten: two ropes, and down they come. */
  class Stairs {
    constructor(o) { Object.assign(this, { at: 0, v: 0, going: false, layer: 'mid', t: 0 }, o); }
    enter(w) { this.line = w.ramp(this.x0, this.y0, this.x1, this.y1, { skin: 'none', on: false }); }
    drop(w) { if (this.going) return; this.going = true; this.t = 0; w.emit('sfx', { name: 'bolt', x: this.x1 }); }
    step(w) {
      this.t++; if (!this.going || this.at >= 1) return; if (this.t === 15) w.emit('sfx', { name: 'stairs', x: this.x0 });          // which ends in a thud, 28 ticks on
      this.v += 0.0011; this.at = Math.min(1, this.at + this.v); if (this.at < 1) return;
      const l = this.line, x = l.y0 > l.y1 ? l.x0 : l.x1; l.on = true; this.t = 0;
      w.emit('bridged', { x }); w.emit('jolt', { size: 4 }); w.emit('puff', { x, y: F, n: 9, s: 1.2 });
    }
    draw(r) { G.art2.stairs(r, this); }
  }
  /* Something wooden giving notice: dust underneath, a line or two more on top, and then a hole. */
  class Boards extends G.Prop {
    constructor(o) { super(Object.assign({ layer: 'mid' }, o)); }
    tick(w) {
      const s = this.solid, p = w.on(s)[0]; this.sag = approach(this.sag || 0, s.on ? w.load(s) : 0, 0.3); if (!p) return;
      if (Math.abs(p.vx) > 1 && this.t % 24 === 0) { w.emit('sfx', { name: 'floor', x: p.cx }); w.emit('puff', { x: p.cx, y: s.y + 20, n: 2, s: 0.6 }); }
    }
    late(w) {
      const s = this.solid, U = w.gus;
      /* rotten: an anvil need not land on them. It is enough that there is one */
      if (this.rotten && s.on && U.ground === s && U.shape === 'ANVIL' && w.events.some(e => e.kind === 'turn' && e.who === 'gus' && e.word === 'ANVIL')) { w.slam(U, s, 2); w.emit('sfx', { name: 'crackle', x: U.cx }); w.emit('puff', { x: U.cx, y: s.y + 22, n: 7, s: 0.8 }); }
      for (const e of w.events) if (e.kind === 'land' && e.on === s) { w.emit('sfx', { name: 'crackle', x: s.x + 48 }); w.emit('puff', { x: w[e.who].cx, y: s.y + 22, n: 5, s: 0.7 }); break; }
    }
    draw(r) { G.art2.boards(r, this); }
  }
  /* where she is when you can only hear her: behind the door in the hall, or behind the one in the attic */
  const HALL = { x: 716, y: F - 92 }, ATTIC = { x: 783, y: 100, side: -1 };

  /* ---- 2.1 Attic Room ---- */
  /* His bed. It goes where he goes. */
  class Bed extends G.Prop {
    tick(w) {
      if (this.fall === undefined && !w.hole.on) { this.fall = 0; this.vy = 1; }
      if (this.fall !== 0) { if (this.fall > 0) this.fall++; return; }
      this.vy = Math.min(this.vy + 0.52, 13); this.y += this.vy; if (this.y < MID) return;
      this.y = MID; if (this.vy > 5) { this.vy *= -0.3; w.emit('sfx', { name: 'springs', x: this.x }); w.emit('feathers', { x: this.x, y: MID - 20 }); } else { this.vy = 0; this.fall = 1; }
    }
    draw(r) { G.art2.bed(r, this); }
  }
  /* Her best china. A feather may lie on it. Nothing else may. It goes on as far as the last handle sticks out, which is
     a hand's breadth further than anybody can jump, until there is a staircase to come down beside it. */
  class China {
    constructor(o) { Object.assign(this, { x0: 446, t: 0, rattle: 0, broken: 0, glued: 0, spin: 0, layer: 'mid' }, o); }
    under(w, p) { return !p.away && p.cx > this.x0 && p.cx < (w.stairs.at < 1 ? 648 : 632); }
    shake(n) { this.rattle = Math.max(this.rattle, Math.min(1, n)); }
    step(w) { this.rattle = Math.max(0, this.rattle - 0.013); if (this.rattle > 0.1 && ++this.t % 13 === 0) w.emit('sfx', { name: 'china', x: 540, v: 0.12 + this.rattle * 0.5 }); if (this.spin > 0) this.spin--; if (this.broken > 0 && --this.broken === 0) this.glued++; }
    late(w) {
      for (const e of w.events) { if (e.kind === 'land' && e.v > 1.2) this.shake(e.v / 12); else if (e.kind === 'clang') this.shake(e.v / 8); else if (e.kind === 'bridged' || e.kind === 'smash') this.shake(1); }
      if (w.gus.ground && w.gus.ground.isLine && Math.abs(w.gus.vx) > 1) this.shake(0.3);          // every step he takes over it
      for (const p of w.players) {
        if (!this.under(w, p) || !p.ground || p.feet < F - 3) continue;
        const hard = w.events.some(e => e.kind === 'land' && e.who === p.id && e.v > 2);
        if (p.weight < 1 && !hard) { if (Math.abs(p.vx) > 0.5) this.shake(0.12); continue; }
        this.broken = 78; this.hit = p.cx; this.shake(1); owe(w, 'china'); w.emit('crockery', { x: p.cx, who: p.id }); w.emit('sfx', { name: 'smash', x: p.cx }); w.fall(p, 'china');
      }
    }
    draw(r) { G.art2.china(r, this); }
  }

  G.scene({
    id: '2.1', act: 2, title: 'Attic Room', set: 'rooms1', music: 'rooms', board: 'ROOMS TO LET',
    bill: { title: 'Rooms to Let', sub: 'No cats. No cooking.' },
    build(w) {
      w.walls(); w.floor(F, [[30, 930]]); ceiling(w);
      w.solid(96, TOP, 144, 12); w.hole = w.solid(240, TOP, 96, 12, { skin: 'thin', thin: 3 }); w.solid(336, TOP, 528, 12);
      w.solid(96, MID, 344, 12); w.solid(428, MID + 12, 12, 116, { skin: 'none' });
      w.add(new Boards({ solid: w.hole, rotten: true })); w.bed = w.add(new Bed({ x: 288, y: TOP }));
      w.cat = w.add(new Cat({ x: 300, y: F - 33, den: [372, F - 33] }));
      w.attic = w.add(new Pane({ x: 806, y: TOP, text: '' })); w.hall = w.add(new Pane({ x: 716, y: F, text: 'PRIVATE', here: true, near: 1 }));
      w.china = w.add(new China()); w.stairs = w.add(new Stairs({ x0: 440, y0: MID, x1: 640, y1: F, top: TOP + 50, ceil: TOP + 12 }));
      w.bolt = w.add(new Bolt({ x: 794, y: F - 66, w: 22, h: 44, up: TOP + 22, to: 642, only: 'edie', hit(w_) { w_.stairs.drop(w_); } }));
      w.returnTo = p => (w.stairs.at < 1 ? { x: p.id === 'gus' ? 352 : 398, feet: MID } : null);
      w.edie.place(176, TOP, 1); w.gus.place(290, TOP, -1);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, through = () => !w.hole.on, low = p => !p.away && p.ground && p.feet > MID - 4;
      d.voices.landlady = HALL; d.cards(null, null);
      yield* d.number(2, 'Rooms to Let', 'No cats. No cooking. No turns after ten.'); yield 26;
      /* First what they owe, and then the words. Nobody holding an anvil has ever listened to anything. */
      yield* d.talk([['landlady', 'Mr Bolster! There’s the matter of the RENT!', { mood: 'shout' }]]); w.hall.here = false; d.emit('loop', { name: 'stairs', level: 0.5 });
      yield* d.talk([['gus', 'How much do we owe?'], ['edie', 'Since when?'], ['gus', 'Since we left.'], ['edie', 'Thirteen years.', { mood: 'worry' }]]);
      d.emit('loop', { name: 'stairs', level: 0.9 }); yield 36; yield* d.talk([['edie', 'She’s on the stairs.', { mood: 'worry' }]]);
      d.emit('loop', { name: 'stairs', level: 0 }); w.attic.here = true; yield 22; w.attic.rattle = 40; d.sfx('knock', { x: 806 }); yield 34;
      d.cards('ANVIL', 'FEATHER'); d.sfx('floor', { x: U.cx }); d.emit('puff', { x: 288, y: TOP + 20, n: 5 });
      d.hint('The floor’s not what it was.', 'A hop, and then something heavy.', 'Gus: hop (↑) on the creaky boards. Edie: hold CALL while he’s in the air.');
      yield* over(d, function* () { yield* d.talk([['gus', 'Then we’ll not use the stairs.', { mood: 'smug' }]]); }, through);
      yield through;
      d.hint(); d.laugh(0.85); owe(w, 'floors'); w.attic.rattle = 50;
      yield d.until(() => low(U), 150); yield 44;
      d.voices.landlady = ATTIC;
      yield* d.talk([['landlady', 'What was THAT?', { mood: 'shout' }], 12, ['gus', '…Cat.', { mood: 'worry' }]]); w.cat.up = 200;
      yield* d.talk([['landlady', 'No CATS!', { mood: 'shout' }]]); w.cat.hid = true; d.sfx('miaow', { x: 372, v: 0.4 }); d.emit('puff', { x: 372, y: F - 34, n: 4, s: 0.7 }); yield 16; yield* d.talk([['gus', '…Dog?', { mood: 'worry' }]]); d.laugh(0.6); yield 16;
      w.attic.here = false; w.hall.here = true; d.voices.landlady = HALL;
      if (!low(E) && !w.stairs.going) { d.hint('He’s left a hole.', 'It’s quicker than the stairs.', 'Edie: walk into the hole.'); yield () => low(E); yield 20; }
      d.hint('That wants somebody lighter.', 'She should be a feather before she lands.', 'Edie: run right and jump off the landing. Gus: hold CALL as she jumps. Edie: keep steering right.');
      yield* over(d, function* () { yield* d.talk([['gus', 'What’s it doing on the floor?'], ['edie', 'Waiting for YOU.']]); }, () => w.stairs.going || E.shape);
      yield () => w.stairs.going;
      d.hush(); d.hint('Even he can walk over that.', 'It’s a bridge now. Mind the cups.', 'Gus: walk right, down the stairs. Edie: wait for him at the bottom.');
      yield () => both(w, p => p.cx > 640 && p.feet > F - 4);
      d.hint(); d.hush(); w.hall.here = false; yield 14;
      yield* d.talk([['gus', 'Did you touch any?'], ['edie', 'I breathed on a saucer.']]); w.china.spin = 130; d.sfx('china', { x: 560, v: 0.3 }); d.laugh(0.5); yield 40;
      d.marks(660, 800); yield* d.closing('couch');
    },
    heard(d, e) {
      if (e.kind !== 'crockery') return;
      d.world.hall.rattle = 40; d.world.hall.here = true; d.speak('landlady', 'MR BOLSTER!', { at: HALL, big: true, mood: 'shout', life: 96 }); d.laugh(0.45);
    },
    seen(view, e) { G.art2.crash(view, e); },
  });

  /* ---- 2.2 The Dumb Waiter ---- */
  /* The lift for dinners. It goes when there is something in it, and it never waits long. */
  class Tray {
    constructor(o) { Object.assign(this, { x: 220, at: 0, to: 0, wait: 0, rest: 0, ask: 0, card: null, tea: false, layer: 'back', t: 0 }, o); }
    get feet() { return TOP + (MID - TOP) * this.at - 10; }
    get still() { return this.at === this.to && this.wait <= 0; }
    beside(p, at) { return Math.abs(p.cx - this.x) < 46 && Math.abs(p.feet - TOP - (MID - TOP) * at) < 14; }
    step(w) {
      const was = this.at, c = this.card; this.t++; this.at = approach(this.at, this.to, this.tea ? 0.02 : 0.01);
      if (this.at !== was && this.at === this.to) { w.emit('sfx', { name: 'ding', x: this.x }); w.emit('tray', { at: this.at, tea: this.tea }); }
      if (this.wait > 0 && --this.wait === 0) { this.to = 1 - this.to; this.rest = this.ask = 0; this.t = 41; }
      if (this.at !== this.to && this.t % 42 === 0) w.emit('sfx', { name: 'lift', x: this.x });
      if (c) {
        c.feet = this.feet; c.held = true; c.idle = this.still ? 0 : 2;
        const near = w.players.some(p => !p.away && Math.abs(p.feet - this.feet - 10) < 60);
        if (this.still && ++this.rest > (near && this.at !== c.from ? 300 : 100)) this.wait = 2;       // nobody wanted it: it comes back
        return;
      }
      /* somebody at the other end with a card in their hand. Upstairs it always comes; downstairs, only if there is nobody left up there having tea */
      const other = 1 - this.at, p = this.still && w.players.find(q => q.card && !q.shape && !q.away && q.ground && this.beside(q, other) && Math.abs(q.vx) < 0.5 && (other === 0 || (!q.mate.away && q.mate.feet > MID - 60)));
      if (!p) this.ask = 0; else if (++this.ask > 26) this.wait = 2;
    }
    /* The first time, whoever is still upstairs gets a cup of tea for it. */
    served(w, p) { this.card = null; this.rest = 0; this.wait = 0; const q = p.mate; if (!w.sent && Math.abs(q.feet - p.feet) > 60) { w.sent = q.id; this.tea = true; this.wait = 26; } }
    draw(r) { G.art2.tray(r, this); }
    glow(r) { G.art2.trayKey(r, this); }
  }
  /* A cupboard door for cats and feathers. */
  class Hatch extends G.Prop {
    tick(w) { const p = w.players.find(q => !q.away && Math.abs(q.cx - this.x) < q.w / 2 + 14 && q.feet > TOP - 44 && q.feet < TOP + 4); if (!p && this.ajar) w.emit('sfx', { name: 'hatch', x: this.x }); this.ajar = p ? Math.sign(p.vx) || this.ajar || 1 : 0; this.v = ((this.v || 0) + (-1.15 * this.ajar - (this.a || 0)) * 0.16) * 0.88; this.a = (this.a || 0) + this.v; }
    draw(r) { G.art2.chute(r, this); }
  }
  /* The wash-house door. Deliveries only. */
  class Swing extends G.Prop {
    enter(w) { this.solid = w.solid(628, F - 90, 12, 90, { skin: 'none' }); }
    tick() { this.at = approach(this.at || 0, this.open ? 1 : 0, 0.05); }
    let(w) { this.open = true; w.drop(this.solid); w.emit('sfx', { name: 'swingdoor', x: this.x }); }
    draw(r) { G.art2.swing(r, this); }
  }
  /* Yesterday's sheets, starched. Come down gently, or go back up. */
  class Washing {
    constructor(o) { Object.assign(this, { x0: 640, x1: 790, squash: 0, wears: { edie: 0, gus: 0 }, tossed: {}, layer: 'front', done: false }, o); }
    step(w) {
      if (this.squash > 0) this.squash--; for (const k in this.wears) if (this.wears[k] > 0) this.wears[k]--;
      /* straight up, and then sideways, or they would only hit the edge of the landing and do it again */
      for (const p of w.players) {
        const s = this.tossed[p.id]; if (!s) continue;
        if (p.ground || p.shape || p.away) { this.tossed[p.id] = 0; if (p.ground) p.vx = clamp(p.vx, -2, 2); }
        else if (s === 1 && p.feet < MID - 1) { this.tossed[p.id] = 2; p.vx = -clamp((p.cx - 606) / (p.id === 'gus' ? 20 : 28), 1.2, 6); }
      }
    }
    late(w) {
      for (const e of w.events) {
        if (e.kind !== 'land') continue; const p = w[e.who]; if (p.feet < F - 3 || p.cx < this.x0 - 6 || p.cx > this.x1) continue;
        this.squash = 26; w.emit('sfx', { name: 'laundry', x: p.cx }); if (this.done || e.v <= 4) continue;
        const g = p.id === 'gus'; p.ground = null; p.rising = false; p.coyote = p.buf = 0; p.vy = g ? -9.9 : -10.6; p.vx = 0; this.tossed[p.id] = 1; this.wears[p.id] = 260;
        w.emit('boing', { who: p.id, x: p.cx });
      }
    }
    draw(r) { G.art2.washing(r, this); }
    over(r) { G.art2.pants(r, this); }
  }

  G.scene({
    id: '2.2', act: 2, title: 'The Dumb Waiter', set: 'rooms2', music: 'rooms', board: 'ROOMS TO LET',
    build(w) {
      w.walls(); w.floor(F, [[30, 930]]); ceiling(w);
      w.solid(96, TOP, 234, 12); w.solid(470, TOP, 394, 12); w.solid(316, -200, 14, TOP - 40 + 200, { skin: 'none' }); w.solid(470, -200, 14, TOP + 200, { skin: 'none' });
      w.solid(96, MID, 544, 12); w.solid(628, MID + 12, 12, 26, { skin: 'none' }); w.solid(790, TOP + 12, 14, F - TOP - 12, { skin: 'none' });
      w.tray = w.add(new Tray()); w.chute = w.add(new Hatch({ x: 323, y: TOP }));
      w.add(new G.Hands({ spot: (w_, p) => { const t = w_.tray; return !t.card && t.still && t.beside(p, t.at) ? { x: t.x, falls: false } : null; }, laid(w_, p, c) { const t = w_.tray; t.card = c; t.tea = false; t.wait = 30; t.rest = 0; c.from = t.at; c.taken = (a, q) => t.served(a, q); } }));
      w.steam = { on: true, x: 640, y: 274, w: 150, h: 200, fy: -0.085, lee: p => p.vy < -0.9 }; w.winds.push(w.steam);
      w.washing = w.add(new Washing()); w.swing = w.add(new Swing({ x: 634, y: F })); w.cat = w.add(new Cat({ x: 838, y: MID }));
      w.edie.place(146, TOP, 1); w.gus.place(272, TOP, -1);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, low = p => !p.away && p.ground && p.feet > MID - 4, in_ = p => p.cx > 634 && p.feet > F - 112 && !w.washing.tossed[p.id] && (p.feet > F - 4 || p.ground === p.mate);
      d.cards(null, 'FEATHER'); yield 30;
      const his = 'Gus: hold CALL while Edie goes in at the hatch. Then stand by the lift and bow (↓). Edie: take the card and hold CALL for him.', hers = 'Edie: hold CALL while Gus goes in at the hatch. Then stand by the lift and bow (S). Gus: take the card and hold CALL for her.', gone = 'Gus: wait by the lift, and take the card when it comes back. Then hold CALL while Edie goes in at the hatch.';
      const whose = () => { if (d.cue) d.cue[2] = !low(E) && (low(U) || E.card) ? hers : low(E) || U.card ? his : gone; };          // the lift may have it, or have given it to her
      d.hint('Whoever goes first can’t hold the card.', 'The lift takes more than dinners.', his);
      yield* over(d, function* () { yield* d.talk([['gus', 'One feather.'], ['edie', 'Two of us.'], 16, ['gus', 'After you.'], ['edie', 'No, after YOU.', { mood: 'smug' }]]); }, () => w.tray.card || low(E) || low(U));
      yield () => { whose(); return low(E) || low(U); };
      const first = low(E) ? E : U, last = first.mate; d.hush(); calm(w);
      if (!first.card && !w.tray.card && !low(last)) d.speak(first.id, 'Send it down!', { mood: 'shout', life: 130 });
      yield () => { whose(); return low(E) && low(U); };
      d.hint(); d.hush(); calm(w); yield 24;
      /* the last flight: no lift, and a cushion of steam that a feather cannot get through by itself */
      let held = null; const tips = () => { if (held === E.card) return; held = E.card; if (!held) d.hint('Somebody small ought to have that.', 'It’ll go in the lift again.', 'Gus: stand by the lift, bow (↓), and walk away. Edie: wait for it to come back, and take it.'); else d.hint('It’s a big feather.', 'There’s room on top.', 'Edie: hold CALL and hop on to him. Gus: steer over the edge.'); };
      held = undefined; d.chat([['gus', 'After you.'], ['edie', 'After US.', { mood: 'smug' }]]);
      yield () => { tips(); return in_(E) && in_(U) && (E.ground === U || U.ground === E || (E.feet > F - 4 && U.feet > F - 4)); };
      w.washing.done = true; w.steam.on = false; w.washing.squash = 26; w.washing.wears.gus = 330; w.washing.wears.edie = 330; d.hint(); d.hush(); d.sfx('laundry', { x: 715 }); d.laugh(0.35); yield 34;
      yield* d.talk([['edie', 'I thought you were a feather.'], ['gus', 'I’m a feather with a PASSENGER.', { mood: 'smug' }]]); d.laugh(0.6); yield 40;
      w.swing.let(w); d.marks(424, 566); yield* d.closing('cheese');
    },
    heard(d, e) {
      const w = d.world; if (e.kind === 'tray' && e.tea && !w.told) { w.told = true; const p = w[w.sent]; if (p && !p.away && p.feet < MID - 60) { d.speak(p.id, 'It’s sent me tea.', { mood: 'glad' }); d.fork(function* () { yield 56; d.laugh(0.3); }); } }
      if (e.kind === 'boing' && (w.boings = (w.boings || 0) + 1) < 4) d.laugh(0.6 / w.boings);
    },
  });

  /* ---- 2.3 Engaged ---- */
  const KNIT = 240, WARN = 120, LOOK = 60, PHONE = 150, DEAF = 300, PAST = 700;
  /* Mrs Pickles. She knits, she stops, she looks. Only the telephone turns her back.
     States: knit, stop, look, cross, phone, back, doze, sleep. */
  class Landlady {
    constructor(o) { Object.assign(this, { x: 650, seat: 650, desk: 606, feet: F, state: 'knit', t: 0, deaf: 0, calls: 0, looks: 0, brood: [], ring: 0, layer: 'mid' }, o); }
    be(s) { this.state = s; this.t = 0; }
    /* Whoever is on the room side of her, and not a lamp. Once she has shouted, the foot of the stairs does not count: they need somewhere to stand and think. */
    seen(w) { return w.players.filter(p => !p.away && !p.shape && p.cx < PAST && !(this.shouted && p.cx < 200)); }
    step(w) {
      const s = this.state, t = ++this.t; if (this.deaf > 0) this.deaf--; if (this.ring > 0) this.ring--;
      this.x = approach(this.x, s === 'phone' ? this.desk : this.seat, 3.2);
      if (s === 'knit' && t > KNIT) { this.be('stop'); w.emit('sfx', { name: 'knit', x: this.x }); w.emit('stopped', {}); }
      else if (s === 'stop' && t > WARN) this.look(w);
      else if (s === 'look' && t > LOOK) this.be('knit');
      else if (s === 'cross' && t > 96) this.be('knit');
      else if (s === 'phone' && t > PHONE) { this.deaf = DEAF; this.be('back'); w.emit('sfx', { name: 'hangup', x: this.desk }); }
      else if (s === 'back' && t > 26) { this.be('knit'); if (this.tired) this.nod(w); }
      else if (s === 'doze' && t > 80) this.be('sleep');
      const busy = this.state === 'knit'; if (busy !== this.busy) { this.busy = busy; w.emit('loop', { name: 'knit', level: busy ? 0.7 : 0, x: this.x }); }          // when it stops, look out
      if (this.state === 'sleep' && this.t % 150 === 30) w.emit('sfx', { name: 'snore', x: this.x });
    }
    look(w) {
      const lamps = w.players.filter(p => !p.away && p.shape === 'LAMP' && p.cx < PAST).length; this.be('look'); w.emit('looks', { lamps }); w.emit('sfx', { name: 'creak', x: this.x, v: 0.6 });
      if (lamps === 2 && !this.seen(w).length) { this.looks++; w.director.speak('landlady', this.looks === 1 ? 'Funny. I only had the one.' : 'Must be breeding.', { life: 150 }); if (this.looks > 1 && this.brood.length < 5) this.brood.push(w.tick); w.emit('breeding', { n: this.looks }); }
    }
    late(w) {
      /* a quick tap each is near enough together, even if the first of them has already let go */
      if (w.events.some(e => e.kind === 'beeps')) this.rung(w);
      if (this.tired || !/knit|stop|look/.test(this.state)) return;
      const who = this.seen(w);
      if (this.state !== 'look' && who.some(p => p.cx > this.seat - 90 || p.feet < F - 188)) this.look(w);       // under her nose, or over her head
      if (this.state !== 'look' || this.t < 7 || !who.length) return;
      this.be('cross'); this.shouted = true; owe(w, 'caught'); w.emit('caught', {}); for (const p of w.players) if (!p.away && p.cx < PAST) w.fall(p, 'landlady');
    }
    rung(w) {
      if (this.tired || !/knit|stop|look/.test(this.state)) return; const d = w.director; this.ring = 50;
      if (this.deaf) { d.speak('landlady', 'Let it ring.', { life: 110 }); return; }
      this.calls++; this.be('phone'); w.emit('phoned', { n: this.calls });
    }
    /* It has been a long day. She finishes her call first. */
    nod(w) { this.tired = true; if (/knit|stop|look|cross/.test(this.state)) { this.be('doze'); w.emit('sfx', { name: 'yawn', x: this.x }); } }
    draw(r) { G.art2.landlady(r, this); }
    over(r) { G.art2.stare(r, this); }
  }

  G.scene({
    id: '2.3', act: 2, title: 'Engaged', set: 'rooms3', music: 'rooms', board: 'ROOMS TO LET',
    build(w) {
      w.walls(); w.floor(F, [[30, 930]]); w.solid(620, 174, 244, 12);
      w.stairs = w.add(new Stairs({ x0: 330, y0: F, x1: 620, y1: 174, top: 104 }));
      w.bolt = w.add(new Bolt({ x: 704, y: 174 - 62, w: 22, h: 40, up: 78, to: 636, only: 'edie', hit(w_) { w_.stairs.drop(w_); } }));
      w.cat = w.add(new Cat({ x: 820, y: 174 })); w.lock = w.add(new G.Prop({ x: 806, y: F, draw(r) { G.art2.lock(r, this); } }));
      w.pickles = w.add(new Landlady()); w.returnTo = p => (w.pickles.state === 'sleep' ? null : { x: p.id === 'gus' ? 130 : 172, feet: F });
      w.edie.place(172, F, 1); w.gus.place(130, F, 1);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, P = w.pickles, past = p => p.cx > 730 && p.feet > F - 4, aloft = p => !p.away && p.ground && p.ground !== U && p.feet < 178;
      d.voices.landlady = { get x() { return P.x; }, y: F - 126 };
      d.cards('LAMP', 'LAMP'); yield 20; d.speak('landlady', 'Nobody gets past ME.');
      const first = () => d.hint('She only had one lamp. She’ll never notice two.', 'What always makes a telephone noise in here?', 'Creep up beside her as lamps. Then both press CALL at the SAME time, and run.'); first();
      /* what he is. She says it when he has been a lift, however far they have got with the rest */
      let told = false, coughed = false; const whatever = () => {
        if (!told && w.answered && aloft(E) && !d.lines.some(n => n.who === 'gus' && n.t < 112) && !d.jobs.some(j => j.chat)) { told = true; d.chat([['edie', 'You’re whatever I say you are.', { mood: 'smug' }]]); d.fork(function* () { yield 150; d.emit('cough', {}); coughed = true; }); }
        return coughed || !w.answered;
      };
      let high = false; yield () => {
        /* where she stands, not where she hops: every new card starts the clock again */
        whatever(); const now = E.ground ? !!aloft(E) && !aloft(U) : high; if (now !== high) { high = now; if (high) d.hint('She’ll see him on the stairs.', 'Not if the telephone rings again.', 'Edie: walk right, to the bolt. Gus: go halfway up the stairs. Then both press CALL at the SAME time, and Gus runs.'); else first(); }
        return both(w, p => past(p) || aloft(p));
      };
      P.nod(w); d.hint();
      /* the clever way: he was a lift before they had ever been to the door */
      if (both(w, aloft)) { yield whatever; yield 40; yield* d.talk([['gus', 'We never tried the front door.'], ['edie', 'It’s locked.'], ['gus', 'How do you know?'], ['edie', 'I’ve met her.', { mood: 'smug' }]]); d.laugh(0.5); yield 40; return; }
      yield 30; yield d.until(() => (whatever() || !aloft(E)) && !d.lines.some(n => n.who === 'landlady') && !d.jobs.some(j => j.chat), 420); yield 20; d.sfx('locked', { x: 806 }); w.lock.t = 0; w.lock.tried = true; yield 26;
      yield* d.talk([['gus', 'Locked.'], ['edie', 'She’s got the key round her neck.', { up: 46 }], 18, ['gus', '…Up, then.']]);
      let on = ''; yield () => {
        const now = on && !E.ground ? on : aloft(E) ? 'up' : w.stairs.at >= 1 ? 'down' : 'under';          // she may well come down again
        if (now !== on) { on = now; if (now === 'under') d.hint('There’s a floor above this one.', 'He’s taller when he’s a lamp.', 'Gus: stand by the hall lamp. Edie: get up on his hat and hold CALL. At the top, jump right.'); else d.hint('Stairs. Put away at ten.', 'There’s the bolt.', now === 'up' ? 'Edie: walk right, to the bolt. Gus: walk up the stairs.' : 'Edie and Gus: walk up the stairs.'); }
        return whatever() && both(w, aloft);
      };
      d.hint(); yield 40;
    },
    heard(d, e) {
      const w = d.world, P = w.pickles;
      if (e.kind === 'caught') { d.speak('landlady', 'MR BOLSTER!', { big: true, mood: 'shout', life: 104 }); d.laugh(0.4); }
      if (e.kind === 'phoned') d.chat(e.n % 2 ? [22, ['landlady', 'Hello?', { life: 84 }], 18, ['landlady', '…Engaged.', { life: 84 }]] : [22, ['landlady', 'Somebody’s always talking to somebody.', { life: 132 }]]);
      if (e.kind === 'turn' && e.who === 'gus' && e.word === 'LAMP' && w.edie.ground === w.gus && !/knit|stop|look/.test(P.state) && !w.lifted) { w.lifted = true;
        d.fork(function* () {
          const E = w.edie, U = w.gus; d.speak('edie', 'You’re a LAMP!', { big: true, mood: 'glad', life: 74 }); yield 74;
          if (!E.away && !U.away && (U.shape || E.feet < 300)) { d.speak('gus', 'I’m a LIFT.', { life: 120 }); yield 40; d.laugh(0.6); w.answered = true; } else w.lifted = false;
        });
      }
      if (e.kind === 'phoned' && e.n === 1) d.fork(function* () { yield 162; d.laugh(0.5); });          // when she has said what it is
      if (e.kind === 'breeding' && e.n < 3) d.fork(function* () { yield 70; d.laugh(e.n === 1 ? 0.5 : 0.8); });
    },
  });

  /* ---- 2.4 The Ironing Board ---- */
  /* Three drawers, pulled out for him to climb. They stand off the wall: if he comes down on the wrong side, he can go round the back. */
  class Drawers {
    constructor() { Object.assign(this, { x: 150, y: F, layer: 'back', behind: false }); }
    enter(w) { this.steps = [[150, 192, 24], [192, 234, 48], [234, 290, 72]].map(([a, b, h]) => w.solid(a, F - h, b - a, h, { skin: 'none' })); }
    step(w) {
      const U = w.gus, now = !U.away && (this.steps.some(s => G.phys.overlaps(U, s)) || (!!(w.raw.gus & L) && !!U.ground && U.feet > F - 20 && U.x >= 290 && U.x < 294));
      /* an anvil with more of it off the edge than on does not stay there */
      if (U.shape === 'ANVIL' && U.ground === this.steps[2] && U.cx > 290) { this.slip = Math.min(3, (this.slip || 0) + 0.2); G.phys.carry(w, U, this.slip, 0); } else this.slip = 0;
      if (now === this.behind) return; this.behind = now; this.layer = now ? 'front' : 'back'; for (const s of this.steps) s.only = now ? 'edie' : null;
    }
    draw(r) { G.art2.drawers(r, this); }
  }
  /* What goes down sends something up: the same throw every time, if it was heavy enough. A man only sinks, and there is time to do something about that. */
  class Seesaw {
    constructor(o) { Object.assign(this, { x: 410, low: 0, v: 0, t: 0, tip: 0, hit: 0, layer: 'mid' }, o); }
    get down() { return this.low >= 48; }
    enter(w) { const o = { oneway: true, ent: this, skin: 'none', tag: 'brief' }; this.a = w.solid(this.x - 100, F - 62, 70, 12, o); this.b = w.solid(this.x + 30, F - 14, 70, 12, o); }
    shift(w, n) { this.low = clamp(this.low + n, 0, 48); w.moveSolid(this.a, 0, F - 62 + this.low - this.a.y); w.moveSolid(this.b, 0, F - 14 - this.low - this.b.y); }
    step(w) {
      const to = this.low / 48; this.tip = Math.abs(this.tip - to) < 0.06 ? to : approach(this.tip, to, 0.34); if (this.hit > 0) this.hit--;
      const e = w.edie, b = this.b;                      // the low end is a skip up, not a climb
      if (this.low < 4 && !e.away && !e.shape && !e.flat && e.ground && e.feet > F - 1 && e.cx > b.x - 2 && e.cx < b.x + b.w + 2) { e.ground = null; e.vy = -3.4; e.rising = false; e.coyote = 0; }
    }
    late(w) {
      const p = w.on(this.a).sort((m, n) => n.weight - m.weight)[0], sfx = name => w.emit('sfx', { name, x: this.x });
      if (!p) { this.v = 0; if (this.low && ++this.t > 60) { if (this.t === 61) sfx('seesaw'); this.shift(w, -2.4); } return; }
      this.t = 0; const q = p.mate, on = !q.away && q.ground === this.b, heavy = p.weight >= 8; if (this.down || p.weight < 1 || (on && q.weight > p.weight)) return;
      if (!heavy && !this.v) sfx('seesaw'); this.v = Math.min(this.v + 0.1, 2.6); this.shift(w, heavy ? 48 : this.v); if (!this.down) return;
      this.v = 0; this.tip = 1; this.hit = heavy ? 24 : 10; w.emit(heavy ? 'slammed' : 'sagged', { x: this.x, who: on ? q.id : null }); if (on || !heavy) sfx(on ? 'boing' : 'plank');
      if (on) { q.ground = null; q.vy = heavy ? -13.8 : -5.5; q.rising = false; q.coyote = q.buf = 0; }
    }
    draw(r) { G.art2.board(r, this); }
  }
  /* A card folded into the window to stop it rattling. */
  class Wedge extends G.Card { draw(r) { G.art2.wedge(r, this); } }
  /* An anvil, even on a card, does not stay up on a wardrobe. */
  class Heavy {
    constructor(card) { this.card = card; this.t = 0; card.only = 'edie'; card.falls = false; card.idle = 9999; }
    step(w) {
      const c = this.card; if (++this.t < 16) return;
      if (c.x > 532) { c.x = Math.max(532, c.x - 2.8); return; }
      this.vy = Math.min((this.vy || 0) + 0.42, 11); c.feet += this.vy; if (c.feet > 316 && !this.torn) { this.torn = true; w.emit('sfx', { name: 'rip', x: c.x }); w.emit('torn', { x: c.x }); } if (c.feet < F) return;
      c.feet = F; c.falls = true; c.idle = 0; c.by = null; this.gone = true; w.emit('sfx', { name: 'clang', x: c.x, v: 9 }); w.emit('jolt', { size: 4 }); w.emit('puff', { x: c.x, y: F, n: 7 }); w.emit('dropped', { x: c.x });
      const U = w.gus; if (!U.away && !U.shape && !U.flat && U.ground && Math.abs(U.cx - c.x) < 24) w.flatten(U);
    }
  }
  /* Somebody's ironing, on a nail, in the way. */
  class Shirt extends G.Prop {
    late(w) { if (w.events.some(e => e.kind === 'torn')) { this.hole = true; this.t = 0; } this.blown = approach(this.blown || 0, w.robe.wide ? 1 : 0, 0.05); }
    draw(r) { G.art2.shirt(r, this); }
  }
  /* The wardrobe, and the window behind it. The draught opens them both. */
  class Wardrobe {
    constructor(o) { Object.assign(this, { x: 550, open: 0, wide: 0, shudder: 0, layer: 'back', t: 0 }, o); }
    enter(w) { this.body = w.solid(this.x, F - 240, 90, 240, { skin: 'none' }); w.solid(640, -600, 6, 664, { skin: 'none' }); this.glass = w.solid(640, 64, 6, 120, { skin: 'none' }); w.solid(640, 184, 6, 240, { skin: 'none' }); }
    step() { this.t++; if (this.wide) { this.wide++; this.open = approach(this.open, 1, 0.07); } if (this.shudder > 0) this.shudder--; }
    late(w) {
      if (w.events.some(e => e.kind === 'slammed')) this.shudder = 26;
      /* a feather has no room in the corner behind the luggage. The draught picks him up, and then it has */
      if (this.wide && w.gus.ground && w.events.some(e => e.kind === 'noroom' && e.who === 'gus')) { w.gus.ground = null; w.gus.vy = -6; w.emit('puff', { x: w.gus.cx, y: F, n: 4, s: 0.8 }); }
      const e = w.edie, high = !e.away && e.y < 72; if (high && !this.high) w.emit('puff', { x: e.cx, y: 90, n: 6, s: 0.9 }); this.high = high;          // nobody has dusted the pelmet either
    }
    fly(w) {
      if (this.wide) return; this.wide = 1; this.glass.on = false; w.breeze.on = true;
      /* the doors go too. There are shelves in it, so if she climbs down she can get up again; he slides up the side */
      this.body.only = 'gus'; w.solid(this.x, F - 240, 90, 10, { skin: 'none', only: 'edie', oneway: true }); for (const h of [80, 160]) w.ledge(this.x + 4, F - h, 82, { skin: 'none', only: 'edie', tag: 'brief' });
      w.emit('gust', { x: 640 }); w.emit('sfx', { name: 'window', x: 640 }); w.emit('sfx', { name: 'door', x: 600 }); w.emit('loop', { name: 'wind', level: 0.32, x: 600 }); w.emit('jolt', { size: 3 });
    }
    draw(r) { G.art2.wardrobe(r, this); }
    over(r) { G.art2.draught(r, this); }
  }
  /* The people downstairs. Three knocks. */
  class Broom extends G.Prop {
    late(w) { if (w.events.some(e => e.kind === 'slammed' || e.kind === 'dropped')) this.t = -34; if (this.t >= 0 && this.t < 66 && this.t % 22 === 4 && this.used) { w.emit('sfx', { name: 'knock', x: this.x }); w.emit('puff', { x: this.x, y: F, n: 3, s: 0.7 }); } if (this.t < 0) this.used = true; }
    draw(r) { G.art2.broom(r, this); }
  }

  G.scene({
    id: '2.4', act: 2, title: 'The Ironing Board', set: 'rooms4', music: 'rooms', board: 'ROOMS TO LET',
    build(w) {
      w.walls(); w.floor(F, [[30, 930]]);
      w.drawers = w.add(new Drawers());
      w.breeze = { on: false, x: 96, y: 112, w: 552, h: 330, fx: 0.045, fy: -0.085, lee: p => p.vy < -1.6 }; w.winds.push(w.breeze);
      w.see = w.add(new Seesaw()); w.robe = w.add(new Wardrobe()); w.add(new Shirt({ x: 529, y: 266 })); w.broom = w.add(new Broom({ x: 520, y: F })); w.cat = w.add(new Cat({ x: 124, y: 214 }));   // the see-saw first: the rest of the room listens for it
      w.wedge = w.add(new Wedge({ x: 628, feet: F - 240, word: 'FEATHER', only: 'edie', falls: false, taken(w_) { w_.robe.fly(w_); } }));
      w.add(new G.Hands({ spot: (w_, p) => (p.id === 'edie' && p.card === 'ANVIL' && p.feet < F - 236 ? {} : null), laid(w_, p, c) { w_.add(new Heavy(c)); w_.wedge.idle = 34; } }));          // let her straighten up first
      w.returnTo = null; w.edie.place(532, F, -1); w.gus.place(120, F, 1);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, up = () => !E.away && E.ground && E.feet < F - 236, right = p => p.x > 640 && p.feet > F - 4;
      d.cards('ANVIL', null); yield 26;
      const first = () => d.hint('What comes down must send something up.', 'He’s not heavy enough. Yet.', 'Edie: stand on the low end. Gus: hop off the drawers over the high end. Edie: hold CALL while he’s in the air.');
      first(); yield* over(d, function* () { yield* d.talk([['edie', 'You go down, I go up.'], ['gus', 'Every time?'], ['edie', 'Every time.', { mood: 'smug' }]]); }, up);
      yield up;
      d.hint(); d.laugh(0.7); d.clap(0.3); yield 10;
      const chat = d.chat([['edie', 'I’m on the wardrobe!', { mood: 'glad' }], ['gus', 'What’s it like?'], ['edie', 'DUSTY!', { mood: 'shut' }]]);
      /* she may well come down again: everything here is asked afresh */
      let was = ''; yield () => {
        const now = w.robe.wide ? 'open' : !up() ? 'down' : E.card ? 'full' : 'empty';
        if (now !== was) {
          was = now; if (now !== 'full') d.glow('edie', null);
          if (now === 'down') { if (E.card) first(); else d.hint('She’s put something down.', 'It’s heavy. It didn’t stay up there.', 'Edie: walk into the ANVIL card on the floor to pick it up.'); }
          else if (now === 'full') d.hint('Two cards. One pair of hands.', 'Put one down first.', 'Edie: bow (S) to lay ANVIL down, then walk into the card in the window.');
          else if (now === 'empty') d.hint('That’s one hand free.', 'It’s only a card that keeps the window shut.', 'Edie: walk into the card in the window.');
        }
        if (now === 'full' && !d.lit.edie && !d.jobs.includes(chat)) d.glow('edie', 'B', 'put it down');
        return now === 'open';
      };
      d.dim(); d.hush(); calm(w);
      d.hint('There’s a draught.', 'It would lift something light.', 'Edie: hold CALL. Gus: hold right, and go over the wardrobe.');
      yield d.until(() => U.shape === 'FEATHER' && U.feet < F - 60, 60 * 40);
      if (!right(U)) d.speak('edie', 'Breathe in.', { life: 120 });
      let last = null; yield () => { const out = right(U) && !right(E) ? (up() ? 'top' : 'floor') : ''; if (out && out !== last) { last = out; d.hint('Last one out.', 'The window’s still open.', out === 'top' ? 'Edie: walk right, out of the window.' : 'Edie: jump up the shelves in the wardrobe, and walk out of the window.'); } return both(w, right); };
      d.hint(); d.hush(); yield 24;
      d.marks(660, 800); yield* d.closing('blanket');
    },
    heard(d, e) {
      const w = d.world; if (e.kind === 'sagged' && e.who && !w.polite) { w.polite = true; d.laugh(0.3); }
      if (e.kind === 'slammed' && e.who) d.freeze(3);
      if (e.kind === 'dropped') d.fork(function* () { yield 9; d.laugh(w.aired ? 0.3 : 0.65); w.aired = true; });          // a beat after the clang, and before the broom
    },
    seen(view, e) { G.art2.slam(view, e); },
  });

  /* ---- 2.5 Up and Down ---- */
  const BLOW = 220;                                       // how long the draught lasts: a breath for him to notice it, and one for her to steer
  /* A bath with Gus in it. It goes down with him, and comes back up on ropes. */
  class Bath {
    constructor(o) { Object.assign(this, { x: 462, feet: TOP, vy: 0, in: false, state: 'rest', t: 0, blow: 0, slop: 0, cups: 0, layer: 'front', runs: 0, woke: [0, 0, 0] }, o); }
    /* what is under it */
    under(w) { for (const s of [w.top, w.mid]) if (s.on && Math.abs(this.feet - s.y) < 1.5) return s; return this.feet >= F - 1 ? w.ground : this.state === 'lift' ? this.deck : null; }
    step(w) {
      this.t++; if (this.slop > 0) this.slop--; if (this.blow > 0 && --this.blow === 0) { w.gust.on = false; w.lid.to = 0; this.t = 0; w.emit('loop', { name: 'wind', level: 0 }); }
      const U = w.gus;
      if (this.state === 'lift') {
        if (this.t % 50 === 1) w.emit('sfx', { name: 'crank', x: 462 }); const y = Math.max(TOP, this.deck.y - 2.2); w.moveSolid(this.deck, 0, y - this.deck.y); this.feet = y;
        const clear = s => !w.players.some(p => !p.away && G.phys.overlaps(p, s));
        if (!w.mid.on && y < MID - 14 && clear(w.mid)) { w.mid.on = true; w.mid.thin = 3; w.emit('sfx', { name: 'plank', x: 462 }); }
        if (y === TOP && w.mid.on && clear(w.top)) { w.top.on = true; w.top.thin = 3; w.drop(this.deck); this.deck = null; U.still = false; this.state = 'rest'; w.emit('sfx', { name: 'plank', x: 462 }); w.emit('upstairs', {}); }
        return;
      }
      /* nobody got out: haul him up and do it again */
      if (this.feet >= F - 1 && !this.blow && !w.out && !w.mid.on && this.in && !U.shape && U.ground && this.t > 40) { this.state = 'lift'; this.deck = w.solid(420, F, 84, 12, { hung: true, only: 'gus', tag: 'brief' }); U.still = true; w.emit('again', {}); }
    }
    late(w) {
      const U = w.gus, here = !U.away && (this.state === 'lift' || (Math.abs(U.cx - this.x) < (this.in ? 30 : 15) && Math.abs(U.feet - this.feet) < (this.in ? 60 : 8)));
      if (here !== this.in) { this.in = here; this.slop = 30; w.emit('sfx', { name: here ? 'splash' : 'drip', x: this.x }); if (here) this.squeak = 24; w.emit('bathed', { on: here }); }
      if (this.squeak > 0 && --this.squeak === 0) w.emit('sfx', { name: 'duck', x: this.x });
      if (this.in) {
        const k = w.raw.gus & (L | R), a = U.shape === 'ANVIL';
        if (a || !k) { const want = this.x - U.w / 2; U.x = approach(U.x, want, a ? 9 : 1.2); if (a) U.vx = 0; }
        /* an anvil dropped in a bath: the bath jumps, and that does it */
        if (a && U.ground && U.ground.thin && U.age > 3 && !this.hop) { this.hop = true; U.ground = null; U.vy = -5.2; this.slop = 40; w.emit('sfx', { name: 'splash', x: this.x }); }
        if (!a) this.hop = false; this.feet = U.feet; this.vy = 0;
      } else if (this.state !== 'lift' && !this.under(w)) { this.vy = Math.min(this.vy + 0.5, 12); this.feet = Math.min(F, this.feet + this.vy); for (const s of [w.top, w.mid]) if (s.on && this.feet > s.y && this.feet - this.vy <= s.y + 0.1) { this.feet = s.y; this.vy = 0; } if (this.feet === F) { this.vy = 0; w.emit('sfx', { name: 'bath', x: this.x }); } }
      for (const e of w.events) if (e.kind === 'smash') { owe(w, 'floors'); if (e.solid !== w.mid.id) continue; this.blow = BLOW; this.runs++; w.gust.on = true; w.lid.to = 1; w.emit('sfx', { name: 'gust', x: 497 }); w.emit('sfx', { name: 'window', x: 497 }); w.emit('loop', { name: 'wind', level: 0.6 }); w.emit('gusted', {}); break; } else if (e.kind === 'land' && e.who === 'gus' && this.in && e.v > 4) { this.slop = 44; this.squeak = 40; w.emit('sfx', { name: 'splash', x: this.x }); w.emit('sfx', { name: 'bath', x: this.x }); }
      U.unseen = this.in && !U.shape; U.sunk = U.unseen ? 6 : 0;
      /* the people in the beds it goes past */
      [180, 198, 328].forEach((y, i) => { if (this.woke[i]) this.woke[i]++; if (this.was < y && this.feet >= y) this.woke[i] = 1; }); this.was = this.feet;
    }
    draw(r) { G.art2.bath(r, this); }
  }
  /* Hot water, in theory. It does not care to be bumped from below. */
  class Geyser extends G.Prop {
    tick() { if (this.shake > 0) this.shake--; }
    late(w) { if (!this.shake) for (const e of w.events) if (e.kind === 'bonk' && e.who === 'edie' && w.edie.x + w.edie.w > 534) { this.shake = 54; w.emit('sfx', { name: 'clunk', x: this.x }); w.emit('sfx', { name: 'drip', x: this.x }); break; } }
    draw(r) { G.art2.geyser(r, this); }
  }
  /* At every floor a hand, with a cup of tea in it. Two on the way down, if she is quick; coming up again, one at a time. */
  class Tea {
    constructor(o) { Object.assign(this, { x: 420, y: 0, out: 0, full: true, t: 0, layer: 'front', wait: 0 }, o); }
    step(w) {
      const b = w.bath, up = b.state === 'lift'; this.t++; const due = b.feet > this.from && b.feet < this.y + 60 && !w.top.on && !(up && this.spare); if (due) this.wait = up || this.spare ? 2 : 46; else if (up) this.wait = 0; else if (this.wait > 0) this.wait--;
      this.out = approach(this.out, this.wait > 0 ? 1 : 0, 0.14); if (this.full && b.in && b.feet > this.y + 14 && this.out > 0.3) { this.full = false; b.cups++; w.emit('sfx', { name: 'teacup', x: this.x }); }
      if (w.top.on && this.out === 0) this.full = true;
    }
    draw(r) { G.art2.tea(r, this); }
  }

  G.scene({
    id: '2.5', act: 2, title: 'Up and Down', set: 'rooms5', music: 'rooms', board: 'ROOMS TO LET',
    build(w) {
      w.walls(); [w.ground] = w.floor(F, [[30, 930]]);
      w.solid(96, TOP, 324, 12); w.top = w.solid(420, TOP, 84, 12, { skin: 'thin', thin: 3 }); w.solid(504, TOP - 108, 4, 108, { skin: 'none', only: 'gus' });
      w.solid(534, TOP, 40, 12);                           // the shelf for the geyser. It is over her head, so straight up is not good enough: up the middle
      w.solid(96, MID, 324, 12); w.mid = w.solid(420, MID, 84, 12, { skin: 'thin', thin: 3 }); w.grate = w.solid(504, MID, 70, 8, { skin: 'grate', oneway: true });
      w.solid(574, -600, 12, 1024, { skin: 'none' }); w.solid(408, -600, 12, 676, { skin: 'none' });
      for (const s of [w.top, w.mid]) w.add(new Boards({ solid: s }));
      w.gust = { on: false, x: 420, y: -200, w: 154, h: 640, fy: -0.09 }; w.winds.push(w.gust);
      w.lid = w.add(new G.Mover({ x: 420, y: 60, w: 154, h: 8, dx: 0, dy: 0, speed: 0.12, skin: 'none' })); w.lid.draw = function (r) { G.art2.skylight(r, this); }; w.lid.layer = 'back';
      const mv = w.lid.step.bind(w.lid), shut = () => w.lid.at < 0.5 && (w.lid.solid.on || !w.players.some(p => !p.away && G.phys.overlaps(p, w.lid.solid))); w.lid.step = w_ => { mv(w_); w.lid.solid.on = shut(); };
      w.bath = w.add(new Bath()); w.rail = w.add(new G.Prop({ x: 504, y: TOP, draw(r) { G.art2.rail(r, this); } })); w.add(new Geyser({ x: 555, y: TOP, shake: 0 }));
      w.hands = [[168, 236], [240, 364]].map(([from, y], i) => w.add(new Tea({ from, y, spare: i === 1 }))); w.hands.push(w.add(new Tea({ from: 330, y: F - 34, last: true })));
      w.cat = w.add(new Cat({ x: 172, y: MID }));
      w.returnTo = p => (p.id === 'edie' ? { x: 540, feet: MID } : { x: 356, feet: TOP });
      w.edie.place(540, MID, -1); w.gus.place(172, TOP, 1);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, B = w.bath; let floor = 0;
      d.cards('ANVIL', 'FEATHER'); yield 10;
      d.hint('There’s a bath on the landing.', 'It’s his bath night.', 'Gus: walk right, into the bath.');
      yield* over(d, function* () { yield* d.talk([['gus', 'There’s a bath on the landing.', { over: true }], ['edie', 'Get in, then.']]); }, () => U.shape);
      let told = ''; yield () => {
        const now = B.in ? 'in' : told && B.feet > F - 2 && !B.blow && !U.away && U.feet > F - 4 ? 'out' : told;
        if (now !== told) { told = now; if (now === 'in') d.hint('Something has to go down before anything goes up.', 'She needs wind. He makes wind.', 'Edie: stand on the grating. Hold CALL: he drops. Gus: count one, then hold CALL. Edie: steer up the middle.'); else d.hint('It’s still warm.', 'It’s on ropes. It’ll go up again.', 'Gus: get back in the bath.'); }
        /* she has come down with the draught. Back to the grating. */
        if (!E.away && E.ground === w.ground) { if (++floor > 20 && !B.blow) { floor = 0; w.fall(E, 'draught'); } } else floor = 0;
        return !E.away && E.feet < 61 && E.cx > 420;
      };
      w.out = true; E.unseen = true; E.still = true; w.lid.to = 0; d.hint(); d.hush(); d.sfx('flutter', { x: 497 }); d.laugh(0.7); d.clap(0.4);
      yield 44; B.cups = Math.max(B.cups, 3); yield* d.talk([['gus', 'She does a very nice tea.', { mood: 'glad' }]]); d.laugh(0.5); yield 40;
    },
    heard(d, e) {
      const w = d.world; if (e.kind === 'again') d.chat([['gus', 'Again?'], ['edie', 'Again.']]);
      if (e.kind === 'gusted' && w.bath.runs === 1) d.laugh(0.6);
    },
  });

  /* ---- 2.6 The Front Door ---- */
  G.scene({
    id: '2.6', act: 2, title: 'The Front Door', set: 'rooms6', music: 'rooms', board: 'ROOMS TO LET', cut: true,
    build(w) {
      w.walls(); w.floor(F, [[30, 930]]);
      w.solid(268, 148, 368, 10, { skin: 'none', oneway: true }); w.porch = w.solid(366, 304, 128, 10, { skin: 'none', oneway: true });
      w.door = w.add(new G.Prop({ x: 430, y: F, draw(r) { G.art2.frontDoor(r, this); } })); w.cat = w.add(new Cat({ x: 604, y: 148 }));
      w.add({ layer: 'front', step(w_) { if (w_.bill && w_.bill.knit) w_.bill.knit++; }, draw(r) { G.art2.bill(r, r.d, false); } });
      w.edie.place(452, 148, 1); w.gus.place(560, F, -1);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus;
      d.cards(null, null); w.instead = 'quiet'; yield 34; E.pose = 'hide'; U.lookAt = { x: 452, y: 130 };
      /* she has to shout it herself, and he has to own up */
      yield* d.talk([['edie', 'Gus?'], 26]); E.pose = null;
      d.hint('He can’t hear you.', 'Louder.', 'Edie: press CALL.'); yield* d.when('edie', '…GUS?', { mood: 'worry' }); w.cat.up = 96; yield 22;
      d.hint('She’s still up there.', 'Tell her about the door.', 'Gus: press CALL.'); yield* d.when('gus', 'It was OPEN.'); w.instead = null;
      d.hint('That’s everybody out.', 'It’s easier down than up.', 'Edie: drop to the porch, then to the street. Then both stand on the crosses.');
      yield* d.talk([['edie', 'What was?'], ['gus', 'The front door. She’s gone to the theatre.', { mood: 'glad' }]]); d.laugh(0.7); yield 20;
      U.lookAt = null; d.marks(668, 804); yield* d.closing('jar');
      /* she has. She has brought the bill. */
      yield 44; d.regular('landlady'); yield 56; const b = w.bill = { out: 0, up: 0, knit: 0 }, x = 268 + Math.max(0, d.memo.regulars.indexOf('landlady')) * 106;
      for (let i = 0; i < 132; i++) { if (i % 44 === 0) d.sfx('unroll', { x }); b.out = (i + 1) / 132; if (i === 60) d.laugh(0.4); yield 1; } d.sfx('flop', { x }); yield 100;
      /* She gets up to do it. It is that sort of stamp. */
      for (b.up = 1; b.up < 100; b.up++) { if (b.up === 43) { d.sfx('stamp', { x }); d.emit('jolt', { size: 3 }); } if (b.up === 60) d.laugh(0.5); yield 1; }
      d.heckle('landlady', 'I’ll WAIT.', { life: 170 }); yield 34; d.laugh(0.9); yield 44; b.knit = 1; d.emit('loop', { name: 'knit', level: 0.7, x }); yield 110;
      d.sfx('whoosh'); for (let i = 0; i < 14; i++) { b.out = 1 - (i + 1) / 14; yield 1; } yield 40; d.emit('loop', { name: 'knit', level: 0 });
      yield* d.curtainDown();
    },
    after(view, d) { G.art2.bill(view, d, true); },
  });

  G.Rooms = { TOP, MID, Landlady, Cat };
})(globalThis.G = globalThis.G || {});
