/* Two pretend players for act 3. Whoever has the word says it; whoever is the word goes where it is wanted. */
'use strict';
const { K } = require('../bots');
const { L, R, J, B, C } = K;

/* hold CALL, and if the word is lost, say it again after a moment */
const holding = (me, w, n) => { let gap = 0; return () => { if (me.call) { gap = n || 12; return C; } if (gap-- > 0) return 0; return w.tick % 40 < 34 ? C : 0; }; };

module.exports = {
  memo: { regulars: ['hatman', 'landlady'] },          // the two in the front row who have come round to them by now
  '3.1': {
    *edie(me, w, d) {
      const g = w.gus; yield* K.until(() => d.lit.edie); while (!g.shape) yield C;
      while (w.bath.x < 440) yield C | (w.bath.x < 392 || w.sea.lift(452) > 60 ? R : 0);
      while (me.tub) yield C | R;
      yield* K.until(() => g.cx > 720, C); yield* K.wait(9999);
    },
    *gus(me, w) {
      yield* K.until(() => me.shape);
      while (w.bath.x < 520) yield (me.shape ? J : 0) | K.toward(me, 452, 8);
      while (!(me.ground && me.cx > 700)) yield K.toward(me, 760, 10);
      yield* K.wait(9999);
    },
  },
  '3.2': {
    /* she stays put, and says it again as soon as the velvet has gone by */
    *edie(me, w) { const say = holding(me, w, 14), b = w.bath; for (;;) yield say() | K.toward({ cx: b.x }, 300, 12); },
    /* he finds out about rocks the hard way; and after that he misses one now and then */
    *gus(me, w) { const b = w.bath; let sat = 0; for (;;) { const q = w.way.rocks.find(k => k.x - w.way.at > b.x - 60), far = q && w.freed ? (q.n % 4 === 3 ? 58 : 190) : -99; sat = b.aground ? sat + 1 : 0; yield K.toward(me, b.x, 10) | (q && me.shape && (q.x - w.way.at < b.x + far || sat > (w.freed ? 20 : 250)) ? J : 0); } },
  },
  '3.3': {
    *edie(me, w) {
      yield* K.until(() => me.shape);
      while (!w.keyed) yield K.toward(me, 436, 8) | (Math.abs(me.cx - 436) < 26 ? J : 0);
      yield* K.until(() => me.ground && !me.shape); yield* K.until(() => w.gate.at > 0.9); yield* K.to(me, 690); yield* K.wait(9999);
    },
    *gus(me, w, d) {
      yield* K.until(() => d.lit.gus); while (Math.abs(me.cx - 484) > 6) yield C | K.toward(me, 484, 4);
      while (!w.keyed) yield C | (w.bowl.spill > 0.9 ? J : 0);
      yield* K.wait(50); yield* K.to(me, 580); yield* K.until(() => w.gate.at > 0.95); yield* K.to(me, 700); yield* K.wait(9999);
    },
  },
  '3.4': {
    /* she lights him along; in the dark she hops */
    *edie(me, w) {
      const b = w.bath;
      for (;;) {
        if (w.bed.on) { yield 0; continue; }
        if (me.shape) { const to = Math.max(-1, Math.min(1, Math.atan2(b.x + 30 - me.cx, 138) / 1.02)); yield to > me.lean + 0.12 ? R : to < me.lean - 0.12 ? L : 0; continue; }
        const i = w.posts.indexOf(me.ground); if (i < 0 || i > 2 || b.x < 250 + (i + 1) * 180 - 60) { yield 0; continue; }
        yield* K.wait(12); const to = 250 + (i + 1) * 180;
        while (me.ground && !me.shape && me.x + me.w < to - 180 + 22) yield R;
        while (me.ground && !me.shape) yield R | J;
        while (!me.ground && !me.away && !me.shape) yield K.toward(me, to, 6) | (me.vy < 0 ? J : 0);
        yield 0;
      }
    },
    *gus(me, w) {
      const b = w.bath, e = w.edie, T = w.teeth, row = () => { const i = T.xs.findIndex(x => x > b.x && x - b.x < 74); return i >= 0 && (T.up(i) || T.phase(i) > 206) && T.xs[i] - b.x > 40 ? (b.vx > 0.2 ? L : 0) : R; };
      yield* K.wait(30);
      for (;;) {
        const i = w.at, far = Math.min(790, 250 + (i + 1) * 180 - 10) - 30;
        while (b.x < far || i > 2) { yield C | row(); if (w.bed.on) { yield* K.wait(9999); } }
        while (!(e.ground && w.at > i) && !e.away) yield 0;
        yield* K.until(() => !e.away && e.ground); yield* K.wait(14);
      }
    },
  },
  '3.5': {
    *edie(me, w, d) {
      const b = w.blow, g = w.gus; let soon = 0;
      while (b.half === 1) {
        soon = b.on || b.t > 94; const hide = b.on || b.t > 70, at = Math.min(g.cx - g.w / 2 - 34, 690);
        if (w.helm.near(me) && w.helm.near(g)) { yield w.helm.hands || w.tick % 2 ? J : J; continue; }
        yield (soon && !b.once && !b.hold ? C : 0) | (hide ? K.toward(me, at, 8) : me.cx > g.cx - 30 && g.cx < 660 ? 0 : K.toward(me, 682, 6));
      }
      while (!w.port) { if (d.lit.edie && d.lit.edie.key === 'B' && me.ground) { yield B; yield 0; yield 0; continue; } yield me.shape || b.on || b.t > 70 || b.hold || !g.card ? 0 : me.cx > g.cx - 30 ? K.toward(me, 208, 6) : 0; }
      for (;;) { yield d.lit.edie && d.lit.edie.key === 'B' && w.tick % 3 === 0 ? B : 0; }
    },
    *gus(me, w, d) {
      const b = w.blow, e = w.edie;
      while (b.half === 1) {
        if (w.helm.near(me) && w.helm.near(e)) { yield J; continue; }
        yield me.shape || b.on || b.t > 70 || b.hold ? 0 : K.toward(me, 716, 6);
      }
      while (!w.port) { const soon = b.on || b.t > 94, hug = b.on || b.t > 70; yield (soon && me.card ? C : 0) | (hug || b.hold ? (me.card ? K.toward(me, e.cx + 22, 6) : 0) : me.card ? K.toward(me, Math.max(222, e.cx + 14), 6) : 0); }
      for (;;) { yield d.lit.gus && d.lit.gus.key === 'B' && w.tick % 3 === 0 ? B : 0; }
    },
  },
};
