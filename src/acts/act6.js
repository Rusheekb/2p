/* act6.js: The Dummy. The night it stopped being funny, and the same thing again, thirteen years on. */
(function (G) {
  'use strict';
  const { L, R, J, B, C } = G.BTN, { approach, clamp } = G.util, F = G.STAGE.floor;
  const CHAIR = 552, SEAT = 34, DOOR = 822;

  /* The word he forgot. It is in her hand, and she has been told not to say it. */
  G.word('FLYING', { mum: true, how: 'stand', does: '', tint: 'wine', gus: { w: 34, h: 84, g: 0.6, max: 13, weight: 2, wind: 0 }, edie: { w: 22, h: 52, g: 0.6, max: 13, weight: 1, wind: 0 } });
  /* The only word in the evening that takes the keys away from whoever it lands on. */
  G.word('DUMMY', { how: 'sitting', does: '', tint: 'wine', gus: { w: 44, h: 122, g: 0.6, max: 13, weight: 2, wind: 0 }, edie: { w: 22, h: 52, g: 0.6, max: 13, weight: 1, wind: 0 } });
  G.Player.prototype.sitting = function (pad) { this.vx = 0; this.glance = approach(this.glance || 0, (pad & R ? 1 : 0) - (pad & L ? 1 : 0), 0.09); this.fallBy(0.6, 13); };

  const SAYS = ['Gottle o’ geer!', 'Who’s a silly boy?', 'Call me a…', 'Call me a… call me a…', 'Call me a… call me a… call me a…'];

  /* Her hand, up the back of his coat. While she holds the word, her keys are his. */
  class Arm {
    constructor(o) { Object.assign(this, { layer: 'back', jaw: 0, flap: 0, turn: 0, taps: 0, held: 0 }, o); }
    step(w) {
      const d = w.director, e = w.edie, g = w.gus, on = g.shape === 'DUMMY';
      if (w.show) w.show.t++; if (w.box) { w.box.t++; if (w.box.lost && !w.box.lostT) w.box.lostT = w.box.t; }
      if (on !== !!this.on) { this.on = on; if (!this.keep) e.still = on; e.mayCall = true; if (on && Math.abs(g.cx - CHAIR) < 44) { g.x = CHAIR - g.w / 2; g.face = -1; } }
      if (this.flap > 0) this.flap--;
      this.jaw = approach(this.jaw, on && this.flap > 0 ? 0.5 + 0.5 * G.util.sin(this.flap * 0.62) : 0, 0.34);
      if (!on) { this.turn = approach(this.turn, 0, 0.1); return; }
      this.held++; this.turn = approach(this.turn, (d.held('edie', R) ? 1 : 0) - (d.held('edie', L) ? 1 : 0), 0.12);
      if (d.hit('edie', J) && this.flap < 16) {
        const text = SAYS[Math.min(this.taps, SAYS.length - 1)]; this.taps++; this.flap = 26 + text.length;
        d.lines = d.lines.filter(n => n.who !== 'edie'); d.speak('edie', text, { life: 96, at: () => ({ x: g.cx - 6, y: g.feet - g.h - 34 }) }); d.sfx('dummy', { n: this.taps });
        if (this.tap) this.tap(this.taps);
      }
    }
  }
  /* The way out, with a clock over it. `open` is how far, 0 to 1. */
  class Exit extends G.Prop {
    constructor(o) { super(Object.assign({ x: DOOR, y: F, open: 0, to: 0, lit: 0, litTo: 0, layer: 'back', hour: 11 }, o)); }
    step() { this.t++; this.open = approach(this.open, this.to, 0.045); this.lit = approach(this.lit, this.litTo, 0.02); }
    draw(r) { G.art6.exit(r, this); }
    glow(r) { G.art6.exitGlow(r, this); }
    light() { const n = Math.max(this.lit, this.open * 2.4); return n > 0.02 ? [{ x: this.x, y: F - 118, r: 78, k: this.lit * 0.85, tint: 'rgba(255,214,130,A)' }, { x: this.x, y: F - 40, r: 110, k: Math.min(1, this.open * 3), tint: 'rgba(255,236,190,A)' }] : null; }
  }
  const chair = w => { const c = w.add(new G.Prop({ x: CHAIR, y: F, layer: 'back' })); c.draw = r => G.art6.chair(r, c); return c; };
  /* One light, and it is on him. */
  const spot = w => { const s = w.add(new G.Prop({ on: 0, to: 0 })); s.tick = () => { s.on = approach(s.on, s.to, 0.02); }; s.light = r => { const q = r.pos(w.gus); return s.on > 0 && !w.gus.unseen ? { x: q.x, y: q.y - 46, r: 112, k: s.on, tint: 'rgba(255,248,230,A)' } : null; }; return s; };

  /* The last thing left on in an empty theatre. It rolls in from x0 to x1. */
  const ghost = (x0, x1) => {
    const o = new G.Prop({ x: x0, y: F - 2, layer: 'back' }); o.tick = () => { o.x = x1 === undefined ? x0 : x0 + (x1 - x0) * G.util.ease.out(clamp(o.t / 110, 0, 1)); };
    o.draw = r => { G.art6.ghost(r, o.x, o.y, 0); if (x1 !== undefined) G.art6.push(r, o); }; o.glow = r => G.art6.ghost(r, o.x, o.y, 1); o.light = () => [{ x: o.x, y: o.y - 113, r: 430, k: 0.8, tint: 'rgba(255,236,190,A)' }, { x: o.x, y: o.y - 90, r: 230, k: 0.35 }]; return o;
  };

  /* The jokes this pair timed best, or three good ones. */
  G.bestGags = memo => {
    const t = memo.timed || {}, order = Object.keys(G.GAGS).filter(n => !['school', 'ships', 'dish'].includes(n)), rank = n => (t[n] === 'perfect' ? 0 : t[n] === 'late' ? 1 : t[n] ? 2 : 3);
    const like = { shot: 1, cheese: 2, fish: 3 }; return order.sort((a, b) => rank(a) - rank(b) || (like[a] || 9) - (like[b] || 9)).slice(0, 3);
  };

  /* How it used to go. Nobody could put a foot wrong. */
  function* quick(d, w, name) {
    const g = G.GAGS[name], a = g.a, b = a === 'edie' ? 'gus' : 'edie', any = () => d.hit(a, C) || d.hit(b, C);
    d.gag = { name, a, b, state: 'first', t: 0 }; d.glow(a, 'C'); yield 4; yield any; d.dim();
    w[b].guise = g.one; w[b].guiseT = d.tick; d.speak(a, g.first, { life: 900, big: true, up: 40 }); d.emit('turn', { who: b, word: g.one, gag: true });
    let early = false, n = 0; yield () => { if (d.hit(b, C)) early = true; return ++n >= 16; };
    d.glow(b, 'C'); d.gag.state = 'second'; if (!early) yield any; d.dim();
    d.lines = d.lines.filter(x => x.who !== a); w[a].guise = g.two; w[a].guiseT = d.tick; d.speak(b, g.second, { life: 130, big: true, up: 16 }); d.emit('turn', { who: a, word: g.two, gag: true });
    d.gag.state = 'done'; d.gag.t = 0; const long = g.long || 138, FAST = 1.45, drum = Math.round(G.beat(g.second) / FAST); let t = 0;
    for (let i = FAST; i < long; i += FAST) {
      d.gag.t = i; t++; if (t === drum) d.emit('rimshot', {}); if (t === drum + 10) { d.laugh(1); d.clap(1); }
      for (const [at, sound, who] of g.cues || []) if (at > i - FAST && at <= i) d.sfx(sound, { who }); yield 1;
    }
    for (const p of w.players) p.guise = null; d.gag = null; d.hush();
  }

  /* ---- 6.1 Then ---- */
  G.scene({
    id: '6.1', act: 6, title: 'Then', set: 'bignight', music: 'bignight', board: 'THE DUMMY', then: true,
    bill: { title: 'The Dummy', sub: 'As performed here, thirteen years ago tonight.' },
    build(w) {
      w.floor(F, [[30, 930]]); w.walls(); chair(w);
      w.edie.place(410, F, 1); w.gus.place(CHAIR, F, -1);
      w.spot = spot(w); w.door = w.add(new Exit()); w.arm = w.add(new Arm());
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, A = w.arm;
      d.cards(null, null); d.still(true);
      yield* d.number(6, 'The Dummy', 'As performed here, thirteen years ago tonight.');
      d.clap(1); yield 50; d.speak('edie', 'Evening!', { mood: 'glad', life: 80 }); yield 26; d.speak('gus', 'EVENING!', { mood: 'glad', life: 80 }); d.laugh(0.7, 22); yield 60;
      d.hint('They were very good.', 'Whichever key is lit.', 'Whoever’s CALL key is lit: press it.');
      for (const n of G.bestGags(d.memo)) { yield* quick(d, w, n); yield 8; }
      d.hint(); E.mood = 'glad'; d.clap(0.8); yield 40;

      /* the big finish */
      d.emit('drumroll', {}); d.band('bignight', { level: 0.5 }); d.speak('gus', 'And NOW!', { big: true, mood: 'glad', life: 90 }); U.pose = 'proud'; yield 84;
      U.pose = 'offer'; d.speak('gus', 'Call me a…', { big: true, mood: 'glad', life: 100 }); yield 52;
      d.house.lean = 1; d.emit('vamp', { on: true }); yield 60;
      d.cards('FLYING', null); w.show = { t: 0 }; U.mood = 'plain'; U.pose = null; yield 46;
      d.glow('edie', 'C'); d.hint('She knows the word. Her card says not to tell.', 'Edie: try saying it.', 'Edie: press the key under your card.');
      let n = 0, idle = 0, asked = 0; w.box = { t: 0, page: 0, up: 0 };                     // Miss Cue, looking for the place
      const giggle = s => { d.house.lean = 0.4; d.fork(function* () { yield 24; d.laugh(s); d.emit('giggle', { size: s }); }); };
      const again = () => { asked = 90; d.lines = d.lines.filter(x => x.who !== 'gus'); d.speak('gus', 'Call me a…', { life: 84, mood: 'worry' }); };
      yield () => {
        idle++; if (asked) asked--;
        if (d.hit('edie', C)) { n++; d.speak('edie', '…', { life: 62, mood: 'worry' }); giggle([0.1, 0.24, 0.34][Math.min(n, 3) - 1]); idle = Math.min(idle, 60); }
        if (!asked && (d.hit('gus', C) || idle % 420 === 419)) { again(); if (idle > 60) giggle(0.12); }
        return (n >= 2 && idle > 130) || idle > 60 * 26;
      };
      d.dim(); d.hint(); d.emit('vamp', { on: false }); d.emit('silence', {}); d.house.lean = 0; U.mood = 'worry'; w.box.lost = true; yield 180;
      d.speak('gus', 'Call me a…', { life: 130, mood: 'sad' }); yield 70; giggle(0.34); yield 34;

      /* another word, on the floor */
      const card = w.add(new G.Card({ x: 236, word: 'DUMMY', only: 'edie', idle: 1 })); w.floorCard = card; d.sfx('card-lit'); w.add(new G.Hands({ spot: (w_, p) => (Math.abs(p.cx - card.x) < 46 ? { x: p.cx + 44 } : null) }));
      E.still = false; E.mayCall = false; U.still = true; w.waiting = true; const dropped = d.tick;
      d.hint('There’s another card.', 'Edie’s hands are full. She could put one down.', 'Edie: walk to the card on the left, bow (S) to put yours down, and you’ll pick the other one up.');
      d.fork(function* () { for (let q = 0; !card.gone; q++) { d.lit.edie = E.card === 'FLYING' && Math.abs(E.cx - card.x) < 42 ? { key: 'B', note: 'put it down' } : null; if (q > 200 && q % 300 === 0) { d.speak('gus', 'Call me a…', { life: 90, mood: 'worry' }); giggle(0.2); } yield 1; } });
      yield () => E.card === 'DUMMY';
      w.waiting = false; d.dim(); d.hint('It’s a word. It’ll do.', 'Edie has a card that works.', 'Edie: hold CALL.'); d.glow('edie', 'C', 'hold');
      w.show = null; yield () => U.shape === 'DUMMY'; d.memo.held = d.tick - dropped > 60 * 25;          // she put it off for as long as she could

      /* and it brings the house down */
      d.dim(); d.hush(); E.face = 1; d.speak('edie', 'You’re a DUMMY!', { big: true, mood: 'glad', life: 100 }); yield 26; d.emit('rimshot', {}); yield G.CYMBAL; d.laugh(1); d.clap(0.7); d.band('bignight', { level: 1, speed: 1.1 }); yield 60;
      let left = 1200, last = 0; A.tap = k => { last = k; d.fork(function* () { yield 24; d.laugh(Math.min(1, 0.55 + k * 0.1)); if (k > 3) d.clap(0.5 + k * 0.08); }); if (k > 1 && d.lit.edie && d.lit.edie.key === 'J') d.dim(); };
      d.hint('Her hand’s up his back.', 'Edie: hold CALL, and work him.', 'Edie: hold CALL and tap jump. Left and right turn his head.');
      yield () => {
        left--; if (!U.shape && left % 200 === 0) { d.speak('gus', 'Call me a…', { life: 80, mood: 'sad' }); giggle(0.3); }
        if (!U.shape && !(d.lit.edie && d.lit.edie.key === 'C')) d.glow('edie', 'C', 'hold'); else if (U.shape && last < 2 && !(d.lit.edie && d.lit.edie.key === 'J')) d.glow('edie', 'J', 'his mouth'); else if (U.shape && last > 1 && d.lit.edie) d.dim();
        return last >= 6 || left <= 0;
      };

      /* the lights go to him */
      A.tap = null; d.dim(); d.hint(); yield 50; d.emit('muffle', { to: 1 }); d.light.darkTo = 0.95; d.light.footTo = 0.12; w.spot.to = 1; d.laugh(1); yield 60;
      E.card = null; A.keep = true; E.still = true; E.mayCall = false; d.hush(); d.band(null); U.mood = 'sad'; U.pose = null; yield 60; d.laugh(0.5); yield 50;
      w.door.litTo = 1; d.sfx('exit-lit'); yield 46; U.still = false; U.slow = 60; w.free = true;
      U.steer = p => { const k = d.held('gus', R) ? R : d.held('gus', L) ? L : 0; if (p.slow > 0) { if (k) { p.slow--; p.vx = clamp(p.vx, -1.5, 1.5); } } return k; };
      d.hint('One thing is lit.', 'The way out.', 'Gus: walk to the right.');
      yield () => U.cx > 706; d.hint();
      E.face = 1; d.speak('edie', 'Gus?', { life: 70, mood: 'worry' }); yield () => U.cx > 768;
      w.door.to = 1; d.sfx('door', { open: true }); d.speak('edie', '…It got a laugh.', { life: 150, mood: 'sad' }); U.steer = p => (p.cx < DOOR - 2 ? R : 0); yield () => U.cx > DOOR - 6; U.steer = 0; yield 16;
      U.unseen = true; w.door.to = 0; d.sfx('door', { open: false }); yield 80; yield* d.black(70); d.emit('muffle', { to: 0 }); yield 30;
    },
    after(view, d) { G.art6.after(view, d); },
  });

  /* ---- 6.2 Tonight ---- */
  G.scene({
    id: '6.2', act: 6, title: 'Tonight', set: 'tonight', music: null, board: 'THE DUMMY', cut: true,
    build(w) {
      w.floor(F, [[30, 930]]); w.walls(); chair(w); w.edie.place(420, F, 1); w.gus.place(CHAIR, F, -1);
      w.door = w.add(new Exit({ open: 0.14, to: 0.14, hour: 10 })); w.arm = w.add(new Arm());
      w.hands = w.add(new G.Hands({ spot: (w_, p) => (p.id !== 'edie' ? null : Math.abs(p.cx - CHAIR) < 84 ? { x: CHAIR, feet: F - SEAT + 4, falls: false, only: 'nobody', draw: r => G.art6.faceDown(r, CHAIR, F - SEAT) } : { x: p.cx + p.face * 4, only: 'nobody', draw(r) { G.art6.faceDown(r, this.x, F); } }), laid(w_) { w_.put = true; } }));
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, A = w.arm;
      d.curtain = d.curtainTo = 0; d.cards('DUMMY', null); d.still(true); yield 60; yield* d.curtainUp(); d.clap(0.4); yield 70;
      d.heckle('hatman', 'Do the DUMMY!', { life: 130, mood: 'glad' }); d.laugh(0.25, 'Do the DUMMY!'); yield 170; d.heckle('hatman', '…It was always my favourite.', { life: 150 }); yield 60; d.still(false);
      d.hint('It isn’t getting any funnier.', 'She could put it down.', 'Edie: bow (S) by the chair to put the card down. Then Gus: sit beside her (↓).');
      const size = [1, 0.6, 0.3, 0.08]; let k = 0;
      A.tap = () => { const s = size[k++]; if (s) { d.laugh(s, 30); d.house.lean = 0; } else if (k === 5) d.fork(function* () { yield 70; d.emit('cough', {}); }); if (k === 7) d.ask(); };
      yield () => {
        if (U.shape && k < 1 && !d.lit.edie) d.glow('edie', 'J', 'his mouth'); else if ((!U.shape || k) && d.lit.edie) d.dim();
        if (!w.shutIt && U.cx > DOOR - 34 && !U.shape) { w.shutIt = true; w.door.to = 0; d.sfx('door', { open: false }); }
        return w.put;
      };

      /* nobody laughs at this bit */
      d.dim(); d.hint(); d.hush(); d.sfx('card-down'); d.cards(null, null); A.keep = true; yield 50;
      E.still = false; yield* d.walk('edie', 326); E.face = 1; E.still = true; w.sat = { edie: 0, gus: 0 }; E.unseen = true; E.sunk = 24; d.sfx('sit'); yield 40;
      d.hint('There’s room for two.', 'He could sit down.', 'Gus: walk over to her and press ↓.');
      yield () => {
        if (!w.shutIt && U.cx > DOOR - 34) { w.shutIt = true; w.door.to = 0; d.sfx('door', { open: false }); }
        const near = Math.abs(U.cx - 386) < 70; d.lit.gus = near ? { key: 'B', note: 'sit' } : null; return near && (d.hit('gus', B) || U.bow > 0);
      };
      d.dim(); d.hint(); U.bow = 0; yield* d.walk('gus', 386); U.still = true; U.face = 1; U.unseen = true; U.sunk = 48; d.sfx('sit'); yield 70;
      yield* d.talk([['edie', 'You can go.'], ['gus', 'Door’s stuck.'], ['edie', 'It isn’t.'], 16, ['gus', 'No.'], 50]);

      /* The House goes home, kindly. There is still one thing to do, and anybody who does it gets an answer. */
      const thanks = who => { const p = w[who]; if (p.bow || !d.hit(who, B)) return false; p.bow = who === 'edie' ? 28 : 34; w.stats.bows[who]++; d.emit('bow', { who }); d.glow(who, 'B'); return true; }, both = () => { const e = thanks('edie'), g = thanks('gus'); return e || g; };
      d.sfx('going', { on: true }); d.band('ghost', { level: 0.5 }); d.glow('edie', 'B', 'bow'); d.glow('gus', 'B', 'bow');
      for (let i = 0; i <= 330; i++) { d.house.empty = i / 330; if (i % 46 === 20) d.sfx('seat'); if (both() && i < 290) d.clap(0.14); yield 1; }
      const bye = [['landlady', 'Thirteen years. …Call it twelve.', 'Don’t push it.'], ['mother', 'Come on, Derek. Wind’s dropped.', 'Say thank you, Derek.'], ['nine', 'Next time I’ll have the ' + d.printed('SPECIAL').replace(/^(A|AN|THE) /, '') + '.', 'Keep the change.'], ['teacher', 'One at a TIME.', 'And stand up STRAIGHT.']];
      const here = d.memo.regulars.slice();
      for (const [who, text, back] of bye) if (here.includes(who)) {
        const n = d.heckle(who, text); let t = 0, got = false; yield () => { if (both()) got = true; return ++t > n.life * 0.92 + (got ? 10 : 46); };
        if (got) { yield* d.voice(who, back); if (who === 'mother') { d.sfx('gust'); yield 34; } }
        d.house.gone.push(who); d.sfx('seat'); yield 24;
      }
      d.dim(); d.sfx('going', { on: false });
      if (here.includes('hatman')) { yield 40; d.heckle('hatman', '…', { life: 96 }); yield 110; d.house.gone.push('hatman'); d.house.hat = 1; yield 80; }

      /* A white glove brings on a lamp. */
      d.light.footTo = 0; d.light.darkTo = 0.82; d.sfx('mains-off'); d.light.pennyTo = 1; yield 80; w.lamp = w.add(ghost(80, 480)); d.sfx('trolley'); yield 150;
      yield* d.talk([['edie', 'They’ve gone.'], 14, ['gus', 'They’ve left a light on.'], 60]);
      yield* d.black(60); yield 20;
    },
    edge(view, d, dt) { G.art6.edge(view, d, dt); },
  });
  G.act6 = { CHAIR, SEAT, DOOR, Exit, SAYS, ghost };
})(globalThis.G = globalThis.G || {});
