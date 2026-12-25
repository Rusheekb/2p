'use strict';
const test = require('node:test'), assert = require('node:assert');
const { play, G, K } = require('../bots'), pairs = require('./act3.bots'), { L, R, J, C } = K;
require('../sit')('act3', pairs);

/* Short cuts that were open once, and one hole. */
const go = (id, edie, gus, watch) => play(id, { edie: edie || pairs[id].edie, gus: gus || pairs[id].gus }, { memo: { bows: true }, limit: 60 * 60, watch });
const out = (me, w) => (w.helm.near(me) ? (w.helm.near(me.mate) ? J : 0) : R);

test('3.5 nobody gets past Derek without a word', () => {
  const walk = function* (me, w) { for (;;) yield w.helm.done ? L : out(me, w); };
  assert.ok(!go('3.5', walk, walk).w.helm.done, 'they walked it');
});
test('3.5 or home again, whoever has the card', () => {
  const mute = who => function* (me, w, d) { const g = pairs['3.5'][who](me, w, d); while (w.blow.half === 1) yield g.next().value; for (;;) yield w.port ? 0 : L; };
  const r = go('3.5', mute('edie'), mute('gus')); assert.ok(r.w.helm.done && r.w.gus.card && !r.w.port, 'they walked it');
});
test('3.2 the velvet hangs low enough', () => {
  let lost = 0; const r = go('3.2', null, function* (me, w) { for (;;) yield me.shape ? J | K.toward(me, w.bath.x, 10) : 0; }, (t, d) => { for (const e of d.events) if (e.kind === 'hush') lost++; });
  assert.ok(r.done && lost > 8, lost + ' words lost');
});
test('3.3 the question gets asked, however quick he is', () => {
  const said = go('3.3').lines.join(), at = s => said.indexOf(s); assert.ok(at('Is it enough?') > 0 && at('exactly enough') > at('Is it enough?'), said);
});
test('3.4 she can go back for him', () => {
  const hop = function* (me, from, to) { const k = to > from ? R : L; while (me.ground && (to > from ? me.x + me.w < from + 22 : me.x > from - 22)) yield k; while (me.ground) yield k | J; while (!me.ground) yield K.toward(me, to, 6) | (me.vy < 0 ? J : 0); };
  let lost = false; const r = go('3.4', function* (me, w, d) { yield* K.wait(30); yield* hop(me, 250, 430); yield* K.until(() => d.lit.edie && d.lit.edie.key === 'L' && !me.shape); lost = w.behind; yield* hop(me, 430, 250); yield* pairs['3.4'].edie(me, w, d); },
    function* (me, w, d) { yield* K.wait(140); for (let i = 0; i < 60; i++) yield C | R; while (w.edie.ground !== w.posts[0]) yield 0; yield* pairs['3.4'].gus(me, w, d); });
  assert.ok(lost && r.done, 'she never found him');
});
/* A stab at the word before each gust, and then every man for himself. */
const stab = (who, home) => function* (me, w, d) {
  const g = pairs['3.5'][who](me, w, d), b = w.blow; let n = 0, was = b.gusts; if (home) while (b.half === 1) yield g.next().value;
  for (;;) { if (w.port) { yield 0; continue; } if (home && who === 'edie' && me.card) { yield g.next().value; continue; } if (b.gusts !== was) { was = b.gusts; n = 0; } yield me.card && b.on && b.t > 4 && n < 8 ? (n++, C) : home ? L : out(me, w); }
};
test('3.5 a stab at the word is no shelter', () => {
  assert.ok(!go('3.5', stab('edie'), stab('gus')).w.helm.done, 'out');
  const r = go('3.5', stab('edie', true), stab('gus', true)); assert.ok(r.w.helm.done && r.w.gus.card && !r.w.port, 'and home');
});
/* Everything a second late: the running, the hiding and the word. */
const slow = who => function* (me, w, d) {
  const b = w.blow, a = me.mate, g = pairs['3.5'][who](me, w, d), mine = who === 'edie' ? 1 : 2, x = () => (mine === 1 ? (b.half === 1 ? Math.min(a.cx - 60, 690) : 200) : b.half === 1 ? 716 : Math.max(222, a.cx + 16)); let calm = 0;
  for (;;) {
    calm = b.on ? -1 : calm < 0 ? 60 : Math.max(0, calm - 1);
    if (w.port || b.half === 2 && !w.gus.card || w.helm.near(me) && w.helm.near(a)) { yield g.next().value; continue; }
    yield (b.half === mine && (b.on ? b.t > 50 : calm > 0 && b.gusts > 1) ? C : 0) | (b.on || calm || b.hold || me.shape ? 0 : K.toward(me, x(), 8));
  }
};
test('3.5 a pair who are a second late are given a chance', () => {
  let asked = 0; const r = play('3.5', { edie: slow('edie'), gus: slow('gus') }, { memo: { bows: true }, limit: 60 * 200, watch(t, d) { for (const e of d.events) if (e.kind === 'mercy') asked++; } });
  assert.ok(r.done, 'blown about for ever, and his mother spoke up ' + asked + ' times');
});
test('3.5 he only hangs on to somebody he can reach', () => {
  /* he stays in the corner; she goes on ahead */
  let far = 0; go('3.5', function* (me, w, d) { const g = pairs['3.5'].edie(me, w, d); for (;;) { const k = g.next().value; yield w.blow.half === 2 && w.gus.card ? (me.cx > 420 && !w.blow.on ? L : 0) : k; } },
    function* (me, w, d) { const g = pairs['3.5'].gus(me, w, d); for (;;) { const k = g.next().value; yield w.blow.half === 2 && me.card ? R | (w.blow.on || w.blow.t > 90 ? C : 0) : k; } }, (t, d, w) => { if (w.blow.flap) far = Math.max(far, Math.abs(w.gus.cx - w.edie.cx)); });
  assert.ok(far < 90, 'he hung on from ' + far.toFixed(0));
});
test('3.3 one inch, once, even if he lets go on the very tick', () => {
  for (const at of [88, 89, 90]) {
    let n = 0, off = 0; const r = go('3.3', null, function* (me, w, d) { const g = pairs['3.3'].gus(me, w, d); for (;;) yield w.bowl.roll >= at && off++ < 20 ? 0 : g.next().value; }, (t, d) => { for (const e of d.events) if (e.kind === 'inch') n++; });
    assert.ok(r.done && n === 1, n + ' inches');
  }
});
test('3.2 he says he will get the sea, even if he already has', () => {
  const r = go('3.2', null, function* (me, w) { let sat = 0; for (;;) { sat = w.bath.aground ? sat + 1 : 0; yield K.toward(me, w.bath.x, 10) | (me.shape && sat > 14 ? J : 0); } });
  assert.ok(r.done && /We’ve stopped.*I’ll get the sea/.test(r.lines.join(' ')), r.lines.join(' '));
});
test('3.4 the third hint, word for word, and they get to the last joke', () => {
  const P = [250, 430, 610, 790], hop = function* (me, from, to) { while (me.ground && me.x + me.w < from + 22) yield R; while (me.ground) yield R | J; while (!me.ground) yield K.toward(me, to, 6) | (me.vy < 0 ? J : 0); };
  const lean = (me, w) => K.toward({ cx: me.cx + Math.tan(me.lean * 1.02) * 138 }, w.bath.x, 40);
  const r = go('3.4', function* (me, w) { for (let i = 0; i < 3; i++) { while (me.ground !== w.posts[i] || me.shape || w.bath.x < P[i] + 90) yield me.shape ? lean(me, w) : 0; yield* hop(me, P[i], P[i + 1]); } for (;;) yield me.shape ? lean(me, w) : 0; },
    function* (me, w) { for (let i = 0; i < 4; i++) { while (!w.bed.on && (i > 2 || w.bath.x < P[i] + 110)) yield C | R; while (!w.bed.on && (w.at <= i || !w.edie.ground)) yield 0; } for (;;) yield 0; });
  assert.ok(r.done && /Which way\?.*TOWARDS!/.test(r.lines.join(' ')), r.lines.join(' '));
});
test('the last taxi of the evening can borrow the sea and the bath', () => { for (const k of ['Sea', 'Near', 'Bath', 'Nudge']) assert.equal(typeof (G.act3 || {})[k], 'function', k); });
test('3.4 if she hops on ahead, they are told, and the right keys light', () => {
  const on = [], said = []; let n = 0;
  const eager = function* (me, w, d) { yield* K.wait(30); while (me.ground && me.cx < 262) yield R; yield R | J; while (!me.ground && !me.shape) yield K.toward(me, 430, 6) | J; while (!(d.lit.edie && d.lit.edie.note === 'go back')) yield 0; while (me.cx > 238 && me.ground) yield L; yield L | J; while (!me.ground) yield K.toward(me, 250, 6) | J; yield* pairs['3.4'].edie(me, w, d); };
  const his = function* (me, w, d) { yield* K.wait(95); while (!(d.lit.gus && d.lit.gus.note === 'let go')) yield C | R; for (let i = 0; i < 400; i++) yield C | R; while (w.at !== 0 || !w.edie.ground) yield 0; yield* pairs['3.4'].gus(me, w, d); };
  const r = go('3.4', eager, his, (t, d) => { n = t; for (const who of ['edie', 'gus']) if (d.lit[who]) { const s = who + ' ' + d.lit[who].note; if (on[on.length - 1] !== s) on.push(s); } for (const l of d.lines) if (!said.includes(l.text)) said.push(l.text); });
  assert.ok(r.done, 'and they get home, at ' + n); assert.ok(on.includes('gus let go') && on.includes('edie go back'), on.join()); assert.ok(said.includes('I went on ahead.') && said.indexOf('I went on ahead.') < said.indexOf('I can’t see you!'), said.join(' | '));
});
test('3.4 two ships that have passed stay past each other', () => {
  let at = null; const r = go('3.4', null, null, (t, d) => { if (d.gag && d.gag.state === 'done') at = [d.world.edie.cx, d.world.gus.cx]; });
  assert.ok(Math.abs(r.w.edie.cx - at[1]) < 2 && Math.abs(r.w.gus.cx - at[0]) < 2, [at, r.w.edie.cx, r.w.gus.cx].join());
});
test('3.3 if she hangs over the bowl and does nothing, her key lights; it was always his that did that', () => {
  let on = 0, off = 0, r0 = 0; const hang = function* (me, w) { while (!me.shape) yield 0; for (let i = 0; i < 700; i++) yield K.toward(me, w.bowl.x, 8); for (;;) yield J | K.toward(me, w.bowl.x, 8); };
  go('3.3', hang, null, (t, d, w) => { if (w.nudge.key === 'J') on++; if (w.edie.lean > 0.6 && w.nudge.key) off++; if (w.keyed && !r0) r0 = t; }); assert.ok(on > 200 && !off && r0, [on, off, r0].join());
});
