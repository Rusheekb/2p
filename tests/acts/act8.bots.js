/* Two pretend players for act 8. */
'use strict';
const { G, K, load } = require('../bots'); load('acts/wings'); load('acts/act0');
const { L, R, B, C } = K;

const memo = { word: 'PUDDING', special: 'HOT BUCKET', half: 'big', regulars: ['hatman', 'landlady', 'mother', 'nine', 'teacher'], notes: ['I KEPT YOUR HAT.', 'I RANG AS WELL.'], meter: true };
const lit = (me, d, k) => !!d.lit[me.id] && d.lit[me.id].key === k;

/* Walk home beside the other one, stop at the lamp, and hand over whatever is asked for. */
function* home(me, w, d) {
  const q = me.mate, s = d.way, x = G.act8.CORNER + (me.id === 'edie' ? -24 : 32);
  while (!s.part) {
    if (me.still) { yield 0; continue; }
    if (lit(me, d, 'B') && d.lit[me.id].note !== 'closer') { yield* K.tap(B); yield* K.wait(16); continue; }
    yield q.cx - me.cx > 90 ? 0 : K.toward(me, x, 6);
  }
}
const rung = (me, d) => d.tele.rung === me.id;

module.exports = {
  memo,
  '8.1': {
    *edie(me, w, d) { yield* home(me, w, d); yield* K.wait(30); for (;;) yield L; },
    /* he looks back */
    *gus(me, w, d) { yield* home(me, w, d); yield* K.wait(70); yield* K.to(me, 500); yield* K.wait(5, L); yield* K.wait(60); for (;;) yield R; },
  },
  '8.2': {
    /* three nights of beeps, one of nobody, and then he lets her ring */
    *edie(me, w, d) {
      for (;;) {
        const n = d.memo.nights, s = d.tele; yield* K.until(() => !s.light && !s.cap && s.clock === G.act8.HOUR); yield* K.wait(60);
        if (n !== 4) yield* K.tap(C); if (n === 5) break; yield* K.until(() => d.memo.nights > n);
      }
      for (;;) yield lit(me, d, 'C') ? C : 0;
    },
    *gus(me, w, d) {
      for (let n = d.memo.nights; n < 4; n = d.memo.nights) { const s = d.tele; yield* K.until(() => !s.light && !s.cap && s.clock === G.act8.HOUR); yield* K.wait(n === 2 ? 110 : 62); yield* K.tap(C); yield* K.until(() => d.memo.nights > n); }
      yield* K.until(() => rung(me, d)); yield* K.wait(120); yield* K.tap(C); yield* K.wait(30);
      for (;;) { if (lit(me, d, 'C')) yield* K.tap(C); yield 0; }
    },
  },
  '8.3': {
    *edie(me, w, d) {
      const q = d.tour; yield* K.until(() => q.on); yield* K.wait(40); yield* K.tap(C); while (q.n.edie < 31) yield R; yield* K.wait(30); yield* K.tap(C);
      yield* K.until(() => q.towns !== null); yield* K.until(() => lit(me, d, 'C'), 0, 4000); yield* K.wait(20); yield* K.tap(C);
      yield* K.until(() => !lit(me, d, 'C')); yield* K.until(() => lit(me, d, 'C')); yield* K.wait(30); yield* K.tap(C); yield* K.wait(9999);
    },
    *gus(me, w, d) {
      const q = d.tour; yield* K.until(() => q.on); yield* K.wait(90); yield* K.tap(C); while (q.n.gus < 31) yield q.n.gus < 28 ? R : (d.tick % 9 < 2 ? R : 0);
      yield* K.until(() => lit(me, d, 'C')); yield* K.wait(20); yield* K.tap(C);
      yield* K.until(() => lit(me, d, 'C')); yield* K.until(() => !lit(d.world.edie, d, 'C')); yield* K.until(() => lit(d.world.edie, d, 'C')); yield* K.wait(44); yield* K.tap(C); yield* K.wait(9999);
    },
  },
  '8.4': {
    *edie(me, w, d) { yield* K.until(() => lit(me, d, 'B')); yield* K.to(me, 420); yield* K.tap(B); for (;;) { if (lit(me, d, 'C')) yield* K.tap(C); yield 0; } },
    *gus(me, w, d) { yield* K.until(() => lit(me, d, 'B')); yield* K.to(me, 520); yield* K.tap(B); for (;;) { if (lit(me, d, 'C')) { yield* K.wait(40); yield* K.tap(C); } yield 0; } },
  },
  '8.5': { *edie() { yield* K.wait(9999); }, *gus() { yield* K.wait(9999); } },
};
