/* Two pretend players for act 5, aged seven. */
'use strict';
const { K } = require('../bots');
const { L, R, J, C } = K;

const ONE = 300, INN = 436, TWO = 572, CRIB = 762;
/* Your turn, my turn. `lag` is how long somebody takes to notice that it is theirs. */
function* turns(me, w, lag, until) {
  let n = 0;
  while (!until()) {
    const c = w.camel; if (!c || !c.keys || c.sit || c.next !== me.id) { n = 0; yield 0; continue; }
    if (++n < lag()) { yield 0; continue; }
    n = 0; const key = c.key === 'J' ? J : R; yield key; yield key; yield 0;
  }
}
const steady = n => () => n;
function* bow(me, d, n) { yield* K.until(() => d.lit[me.id]); yield* K.wait(n); yield* K.tap(K.B); }

/* The same two with no plan at all: they look at where everything is and do the next sensible thing. Good after a mess. */
const sense = {
  '5.1': {
    *edie(me, w) {
      const g = w.gus, IN = INN + 24;
      for (let quiet = 0; ;) {
        quiet = g.call && !me.call ? quiet + 1 : 0; const left = g.x + g.w < INN - 4, mine = me.cx < IN; let to = me.cx;                   // left: he has not been under the inn yet. mine: nor has she
        if (me.shape === 'STAR') {
          to = mine ? Math.min(g.cx + 40, INN - 20) : left ? INN + 90 : Math.max(INN + 68, g.cx + 40);
          for (const b of [ONE, TWO]) if (g.x < b + 40 && g.x + g.w > b - 60 && (b === TWO || g.ground)) to = b + 24;
        } else if (me.ground) to = !left ? (mine ? g.x > INN + 6 : me.cx < INN + 78) ? INN + 84 : to : !mine || me.cx > INN - 22 ? INN - 40 : to;
        yield K.toward(me, Math.min(to, CRIB), 5) | (me.call || (me.shape && quiet > 40) ? C : 0);
      }
    },
    *gus(me, w) {
      const e = w.edie;
      for (;;) {
        const left = me.x + me.w < INN - 4, side = e.cx < INN + 24 ? 0 : 1, need = left ? 0 : me.x > INN + 6 ? 1 : side, up = e.shape === 'STAR'; let k = 0;
        const call = side !== need ? need === 0 && e.cx > TWO - 20 : up || (need ? e.cx >= INN + 74 : e.cx <= INN - 18) && !!e.ground;
        if (up && side === need) { const b = [ONE, TWO].find(x => me.x + me.w <= x + 1 && x - me.x - me.w < 16); k = !b ? R : !me.shape ? 0 : me.ground && Math.abs(e.cx - b - 24) < 22 && w.tick % 8 < 4 ? R | J : R; }
        yield k | (call ? C : 0);
      }
    },
  },
  '5.2': {
    *edie(me, w) { while (!w.camel) yield me.card === 'BACK' && w.suit.open ? (w.tick % 12 < 3 ? L : 0) | (me.call ? C : 0) : C; yield* turns(me, w, steady(16), () => false); },
    *gus(me, w) { for (let n = 0; !w.camel;) { n = w.edie.call ? n + 1 : 0; yield me.card === 'FRONT' && w.suit.open ? (w.tick % 12 < 3 ? L : 0) | (me.call ? C : 0) : me.call || n > 50 ? C : 0; } yield* turns(me, w, steady(16), () => false); },
  },
  '5.3': { *edie(me, w) { yield* turns(me, w, steady(14), () => false); }, *gus(me, w) { yield* turns(me, w, steady(14), () => false); } },
};

module.exports = {
  turns, steady, sense, memo: { regulars: ['hatman', 'landlady', 'mother', 'nine'] },
  '5.1': {
    /* she goes first, and never so far ahead that he is left in the dark */
    *edie(me, w, d) {
      const g = w.gus, over = x => g.ground && g.x > x + 46, lead = function* (to, until) { while (!until()) yield C | (me.shape ? K.toward(me, to(), 5) : 0); };
      yield* K.until(() => d.lit.edie); while (!g.shape) yield C; yield* K.until(() => w.dark, C); yield* K.wait(60, C);
      yield* lead(() => Math.min(g.cx + 40, ONE + 24), () => over(ONE));
      yield* lead(() => Math.min(g.cx + 44, INN - 20), () => !me.shape);
      yield* K.to(me, INN + 84, C); yield* K.until(() => me.shape, C);
      yield* lead(() => Math.max(INN + 70, Math.min(g.cx + 40, TWO + 24)), () => over(TWO));
      yield* lead(() => Math.min(g.cx + 44, CRIB), () => !w.dark); yield* K.wait(9999);
    },
    *gus(me, w, d) {
      const e = w.edie, go = function* (until) { while (!until()) { const b = [ONE, TWO].find(x => me.x + me.w <= x + 1 && x - me.x - me.w < 16); yield C | R | (b && me.ground && Math.abs(e.cx - b - 24) < 22 && w.tick % 8 < 4 ? J : 0); } };
      yield* K.until(() => d.lit.gus); while (!e.shape) yield C; yield* K.until(() => w.dark, C); yield* K.wait(60, C);
      yield* go(() => me.x > INN + 10); yield* K.until(() => !e.shape && e.ground && e.cx > INN + 78);
      yield* go(() => !w.dark || me.cx > CRIB + 14); yield* K.until(() => !w.dark, C); yield* K.wait(9999);
    },
  },
  '5.2': {
    *edie(me, w, d) { yield* K.until(() => d.lit.edie); while (!w.gus.shape) yield C; yield* K.until(() => w.camel && w.camel.keys, C); yield* turns(me, w, steady(18), () => false); },
    /* says FRONT as well, sees what comes of it, and turns his card over */
    *gus(me, w, d) { yield* K.until(() => me.shape); yield* K.wait(55); while (!w.edie.shape) yield C; yield* K.wait(170, C); yield* K.tap(L, C); yield* K.until(() => w.camel && w.camel.keys, C); yield* turns(me, w, steady(18), () => false); void d; },
  },
  '5.3': {
    *edie(me, w, d) { yield* turns(me, w, steady(13), () => w.onBow); yield* bow(me, d, 70); },
    *gus(me, w, d) { yield* turns(me, w, steady(13), () => w.onBow); yield* bow(me, d, 96); },
  },
};
