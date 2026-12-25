'use strict';
require('../sit')('act8', require('./act8.bots'), { 8.4: { alone: true }, 8.5: { alone: true } });

const test = require('node:test'), assert = require('node:assert'), { play, G, K } = require('../bots'), pairs = require('./act8.bots'), { L, R, C } = K;
test('8.2: two people who ring at the same time are never quite at the same time, and it is engaged', () => {
  for (const first of ['edie', 'gus']) for (const gap of [0, 1, 5, 12, 23, 24, 40]) {
    const at = n => function* () { yield* K.wait(200 + n); yield* K.tap(C); yield* K.wait(9999); };
    const r = play('8.2', { memo: pairs.memo, [first]: at(0), [first === 'edie' ? 'gus' : 'edie']: at(gap) }, { limit: 480 });
    assert.ok(r.kinds.beeps === 1 && !r.kinds.phone, `${first} first, the other ${gap} ticks later: ${Object.keys(r.kinds)}`);
  }
});
test('8.1: whoever simply walks home stops at the lamp, and nobody stands in front of anybody', () => {
  let seen = 0, last = 999; const walk = way => function* (me, w, d) { for (;;) { const k = d.lit[me.id]; if (k && k.key === 'B' && !me.still) yield* K.tap(K.B); yield d.way.part ? way : L; } };
  const r = play('8.1', { memo: pairs.memo, edie: walk(L), gus: walk(R) }, { limit: 60 * 90, watch(t, d, w) {
    if (!w.edie.away) last = w.edie.x + w.edie.w;
    if (!d.lines.some(l => /What train|Nice hat/.test(l.text))) return; seen++; const [e, u] = [w.edie.cx, w.gus.cx];
    assert.ok(Math.abs((e + u) / 2 - G.act8.CORNER) < 40 && Math.abs(e - u) > 40, `they say goodbye at ${Math.round(e)} and ${Math.round(u)}`);
  } });
  assert.ok(seen > 60 && r.done, 'and they do get home'); assert.ok(last < 0, 'she does not go out like a lamp in the middle of the pavement: ' + last);
});

test('8.1: when they part, each has the key for home lit, wherever they were standing', () => {
  for (const stop of [0, 450]) {          // under the lamp, or side by side where the talk begins
    let lit = null, n = 0; const walk = way => function* (me, w, d) {
      for (;;) { const k = d.lit[me.id]; if (k && k.key === 'B' && !me.still) yield* K.tap(K.B); yield d.way.part ? way : (w.edie.cx + w.gus.cx) / 2 > stop && me.mate.cx - me.cx < 60 ? L : 0; }
    };
    const r = play('8.1', { memo: pairs.memo, edie: walk(L), gus: walk(R) }, { limit: 60 * 90, watch(t, d, w) { if (d.way.part && ++n === 4) lit = [d.lit.edie, d.lit.gus].map(k => k && k.key) + ' ' + Math.round(w.gus.cx); } });
    assert.ok(r.done); assert.match(String(lit), /^L,R/);
  }
});

test('8.3: her half of the joke is still there when he says his', () => {
  let both = false; const r = play('8.3', pairs['8.3'], { memo: pairs.memo, watch(t, d) { const up = d.lines.map(n => n.text); if (up.includes('I AM a taxi.')) both = both || up.includes('…Call me a taxi.'); } });
  assert.ok(r.done && both);
});
