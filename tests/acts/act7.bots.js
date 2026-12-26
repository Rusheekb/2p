/* Two pretend players for act 7. */
'use strict';
const { G, K, load } = require('../bots'); load('acts/wings'); load('acts/act3'); load('acts/act4'); load('acts/act5'); load('acts/act6');          // the ride borrows a sea, a soup and a sheep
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
function* between(me, w, d) {
  yield* K.until(() => lit(me, d, 'C')); yield* K.wait(me.id === 'edie' ? 40 : 60);
  for (;;) { if (!lit(me, d, 'C')) { yield 0; continue; } if (w.tone.ended) yield* K.wait(30); else if (w.tone.ringing) yield* K.until(() => w.tone.ended || (!w.tone.on && w.tone.t === (me.id === 'edie' ? 9 : 15))); yield* K.tap(C); }
}

/* hold the word; if it was dropped, let go and say it again */
const mind = new WeakMap(), say = me => { if (!mind.has(me)) mind.set(me, { n: 20 }); const k = mind.get(me); if (me.call) { k.n = 20; return C; } return ++k.n % 40 >= 20 ? C : 0; };
/* she has come off, and has to get back on his hat */
const off = (me, w) => !me.away && !w.gus.away && !!me.ground && me.ground !== w.gus && !me.shape;
function* climb(me, w) { yield* K.until(() => !w.gus.shape || me.away, 0); if (!me.away && !w.gus.away) yield* K.mount(me, w, w.gus); }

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
  /* ---- the ride ---- */
  '7.5': {
    *edie(me, w) { for (;;) { if (off(me, w)) { yield* climb(me, w); continue; } const n = w.wash.find(q => !q.off && q.x > me.cx - 8); if (me.ground === w.gus && w.gus.shape && n && n.x - me.cx < 118 && n.x - me.cx > 60) { for (let i = 0; i < 26; i++) yield C | J; } yield say(me); } },
    *gus(me, w) { for (;;) yield me.shape && !off(w.edie, w) ? R : 0; },
  },
  '7.51': {
    *edie(me, w) { for (;;) { if (off(me, w)) yield* climb(me, w); else yield say(me) | (me.shape ? R : 0); } },
    *gus(me, w) { let n = 0; for (;;) { const on = me.shape === 'TAXI' && me.age > 36 && (w.edie.ground === me || w.edie.shape); yield (on ? say(me) : 0) | (on && w.edie.lean > 0.8 ? R : 0) | (w.paw.state === 'out' && ++n > 30 && n % 20 < 3 ? J : 0); } },
  },
  '7.52': {
    *edie(me, w, d) {
      const U = w.gus, low = () => U.feet > G.act7.FLOOR[5] - 20 - w.pan.y;
      while (!low()) { const thin = w.solids.some(s => s.thin && s.on && U.cx > s.x + 26 && U.cx < s.r - 26 && s.y > U.feet - 12 && s.y < U.feet + 150); yield (thin ? C : 0) | (me.ground === U ? 0 : K.toward(me, U.cx, 5) | (me.ground && Math.abs(me.cx - U.cx) < 60 && Math.abs(me.feet - U.feet) < 6 ? J : 0)); }
      yield* K.until(() => me.shape === 'FEATHER', () => (me.ground === U ? L : K.toward(me, 560, 8)));
      for (;;) { const y = me.feet + w.pan.y; yield K.toward(me, y > 590 ? 550 : 260, 5); }
    },
    *gus(me, w, d) {
      const F = G.act7.FLOOR, y = () => me.feet + w.pan.y, low = () => y() > F[5] - 20;
      while (!low()) { const x = y() < F[2] - 6 ? 260 : 550; if (me.shape === 'ANVIL') yield me.ground && !(me.age % 12) ? J : 0; else yield K.toward(me, x, 8); }
      yield* K.until(() => me.card === 'FEATHER'); yield* K.to(me, 800); yield* K.wait(4);
      for (;;) yield C | (w.edie.feet < me.feet + 60 ? J : 0);
    },
  },
  '7.53': {
    *edie(me, w) { for (;;) yield w.bath.rider ? say(me) | R : (w.gus.shape && w.gus.cx < w.road[0].x + 40 ? say(me) : 0) | R; },
    *gus(me, w) { for (;;) yield me.shape && w.bath.rider ? J | K.toward(me, w.bath.x + 12, 8) : R; },
  },
  '7.54': {
    *edie(me, w) {
      const T = w.table, { TOP, HATCH, BALES } = G.act7, X = p => p.cx + w.pan.x, on = () => Math.abs(me.feet - TOP) < 8;
      for (;;) {
        if (!T.rung) yield me.shape ? (on() ? R : me.feet < TOP ? L : 0) : on() ? 0 : X(me) > HATCH - 70 ? L : X(me) < 300 ? R : J;
        else if (me.shape || X(me) < BALES + 130) yield me.shape ? 0 : R | (X(me) > BALES - 40 && X(me) < BALES + 40 ? J : 0);
        else yield X(w.gus) > BALES + 110 ? R : X(w.gus) > BALES - 130 ? say(me) : 0;
      }
    },
    *gus(me, w) {
      const T = w.table, { TOP, HATCH, BALES } = G.act7, X = p => p.cx + w.pan.x; let n = 0;
      for (;;) {
        if (!T.rung) yield (w.edie.feet < TOP + 6 ? say(me) : 0) | (me.shape ? 0 : K.toward(me, HATCH - 40 - w.pan.x, 6));
        else if (X(me) < BALES - 80 || X(me) > BALES + 110) yield R;
        else yield me.shape || X(me) > BALES ? R | (n++ % 20 < 6 ? J : 0) : 0;
      }
    },
  },
  '7.55': {
    *edie(me, w) { for (;;) { if (off(me, w) && w.gus.cx < 884 - w.pan.x) { yield* climb(me, w); continue; } if (w.gus.cx < 884 - w.pan.x - 8) yield say(me); else yield me.ground === w.gus ? 0 : K.toward(me, 830, 8); } },
    *gus(me, w) { for (;;) yield me.shape || me.cx + w.pan.x > 1112 ? R : 0; },
  },
  '7.56': {
    *edie(me, w) { yield* K.until(() => me.shape === 'MOON'); yield* K.until(() => w.gus.x > G.act7.GUT[1], () => J | K.toward(me, 458, 6)); yield* K.until(() => me.cx > 610, R); yield* K.wait(9999); },
    *gus(me, w, d) { yield* K.until(() => lit(me, d, 'C')); yield* K.wait(10); yield* K.until(() => w.cab.lift > 0.97, C); yield* K.until(() => me.cx > 760, C | R); yield* K.until(() => w.edie.cx > 600, C); yield* K.wait(9999); },
  },
};
void L;
