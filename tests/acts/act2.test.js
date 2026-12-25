'use strict';
require('../sit')('act2', require('./act2.bots'));

const test = require('node:test'), assert = require('node:assert'), { play, G, K } = require('../bots'), pairs = require('./act2.bots'), { J } = K;
test('2.3 and 2.5: hopping about does not send the prompter away', () => {
  for (const id of ['2.3', '2.5']) {
    const hop = gap => function* () { for (;;) { yield* K.wait(gap); yield* K.wait(8, J); } };
    const r = play(id, { edie: hop(52), gus: hop(90) }, { memo: pairs.memo, limit: 60 * 160 }); assert.ok(!r.done && r.kinds.cue >= 3, `${id}: ${r.kinds.cue || 0} cards`);
  }
});
