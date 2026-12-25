/* Keys: what goes to the stage, what goes to the menu, and what is never lost. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), load = require('./load'); load.core(); const G = load('core/input');
const { L, R, C } = G.BTN;
const event = (code, o) => Object.assign({ code, key: code, repeat: false, target: { tagName: 'CANVAS' }, stopped: false, preventDefault() { this.stopped = true; } }, o);
const press = (i, code, o) => { const e = event(code, o); i.onKey(e, true); return e; }, let_go = (i, code, o) => { const e = event(code, o); i.onKey(e, false); return e; };

test('a press too quick for a tick is still a press', () => {
  const i = new G.Input(); press(i, 'Space'); let_go(i, 'Space'); assert.deepEqual(i.read(), [C, 0]); assert.deepEqual(i.read(), [0, 0]);
});
test('and so is a tap of the thumb, and one meant for something else is not kept for later', () => {
  const i = new G.Input(); i.thumb(1, 'J', true); i.thumb(1, 'J', false); assert.deepEqual(i.read(), [0, G.BTN.J]); assert.deepEqual(i.read(), [0, 0]);
  i.thumb(0, 'C', true); assert.equal(i.read()[0], C); assert.equal(i.read()[0], C, 'held for as long as it is down'); i.thumb(0, 'C', false); assert.equal(i.read()[0], 0);
  i.thumb(0, 'C', true); i.thumb(0, 'C', false); i.letGo(); assert.deepEqual(i.read(), [0, 0]);
});
test('left and right together are neither', () => { const i = new G.Input(); press(i, 'KeyA'); press(i, 'KeyD'); i.read(); assert.equal(i.read()[0] & (L | R), 0); });
test('press-on, press-off', () => {
  const i = new G.Input(); i.latch = [true, false]; const tap = () => { press(i, 'Space'); const v = i.read()[0]; let_go(i, 'Space'); i.read(); return v & C; };
  assert.ok(tap()); assert.ok(i.read()[0] & C, 'stays on'); assert.ok(!tap()); assert.ok(!(i.read()[0] & C), 'stays off');
});
test('press-on, press-off: with no word to hold, one press is one press', () => {
  const i = new G.Input(), w = { players: [{ id: 'edie', call: null }, { id: 'gus', call: null }] }; i.latch = [true, true];
  const tap = () => { press(i, 'Space'); const v = i.read(w)[0]; let_go(i, 'Space'); i.read(w); return !!(v & C); };
  assert.deepEqual([tap(), tap(), tap()], [true, true, true], 'every press turns a page'); assert.ok(!(i.read(w)[0] & C), 'and nothing is left switched on for the next card');
  press(i, 'Space'); i.read(w); w.players[0].call = {}; let_go(i, 'Space'); i.read(w); assert.ok(i.read(w)[0] & C, 'a word is held'); w.players[0].call = null; i.read(w); assert.ok(!(i.read(w)[0] & C), 'and when it bursts, it is let go'); assert.ok(tap(), 'so the next press says it again');
  w.holds = who => who === 'edie'; assert.ok(tap()); assert.ok(i.read(w)[0] & C, 'unless the scene says there is something to hold');
});
test('a new key takes the place of an old one, and nobody is left without', () => {
  const i = new G.Input(); assert.ok(i.bind(0, 'C', 'KeyG')); assert.equal(i.label(0, 'C'), 'G'); assert.ok(!i.bind(0, 'C', 'ShiftLeft'));
  assert.ok(i.bind(0, 'J', 'ArrowUp')); for (const s of i.keys) for (const a in s) assert.ok(s[a].length && s[a][0], a); assert.equal(i.label(1, 'J'), 'W', 'the two change places');
  const j = new G.Input(); j.load(JSON.parse(JSON.stringify(i.save()))); assert.equal(j.label(0, 'C'), 'G'); j.load({ keys: 'rubbish' }); assert.equal(j.label(0, 'C'), 'G');
});
test('changing parts: everybody keeps their keys, their gamepad and their help', () => {
  const i = new G.Input(); i.pads = [null, 3]; i.used = ['keys', 'pad']; i.latch = [true, false]; i.swapSeats();
  assert.equal(i.label(1, 'C'), 'SPACE'); assert.deepEqual(i.pads, [3, null]); assert.deepEqual(i.used, ['pad', 'keys']); assert.deepEqual(i.latch, [false, true]);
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
test('in the menu the cross and the stick go up and down, and only a button presses', () => {
  const i = new G.Input(), { J, B } = G.BTN, pad = { index: 0, connected: true, axes: [0, 0], buttons: [] }, heard = []; i.nav = { getGamepads: () => [pad] }; i.listeners.push((kind, e) => { if (kind === 'pad') heard.push([e.m, e.up]); });
  const held = (...n) => { pad.buttons = []; for (const k of n) pad.buttons[k] = { pressed: true, value: 1 }; return i.read(); }, now = () => heard.splice(0);
  held(1); held(); now();
  assert.equal(held(12)[1], J, 'on the stage it jumps'); assert.deepEqual(now(), [[0, true]], 'up'); held(12, 0); assert.deepEqual(now(), [[J, false]], 'and a button all the same'); held(); held(13); assert.deepEqual(now(), [[B, false]], 'down'); held();
  pad.axes = [0, -1]; assert.equal(i.read()[1], 0, 'the stick does not jump'); assert.deepEqual(now(), [[0, true]]); i.read(); assert.deepEqual(now(), [], 'once');
});
test('only a button sits a gamepad down; a stick that leans by itself does not, and it can be put down again', () => {
  const i = new G.Input(), { L, R, C } = G.BTN, pad = { index: 0, connected: true, axes: [0, 0], buttons: [] }, heard = []; i.nav = { getGamepads: () => [pad] }; i.listeners.push((kind, e) => { if (kind === 'padjoin') heard.push(e.seat); });
  const push = n => { pad.buttons = []; if (n !== undefined) pad.buttons[n] = { pressed: true, value: 1 }; return i.read(); };
  for (const axes of [[0.45, 0], [-1, 0], [0, 0.8], [0, -1]]) { pad.axes = axes; push(); push(); assert.deepEqual(i.pads, [null, null], axes.join()); }
  pad.axes = [0.45, 0]; press(i, 'ArrowLeft'); assert.deepEqual(i.read(), [0, L], 'the arrows are still his'); let_go(i, 'ArrowLeft');
  assert.deepEqual(push(2), [0, R | C]); assert.deepEqual(heard, [1]); push(); press(i, 'ArrowLeft'); assert.deepEqual(i.read(), [L, R], 'now both halves are hers'); let_go(i, 'ArrowLeft');
  i.putDown(1); assert.deepEqual(i.pads, [null, null]); assert.equal(i.label(1, 'L'), '←'); push(); assert.deepEqual(push(), [0, 0], 'and it stays down'); pad.axes = [0, 0]; assert.deepEqual(push(14), [0, L]); assert.deepEqual(heard, [1, 1], 'until somebody presses something');
});
