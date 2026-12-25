/* The grey test room: every word, both sizes, low gaps, lifts and slopes, before any scenery is painted. */
'use strict';
const test = require('node:test'), assert = require('node:assert');
const load = require('./load'), G = load.core(); load('core/things');
const { L, R, J, B, C } = G.BTN;
const FLOOR = G.STAGE.floor;

function room(build, ex, gx) {
  const w = new G.World({ seed: 5 });
  w.walls();
  if (build) build(w); else w.floor(FLOOR, [[96, 864]]);
  w.edie.place(ex || 240, FLOOR); w.gus.place(gx || 420, FLOOR);
  w.edie.card = 'TAXI'; w.gus.card = 'LAMP';
  run(w, 5, 0, 0);
  return w;
}
function run(w, n, a, b, each) { for (let i = 0; i < n; i++) { w.step(typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b); const bad = w.check(); assert.deepEqual(bad, [], 'tick ' + w.tick); if (each) each(i); } }
const heard = (w, kind, n, a, b) => { const got = []; run(w, n, a, b, () => { for (const e of w.events) if (e.kind === kind) got.push(e); }); return got; };

test('people stand, run and jump as designed', () => {
  const w = room();
  assert.equal(w.edie.feet, FLOOR); assert.equal(w.gus.feet, FLOOR);
  let top = 1e9; run(w, 60, J, J, () => { top = Math.min(top, w.edie.y); });
  assert.ok(FLOOR - 52 - top > 92 && FLOOR - 52 - top < 104, 'Edie jumps about four tiles');
  let high = 1e9; const w2 = room(); run(w2, 40, 0, J, () => { high = Math.min(high, w2.gus.y); });
  assert.ok(FLOOR - 84 - high > 15 && FLOOR - 84 - high < 22, 'Gus hops');
});

test('a held word turns your partner, and letting go turns them back at the same speed', () => {
  const w = room(); w.gus.place(200, FLOOR);
  run(w, 10, C, 0);
  assert.equal(w.gus.shape, 'TAXI');
  run(w, 70, C, R);
  const v = w.gus.vx; assert.ok(v > 5.5, 'the cab gets up speed');
  run(w, 1, 0, 0);
  assert.equal(w.gus.shape, null);
  assert.ok(w.gus.vx > v - 0.3, 'and Gus keeps it');
});

test('nobody can call themselves anything', () => {
  const w = room(); run(w, 30, C, 0);
  assert.equal(w.edie.shape, null); assert.equal(w.gus.shape, 'TAXI');
});

test('two calls that start together burst; half a second apart they both hold', () => {
  const w = room();
  assert.equal(heard(w, 'beeps', 20, C, i => (i > 8 ? C : 0)).length, 1);
  assert.equal(w.edie.shape, null); assert.equal(w.gus.shape, null);
  run(w, 40, 0, 0);
  assert.equal(heard(w, 'beeps', 80, C, i => (i > 32 ? C : 0)).length, 0);
  assert.equal(w.edie.shape, 'LAMP'); assert.equal(w.gus.shape, 'TAXI');
  assert.equal(heard(w, 'beeps', 5, 0, 0).length, 0);
});

test('the same tick also bursts', () => {
  const w = room(); assert.equal(heard(w, 'beeps', 3, C, C).length, 1);
});

test('two quick taps are still two people speaking at once', () => {
  const tap = (at, long) => i => (i >= at && i < at + long ? C : 0);
  for (const gap of [1, 5, 10, 13]) assert.equal(heard(room(), 'beeps', 40, tap(0, 3), tap(gap, 3)).length, 1, gap + ' ticks apart');
  assert.equal(heard(room(), 'beeps', 60, tap(0, 3), tap(20, 3)).length, 0, 'but one after the other is conversation');
  assert.equal(heard(room(), 'beeps', 90, tap(0, 40), tap(41, 40)).length, 0, 'and so is taking over when the other lets go');
});

test('somebody who falls while a word still lingers comes back as themselves', () => {
  const w = room(w => { w.floor(FLOOR, [[96, 380], [560, 864]]); }); w.help.linger = [18, 18]; w.gus.place(340, FLOOR);
  run(w, 20, C, 0); assert.equal(w.gus.shape, 'TAXI');
  run(w, 120, () => (w.gus.feet < FLOOR + 40 && !w.gus.away ? C : 0), R); run(w, 40, 0, 0);
  assert.equal(w.stats.falls.gus, 1); assert.equal(w.gus.shape, null);
});

