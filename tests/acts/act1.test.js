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
