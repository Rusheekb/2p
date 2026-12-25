/* act5.test.js: the act as it should go, and then as two seven-year-olds would do it. */
'use strict';
const test = require('node:test'), assert = require('node:assert');
const { G, K, play } = require('../bots'), bots = require('./act5.bots');
const { L, R, J, B, C } = K, { turns, steady, sense } = bots, ALL = ['5.1', '5.2', '5.3'];
require('../sit')('act5', bots);

/* A key that is down with nothing to show for it gets let go, and pressed again. */
const fresh = f => function* (me, w, d) { const g = f(me, w, d); for (let n = 0; ;) { const k = g.next().value | 0; n = k & C && !me.call ? (n > 46 ? 0 : n + 1) : 0; yield n > 40 ? k & ~C : k; } };
/* Some nonsense first, and then they pull themselves together. */
const after = (f, id) => { const one = who => function* (me, w, d) { yield* f(me, w, d); yield* fresh(sense[id][who])(me, w, d); }; return { edie: one('edie'), gus: one('gus') }; };
const sat = (id, pair, o) => { const r = play(id, pair, Object.assign({ limit: 60 * 300 }, o)), at = p => [p.cx | 0, p.feet | 0, p.shape, p.card]; assert.ok(r.done, `${id} stuck: ` + JSON.stringify({ e: at(r.w.edie), g: at(r.w.gus), said: r.lines.slice(-2) })); return r; };
const hands = (e, g) => ({ edie: (me, w) => turns(me, w, e, () => false), gus: (me, w) => turns(me, w, g, () => false) });

