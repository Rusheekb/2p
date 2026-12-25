/* act4.bots.js: two pretend players who have both waited, on tables. */
'use strict';
const { G, K } = require('../bots');
const { L, R, C } = K;

/* How quick on the uptake this pair is. Tests may slow them down. */
const pace = { late: { edie: 0, gus: 0 }, wild: 0 };
const D = () => G.dining, pause = me => 10 + pace.late[me.id];
const key = (me, x, near) => K.toward(me, x, near || 5);

/* Whoever is in the kitchen: the picture, the doorway, the word. */
function* cook(me, w, d) {
  const q = w.room, m = me.mate, t = q.tables.find(t => t.want && t.want.word === me.card) || q.tables.find(t => t.want); if (!t) { yield 0; return; }
  const word = t.want.word, sign = q.X(q.signs.find(s => s.word === word).b), out = () => me.still || q.cook !== me.id || !t.want;
  while (me.card !== word) { if (out()) return; yield key(me, sign, 9); }
  while (Math.abs(me.cx - q.X(D().DOOR)) > 9) { if (out()) return; yield key(me, q.X(D().DOOR), 8); }
  yield* K.wait(pause(me));
  let n = 0; while (Math.abs(m.cx - q.X(D().HOT)) > 18 || m.shape) { if (out() || ++n > 900) return; yield 0; }
  yield* K.wait(6 + pace.late[me.id]);
  for (n = 0; n < 60 * 14; n++) { if (out()) break; const k = m.plate; if (m.shape && k && (k.sent || (n > 12 && !k.hot) || (m.shape === 'SOUP' && k.full < 0.45))) { yield* K.wait(14, C); break; } yield C; }
  yield* K.wait(pause(me));
}
/* Whoever is among the tables: the hot plate, and then gently. */
function* wait(me, w, d) {
  const q = w.room, out = () => me.still || q.cook === me.id; let far = 0;
  while (!me.shape) { if (out()) return; yield Math.abs(me.cx - q.X(D().HOT)) > 12 ? key(me, q.X(D().HOT), 11) : 0; }
  yield* K.wait(8 + pace.late[me.id]);
  while (me.shape && !out()) {
    const t = q.tables.find(t => t.want && t.want.word === me.shape); if (!t || (me.plate && me.plate.sent)) { yield 0; continue; }
    const x = q.at(t), dx = x - me.cx, v = me.vx, g = q.gust, dir = Math.sign(dx); far++;
    if (me.shape === 'CANDLE' && g.on && !pace.wild) { const gap = q.X(me.cx) - g.b; if (gap < 0 && gap > -(g.t < g.warn ? 900 : 190)) { yield 0; continue; } }
    if (Math.abs(dx) < 10) { yield Math.abs(v) > 0.5 && me.shape === 'SPECIAL' ? (v > 0 ? L : R) : 0; continue; }
    if (me.shape === 'SOUP') { yield v * dir < (pace.wild ? 9 : 1.62) && Math.abs(dx) > v * v / 0.1 ? (dir > 0 ? R : L) : 0; continue; }
    if (me.shape === 'SPECIAL') { const stop = v * v / 0.2; yield v * dir > 0 && Math.abs(dx) < stop + 6 ? (dir > 0 ? L : R) : v * dir > 2.6 ? 0 : dir > 0 ? R : L; continue; }
    yield Math.abs(dx) < v * v / 0.16 ? 0 : dir > 0 ? R : L;
  }
}
function* job(me, w, d) { for (;;) { if (me.still || w.room.turning) { yield 0; continue; } if (w.room.cook === me.id) yield* cook(me, w, d); else yield* wait(me, w, d); } }

/* Table Nine: press what is lit; soup first; and lean into a draught, told or not. */
function* nine(me, w, d) {
  let since = 0, was = '';
  for (;;) {
    const lit = d.lit[me.id], q = w.nine, now = lit ? lit.key + lit.note : ''; since = now === was ? since + 1 : 0; was = now;
    if (q.state !== 'eat') { yield 0; continue; }
    let k = 0; if (me.call) k = C; const go = since > 16 + pace.late[me.id];
    if (lit && lit.key === 'C' && go) k = lit.note === 'let go' ? 0 : C;
    if (!lit && !me.call && !me.mate.shape && me.id === 'edie' && q.still > 40 + pace.late.edie) k = C;
    if (!lit && !me.call && me.id === 'gus' && me.shape && me.mate.call.t > 50 + pace.late.gus) k = C;
    const g = q.gale; if (me.id === 'edie' && g && g.t > 14 + pace.late.edie && g.t < 86) k |= g.dir > 0 ? R : L;
    if (me.id === 'gus' && q.fly && q.fly.sat && w.tick % 24 < 4) k |= K.J;
    yield k;
  }
}

const pair = f => ({ edie: f, gus: f });
module.exports = { '4.1': pair(job), '4.2': pair(job), '4.3': pair(nine), memo: { regulars: ['hatman', 'landlady', 'mother'], special: 'KEITH', half: 'small' } };
Object.defineProperty(module.exports, 'pace', { value: pace });
