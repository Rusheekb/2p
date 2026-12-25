require('../sit')('act7', require('./act7.bots'));

const test = require('node:test'), assert = require('node:assert'), { play, K } = require('../bots'), pairs = require('./act7.bots'), { R, J, C } = K;
test('7.52: he takes the rope with one foot outside the lift, and steps in before it goes', () => {
  for (const more of [0, 1, 3, 6]) {
    const gus = function* (me, w, d) { const g = pairs['7.52'].gus(me, w, d); while (me.card !== 'FEATHER' || me.feet + w.pan.y < 480) yield g.next().value; while (me.ground !== w.lift.solid) yield C | R; yield* K.wait(more, C | R); for (;;) yield C | J; };
    const r = play('7.52', { edie: pairs['7.52'].edie, gus }, { memo: pairs.memo, own: pairs['7.52'].own || pairs.own, limit: 60 * 60 }); assert.ok(r.done, 'more ' + more);
  }
});
