/* act7.js: Ghost Light. This item is not on the programme.
   An empty theatre, one bulb, and two people with nothing left but what they never said. */
(function (G) {
  'use strict';
  const { C } = G.BTN, { approach, clamp, lerp } = G.util, F = G.STAGE.floor;
  const both = (w, f) => w.players.every(p => !p.away && p.ground && f(p));

  /* What is under this point? */
  const under = (w, x, y) => w.solids.reduce((a, s) => (s.on && !s.cloth && x > s.x && x < s.x + s.w && s.y >= y - 1 && s.y < a ? s.y : a), G.STAGE.H + 60);

  /* A word that has gone off. It gets half way, thinks better of it, and falls on the boards. */
  class Dud {
    constructor(o) { Object.assign(this, { layer: 'mid', t: 0, vx: 0, vy: 0, turn: 0, spin: 0, rest: false, held: null }, o); }
    step(w) {
      this.t++;
      if (this.held) { const p = w[this.held], up = clamp((this.t - this.from) / 26, 0, 1); this.x = lerp(this.x, p.cx + p.face * 22, 0.2); this.y = lerp(this.y, p.y + 20 + (1 - up) * 50, 0.2); this.turn = lerp(this.turn, 0, 0.1); return; }
      if (this.rest) return;
      if (this.t < 9) { this.x += this.vx * Math.min(1, this.stop / 52); this.y -= 0.4; return; }
      if (this.t < 34) { this.vx *= 0.7; this.x += this.vx; this.turn = Math.sin(this.t * 0.9) * 0.08; return; }
      this.vy += 0.42; this.y += this.vy; this.turn += this.spin; const to = under(w, this.x, this.y - this.vy) - 6;
      if (this.y >= to) { this.y = to; if (this.vy > 2.4) { w.emit('sfx', { name: 'clack', n: this.vy, who: this.who }); this.vy *= -0.28; this.spin *= -0.5; } else { this.rest = true; this.turn = Math.round(this.turn / Math.PI) * Math.PI + 0.04; if (this.y > G.STAGE.H) this.gone = true; } }
    }
    draw(r) { G.art7.dud(r, this); }
  }
  const dud = (w, who, word) => {
    const p = w[who], m = p.mouth, s = Math.sign(p.mate.cx - p.cx) || p.face, o = w.add(new Dud({ who, word, x: m.x + s * 14, y: m.y - 4, vx: s * 7, spin: s * 0.06, stop: Math.max(20, Math.abs(p.mate.cx - p.cx) * 0.5) }));
    w.duds.push(o); if (w.duds.length > 9) { const old = w.duds.shift(); if (!old.held) old.gone = true; } return o;
  };
  const lamp = (w, x, y) => { w.lamp = w.add(G.act6.ghost(x)); if (y) w.lamp.y = y; return w.lamp; };

  /* ---- 7.1 One Bulb ---- */
  G.scene({
    id: '7.1', act: 7, title: 'One Bulb', set: 'bare', music: 'ghost', board: ' ', cut: true, penny: 1, empty: 1, hat: 1, dark: 0.82, foot: 0,
    bill: { title: 'Ghost Light', sub: 'This item is not on the programme.' },
    build(w, d) {
      w.floor(F, [[30, 930]]); w.walls(); w.duds = []; w.instead = 'dud'; w.slip = { from: d.tick };
      lamp(w, 480);
      /* an iron door, and a rope only he can reach */
      w.solid(244, -200, 12, F - 116 + 200, { skin: 'none' });
      w.iron = w.add(new G.Mover({ x: 244, y: F - 116, w: 12, h: 116, dy: -96, speed: 0.03, skin: 'none', tag: 'iron' })); w.iron.layer = 'front'; w.iron.draw = r => G.art7.iron(r, w.iron);
      const under_ = p => !p.away && p.x < 262 && p.x + p.w > 238;
      w.rope = w.add(new G.Tassel({ x: 190, y: F - 108, on(w_, pull, held) { const to = w_.tied ? 1 : held ? 0.62 : 0; w_.iron.to = to < w_.iron.at && w_.players.some(under_) ? w_.iron.at : to; } }));
      w.cleat = w.add(new G.Switch({ x: 300, y: F - 60, w: 22, h: 40, hit(w_) { w_.tied = true; } })); w.cleat.draw = r => G.art7.cleat(r, w.cleat);
      /* a gallery, too high from his hat, and a flat hung up out of the way */
      w.solid(620, F - 250, 244, 12, { skin: 'iron' });
      w.hook = w.add(new G.Switch({ x: 700, y: F - 310, w: 22, h: 40, hit(w_) { w_.flat.t = 1; } })); w.hook.draw = r => G.art7.hook(r, w.hook);
      w.flat = w.add(new G.Prop({ x: 620, y: F - 250, layer: 'back', t: 0 })); w.flat.step = function (w_) { if (!this.t || this.down) return; if (++this.t >= 46) { this.down = true; w_.ramp(330, F, 620, F - 250, { skin: 'none' }); w_.emit('sfx', { name: 'flat-down' }); w_.emit('jolt', { size: 5 }); w_.emit('puff', { x: 350, y: F, n: 10, s: 1.4 }); } }; w.flat.draw = r => G.art7.flat(r, w.flat);
      const feel = w.add(new G.Prop()); feel.tick = w_ => { if (w_.edie.ground === w_.gus) w_.onHat = w_.tick; };
      w.edie.place(116, F, 1); w.gus.place(214, F, -1);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus;
      d.curtain = d.curtainTo = 1; d.cards('TAXI', 'LAMP'); d.still(true); E.mayCall = U.mayCall = false; yield 90;
      /* the old joke, on its own, in the dark */
      yield* d.talk([['gus', 'Go on. Call me a taxi.']]);
      E.mayCall = true; d.glow('edie', 'C'); d.hint('She still has the word.', 'Edie: say it.', 'Edie: press CALL.');
      yield () => w.duds.some(x => x.who === 'edie'); d.dim(); d.hint(); const one = w.duds.find(x => x.who === 'edie'); yield () => one.rest; yield 34;
      E.mayCall = false; yield* d.walk('gus', one.x + 24); U.face = -1; U.pose = 'reach'; one.held = 'gus'; one.from = one.t; yield 50; d.sfx('sniff'); yield 40; yield* d.say('gus', 'It’s gone off.', { mood: 'worry' });
      U.pose = null; one.held = null; one.rest = false; one.t = 40; one.vy = 0; yield 24;
      d.speak('edie', 'Try yours.', { life: 300 }); U.mayCall = true; d.glow('gus', 'C'); d.hint('So does he.', 'Gus: try yours.', 'Gus: press CALL.');
      yield () => w.duds.some(x => x.who === 'gus'); d.dim(); d.hint(); d.hush(); const two = w.duds.find(x => x.who === 'gus'); yield () => two.rest; yield 40;
      yield* d.talk([['edie', '…Off.'], 20, ['edie', 'Which way’s out?'], ['gus', 'Same way as in.']]);
      d.still(false); w.free = true;

      d.hint('Just the two of them, then.', 'There’s a rope only he can reach, and a gap only she can get through.', 'Gus: hold ↑ under the rope. Edie: walk under the door and into the thing on the wall.');
      yield () => w.tied; d.sfx('bolt'); d.hint('That’s his way in.', 'Gus can come through now.', 'Gus: let go of the rope and walk right.');
      yield () => both(w, p => p.x > 262);
      d.hint('They used to go higher than this.', 'Both together, for once.', 'Edie: stand on his hat. Then BOTH press jump at the same moment.');
      yield 20; d.chat([['edie', 'We used to go higher than this.'], ['gus', 'We used to say Hup.'], ['edie', 'Hup?'], ['gus', 'HUP.', { life: 90 }]]);
      let told = false;
      yield () => { if (!told && w.short >= 3) { told = true; d.chat([['gus', 'On Hup, or AFTER Hup?'], ['edie', 'There’s only ever been one Hup.']]); } return w.flat.t; };
      d.hint(); d.hush(); d.sfx('flat-loose'); yield () => w.flat.down; yield 20;
      d.hint('That’ll hold him.', 'Gus can walk up the back of the scenery.', 'Gus: walk up to the right.');
      yield () => both(w, p => p.feet < F - 246 && p.cx > 660); d.hint(); yield 26;
    },
    /* Both at once. It is the first time all night that this has been right. */
    heard(d, e) {
      const w = d.world, E = w.edie, h = w.hup = w.hup || { edie: -99, gus: -99 };
      if (e.kind === 'dud') { dud(w, e.who, e.word); return; }
      if (e.kind === 'land' && e.who === 'edie' && w.flew) w.flew = false;
      if (e.kind !== 'jump') return;
      h[e.who] = w.tick; const on = w.tick - w.onHat <= 22;
      if (e.who === 'gus' && E.ground === w.gus) { w.short = (w.short || 0) + 1; }
      if (Math.abs(h.edie - h.gus) <= 20 && on && !E.ground && !w.flew) {
        E.vy = -11; E.rising = false; w.flew = true; w.short = 0; w.hup = null; d.sfx('hup'); d.emit('burst', { x: w.gus.cx, y: w.gus.y, r: 46, tint: 'card' });
        d.jobs = d.jobs.filter(j => !j.chat); d.lines = []; d.speak('edie', 'HUP!', { big: true, mood: 'glad', life: 60 }); d.speak('gus', 'HUP!', { big: true, mood: 'glad', life: 60 });
      }
    },
    after(view, d) { G.art7.slip(view, d.world.slip); },
  });

  /* ---- 7.2 The Pit ----
     What gets said is all there is to walk on. */
  const L0 = 175, R0 = 785;
  const TALK = [
    { who: 'gus', w: 90, n: 120, say: 'I only went out for some air. …and then it was a year.', paint: ['I only went out', 'for some air', 'and then it was a year'] },
    { who: 'edie', w: 90, n: 120, say: 'You walked off. …and I let you.', paint: ['You walked off', 'and I', 'let you'] },
    { who: 'gus', w: 90, n: 120, say: 'It got a laugh. …I could hear it in the street.', paint: ['It got a laugh', 'I could hear it', 'in the street'] },
    { who: 'edie', w: 90, n: 120, say: 'I did ring you. …Every year, on the night.', paint: ['I did ring you', 'every year', 'on the night'] },
    { who: 'gus', w: 250, n: 210, say: 'So did I. …Eleven o’clock.', paint: ['So did I', 'Eleven o’clock'] },
  ];
  TALK.forEach((t, i) => { t.words = t.say.split(' '); t.x = i ? TALK[i - 1].x + TALK[i - 1].w : L0; });

  class Bridge {
    constructor(o) { Object.assign(this, { layer: 'mid', n: 0, cur: null, bits: [] }, o); }
    get end() { return this.n < TALK.length ? TALK[this.n].x : R0; }
    near(p) { return !p.away && !!p.ground && p.cx > this.end - 98 && p.cx < this.end + 60 && Math.abs(p.feet - F) < 4; }
    enter(w) { for (let i = 0; i < this.n; i++) w.solid(TALK[i].x, F, TALK[i].w, 30, { skin: 'none' }); }
    step(w) {
      const d = w.director; for (const b of this.bits) { b.t++; b.vy += 0.4; b.y += b.vy; b.turn += b.spin; } this.bits = this.bits.filter(b => b.t < 60);
      const T = TALK[this.n]; if (!T || this.shut) return;
      const p = w[T.who]; let c = this.cur; const held = !p.away && d.held(T.who, C) && ((c && c.on) || this.near(p));
      d.lit[T.who] = !held && this.near(p) ? { key: 'C', note: 'hold' } : null;
      if (held && !c) { c = this.cur = { t: 0, len: 1, snap: 0, on: true, solid: w.solid(T.x, F, 1, 30, { skin: 'none', tag: 'brief' }) }; d.sfx('plank', { who: T.who, start: true }); }
      if (!c) return;
      if (held) {
        if (!c.on) { c.on = true; c.t = Math.max(c.t, Math.round(c.len / T.w * T.n)); c.snap = 0; }
        c.t++; c.len = Math.max(c.len, T.w * Math.min(1, c.t / T.n)); this.talk(w, T, c.t / T.n);
        if (c.t >= T.n) { c.solid.w = T.w; c.solid.tag = ''; this.cur = null; this.n++; if (this.line) this.line.life = this.line.t + 116; this.line = null; d.lit[T.who] = null; d.sfx('plank', { who: T.who, done: true }); w.emit('puff', { x: T.x + T.w, y: F + 2, n: 5 }); return; }
      } else {
        if (c.on) { c.on = false; c.t = 0; if (this.line) { this.line.text = this.line.text.replace(/[.…]*$/, '') + '…'; this.line.life = this.line.t + 60; this.line = null; } }
        c.len = approach(c.len, 40, 6);
        if (w.on(c.solid).length || c.snap) { c.snap++; if (c.snap === 1) d.sfx('creak'); }
        if (c.snap > 30) { w.drop(c.solid); this.bits.push({ x: T.x, y: F, len: c.len, n: this.n, vy: -1, t: 0, turn: 0, spin: 0.03 }); this.cur = null; this.snaps = (this.snaps || 0) + 1; w.emit('smash', { x: T.x + 20, y: F }); return; }
      }
      c.solid.w = c.len;
    }
    /* The longer you hold, the more you say. */
    talk(w, T, u) {
      const d = w.director, k = clamp(Math.ceil(u * 1.08 * T.words.length), 1, T.words.length), text = T.words.slice(0, k).join(' ');
      if (!this.line || !d.lines.includes(this.line)) { this.line = d.speak(T.who, text, { life: 9999, mood: 'sad' }); this.k = k; }
      else if (k !== this.k) { this.line.text = text; d.emit('line', { who: T.who, text: T.words[k - 1], mood: 'sad' }); this.k = k; }
    }
    draw(r) { G.art7.bridge(r, this); }
  }
  /* The pit, with as many planks across it as have been said. */
  const pit = (w, n) => {
    w.floor(F, [[30, L0], [R0, 930]]); w.walls(); w.instead = 'quiet'; lamp(w, 480, F - 28);
    w.bridge = w.add(new Bridge({ n })); w.gus.home = { x: 134, feet: F }; w.edie.home = { x: 116, feet: F };
  };

  G.scene({
    id: '7.2', act: 7, title: 'The Pit', set: 'pit', board: ' ', music: 'ghost', penny: 1, empty: 1, hat: 1, dark: 0.8, foot: 0,
    build(w) { pit(w, 0); w.edie.place(114, F, 1); w.gus.place(146, F, 1); },
    *play(d, w) {
      const E = w.edie, U = w.gus, B = w.bridge; d.cards(null, null); yield 30;
      d.hint('There’s nothing to walk on but what gets said.', 'Say it. All of it.', 'Whoever’s key is lit: stand at the edge and HOLD CALL until the plank stops growing.');
      let n = 0;
      yield () => { if (B.n !== n) { n = B.n; d.hint('There’s nothing to walk on but what gets said.', 'Whose turn is it?', TALK[n] ? (TALK[n].who === 'edie' ? 'Edie' : 'Gus') + ': walk to the end of the planks and HOLD CALL.' : 'Both: walk out on to the long plank.'); } return B.n >= TALK.length && both(w, p => p.cx > TALK[4].x + 14 && p.cx < R0 - 10); };
      d.hint(); d.dim(); d.still(true); yield* d.walk('edie', 612); yield* d.walk('gus', 704); d.face(1, -1); yield 60;
    },
    heard(d, e) { if (e.kind === 'fall') d.sfx('pit', { n: d.world.stats.falls.edie + d.world.stats.falls.gus }); },
  });

  /* ---- 7.3 Between the Beeps ---- */
  const LINE = ['I', 'RANG.', 'YOU', 'WERE', 'ENGAGED.'], ON = 36, OFF = 40;
  class Tone {
    constructor(o) { Object.assign(this, { layer: 'mid', t: 0, on: false, live: false, ended: false, turn: 0, said: { edie: 0, gus: 0 }, at: { edie: [], gus: [] }, last: { edie: -1, gus: -1 }, lost: [], misses: { edie: 0, gus: 0 }, off: OFF, age: 0 }, o); }
    get done() { return this.said.edie >= LINE.length && this.said.gus >= LINE.length; }
    step(w) {
      const d = w.director; this.age++; for (const x of this.lost) x.t++; this.lost = this.lost.filter(x => x.t < 40);
      if (!this.live || this.ended) return;
      for (const who of ['edie', 'gus']) if (d.hit(who, C)) this.press(w, who);
      if (!this.ringing) return;
      this.t++;
      if (this.on && this.t >= ON) { this.on = false; this.t = 0; this.turn++; }
      else if (!this.on && this.t >= this.off) { if (this.done) return; this.beep(w); }
      if (this.done && !this.on) { this.ended = true; w.emit('sfx', { name: 'tone-off' }); }
    }
    beep(w) { this.on = true; this.t = 0; this.off = OFF + (Math.max(this.misses.edie, this.misses.gus) > 3 ? 20 : 0); w.emit('sfx', { name: 'tone', on: true, n: ON }); }
    press(w, who) {
      const d = w.director; if (this.said[who] >= LINE.length) return;
      if (!this.ringing) { this.ringing = true; this.beep(w); this.swallow(w, who); return; }
      /* a little early or a little late is still in the gap */
      const gap = !this.on ? this.turn : this.t < 5 ? this.turn : this.t > ON - 5 ? this.turn + 1 : null;
      if (gap === null) { this.swallow(w, who); this.misses[who]++; return; }
      if (this.last[who] === gap) return;
      this.last[who] = gap; this.misses[who] = 0; this.at[who].push(this.age); const word = LINE[this.said[who]++];
      d.emit('line', { who, text: word, mood: 'sad' }); d.sfx('word-through', { who, n: this.said[who] }); if (this.said[who] >= LINE.length) d.lit[who] = null;
    }
    swallow(w, who) { this.lost.push({ who, word: LINE[this.said[who]], t: 0 }); w.emit('sfx', { name: 'word-lost', who }); }
    draw(r) { G.art7.tone(r, this); }
  }
  G.scene({
    id: '7.3', act: 7, title: 'Between the Beeps', set: 'pit', board: ' ', music: 'ghost', cut: true, penny: 1, empty: 1, hat: 1, dark: 0.8, foot: 0,
    build(w) { pit(w, 5); w.hush = true; w.edie.place(612, F, 1); w.gus.place(704, F, -1); w.tone = w.add(new Tone({ layer: 'front' })); },
    *play(d, w) {
      const E = w.edie, U = w.gus, T = w.tone; d.cards(null, null); d.still(true); yield 30;
      yield* d.talk([['edie', 'Eleven o’clock.'], ['gus', 'On the dot.'], 16, ['edie', 'What did you get?', { mood: 'sad' }]]);
      T.live = true; d.glow('edie', 'C'); d.glow('gus', 'C'); d.hint('Every time, that noise.', 'There’s a gap between the beeps.', 'Both: press CALL in the quiet between two beeps. One word goes through each time.');
      yield () => T.ended; d.dim(); d.hint(); d.band(null); w.quiet = 1; yield 150;
      T.fade = 1; E.mood = U.mood = 'sad'; yield 30;
      yield* d.talk([['edie', 'I thought you were talking to somebody.', { mood: 'sad' }], ['gus', 'I thought YOU were.', { mood: 'sad' }], 40, ['gus', 'You could have tried at five past.'], ['edie', 'So could you.'], 24, ['gus', 'You could have written.'], ['edie', 'I did. I wrote, “Ring me.”'], 30, ['gus', '…So did I.', { mood: 'worry' }], 46]);
      /* it is so stupid that there is only one thing left to do */
      d.sfx('pair-laugh'); E.mood = 'glad'; yield 24; U.mood = 'glad'; yield 24; E.mood = U.mood = 'laugh'; E.pose = U.pose = 'laugh'; yield 170;
      d.heckle('hatman', '…HA!', { life: 120, mood: 'laugh', at: { x: 268, y: 482 } }); yield 14; E.pose = U.pose = null; E.mood = U.mood = 'worry'; E.lookAt = U.lookAt = { x: 268, y: 500 }; yield 60;
      yield* d.talk([['edie', 'What was THAT?', { mood: 'worry' }], 14, ['gus', '…Cat.']]);
      d.house.gone = d.memo.regulars.filter(k => k !== 'hatman'); d.house.hat = 0; d.sfx('seat'); yield 30; yield* d.voice('hatman', 'Sorry. I came back for my hat.'); yield 40;
    },
  });

  /* ---- 7.4 The Word ---- */
  G.word('FLYING', Object.assign({}, G.WORDS.FLYING, { mum: true, how: 'soar', does: '', tint: 'wine', gus: { w: 40, h: 88, g: 0.6, max: 13, weight: 1, wind: 0 }, edie: { w: 22, h: 52, g: 0.6, max: 13, weight: 1, wind: 0 } }));
  G.Player.prototype.soar = function () {
    this.vx = approach(this.vx, 0, 0.1); const w = this.world;
    if (w.soar) { this.ground = null; this.vy = approach(this.vy, clamp((F - w.soar + Math.sin(w.tick * 0.05) * 7 - this.feet) * 0.05, -1.7, 1.7), 0.09); } else this.fallBy(0.6, 13);
  };
  G.scene({
    id: '7.4', act: 7, title: 'The Word', set: 'pit', board: ' ', music: null, cut: true, penny: 1, empty: 1, stays: 'hatman', dark: 0.8, foot: 0,
    build(w) { pit(w, 5); w.instead = null; w.edie.place(612, F, 1); w.gus.place(704, F, -1); },
    *play(d, w) {
      const E = w.edie, U = w.gus; d.cards('FLYING', null); d.still(true); yield 50;
      d.glow('gus', 'C'); d.hint('Old habits.', 'There’s one key lit, and it’s his.', 'Gus: press CALL.'); yield () => d.hit('gus', C); d.dim(); d.hint();
      d.speak('gus', 'And now. Call me a…', { life: 190 }); U.pose = 'offer'; yield 92; U.mood = 'worry'; yield 60; U.pose = null; d.hush(); U.mood = 'sad'; yield 50;
      yield* d.talk([['edie', 'I had it. That night.', { mood: 'sad' }], 20, ['gus', 'I know.'], 40]);
      /* one lit key, in the whole of the theatre */
      w.show = { t: 0 }; d.sfx('card-lit'); yield 60; w.tell = true; E.mayCall = true; d.glow('edie', 'C', 'hold'); d.hint('She knows the word. Read her card.', 'Edie: tell him.', 'Edie: HOLD CALL.');
      let peel = 0; yield () => { w.show.t++; if (U.shape === 'FLYING') { const was = Math.floor(peel * 7); peel = Math.min(1, peel + 1 / 150); d.memo.peel = peel; if (Math.floor(peel * 7) !== was) d.sfx('peel', { n: was }); } return peel >= 1; };

      const it = d.memo.word || 'PUDDING'; d.memo.told = true; E.steer = C; d.dim(); d.hint(); w.show.out = w.show.t; d.freeze(5);
      U.guise = 'FLY_' + it; U.guiseT = d.tick; w.soar = 52; d.sfx('unveil'); d.emit('burst', { x: U.cx, y: U.cy, r: 78, tint: 'card' });
      d.speak('edie', `You’re THE FLYING ${it}!`, { big: true, mood: 'glad', life: 260, up: 112 }); U.mood = 'worry'; yield 40; U.mood = 'glad';

      /* the colour comes back: from her, along the string, to him, and then everywhere */
      d.sfx('colour'); const fl = d.flood = [{ x: E.cx, y: E.cy, r: 0 }]; for (let i = 0; i < 40; i++) { fl[0].r = 52 * G.util.ease.out(i / 40); yield 1; }
      for (let i = 1; i <= 8; i++) { const u = i / 8; fl.push({ x: lerp(E.cx + 10, U.cx, u), y: lerp(E.cy - 8, U.y - 6, u), r: 0 }); for (let q = 0; q < 4; q++) { for (const f of fl.slice(1)) f.r = Math.min(24, f.r + 5); yield 1; } }
      const him = { x: U.cx, y: U.cy, r: 0 }; fl.push(him); for (let i = 0; i < 26; i++) { him.r = 84 * G.util.ease.out(i / 26); him.y = U.cy; yield 1; } yield 26;
      d.band('finish', { level: 0.6 }); d.light.footTo = 1; d.light.darkTo = 0; for (let i = 0; i < 130; i++) { him.r = 84 + 900 * Math.pow(i / 130, 1.7); yield 1; }
      d.light.penny = d.light.pennyTo = 0; d.flood = null; d.clap(0.06); yield 40;
      yield* d.say('gus', 'I was going to say that.', { mood: 'glad' }); yield 30; w.soar = 1; yield 40;
    },
    after(view, d) { G.art7.tellCard(view, d.world.show); },
  });
  G.act7 = { TALK, LINE, Dud, Tone, Bridge, both };
})(globalThis.G = globalThis.G || {});
