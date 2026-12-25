/* act4.test.js: the act as it should go, and then as it will. */
'use strict';
const test = require('node:test'), assert = require('node:assert');
const { G, K, play } = require('../bots'), bots = require('./act4.bots');
const { L, R, J, B, C } = K, { pace } = bots, ALL = ['4.1', '4.2', '4.3'], ROOM = ['4.1', '4.2'];
require('../sit')('act4', bots);

/* Some nonsense first, and then they pull themselves together. */
const then = (a, b) => function* (me, w, d) { yield* a(me, w, d); yield* b(me, w, d); };
const both = (id, f) => ({ edie: then(f, bots[id].edie), gus: then(f, bots[id].gus) });
const sat = (id, pair, o) => { const r = play(id, pair, Object.assign({ memo: bots.memo, limit: 60 * 60 * 5 }, o)); assert.ok(r.done, `${id} stuck: ` + JSON.stringify({ e: [r.w.edie.cx | 0, r.w.edie.card, r.w.edie.shape], g: [r.w.gus.cx | 0, r.w.gus.card, r.w.gus.shape], said: r.lines.slice(-3) })); return r; };
const at = f => { try { return f(); } finally { pace.late.edie = pace.late.gus = pace.wild = 0; } };

test('slow hands, quick hands, one of each', () => at(() => {
  for (const id of ALL) for (const [e, g] of [[10, 0], [0, 10], [20, 20], [20, 0], [0, 20], [45, 5], [5, 45]]) { Object.assign(pace.late, { edie: e, gus: g }); const r = sat(id, bots[id]); assert.ok((r.d.memo.back || 0) <= 3, 'a wall, not a mistake'); assert.strictEqual(r.w.stats.beeps, 0); }
}));
test('a waiter who runs everywhere is found out, and is fed in the end', () => at(() => {
  pace.wild = 1; const r = sat('4.1', bots['4.1']); assert.ok(r.d.memo.back >= 1); assert.ok(r.ticks < 60 * 150);
}));
test('all the keys at once, for forty seconds', () => {
  const mash = seed => function* (me) { const g = new G.util.Rng(seed * 31 + (me.id === 'gus' ? 5 : 0)); for (let t = 0; t < 2400;) { const k = g.pick([0, L, R, C, J, L | C, R | C, R | J, L | J, C | J, B]), m = g.int(3, 70); for (let i = 0; i < m; i++, t++) yield k; } };
  for (const id of ALL) for (const s of [1, 2, 3, 4, 5]) sat(id, both(id, mash(s)));
});
test('nothing at all, for a minute', () => { for (const id of ALL) sat(id, both(id, function* () { yield* K.wait(3600); })); });
test('both of them in the doorway, both of them on the plate, both of them calling', () => {
  for (const id of ROOM) for (const b of [400, 457, 800, 148]) sat(id, both(id, function* (me, w) { for (let t = 0; t < 1500; t++) yield Math.abs(me.cx - w.room.X(b)) > 14 ? K.toward(me, w.room.X(b), 9) : t % 160 < 90 ? C : 0; }));
});
test('they let go the moment it gets there', () => {
  const nervous = id => function* (me, w, d) { const g = bots[id][me.id](me, w, d); let quit = 0; for (;;) { const k = g.next().value | 0, m = me.mate; if (quit > 0) quit--; else if (m.plate && m.shape && m.plate.ate > 0.4 && w.tick % 3 === 0 && (me.scared = (me.scared || 0) + 1) < 5) quit = 30; yield quit ? k & ~C : k; } };
  for (const id of ROOM) { const r = sat(id, { edie: nervous(id), gus: nervous(id) }); assert.ok(r.lines.some(s => /soup\.|light OUT|WALKED/.test(s)), 'and nobody at the table said a thing'); }
});

