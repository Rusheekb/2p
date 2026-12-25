/* The Director: talk, chatter and waiting. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), G = require('./load').rules();
const { L, R, J, C } = G.BTN;

function show(play) {
  const id = 'test' + Math.random(); G.scene({ id, act: null, title: 'Test', build(w) { w.floor(G.STAGE.floor, [[96, 864]]); w.edie.place(200, G.STAGE.floor); w.gus.place(300, G.STAGE.floor); }, play });
  const d = new G.Director({ seed: 3 }); d.open(G.sceneAt(id), true); return d;
}
const run = (d, n, a, b) => { for (let i = 0; i < n && !d.done; i++) d.step(a || 0, b || 0); };

test('whoever waits for some chatter is let go when it is replaced or hushed', () => {
  for (const end of [d => d.hush(), d => d.chat([['gus', 'Never mind that.']])]) {
    let on = false; const d = show(function* (d) { const j = d.chat([['edie', 'This is a very long story.'], ['edie', 'With a second half.']]); d.fork(function* () { yield 20; end(d); }); yield () => j.done; on = true; yield 9999; });
    run(d, 90); assert.ok(on);
  }
});

test('what a script says through the world is heard, and heard once', () => {
  const got = []; const d = show(function* (d, w) { yield 5; w.emit('pop', { x: 1 }); yield 5; w.emit('pop', { x: 2 }); yield 9999; });
  for (let i = 0; i < 30; i++) { d.step(0, 0); for (const e of d.events) if (e.kind === 'pop') got.push(e.x); }
  assert.deepEqual(got, [1, 2]);
});

test('a line can wait for the player who says it', () => {
  const d = show(function* (d) { yield* d.when('gus', 'Now, then.'); yield 9999; });
  run(d, 60); assert.ok(d.lit.gus); assert.equal(d.lines.length, 0);
  run(d, 6, C, 0); assert.equal(d.lines.length, 0, 'not when the other one presses');
  run(d, 6, 0, C); assert.equal(d.lines.length, 1); assert.equal(d.lit.gus, null);
});

test('the drummer waits for the last word, and the House for the drummer', () => {
  for (const name of ['shot', 'biscuit']) {
    const d = show(function* (d, w) { d.marks(200, 300); yield* d.closing(name); yield 9999; }), at = {}; const g = G.GAGS[name], first = g.a === 'edie' ? [C, 0] : [0, C], second = [first[1], first[0]]; let said = 0;
    for (let i = 0; i < 900 && !at.laugh; i++) {
      const s = d.gag && d.gag.state, press = i % 20 < 2; d.step(press ? (s === 'first' ? first[0] : s === 'second' && d.gag.t > 90 ? second[0] : 0) : 0, press ? (s === 'first' ? first[1] : s === 'second' && d.gag.t > 90 ? second[1] : 0) : 0);
      for (const e of d.events) { if (e.kind === 'line' && e.text === g.second) said = i; if (e.kind === 'rimshot' || e.kind === 'laugh') at[e.kind] = i; }
    }
    assert.ok(said && at.rimshot - said >= 24, name + ': drums on top of the line'); assert.equal(at.laugh - at.rimshot, G.CYMBAL); assert.ok(Math.abs(at.rimshot - said - G.beat(g.second)) < 2);
  }
});
test('a scene without a theatre that asks the prompter for a card shows it', () => {
  const load = require('./load'); load('acts/wings'); load('acts/act8'); let n = 0;
  for (const s of G.SCENES) if (s.bare && /^(w|interval|8\.[123])/.test(s.id)) { let seen = false; s.after({ missCue() { seen = true; } }, {}); assert.ok(seen, s.id); n++; }
  assert.ok(n > 5, n + ' of them');
});
test('once it is written down, the card is gone: nothing empty comes flying in after it', () => {
  let got = null, after = 0; const d = show(function* (d) { got = yield* d.confide('gus', { ask: 'What?' }); yield 9999; }); let hand; d.game = { ui: { write: o => { hand = o.done; } } };
  run(d, 40); for (let i = 0; i < 40 && !hand; i++) d.step(i % 10 < 2 ? C : 0, 0); assert.ok(hand, 'nobody was asked'); assert.equal(d.sheet.stage, 'write');
  hand('GRAVY'); d.step(0, 0); assert.equal(d.sheet, null); while (!got && ++after < 60) d.step(0, 0); assert.equal(got, 'GRAVY');
});

test('hints: two people who go round in circles still get help, and progress starts the clock again', () => {
  const A = ['A1', 'A2', 'A3'], B = ['B1', 'B2', 'B3'], up = []; let set; const d = show(function* (d) { set = (...c) => d.hint(...c); set(...A); yield 99999; });
  const go = n => { for (let i = 0; i < n; i++) { d.step(0, 0); const e = d.events.find(e => e.kind === 'cue'); if (e) up.push(d.cueText); } }; run(d, 3);
  for (let i = 0; i < 300; i++) { set(...(i % 2 ? A : B)); go(30); }          // there and back, twice a second, for two and a half minutes
  assert.equal(up.length, 3, up.join()); assert.deepEqual(up.map(t => t[1]), ['1', '2', '3']);
  set(...B); go(1); const shown = d.cueText; set(...A); assert.equal(d.cueText, shown, 'and the card does not change while it is being read');
  up.length = 0; set('C1', 'C2', 'C3'); go(60 * 50); assert.deepEqual(up, [], 'something new: from the beginning'); go(60 * 8); assert.deepEqual(up, ['C1']);
  set(...A); set(...A); go(60 * 50); assert.deepEqual(up, ['C1'], 'the same twice: they have got somewhere'); go(60 * 8); assert.deepEqual(up, ['C1', 'A1']);
  set(); set(...B); go(60 * 50); assert.deepEqual(up, ['C1', 'A1'], 'and hint() forgets them all'); go(60 * 8); assert.deepEqual(up, ['C1', 'A1', 'B1']);
});

test('a cross by a hole: somebody who walks on a little too long does not fall in, and somebody who jumps does', () => {
  for (const [keys, falls] of [[() => L, 0], [t => L | (t > 26 && t < 34 ? J : 0), 1]]) {
    const d = show(function* (d, w) { w.solids.length = 0; w.floor(G.STAGE.floor, [[96, 400], [620, 864]]); w.edie.place(760, G.STAGE.floor, -1); w.gus.place(800, G.STAGE.floor, -1); yield 5; d.marks(652, 796); yield* d.closing('bird'); yield 9999; });
    for (let t = 0; t < 120; t++) d.step(keys(t), 0);
    assert.equal(d.world.stats.falls.edie, falls); if (!falls) assert.ok(d.world.edie.x < 620 && d.world.edie.ground, 'she stands with her toes over the edge');
  }
});
