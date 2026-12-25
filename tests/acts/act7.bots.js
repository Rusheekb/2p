/* Two pretend players for act 7. */
'use strict';
const { G, K, load } = require('../bots'); load('acts/wings'); load('acts/act6');
const { L, R, J, C } = K;

const memo = { word: 'PUDDING', special: 'HOT BUCKET', regulars: ['hatman', 'landlady', 'mother', 'nine', 'teacher'] };
const lit = (me, d, k) => !!d.lit[me.id] && d.lit[me.id].key === k;
/* walk the planks: say your own, and keep up with the other one's */
function* cross(me, w) {
  while (w.bridge.n < 5) {
    const T = G.act7.TALK[w.bridge.n];
    if (T.who === me.id) { yield* K.to(me, T.x - 20); while (w.bridge.n < 5 && G.act7.TALK[w.bridge.n] === T) yield C; yield* K.wait(20); } else yield K.toward(me, T.x - (me.id === 'edie' ? 60 : 50), 6);
  }
  yield* K.to(me, me.id === 'edie' ? 620 : 690); yield* K.wait(9999);
}
/* wait for the quiet, and say one word */
function* between(me, w, d) { yield* K.until(() => lit(me, d, 'C')); yield* K.wait(me.id === 'edie' ? 40 : 60); while (lit(me, d, 'C')) { if (w.tone.ringing) yield* K.until(() => w.tone.ended || (!w.tone.on && w.tone.t === (me.id === 'edie' ? 9 : 15))); yield* K.tap(C); } yield* K.wait(9999); }

module.exports = {
  memo,
  '7.1': {
    *edie(me, w, d) {
      yield* K.until(() => lit(me, d, 'C')); yield* K.wait(20); yield* K.tap(C); yield* K.until(() => w.free);
      yield* K.to(me, 224); yield* K.until(() => w.iron.at > 0.6); yield* K.to(me, 350); const U = w.gus;
      yield* K.until(() => Math.abs(U.cx - 566) < 9 && Math.abs(U.vx) < 0.05);
      while (!w.flat.t) {
        yield* K.mount(me, w, U); yield* K.wait(30); yield* K.until(() => !U.ground);
        yield 0; for (let i = 0; i < 100 && !(i > 8 && me.ground); i++) yield J | (me.feet < 160 || i > 40 ? K.toward(me, 660, 4) : 0);
        if (me.feet < 180) yield* K.to(me, 712);
      }
      yield* K.to(me, 780); yield* K.wait(9999);
    },
    *gus(me, w, d) {
      yield* K.until(() => lit(me, d, 'C')); yield* K.wait(20); yield* K.tap(C); yield* K.until(() => w.free);
      yield* K.to(me, 190); while (!w.tied) yield J; yield* K.wait(20); yield* K.to(me, 566);
      while (!w.flat.t) { let n = 0; while (n < 50 && !w.flat.t) { n = w.edie.ground === me ? n + 1 : 0; yield 0; } if (!w.flat.t) { yield J; yield J; yield* K.wait(60); } }
      yield* K.until(() => w.flat.down); yield* K.to(me, 316); yield* K.to(me, 700); yield* K.wait(9999);
    },
  },
  '7.2': { edie: cross, gus: cross },
  '7.3': { edie: between, gus: between },
  '7.4': {
    *edie(me, w, d) { yield* K.until(() => lit(me, d, 'C')); yield* K.wait(40); while (!d.memo.told) yield C; yield* K.wait(9999); },
    *gus(me, w, d) { yield* K.until(() => lit(me, d, 'C')); yield* K.wait(30); yield* K.tap(C); yield* K.wait(9999); },
  },
};
void L; void R;