/* What the diners will and will not have. */
const go = (q, me, b) => K.toward(me, q.X(b), 8);
test('called anywhere but on the hot plate, it is cold; and it warms up again there', () => {
  let cold = false, warm = false; const pair = {
    * edie(me, w) { for (;;) { const q = w.room; yield me.still ? 0 : me.card !== 'SOUP' ? go(q, me, 308) : Math.abs(me.cx - 400) > 9 ? go(q, me, 400) : Math.abs(me.mate.cx - 530) < 14 || me.call ? C : 0; } },
    * gus(me, w) { while (me.still || !me.shape) yield me.still ? 0 : go(w.room, me, 530); while (!w.room.said.cold) yield go(w.room, me, 580); yield* K.wait(20); for (;;) yield me.plate && !me.plate.hot ? go(w.room, me, 457) : 0; } };
  const r = play('4.1', pair, { memo: bots.memo, limit: 60 * 40, watch(t, d, w) { if (w.gus.plate && w.gus.shape && !w.gus.plate.hot) cold = true; if (cold && w.gus.shape && w.gus.plate.hot) warm = true; } });
  assert.ok(cold && warm); assert.ok(r.lines.includes('diner: This is COLD.')); assert.strictEqual(r.d.memo.back, 1);
});
/* A room with one order in it, for the middle table unless it says otherwise, and Edie at the door calling it. */
const small = (word, i = 1) => { const w = new G.World({ seed: 3 }), said = []; w.director = { speak(who, text) { said.push(text); }, chat(list) { for (const x of list) if (x[1]) said.push(x[1]); }, memo: {} }; w.floor(424, [[30, 930]]); const q = w.room = w.add(new G.Room({ guests: ['colonel', 'widow', 'poet'] })); w.edie.place(320, 424, 1); w.gus.place(457, 424, 1); w.edie.card = word; q.door.wedge = 'in'; q.cook = 'edie'; q.tables[i].want = { word, t: 0 }; return { w, q, said }; };
test('a candle can stand a draught, if it stands', () => {
  for (const moves of [false, true]) {
    const { w } = small('CANDLE'); let out = false; for (let t = 0; t < 420; t++) { w.step(C, !moves ? 0 : t % 120 < 60 ? R : L); if (w.events.some(e => e.kind === 'snuff')) out = true; } assert.strictEqual(out, moves);
  }
});
test('going slowly past a table is not stopping at it, and nor is standing still in a wind', () => {
  let { w, q, said } = small('SOUP'); for (let t = 0; t < 2600 && q.tables[1].want; t++) w.step(C, t % 16 < 6 ? R : 0); assert.ok(!q.tables[1].want, 'never got there'); assert.deepStrictEqual(said, []);
  ({ w, q, said } = small('CANDLE')); while (!w.gus.shape) w.step(C, 0); w.gus.x = 580 - w.gus.w / 2; Object.assign(q.gust, { on: true, t: 0, b: 866 }); let stood = 0; while (q.gust.on) { w.step(C, 0); stood++; }
  assert.ok(stood > 100 && w.gus.plate.hot); assert.deepStrictEqual(said, []); for (let t = 0; t < 70; t++) w.step(C, 0); assert.deepStrictEqual(said, ['I didn’t order THAT.'], 'and somebody who just stops there is told');
});
/* A thumb that sees where it is a little after everybody else. */
test('late thumbs can stop anything on any mat', () => {
  for (const word of ['SOUP', 'CANDLE', 'SPECIAL']) for (const i of [0, 1, 2]) for (const late of [0, 6, 12, 18, 25]) {
    const { w, q } = small(word, i), seen = []; q.windy = false; w.steady = true; let t = 0;
    for (; t < 480 && q.tables[i].want; t++) { seen.push(w.gus.cx); const dx = q.at(q.tables[i]) - seen[Math.max(0, t - late)]; w.step(C, !w.gus.shape || Math.abs(dx) < 14 ? 0 : dx > 0 ? R : L); }
    assert.ok(!q.tables[i].want, `${word} went to and fro past table ${i + 1}, ${late} late`);
  }
});
test('three candles blown out, and somebody shuts the window', () => {
  const { w, q, said } = small('CANDLE'); let out = 0, after = 0; w.edie.x = 400 - w.edie.w / 2;
  for (let t = 0; t < 60 * 60 && q.tables[1].want; t++) {
    const g = w.gus, dead = g.shape && !g.plate.hot, home = Math.abs(g.cx - 457) < 12, dx = q.at(q.tables[1]) - g.cx;
    w.step(dead || !(g.shape || home) ? 0 : C, !g.shape ? K.toward(g, 457, 10) : !q.boards ? (t % 60 < 30 ? R : L) : Math.abs(dx) < 12 ? 0 : dx > 0 ? R : L);
    for (const e of w.events) { if (e.kind === 'snuff') out++; if (e.kind === 'draught' && q.boards) after++; }
  }
  assert.ok(!q.tables[1].want, 'and still nobody could see'); assert.strictEqual(out, 3); assert.strictEqual(after, 0); assert.ok(said.includes('There. I’ve shut the WINDOW.'));
});
test('nobody is served an empty bowl, or eats off a hat', () => {
  let { w, q, said } = small('SOUP', 0); for (let t = 0; t < 600 && q.tables[0].want; t++) w.step(C, !w.gus.shape || Math.abs(580 - w.gus.cx) < 12 || w.gus.vx > 1.6 ? 0 : R); assert.ok(!q.tables[0].want);
  q.tables[1].want = { word: 'SOUP', t: 0 }; for (let t = 0; t < 400; t++) w.step(C, Math.abs(690 - w.gus.cx) < 12 ? 0 : R); assert.ok(q.tables[1].want, 'it was empty'); assert.strictEqual(q.tables[1].ate, 0); assert.deepStrictEqual(said, []);
  ({ w, q, said } = small('SOUP')); q.cook = 'gus'; w.edie.card = null; w.gus.card = 'SOUP'; w.edie.x = 690 - w.edie.w / 2; w.edie.y = 424 - 84 - 52; w.gus.x = 690 - w.gus.w / 2;
  for (let t = 0; t < 600; t++) w.step(0, C); assert.ok(q.tables[1].want); assert.strictEqual(said[0], 'I don’t eat off HATS.');
});
test('the words are for whoever has the hat', () => {
  const { w, q, said } = small('CANDLE'); w.edie.x = 400 - w.edie.w / 2; w.gus.x = 308 - w.gus.w / 2; let shook = 0; for (let t = 0; t < 700; t++) { w.step(0, 0); if (q.signs[0].hit === 26) shook++; }
  assert.strictEqual(w.gus.card, null); assert.ok(shook > 2); assert.deepStrictEqual(said, ['I’ve got the HAT.']);
});
test('still holding on when they get to the doorway: that is where they are heard', () => {
  const { w, q } = small('SOUP'); q.door.wedge = null; q.door.open = 0; let lost = false; for (let t = 0; t < 40; t++) { w.step(C, 0); if (w.events.some(e => e.kind === 'hush' || e.kind === 'lost')) lost = true; } assert.ok(!w.gus.shape, 'through a shut door');
  for (let t = 0; t < 120 && !w.gus.shape; t++) w.step(C | K.toward(w.edie, 400, 8), 0); assert.ok(lost); assert.strictEqual(w.gus.shape, 'SOUP');
});
/* Let go for n ticks, halfway through dinner. It takes him a moment to notice that he has legs. */
test('a slip of the thumb is not a cold dinner', () => {
  const slip = n => {
    let gap = 0, left = n, cold = 0; const b = bots['4.1'], half = w => w.room.tables[0].want && w.room.tables[0].ate === 50;
    const cook = function* (me, w, d) { for (const g = b.edie(me, w, d); ;) { const k = g.next().value | 0; if (left && half(w)) { gap = left; left = 0; } yield gap-- > 0 ? k & ~C : k; } };
    const legs = function* (me, w, d) { for (const g = b.gus(me, w, d); ;) { const k = g.next().value | 0; yield me.shape || me.age > (n > 45 ? 200 : 20) ? k : 0; } };
    const r = sat('4.1', { edie: cook, gus: legs }, { watch(t, d) { for (const e of d.events) if (e.kind === 'tepid') cold++; } }); return [cold, r.d.memo.back];
  };
  assert.deepStrictEqual(slip(14), [0, 1]); assert.deepStrictEqual(slip(28), [0, 1]); assert.ok(slip(70)[0] > 0, 'after a second it is');
});
/* They have not read anything, and they do not talk. They go where the hand points and press what is lit. */
test('the pointing hand and the lit key are enough', () => {
  const lost = function* (me, w, d) {
    let hold = false; for (const seen = []; ;) {
      seen.push([d.lit[me.id], w.room && w.room.point[me.id]]); const [lit, at] = seen[Math.max(0, seen.length - 15)]; if (me.still) { hold = false; yield 0; continue; }
      if (lit && lit.key === 'C') hold = lit.note !== 'let go'; yield (hold ? C : 0) | (lit && lit.key === 'J' && w.tick % 20 < 4 ? J : 0) | (lit && lit.key === 'R' ? R : lit && lit.key === 'L' ? L : 0) | (at && !(hold && !me.shape) ? K.toward(me, at.x, 10) : 0);
    }
  };
  for (const id of ALL) assert.strictEqual(sat(id, { edie: lost, gus: lost }).d.memo.back || 0, 0, id);
});
test('people who never let go of CALL', () => {
  const glued = id => function* (me, w, d) { const g = bots[id][me.id](me, w, d); let told = false; for (;;) { const k = g.next().value | 0, lit = d.lit[me.id]; if (w.nine && lit && lit.note === 'let go') told = true; yield told ? k : k | C; } };
  for (const id of ALL) sat(id, { edie: glued(id), gus: glued(id) });
});
test('the prompter takes her card away once they have got going', () => {
  let shown = 0, up = 0; sat('4.1', both('4.1', function* () { yield* K.wait(60 * 65); }), { watch(t, d, w) { if (d.cueText) shown++; up = d.cueText && w.players.some(p => p.shape) ? up + 1 : 0; assert.ok(up < 70, 'they cannot see the door for it'); } }); assert.ok(shown > 60);
});
test('what the script does gets as far as the orchestra pit', () => {
  const [one, two, nine] = ALL.map(id => sat(id, bots[id]).kinds); assert.strictEqual(one.order, 8); assert.strictEqual(two.order, 7); assert.ok(one.turntable >= 2); assert.strictEqual(two.turntable, 6); assert.strictEqual(nine.draught, 1);
});
test('well apart for the closing jokes, and the door is held for them', () => {
  for (const id of ALL) { let n = 0; sat(id, bots[id], { watch(t, d, w) { const m = d.marksAt; if (m) assert.ok(Math.abs(m.edie.x - m.gus.x) >= 140, id); if (d.gag && d.gag.t > 10 && w.room) { n++; assert.ok(w.room.door.open > 0.9, id); } } }); assert.ok(n || id === '4.3'); }
});
test('Table Nine: the spoon waits, and never goes back', () => {
  let n = 0, stops = 0; const flighty = function* (me, w, d) { const g = bots['4.3'][me.id](me, w, d); let t = 0; for (;;) { const k = g.next().value | 0; t++; yield me.shape || !me.mate.shape || t % 260 > 24 ? k : k & ~C; } };
  sat('4.3', { edie: flighty, gus: flighty }, { watch(t, d, w) { const q = w.nine; if (!q) return; const now = q.n * 60 + q.sip; assert.ok(now >= n, 'it went back'); n = now; if (q.state === 'eat' && q.n && !q.on) stops++; } }); assert.ok(stops > 0);
  /* no leaning, no steaming: the candle goes out once, and the fly sits there until somebody does something about it */
  const stiff = function* (me, w, d) { const g = bots['4.3'][me.id](me, w, d); for (;;) yield (g.next().value | 0) & ~(L | R | (w.tick < 60 * 40 ? J : 0)); }, r = sat('4.3', { edie: stiff, gus: stiff }); assert.ok(r.kinds.snuff >= 1); assert.ok(r.ticks > 60 * 40);
});
test('three hints for every stretch, and none of them runs on', () => {
  for (const id of ALL) { const all = new Set(); sat(id, bots[id], { watch(t, d) { if (d.cue) all.add(d.cue.join('|')); } }); for (const s of all) { const c = s.split('|'); assert.strictEqual(c.length, 3, s); assert.ok(c[0].length < 60 && c[1].length < 66 && c[2].length < 200, s); } assert.ok(all.size); }
});
/* Two people who read the third card out loud and then do that, and nothing cleverer.
   late: how long they take to notice anything. tap: somebody who nudges the key instead of easing off it. */
