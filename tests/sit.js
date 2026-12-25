/* sit.js: sits through every scene of an act three times: with both players, and with each of them missing.
   Nothing may be finished alone. Run with TELL=1 to see how long each scene took. */
'use strict';
const test = require('node:test'), assert = require('node:assert');
const { G, play, load, fileOf } = require('./bots');

module.exports = function sit(act, bots, o) {
  o = o || {}; load('acts/' + act);
  for (const id of Object.keys(bots)) {
    if (!bots[id].edie && !bots[id].gus) continue;                    // `memo`: what this pair remembers of the evening so far
    const extra = Object.assign({ memo: bots.memo }, o.all, o[id]);
    test(`${id} can be finished by two`, () => {
      const r = play(id, bots[id], extra), at = p => [p.cx | 0, p.feet | 0, p.shape || ''];
      assert.ok(r.done, 'not finished: ' + JSON.stringify({ edie: at(r.w.edie), gus: at(r.w.gus), said: r.lines.slice(-3) }));
      if (process.env.TELL) console.log(id, (r.ticks / 60).toFixed(0) + 's', JSON.stringify(r.w.stats.falls), 'beeps', r.w.stats.beeps, 'calls', JSON.stringify(r.w.stats.calls));
    });
    if (!extra.alone) for (const who of ['edie', 'gus']) test(`${id} cannot be finished without ${who}`, () => {
      const only = who === 'edie' ? { gus: bots[id].gus } : { edie: bots[id].edie };
      let r; try { r = play(id, only, Object.assign({}, extra, { limit: 60 * 60, deaf: who })); } catch (e) { if (!/^(a bot|cannot|edie cannot|gus cannot)/.test(e.message)) throw e; return; }
      assert.ok(!r.done, 'finished alone');
    });
  }
  test(`${act}: every scene has a pair of pretend players`, () => {
    const missing = G.SCENES.filter(s => fileOf(s.id) === act && !bots[s.id]).map(s => s.id);
    assert.deepStrictEqual(missing, []);
  });
};