test('Edie can stand on the hat, and a lamp lifts her', () => {
  const w = room(); w.edie.card = 'LAMP';
  w.edie.place(420, FLOOR - 84); run(w, 20, 0, 0);
  assert.equal(w.edie.ground, w.gus);
  run(w, 30, C, 0);
  assert.ok(Math.abs(w.edie.feet - (FLOOR - 196)) < 1, 'up at the top of the lamp, at ' + w.edie.feet);
  run(w, 40, 0, 0);
  assert.equal(w.edie.ground, w.gus);
  assert.ok(Math.abs(w.edie.feet - (FLOOR - 84)) < 1, 'and back on the hat');
});

test('a lamp under a low ceiling grows only as far as it can, and squashes nobody', () => {
  const w = room(w => { w.floor(FLOOR, [[96, 864]]); w.solid(300, 200, 240, 24); });
  w.edie.card = 'LAMP'; w.edie.place(420, FLOOR - 84); run(w, 20, 0, 0);
  run(w, 60, C, 0);
  assert.ok(w.edie.y >= 224 - 0.01, 'she stops at the ceiling');
  assert.equal(w.edie.ground, w.gus);
});

test('an anvil breaks a thin floor from a hop, or in three clangs', () => {
  const make = () => room(w => { w.floor(FLOOR, [[96, 864]]); w.solid(300, 290, 200, 12, { thin: 3, skin: 'thin' }); });
  let w = make(); w.edie.card = 'ANVIL'; w.gus.place(400, 290); run(w, 5, 0, 0);
  run(w, 8, 0, J); assert.equal(heard(w, 'smash', 40, C, 0).length, 1, 'hop, then anvil');
  run(w, 60, 0, 0); assert.equal(w.gus.feet, FLOOR);
  w = make(); w.edie.card = 'ANVIL'; w.gus.place(400, 290); run(w, 5, 0, 0);
  assert.equal(heard(w, 'smash', 120, C, i => (i % 25 === 20 ? J : 0)).length, 1, 'three clangs');
});

test('an anvil lands on whatever its middle is over, more or less, and tips in from either side', () => {
  for (const [at, breaks] of [[250, false], [262, true], [320, true], [360, true], [404, true], [416, false]]) {
    const w = room(o => { o.floor(FLOOR, [[96, 864]]); o.solid(100, 290, 170, 12); o.solid(270, 290, 126, 12, { thin: 3 }); o.solid(396, 290, 170, 12); }); w.edie.card = 'ANVIL'; w.gus.place(at, 290); run(w, 5, 0, 0);
    let last = w.gus.cx, far = 0, smash = 0; run(w, 8, 0, J); for (let i = 0; i < 70; i++) { w.step(C, 0); far = Math.max(far, Math.abs(w.gus.cx - last)); last = w.gus.cx; smash += w.events.filter(e => e.kind === 'smash').length; }
    assert.equal(smash, breaks ? 1 : 0, `standing at ${at}`); assert.equal(w.gus.feet, breaks ? FLOOR : 290, `standing at ${at}`); assert.ok(far <= 11.01, `he is moved ${far} in one go from ${at}`);
  }
});

test('Edie as an anvil is not heavy enough', () => {
  const w = room(w => { w.floor(FLOOR, [[96, 864]]); w.solid(200, 290, 200, 12, { thin: 3 }); });
  w.gus.card = 'ANVIL'; w.edie.place(300, 290); run(w, 5, 0, 0);
  run(w, 10, J, 0);
  assert.equal(heard(w, 'smash', 60, 0, C).length, 0);
});

test('a feather falls slowly, and faster with a passenger', () => {
  const drop = aboard => {
    const w = room(); w.edie.card = 'FEATHER'; w.gus.place(420, 150); if (aboard) w.edie.place(420, 150 - 84); else w.edie.place(700, 424);
    run(w, 8, C, 0); assert.equal(w.gus.shape, 'FEATHER'); const y = w.gus.y; run(w, 60, C, 0);
    if (aboard) assert.equal(w.edie.ground, w.gus, 'with Edie aboard'); return w.gus.y - y;
  };
  const alone = drop(false), two = drop(true);
  assert.ok(alone < 62, 'fell ' + alone.toFixed(0) + ' in a second');
  assert.ok(two > alone * 1.6, 'a feather is not a lift: ' + two.toFixed(0));
});

test('a hung cloth stops words but not people', () => {
  const w = room(w => { w.floor(FLOOR, [[96, 864]]); w.solid(400, 100, 14, FLOOR - 100, { cloth: true }); }, 340, 700);
  assert.equal(heard(w, 'turn', 40, C, 0).length, 0, 'the word got through'); assert.equal(w.gus.shape, null);
  run(w, 40, R, 0); assert.ok(w.edie.cx > 440, 'she walked past it'); run(w, 60, C, 0); assert.equal(w.gus.shape, 'TAXI');
});

