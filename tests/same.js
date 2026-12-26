/* same.js: two devices on one telephone line each work the whole evening out for themselves, from the same keys.
   This looks at everything the rules know, down to the last digit, so that two evenings can be compared. */
'use strict';

/* Goes to every number, word and flag that can be reached from the director. The names of things that only the page,
   the script runner or the pencil care about are left out. Plain code, so that a page can be given it as text. */
function look(d, out) {
  const SKIP = new Set(['game', 'gen', 'director', 'def', 'id', 'seed', 'solid', 'events']), seen = new Map(), f = new Float64Array(1), u = new Uint32Array(f.buffer); let h = 2166136261;
  const eat = n => { h ^= n; h = Math.imul(h, 16777619); }, word = s => { for (let i = 0; i < s.length; i++) eat(s.charCodeAt(i)); };
  const walk = (v, path) => {
    const t = typeof v;
    if (t === 'number') { f[0] = v; eat(u[0]); eat(u[1]); if (out) out.push(path + ' ' + v); return; }
    if (t === 'string') { word(v); if (out) out.push(path + ' ' + v); return; }
    if (t === 'boolean' || v === null || v === undefined) { eat(v === true ? 1 : v === false ? 2 : v === null ? 3 : 4); if (out) out.push(path + ' ' + v); return; }
    if (t === 'function') return;
    if (seen.has(v)) { eat(seen.get(v)); return; } seen.set(v, seen.size);
    if (/Set|Map/.test({}.toString.call(v))) { let i = 0; for (const x of v) walk(x, path + '{' + i++ + '}'); return; }
    if (Array.isArray(v)) { eat(v.length); for (let i = 0; i < v.length; i++) walk(v[i], path + '[' + i + ']'); return; }
    for (const k of Object.keys(v)) if (!SKIP.has(k) && k[0] !== '_') { if (typeof v[k] === 'function') continue; word(k); walk(v[k], path + '.' + k); }
  };
  walk(d, 'd'); return h >>> 0;
}

/* The pencil keeps its own notes on the things it draws: how far a chair has turned, how long a duck has been hopping. It may,
   as long as nothing that the rules know is changed by it. `a` has never been drawn, `b` has. Answers with what differs. */
function twin(a, b) {
  const SKIP = new Set(['game', 'gen', 'director', 'def', 'id', 'seed', 'solid', 'events']), seen = new Set(), bad = [];
  const walk = (x, y, path) => {
    if (bad.length > 9 || typeof x === 'function') return;
    if (typeof x !== 'object' || x === null) { if (!Object.is(x, y)) bad.push(path + ': ' + x + ' / ' + y); return; }
    if (seen.has(x)) return; seen.add(x); if (typeof y !== 'object' || y === null) { bad.push(path + ': something / ' + y); return; }
    if (/Set|Map/.test({}.toString.call(x))) { x = [...x]; y = [...y]; }
    if (Array.isArray(x)) { if (x.length !== y.length) bad.push(path + '.length: ' + x.length + ' / ' + y.length); else x.forEach((v, i) => walk(v, y[i], path + '[' + i + ']')); return; }
    for (const k of Object.keys(x)) if (!SKIP.has(k) && k[0] !== '_') walk(x[k], y[k], path + '.' + k);
  };
  walk(a, b, 'd'); return bad;
}

/* Every act there is, in Node. */
function all() { const load = require('./load'); load.rules(); return load('acts/act0', 'acts/act1', 'acts/act2', 'acts/act3', 'acts/act4', 'acts/act5', 'acts/act6', 'acts/act7', 'acts/act8', 'acts/wings'); }

/* Play the whole evening once, in Node, and keep every key: one character for each player for each tick. */
function record(from, to) {
  const fs = require('fs'), path = require('path'), { K } = require('./bots'), G = all();
  const pairs = {}; for (const f of fs.readdirSync(path.join(__dirname, 'acts'))) if (/\.bots\.js$/.test(f)) Object.assign(pairs, require('./acts/' + f));
  const plain = function* () { for (let i = 0; ; i++) yield i % 40 < 3 ? K.C : 0; }, next = g => { if (!g) return 0; const r = g.next(); return r.done ? 0 : r.value | 0; };
  const d = new G.Director({}); d.open(from ? G.sceneAt(from) : 0, true); d.curtain = d.curtainTo = 1; let world = null, play, man, keys = '', n = 0; const marks = [], scenes = [];
  for (; n < 60 * 60 * 60 && !d.done && d.def.id !== to; n++) {
    const w = d.world, id = d.def.id, p = pairs[id];
    if (w !== world) { world = w; scenes.push([id, n]); play = p && (p.edie || p.gus) ? { edie: p.edie && p.edie(w.edie, w, d), gus: p.gus && p.gus(w.gus, w, d) } : { edie: plain(), gus: plain() }; man = { edie: K.manners(w.edie, w, d), gus: K.manners(w.gus, w, d) }; }
    const turn = d.sheet || d.gag || (d.marksAt && !(p && p.own)) ? man : play, a = next(turn.edie), b = next(turn.gus);
    keys += (a & 31).toString(32) + (b & 31).toString(32); d.step(a, b); if (n % 20 === 0) marks.push(look(d));
  }
  return { keys, marks, scenes, from: from || null, done: d.done };
}

/* The same keys again. Answers with the first tick at which anything is not as it was. */
function replay(G, tape, o) {
  const d = new G.Director({}); d.open(tape.from ? G.sceneAt(tape.from) : 0, true); d.curtain = d.curtainTo = 1; const n = tape.keys.length / 2;
  for (let i = 0; i < n; i++) { if (o && o.before) o.before(d); d.step(parseInt(tape.keys[i * 2], 32), parseInt(tape.keys[i * 2 + 1], 32)); if (o && o.after) o.after(d, i); if (i % 20 === 0 && look(d) !== tape.marks[i / 20]) { const out = []; look(d, out); return { at: i, scene: d.def.id, out }; } }
  return null;
}
/* What there was at one tick, written out, for looking at beside what another machine had. */
function at(tape, tick) { const out = []; replay(all(), tape, { after(d, i) { if (i === tick) look(d, out); } }); return out; }
/* Two such lists: what is not the same in both. */
function compare(a, b) { const m = l => new Map(l.map(x => [x.slice(0, x.indexOf(' ')), x.slice(x.indexOf(' ') + 1)])), A = m(a), B = m(b); return [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).map(k => k + ': ' + A.get(k) + ' / ' + B.get(k)); }
module.exports = { look, twin, all, record, replay, at, compare };
