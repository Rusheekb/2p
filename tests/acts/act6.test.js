'use strict';
const test = require('node:test'), assert = require('node:assert'), { play, K } = require('../bots');
require('../sit')('act6', require('./act6.bots'));
test('6.1 whenever he is not the dummy, the key that makes him one is lit', () => {
  let bare = 0, worst = 0, on = false; const pair = require('./act6.bots')['6.1'];
  /* she lets go of his string to press the other key, as the light has moved */
  const obey = function* (me, w, d) { const g = pair.edie(me, w, d); while (!w.gus.shape) yield g.next().value; on = true; for (;;) { const k = d.lit.edie && d.lit.edie.key; for (let i = 0; i < 20; i++) yield k === 'J' ? (i % 10 < 4 ? K.J : 0) : k === 'C' ? K.C : 0; } };
  play('6.1', { edie: obey, gus: pair.gus }, { limit: 60 * 60, watch: (t, d) => { const w = d.world; if (!on || w.free) return; bare = !w.gus.shape && w.edie.card && !(d.lit.edie && d.lit.edie.key === 'C') && w.edie.mayCall !== false && !w.spot.to ? bare + 1 : 0; worst = Math.max(worst, bare); } });
  assert.ok(worst < 130, worst + ' ticks without it');          // the first laugh takes a hundred
});