test('a card that is laid down stays down until its owner has walked away', () => {
  const w = room(); w.edie.card = 'TAXI'; w.add(new G.Hands()); w.edie.place(300, 424); w.gus.place(700, 424); run(w, 6, 0, 0);
  run(w, 2, B, 0); run(w, 240, 0, 0); assert.equal(w.edie.card, null, 'she has it again without moving');
  run(w, 40, R, 0); run(w, 60, L, 0); assert.equal(w.edie.card, 'TAXI', 'she cannot have it back');
});

test('hopping together helps her jump, but only a little', () => {
  const top = hop => { const w = room(); w.gus.place(420, 424); w.edie.place(420, 340); run(w, 6, 0, 0); let y = 999; for (let i = 0; i < 70; i++) { w.step(J, hop && i < 4 ? J : 0); y = Math.min(y, w.edie.feet); } return 424 - y; };
  const alone = top(false), both = top(true);
  assert.ok(alone > 175 && alone < 188, 'from his hat: ' + alone.toFixed(0)); assert.ok(both < 216, 'with a hop: ' + both.toFixed(0));
});

test('a moon climbs to its height and stays', () => {
  const w = room(); w.edie.card = 'MOON';
  run(w, 200, C, 0); assert.ok(Math.abs(w.gus.cy - w.sky) < 4);
  run(w, 1, 0, 0); run(w, 100, 0, 0); assert.equal(w.gus.feet, FLOOR);
});

test('velvet swallows words, after a moment', () => {
  let v; const w = room(w => { w.floor(FLOOR, [[96, 864]]); v = w.solid(320, 40, 20, 384, { hush: true, on: false }); });
  run(w, 12, C, 0); v.on = true;
  run(w, 14, C, 0); assert.equal(w.gus.shape, 'TAXI', 'it lasts a third of a second');
  assert.equal(heard(w, 'hush', 20, C, 0).length, 1);
  assert.equal(w.gus.shape, null);
  run(w, 6, 0, 0); assert.equal(heard(w, 'turn', 60, i => (i % 12 < 9 ? C : 0), 0).length, 0, 'a new word never lands through it');
});

test('no room, no change: a cab will not fit, and a toy cab cannot turn back in a tunnel', () => {
  let w = room(w => { w.floor(FLOOR, [[96, 864]]); w.solid(380, 100, 20, 324); w.solid(450, 100, 20, 324); }, 240, 425);
  assert.equal(heard(w, 'noroom', 30, C, 0).length, 1); assert.equal(w.gus.shape, null);
  w = room(w => { w.floor(FLOOR, [[96, 864]]); w.solid(400, 200, 300, FLOOR - 200 - 30); }, 300, 200);
  w.gus.card = 'TAXI';
  run(w, 60, R, C); assert.ok(w.edie.cx > 430, 'she drives in');
  assert.equal(heard(w, 'stuck', 5, 0, 0).length, 1);
  assert.equal(w.edie.shape, 'TAXI'); assert.ok(w.edie.stuck);
  run(w, 50, 0, C); run(w, 80, R, C); run(w, 300, R, C); run(w, 5, 0, 0);
  assert.equal(w.edie.shape, null, 'and turns back on the far side, at ' + w.edie.cx);
});

test('said again while it lingers, in a tunnel: the toy cab drives on', () => {
  const w = room(w => { w.floor(FLOOR, [[96, 864]]); w.solid(320, FLOOR - 230, 560, 200); }, 200, 150); w.edie.card = null; w.gus.card = 'TAXI'; w.help.linger = [18, 18];
  run(w, 60, R, C); assert.ok(w.edie.cx > 400 && w.edie.shape === 'TAXI', 'she is in the tunnel'); run(w, 5, 0, 0); run(w, 60, 0, C); assert.ok(!w.edie.stuck, 'and not stuck there'); const x = w.edie.cx; run(w, 80, L, C); assert.ok(w.edie.cx < x - 60, 'she drives');
});
test('a fall costs a couple of seconds, and a bow covers it', () => {
  const w = room(w => w.floor(FLOOR, [[96, 300], [400, 864]]));
  w.edie.place(240, FLOOR); w.gus.place(500, FLOOR); run(w, 20, 0, 0);
  const fall = heard(w, 'fall', 90, R, 0); assert.equal(fall.length, 1);
  const t0 = fall[0].tick; let back = 0;
  run(w, 100, 0, 0, () => { for (const e of w.events) if (e.kind === 'back') back = e.tick; });
  assert.ok(back - t0 > 40 && back - t0 < 110, 'back after ' + (back - t0));
  assert.ok(w.edie.cx < 300 && w.edie.feet === FLOOR);
  const w2 = room(w => w.floor(FLOOR, [[96, 300], [400, 864]])); w2.edie.place(240, FLOOR); w2.gus.place(500, FLOOR); run(w2, 20, 0, 0);
  let fell = 0, ret = 0, cov = 0;
  run(w2, 160, i => (i < 40 ? R : 0), () => (fell && w2.tick === fell + 20 ? B : 0), () => { for (const e of w2.events) { if (e.kind === 'fall') fell = e.tick; if (e.kind === 'back') ret = e.tick; if (e.kind === 'cover') cov++; } });
  assert.equal(cov, 1); assert.ok(ret - fell < 26, 'covered in ' + (ret - fell));
});