const reader = (late, tap) => function* (me, w, d) {
  const q = w.room, nine = w.nine, says = s => !!d.cue && d.cue[2].includes(s);
  if (nine) {
    while (me.still || nine.state !== 'eat') yield 0; yield* K.wait(late + (me.id === 'gus' ? 60 : 0));                            // wait a second, then hold CALL
    for (;;) { const g = nine.gale; yield C | (me.id === 'edie' && g && g.t > late && g.t < 85 ? (g.dir > 0 ? R : L) : 0) | (me.id === 'gus' && nine.fly && nine.fly.sat && w.tick % 30 < 3 ? J : 0); }
  }
  for (let slops = 0, off = 0; ;) {
    const t = q.tables.find(t => t.want), cook = q.cook === me.id, mine = () => !me.still && !q.turning && (q.cook === me.id) === cook; if (!t || !q.cook || !mine()) { yield 0; continue; }
    if (cook) {
      const word = t.want.word, on = () => mine() && t.want && t.want.word === word;
      while (on() && me.card !== word) yield go(q, me, q.signs.find(s => s.word === word).b); yield* K.wait(late);                 // walk to the picture in the bubble
      while (on() && Math.abs(me.cx - q.X(400)) > 9) yield go(q, me, 400); yield* K.wait(late);                                    // come back to the door
      while (on()) { const k = me.mate.shape && me.mate.plate; if (k && k.sent && k.sent !== 'x') { yield* K.wait(late, C); break; } yield C; } yield* K.wait(30);      // hold CALL
    } else {
      const back = () => me.plate && me.plate.sent && me.plate.sent !== 'x';
      while (mine() && !(me.shape && me.plate && me.plate.hot && !back() && Math.abs(me.cx - q.X(457)) < 20)) yield K.toward(me, q.X(457), 12); yield* K.wait(late);        // stand on the hot plate
      while (mine() && me.shape && !back()) {                                                                                      // slide to that table and stay there
        const t = q.tables.find(t => t.want && t.want.word === me.shape), key = t ? K.toward(me, q.at(t), 12) : 0, soup = me.shape === 'SOUP' && says('ease off'); slops = soup && Math.abs(me.vx) > 1.7 ? slops + 1 : 0; if (slops > late) off = 14;
        yield me.shape === 'CANDLE' && says('Stop while') && q.gust.on ? 0 : soup && tap ? (w.tick % (tap[0] + tap[1]) < tap[0] ? key : 0) : off-- > 0 ? 0 : key;
      }
    }
  }
};
test('the third card is true: do what it says and nothing comes back', () => {
  for (const id of ALL) for (const [late, tap] of [[4], [12], [20], [12, [6, 6]], [25, [10, 8]], [40, [6, 10]]]) { const f = reader(late, tap), r = sat(id, { edie: f, gus: f }); assert.strictEqual(r.d.memo.back || 0, 0, `${id}, ${late} late${tap ? ', in taps' : ''}: ` + r.lines.filter(s => /^diner/.test(s)).join(' ')); }
});
test('the straight quotes have been taken away', () => {
  const fs = require('fs'), path = require('path'); for (const f of ['act4.js', 'act4.art.js']) { const s = fs.readFileSync(path.join(__dirname, '../../src/acts', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, ''); assert.ok(!/[a-z]\\'[a-z]/i.test(s)); assert.ok(!/'[^'\n]*\.\.\.[^'\n]*'/.test(s.replace(/\.\.\.[A-Za-z(\[]/g, ''))); }
});
