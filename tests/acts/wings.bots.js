'use strict';
const { K } = require('../bots');
/* Walk about, wait to be spoken to, and go off when the call boy comes. */
const go = extra => function* (me, w, d) {
  if (extra) yield* extra(me, w, d);
  while (!(d.exit > 0)) { const lit = d.lit[me.id]; if (lit && lit.key === 'C') yield* K.tap(K.C); else yield 0; }
  yield* K.to(me, 905); for (;;) yield 0;
};
const pair = (e, g) => ({ edie: go(e), gus: go(g) });
module.exports = {
  w1: pair(), w2: pair(), interval: pair(), w5: pair(),
  w4: pair(function* (me, w, d) { yield* K.until(() => w.gus.still); yield* K.to(me, w.gus.cx - 48); yield 0; yield* K.tap(K.B); yield* K.until(() => d.exit > 0, 0); }),
};
