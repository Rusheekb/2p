/* act4.js: Soup of the Day. A kitchen, a dining room, and a stage that cannot leave either of them alone. */
(function (G) {
  'use strict';
  const { clamp, approach, smooth, sign } = G.util, { L, R, J } = G.BTN, F = G.STAGE.floor, W = G.STAGE.W;

  /* ---- three things that can be ordered ----
     run    the fastest it slides; soup slops above SLOP
     coast  how quickly it stops if left alone, which in one case is hardly at all */
  G.word('SOUP', {
    how: 'dish', does: 'steam', tint: 'crimson',
    gus: { w: 74, h: 50, run: 2.2, acc: 0.055, turn: 0.1, coast: 0.05, g: 0.6, max: 13, top: true, weight: 2, wind: 0.03 },
    edie: { w: 40, h: 30, run: 2.2, acc: 0.06, turn: 0.11, coast: 0.055, g: 0.5, max: 12, top: false, weight: 1, wind: 0.05 },
  });
  G.word('CANDLE', {
    how: 'dish', does: 'flicker', tint: 'crimson',
    gus: { w: 62, h: 76, run: 2.4, acc: 0.075, turn: 0.13, coast: 0.09, g: 0.6, max: 13, top: false, weight: 2, wind: 0.02, glow: 92 },
    edie: { w: 34, h: 54, run: 2.4, acc: 0.085, turn: 0.14, coast: 0.1, g: 0.5, max: 12, top: false, weight: 1, wind: 0.05, glow: 84 },
  });
  G.word('SPECIAL', {
    how: 'dish', does: 'wobble', tint: 'crimson',
    gus: { w: 74, h: 54, run: 3.4, acc: 0.1, turn: 0.11, coast: 0.014, g: 0.6, max: 13, top: true, weight: 2, wind: 0.03, bounce: 0.74 },
    edie: { w: 40, h: 32, run: 3.4, acc: 0.11, turn: 0.12, coast: 0.014, g: 0.5, max: 12, top: false, weight: 1, wind: 0.05, bounce: 0.78 },
  });
  const SLOP = 1.7, CREEP = 0.9, NOISE = { SOUP: 'steam', CANDLE: 'flicker', SPECIAL: 'wobble' };

  /* Being carried to a table, without anybody to carry you.
     `plate` is the state of the food: how full, how hot (or lit), and whether it is standing on the right mat. */
  G.Player.prototype.dish = function (pad, hit) {
    const n = this.as, w = this.world, dir = (pad & R ? 1 : 0) - (pad & L ? 1 : 0);
    if (this.age < 2 || !this.plate) this.plate = { full: 1, hot: true, ran: 0, slop: 0, rest: 0, warm: 0, gust: 0, mat: false, sent: '', ate: 0 };
    const k = this.plate, was = k.ran;
    if (n.bounce && this.vx === 0 && Math.abs(was) > 0.7) { this.vx = -was * n.bounce; this.act = 14; w.emit('boing', { who: this.id, v: Math.abs(was) }); }
    if (hit & J) { this.act = 20; w.emit(NOISE[this.shape] || 'steam', { who: this.id }); }
    if (w.laid) {                                    // on the table already: it can only lean
      this.lean = approach(this.lean, dir, dir ? 0.07 : 0.03); this.vx = approach(this.vx, 0, 0.4);
    } else {
      const on = k.mat && !k.sent, top = on ? CREEP : n.run, grip = n.bounce ? 0.1 : 0.15;          // the right mat gets hold of it, whatever the thumbs are doing
      if (dir) { this.face = dir; this.vx = approach(this.vx, dir * top, sign(this.vx) === -dir ? n.turn : Math.abs(this.vx) > top ? (on ? grip : 0.05) : n.acc); }
      else this.vx = approach(this.vx, 0, on ? grip : n.coast);
      const v = Math.abs(this.vx); this.lean = approach(this.lean, clamp(-this.vx / n.run, -1, 1), 0.08);
      if (this.shape === 'SOUP' && v > SLOP && k.full > 0) { k.full = Math.max(0, k.full - (v - SLOP) * (w.steady ? 0.006 : 0.014)); if (k.slop++ % 9 === 0) w.emit('slop', { who: this.id, x: this.cx - sign(this.vx) * this.w * 0.42 }); }
    }
    if (k.gust > 0) k.gust--;
    k.ran = this.vx; this.fallBy(n.g, n.max);
  };
  /* A candle that has gone out is only a stick. */
  function snuff(w, p) { p.plate.hot = false; p.as = Object.assign({}, p.as, { glow: 0 }); w.emit('snuff', { who: p.id }); }
  function relight(p) { p.plate.hot = true; p.plate.sent = ''; p.as = G.WORDS[p.shape][p.id]; }

  /* ---- the room ----
     Everything is measured with the kitchen on the left. X() says where that is at the moment. */
  const DOOR = 400, HOT = 457, SIGNS = [['SOUP', 308], ['CANDLE', 228], ['SPECIAL', 148]], TABLES = [580, 690, 800];
  const BESIDE = 24;                  // how far along from the mat the diner sits, so that dinner is not in the way of the face
  const CHIN = 114, TALL = { colonel: 44, widow: 42, poet: 46, aunt: 68, trumpet: 24, nobody: 0 };      // how high they sit, and how high that goes

  const LINES = {
    cold: ['This is COLD.', 'Still COLD.', 'Has this been NEAR a stove?'],
    thin: ['Half of this is on the FLOOR.', 'Where’s the REST of it?', 'I ordered a FULL one.'],
    out: ['It’s gone OUT.', 'This is just a STICK.', 'I can’t see what I’m CROSS about.'],
    wrong: ['I didn’t order THAT.', 'Not MINE.', 'I can’t even SPELL that.'],
    hat: ['I don’t eat off HATS.', 'DOWN here, please.', 'Still a HAT.'],
  };
  const FUSSY = 2;                    // half-empty bowls sent back before they will take what they can get

  class Room {
    constructor(o) {
      Object.assign(this, { layer: 'back', t: 0, side: 1, phi: 0, turning: 0, span: 0, cook: null, windy: true, need: 110, out: 0, back: 0, stood: 0, said: {}, peek: 0, reserved: -1, talking: -1, mumble: 0, spilt: 0, blown: 0, boards: 0, fishing: 0,
        signs: SIGNS.map(([word, b]) => ({ word, b, hit: 0, flip: 0 })), door: { open: 0, hold: 0, bump: 0, wedge: null, wedgeT: 0 },
        gust: { on: false, rest: 0, every: 74, warn: 36, speed: 5, b: 0, t: 0 }, hand: { t: 0, how: '' }, hat: { from: null, t: 99 }, point: { edie: null, gus: null }, look: null }, o);
      this.tables = o.guests.map((who, i) => ({ i, b: TABLES[i], who, no: (o.first || 1) + i, want: null, ate: 0, t: 0, eating: 0, glad: 0, huff: 0, guest: null, seed: i * 37, rise: 0 }));
    }
    X(b) { return this.side > 0 ? b : W - b; }
    at(t) { return this.X(t.b); }
    enter(w) { w.add({ layer: 'mid', draw: r => G.art4.ground(r, this) }); w.add({ layer: 'front', draw: r => G.art4.passing(r, this) }); this.velvet = w.solid(DOOR - 5, -300, 10, F + 300, { cloth: true, skin: 'none', tag: 'door' }); }

    /* These two are called by the script, between one step of the world and the next, when only the director is listening. */
    order(i, word) { const t = this.tables[i]; t.want = { word, t: 0 }; t.ate = 0; t.t = 0; this.world.director.emit('order', { x: this.at(t) }); }
    say(t, text, o) { this.tell(t.i, 26 + text.length * 1.6); return this.world.director.speak('diner', text, Object.assign({ at: () => this.mouth(t) }, o)); }
    tell(i, n) { this.talking = i; this.mumble = Math.round(n); }
    mouth(t) { return { x: this.X(t.b + BESIDE), y: F - CHIN - TALL[t.who] }; }
    remark(t, why) { const n = this.said[why] = (this.said[why] || 0) + 1, list = LINES[why]; this.say(t, list[(n - 1) % list.length]); }

    step(w) {
      this.t++; const quiet = !!this.turning;
      if (this.turning) this.go(w);
      if (this.hat.t < 160) this.hat.t++; if (this.hat.hop > 0) this.hat.hop--; if (this.mumble > 0 && !--this.mumble) this.talking = -1; if (this.hand.how) { if (++this.hand.t > (this.hand.how === 'ring' ? 66 : 150)) this.hand.how = ''; }
      for (const s of this.signs) { if (s.hit > 0) s.hit--; if (s.flip > 0) s.flip--; }
      this.swing(w, quiet);
      for (const t of this.tables) { t.t++; t.rise = approach(t.rise, t.who === 'trumpet' && t.guest && t.guest.shape === 'CANDLE' ? 24 : 0, 1.4); if (t.want) t.want.t++; if (t.glad > 0) t.glad--; if (t.huff > 0) t.huff--; if (t.eating > 0) t.eating--; }
      if (quiet) return;
      this.stock(w); this.hear(w); this.air(w); this.wait(w);
    }
    /* The door opens for anybody, and shuts behind them. It is velvet: nothing said on one side is heard on the other. */
    swing(w, quiet) {
      const q = this.door, x = this.X(DOOR), near = w.director.marksAt || w.players.some(p => !p.away && Math.abs(p.cx - x) < 30);
      if (near || q.wedge === 'in') q.hold = 40; else if (q.hold > 0) q.hold--;
      const to = quiet || q.hold ? 1 : 0, was = q.open; q.open = approach(q.open, to, to ? 0.2 : 0.075); if (q.bump > 0) q.bump--; if (q.wedgeT > 0) q.wedgeT--;
      if (was === 0 && q.open > 0 && !quiet) w.emit('swingdoor', { x }); if (was > 0 && q.open === 0) { q.bump = 14; w.emit('flop', { x }); }
      this.velvet.x = x - 5; this.velvet.on = q.open < 0.4;
    }
    /* Three pictures on the kitchen wall. Stand under one and the word is on your card. */
    stock(w) {
      const p = this.cook && w[this.cook], under = p => this.signs.find(s => Math.abs(p.cx - this.X(s.b)) < 22), s = p && under(p), m = p && p.mate, idle = m && !m.shape && !m.still && m.ground && Math.abs(m.vx) < 0.3 && under(m);
      /* the other one can stand there all night */
      this.fishing = idle ? this.fishing + 1 : 0; if (this.fishing % 130 === 50) { idle.hit = 26; this.hat.hop = 22; w.emit('hat', { x: p.cx }); if (!this.mine) { this.mine = true; w.director.chat([[p.id, 'I’ve got the HAT.', beside(p, { mood: 'smug' })]]); } }
      if (!s || p.shape || p.call || p.still || !p.ground || Math.abs(p.vx) > 1.2) { this.stood = 0; return; }
      if (++this.stood >= 5 && p.card !== s.word) { p.card = s.word; s.hit = 26; w.emit('pickup', { who: p.id, word: s.word }); }
    }
    /* Whoever is still holding on when they get to the doorway is heard from there. */
    hear(w) {
      const p = this.cook && w[this.cook], m = p && p.mate; if (!p || !p.key || p.call || !p.card || this.velvet.on || m.shape) return;
      if (Math.abs(p.cx - this.X(DOOR)) < 27 && Math.abs(m.cx - this.X(HOT)) < 24) p.key = false;
    }
    /* A draught comes in at the far window and runs along the tablecloths. A candle can stand it if the candle is standing. */
    air(w) {
      const g = this.gust, wanted = this.windy && this.tables.some(t => t.want && t.want.word === 'CANDLE'); if (this.boards && this.boards < 80) this.shut(w);
      if (!g.on) { g.rest = wanted ? g.rest + 1 : 40; if (g.rest > g.every) { g.on = true; g.t = 0; g.b = 866; w.emit('draught', { x: this.X(850) }); } return; }
      if (++g.t < g.warn) return;
      const was = g.b; g.b -= g.speed;
      for (const p of w.players) if (p.shape === 'CANDLE' && p.plate && p.plate.hot) { const b = this.X(p.cx); if (b <= was && b > g.b) { if (Math.abs(p.vx) > 0.45) { snuff(w, p); this.blown++; } else { p.plate.gust = 34; w.emit('flicker', { who: p.id }); } } }
      if (g.b < 408) { g.on = false; g.rest = 0; if (this.blown >= 3 && this.windy) { this.windy = false; this.shut(w); } }
    }
    /* Three candles is enough for anybody. Whoever sits nearest to the window sees to it. */
    shut(w) {
      const n = ++this.boards; if (n === 1) w.emit('knock', { x: this.X(850) });
      if (n === 76) this.say(this.tables.filter(t => t.who !== 'nobody').pop(), 'There. I’ve shut the WINDOW.');
    }
    /* Waiting at table. */
    wait(w) {
      for (const t of this.tables) if (t.guest && t.guest.shape !== t.dish) { const p = t.guest, d = w.director; t.guest = null; if (t.want && t.ate > 16) { t.huff = 70; this.sentBack(); this.say(t, this.vanished(d, t, p)); w.emit('gasp', {}); } }
      for (const p of w.players) {
        const k = p.plate; if (!p.shape || !k || p.away || p.stuck) continue; if (k.done) { k.mat = false; continue; }          // nobody orders an empty bowl
        if (!k.hot && Math.abs(p.cx - this.X(HOT)) < 26) { if (++k.warm > 24) { relight(p); k.warm = 0; w.emit('sizzle', { who: p.id }); } } else k.warm = 0;
        const t = this.tables.find(t => Math.abs(p.cx - this.at(t)) < 30), up = p.ground === p.mate, right = !!(t && t.want && t.want.word === p.shape); k.mat = right && !up; if (!up && k.sent.startsWith('hat')) k.sent = '';
        if (!t || Math.abs(p.vx) > (right ? CREEP + 0.05 : 0.06) || (!right && this.gust.on)) { k.rest = 0; continue; }          // going slowly past a table is not the same as stopping at it
        k.rest++;
        const why = !right ? 'wrong' : up ? 'hat' : !k.hot ? (p.shape === 'CANDLE' ? 'out' : 'cold') : p.shape === 'SOUP' && k.full < 0.5 && !k.done && (this.said.thin || 0) < FUSSY ? 'thin' : '';
        if (why) { if (k.rest > (right ? 12 : 50) && k.sent !== why + t.i && !k.done) this.refuse(w, t, p, why); continue; }
        if (k.rest < 8) continue;
        if (!t.guest) { t.guest = p; t.dish = p.shape; w.emit('plop', { x: p.cx }); if (p.shape === 'SOUP' && k.full < 0.5 && !this.licked) { this.licked = true; this.say(t, 'I’ll just lick the BOWL.'); } if (p.mate.ground === p && !this.lady && t.i !== this.reserved) { this.lady = true; this.say(t, 'I didn’t order the LADY.'); } }
        t.eating = 3; t.ate++; k.ate = t.ate / this.need; if (t.i !== this.reserved && t.ate % 36 === 20) w.emit(p.shape === 'CANDLE' ? 'ahh_' : 'spoonful', { x: p.cx });
        if (t.ate >= this.need) { t.want = null; t.guest = null; t.glad = 100; k.done = true; k.sent = 'x'; k.full = 0; this.out++; w.emit(t.i === this.reserved ? 'teacup' : 'served', { x: p.cx, i: t.i, word: p.shape }); }
      }
    }
    vanished(d, t, p) { return p.away ? 'Where did it GO?' : t.dish === 'SOUP' ? (p.id === 'gus' ? 'There’s a MAN in my soup.' : 'There’s a WOMAN in my soup.') : t.dish === 'CANDLE' ? 'Who put the light OUT?' : 'It’s got up and WALKED.'; }
    sentBack() { const m = this.world.director.memo; m.back = (m.back || 0) + 1; this.back++; }
    refuse(w, t, p, why) {
      p.plate.sent = why + t.i; t.huff = 80; p.act = 14; p.vx = -this.side * 2.5; if (t.i === this.reserved) return;
      this.sentBack(); this.remark(t, why); w.emit('returned', { x: p.cx });
    }
    /* Called anywhere but on the hot plate, it is stone cold, and you can see that it is. */
    late(w) {
      for (const e of w.events) {
        if (e.kind === 'turn' && !e.gag) {
          const p = w[e.who], k = p.plate, was = this.left; this.left = null; if (!k || !p.shape) continue;
          if (was && was.p === p && was.word === p.shape && w.tick - was.t < 45 && Math.abs(p.cx - was.x) < 50) p.plate = was.k;          // a thumb slipped. Nothing goes cold as quickly as that
          else if (Math.abs(p.cx - this.X(HOT)) > 27) { k.hot = false; if (p.shape === 'CANDLE') p.as = Object.assign({}, p.as, { glow: 0 }); w.emit('tepid', { who: p.id }); } else w.emit('sizzle', { who: p.id });
        }
        if (/^(release|lost|hush)$/.test(e.kind)) { const p = w[e.who].mate, k = p.plate; this.left = k && k.mat && k.hot && !k.done && !k.sent ? { p, k, word: e.word, x: p.cx, t: w.tick } : null; }
        if (e.kind === 'hush') this.door.bump = 14;
        if (e.kind === 'release' && e.word === 'SOUP') { const k = w[e.who].mate.plate; if (k && !k.done && k.full < 0.5 && ++this.spilt === 3 && !w.steady) { w.steady = true; w.director.chat([[e.who, 'I’ve THICKENED it.', beside(w[e.who], { mood: 'smug' })]]); } }          // three bowls on the floor is enough for anybody
      }
    }

    /* ---- the stage turns ----
       The kitchen and the tables go round. The two of them stay where they are, and find they have each other's job. */
    hatsOff() { this.hat = { from: this.cook, t: 0 }; this.cook = null; }
    ring(how) { this.hand = { t: 0, how: how || 'ring' }; }
    turn(n) { this.span = this.turning = n; this.from = this.phi; this.peek++; this.hat = { from: this.cook, t: 0, slow: n > 70 }; this.cook = this.cook === 'edie' ? 'gus' : 'edie'; for (const t of this.tables) t.guest = null; this.gust.on = false; this.gust.rest = 0; this.world.director.emit('turntable', {}); }
    go(w) {
      this.turning--; const u = 1 - this.turning / this.span; this.phi = this.from + Math.PI * smooth(u);
      const s = G.util.cos(this.phi) >= 0 ? 1 : -1; if (s !== this.side) { this.side = s; for (const p of w.players) p.card = null; }
      if (this.span > 70 && this.turning === this.span - 42) w.emit('turntable', {});
      if (!this.turning) { this.phi = this.side > 0 ? 0 : Math.PI; w.emit('jolt', { size: 3 }); w.emit('clunk', { x: 480 }); for (const x of [150, 330, 480, 640, 820]) w.emit('puff', { x, y: F, n: 3 }); }
    }
    draw(r) { G.art4.room(r, this); }
    over(r) { G.art4.above(r, this); }
    light(r) { return G.art4.roomLight(r, this); }
  }

  function* revolve(d, w, n) {
    const q = w.room; d.hint(); d.dim(); q.point.edie = q.point.gus = null; q.ring(); yield 20; d.sfx('ding', { x: 480 }); yield 8; d.sfx('ding', { x: 480 });
    d.still(true); yield 6; d.hush(); q.turn(n); yield () => !q.turning; yield 6; d.still(false);
  }

  /* Still holding on to an empty bowl. */
  const stale = c => !!(c.mate.shape && c.mate.plate && c.mate.plate.done);
  /* Somebody's first go at a job: an arrow over the next place to stand, and a light on the key that does it. */
  function coach(d, w) {
    const q = w.room, c = w[q.cook], m = c.mate, open = q.tables.filter(t => t.want), t = open.find(t => t.want.word === (m.shape || c.card)) || open[0]; q.point.edie = q.point.gus = null;
    if (!t || q.turning) { d.dim(); return; }
    const k = m.plate, point = (p, b, y) => { q.point[p.id] = { x: q.X(b), y }; };
    if (m.shape) {
      const bad = stale(c) || m.shape !== t.want.word || !k.hot || (m.shape === 'SOUP' && k.full < 0.5 && (q.said.thin || 0) < FUSSY), there = Math.abs(m.cx - q.at(t)) < 24;
      d.glow(c.id, bad || Math.abs(m.cx - c.cx) > 110 ? 'C' : null, bad ? 'let go' : 'keep holding'); d.glow(m.id, !bad && !there ? 'LR' : null, 'slide'); if (!bad && !there) point(m, t.b, F - 6); return;          // one light at a time until there is room for two
    }
    const has = c.card === t.want.word, door = Math.abs(c.cx - q.X(DOOR)) < 27, ready = Math.abs(m.cx - q.X(HOT)) < 24;
    if (!has) point(c, q.signs.find(s => s.word === t.want.word).b, F - 62); else if (!door) point(c, DOOR, F - 62);
    if (!ready) point(m, HOT, F - 6);
    d.glow(c.id, has && door && ready ? 'C' : null, 'hold'); d.glow(m.id, null);
  }

  /* The last card is about whichever dish they are busy with. */
  function last(w) {
    const q = w.room, c = q.cook && w[q.cook], has = c && (c.mate.shape || c.card), t = q.tables.find(t => t.want && t.want.word === has) || q.tables.find(t => t.want), word = t ? t.want.word : '';
    return LAST + (word === 'SOUP' && !w.steady ? ' Soup: ease off when it slops.' : word === 'CANDLE' && q.windy ? ' Stop while the cloths are moving.' : '');
  }

  /* Orders in, and nothing more until they have all been eaten. */
  function* round(d, w, list, o) {
    const q = w.room; o = o || {}; let idle = 0, out = q.out, held = 0;
    for (const [i, word] of list) { q.order(i, word); if (list.length > 1) yield 24; }
    yield () => {
      const c = w[q.cook], empty = c && stale(c); if (q.out !== out) { out = q.out; idle = 0; }
      if (o.coach && (q.out === (o.from === undefined ? out : o.from)) || ++idle > 60 * 15) coach(d, w);
      else if (empty && ++held > 50) d.glow(c.id, 'C', 'let go');
      else if (idle === 1 || (held && !empty)) { held = 0; d.dim(); q.point.edie = q.point.gus = null; }
      if (d.cue && !(d.cueFor > 0)) d.cue[2] = last(w); if (o.tick) o.tick(); return list.every(([i]) => !q.tables[i].want);
    };
    d.dim(); q.point.edie = q.point.gus = null;
  }

  /* A line said over whatever either of them has on: she has to be read above his hat. */
  const beside = (p, o) => { const q = p.world.room, cook = q && q.cook, near = Math.abs(p.mate.cx - p.cx) < 110; return Object.assign({ at: () => ({ x: p.cx, y: p.y - (q && q.cook === p.id ? p.id === 'edie' ? 27 : 31 : 1) }), up: p.id === 'edie' && near ? cook === 'gus' ? 62 : cook === 'edie' ? 24 : 34 : 0 }, o); };
  const LAST = 'Cook: stand under the same picture in the KITCHEN, come back to the door, hold CALL. Waiter: stand on the hot plate, then slide to that table and stay there.';

  /* ---- 4.1 First Sitting ---- */
  G.scene({
    id: '4.1', act: 4, title: 'First Sitting', set: 'restaurant', music: 'soup', board: 'SOUP OF THE DAY', speed: 1, beds: { murmur: 0.22 },
    bill: { title: 'Soup of the Day', sub: 'On a revolving stage.' },
    build(w) {
      w.floor(F, [[30, 930]]); w.walls(); w.room = w.add(new Room({ guests: ['colonel', 'widow', 'poet'] })); w.room.door.wedge = 'in'; w.room.door.open = 1;
      w.edie.place(340, F, 1); w.gus.place(520, F, -1);
    },
    *play(d, w) {
      const q = w.room, m = d.memo, was = m.special; m.back = 0; m.special = null; d.cards(null, null); d.still(true);
      yield* d.number(4, 'Soup of the Day', 'On a revolving stage. Patrons seated at Table Nine do so at their own risk.');
      yield 26;
      yield* d.talk([['edie', 'Have you ever waited?'], ['gus', 'Thirteen years.']]); d.emit('cough', {}); yield 44;
      yield* d.talk([['edie', 'On TABLES.']]); d.laugh(0.6); yield 20;
      q.cook = 'edie'; q.hat = { from: 'up', t: 0 }; yield 26; d.sfx('hat', { x: 340 }); yield 30; d.still(false);

      /* a calm look first: one order, the near table, and a loaf in the door */
      d.hint('Stand by a word to pick it up.', 'Stand in the doorway. They can hear you from there.', LAST);
      yield* round(d, w, [[0, 'SOUP']], { coach: true });
      d.hint(); yield 34; q.say(q.tables[0], 'Any BREAD with it?', { life: 110 }); yield 62;
      q.door.wedge = 'out'; q.door.wedgeT = 40; q.door.hold = 0; d.sfx('whoosh', { x: 420 }); yield 38; q.tables[0].bread = q.t; d.sfx('munch', { x: 604 }); d.laugh(0.4, 14); yield 34;

      d.hint('A candle doesn’t care for a draught.', 'When the tablecloths flutter, stand still.', LAST);
      yield* round(d, w, [[1, 'CANDLE']]);
      d.hint(); yield 40;

      /* a thing with no name yet */
      q.tell(2, 70); yield* d.talk([['diner', 'Waiter! What’s the Special?', { at: q.mouth(q.tables[2]) }], ['gus', 'Depends what you call it.', { mood: 'smug' }]]); d.hush(); yield 8;
      m.special = String(yield* d.write({ ask: 'WHAT IS THE SPECIAL?', note: 'You are stuck with it for the night. Type it, or pick one.', list: ['KEITH', 'BROWN', 'THE USUAL', 'LEFTOVERS', 'A SURPRISE'], max: 12, value: was, label: 'The name of the Special' })).toUpperCase() || 'KEITH';
      q.signs[2].flip = 40; d.sfx('stamp', { x: 148 }); yield 30;
      d.hint('Two tables. Either will wait.', 'Soup slops if it’s rushed. The Special bounces.', LAST);
      yield* round(d, w, [[2, 'SPECIAL'], [1, 'SOUP']]);
      yield 26;

      /* round it goes */
      yield* revolve(d, w, 100); d.laugh(0.5); yield 16;
      yield* d.talk([['gus', 'Where did the tables go?', beside(w.gus, { mood: 'worry' })], ['edie', 'I’ve GOT them. You’re cooking.', beside(w.edie, { mood: 'smug' })]]);
      d.hint('Same job. You’ve swapped.', 'Gus: stand in the doorway to be heard. Edie: hot plate first.', LAST);
      yield* round(d, w, [[1, 'SOUP'], [0, 'CANDLE']], { coach: true, from: q.out });
      yield 16;
      d.hint('Two more, and then a sit-down.', 'Soup slops if it’s rushed. The Special bounces.', LAST);
      yield* round(d, w, [[0, 'SPECIAL'], [2, 'SOUP']]);
      d.hint(); yield 44; q.hatsOff(); yield 40;
      d.marks(q.X(HOT), q.X(SIGNS[0][1]) - 7); yield* d.closing('soup');          // her on the hot plate, him under his own sign
    },
    heard(d, e) {
      const w = d.world, q = w.room;
      if (e.kind === 'hush' && !d.padded && !d.sheet && q.cook === e.who) { d.padded = true; const c = w[e.who], m = c.mate; d.chat([[m.id, 'Pardon?', beside(m)], [c.id, `I said ${d.printed(e.word)}.`, beside(c)], [m.id, 'PARDON?', beside(m)], 10, [c.id, 'It’s the DOOR. Hang on.', beside(c)]]); }
    },
    seen(v, e) { G.art4.seen(v, e); },
  });

  /* ---- 4.2 Second Sitting ----
     Every order is also something else, and the dish answers back. */
  const one = d => 'One ' + d.printed('SPECIAL').replace(/^(A|AN|THE) /, '') + '.';
  const ROW = [
    { by: 'edie', i: 0, word: 'SOUP', ask: () => 'One soup.', but: 'COLD.', back: 'YOU let it stand.', ha: 0.35 },
    { by: 'gus', i: 1, word: 'SPECIAL', ask: one, but: 'Nobody ASKED for it.', back: 'Everybody LAUGHED at it.', ha: 0.5 },
    { by: 'edie', i: 1, word: 'CANDLE', ask: () => 'One candle.', but: 'OUT.', back: 'There was a DRAUGHT.', ha: 0.35 },
    { by: 'gus', i: 0, word: 'SOUP', ask: () => 'One soup.', but: 'I was still EATING that.', back: 'It was going COLD.', ha: 0.5 },
    { by: 'edie', i: 2, word: 'SPECIAL', ask: () => 'Table six.', but: 'They’ve been WAITING.', back: 'Table six KNOWS where I live.', level: 0.34, dark: 0.16 },
    { by: 'gus', i: 2, word: 'SPECIAL', ask: one, but: 'I know what table six LIKES.', back: 'Table six has gone OFF it.', level: 0.26, dark: 0.3 },
    { by: 'edie', i: 2, word: 'CANDLE', ask: () => 'One candle.', but: 'I left it IN THE WINDOW.', back: null, level: 0.14, dark: 0.46 },
  ];
  G.scene({
    id: '4.2', act: 4, title: 'Second Sitting', set: 'restaurant', music: 'soup', board: 'SOUP OF THE DAY', speed: 1.12, beds: { murmur: 0.22 },
    build(w) {
      w.floor(F, [[30, 930]]); w.walls(); w.steady = true; w.room = w.add(new Room({ guests: ['aunt', 'trumpet', 'nobody'], first: 4, reserved: 2, need: 104, cook: 'edie', peek: 2 })); w.room.gust.every = 120; w.room.gust.speed = 4.2;
      w.edie.place(330, F, 1); w.gus.place(500, F, -1);
    },
    *play(d, w) {
      const q = w.room, E = w.edie, U = w.gus; d.cards(null, null); yield 24;
      for (const [n, x] of ROW.entries()) {
        const c = w[x.by], m = c.mate, t = q.tables[x.i], up = m.id === 'gus' ? 70 : 88; let held = 0, said = 0, mark = 0;
        if (x.level) { d.emit('level', { level: x.level }); d.emit('loop', { name: 'murmur', level: x.level * 0.4 }); d.light.darkTo = x.dark; } if (n === 6) q.windy = false;
        const at = () => ({ x: clamp(c.cx - q.side * 8, 230, 730), y: c.y - 40 });
        d.hint('Same job. Look at the bubble.', 'The bell goes after every dish. Look which side you’re on.', LAST);
        yield* round(d, w, [[x.i, x.word]], { tick() {
          const on = c.call && c.call.state === 'on' && m.shape === x.word && m.plate && m.plate.hot;
          /* stop calling, and they stop arguing. What was cut short is said again. */
          if (!on) { if (held) { if (said && held - mark < 46) said--; d.hush(); q.look = null; mark = 0; } held = 0; return; }
          held++; const say = (n2, who, text, o) => { said = n2; mark = held; q.look = who; d.speak(who, text, o); };
          if (said === 0) say(1, c.id, x.ask(d), { at, life: 70 }); else if (said === 1 && held - mark > (mark ? 44 : 0)) say(2, c.id, x.but, { at, life: 126 });
          else if (said === 2 && held - mark > (mark ? 84 : 20) && (t.ate > 4 || held - mark > 150)) { if (x.back) { say(3, m.id, x.back, { up, life: 130, mood: 'smug' }); if (x.ha) d.laugh(x.ha, x.back); } else { said = 3; q.look = m.id; } }
        } });
        if (n < 6) { yield 14; yield* revolve(d, w, 54); q.look = null; } else t.lit = true;
      }
      /* the bell is picked up, and put down again */
      d.hint(); d.dim(); d.emit('level', { level: 0.05 }); d.emit('loop', { name: 'murmur', level: 0.04 }); yield 40; q.ring('hush'); yield 58; d.sfx('bell-down', { x: 480 }); yield 50;
      yield d.until(() => !U.shape, 90); d.still(true); yield 20; d.face(1, -1); q.look = 'gus';
      yield* d.talk([['gus', '…One soup.', beside(U)], 14, ['edie', '…One soup.', beside(E)], 30]); q.look = null; d.light.darkTo = 0; q.tell(1, 60);
      yield* d.talk([['diner', 'Are you two married?', { at: q.mouth(q.tables[1]) }]]); yield* d.talk([['edie', 'Worse. We shared a van.', beside(E)]]);
      d.laugh(0.95); d.emit('level', { level: 0.45 }); d.emit('loop', { name: 'murmur', level: 0.22 }); yield 60; q.hatsOff(); yield 34; d.still(false);
      d.marks(315, HOT); yield* d.closing('kettle');          // the kettle by the stove, the pot on the hot plate
    },
    seen(v, e) { G.art4.seen(v, e); },
  });

  /* ---- 4.3 Table Nine ---- */
  const TOP = 352, SPOONS = 8, SIP = 60, WARN = 45, BLOW = 40;
  /* She has been coming here for years, and has never been seen to swallow. */
  class Nine {
    constructor(o) { Object.assign(this, { x: 480, layer: 'back', t: 0, sip: 0, n: 0, on: false, still: 0, gale: null, fly: null, state: 'glare', glass: 0, glassUp: 0, litUp: 0, sink: 0, talk: 0, ready: 0, dip: 0 }, o); }
    /* The spoon goes round while there is something to eat and a light to eat it by. It never goes back. */
    step(w) {
      this.t++; if (this.state === 'gone' && this.sink < 1) this.sink = Math.min(1, this.sink + 0.02); if (this.talk > 0) this.talk--; const U = w.gus, E = w.edie, soup = U.shape === 'SOUP' && !U.stuck, lit = E.shape === 'CANDLE' && E.plate && E.plate.hot;
      this.soup = soup; this.lit = lit; this.litUp = approach(this.litUp, lit ? 1 : 0, 0.05); this.glassUp += ((this.glass ? 1 : 0) - this.glassUp) * 0.12; if (this.gale) this.blow(w, E); if (this.fly) this.buzz(w);
      this.ready = approach(this.ready, this.state === 'eat' && (soup || this.n + this.sip > 0) ? 1 : 0, 0.045); this.dip += ((soup ? 1 : 0) - this.dip) * 0.16;          // the spoon comes down off its elbow
      this.on = this.state === 'eat' && soup && lit && this.ready === 1 && !(this.fly && this.fly.sat);
      if (!this.on) { this.still++; return; }
      this.still = 0; this.sip++;
      if (this.sip === 30) w.emit('spoonful', { x: U.cx });
      if (this.sip >= SIP) { this.sip = 0; this.n++; U.plate.full = 1 - this.n / (SPOONS + 1); if (this.n >= SPOONS) this.state = 'done'; w.emit('spoon', { n: this.n }); }
    }
    blow(w, E) {
      const g = this.gale; g.t++;
      if (g.t === WARN) w.emit('gust', { x: g.dir > 0 ? 120 : 840 });
      if (g.t > WARN + 12 && g.t < WARN + BLOW && this.lit) { E.plate.gust = 20; if (E.lean * g.dir < 0.45) { snuff(w, E); g.lost = true; } }
      if (g.t > WARN + BLOW + 30) this.gale = null;
    }
    buzz(w) {
      const f = this.fly; f.t++; if (!f.sat && !f.off && f.t % 64 === 1) w.emit('buzz', { x: 560 - f.t * 0.6 }); if (f.t > 40 && !f.sat && !f.off && this.n >= 5 && this.sip >= 30 && this.sip < 37) { f.sat = true; w.emit('fly', { x: 478 }); }
      if (f.off && ++f.off > 90) this.fly = null;
    }
    late(w) { const f = this.fly; if (f && f.sat && w.events.some(e => e.kind === 'steam' && e.who === 'gus')) { f.sat = false; f.off = 1; w.emit('boing', { who: 'gus' }); } }
    draw(r) { G.art4.nine(r, this); }
    over(r) { G.art4.spoon(r, this); }
    glow(r) { G.art4.nineGlow(r, this); }
    light(r) { return G.art4.nineLight(r, this); }
  }
  G.scene({
    id: '4.3', act: 4, title: 'Table Nine', set: 'nine', music: 'soup', board: 'SOUP OF THE DAY', speed: 1.24, dark: 0.66, foot: 0.5, level: 0.3,
    build(w) {
      w.floor(TOP, [[30, 930]], { skin: 'none', tag: 'table' }); w.walls(); w.laid = true;
      for (const [x, tag] of [[196, 'mill'], [716, 'bottle']]) w.solid(x, -300, 44, TOP + 300, { skin: 'none', tag });          // as tall as it takes: she can stand on his head
      w.nine = w.add(new Nine());
      w.gus.place(400, TOP, 1); w.edie.place(572, TOP, -1); w.gus.home = { x: 400, feet: TOP }; w.edie.home = { x: 572, feet: TOP };
    },
    *play(d, w) {
      const q = w.nine, E = w.edie, U = w.gus, NINE = { x: 480, y: 122 }; d.cards(null, null); d.light.tone = '#1c0f1e'; d.still(true); yield 40;
      q.glass = 1; d.sfx('squeak', { x: 480 }); yield 70;
      q.talk = 30; yield* d.talk([['nine', 'Soup.', { at: NINE }], 24]); q.talk = 60; yield* d.talk([['nine', 'By CANDLELIGHT.', { at: NINE }]]); q.glass = 0; d.cards('SOUP', 'CANDLE'); d.still(false); q.state = 'eat'; q.still = 0;
      const help = () => d.hint('One of you is dinner. One of you is lighting.', 'Soup first, then the candle. Not in the same breath.', 'Edie: hold CALL. Gus: wait a second, then hold CALL. Nobody let go. Lean away from the draught. Steam at the fly.');
      /* The window, somebody at the edge of the table with a cold, and the window again. The key for it is lit the first time, and after that only when it has gone wrong. */
      const BLOWS = [[2, 1], [5, -1], [7, 1]], AUNT = { x: 794, y: TOP - 96 }; let blown = 0, flew = false, had = 0, slip = 0; help();
      yield () => {
        /* one key at a time, and never in the same breath */
        const e = E.call, g = U.call, ready = c => !c || c.t >= 45;
        if (!q.gale && blown < BLOWS.length && q.n === BLOWS[blown][0] && q.on && q.sip > 6) {
          const dir = BLOWS[blown++][1]; q.gale = { t: 0, dir }; d.emit('draught', { x: dir > 0 ? 120 : 840 });
          if (dir < 0) d.fork(function* () { d.speak('diner', 'Ah… ah…', { at: AUNT, life: WARN + 6 }); yield WARN; d.speak('diner', 'TCHOO!', { at: AUNT, life: 84, mood: 'shout' }); });
        }
        if (q.gale && q.gale.lost) slip = 600; else if (slip) slip--;
        const told = blown < 2 || slip > 0;
        if (!flew && q.n >= 4 && q.on && q.sip > 40) { flew = true; q.fly = { t: 0, sat: false, off: 0 }; }
        d.dim(); if (q.n !== had) { had = q.n; help(); }
        if (!(e && g) && q.still < 200 && !E.key && !U.key && !slip) return q.state === 'done';          // they have done this before. Let them settle who goes first
        if (!e) { if (E.key) d.glow('edie', 'C', 'let go'); else if (ready(g)) d.glow('edie', 'C', 'hold'); } else if (!g) { if (U.key) d.glow('gus', 'C', 'let go'); else if (ready(e)) d.glow('gus', 'C', 'hold'); }
        else if (E.shape && E.plate && !E.plate.hot) d.glow('gus', 'C', 'let go');
        else if (told && q.gale && q.gale.t < WARN + BLOW && !q.gale.lost) d.glow('edie', q.gale.dir > 0 ? 'R' : 'L', 'lean');
        else if (q.fly && q.fly.sat && q.still > 130) d.glow('gus', 'J', 'steam');
        return q.state === 'done';
      };
      d.dim(); d.hint(); d.hush(); d.still(true); d.emit('stopdead', {}); yield 50; q.state = 'think'; q.glass = 1; d.sfx('squeak', { x: 480 }); yield 100; q.glass = 0; yield 46;
      q.talk = 40; yield* d.talk([['nine', '…Adequate.', { at: NINE, life: 150 }]]);
      q.state = 'glad'; d.laugh(1); d.clap(1); d.emit('adored', {}); d.emit('burst', { x: 480, y: 200, r: 90, tint: 'straw' }); d.light.darkTo = 0.2; yield 150;
      q.state = 'gone'; d.sfx('seat', { x: 480 }); yield 54; d.still(false); d.band('soup', { level: 0.5 });              // she has seen a better seat
      d.marks(551, 409, TOP, TOP); yield* d.closing('ham');

      yield 60; d.regular('nine'); yield 50; d.heckle('nine', '…Good egg.', { life: 160 }); yield 40; d.laugh(0.7); yield 110;
      d.still(true); yield* d.curtainDown();
      yield* d.card('notice', G.notice4(d), 110);
    },
    seen(v, e) { G.art4.seen(v, e); },
  });

  /* The late edition. */
  G.notice4 = d => {
    const m = d.memo, n = m.back || 0, it = d.printed('SPECIAL'), bits = [];
    if (m.half === 'big') bits.push('There was one sandwich, and it is understood that Mr Bolster took the larger half. He calls it the nearer half.');
    else if (m.half === 'small') bits.push('There was one sandwich, and it is understood that Mr Bolster took the smaller half. Miss Tuck saw him do it.');
    else if (m.half === 'fair') bits.push('There was one sandwich, and it was cut exactly in two. Neither of them trusts it.');
    bits.push(`The Special was called ${it}. People asked for it by name.`);
    bits.push(n ? `Dishes were sent back ${G.times(n)}.` + (n > 5 ? ' The kitchen has asked for them to be sent back quietly.' : '') : 'Not one dish was sent back, and the kitchen is being looked into.');
    bits.push('Table Nine had not finished a soup in thirty years. She described this one as adequate, and had to be helped to a better seat.');
    return { title: 'TABLE NINE FINISHES HER SOUP', text: bits.join(' ') };
  };
  G.Room = Room;
  G.dining = { DOOR, HOT, TABLES, SIGNS, BESIDE, CHIN, TOP, SPOONS, SIP, WARN, BLOW, coach, round };
})(globalThis.G = globalThis.G || {});
