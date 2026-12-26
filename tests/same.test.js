'use strict';
/* Two devices on one telephone line each work the evening out for themselves. These are the promises that rests on. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), S = require('./same'), load = require('./load');
const G = S.all(), u = G.util;

test('the exact sine and its relations are as good as the browser’s own', () => {
  const r = new u.Rng(5), near = (a, b, x) => assert.ok(Math.abs(a - b) <= 1e-13 * Math.max(1, Math.abs(b)), `${a} is not ${b} (${x})`);
  for (let i = 0; i < 20000; i++) {
    const x = r.range(-3000, 3000), a = r.range(-900, 900), b = r.range(-900, 900), e = r.range(-50, 5), p = r.next(), q = [0.6, 1.6, 1.7][i % 3];
    near(u.sin(x), Math.sin(x), x); near(u.cos(x), Math.cos(x), x); near(u.atan2(a, b), Math.atan2(a, b), a + ' ' + b); near(u.exp(e), Math.exp(e), e); near(u.pow(p, q), Math.pow(p, q), p); near(u.hypot(a, b), Math.hypot(a, b), a);
  }
  assert.deepStrictEqual([u.sin(0), u.cos(0), u.atan2(0, 0), u.pow(0, 0.6), u.pow(1, 1.7), u.exp(0), u.exp(-9999)], [0, 1, 0, 0, 1, 1, 0]);
});

test('no rule uses maths that browsers may each do in their own way, or anything else that is only true of one machine', () => {
  const src = path.join(load.root, 'src'), files = ['physics', 'words', 'gags', 'player', 'world', 'things', 'director'].map(f => 'core/' + f).concat(fs.readdirSync(path.join(src, 'acts')).filter(f => /^(act\d|wings)\.js$/.test(f)).map(f => 'acts/' + f.slice(0, -3)));
  assert.ok(files.length >= 17);
  for (const f of files) fs.readFileSync(path.join(src, f + '.js'), 'utf8').split('\n').forEach((line, i) => {
    const code = line.replace(/\/\*.*?\*\/|\/\/ .*$/g, ''), bad = code.match(/Math\.(random|a?sinh?|a?cosh?|a?tanh?|atan2|exp|expm1|log\w*|pow|hypot|cbrt)\b|\*\*|\bDate\b|\bperformance\b|\btoLocale|\bIntl\b|\blocaleCompare\b/);
    assert.ok(!bad, `${f}.js:${i + 1} uses ${bad && bad[0]}. Use the exact ones in G.util, or the seeded generator`);
  });
});

test('the same keys give the same evening, to the last digit', () => {
  const tape = S.record(); assert.ok(tape.done, 'the evening was not finished'); assert.ok(tape.scenes.length > 40);
  const r = S.replay(G, tape); assert.ok(!r, r && `not the same at tick ${r.at}, in ${r.scene}:\n` + S.compare(S.at(tape, r.at), r.out).slice(0, 8).join('\n'));
});
