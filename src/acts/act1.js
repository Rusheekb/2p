/* act1.js: Call Me a Taxi. A painted street, and the four words' worth of rules everything else is made from. */
(function (G) {
  'use strict';
  const F = G.STAGE.floor;
  const both = (w, f) => w.players.every(p => !p.away && p.ground && f(p));

  /* A cross of old tape. In the dark it has to be found. */
  class Tape extends G.Prop {
    step(w) { this.t++; if (!this.found && w.beams.length && w.sees(this.x, this.y - 4)) { if (++this.seen > 22) { this.found = true; w.emit('found', { x: this.x, y: this.y, who: this.who }); } } }
    draw(r) { G.art1.tape(r, this); }
  }

  /* The lid of a trapdoor, hanging open. */
  class Flap extends G.Prop { draw(r) { G.art1.flap(r, this); } }

  /* ---- 1.1 The Old Joke ---- */
  G.scene({
    id: '1.1', act: 1, title: 'The Old Joke', set: 'street', music: 'street', board: 'CALL ME A TAXI', brisk: 2,
    bill: { title: 'Call Me a Taxi', sub: 'A street. Rain, on strings.' },
    build(w) {
      w.floor(F, [[30, 330], [426, 500], [596, 930]]);
      w.traps = [330, 500].map(x => w.solid(x, F, 96, 40, { skin: 'stage', tag: 'brief' }));
      w.edie.place(62, F, 1); w.gus.place(905, F, -1);
      w.edie.home = { x: 200, feet: F }; w.gus.home = { x: 270, feet: F };
    },
    *play(d, w) {
      const E = w.edie, U = w.gus;
      /* the lit key belongs to whoever is wanted next: the one who steers, or the one who has let go */
      const wanted = (says, is, note) => { const who = is.shape ? is : says; if (d.lit[who.id] || !is.shape && says.call) return; d.dim(); if (is.shape) d.glow(is.id, 'LR', note); else d.glow(says.id, 'C', 'hold'); };
      d.cards(null, null);
      yield* d.number(1, 'Call Me a Taxi', 'A street. Rain, on strings.');
      d.still(true); d.fork(d.walk('gus', 366)); yield* d.walk('edie', 244); yield () => Math.abs(U.cx - 366) < 9;
      w.walls(); d.face(1, -1); yield 24;
      yield* d.talk([['gus', 'Evening, Edie.'], ['edie', 'Evening, Gus.'], 22]);
      d.emit('cough', {}); yield 46;
      yield* d.talk([['gus', 'You’re not dead, then.'], ['edie', 'No. You?'], ['gus', 'No. I drive a taxi.', { mood: 'smug' }], ['edie', 'DO you.']]);
      d.still(false); d.cards('TAXI', null);
      d.glow('edie', 'C', 'hold'); d.speak('gus', 'Go on, then. Call me a taxi.', { life: 400 });
      d.hint('There’s a word on Edie’s card.', 'Edie: HOLD the key under your card.', 'Edie: press and hold the lit key. Keep holding.');
      yield () => U.shape;
      d.dim(); d.hint(); d.hush(); d.speak('edie', 'You’re a TAXI!', { big: true, mood: 'glad', life: 150 });
      d.fork(function* () { yield G.beat('You’re a TAXI!'); d.emit('rimshot', {}); d.laugh(0.95, G.CYMBAL); yield 150; d.heckle('hatman', 'I don’t get it.', { life: 130 }); });

      /* she holds it; he drives it. What he drives while they are still laughing counts too */
      let far = 0, since = 0;
      yield d.until(() => {
        if (++since === 84) { d.glow('gus', 'LR', 'drive'); d.hint('He’s a taxi for as long as she says so.', 'Edie: hold CALL. Gus: drive about.', 'Edie: hold CALL. Gus: hold left or right.'); }
        if (since > 84) wanted(E, U, 'drive'); if (U.shape) far += Math.abs(U.vx); return far > 200 && since > 110;
      }, 60 * 25);
      d.dim(); if (U.shape) d.glow('edie', 'C', 'let go');
      yield d.until(() => !U.shape && !E.call, 60 * 12);
      d.dim(); d.hint(); yield 14;
      yield* d.talk([['gus', 'It got a laugh.', { mood: 'glad' }], ['edie', 'It’s had practice.']]);

      /* the council */
      yield d.until(() => !w.traps.some(t => w.on(t).length), 220);
      for (const t of w.traps) { w.drop(t); w.add(new Flap({ x: t.x, y: F, w: t.w })); w.emit('puff', { x: t.x + 48, y: F, n: 9 }); }
      d.sfx('trap'); w.add(new G.Sign({ x: 464, y: 142, text: 'ROAD UP', stay: 170 })); yield 26;
      yield* d.talk([['gus', 'That’s new.'], ['edie', 'That’s the council.']]);
      const right = U.cx < 500, goal = right ? { e: 648, g: 794, in: p => p.x > 597 } : { e: 142, g: 290, in: p => p.x + p.w < 329 };
      w.goal = goal;
      d.hint(`${right ? 'Over there.' : 'Back over there.'} He can’t jump it. Cabs can roll over it.`, 'Hold the word ALL the way across.', 'Edie: hold CALL. Gus: drive over both holes. Edie: don’t let go till he’s across.');
      let slow = 0, his = false; yield () => {
        if (!his && goal.in(U) && U.ground && !U.shape) { his = true; if (!goal.in(E)) d.hint('He’s over. Now her.', 'She can jump what he can’t.', `Edie: run ${right ? 'right' : 'left'} and jump (W) over each hole.`); }
        if (++slow === 60 * 16 && !his) d.chat([['gus', 'I can’t jump that.'], ['edie', 'You could be something longer.']]);
        return both(w, goal.in);
      };
      d.hint(); yield 30;

      /* lights out: his turn to call */
      w.add(new Tape({ x: goal.e, y: F, who: 'edie', seen: 0 })); w.add(new Tape({ x: goal.g, y: F, who: 'gus', seen: 0 }));
      d.light.darkTo = 0.94; d.light.footTo = 0.1; d.sfx('fuse'); yield 62;
      d.cards('TAXI', 'LAMP');
      d.speak('edie', 'Bit dark.', { life: 260 }); yield 40; d.glow('gus', 'C', 'hold');
      d.hint('Gus has a word now, too.', 'Gus: HOLD the key under your card.', 'Gus: hold CALL. Edie: lean the light with your left and right keys.');
      yield () => E.shape === 'LAMP';
      d.dim(); d.hush(); d.speak('gus', 'You’re a LAMP!', { big: true, mood: 'glad', life: 130 }); d.laugh(0.6, 'You’re a LAMP!'); yield 42;
      d.glow('edie', 'LR', 'lean the light');
      const tapes = w.things.filter(t => t instanceof Tape);
      yield () => { wanted(U, E, 'lean the light'); return tapes.every(t => t.found); };
      d.dim(); d.hint(); yield 26;
      yield* d.talk([['gus', 'Those are our marks.'], ['edie', 'They never swept up.']]);
      d.light.darkTo = 0; d.light.footTo = 1; for (const t of tapes) t.gone = true;
      d.marks(goal.e, goal.g);
      yield* d.closing('road');
    },
    heard(d, e) {
      const w = d.world; if (e.kind === 'jump' && e.who === 'gus' && !w.hopped && !d.sheet) { w.hopped = true; d.chat([['edie', 'Jump, then.', { life: 62 }], ['gus', 'That WAS a jump.', { mood: 'smug' }]]); }
    },
  });

  /* ---- 1.2 Bit Dark ---- */
  G.scene({
    id: '1.2', act: 1, title: 'Bit Dark', set: 'street', dark: 0.95, foot: 0.08, music: 'street',
    build(w) {
      w.floor(F, [[30, 236], [622, 930]]); w.walls();
      for (const x of [236, 284, 428, 476]) w.solid(x, F, 48, 9, { glow: true, on: false, skin: 'board' });
      w.edie.place(136, F, 1); w.gus.place(188, F, 1);
      w.returnTo = p => (p.id === 'edie' && w.gus.x > 624 ? null : { x: p.id === 'gus' ? 188 : 136, feet: F });          // the hole is the way back to him
    },
    heard(d, e) {
      const w = d.world; if (e.kind === 'beeps' && !w.breath) { w.breath = true; d.chat([64, ['gus', 'We can’t both talk.'], ['edie', 'We can. Just not in the same breath.']]); }
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, over = p => p.x > 624;
      d.cards('TAXI', 'LAMP'); yield 30;
      yield* d.talk([['edie', 'I can’t see the street.'], ['gus', 'There isn’t one. Not till you look.']]);
      const plan = () => d.hint('Someone small ought to ride on top.', 'On the roof: a LAMP. Underneath: a TAXI. Not in the same breath.', 'Edie: stand on his hat and hold CALL. Gus: wait a second, then hold CALL. Lean right, drive right, nobody let go.'); plan();
      let said = 0, alone = false, asked = false, held = 0;
      yield () => {
        /* a quick pair can blink her across by herself. That is half of them */
        const by = over(E) && !E.away && E.ground && !over(U);
        if (by && !alone) { alone = true; d.hint('Half of them is over there.', 'Down the hole is the quick way back.', 'Edie: jump down the hole. You come up beside him. Then stand on his hat and hold CALL.'); if (!asked) { asked = true; d.chat([['gus', 'What’s it like over there?'], ['edie', 'Dark.'], ['gus', 'Same here.']]); } } else if (alone && !over(E) && E.ground) { alone = false; plan(); }
        /* both words held, and nothing moves: some keyboards lose the third key. This is the first scene that needs it */
        held = E.shape === 'LAMP' && U.shape === 'TAXI' && Math.abs(U.vx) < 0.2 && Math.abs(E.lean) < 0.1 && G.input && G.input.keysOnly() ? held + 1 : 0;
        if (held === 300) d.pop('Pressing, and nothing moves? Some keyboards lose keys. Press ESC, then Settings, and turn on “press-on, press-off”.', 520);
        if (E.shape === 'LAMP' && U.shape === 'TAXI' && E.ground === U) {
          if (!said) { said = 1; d.chat([['edie', 'Then drive where I’m looking.'], ['gus', 'Where are we going?'], ['edie', 'Left a bit.'], ['gus', 'There IS no left.'], ['edie', 'Then don’t.']]); }
        }
        return both(w, over);
      };
      d.hint(); yield 24; yield () => !d.jobs.some(j => j.chat);              // let them finish it on the far side
      d.marks(652, 796); yield* d.closing('bird');
    },
  });

  /* ---- 1.3 Leap in the Dark ---- */
  G.scene({
    id: '1.3', act: 1, title: 'Leap in the Dark', set: 'street', dark: 0.95, foot: 0.08, music: 'street',
    build(w) {
      w.floor(F, [[30, 240], [630, 930]]); w.walls();
      w.boards = [0, 1, 2, 3, 4].map(i => w.solid(252 + i * 78, 306 - i * 24, 54, 9, { glow: true, on: false, skin: 'board', hung: true }));
      w.lift = w.add(new G.Mover({ x: 182, y: F - 6, w: 56, h: 6, dy: -80, speed: 0.022, skin: 'iron', tag: 'lift', opts: { hung: true } }));
      w.rope = w.add(new G.Tassel({ x: 140, y: F - 108, on(w_, pull, held) { w_.lift.to = held ? 1 : 0; } }));
      w.lever = w.add(new G.Switch({ x: 742, y: F - 58, w: 26, h: 36, lamp: true, hit(w_) { w_.lit = true; } }));
      w.edie.place(166, F, 1); w.gus.place(128, F, 1);          // where he stands, he can reach it
    },
    /* She has no word of her own in this one, and is told so the first time she tries. */
    heard(d, e) {
      const w = d.world; if (e.kind === 'dots' && e.who === 'edie' && !d.dotted && !d.sheet && !d.gag) { d.dotted = true; d.chat([['gus', 'I’ll do the talking.', { mood: 'smug' }]]); }
      /* the plan, once it has gone wrong */
      if (e.kind === 'fall' && e.who === 'edie' && !w.lit && !w.missed) { w.missed = true; d.chat([20, ['edie', 'When you let go, I jump.'], ['gus', 'And then?'], ['edie', 'Then say it again. Quickly.']]); }
    },
    *play(d, w) {
      d.cards(null, 'LAMP'); yield 30;
      yield* d.talk([['edie', 'I’ll go. You’d fall through.'], ['gus', 'I have never fallen through anything.', { mood: 'smug' }]]);
      d.emit('cough', {}); yield 34;
      d.hint('There’s a rope only he can reach. She could stand on the plate.', 'Light. Look. Let go. Jump. LIGHT.', 'Gus: hold ↑ under the rope while Edie rides the plate. Then hold CALL so she sees a board. Let go: she has one second. Call again while she’s in the air.');
      yield () => w.lit;
      d.hint(); d.hush(); d.light.darkTo = 0; d.light.footTo = 1; d.sfx('mains'); d.laugh(0.4, 16);
      for (const b of w.boards) { b.glow = false; b.on = true; b.skin = 'lit'; }
      w.lamplit = true; yield 30;
      /* the boards come down on their strings and make a road */
      d.fork(function* () { while (w.boards.some(b => b.y < F - 0.1)) { for (const b of w.boards) if (b.y < F) w.moveSolid(b, 0, Math.min(F - b.y, 2.6)); yield 1; } d.sfx('clunk'); for (const b of w.boards) b.hung = false; });
      yield* d.talk([['gus', 'Ooh.', { mood: 'glad' }], ['edie', 'Council.']]);
      d.hint('It’s a road now. Even he can use it.', 'Everybody to the right.', 'Both walk to the far right.');
      yield () => both(w, p => p.x > 632);
      d.hint(); d.marks(660, 798); yield* d.closing('shot');
    },
  });

  /* ---- 1.4 Let Go ---- */
  G.scene({
    id: '1.4', act: 1, title: 'Let Go', set: 'street', music: 'street',
    build(w) {
      w.floor(F, [[30, 458]]); w.walls(); w.ramp(238, F, 458, F - 92, { skin: 'wood' });
      w.bank = w.solid(634, F - 40, 296, 90, { skin: 'brick' });          // a hand's breadth further than any cab can jump
      w.edie.place(206, F, 1); w.gus.place(150, F, 1);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, over = p => p.x > 590 && p.feet < F - 30;         // with one heel over the edge is over, too
      d.cards('TAXI', null); yield 24;
      yield* d.talk([['gus', 'That’s a ramp.'], ['edie', 'That’s a hole.']]);
      d.hint('It isn’t the cab that has to land.', 'Flat out up the ramp. Then she lets go.', 'Gus: start at the far left and drive flat out. Edie: hold CALL until the very top of the ramp, then let go.');
      let his = false; yield () => { if (!his && over(U) && U.ground && !over(E)) { his = true; d.hint('He’s over. Now her.', 'She doesn’t need a taxi for that.', 'Edie: run up the ramp and jump (W) at the top.'); } return both(w, over); };
      d.hint(); d.hush(); yield 20;
      yield* d.talk([['gus', 'You let go.'], ['edie', w.sank > 1 ? 'I said I would.' : 'You flew.']]);
      d.marks(660, 798, F - 40, F - 40); yield* d.closing('dear');
    },
    heard(d, e) {
      const w = d.world; if (e.kind === 'land' && e.who === 'gus' && !w.flew && w.gus.cx > 638) { w.flew = true; d.laugh(0.6); d.clap(0.5); }
      /* What went wrong, once it has: first the reason, and the time after that the answer. */
      if (e.kind === 'fall' && e.who === 'gus' && e.as === 'TAXI' && !w.flew && !d.gag) {
        w.sank = (w.sank || 0) + 1;
        if (w.sank === 1) d.chat([20, ['gus', 'I’m too heavy.'], ['edie', 'The CAB’S too heavy. You’re just tall.']]);
        if (w.sank === 2) d.chat([20, ['gus', 'Don’t let go.'], ['edie', 'At the top, I’m letting go.'], ['gus', 'Say when.'], ['edie', 'You’ll know when.']]);
      }
    },
  });

  /* A cat, or one arm of it. It blocks the tunnel until somebody honks. */
  class Paw {
    constructor(o) { Object.assign(this, { x: 0, out: 0, state: 'in', t: 0, layer: 'mid' }, o); }
    enter(w) { this.solid = w.solid(this.x - 13, F - 29, 26, 29, { skin: 'none', tag: 'paw', on: false }); }
    step(w) {
      const p = w.edie, d = this.x - p.cx; this.t++;
      if (this.state === 'in' && d > 0 && d < 118 && p.feet > F - 8) { this.state = 'out'; this.t = 0; w.emit('paw', { x: this.x, out: true }); }
      if (this.state === 'scared' && this.t > 300) this.state = 'in';
      const to = this.state === 'out' ? 1 : 0; this.out = G.util.approach(this.out, to, 0.09);
      if (this.out >= 0.5 && !this.solid.on && !G.phys.overlaps(p, this.solid)) this.solid.on = true; else if (this.out < 0.5) this.solid.on = false;
      if (this.state === 'out' && d < -20) { this.state = 'in'; }
    }
    late(w) { if (this.state !== 'out') return; for (const e of w.events) if (e.kind === 'honk' && Math.abs(w[e.who].cx - this.x) < 170) { this.state = 'scared'; this.t = 0; w.emit('paw', { x: this.x, out: false }); w.pawed = true; } }
    draw(r) { G.art1.paw(r, this); }
  }

  /* ---- 1.5 The Cat Flap ---- */
  G.scene({
    id: '1.5', act: 1, title: 'The Cat Flap', set: 'passage', music: 'street',
    build(w) {
      const UP = F - 72, TOP = F - 30;       // the carpet, and the roof of the tunnel under it
      w.floor(F, [[30, 930]]); w.walls();
      w.solid(30, UP, 170, 10, { skin: 'board' });
      for (const [x0, x1] of [[200, 252], [324, 402], [474, 548]]) w.solid(x0, UP, x1 - x0, TOP - UP, { skin: 'velvet', hush: true });
      w.grates = [[252, 324], [402, 474], [548, 632]].map(([x0, x1]) => w.solid(x0, UP, x1 - x0, TOP - UP, { skin: 'grate' }));
      w.paw = w.add(new Paw({ x: 512 }));
      w.gate = w.add(new G.Mover({ x: 620, y: UP - 118, w: 12, h: 118, dy: -116, speed: 0.035, skin: 'none', tag: 'door' })); w.gate.draw = function (r) { G.art1.door(r, this); };
      w.mat = w.add(new G.Plate({ x: 682, w: 50, need: 1, press(w_) { w_.gate.to = 1; w_.opened = true; w_.flap = w_.solid(600, F - 30, 12, 30, { skin: 'grate' }); } }));          // and the flap shuts behind her
      w.edie.place(150, F, 1); w.gus.place(136, UP, 1); w.gus.home = { x: 136, feet: UP };
    },
    *play(d, w) {
      const E = w.edie;
      d.cards(null, 'TAXI'); yield 30;
      yield* d.talk([['gus', 'I’ll never fit through that.'], ['edie', 'Nobody asked you. Call ME a taxi.']]);
      d.glow('gus', 'C', 'hold');
      d.hint('Gus has the taxi this time.', 'Gus: hold CALL. Edie: drive through the flap.', 'Gus: hold CALL. Edie: hold right.');
      yield () => E.shape === 'TAXI';
      d.dim(); d.hush(); d.speak('gus', 'You’re a TAXI!', { big: true, mood: 'glad', life: 120 }); d.laugh(0.6, 'You’re a TAXI!'); yield 84;
      d.chat([['gus', 'Aw.', { mood: 'glad' }], ['edie', 'Don’t say “aw”.']]);
      d.hint('Carpet swallows words.', 'Bare boards don’t. Nor do gratings.', 'Gus: hold CALL on the bare boards until she has rolled in. Let go, walk on to a grating, and call again. Then the next grating. Edie: roll while you can hear him. Honk (W) at the paw.');
      let hushed = false;
      yield () => {
        if (!hushed && E.stuck && E.cx > 205) { hushed = true; d.chat([['edie', 'I can’t HEAR you through the carpet!']]); }
        if (w.paw.state === 'out' && !w.catted && !d.jobs.some(j => j.chat)) { w.catted = true; d.chat([['edie', 'There’s a cat.'], ['gus', 'What sort?'], ['edie', 'One arm of it.']]); }
        return w.opened;
      };
      d.sfx('bolt'); d.laugh(0.3, 20);
      d.hint('That was his door.', 'He can walk through now.', 'Gus: walk right, through the door.');
      yield () => both(w, p => p.x > 634 && p.feet > F - 4);
      d.hint(); d.marks(662, 798); yield* d.closing('pyjamas');

      /* the Tall Hat gets one, a scene late. Not the taxi. He never gets the taxi. */
      yield 60; d.heckle('hatman', '…HA! DEER!', { life: 170, mood: 'laugh' }); d.sfx('hat'); yield 40; d.laugh(0.8); yield 96; d.regular('hatman'); yield 40;
      yield* d.curtainDown();
      yield* d.card('notice', G.notice1(d), 110);
    },
  });

  /* What the paper said. Made from what really happened. */
  G.notice1 = d => {
    const s = d.world.stats, n = G.times, f = s.falls;
    const bits = [];
    bits.push(f.gus ? `Mr Bolster fell down a hole ${n(f.gus)} and says that ${f.gus > 1 ? 'each of them' : 'it'} was a jump.` : 'Mr Bolster did not fall down a single hole, and looked almost sorry.');
    bits.push(f.edie ? `Miss Tuck fell down ${f.edie === 1 ? 'one' : n(f.edie)} and says nothing.` : 'Miss Tuck did not fall at all, and mentioned it.');
    bits.push(s.beeps ? `They spoke at the same time ${n(s.beeps)}.` : 'They never once spoke at the same time, which is either timing or manners.');
    if (f.gus + f.edie > 2) bits.push('The council has been informed.');
    bits.push('It is the same joke as it ever was. One gentleman is still thinking about it.');
    return { title: 'TUCK AND BOLSTER: STILL THERE', text: bits.join(' ') };
  };
  G.Tape = Tape;
})(globalThis.G = globalThis.G || {});