test('a cab climbs a ramp and a man flies off the end of it', () => {
  const go = letGo => {
    const w = room(w => { w.floor(FLOOR, [[96, 520]]); w.solid(690, FLOOR - 40, 174, 200); w.ramp(300, FLOOR, 520, FLOOR - 92); });
    w.gus.place(150, FLOOR); w.edie.place(150, FLOOR - 84); run(w, 10, 0, 0);
    let flew = false;
    for (let i = 0; i < 260 && !w.gus.away; i++) { if (w.events.some(e => e.kind === 'launch')) flew = true; w.step(flew && letGo ? 0 : C, R); }
    return w;
  };
  const a = go(true); assert.ok(a.gus.cx > 690 && !a.gus.falls, 'the man clears it: ' + a.gus.cx.toFixed(0));
  assert.ok(a.edie.cx > 660 && !a.edie.falls, 'and so does she, on his hat: ' + a.edie.cx.toFixed(0));
  const b = go(false); assert.equal(b.gus.falls, 1, 'the cab does not: ' + b.gus.cx.toFixed(0));
});

test('boards that need light are only there while it falls on them', () => {
  const w = room(w => { w.floor(FLOOR, [[96, 300]]); for (let x = 300; x < 700; x += 25) w.solid(x, FLOOR, 25, 12, { glow: true }); });
  w.gus.place(280, FLOOR); w.edie.place(280, FLOOR - 84); w.gus.card = 'LAMP'; w.edie.card = 'TAXI'; run(w, 5, 0, 0);
  assert.equal(w.solids.filter(s => s.glow && s.on).length, 0);
  run(w, 8, C, 0); run(w, 40, C, i => 0);
  run(w, 40, C, i => (i > 25 ? C : 0)); run(w, 40, C | R, C);
  assert.equal(w.edie.shape, 'LAMP');
  assert.ok(w.solids.filter(s => s.glow && s.on).length > 5, 'leaning right lights the way');
});

test('nothing breaks when two people mash every key in twenty odd rooms', () => {
  const words = Object.keys(G.WORDS);
  for (let seed = 1; seed <= 40; seed++) {
    const rng = new G.util.Rng(seed * 977), w = new G.World({ seed });
    w.walls();
    const gap = rng.int(150, 700);
    w.floor(FLOOR, [[96, gap], [gap + rng.int(20, 120), 864]]);
    for (let i = 0; i < 7; i++) w.solid(96 + rng.int(0, 28) * 24, 100 + rng.int(0, 11) * 24, rng.int(1, 6) * 24, rng.pick([10, 12, 24, 48]), { oneway: rng.chance(0.3), thin: rng.chance(0.2) ? 3 : 0, hush: rng.chance(0.1) });
    w.ramp(120, FLOOR, 330, FLOOR - 90);
    const lift = w.solid(620, 300, 90, 14);
    w.add({ t: 0, step(w) { this.t++; w.moveSolid(lift, 0, Math.sin(this.t / 40) * 1.6); } });
    w.winds.push({ on: true, x: 400, y: 60, w: 90, h: 360, fy: -0.09 });
    w.edie.place(140, FLOOR); w.gus.place(200, FLOOR); w.edie.home = { x: 130, feet: FLOOR }; w.gus.home = { x: 170, feet: FLOOR };
    for (const p of w.players) for (;;) { const i = w.solids.findIndex(s => s.y < FLOOR && s.h < 200 && !s.oneway && G.phys.overlaps(p, s)); if (i < 0) break; w.solids.splice(i, 1); }
    let a = 0, b = 0;
    for (let i = 0; i < 5000; i++) {
      if (rng.chance(0.06)) a = rng.int(0, 31); if (rng.chance(0.06)) b = rng.int(0, 31);
      if (i % 200 === 0) { w.edie.card = rng.pick(words); w.gus.card = rng.pick(words); }
      w.step(a, b);
      for (const e of w.events.slice()) if (e.kind === 'squash') w.fall(w[e.who], 'squash');
      const bad = w.check(); assert.deepEqual(bad, [], 'room ' + seed + ' tick ' + i);
    }
  }
});

test('an anvil that has stopped being one by the time it is felt breaks nothing, the game included', () => {
  let boards; const w = room(o => { boards = o.solid(300, 300, 96, 10, { thin: 3 }); }, 200, 348);
  assert.ok(!w.gus.shape); w.slam(w.gus, boards, 9); assert.ok(boards.on);
});
