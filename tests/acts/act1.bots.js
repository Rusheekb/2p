/* Two pretend players for act 1. Each scene has an Edie and a Gus. */
'use strict';
const { G, K } = require('../bots');
const { L, R, J, B, C } = K;

module.exports = {
  '1.1': {
    *edie(me, w, d) {
      const g = w.gus;
      yield* K.until(() => d.lit.edie); while (!g.shape) yield C;
      let n = 0; while (n < 90) { yield C; if (g.shape) n++; }
      yield* K.until(() => w.goal);
      while (!(g.ground && w.goal.in(g))) yield C;          // hold it until he is over
      yield* K.wait(20);
      yield* K.run(me, w, (w.goal.e + w.goal.g) / 2);
      yield* K.until(() => me.shape);
      for (const t of w.things.filter(t => t instanceof G.Tape)) while (!t.found) yield K.toward(me, t.x, 30);
      yield* K.wait(9999);
    },
    *gus(me, w, d) {
      while (!w.goal) yield me.shape ? R : 0;
      const dir = w.goal.e > 480 ? R : L, back = dir === R ? L : R;
      while (!(me.ground && w.goal.in(me) && Math.abs(me.cx - 480) > 190)) yield me.shape ? dir : 0;
      while (me.shape) yield Math.abs(me.vx) > 0.5 ? back : 0;
      yield* K.until(() => d.lit.gus && d.lit.gus.key === 'C');
      yield* K.wait(9999, C);
    },
  },
  '1.2': {
    *edie(me, w) { const g = w.gus; yield* K.mount(me, w, g); yield* K.wait(20); while (g.x < 640) yield C | (me.shape ? R : 0); yield* K.wait(9999); },
    *gus(me, w) { const e = w.edie; yield* K.until(() => e.ground === me); yield* K.until(() => me.shape === 'TAXI'); yield* K.wait(36, 0); yield* K.wait(14, C); while (me.x < 645) yield C | (e.shape && e.lean > 0.6 ? R : 0); while (Math.abs(me.vx) > 0.5) yield L; yield* K.wait(9999); },
  },
  '1.3': {
    *edie(me, w) {
      yield* K.to(me, 210); yield* K.until(() => w.lift.at > 0.98);
      for (let i = 0; i < 5; i++) {
        const b = w.boards[i];
        while (!(me.shape && b.lit > 55)) yield me.shape ? R : 0;
        while (me.shape) yield R;
        while (me.ground) yield R | J;
        while (!me.ground && !me.away) yield K.toward(me, b.x + 27, 5) | J;
      }
      while (!w.lit) yield R;
      yield* K.run(me, w, 720); yield* K.wait(9999);
    },
    *gus(me, w) {
      const e = w.edie; yield* K.to(me, 140);
      while (w.lift.at < 0.98) yield J;
      for (let i = 0; i < 5; i++) { const b = w.boards[i], up = i ? 0 : J; while (!(b.lit > 58)) yield C | up; yield* K.wait(3, C | up); yield up; yield* K.until(() => e.ground === b, up, 200); }
      yield* K.until(() => w.lit); yield* K.until(() => w.boards[0].y > 423.8); yield* K.to(me, 690); yield* K.wait(9999);
    },
  },
  '1.4': {
    *edie(me, w) { const g = w.gus; yield* K.to(me, 190); yield* K.wait(30); while (g.cx < 458 - 8) yield C; yield 0; yield* K.until(() => g.ground && !g.away && g.cx > 630); yield* K.to(me, 440); for (let i = 0; i < 60; i++) yield R | J; yield* K.to(me, 690); yield* K.wait(9999); },
    *gus(me, w) { yield* K.until(() => me.shape); while (me.x > 98) yield L; while (me.cx < 478) yield R; yield* K.until(() => me.ground || me.away, R); yield* K.wait(9999); },
  },
  '1.5': {
    /* she rolls to whichever grating he is standing on, and stops there */
    *edie(me, w) {
      yield* K.until(() => me.shape);
      while (!w.opened) {
        const at = w.gus.cx > 572 ? 707 : w.gus.cx, d = at - me.cx, honk = w.paw.state === 'out' && w.tick % 24 === 0 ? J : 0;
        yield honk | (me.stuck ? (d > 0 ? R : L) : Math.abs(d) < 12 + Math.abs(me.vx) * 8 ? (me.vx > 0.4 ? L : me.vx < -0.4 ? R : 0) : d > 0 ? R : L);
      }
      yield* K.wait(9999);
    },
    *gus(me, w) {
      const e = w.edie; yield* K.wait(4, C);
      for (const [x0, x1] of [[252, 324], [402, 474], [548, 612]]) { const x = (x0 + x1) / 2; while (Math.abs(me.cx - x) > 5) yield (me.call || w.tick % 26 < 22 ? C : 0) | K.toward(me, x, 4); yield* K.until(() => e.cx > x0 + 8, () => (!me.call && w.tick % 26 >= 22 ? 0 : C)); yield* K.wait(30, C); }
      yield* K.until(() => w.opened, () => (!me.call && w.tick % 26 >= 22 ? 0 : C)); yield* K.to(me, 690); yield* K.wait(9999);
    },
  },
};
