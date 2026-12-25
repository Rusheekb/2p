/* Keys: what goes to the stage, what goes to the menu, and what is never lost. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), load = require('./load'); load.core(); const G = load('core/input');
const { L, R, C } = G.BTN;
const event = (code, o) => Object.assign({ code, key: code, repeat: false, target: { tagName: 'CANVAS' }, stopped: false, preventDefault() { this.stopped = true; } }, o);
const press = (i, code, o) => { const e = event(code, o); i.onKey(e, true); return e; }, let_go = (i, code, o) => { const e = event(code, o); i.onKey(e, false); return e; };

test('a press too quick for a tick is still a press', () => {
  const i = new G.Input(); press(i, 'Space'); let_go(i, 'Space'); assert.deepEqual(i.read(), [C, 0]); assert.deepEqual(i.read(), [0, 0]);
});
test('left and right together are neither', () => { const i = new G.Input(); press(i, 'KeyA'); press(i, 'KeyD'); i.read(); assert.equal(i.read()[0] & (L | R), 0); });
test('press-on, press-off', () => {
  const i = new G.Input(); i.latch = [true, false]; const tap = () => { press(i, 'Space'); const v = i.read()[0]; let_go(i, 'Space'); i.read(); return v & C; };
  assert.ok(tap()); assert.ok(i.read()[0] & C, 'stays on'); assert.ok(!tap()); assert.ok(!(i.read()[0] & C), 'stays off');
});
test('a new key takes the place of an old one, and nobody is left without', () => {
  const i = new G.Input(); assert.ok(i.bind(0, 'C', 'KeyG')); assert.equal(i.label(0, 'C'), 'G'); assert.ok(!i.bind(0, 'C', 'ShiftLeft'));
  assert.ok(i.bind(0, 'J', 'ArrowUp')); for (const s of i.keys) for (const a in s) assert.ok(s[a].length && s[a][0], a); assert.equal(i.label(1, 'J'), 'W', 'the two change places');
  const j = new G.Input(); j.load(JSON.parse(JSON.stringify(i.save()))); assert.equal(j.label(0, 'C'), 'G'); j.load({ keys: 'rubbish' }); assert.equal(j.label(0, 'C'), 'G');
});
test('the menu gets its keys, and the stage does not', () => {
  const i = new G.Input(); i.listeners.push(kind => kind === 'key' ? 'page' : false);
  assert.ok(!press(i, 'Enter').stopped, 'the browser presses the button'); assert.ok(!let_go(i, 'Space').stopped); assert.deepEqual(i.read(), [0, 0]);
});
test('a slider keeps its arrow keys, but Escape always gets through', () => {
  const i = new G.Input(), heard = []; i.listeners.push((kind, e) => { heard.push(e.code); return true; }); const target = { tagName: 'INPUT', type: 'range' };
  assert.ok(!press(i, 'ArrowLeft', { target }).stopped); press(i, 'Escape', { target }); assert.deepEqual(heard, ['Escape']);
});
test('letting go of the window lets go of every key', () => { const i = new G.Input(); press(i, 'Space'); i.read(); i.letGo(); assert.deepEqual(i.read(), [0, 0]); });
