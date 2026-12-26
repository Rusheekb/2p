/* same.js: when two people play on two devices, each device works the whole evening out for itself, from the same keys.
   This checks that they can. It records every key of an evening in Node and plays it twice more in a browser: once by itself,
   which must give what Node had, and once with the pictures and the sounds going, which must change nothing.
   Everything the rules know is compared, to the last digit.

     node tools/same.js                 in Chromium

   For another browser, give Playwright its name, if it is installed: node tools/same.js firefox */
'use strict';
const path = require('path'), playwright = require('playwright'), S = require('../tests/same'), root = path.join(__dirname, '..'), kind = process.argv[2] || 'chromium';

/* Runs in the page. A picture is drawn now and then, as on a slow machine. */
function page_(look, twin, tape) {
  look = (0, eval)('(' + look + ')'); twin = (0, eval)('(' + twin + ')');
  G.input.keysOnly = () => false;                                      // two devices are never one keyboard
  const game = G.game, v = game.view, n = tape.keys.length / 2, make = () => { const d = new G.Director({}); d.open(0, true); d.curtain = d.curtainTo = 1; return d; }; game.frame = () => {};
  const a = make(), b = make(); let drawn = 0, at = 7; const touched = {};
  for (let i = 0; i < n; i++) {
    const x = parseInt(tape.keys[i * 2], 32), y = parseInt(tape.keys[i * 2 + 1], 32); a.step(x, y); v.before(b); b.step(x, y); v.after(b); G.foley(b.events, b.world, b);
    if (i === at) { v.draw(b, 0.5, 1); drawn++; at += 41 + (i * 7) % 90; if (drawn % 40 === 0) { game.d = b; game.warmed = null; game.warm(); } }
    if (i % 20) continue; if (look(a) !== tape.marks[i / 20]) { const out = []; look(a, out); return { why: 'not what Node had', at: i, scene: a.def.id, out }; }
    for (const x of twin(a, b)) { if (/^d\.lines\[\d+\]\.up:/.test(x)) continue;          // how high a balloon hangs: only the picture ever asks
      const k = a.def.id + ' ' + x.slice(0, x.indexOf(': ')).replace(/\d+/g, 'n'); touched[k] = touched[k] || 'tick ' + i + ', ' + x; }
  }
  return { drawn, touched };
}
module.exports = { page: String(page_), look: String(S.look), twin: String(S.twin), record: S.record };
if (require.main === module) (async () => {
  const tape = S.record(); console.log('recorded', Math.round(tape.keys.length / 7200), 'minutes of keys');
  const b = await playwright[kind].launch(), page = await b.newPage({ viewport: { width: 960, height: 540 } }), errs = []; page.on('pageerror', e => errs.push(e.message)); page.setDefaultTimeout(0);
  await page.goto('file://' + root + '/index.html'); await page.waitForFunction(() => globalThis.G && G.ready);
  const r = await page.evaluate(([f, a, b, t]) => (0, eval)('(' + f + ')')(a, b, t), [String(page_), String(S.look), String(S.twin), tape]);
  if (r.out) r.why += ' (Node / here):\n  ' + S.compare(S.at(tape, r.at), r.out).slice(0, 9).join('\n  ');
  console.log(r.why ? `NOT THE SAME at tick ${r.at}, in ${r.scene}: ${r.why}` : `${kind}: the same evening, to the last digit, with ${r.drawn} pictures drawn`);
  const list = Object.entries(r.touched || {}); if (list.length) { r.why = 'touched'; console.log('THE PICTURES CHANGED SOMETHING that the rules know:\n  ' + list.map(([k, v]) => k + '  (first at ' + v + ')').join('\n  ')); }
  if (errs.length) console.log('WENT WRONG:', [...new Set(errs)].slice(0, 5).join('\n')); await b.close(); process.exit(r.why || errs.length ? 1 : 0);
})().catch(e => { console.error(String(e.message).split('\n').slice(0, 6).join('\n')); process.exit(1); });