test('all the keys at once, for half a minute', () => {
  const mash = seed => function* (me) { const q = new G.util.Rng(seed * 31 + (me.id === 'gus' ? 5 : 0)); for (let t = 0; t < 1800;) { const k = q.pick([0, L, R, C, J, L | C, R | C, R | J, L | J, C | J, B]), n = q.int(3, 40); for (let i = 0; i < n; i++, t++) yield k; } };
  for (const id of ALL) for (const seed of [1, 2, 3, 4, 5, 6]) sat(id, after(mash(seed), id), { memo: { front: seed % 2 ? 'edie' : 'gus' } });
});
test('nothing at all, for a minute', () => { for (const id of ALL) sat(id, after(function* () { yield* K.wait(3600); }, id)); });
test('they let go every time it starts to work', () => {
  for (const id of ['5.1', '5.2']) sat(id, after(function* (me) { for (let t = 0, n = 0; t < 1500; t++) { n = me.mate.shape ? n + 1 : 0; yield n > 25 ? 0 : C | (t % 90 < 45 ? R : 0); } }, id));
});
test('the word runs out while she is up against the inn', () => {
  let squashed = 0, let_go = 0; const r = play('5.1', {                 // over the first bale as a star, down, under the inn on foot, and up
    * edie(me, w) { yield* K.until(() => me.shape); while (me.cx < 392) yield R; yield* K.until(() => !me.shape && me.ground); yield* K.to(me, 460); yield* K.wait(9999); },
    * gus(me, w, d) { const e = w.edie; yield* K.until(() => d.lit.gus); yield* K.until(() => e.shape && e.cx > 390, C); yield* K.until(() => e.ground && Math.abs(e.cx - 460) < 9 && !e.vx); yield* K.until(() => e.shape && e.y < 341, C, 200); yield* K.wait(30, C); let_go = 1; yield* K.wait(9999); },
  }, { limit: 60 * 40, watch(t, d, w) { const e = w.edie; if (let_go) let_go++; if (e.stuck) squashed++; if (let_go > 90) assert.ok(!e.shape && !e.stuck && e.ground, 'she is still up there'); } });
  assert.ok(let_go > 200 && squashed > 0 && squashed < 60, `let go for ${let_go}, squashed for ${squashed}`); void r;
});
test('a sheep left behind at the inn can be fetched from the other side of it', () => {
  for (const x of [349, 372, 399, 430]) {
    let n = 0, far = 0; const cues = [], keys = k => function* (me, w, d) { yield* K.until(() => d.lit[me.id]); while (n < 100) yield C; for (;;) yield C | k; };
    play('5.1', { edie: keys(L), gus: keys(R) }, { limit: 1000, watch(t, d, w) {
      const E = w.edie, U = w.gus; if (!w.dark || !E.shape || !U.shape) return; if (++n === 1) { U.place(U.cx, 424, 1); U.x = x; E.x = 484; } if (n < 20) return;
      if (n > 60 && cues[cues.length - 1] !== d.cue[0]) cues.push(d.cue[0]); far = Math.max(far, U.x);
    } });
    assert.ok(far > 484, `from ${x} he got as far as ${far}`); assert.deepStrictEqual(cues, ['The sheep is still in the dark.', 'Sheep don’t like the dark.']);
  }
});
test('she goes on without him, and the hints notice', () => {
  const said = new Set(), sense1 = sense['5.1'], lost = {                                             // over everything, under the inn, and off to the crib. Then they think again
    * edie(me, w) { yield* K.until(() => w.dark); yield* K.wait(100); while (me.shape) yield K.toward(me, 416, 4); yield* K.until(() => me.ground); yield* K.to(me, 530); yield* K.until(() => me.shape); for (let n = 0; n < 300; n++) yield K.toward(me, 760, 5); yield* fresh(sense1.edie)(me, w); },
    * gus(me, w, d) { const e = w.edie; yield* K.until(() => d.lit.gus); while (!(w.dark && e.cx > 410 && e.shape)) yield C; yield* K.wait(40); yield* K.until(() => e.ground && e.cx > 515); for (let n = 0; n < 340; n++) yield C; yield* fresh(sense1.gus)(me, w); },
  };
  lost.edie = (f => function* (me, w, d) { const g = f(me, w); for (;;) { const k = g.next().value | 0; yield k | (w.gus.call && !w.dark || d.lit.edie || me.call ? C : 0); } })(lost.edie);
  sat('5.1', lost, { watch(t, d) { if (d.cue) said.add(d.cue[0]); } }); assert.ok(said.has('Somebody has been left behind.'), [...said].join(' '));
});
test('for two seconds nobody has to hold anything', () => {
  const own = (who, keys) => (me, w, d) => (function* (g) { for (;;) { const k = g.next().value | 0; yield keys(k, w); } })(bots['5.1'][who](me, w, d));
  for (const early of [false, true]) {                                  // or she has let go of the sheep already: he is over the last bale, and has no more use for it
    let n = 0; const r = play('5.1', { edie: own('edie', (k, w) => (w.holy ? 0 : early && w.dark && w.gus.ground && w.gus.x > 630 ? k & ~C : k)), gus: own('gus', (k, w) => (w.holy ? (w.tick % 7 ? 0 : C | L) : k)) }, { limit: 60 * 90, watch(t, d, w) {
      if (!w.holy) return; n++; assert.strictEqual(w.edie.shape + w.gus.shape, 'STARSHEEP'); assert.ok(!w.edie.call && !w.gus.call); if (n > 90) assert.ok(Math.abs(w.edie.cx - 762) < 9 && Math.abs(w.gus.cx - 681) < 6 && w.gus.face === 1, `${w.edie.cx} ${w.gus.cx}`); } });
    assert.ok(r.done && n > 120 && n < 260, 'held for ' + n);
  }
});
test('nobody laughs at the first joke, and somebody laughs late at the last', () => {
  const log = []; play('5.1', bots['5.1'], { limit: 60 * 90, watch(t, d) { for (const e of d.events) log.push(e.kind + (e.who === 'hatman' ? ' ' + e.text : '')); } });
  const a = log.indexOf('gag'), b = log.indexOf('line I don’t get it.'); assert.ok(a > 0 && b > a); assert.ok(log.slice(a, b).includes('cough')); for (const k of ['laugh', 'clap', 'rimshot']) assert.ok(!log.slice(a, b).includes(k), k);
  let quiet = 0, most = 0, flop = false; play('5.3', bots['5.3'], { limit: 60 * 200, watch(t, d) { for (const e of d.events) { if (e.kind === 'sfx' && e.name === 'flop' && d.world.husks) flop = true; if (flop && (e.kind === 'laugh' || e.kind === 'line')) { most = most || quiet; } } if (flop) quiet++; } });
  assert.ok(most > 280 && most < 420, `quiet for ${most}`);
});
test('whatever they try in the silence, nobody laughs', () => {
  const seen = new Set(), fidget = who => (me, w, d) => (function* (g) { for (let n = 0; ;) { const k = g.next().value | 0, h = w.hall && w.hall.hush && !w.hall.got; yield h ? (n++ % 24 < 5 ? [B, L, C, J, R][(n / 24 | 0) % 5] : 0) : k; } })(bots['5.3'][who](me, w, d));
  const r = sat('5.3', { edie: fidget('edie'), gus: fidget('gus') }, { watch(t, d, w) { if (!w.husks || !w.hall.hush) return; for (const e of d.events) if (!w.hall.got) seen.add(e.kind); assert.ok(Math.abs(w.edie.cx - w.husks.fx) < 1 || Math.abs(w.edie.cx - w.husks.bx) < 1, 'off she went'); if (w.hall.laugh) assert.ok(w.edie.steer === null && w.gus.steer === null); } });
  for (const k of ['bow', 'dots', 'sfx']) assert.ok(seen.has(k), k); for (const k of ['laugh', 'clap', 'line']) assert.ok(!seen.has(k), k); assert.ok(r.lines.includes('teacher: Very good. BOTH of you.'));
});
test('a switch instead of a held key', () => {
  require('../load')('core/input'); const KEY = [{ [L]: 'KeyA', [R]: 'KeyD', [J]: 'KeyW', [B]: 'KeyS', [C]: 'Space' }, { [L]: 'ArrowLeft', [R]: 'ArrowRight', [J]: 'ArrowUp', [B]: 'ArrowDown', [C]: 'Enter' }];
  for (const id of ALL) {
    const i = new G.Input(), down = [0, 0], cool = [0, 0]; let pads = [0, 0], calls = 0; i.latch = [true, true];
    const key = (s, b, on) => i.onKey({ code: KEY[s][b], key: '', repeat: false, target: { tagName: 'CANVAS' }, preventDefault() {} }, on);
    const seat = (who, s) => (me, w, d) => (function* (g) {
      for (;;) {
        const k = g.next().value | 0; for (const b of [L, R, J, B]) if ((k & b) !== (down[s] & b)) key(s, b, !!(k & b)); down[s] = k;
        if (cool[s] > 0) { if (--cool[s] === 6) key(s, C, false); } else if (!!(k & C) !== i.lock[s] && (me.card || d.gag)) { key(s, C, true); cool[s] = 10; calls++; }
        if (!s) pads = i.read(w); yield pads[s];
      }
    })(sense[id][who](me, w, d));
    sat(id, { edie: seat('edie', 0), gus: seat('gus', 1) }); assert.ok(calls < 60, calls + ' presses in ' + id);
  }
});
test('no bale comes along while the king is still complaining', () => {
  for (const n of [7, 14, 26]) sat('5.3', hands(steady(n), steady(n)), { watch(t, d, w) { if (d.lines.some(q => q.who === 'king')) assert.ok(!w.camel.hurdle || w.camel.key !== 'J', 'both at once'); } });
});
test('it does not matter which of them is the front', () => {
  const walk = function* (me, w) { yield* K.until(() => w.camel && w.camel.keys, C); yield* turns(me, w, steady(18), () => false); };
  const other = { edie: function* (me, w) { yield* K.until(() => w.suit.open); yield* K.wait(30); yield* K.tap(L); yield* walk(me, w); }, gus: function* (me, w) { yield* K.until(() => me.shape); yield* K.wait(60); yield* walk(me, w); } };
  assert.strictEqual(sat('5.2', other).d.memo.front, 'edie'); assert.strictEqual(sat('5.2', bots['5.2']).d.memo.front, 'gus');
  for (const front of ['edie', 'gus']) { const r = sat('5.3', bots['5.3'], { memo: { front } }); assert.ok(r.lines.includes('hatman: …HA! CHICKEN!')); }
});
test('a camel that jumps before it has got going comes down again', () => {
  let high = 0; const r = sat('5.3', hands(steady(5), steady(7)), { watch(t, d, w) { const c = w.camel; high = c && c.hurdle && c.hurdle.b ? high + 1 : 0; assert.ok(high < 150, 'still up there'); } });
  assert.ok(r.kinds.cleared);
});
test('quick, slow, one of each, and both together', () => {
  const drum = n => function* (me) { const q = new G.util.Rng(n * 7 + (me.id === 'gus' ? 3 : 0)); for (;;) { yield R | J; yield 0; yield* K.wait(n - 2 + q.int(-3, 3)); } };
  for (const [e, g] of [[5, 7], [18, 18], [30, 30], [8, 40], [60, 60]]) assert.ok(sat('5.3', hands(steady(e), steady(g))).w.stats);
  for (const [e, g] of [[8, 8], [14, 11], [24, 24]]) { const r = sat('5.3', { edie: drum(e), gus: drum(g) }); assert.ok(r.kinds.sat > 2, 'nobody minded'); }
});
test('two people who always step on the very same tick get there in the end', () => {
  for (const n of [9, 14, 22]) { const both = function* (me, w) { yield* K.wait(60); for (;;) { const k = w.camel && w.camel.key === 'J' ? J : R; yield k; yield k; yield* K.wait(n); } }; const r = sat('5.3', { edie: both, gus: both }); assert.ok(r.kinds.sat >= 18, 'it ought to mind a little'); }
});
test('two keys at a time are enough, on a cheap keyboard', () => {
  /* the third key down is never heard */
  const cheap = f => function* (me, w, d) { const g = f(me, w, d); let was = 0; for (;;) { const k = g.next().value | 0; let out = k & was; for (const b of [C, L, R, J, B]) if (k & b && !(out & b) && [C, L, R, J, B].filter(x => out & x).length < 2) out |= b; was = out; yield out; } };
  /* up, and then along: he has all of the hop to do it in */
  const hop = f => function* (me, w, d) { const g = f(me, w, d); let n = 0; for (;;) { const k = g.next().value | 0; if (!n && k & J && me.ground) n = 8; if (n) { n--; yield (k & C) | (n > 4 ? J : 0); } else yield k & ~J; } };
  const r = sat('5.1', { edie: cheap(fresh(sense['5.1'].edie)), gus: cheap(hop(fresh(sense['5.1'].gus))) }); assert.ok(r.ticks < 60 * 80);
  for (const id of ['5.2', '5.3']) sat(id, { edie: cheap(bots[id].edie), gus: cheap(bots[id].gus) });
});
