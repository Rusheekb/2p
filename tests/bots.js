/* bots.js: two pretend players, so that the evening can be sat through without anybody sitting there.
   A bot is a generator: it is given (me, w, d) and yields the keys it is holding, once a tick.
   Only the act under test is loaded, so that a slip in one act never spoils another's rehearsal. */
'use strict';
const load = require('./load');
const G = load.rules();
/* Which file a scene lives in: 2.3 is in act2, w1 and the interval are in wings. */
const fileOf = id => (/^\d/.test(id) ? 'act' + parseInt(id, 10) : 'wings');
const { L, R, J, B, C } = G.BTN;

/* ---- habits a bot can borrow ---- */
const K = {
  L, R, J, B, C,
  /* walk to x, keys only; `also` is held as well */
  toward(p, x, near) { const d = x - p.cx; return Math.abs(d) < (near || 6) ? 0 : d > 0 ? R : L; },
  *to(me, x, also, near) { let n = 0; while (Math.abs(me.cx - x) > (near || 7)) { yield K.toward(me, x, near) | (also || 0); if (++n > 1500) throw new Error(me.id + ' cannot get to ' + x + ' from ' + me.cx.toFixed(0)); } },
  *wait(n, keys) { for (let i = 0; i < n; i++) yield keys || 0; },
  *until(f, keys, limit) { let n = 0; while (!f()) { yield typeof keys === 'function' ? keys() : keys || 0; if (++n > (limit || 3600)) throw new Error('a bot gave up waiting for ' + f); } },
  *tap(key, also) { yield key | (also || 0); yield key | (also || 0); yield also || 0; },
  /* is there something to stand on just past the edge of my feet? */
  ahead(w, me, dir, n) { const x = dir > 0 ? me.x + me.w + n : me.x - n; return w.solids.some(s => s.on && !s.gone && x > s.x && x < s.x + s.w && s.y - me.feet > -12 && s.y - me.feet < 14) || w.lines.some(l => l.on && l.has(x)); },
  /* run to x, jumping any hole on the way */
  *run(me, w, x, near) {
    let n = 0;
    while (Math.abs(me.cx - x) > (near || 8) || !me.ground) {
      if (++n > 2400) throw new Error(me.id + ' cannot run to ' + x + ' from ' + me.cx.toFixed(0));
      const dir = Math.sign(x - me.cx) || 1, k = dir > 0 ? R : L;
      if (me.ground && !me.shape && !K.ahead(w, me, dir, 5)) { do { yield k | J; } while (!me.ground && !me.away); yield 0; continue; }
      yield Math.abs(me.cx - x) > (near || 8) ? k : 0;
    }
  },
  /* get up on somebody's hat (or roof, or anything else that is walking about) */
  *mount(me, w, p) {
    let n = 0;
    while (me.ground !== p) {
      if (++n > 40) throw new Error('cannot get up on ' + p.id);
      const side = me.cx < p.cx ? -1 : 1, out = p.w / 2 + 26;
      let m = 0; while (Math.abs(me.cx - (p.cx + side * out)) > 5 && ++m < 200) yield K.toward(me, p.cx + side * out, 4);
      yield 0; yield 0; yield J;
      for (let i = 0; i < 90 && !(i > 6 && me.ground); i++) yield J | (me.feet < p.y + 8 || me.vy > 0 ? K.toward(me, p.cx, 3) : 0);
      yield 0;
    }
  },
  /* What anybody would do: press the key that is lit, stand on your mark, answer the joke. */
  *manners(me, w, d, beat) {
    let wait = 0;
    for (;;) {
      const lit = d.lit[me.id], m = d.marksAt && d.marksAt[me.id];
      if (d.sheet && d.sheet.t > 100) { yield me.id === (d.sheet.by || 'edie') ? C : 0; yield 0; continue; }
      if (d.gag) { if (lit && lit.key === 'C') { if (++wait > (beat || 80)) { yield C; wait = 0; } } else wait = 0; yield 0; continue; }
      if (m && !me.shape) { const k = K.toward(me, m.x, 5); yield k; continue; }
      if (lit && lit.key === 'C') { yield C; continue; }
      yield 0;
    }
  },
};

/* Play one scene. Returns { done, ticks, d, w, lines, events }. */
function play(id, bots, o) {
  o = Object.assign({ limit: 60 * 60 * 4, seed: 7 }, o);
  load('acts/' + fileOf(id));
  const d = new G.Director(Object.assign({ seed: o.seed }, o.director)); if (o.memo) Object.assign(d.memo, o.memo); if (o.names) d.names = o.names;
  const i = G.sceneAt(id); if (i < 0) throw new Error('no scene ' + id);
  d.open(i, true); d.curtain = d.curtainTo = 1;
  const heard = [], kinds = {}, lines = []; let w = d.world;
  const make = w => ({ edie: bots.edie ? bots.edie(w.edie, w, d) : null, gus: bots.gus ? bots.gus(w.gus, w, d) : null });
  let run = make(w), t = 0; const over = o.scenes || 1;
  const nudge = (g, who) => { if (!g) return 0; const r = g.next(); return r.done ? 0 : r.value | 0; };
  const manner = { edie: K.manners(w.edie, w, d, o.beat), gus: K.manners(w.gus, w, d, o.beat) };
  for (; t < o.limit; t++) {
    let a, b; const cards = d.sheet || d.gag || (d.marksAt && !o.own);
    if (cards) { a = o.deaf === 'edie' ? 0 : nudge(manner.edie); b = o.deaf === 'gus' ? 0 : nudge(manner.gus); } else { a = nudge(run.edie, 'edie'); b = nudge(run.gus, 'gus'); }
    d.step(a, b);
    for (const e of d.events) { kinds[e.kind] = (kinds[e.kind] || 0) + 1; if (e.kind === 'line') lines.push(e.who + ': ' + e.text); if (o.events) heard.push(e); }
    if (d.index !== i || d.done) return { done: true, ticks: t, d, w, lines, kinds, heard };
    const bad = w.check(); if (bad.length) throw new Error(id + ' at tick ' + t + ': ' + bad.join('; '));
    if (o.watch) o.watch(t, d, w);
  }
  return { done: false, ticks: t, d, w, lines, kinds, heard };
}
class Rehearsal { constructor(id, bots) { const r = play(id, bots); this.ticks = r.ticks; this.done = r.done; } }
module.exports = { G, K, play, load, fileOf, Rehearsal };
