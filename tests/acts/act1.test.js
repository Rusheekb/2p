'use strict';
require('../sit')('act1', require('./act1.bots'));

/* The first thing anybody does is press everything. */
const test = require('node:test'), assert = require('node:assert'), { play, K } = require('../bots');
test('1.1: the evening begins, whatever the keys do behind the curtain', () => {
  for (const key of [K.L, K.R, K.J | K.L, K.J | K.R, K.C | K.R]) {
    const lean = function* () { yield* K.wait(700, key); yield* K.wait(9999); };
    const r = play('1.1', { edie: lean, gus: lean }, { limit: 60 * 16 });
    assert.ok(r.lines.some(l => /Evening, Gus/.test(l)), 'stuck behind the curtain, holding ' + key);
    assert.ok(!r.kinds.fall && !r.lines.some(l => /a jump/.test(l)), 'somebody fell off the title card, holding ' + key);
  }
});
test('1.4: one heel over the edge of the bank is on the bank', () => {
  const r = play('1.4', { edie: function* (me, w, d) { yield* K.manners(me, w, d); }, gus: function* (me, w, d) { yield* K.manners(me, w, d); } }, { limit: 900, watch(t, d, w) { if (w.tick === 260) { w.gus.place(634, w.bank.y, 1); w.gus.x = 625; w.edie.place(760, w.bank.y, -1); } } });
  assert.ok(r.lines.some(l => /You let go/.test(l)), 'still waiting for one of them to take a step');
});
