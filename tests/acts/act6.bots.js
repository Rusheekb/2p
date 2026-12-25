/* Two pretend players for act 6. */
'use strict';
const { K, load } = require('../bots'); load('acts/wings');
const { R, J, B, C } = K;

/* a pair who got this far have won some people over */
const memo = { word: 'PUDDING', special: 'HOT BUCKET', regulars: ['hatman', 'landlady', 'mother', 'nine', 'teacher'] };
/* they bow to some of the people going home, and not to others */
function* bye(me, d, gap) { for (;;) { if (d.lit[me.id] && d.lit[me.id].key === 'B') { yield* K.wait(gap); yield* K.tap(B); } else yield 0; } }
module.exports = {
  '6.1': {
    memo,
    *edie(me, w, d) {
      const lit = k => d.lit.edie && d.lit.edie.key === k;
      yield* K.until(() => me.card === 'FLYING' && lit('C')); for (let i = 0; i < 2; i++) { yield* K.tap(C); yield* K.wait(110); }
      yield* K.until(() => w.floorCard && !me.still); yield* K.to(me, 240); yield* K.until(() => lit('B')); yield* K.tap(B);
      yield* K.until(() => me.card === 'DUMMY'); yield* K.wait(30);
      while (!w.gus.shape) yield C; yield* K.wait(80, C);
      while (w.arm.taps < 6) { yield* K.wait(3, C | J); yield* K.wait(74, C); }
      yield* K.wait(9999);
    },
    *gus(me, w) { yield* K.until(() => w.free); yield* K.wait(30); while (me.cx < 768) yield R; yield* K.wait(9999); },
  },
  '6.2': {
    memo,
    *edie(me, w, d) {
      yield* K.until(() => !me.still); while (!w.gus.shape) yield C; yield* K.wait(30, C);
      while (w.arm.taps < 5) { yield* K.wait(3, C | J); yield* K.wait(100, C); }
      yield 0; yield* K.wait(40); yield* K.to(me, 500); yield* K.tap(B); yield* bye(me, d, 60);
    },
    *gus(me, w, d) { yield* K.until(() => w.sat); yield* K.wait(30); yield* K.to(me, 800); yield* K.wait(40); yield* K.to(me, 390); yield* K.until(() => d.lit.gus); yield* K.tap(B); yield* bye(me, d, 340); },
  },
};
