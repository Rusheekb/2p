/* Two pretend players for act 2. They let each other finish talking, which is more than can be said for most lodgers. */
'use strict';
const { K } = require('../bots');
const { L, R, J, B, C } = K;
const quiet = d => () => !d.lines.length && !d.jobs.some(j => j.chat);
/* The script has had its say, and it is their turn. */
function* turn(d, n) { let still = 0; while (still < (n || 34)) { still = d.cue && quiet(d)() ? still + 1 : 0; yield 0; } }
/* Up a flight of steps, hopping at whatever is in the way. */
function* climb(me, x) { while (me.cx < x) { if (me.ground && Math.abs(me.vx) < 0.4) { yield R; for (let i = 0; i < 16; i++) yield R | J; } yield R; } }

module.exports = {
  memo: { regulars: ['hatman'] },
  '2.1': {
    *edie(me, w, d) {
      const g = w.gus;
      yield* K.until(() => !g.ground && g.vy < 0); yield* K.wait(5);
      while (w.hole.on || !g.ground) yield C;                    // heavy, until he has arrived
      yield* K.until(() => g.ground && g.cx > 345); yield* turn(d);
      yield* K.to(me, 288, 0, 4); yield* K.until(() => me.ground && me.feet > 290);
      yield* K.to(me, 380); yield* turn(d);
      while (me.cx < 430) yield R; while (me.ground) yield R | J;
      while (me.cx < 786) yield R | (me.shape ? 0 : J);
      yield* K.wait(9999);
    },
    *gus(me, w, d) {
      const e = w.edie; yield* turn(d);
      yield* K.wait(16, J); yield* K.until(() => me.ground && me.feet > 290); yield* K.until(() => !me.shape); yield* K.to(me, 356);
      yield* K.until(() => e.cx > 400 && !e.ground && !e.away); yield* K.wait(5);
      while (e.cx < 664 && !e.away) yield C;
      yield* K.until(() => w.stairs.at >= 1); yield* K.wait(24); yield* K.to(me, 690); yield* K.wait(9999);
    },
  },
  '2.2': {
    *edie(me, w, d) {
      const g = w.gus; yield* K.to(me, 286); yield* K.until(() => me.shape);
      while (me.cx < 396) yield R;
      yield* K.until(() => me.ground && !me.shape); yield* K.to(me, 262); yield* K.until(() => w.tray.at === 1 && w.tray.card);
      yield* K.to(me, 220, 0, 5); yield* K.until(() => me.card); yield* K.until(quiet(d)); yield* K.wait(20);
      yield* K.until(() => g.cx > 262 && g.ground && g.feet < 200); while (!(g.feet > 290 && g.ground)) yield C;
      yield* K.wait(20); yield* K.until(() => g.ground && g.cx > 560); yield* K.to(me, g.cx - 72); yield* K.until(quiet(d));
      while (!g.shape) yield C; yield* K.wait(14, C); while (me.ground && me.ground !== g) yield C | R | J;
      while (me.ground !== g) yield C | J | K.toward(me, g.cx, 4);
      while (!(g.ground && g.feet > 420)) yield C;
      yield* K.wait(9999);
    },
    *gus(me, w, d) {
      const e = w.edie; yield* turn(d); yield* K.until(() => e.cx > 280 && e.ground);
      while (!(e.feet > 290 && e.ground)) yield C;
      yield* K.to(me, 220, 0, 5); yield* K.wait(30); yield* K.until(quiet(d)); yield* K.tap(B); yield* K.until(() => e.card); yield* K.to(me, 280);
      yield* K.until(() => me.shape); while (me.cx < 400) yield R; yield* K.until(() => me.ground && !me.shape);
      yield* K.to(me, 588); yield* K.until(() => me.shape && e.ground === me); yield* K.wait(16);
      while (me.cx < 716) yield R; yield* K.wait(9999);
    },
  },
  '2.3': {
    *edie(me, w, d) {
      const g = w.gus, P = w.pickles;
      for (const x of [330, 470]) {                               // twice, as lamps, one after the other
        yield* K.until(() => P.state === 'knit' && P.t > 4); yield* K.to(me, x);
        yield* K.until(() => P.state === 'stop'); yield* K.wait(6); while (P.state !== 'knit') yield C;
      }
      yield* K.wait(40); yield* K.tap(C); yield* K.until(() => P.state === 'phone'); yield* K.to(me, 800);
      yield* K.until(() => P.state === 'sleep' && g.cx < 640 && g.ground && Math.abs(g.vx) < 0.1); yield* K.until(quiet(d));
      yield* K.mount(me, w, g); yield* K.wait(20);
      while (!(g.shape && g.h > 190)) yield C; yield* K.wait(24, C);
      while (me.ground === g) yield C | R | J; while (!(me.ground && me.feet < 176)) yield C | R | J;
      yield* K.to(me, 698); yield* K.wait(9999);
    },
    *gus(me, w, d) {
      const P = w.pickles;
      for (const x of [270, 408]) {
        yield* K.until(() => P.state === 'knit' && P.t > 4); yield* K.to(me, x);
        yield* K.until(() => P.state === 'stop'); yield* K.wait(52); while (P.state !== 'knit') yield C;
      }
      yield* K.wait(40); yield* K.tap(C); yield* K.until(() => P.state === 'phone'); yield* K.to(me, 768);
      yield* K.until(() => P.state === 'sleep'); yield* K.until(quiet(d)); yield* K.to(me, 540);
      yield* K.until(() => w.stairs.at >= 1); yield* K.to(me, 306); while (me.cx < 700) yield R;
      yield* K.wait(9999);
    },
  },
  '2.4': {
    *edie(me, w, d) {
      const g = w.gus, up = () => me.ground && me.feet < 190;
      while (!up()) {
        yield* K.to(me, 475, 0, 5); yield* K.until(() => g.ground && g.feet < 356); yield* K.until(() => !g.ground && g.cx > 276); yield* K.wait(6);
        while (g.feet < 396 && !up()) yield C | (me.ground ? 0 : R);
        while (!me.ground) yield R; yield 0;
      }
      yield* K.wait(30); yield* K.until(quiet(d)); yield* K.tap(B); yield* K.until(() => me.card !== 'ANVIL');
      yield* K.to(me, 628); yield* K.until(() => me.card === 'FEATHER'); yield* K.to(me, 588); yield* K.wait(50);
      while (!(g.x > 648 && g.ground)) yield C;
      while (me.x < 660) yield R; yield* K.wait(9999);
    },
    *gus(me, w, d) {
      const e = w.edie; yield* turn(d);
      while (!(e.ground && e.feet < 190)) {
        if (e.ground !== w.see.b || w.see.down) { yield K.toward(me, 120, 10); continue; }
        yield* climb(me, 276);
        yield R | J; while (!me.ground) yield R | J; yield* K.wait(60);
      }
      yield* K.until(() => me.shape === 'FEATHER'); while (!(me.x > 648)) yield me.feet < 186 || me.cx < 470 ? R : me.cx > 500 ? L : 0;
      yield* K.wait(9999);
    },
  },
  '2.5': {
    *edie(me, w) {
      const g = w.gus; yield* K.until(() => w.bath.in); yield* K.wait(50);
      while (!(g.feet > 420 && g.ground)) yield C; yield* K.wait(8, C);
      yield* K.until(() => me.shape); yield* K.wait(12); yield* K.wait(18, L); while (!w.out) yield 0;      // and coast: a feather has no brakes
      yield* K.wait(9999);
    },
    *gus(me, w, d) {
      yield* turn(d); yield* K.to(me, 462, 0, 3); yield* K.until(() => w.gust.on); yield* K.until(() => !me.shape); yield* K.wait(14);
      while (!w.out) yield C; yield* K.wait(9999);
    },
  },
  '2.6': {
    *edie(me, w, d) { yield* K.until(() => d.lit.edie); yield* K.wait(16); yield* K.tap(C); yield* K.wait(9999); },
    *gus(me, w, d) { yield* K.until(() => d.lit.gus); yield* K.wait(16); yield* K.tap(C); yield* K.wait(9999); },
  },
};
