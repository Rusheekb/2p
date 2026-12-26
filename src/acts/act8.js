/* act8.js: the walk home, two telephones, and how many towns.
   There is no stage any more and nobody watching, so nothing here is a trick. It is walking, waiting and agreeing. */
(function (G) {
  'use strict';
  const { L, R, J, B, C } = G.BTN, { approach, clamp, ease } = G.util, F = G.STAGE.floor;
  const WHO = ['edie', 'gus'], other = who => (who === 'edie' ? 'gus' : 'edie');

  const ONES = 'NONE ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN ELEVEN TWELVE THIRTEEN FOURTEEN FIFTEEN SIXTEEN SEVENTEEN EIGHTEEN NINETEEN'.split(' ');
  const TENS = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];
  const spell = n => (n < 20 ? ONES[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '') : String(n));
  const dropped = (n, up) => (!n ? `You haven’t dropped me yet. ${up ? 'Keep walking.' : 'I’ll walk.'}` : n === 1 ? 'You’ve dropped me ONCE.' : n === 2 ? 'You’ve dropped me TWICE.' : `You’ve dropped me ${spell(n)} times.`);
  /* What `who` calls the person beside them, from the card they filled in backstage. */
  const called = (d, who) => d.names[who] || (who === 'edie' ? 'GUS' : 'EDIE');

  /* ---- 8.1: the way home ----
     They came out through the wall. It is a thousand steps to the corner, and they only talk while they keep together. */
  const CAB = 822, CORNER = 330, END = 1500, OUT = { edie: -1, gus: 1 };
  class Puddle {
    constructor(o) { Object.assign(this, { x: 0, w: 80, layer: 'back', rings: [] }, o); this.gone_ = { edie: 0, gus: 0 }; }
    in(p) { return !p.away && p.ground && Math.abs(p.cx - this.x) < this.w / 2; }
    step(w) {
      for (const n of this.rings) n.t++;
      this.rings = this.rings.filter(n => n.t < 50);
      for (const p of w.players) if (this.in(p) && (this.gone_[p.id] += Math.abs(p.vx)) > 30) { this.gone_[p.id] = 0; this.rings.push({ x: p.cx, t: 0, k: 0.6 }); w.emit('sfx', { name: 'splash', who: p.id, small: true, gain: 0.4 }); }
    }
    late(w) { for (const e of w.events) if (e.kind === 'land' && e.v > 3 && this.in(w[e.who])) { const x = w[e.who].cx; this.rings.push({ x, t: 0, k: 1.5 }, { x, t: -8, k: 1 }); w.emit('sfx', { name: 'splash', who: e.who }); } }
    draw(r) { G.art8.puddle(r, this); }
  }

  G.scene({
    id: '8.1', act: 8, title: 'Stage Door', bare: true, cards: false, music: 'town',
    bill: { title: 'The Eleven O’Clock Number', sub: 'It has been on the programme all night.' },
    build(w, d) {
      w.left = 20; w.right = END - 20; w.floor(F, [[-120, END]]); [w.edge] = w.walls(); w.edie.place(1296, F, -1); w.gus.place(1354, F, -1);
      for (const [x, n] of [[1010, 96], [664, 74], [470, 110]]) w.add(new Puddle({ x, w: n }));
      d.way = { t: 0, open: 0, rain: 0, rainTo: 0, ticket: 0, hat: 0, part: false, cab: 0, lamps: 0, gone: { edie: false, gus: false }, look: { edie: 0, gus: 0 } };
    },
    /* Close to them while they talk. As they part it draws back, to keep them both in for as long as it can. */
    near(d) {
      const w = d.world, s = d.way, a = w.edie.cx, b = w.gus.cx; if (s.part) return { k: 1, x: 480, y: 270 };
      const k = clamp(676 / (Math.abs(a - b) + 250), 1, 1.42), half = 480 / k; return { k, x: clamp((a + b) / 2 - 50, half, END - half), y: 270 + 56 * (k - 1) / 0.42 };
    },
    *play(d, w) {
      const E = w.edie, U = w.gus, s = d.way, mid = () => (E.cx + U.cx) / 2, near = n => Math.abs(E.cx - U.cx) < n && E.ground && U.ground, from = { edie: E.cx, gus: U.cx };          // on his hat is near enough to talk
      d.fork(function* () { for (;;) { s.t++; s.rain = approach(s.rain, s.rainTo, 0.008); yield 1; } });
      d.fork(function* () { for (;;) { if (d.hit('gus', J) && Math.abs(U.cx - CAB) < 110 && !U.still) d.sfx('honk', { who: 'gus' }); yield 1; } });
      d.still(true); yield* d.card('number', { no: 8, title: this.bill.title, sub: this.bill.sub }, 70); d.still(false); for (let i = 1; i <= 40; i++) { s.open = i / 40; yield 1; }
      yield 10; d.glow('edie', 'L', 'home'); d.glow('gus', 'L', 'home'); d.hint('Home is that way. ←', 'Walk together. They only talk when they’re together.', 'Both walk left, as far as the lamp on the corner.');
      d.fork(function* () { yield () => { for (const p of w.players) if (from[p.id] - p.cx > 60) d.lit[p.id] = null; return !d.lit.edie && !d.lit.gus; }; });

      /* Whoever is in front may not walk out of the picture. And nobody walks on past the lamp, one on either side of it: there is something to be said there. */
      d.fork(function* () {
        let held = 0, said = false;
        while (!s.part) {
          const gap = E.cx - U.cx, far = Math.abs(gap) - 760; let on = null;
          if (far > 0) for (const p of w.players) if (p.vx * (p.cx - p.mate.cx) > 0) { p.x -= Math.sign(p.vx) * far; p.vx = 0; on = p.id; }
          for (const p of w.players) if (!p.still && p.vx < 0 && p.cx < CORNER + OUT[p.id] * 30) { p.x -= p.vx; p.vx = 0; }
          held = on ? held + 1 : 0; if (held > 50 && !said) { said = true; d.chat([[on, 'Are you coming?'], [other(on), 'I’m WALKING.']]); }
          yield 1;
        }
      });
      yield () => near(200) && mid() < 1060;
      yield* d.talk([['gus', 'Can I drop you?'], ['edie', dropped(w.stats.falls.edie, E.ground === U)]]);
      yield () => near(200) && mid() < 700;
      yield* d.talk([['gus', 'What time’s your train?'], ['edie', 'Eleven.'], 26, ['gus', 'Ah.', { mood: 'sad' }]]);

      /* Under the lamp. She has a one-way ticket, and she has been calling it a bookmark. */
      yield () => near(150) && mid() < CORNER + 130;
      d.hush(); d.dim(); E.still = U.still = true; const up = w.players.find(p => p.ground === p.mate);
      if (up) { yield* d.talk([[up.id, 'This is my stop.']]); yield* d.walk(up.id, up.mate.cx + (up.mate.cx > 200 ? -64 : 64)); }          // she has been on his hat all evening
      d.face(E.cx < U.cx ? 1 : -1, E.cx < U.cx ? -1 : 1); s.ticket = 1; E.pose = 'shoes'; d.sfx('paper'); yield 96; E.pose = null; E.still = U.still = false;
      yield* this.give(d, w, 'edie', 'his pocket');
      E.pose = 'offer'; d.sfx('paper'); for (let i = 1; i <= 26; i++) { s.ticket = 1 + i / 26; yield 1; } E.pose = null; yield 40;
      yield* d.talk([['edie', 'What train?'], 24, ['gus', 'You’ll lose your place.'], ['edie', 'I know where I was.', { mood: 'glad' }], 30]);

      s.rainTo = 1; d.sfx('rain', { on: true, level: 0.34 }); U.lookAt = { x: U.cx, y: 60 }; yield 110; U.lookAt = null; E.still = U.still = false;
      yield* this.give(d, w, 'gus', 'the hat');
      U.bare = true; for (let i = 1; i <= 28; i++) { s.hat = i / 28; yield 1; } s.hat = 0; E.bare = true; E.wears = 'gus'; d.sfx('hat'); yield 50;
      yield* d.talk([['gus', 'Nice hat.'], ['edie', 'Same hat.'], 44, ['gus', 'Ring me.'], ['edie', 'When?'], ['gus', 'You know when.'], 16]);

      /* They live in opposite directions. Who looks back is up to them. */
      s.part = true; w.edge.only = 'gus'; E.still = U.still = false; d.glow('edie', 'L', 'home'); d.glow('gus', 'R', 'home'); d.hint('Somebody has to go first.', 'Edie lives that way ←, and Gus lives that way →.', 'Edie: walk left, out of the picture. Gus: walk right, to his taxi.'); let idle = 0, said = false;
      const start = { edie: E.cx, gus: U.cx };
      yield () => {
        const seen = {};
        for (const p of w.players) {
          if (s.gone[p.id]) continue; const far = (p.cx - CORNER) * OUT[p.id];
          if (p.id === 'edie' ? p.cx < -24 : p.cx > CAB - 26) { s.gone[p.id] = true; p.away = 1e9; p.vx = 0; d.lit[p.id] = null; if (p.id === 'gus') { s.lamps = 1; d.sfx('door'); } continue; }
          if (d.lit[p.id] && far > 60 && (p.cx - start[p.id]) * OUT[p.id] > 60) d.lit[p.id] = null;          // on the way
          seen[p.id] = p.ground && far > 80 && p.face === -OUT[p.id];
          if (seen[p.id] && !s.look[p.id]) { s.look[p.id] = d.tick; d.memo.looked = d.memo.looked || p.id; }
        }
        if (seen.edie && seen.gus && !said) { said = true; if (s.look.edie === s.look.gus) d.memo.looked = 'both'; d.chat([['gus', 'What?'], ['edie', 'Nothing.']]); }
        idle = !s.gone.edie && !s.gone.gus && Math.abs(E.cx - U.cx) < 130 ? idle + 1 : 0; if (idle === 560) d.chat([['gus', 'Go on, then.'], ['edie', 'I’m going.'], ['gus', 'So am I.'], ['edie', 'Good.']]);
        return s.gone.edie && s.gone.gus;
      };
      d.hint(); d.hush(); yield 50; d.sfx('engine', { on: true, level: 0.3 }); for (let i = 1; i <= 100; i++) { s.cab = i / 100; yield 1; } d.sfx('engine', { on: false }); yield 20; yield* d.black(50);
    },
    /* Bow, close to them, to hand something over. */
    *give(d, w, who, note) {
      const p = w[who], q = p.mate, near = () => Math.abs(p.cx - q.cx) < 78 && p.ground && q.ground && p.ground !== q && q.ground !== p; d.hint('BOW does more than bow.', 'Stand close, and bow.', `${who === 'edie' ? 'Edie' : 'Gus'}: stand beside ${who === 'edie' ? 'him' : 'her'}, and press the key for BOW.`);
      yield () => { const n = near(); d.lit[who] = { key: 'B', note: n ? note : p.ground === q || q.ground === p ? 'side by side' : 'closer' }; return n && p.bow > 0; };
      d.dim(); d.hint(); p.still = q.still = true;
      if (Math.abs(p.cx - q.cx) < 44) yield* d.walk(who, q.cx + (p.cx < q.cx && q.cx > 110 ? -54 : 54));          // not in front of each other
      p.face = q.cx > p.cx ? 1 : -1; q.face = -p.face; yield 24;
    },
    draw(view, d, dt) { if (G.art8) G.art8.street(view, d, dt); },
    glass(view, d) { if (G.art8) G.art8.rain(view, d); },
    after(view, d) { view.missCue(d); },
  });

  /* ---- the telephones ----
     The picture from the very beginning. s.up is how far each receiver is off its hook, s.lit how bright each lamp is. */
  const AT = { edie: { x: 318, y: 316 }, gus: { x: 642, y: 282 } }, KEYS = { edie: { x: 232, y: 452 }, gus: { x: 728, y: 452 } };
  const BY = { edie: { x: 388, y: 318, side: -1, mouth: { x: 300, y: 336, below: true } }, gus: { x: 574, y: 286, side: 1, mouth: { x: 664, y: 306, below: true } } };          // on their own side of the poster
  const HOUR = 660, LAMPS = 15;                                    // eleven o'clock, in minutes; and how many of the town's windows are ever lit
  const home = () => ({ t: 0, off: { edie: false, gus: false }, up: { edie: 0, gus: 0 }, lit: { edie: 0, gus: 0 }, litTo: { edie: 0, gus: 0 }, ring: { edie: 0, gus: 0 }, light: null, clock: HOUR - 2, day: 0, cap: '', say: '', capA: 0, third: 0, thirdTo: 0, town: LAMPS, stars: 3, face: 1, glove: null, card: 0, word: { edie: 0, gus: 0 }, join: 0 });
  function tend(d) {
    const s = d.tele;
    d.fork(function* () {
      for (;;) {
        s.t++; s.capA = approach(s.capA, s.cap ? 1 : 0, 0.05); s.third = approach(s.third, s.thirdTo, 0.06);
        for (const who of WHO) { s.up[who] = approach(s.up[who], s.off[who] ? 1 : 0, 0.07); s.lit[who] = approach(s.lit[who], s.litTo[who], 0.045); s.ring[who] = approach(s.ring[who], s.rung === who ? 1 : 0, 0.2); const p = d.world[who]; p.pose = s.off[who] ? 'phone' : null; }
        yield 1;
      }
    });
  }
  /* The two of them at home. She has not taken the hat off. */
  function indoors(w) {
    w.floor(F, [[0, 960]]); w.edie.place(AT.edie.x, F, -1); w.gus.place(AT.gus.x, F, 1);
    for (const p of w.players) { p.still = true; p.bare = true; } w.edie.wears = 'gus';
  }
  const caption = (s, text) => { s.cap = s.say = text; };
  const BURST = ['The next night. Eleven o’clock.', 'Thursday.', 'They’d kept this up for thirteen years.', 'Another Thursday.', 'Both in. Both engaged.'];
  const SHY = ['Nobody rang. Both were in.', 'Nobody rang. Both were still in.', 'Both of them looked at the telephone.', 'It is only a telephone.'];

  G.scene({
    id: '8.2', act: 8, title: 'Two Windows', bare: true, cards: false, music: null, cut: true, keysAt: KEYS,
    build(w, d) { indoors(w); d.tele = home(); d.voices = AT; },
    *play(d, w) {
      const s = d.tele, C_ = who => d.hit(who, C), lift = who => { s.off[who] = true; d.sfx('receiver', { who }); }; let bursts = 0, shy = 0; d.voices = AT; tend(d); d.memo.nights = 0;
      d.hint('', 'One rings. One waits.', 'Edie: press CALL, once. Gus: hands in your pockets until it rings.');
      yield 120; s.clock = HOUR; d.sfx('strike', { n: 11, gap: 0.62 }); yield 20;

      for (;;) {
        d.memo.nights++; let n = 0, who = null;
        /* Nothing is lit, and nothing says what to do. They have both got a telephone. */
        yield () => { const e = C_('edie'), g = C_('gus'); who = e && g ? 'both' : e ? 'edie' : g ? 'gus' : null; return who || ++n > 480; };
        if (!who) { yield* this.night(d, s, SHY[Math.min(shy++, SHY.length - 1)]); continue; }

        /* Somebody has picked it up. The light goes across the town, and takes its time. The other one may pick theirs up at any moment: two people who press at the same time are never quite at the same time. */
        const first = who === 'both' ? 'edie' : who, last = other(first); let second = false, at = 0; const too = () => { if (!second) { second = true; lift(last); } };
        lift(first); if (who === 'both') too(); for (let i = 0; i < 24; i++) { yield 1; if (C_(last)) too(); } d.sfx('dialling', { who: first }); d.sfx('crossing');
        s.light = { by: first, at: 0, back: 0 };
        yield () => { at += 1 / 150; s.light.at = at; if (C_(last)) too(); return second || at >= 2; };

        if (second) {
          const a0 = at, meet = at + (2 - at) / 2, ticks = Math.max(18, Math.round((2 - at) * 32));
          for (let i = 1; i <= ticks; i++) { s.light.at = a0 + (meet - a0) * i / ticks; s.light.back = (2 - meet) * i / ticks; yield 1; }
          s.light = null; w.stats.beeps++; d.emit('beeps', { x: 480 + (meet - 1) * (first === 'edie' ? 1 : -1) * 200, y: 372 }); yield 116; d.sfx('engaged', { on: true }); yield 70; d.sfx('engaged', { on: false });
          s.off.edie = s.off.gus = false; d.sfx('hangup'); yield 34; bursts++; s.blame = last;
          if (bursts === 3) yield* this.pickles(d, s);
          yield* this.night(d, s, BURST[Math.min(bursts, BURST.length) - 1], bursts === 3);
          if (bursts >= 5) d.fork(this.glove(d, s));
          continue;
        }

        /* It has got there. Nobody in this theatre has ever heard one of these ring. */
        s.light = null; s.rung = last; s.litTo[last] = 1; d.emit('phone', { on: true, who: last }); d.hint(); let r = 0;
        yield () => { if (++r === 100) d.glow(last, 'C'); return C_(last) ? 'yes' : r > 1100 ? 'no' : false; };
        d.dim(); s.rung = null; d.emit('phone', { on: false });
        if (r > 1100) { s.off[first] = false; s.litTo[last] = 0; d.sfx('hangup'); yield 40; yield* this.night(d, s, 'It rang for a long time.'); d.hint('', 'When it rings, pick it up.', 'Whoever’s telephone is ringing: press CALL.'); continue; }
        s.off[last] = true; d.memo.rang = first; d.sfx('receiver', { who: last }); s.litTo[first] = 1; w.edie.face = 1; w.gus.face = -1; yield 40; break;
      }

      /* What has been waiting to be said since the interval. */
      const rang = d.memo.rang, up = other(rang), note = who => d.memo.notes[who === 'edie' ? 0 : 1] || 'NOTHING. JUST RINGING.';
      yield* d.talk([[up, 'Hello?'], 26, [rang, called(d, rang) + '. It’s only me.'], 20, [rang, note(rang), { life: 210 }], 30]);
      d.glow(up, 'C'); yield () => C_(up); d.dim(); yield* d.talk([[up, called(d, up) + '.'], 16, [up, note(up), { life: 210 }], 70]);
    },
    /* A day goes by. On the third of these the clock stops half-way, as if thinking. */
    *night(d, s, text, think) {
      caption(s, text); yield text.length > 24 ? 84 : 56; const len = 110;
      for (let i = 1; i <= len; i++) { const u = ease.inOut(i / len); s.clock = HOUR + 1440 * u; s.day = G.util.sin(Math.PI * u); if (think && i === len / 2) { d.sfx('tick'); yield 180; d.sfx('tick'); } yield 1; }
      s.clock = HOUR; s.day = 0; d.sfx('strike', { n: 2, gap: 0.62 }); yield 24; s.cap = '';
    },
    /* A third window, between their two. */
    *pickles(d, s) {
      yield 30; s.thirdTo = 1; d.sfx('lampon'); d.sfx('window'); yield 50; d.speak('landlady', 'Somebody’s always talking to somebody.', { at: { x: 522, y: 300 }, life: 190 }); yield 200; s.thirdTo = 0; d.sfx('lampout'); yield 40;
    },
    /* Miss Cue has had enough. */
    *glove(d, s) { if (s.glove) return; s.glove = { t: 0, at: s.blame || 'gus' }; while (s.glove.t < 270) { s.glove.t++; if (s.glove.t === 8) d.emit('cue', { level: 1 }); yield 1; } s.glove = null; },
    draw(view, d, dt) { if (G.art8) G.art8.windows(view, d, dt); },
    after(view, d) { if (G.art8) G.art8.front(view, d); view.missCue(d); },
  });

  /* ---- 8.3: how many towns ----
     Every number has a reason. The good ones come out of their own evening. */
  const REASON = {
    edie: { 1: 'See how it goes.', 2: 'One each.', 3: 'And then we’ll see.', 7: 'We were seven.', 11: 'O’clock.', 12: 'That’s the rent.', 13: 'One for every year.', 14: 'Thirteen’s unlucky.', 20: 'That’s half.', 21: 'Key of the door.', 22: 'Two little ducks.', 26: 'One for every letter.', 30: 'Days hath September.', 38: 'Not Goole. Not Hull.', 39: 'Not Goole.', 40: 'I’ll want a cushion.' },
    gus: { 1: 'Then we’d have to talk about it.', 2: 'There and back.', 3: 'It’s always three.', 7: 'We were seven.', 10: 'Leave them wanting.', 11: 'O’clock.', 12: 'You’ve still got my hat.', 13: 'One for every year.', 20: 'I’ll meet you there.', 24: 'I know where to park.', 30: 'You’d see the sea.', 39: 'Not Goole.', 40: 'They’re printed.' },
  };
  const WHY = { edie: ['Final offer.', 'And I sit in the front.', 'I’m not made of towns.', 'Write it down.', 'And you carry the bags.', 'Say it back.'], gus: ['Go on.', 'It’s only driving.', 'I know a short cut.', 'It’s on the way.', 'I’ll go slowly.', 'Round it up.'] };
  function reason(d, who, n, same, i) {
    const w = d.world.stats, m = d.memo;
    if (same) return 'Snap.';
    if (!n) return who === 'edie' ? (m.half === 'big' ? 'You took the big half.' : 'You said “aw”.') : m.half === 'small' ? 'You kept the big half.' : 'You said “sheep”.';
    if (n > 2 && n === w.falls[who]) return 'One for every time you dropped me.';
    if (n > 2 && n === w.beeps) return 'One for every beep.';
    if (n === 5 && m.regulars.length === 5) return 'That’s everybody who likes us.';
    return REASON[who][n] || WHY[who][i % WHY[who].length];
  }

  G.scene({
    id: '8.3', act: 8, title: 'How Many Towns', bare: true, cards: false, music: 'town', cut: true, keysAt: KEYS,
    build(w, d) {
      indoors(w); w.edie.face = 1; w.gus.face = -1; if (!d.tele || !d.tele.up.edie || !d.tele.up.gus || d.tele.join) d.tele = home();
      const s = d.tele; for (const who of WHO) { s.off[who] = true; s.up[who] = s.lit[who] = s.litTo[who] = 1; } s.cap = ''; s.clock = HOUR + 4; s.light = s.glove = null;
      d.tour = { n: { edie: 20, gus: 12 }, show: { edie: 20, gus: 12 }, held: { edie: 0, gus: 0 }, said: { edie: 0, gus: 0 }, did: { edie: false, gus: false }, roll: 0, on: false, same: 0, towns: null, ink: 0, taxi: 0 }; d.voices = BY;
    },
    *play(d, w) {
      const s = d.tele, q = d.tour; d.voices = BY; tend(d);
      yield 40; d.sfx('unroll'); for (let i = 1; i <= 44; i++) { q.roll = i / 44; yield 1; } yield 14;
      yield* d.talk([['edie', 'I thought that was wallpaper.'], 26, ['gus', 'So. How many towns?']]);

      /* Two dials, and one number. */
      q.on = true; d.glow('edie', 'LR'); d.glow('gus', 'LR'); d.hint('It wants one number.', 'Turn your dial till you both say the same. CALL says why.', 'Left is fewer, right is more. Stop on the same number, and leave it there.');
      yield () => {
        for (const who of WHO) {
          const l = d.held(who, L), r = d.held(who, R), v = (r ? 1 : 0) - (l ? 1 : 0), t = q.held[who] = v ? q.held[who] + 1 : 0;
          if (v && (t === 1 || (t > 22 && t % 6 === 0))) { const was = q.n[who]; q.n[who] = clamp(was + v, 0, 40); if (q.n[who] !== was) { d.sfx('dial', { who }); q.did[who] = true; } d.lit[who] = null; }
          q.show[who] += (q.n[who] - q.show[who]) * 0.34; if (Math.abs(q.show[who] - q.n[who]) < 0.02) q.show[who] = q.n[who];
          if (d.hit(who, C)) { q.did[who] = true; d.lit[who] = null; d.speak(who, `${spell(q.n[who])}. ${reason(d, who, q.n[who], q.n.edie === q.n.gus, q.said[who]++)}`, { life: 150 }); }
        }
        const yet = WHO.find(who => !q.did[who]);
        q.same = q.n.edie === q.n.gus && !q.held.edie && !q.held.gus ? q.same + 1 : 0; if (yet && q.same === 40) d.glow(yet, 'C');          // nobody agrees for somebody else
        return q.same > 52 && !yet;
      };
      const n = q.towns = d.memo.towns = q.n.edie; d.dim(); d.hint(); q.show.edie = q.show.gus = n; d.sfx('press'); for (let i = 1; i <= 34; i++) { q.ink = i / 34; yield 1; } yield 70; d.hush();

      /* The first line of the evening, the other way about. It stays up, so that the answer has something to stand beside. */
      const asks = n ? 'edie' : 'gus', is = other(asks);
      if (n) yield* d.talk([['edie', 'How will we get there?'], 54]); d.speak(asks, n ? '…Call me a taxi.' : 'How will I get there?', { life: 1e6 }); yield n ? 90 : 140;
      d.glow(is, 'C'); d.hint(n ? 'She’s waiting.' : 'He’s waiting.', n ? 'He knows this one.' : 'She knows this one.', n ? 'Gus: press CALL.' : 'Edie: press CALL.'); yield () => d.hit(is, C); d.dim(); d.hint(); d.speak(is, n ? 'I AM a taxi.' : '…Call YOU a taxi.', { big: true, life: 170 }); yield 34;
      d.sfx('stamp'); q.taxi = 1; d.emit('jolt', { size: 3 }); yield 110;
      d.hush(); yield* d.talk([['edie', 'Is that your meter running?'], 50]); d.memo.meter = false; d.sfx('meter', { on: false }); d.sfx('clunk'); yield 44; yield* d.talk([['gus', 'No.'], 46]); d.sfx('unroll'); for (let i = 1; i <= 34; i++) { q.roll = 1 - i / 34; yield 1; } yield 16;

      /* One card each, and it is the same card. */
      d.emit('cards', { edie: 'A NIGHT', gus: 'A NIGHT' }); for (let i = 1; i <= 20; i++) { s.card = i / 20; yield 1; } yield 24;
      yield* d.talk([['edie', 'Shall we call it?'], 14]); let tries = 0;
      for (;;) {
        d.glow('edie', 'C'); d.glow('gus', 'C'); let first = null, t = 0, both = false; if (!tries) d.hint('Both of you.', 'Together.', 'Both press CALL at the same moment. Count to three.');
        yield () => {
          const e = d.hit('edie', C), g = d.hit('gus', C);
          if (!first) { if (e && g) both = true; else if (e || g) { first = e ? 'edie' : 'gus'; d.lit[first] = null; d.sfx('call', { who: first }); } } else { t++; if (d.hit(other(first), C)) both = true; }
          for (const who of WHO) s.word[who] = approach(s.word[who], both || first === who ? 1 : 0, 0.05); return both || t > 60;
        };
        if (both) break;
        while (s.word[first] > 0) { s.word[first] = Math.max(0, s.word[first] - 0.035); yield 1; }          // it goes back on its card, and nobody says anything
        if (++tries === 2) d.speak('edie', 'Together, I meant.', { life: 110 });
      }
      d.dim(); d.hint(); d.hush(); d.sfx('chord');
      for (let i = 1; i <= 44; i++) { for (const who of WHO) s.word[who] = approach(s.word[who], 1, 0.09); s.join = clamp((i - 14) / 30, 0, 1); yield 1; } yield 110;

      /* Good night. */
      for (const who of WHO) { s.off[who] = false; s.litTo[who] = 0; d.sfx('lampout', { who }); yield 46; } yield 20;
      while (s.town > 0) { s.town--; d.sfx('lampout', { gain: 0.35 }); yield s.town > 4 ? 6 : 14; } s.face = 0; d.sfx('lampout', { gain: 0.5 }); yield 50;
      while (s.stars > 0) { s.stars--; d.sfx('starout'); yield 46; } yield 60;
      yield* d.talk([['gus', 'Ooh.'], 10, ['edie', 'Council.'], 50]); d.emit('curtain', { up: false }); yield* d.black(60);
    },
    draw(view, d, dt) { if (G.art8) G.art8.windows(view, d, dt); },
    after(view, d) { if (G.art8) G.art8.front(view, d); view.missCue(d); },
  });

  /* ---- the bill ----
     In front of the curtain, with the two of them free to walk about and take as many bows as they like. */
  G.scene({
    id: '8.4', act: 8, title: 'The bill', music: 'credits', cards: false, save: false, last: true, cut: true, board: 'TUCK & BOLSTER', keysLow: true,
    build(w) { w.left = 104; w.right = 856; w.floor(452, [[96, 864]]); w.walls(); w.edie.place(172, 452, 1); w.gus.place(790, 452, -1); for (const p of w.players) p.unseen = true; w.edie.bare = w.gus.bare = true; w.edie.wears = 'gus'; w.gus.wears = 'edie'; },
    heard(d, e) { if (e.kind === 'bow') { d.clap(0.8); d.sfx('cheer'); } },
    *play(d, w) {
      const s = d.last = { page: 0, drop: 0, t: 0 }, took = { edie: false, gus: false }; d.curtain = d.curtainTo = 0; d.clap(1); d.fork(function* () { for (;;) { s.t++; yield 1; } });
      yield 40; for (let i = 1; i <= 40; i++) { s.drop = i / 40; yield 1; } yield 20; d.glow('edie', 'B', 'bow'); d.glow('gus', 'B', 'bow'); let n = 0;
      yield () => { for (const p of w.players) if (p.bow > 0 && !took[p.id]) { took[p.id] = true; d.lit[p.id] = null; } return (took.edie && took.gus) || ++n > 1500; };
      d.dim(); d.clap(1); d.laugh(0.6); yield 90;
      const beside = p => ({ at: () => { const out = p.cx < p.mate.cx ? -1 : 1, x = p.cx + out * 16; return (out < 0 ? x < 240 : x > 720) ? null : { x, y: 428, side: out, mouth: { x, y: p.feet - (p.id === 'gus' ? 55 : 29) } }; } });          // not across the bill; in the corners it does not reach that far
      yield* d.talk([['edie', 'Nice hat.', beside(w.edie)], ['gus', 'Same hat.', beside(w.gus)]]);
      for (let page = 0; page < 2; page++) {
        /* turned when both of them have read it */
        const read = { edie: false, gus: false }; n = 0;
        yield () => {
          n++; for (const who of WHO) { if (n === 110) d.glow(who, 'C', page ? 'good night' : 'next'); if (n > 110 && !read[who] && d.hit(who, C)) { read[who] = true; d.lit[who] = null; d.sfx('flick', { who }); } }
          return (read.edie && read.gus) || n > (page ? 3600 : 2400);
        };
        d.dim(); d.emit('page', {}); for (let i = 1; i <= 24; i++) { s.drop = 1 - i / 24; yield 1; } if (page) break;
        s.page = 1; for (let i = 1; i <= 34; i++) { s.drop = i / 34; yield 1; }
      }
      d.light.footTo = 0; d.house.empty = 1; yield 60; yield* d.black(90);
    },
    edge(view, d, dt) { if (G.art8) G.art8.bill(view, d, dt); },
  });

  /* Much later, and a long way off. */
  G.scene({
    id: '8.5', act: 8, title: 'Much later', bare: true, cards: false, music: null, save: false, last: true, cut: true,
    build(w, d) { w.floor(F, [[0, 960]]); for (const p of w.players) { p.still = true; p.unseen = true; } d.late = { on: 0 }; },
    *play(d) { const s = d.late; yield 250; s.on = 1; d.sfx('lampon', { gain: 0.6 }); yield 84; yield* d.voice('hatman', '…OH! TAXI!', { at: { x: 716, y: 294 }, life: 200 }); yield 40; s.on = 0; d.sfx('lampout', { gain: 0.6 }); yield 90; },
    draw(view, d) { if (G.art8) G.art8.late(view, d); },
  });

  G.act8 = { spell, dropped, reason, called, CAB, CORNER, END, LAMPS, HOUR, AT };
})(globalThis.G = globalThis.G || {});
