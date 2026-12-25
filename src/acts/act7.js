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
      d.hint('They used to go higher than this.', 'Both together, for once.', 'Gus: stand just to the left of the gallery. Edie: get up on his hat. Then BOTH press jump (W and ↑) at the same moment.');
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
    enter(w) { for (let i = 0; i < this.n; i++) w.solid(TALK[i].x, F, TALK[i].w, 30, { skin: 'none' }); w.holds = who => !!(this.cur && this.cur.on) && TALK[this.n].who === who; }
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
      yield () => { if (B.n !== n) { n = B.n; d.hint(); d.hint('There’s nothing to walk on but what gets said.', 'Whose turn is it?', TALK[n] ? (TALK[n].who === 'edie' ? 'Edie' : 'Gus') + ': walk to the end of the planks and HOLD CALL.' : 'Both: walk out on to the long plank.'); } return B.n >= TALK.length && both(w, p => p.cx > TALK[4].x + 14 && p.cx < R0 - 10); };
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
      else if (!this.on && this.t >= this.off && !this.done) this.beep(w);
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
      yield* d.talk([['edie', 'Eleven o’clock.'], ['gus', 'On the dot.'], 16]); d.speak('edie', 'What did you get?', { mood: 'sad', life: 1e6 }); yield 96;          // and there it stands, until one of them tries to answer
      T.live = true; d.glow('edie', 'C'); d.glow('gus', 'C'); d.hint('Every time, that noise.', 'There’s a gap between the beeps.', 'Both: press CALL in the quiet between two beeps. One word goes through each time.');
      yield () => T.ringing; d.hush(); E.mood = 'plain'; yield () => T.ended; d.dim(); d.hint(); d.band(null); w.quiet = 1; yield 150;
      T.fade = 1; E.mood = U.mood = 'sad'; yield 30;
      yield* d.talk([['edie', 'I thought you were talking to somebody.', { mood: 'sad' }], ['gus', 'I thought YOU were.', { mood: 'sad' }], 30]);
      /* and the rest of it in their own time */
      d.hint('Somebody has to say it.', 'Whoever’s key is lit.', 'When your key lights up, press CALL.');
      yield* d.when('gus', 'You could have tried at five past.'); yield* d.when('edie', 'So could you.'); yield* d.when('gus', 'You could have written.'); yield* d.when('edie', 'I did. I wrote, “Ring me.”'); yield 16; yield* d.when('gus', '…So did I.', { mood: 'worry' });
      d.hint(); yield 46;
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
    id: '7.4', act: 7, title: 'The Word', set: 'pit', board: ' ', music: null, cut: true, keysAt: { edie: { x: 540, y: 350 }, gus: { x: 704, y: 306 } }, penny: 1, empty: 1, stays: 'hatman', dark: 0.8, foot: 0,
    build(w) { pit(w, 5); w.instead = null; w.edie.place(612, F, 1); w.gus.place(704, F, -1); },
    *play(d, w) {
      const E = w.edie, U = w.gus; d.memo.told = false; d.memo.peel = 0; d.cards('FLYING', null); d.still(true); yield 50;
      d.glow('gus', 'C'); d.hint('Old habits.', 'There’s one key lit, and it’s his.', 'Gus: press CALL.'); yield () => d.hit('gus', C); d.dim(); d.hint();
      d.speak('gus', 'And now. Call me a…', { life: 190 }); U.pose = 'offer'; yield 92; U.mood = 'worry'; yield 60; U.pose = null; d.hush(); U.mood = 'sad'; yield 50;
      yield* d.talk([['edie', 'I had it. That night.', { mood: 'sad' }], 20, ['gus', 'I know.'], 40]);
      if (d.memo.held) yield* d.talk([['gus', 'You waited.', { mood: 'sad' }], 16, ['edie', 'Not long enough.', { mood: 'sad' }], 40]);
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

  /* ---- the ride ----
     The big finish that nobody ever saw. The stage stays where it is, so it is the town that has to move:
     everything slides by the same amount, and the pair of them stay near the middle. */
  const S = G.STAGE, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k) && typeof o[k] === 'number';
  class Pan {
    constructor(o) { Object.assign(this, { layer: 'back', x: 0, y: 0, dx: 0, dy: 0, w: 0, h: 0, at: 390, eye: 270, speed: 0.14 }, o); }
    enter(w) { w.pan = this; }
    late(w) {
      const on = w.players.filter(p => !p.away), n = on.length; if (!n) { this.dx = this.dy = 0; return; }
      const l = Math.min(...on.map(p => p.x)), r = Math.max(...on.map(p => p.x + p.w)), t = Math.min(...on.map(p => p.y)), b = Math.max(...on.map(p => p.feet));
      const go = (want, lo, hi, was, end) => { want = clamp(want, -19, 19); if (want > 0) want = Math.min(want, Math.max(0, lo)); else want = Math.max(want, Math.min(0, hi)); return clamp(was + want, 0, end) - was; };
      const dx = go((on.reduce((a, p) => a + p.cx, 0) / n - this.at) * this.speed, l - S.x - 14, r - S.r + 14, this.x, this.w);
      const dy = this.h ? go((on.reduce((a, p) => a + p.cy, 0) / n - this.eye) * this.speed * 2, t - S.y - 34, b - F + 6, this.y, this.h) : 0;
      this.slide(w, dx, dy);
    }
    slide(w, dx, dy) {
      this.dx = dx; this.dy = dy; if (!dx && !dy) return; this.x += dx; this.y += dy;
      for (const s of w.solids) if (s.tag !== 'edge') { s.x -= dx; s.y -= dy; s.dx -= dx; s.dy -= dy; }
      for (const q of w.lines) { q.x0 -= dx; q.x1 -= dx; q.y0 -= dy; q.y1 -= dy; }
      for (const z of w.winds) { z.x -= dx; z.y -= dy; }
      for (const o of w.things) if (o !== this) { if (own(o, 'x')) o.x -= dx; if (own(o, 'y')) o.y -= dy; if (own(o, 'feet')) o.feet -= dy; }
      for (const p of w.players) { p.x -= dx; p.y -= dy; if (p.at) p.at.x -= dx; for (const q of new Set([p.safe, p.home])) if (q) { q.x -= dx; q.feet -= dy; } }
    }
  }
  const ride = (id, title, o) => G.scene(Object.assign({ id, act: 7, title, music: 'finish', whip: true, brisk: 2, empty: 1, stays: 'hatman', board: d => 'THE FLYING ' + (d.memo.word || 'PUDDING') }, o));
  /* She is on his hat, and he is where he was. */
  const up = (w, x, feet) => { w.gus.place(x, feet, 1); w.edie.place(x, feet - w.gus.h, 1); };
  const edges = w => { w.walls({ tag: 'edge' }); };
  /* Whoever falls comes back to the start of the last firm thing, with room to take a run at it. */
  const again = (w, firm) => {
    w.returnTo = p => {
      const x = p.at ? p.at.x : p.cx, seen = firm.filter(s => s.r > S.x + 90), s = seen.filter(q => q.x < x - 30).pop() || seen[0]; if (!s) return null;
      return { x: Math.max(s.x + 80, S.x + 80) - (p.id === 'gus' ? 0 : 40), feet: s.y };
    };
  };
  const away = w => w.pan.x >= w.pan.w - 1 && w.players.every(p => !p.away && p.cx > 742);
  const first = (d, f, who, key, note) => { d.fork(function* () { yield f; d.glow(who, key, note); const mine = d.lit[who]; yield d.until(() => d.hit(who, key === 'J' ? G.BTN.J : C), 100); if (d.lit[who] === mine) d.lit[who] = null; }); };

  /* Somebody's washing, at the height of somebody standing on a cab. */
  class Wash {
    constructor(o) { Object.assign(this, { layer: 'mid', w: 40, off: 0, t: 0, kind: 0 }, o); }
    step(w) {
      this.t++; const e = w.edie; if (this.off) { this.off++; return; }
      if (e.away || e.shape || e.x > this.x + this.w / 2 - 6 || e.x + e.w < this.x - this.w / 2 + 6 || e.y > this.y - 62 || e.feet < this.y - 104) return;
      this.off = 1; e.ground = null; e.vx = -1.2; e.vy = -2.2; w.emit('sfx', { name: 'sheet' }); w.emit('bump', { who: 'edie', v: 3 });
    }
    draw(r) { G.art7.wash(r, this); }
    over(r) { if (this.off) G.art7.wrapped(r, this); }
  }

  /* 1. The rooftops. */
  const ROOFS = [[40, 620, 344], [708, 1130, 344], [1216, 1640, 368], [1764, 2260, 360], [2346, 2800, 380], [2886, 3460, 392]];
  ride('7.5', 'The Big Finish', {
    set: 'roofs', deal: ['TAXI', null],
    build(w) {
      edges(w); w.roofs = ROOFS.map(([a, b, y], i) => w.solid(a, y, b - a, 470 - y, { skin: 'house7', seed: i }));
      w.ramp(1484, 368, 1640, 304, { skin: 'none' }); w.ramp(2470, 380, 2570, 336, { skin: 'none' }); w.ramp(2570, 336, 2670, 380, { skin: 'none' });
      w.add(new Pan({ w: 3460 - S.r })); again(w, w.roofs);
      w.wash = [[950, 344], [1330, 368], [1980, 360], [3060, 392]].map(([x, y], i) => w.add(new Wash({ x, y, kind: i })));
      for (const [kind, x, y, o] of [['gable', 1484, 368, { w: 156, h: 64, half: true }], ['gable', 2470, 380, { w: 200, h: 44 }], ['sweep', 560, 344], ['cat', 1090, 344], ['pots', 1250, 368], ['cock', 1800, 360], ['sweep', 2210, 360], ['pots', 2380, 380], ['mouth', 3300, 392], ['breast', 3300, 392, { layer: 'front' }]]) { const q = w.add(new G.Prop(Object.assign({ kind, x, y, seed: x }, o))); q.draw = r => G.art7.roofThing(r, q); }
      up(w, 250, 344);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus; yield 6;
      if (U.shape !== 'TAXI') { d.glow('edie', 'C', 'hold'); d.hint('The big finish. She has the first word.', 'Edie: say it, and hang on. Gus: drive.', 'Edie: hold CALL and ride on the roof. Gus: hold right. Edie: jump the washing.'); }
      yield () => U.shape === 'TAXI'; d.dim(); d.speak('edie', 'You’re a TAXI!', { big: true, mood: 'glad', life: 80 });
      first(d, () => U.vx > 2 || U.shape, 'gus', 'LR', 'drive'); d.fork(function* () { yield () => U.vx > 3; d.lit.gus = null; });
      first(d, () => E.ground === U && w.wash[0].x - E.cx < 210, 'edie', 'J', 'jump');
      d.hint('Don’t stop.', 'Edie: hold on. Gus: drive.', 'Edie: hold CALL and ride on the roof. Gus: hold right. Edie: jump the washing.');
      yield () => away(w);
    },
  });

  /* A longer reach than last time. */
  class Paw {
    constructor(o) { Object.assign(this, { x: 0, out: 0, state: 'in', t: 0, layer: 'mid' }, o); }
    enter(w) { this.solid = w.solid(this.x - 20, F - 60, 40, 60, { skin: 'none', tag: 'brief', on: false }); }
    step(w) {
      const p = w.gus, d = this.x - p.cx, over = q => G.phys.overlaps(q, this.solid); this.t++;
      if (this.state === 'in' && d > 0 && d < 290 && !this.done) { this.state = 'out'; this.t = 0; w.emit('paw', { x: this.x, out: true }); }
      this.out = approach(this.out, this.state === 'out' ? 1 : 0, 0.09);
      this.solid.on = this.out >= 0.5 && (this.solid.on || !w.players.some(over));
    }
    late(w) { if (this.state !== 'out') return; for (const e of w.events) if (e.kind === 'honk' && Math.abs(w[e.who].cx - this.x) < 360) { this.state = 'scared'; this.done = true; this.t = 0; w.emit('paw', { x: this.x, out: false }); } }
    draw(r) { G.art7.paw(r, this); }
  }

  /* 2. A tunnel. Only there while you look at it. */
  ride('7.51', 'Same Cat', {
    set: 'tunnel', deal: ['TAXI', 'LAMP'], dark: 0.95, foot: 0.1,
    build(w) {
      edges(w); w.road = [[40, 1120], [1504, 2320], [2848, 3480]].map(([a, b]) => w.solid(a, F, b - a, 60, { skin: 'setts' }));
      for (const x of [1216, 1360, 2416, 2560, 2704]) w.solid(x, F, 48, 9, { glow: true, on: false, skin: 'board' });
      w.add(new Pan({ w: 3480 - S.r })); again(w, w.road); w.paw = w.add(new Paw({ x: 1920 })); up(w, 250, F);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus; yield 10;
      d.hint('It’s dark in there.', 'She rides on top, and she’s the headlamp.', 'Edie: hold CALL on his roof. Gus: wait a second, hold CALL, then drive. Edie: lean right.');
      if (U.shape !== 'TAXI') { d.glow('edie', 'C', 'hold'); yield () => U.shape === 'TAXI'; d.dim(); yield 46; }
      if (!E.shape) d.glow('gus', 'C', 'hold');
      yield () => E.shape === 'LAMP'; d.dim();
      first(d, () => E.shape && U.shape, 'edie', 'LR', 'lean'); d.fork(function* () { yield () => E.lean > 0.7; d.lit.edie = null; });
      d.fork(function* () {
        yield () => w.paw.state === 'out'; if (!w.paw.done) d.glow('gus', 'J', 'honk'); d.speak('edie', 'Same cat.', { life: 120 }); yield 64; d.speak('gus', 'Same arm.', { life: 110 });
        yield () => w.paw.done; d.lit.gus = null;
      });
      d.hint('Light first. Then wheels.', 'Lean right, drive right, and mind the cat.', 'Both: keep holding CALL. Edie: hold right to light the way. Gus: hold right. Honk (↑) at the paw.');
      yield () => away(w); d.hush();
    },
  });

  /* 3. Down through a boarding house, and 4. up again. He makes the holes; she uses them.
     The lift is out of order until he has landed in the cellar: halfway down it would only be a cage. */
  const FLOOR = [340, 468, 596, 724, 852, 980], HOLE = [[190, 330], [190, 330], [480, 620], [480, 620], [480, 620]], WALL = 740;
  class Lift {
    constructor(o) { Object.assign(this, { layer: 'back', pull: 0, heavy: 0, x: 750, loose: 0 }, o); }
    enter(w) {
      this.gate = w.solid(WALL, FLOOR[0] - 900, 10, FLOOR[4] + 912 - FLOOR[0], { skin: 'none' });
      this.solid = w.solid(752, FLOOR[5] - 5, 100, 10, { skin: 'none', tag: 'lift' }); this.top = FLOOR[0] - 5; this.low = FLOOR[5] - 5; this.at = this.low;
    }
    open(w) { w.drop(this.gate); this.loose = 1; w.emit('sfx', { name: 'clatter', x: 770 }); }
    step(w) {
      if (!this.loose) return; this.loose++;
      const s = this.solid, U = w.gus, on = U.ground === s && !U.shape && !U.away, n = w.load(s); if (on) U.hands = this;
      this.up = on && !!(w.raw.gus & G.BTN.J); if (this.up && U.x < WALL + 16) { U.x += 2.7; this.up = false; }          // right inside first, or his hat meets the floor above
      this.heavy = this.up && n > 2.5 ? this.heavy + 1 : 0; if (this.heavy === 1) w.emit('sfx', { name: 'creak' });
      this.wait = U.y < S.y + 26; let to = this.at; if (this.up && !this.heavy && !this.wait) to = Math.max(this.top, this.at - 2.1);
      else if (!w.on(s).length && U.ground && !U.away) { const y = FLOOR.find(q => Math.abs(U.feet + w.pan.y - q) < 9); if (y !== undefined) to = approach(this.at, y - 5, 4); }      // it comes when he wants it
      if (to !== this.at) { this.pull += to - this.at; w.moveSolid(s, 0, to - this.at); this.at = to; }
    }
    draw(r) { G.art7.lift(r, this); }
  }
  ride('7.52', 'Down and Up', {
    set: 'house7', deal: ['ANVIL', null],
    build(w) {
      edges(w);
      FLOOR.forEach((y, i) => { const h = HOLE[i], o = { skin: 'joist' }; if (!h) { w.solid(56, y, 850, 60, { skin: 'cellar' }); return; } w.solid(56, y, h[0] - 56, 12, o); w.solid(h[1], y, WALL - h[1], 12, o); w.solid(h[0], y, h[1] - h[0], 12, { skin: 'thin', thin: 1, tag: 'brief' }); });
      w.room = w.add(new G.Prop({ x: 0, y: 0, tea: 0, layer: 'back' })); w.room.draw = r => G.art7.rooms(r, w.room);
      w.add(new Pan({ h: FLOOR[5] - 408, eye: 262 })); w.lift = w.add(new Lift());
      w.hot = { on: false, x: 60, y: FLOOR[0] - 330, w: WALL - 70, h: 1100, fy: -0.09, lee: p => p.shape !== 'FEATHER' || p.vy < -1.55 || p.y < S.y + 58 }; w.winds.push(w.hot);
      w.killY = 9999; up(w, 260, FLOOR[0] - 34);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, low = p => p.feet > FLOOR[5] - 14 - w.pan.y; yield 8;
      if (U.shape !== 'ANVIL') { d.glow('edie', 'C', 'hold'); }
      d.hint('What goes down?', 'He should be something heavy. Where the floor is thin.', 'Edie: hold CALL on the thin boards. Gus: hop (↑). Let go when he lands, walk to the next thin floor, and again.');
      d.fork(function* () { yield () => U.shape === 'ANVIL'; d.lit.edie = null; yield 40; if (U.shape && U.ground) first(d, () => true, 'gus', 'J', 'clang'); });
      yield () => low(U) && U.ground; d.dim(); d.sfx('boiler'); d.emit('jolt', { size: 6 }); w.hot.on = true; w.room.hot = 1;
      d.hint('He’s down there on his own.', 'She could come down, too.', 'Edie: jump down through the holes he made. Gus: wait for her in the cellar.'); yield 10; w.lift.open(w); yield 24;
      d.cards(null, null); d.chat([['gus', 'I’ve found the cellar.']]);
      yield () => (low(E) || (E.ground === U && low(U))) && !E.away; yield 40;          // on his hat is in the cellar, too
      d.cards(null, 'FEATHER');
      d.hint('Hot air goes up.', 'So does a lift, with one person in it. And a feather weighs nothing.', 'Gus: walk to the lift on the right. Hold CALL and pull the rope (↑). Edie: float up through the holes he made.');
      d.glow('gus', 'C', 'hold'); yield () => E.shape === 'FEATHER'; d.dim();
      first(d, () => U.ground === w.lift.solid, 'gus', 'J', 'pull');
      d.fork(function* () { for (const i of [4, 3, 2, 1]) { yield () => E.feet < FLOOR[i] - w.pan.y + 30; w.room.tea = i; w.room.teaAt = d.tick; const y = FLOOR[i]; d.speak('tea' + i, 'Tea?', { life: 70, at: () => ({ x: i > 1 ? 676 : 420, y: y - 74 - w.pan.y }) }); if (i === 3) { yield 40; d.speak('edie', 'Can’t stop!', { life: 80 }); } } });
      yield () => E.feet < FLOOR[0] - w.pan.y + 2 && U.feet < FLOOR[0] - w.pan.y + 2 && !E.away; d.hint(); d.hush(); d.dim(); yield 16;
    },
  });

  /* 5. The sea. He went up through the roof, so he is standing on a cloud.
     Two walls want the water higher, and after the first of them somebody helps. */
  const SHORE = [190, 1600], MOLE = [560, 1040], CLOUD = 190;
  class Voyage extends Pan {
    slide(w, dx, dy) {
      super.slide(w, dx, dy); const s = w.sea; s.shore = s.shore.map(x => x - dx); s.mx -= dx; s.way = this.x;
      for (const q of [...w.bath.walls, ...w.bath.ducks]) q.x -= dx;
    }
  }
  /* The wind does as it is told, for once. It never takes the moon away from the bath. */
  class Derek {
    constructor(o) { Object.assign(this, { layer: 'mid', due: false, on: false, age: 0, out: 0, wound: 0, gale: 0, turn: 0, dir: 1, t: 0, long: 100, gusts: 0 }, o); }
    enter(w) { w.blow = this; this.air = { on: false, x: -9999, y: -999, w: 29999, h: 9999, fx: 1, lee: p => p.shape !== 'MOON' || p.cx > w.bath.x + 44 }; w.winds.push(this.air); }
    step(w) {
      this.turn += this.on ? 0.34 : this.wound * 0.26; this.gale = approach(this.gale, this.on ? 1 : 0, 0.05); this.wound = approach(this.wound, this.due ? 1 : 0, 0.03); this.air.on = this.on;
      if (!this.due) { this.on = false; return; }
      this.out = approach(this.out, 1, 0.022); if (this.age++ === 6) w.emit('crank', { x: 140 });
      if (this.age === 44) { this.on = true; this.t = 0; w.emit('gust', { x: 140 }); }
      if (this.on && ++this.t >= this.long) { this.t = 0; this.gusts++; }
    }
    draw(r) { G.art7.derek(r, this); }
  }
  ride('7.53', 'A Following Wind', {
    set: 'sea', deal: ['MOON', null], beds: { sea: 0.4, wind: 0.1 }, seen: (view, e) => G.art3.seen(view, e),
    build(w) {
      const { Sea, Near, Bath, Nudge } = G.act3, Q = F - 80;
      const back = w.add(new G.Prop()); back.draw = r => G.art7.rollers(r);
      edges(w); w.sky = 136; w.add(new Sea({ shore: SHORE.slice() })); w.way = { rocks: [], get at() { return w.pan.x; } };
      w.solid(40, Q, SHORE[0] - 40, 140, { skin: 'quay' }); w.road = [w.solid(SHORE[1], Q, 420, 140, { skin: 'quay' })]; for (const x of MOLE) w.solid(x, 330, 24, 160, { skin: 'wall' });
      const cloud = w.ledge(40, CLOUD, SHORE[1] + 40, { skin: 'none' }), puff = w.add(new G.Prop()); puff.draw = r => G.art7.cloud(r, cloud);
      const signs = w.add(new G.Prop()); signs.draw = r => G.art7.deepEnd(r);
      w.add(new Derek()); w.add(new Nudge());
      const b = w.add(new Bath({ x: 330, walls: [{ x: -300, w: SHORE[0] + 300, top: -999 }, ...MOLE.map(x => ({ x, w: 24, top: 330 })), { x: SHORE[1], w: 900, top: -999 }] })), slope = () => (w.sea.lift(b.x + 4) - w.sea.lift(b.x - 4)) / 8 * 0.05;
      b.drive = (w_, k) => { const v = approach(b.vx, w.blow.on ? 4.2 + k * 0.4 : k * 2.9, w.blow.on ? 0.1 : k ? 0.09 : 0.03) - slope(); return b.x < 130 ? Math.max(0, v) : v; };          // not out of the picture
      w.add(new Near()); w.add(new Voyage({ w: SHORE[1] - 520 })); again(w, w.road); w.gus.place(250, CLOUD, 1);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, tub = w.bath, x = () => tub.x + w.pan.x; yield 8;
      if (U.shape !== 'MOON') d.glow('edie', 'C', 'hold');
      const last = 'Edie: hold CALL and paddle right. Gus: float along over the bath, and hold ↑ to lift her over the walls.'; d.hint('That’s the sea. It still likes him.', 'Paddle. And shine at the walls.', last);
      yield () => U.shape === 'MOON'; d.dim(); first(d, () => true, 'edie', 'LR', 'paddle'); first(d, () => MOLE[0] - x() < 190, 'gus', 'J', 'pull');
      d.fork(function* () {
        yield () => x() > MOLE[0] + 50; w.blow.due = true; d.hint('That’s a following wind.', 'It isn’t going to stop. Nor are you.', last); yield () => w.blow.on; yield 14;
        d.speak('edie', 'Who’s doing that?', { life: 96, up: -58, at: () => ({ x: tub.x, y: tub.at }) }); yield 84;
        d.speak('gus', 'Derek. He’s missed his bus.', { life: 140, side: -1 }); w.told = d.tick;
      });
      yield () => x() > SHORE[1] - 38; w.blow.due = false; tub.cork(w, 3.4, -10.4); d.dim(); d.hint('And that’s dry land.', 'Bring him down on it.', 'Edie: let go of CALL when Gus is over the quay. Both run right.');
      yield () => away(w) && w.told && d.tick - w.told > 80; d.hint(); d.hush();
    },
  });

  /* 6. A restaurant and a stable, without stopping.
     The table goes through the wall, by way of a hatch. Everybody at it has been waiting since act four. */
  const TOP = F - 62, HATCH = 820, SEATS = [['colonel', 340], ['widow', 440], ['poet', 540], ['aunt', 640], ['nine', 750]], BELL = 898, BALES = 1240;
  class Table {
    constructor(o) { Object.assign(this, { layer: 'back', t: 0, rung: 0, open: 0, bowls: SEATS.map(([who, x]) => ({ who, x, at: 0 })) }, o); }
    enter(w) { w.table = this; }
    step(w) {
      const e = w.edie, x = e.cx + w.pan.x, soup = e.shape === 'SOUP', up = e.feet < TOP + 6 && x < BELL + 20; this.t++;
      if (soup && e.as.run < 4) e.as = Object.assign({}, e.as, { run: 4.4, acc: 0.12, turn: 0.2 });                         // somebody has been at it with the polish
      for (const q of this.bowls) if (!q.at && soup && up && Math.abs(x - q.x) < 22) { q.at = this.t; w.emit('ladled', { who: q.who, x: e.cx }); w.emit('sfx', { name: 'plop', x: e.cx, pitch: [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3][this.bowls.indexOf(q)] }); }
      if (soup && e.plate) e.plate.full = Math.max(0.2, 1 - this.bowls.filter(q => q.at).length / 6);
      if (!this.rung && up && x > BELL - 30) { this.rung = this.t; w.emit('sfx', { name: 'ding', x: e.cx }); w.emit('sfx', { name: 'swingdoor', x: e.cx }); w.drop(w.gate); }
      this.open = approach(this.open, this.rung ? 1 : 0, 0.07);
    }
    draw(r) { G.art7.table(r, this); }
  }
  ride('7.54', 'Prompt Service', {
    set: 'rest7', deal: ['SHEEP', 'SOUP'], seen: (view, e) => G.art7.served(view, e),
    build(w) {
      const o = { skin: 'none' }; edges(w); w.steady = true;
      w.sizes.SHEEP = { gus: Object.assign({}, G.WORDS.SHEEP.gus, { w: 58, h: 45, run: 3.4, jump: Math.sqrt(2 * G.FEEL.GRAV * 118) }) };          // let out at the seams
      w.road = [w.solid(40, F, HATCH - 28, 60, { skin: 'tiles' }), w.solid(HATCH + 12, F, 920, 60, { skin: 'straw' })];
      w.ledge(262, TOP, BELL + 14 - 262, Object.assign({ only: 'edie' }, o)); w.solid(HATCH, -600, 24, F - 98 + 600, o); w.gate = w.solid(HATCH, TOP + 2, 24, 60, Object.assign({ tag: 'door' }, o)); w.bales = w.solid(BALES, F - 90, 96, 90, o);
      w.add(new Pan({ w: 1720 - S.r })); w.add(new Table()); again(w, w.road);
      const hatch = w.add(new G.Prop({ layer: 'front' })); hatch.draw = r => G.art7.hatch(r, w.table);
      w.bed = w.add(new G.Prop({ layer: 'mid', one: 0 })); w.bed.draw = r => G.art7.sleeper(r, w.bed);
      w.edie.place(300, TOP, 1); w.gus.place(190, F, 1);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, T = w.table, X = p => p.cx + w.pan.x, seat = SEATS[4][1]; yield 8;
      if (E.shape !== 'SOUP') d.glow('gus', 'C', 'hold');
      d.hint('That hole in the wall is for dishes.', 'She’s a dish. You only have to say so.', 'Gus: hold CALL, don’t let go, and keep up with her. Edie: slide right, all along the table and through the hatch.');
      yield () => E.shape === 'SOUP' || T.rung; d.dim(); first(d, () => true, 'edie', 'LR', 'slide'); d.fork(function* () { yield () => E.vx > 1.5; d.lit.edie = null; });          // or it goes along in front of everybody's face
      d.fork(function* () { yield () => T.bowls[4].at && T.rung; yield 14; d.speak('nine', '…Prompt.', { life: 120, at: () => ({ x: seat - w.pan.x, y: TOP - 146 }) }); });
      d.fork(function* () { for (;;) { let n = 0; yield () => { n = T.rung && X(E) < HATCH && !E.shape && !U.shape ? n + 1 : 0; return n > 150; }; d.glow('gus', 'C', 'hold'); yield () => E.shape || X(E) > HATCH; d.lit.gus = null; } });          // she slid back, and she is on the wrong side of the wall
      yield () => T.rung; d.dim(); d.hint('That’s a stable. Somebody’s trying to sleep.', 'He can’t jump. A sheep can.', 'Gus: let go, and walk right. Edie: jump the bales and hold CALL. Gus: trot right and hop (↑).');
      d.fork(function* () { yield () => X(U) > BALES - 210 && !E.shape && !U.shape; yield 14; if (U.shape) return; d.glow('edie', 'C', 'hold'); yield () => U.shape === 'SHEEP' || X(U) > BALES + 96; d.lit.edie = null; first(d, () => true, 'gus', 'J', 'hop'); });
      d.fork(function* () { yield () => U.shape === 'SHEEP' && X(U) > BALES - 6 && U.feet < F - 78; w.bed.one = d.tick; d.sfx('hay', { x: U.cx }); yield 12; d.speak('shepherd', '…One.', { life: 120, at: () => ({ x: BALES + 30 - w.pan.x, y: F - 128 }) }); d.hint('There’s a way out.', 'It says so on the wall.', 'Both: walk right, and out. Edie can jump the bales.'); });
      yield () => away(w) && X(U) > BALES + 96 && !(w.bed.one && d.tick - w.bed.one < 90); d.hint(); d.hush(); d.dim();
    },
  });

  /* 7. The street again, and it is wider. */
  ride('7.55', 'That Was a Jump', {
    set: 'street7', deal: ['TAXI', null],
    build(w) {
      edges(w); w.road = [w.solid(40, F, 844, 60, { skin: 'setts' }), w.solid(1112, F, 640, 60, { skin: 'setts' })]; w.ramp(644, F, 884, F - 100, { skin: 'none' });
      w.add(new Pan({ w: 1752 - S.r })); again(w, w.road); const q = w.add(new G.Prop({ x: 644, y: F })); q.draw = r => G.art7.jump(r, q); up(w, 220, F);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus; yield 8;
      if (U.shape !== 'TAXI') d.glow('edie', 'C', 'hold');
      d.hint('They have done this before. It was narrower.', 'Flat out up the ramp. Then she lets go.', 'Edie: hold CALL on his roof. Gus: from the far left, hold right. Edie: let go at the very top of the ramp.');
      d.fork(function* () { yield () => U.shape === 'TAXI'; d.lit.edie = null; });
      yield () => U.cx > w.road[1].x && U.ground && !U.away; if (!U.shape) { d.speak('gus', 'THAT was a jump!', { big: true, mood: 'glad', life: 130 }); d.emit('jolt', { size: 3 }); }
      yield () => away(w); d.hint(); d.hush(); void E;
    },
  });

  /* 8. The last kerb. */
  const GUT = [392, 524], KERB = F - 46;
  class Float {
    constructor(o) { Object.assign(this, { layer: 'mid', up: 0, lift: 0 }, o); }
    enter(w) { this.solid = w.solid(GUT[0] + 4, F - 4, GUT[1] - GUT[0] - 8, 10, { skin: 'none', tag: 'brief' }); }
    step(w) {
      const E = w.edie, near = E.shape === 'MOON' ? clamp(1.5 - Math.abs(E.cx - 458) / 70, 0, 1) : 0; this.lift = approach(this.lift, near * (0.25 + 0.75 * E.lean), 0.011);
      const y = F - 4 - (F - 4 - KERB) * this.lift, s = this.solid; if (Math.abs(y - s.y) > 0.01) w.moveSolid(s, 0, y - s.y); if (near && E.lean > 0.5) this.on = (this.on || 0) + 1;
    }
    draw(r) { G.art7.kerb(r, this); }
    over(r) { G.art7.gutter(r, this); }
  }
  ride('7.56', 'Six Inches', {
    set: 'street7', deal: [null, 'MOON'],
    build(w) {
      edges(w); w.sky = 150; w.solid(30, F, GUT[0] - 30, 60, { skin: 'setts' }); w.solid(GUT[1], KERB, 420, 100, { skin: 'kerb' }); w.solid(GUT[0], F + 6, GUT[1] - GUT[0], 40, { skin: 'none' });
      w.cab = w.add(new Float()); w.gus.place(458, F - 4, 1); w.edie.place(340, F, 1);
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, on = p => !p.away && p.ground && p.x > GUT[1] - 4 && p.feet < KERB + 4; d.band('finish', { level: 0.35 }); yield 40;
      yield* d.talk([['gus', 'Six inches short.', { mood: 'worry' }], ['edie', 'Go on, then.', { mood: 'smug' }]]);
      d.glow('gus', 'C', 'hold'); d.hint('It’s only six inches.', 'She’s a very small moon. It’s a very small gutter.', 'Gus: hold CALL. Edie: float over the cab and hold W. Gus: walk right when it’s level.');
      yield () => E.shape === 'MOON'; d.dim(); d.emit('drumroll', { long: true }); yield 24; d.speak('gus', 'Aw.', { mood: 'glad', life: 80 }); first(d, () => Math.abs(E.cx - 458) < 60, 'edie', 'J', 'shine');
      yield () => on(U); d.dim(); d.hint('She’s still up there.', 'Bring her down on the pavement.', 'Edie: float right. Gus: let go. Both stand on the pavement.');
      yield () => on(E) && on(U); d.hint(); d.hush(); w.solid(GUT[1] - 14, KERB - 500, 8, 500, { skin: 'none' });          // nobody goes back for another look
      d.emit('stopdead', {}); d.band(null); d.light.spotsTo = 1; E.pose = U.pose = 'proud'; yield 150;
      yield* d.voice('hatman', '…I’ll have to think about that one.'); E.pose = U.pose = null; yield 20; d.light.spotsTo = 0;
      yield* d.talk([['edie', 'It didn’t get a laugh.', { mood: 'worry' }], ['gus', 'Give him time.', { mood: 'glad' }]]);
      d.marks(622, 764, KERB, KERB); yield* d.closing('dish'); yield 20;
    },
  });
  G.act7 = { TALK, LINE, Dud, Tone, Bridge, Pan, Wash, Paw, Lift, both, ride, up, edges, again, away, first, FLOOR, HOLE, GUT, KERB, SHORE, MOLE, CLOUD, TOP, HATCH, SEATS, BELL, BALES };
})(globalThis.G = globalThis.G || {});
