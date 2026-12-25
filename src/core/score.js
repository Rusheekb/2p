/* score.js: the band parts.
   One tune runs through the whole evening. Its rhythm is the words: CALL me a TAX-i. YOU'RE a TAX-i.
   The clarinet asks, the tuba answers, and the last three notes before home are CALL... me... a...

   How to read a part:
     G4q          a note: name, octave, length. w h q e s: whole, half, quarter, eighth, sixteenth
     q. q3 h+e    half as long again; one of a triplet; two lengths tied
     rq           a rest       [Eb3 G3]q  a chord       {A4}Bb4q  with a grace note
     , ^ ~ *      short; leaned on; slurred into the next; hardly there
     & % ?        rolled; a trill; sometimes left out
     <0.5         this loud from here on
     |            a bar line, which has to come in the right place */
(function (G) {
  'use strict';
  const { Rng, clamp } = G.util, { pitch } = G.bench;

  /* ---- reading ---- */
  const LEN = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25, t: 0.125 }, wrong = [];
  const long = s => s.split('+').reduce((n, x) => n + LEN[x[0]] * (x.includes('.') ? 1.5 : 1) * (x.includes('3') ? 2 / 3 : 1), 0);
  const TOKEN = /^(?:\{([^}]+)\})?(\[[^\]]+\]|r|[A-G][#b]?-?\d|[a-z]+:)([whqest.3+]+)([,^~*&%?]*)$/;
  function line(text, beats, o) {
    o = o || {}; const out = [], up = o.up || 0; let b = 0, v = o.v || 0.7, from, bar = 1;
    for (const tok of String(text).match(/\[[^\]]*\]\S*|\{[^}]*\}\S*(?:\s*\[[^\]]*\]\S*)?|\S+/g) || []) {
      if (tok === '|') { if (Math.abs(b - bar * beats) > 0.01) wrong.push(`bar ${bar} of "${String(text).trim().slice(0, 40)}" is ${(b - (bar - 1) * beats).toFixed(2)} long`); bar++; continue; }
      if (tok[0] === '<') { v = +tok.slice(1); continue; }
      const m = TOKEN.exec(tok); if (!m) { wrong.push('cannot read ' + tok); continue; }
      const d = long(m[3]), mark = m[4], loud = v * (mark.includes('^') ? 1.18 : 1) * (mark.includes('*') ? 0.55 : 1), len = mark.includes(',') ? Math.min(d * 0.5, 0.45) : mark.includes('~') ? d : d * 0.92, x = { v: loud }; if (mark.includes('?')) x.p = 0.55;
      if (m[2] === 'r') { b += d; from = undefined; continue; }
      if (m[2].endsWith(':')) { if (mark.includes(',')) x.o = { len: 0.2, off: 0.07 }; out.push(Object.assign({ b, d: len, n: m[2].slice(0, -1) }, x)); b += d; continue; }
      const ns = m[2][0] === '[' ? m[2].slice(1, -1).trim().split(/\s+/).map(pitch) : [pitch(m[2])];
      if (m[1]) out.push(Object.assign({ b: Math.max(0, b - 0.11), d: 0.12, n: pitch(m[1]) + up }, x, { v: loud * 0.7 }));
      ns.forEach((n, i) => {
        const e = Object.assign({ b: b + (mark.includes('&') ? i * 0.035 : 0), d: len, n: n + up }, x, i && ns.length > 1 && i < ns.length - 1 ? { v: loud * 0.85 } : {});
        if (from !== undefined && ns.length === 1 && from !== e.n) e.o = { from }; if (mark.includes('%')) { const step = 0.125; for (let k = 0; k * step < d - 0.06; k++) out.push(Object.assign({}, e, { b: b + k * step, d: step, n: e.n + (k % 2 ? 2 : 0), o: k ? { from: e.n + (k % 2 ? 0 : 2) } : e.o })); } else out.push(e);
      });
      from = mark.includes('~') && ns.length === 1 ? ns[0] + up : undefined; b += d;
    }
    return out;
  }

  /* ---- chord symbols ---- */
  const KIND = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], o7: [0, 3, 6, 9], h7: [0, 3, 6, 10], '+': [0, 4, 8], '7+': [0, 4, 8, 10], 9: [0, 4, 7, 10, 2], m9: [0, 3, 7, 10, 2], M9: [0, 4, 7, 11, 2], 13: [0, 4, 7, 10, 9], '7b9': [0, 4, 7, 10, 1], '7s': [0, 5, 7, 10], 5: [0, 7] };
  const pc = s => ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? 11 : 0)) % 12;
  function chord(sym) { const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(sym), k = m && KIND[m[2]]; if (!k) { wrong.push('no such chord as ' + sym); return chord('C'); } const r = pc(m[1]); return { sym, root: r, low: m[3] ? pc(m[3]) : r, tones: k.map(x => (r + x) % 12), fifth: (r + (k.includes(7) ? 7 : k.includes(6) ? 6 : k.includes(8) ? 8 : 7)) % 12 }; }
  /* 'Eb | Fm7 Bb7' is a bar of one chord and a bar of two. */
  const chart = (text, beats, up) => text.split('|').map(b => { const l = b.trim().split(/\s+/), d = beats / l.length; return l.map((s, i) => { const c = chord(s); if (up) { c.root = (c.root + up + 120) % 12; c.low = (c.low + up + 120) % 12; c.fifth = (c.fifth + up + 120) % 12; c.tones = c.tones.map(t => (t + up + 120) % 12); } return { b: i * d, d, c }; }); });
  const near = (p, to, lo, hi) => { let best = null; for (let n = p; n < 128; n += 12) if (n >= lo && n <= hi && (best === null || Math.abs(n - to) < Math.abs(best - to))) best = n; return best === null ? p + 12 * Math.round((to - p) / 12) : best; };
  /* Fingers go to the nearest notes that will do. */
  function shape(c, at, n, was) {
    let t = c.tones.slice(); if (t.length > n) t = n === 2 ? [t[1], t[3] === undefined ? t[2] : t[3]] : n === 3 ? (t.length === 5 ? [t[1], t[3], t[4]] : [t[1], t[2], t[3]]) : t.slice(1); let best = null, cost = 1e9;
    for (let r = 0; r < t.length; r++) for (let oct = 2; oct < 7; oct++) { const v = []; let last = -1; for (let i = 0; i < t.length; i++) { let x = t[(r + i) % t.length] + 12 * oct; while (x <= last) x += 12; v.push(x); last = x; } const mid = v.reduce((a, b) => a + b, 0) / v.length, k = Math.abs(mid - at) * (was ? 0.6 : 1) + (was ? v.reduce((s, x, i) => s + Math.abs(x - was[Math.min(i, was.length - 1)]), 0) * 0.35 : 0); if (k < cost) { cost = k; best = v; } }
    return best;
  }

  /* ---- things a band does without being told ----
     Each takes the section's chart and gives back notes. A figure is a string of steps: X loud, x, o soft, - held on. */
  const LOUD = { X: 1.25, x: 1, o: 0.6 };
  const at = (bar, b) => { let c = bar[0].c; for (const x of bar) if (b >= x.b - 0.01) c = x.c; return c; };
  const stab = (figs, o) => S => { const out = []; let was = null; S.chart.forEach((bar, i) => { const f = figs[i % figs.length], step = S.beats / f.length; for (let k = 0; k < f.length; k++) { const l = LOUD[f[k]]; if (!l) continue; let d = 1; while (f[k + d] === '-') d++; const b = k * step, v = was = shape(at(bar, b), o.at, o.n || 3, was); v.forEach((n, j) => out.push({ b: i * S.beats + b + (o.roll ? j * o.roll : 0), d: d > 1 ? d * step * 0.95 : o.len || 0.3, n, v: o.v * l * (j === v.length - 1 ? 1 : 0.86) })); } }); return out; };
  const pad = o => S => { const out = []; let was = null, open = []; S.chart.forEach((bar, i) => { for (const x of bar) { const v = shape(x.c, o.at, o.n || 3, was), b = i * S.beats + x.b; const keep = open.filter(e => v.includes(e.n)); for (const n of v) { const e = keep.find(e => e.n === n); if (e) e.d += x.d; else { const e2 = { b, d: x.d, n, v: o.v }; out.push(e2); keep.push(e2); } } open = keep; was = v; } }); return out; };
  /* How long before the chord changes: the pedal comes up with it. */
  const left = (S, i, b) => { const c = at(S.chart[i], b); for (let j = i; j < S.chart.length; j++) for (const x of S.chart[j]) { const t = (j - i) * S.beats + x.b - b; if (t > 0.01 && x.c.sym !== c.sym) return t; } return (S.chart.length - i) * S.beats - b; };
  /* Up and down through the chord. steps are rungs of a ladder that starts on the bass note. No two rungs are only a semitone apart. */
  const waves = (figs, o) => S => { const out = []; let low = o.at; S.chart.forEach((bar, i) => { const f = figs[i % figs.length], step = S.beats / f.length; f.forEach((k, j) => { if (k === null) return; const c = at(bar, j * step), root = near(c.low, low, o.at - 7, o.at + 6), ladder = [root]; if (j === 0) low = lerpTo(root, o.at); for (let n = root + 1; ladder.length < 14; n++) if (c.tones.includes(n % 12) && n - root > (ladder.length === 1 ? 5 : 0) && n - ladder[ladder.length - 1] > 1) ladder.push(n); out.push({ b: i * S.beats + j * step, d: o.hold ? Math.min(step * o.hold, left(S, i, j * step)) : step * 1.6, n: ladder[k], v: o.v * (j === 0 ? 1.15 : 0.82 + 0.18 * Math.sin(Math.PI * j / f.length)) }); }); }); return out; };
  const lerpTo = (a, b) => a + (b - a) * 0.3;
  const beat = figs => S => { const out = []; for (const name in figs) { const l = figs[name].trim().split(/\s+/); for (let i = 0; i < S.n; i++) { const f = l[i % l.length]; for (let k = 0; k < f.length; k++) if (LOUD[f[k]]) out.push({ b: (i + k / f.length) * S.beats, d: 0.2, n: name, v: 0.7 * LOUD[f[k]] }); } } return out; };
  /* Rain, or anything else that cannot keep time. */
  const drops = (seed, o) => S => { const r = new Rng(seed), out = []; for (let i = 0; i < S.n; i++) for (let k = 0; k < S.beats * 2; k++) if (r.chance(o.p)) { const c = at(S.chart[i], k / 2), ns = []; for (let n = o.lo; n <= o.hi; n++) if (c.tones.includes(n % 12)) ns.push(n); out.push({ b: i * S.beats + k / 2, d: 0.4, n: r.pick(ns), v: o.v * r.range(0.5, 1.1) }); } return out; };
  const all = (...fs) => S => fs.flatMap(f => part(f, S));
  const up = (text, n, v) => ({ line: text, up: n, v });
  function part(p, S) { return typeof p === 'function' ? p(S) : typeof p === 'string' ? line(p, S.beats) : Array.isArray(p) ? p.flatMap(x => part(x, S)) : line(p.line, S.beats, p); }

  /* ---- writing out the parts ----
     A piece is { bpm, beats, swing, seats, parts, form }. A seat is [instrument, loudness, side, joins at, leaves at].
     readScore() turns it into bars, each with its own length, that audio.js can turn the pages of. */
  const read = new Map();
  function readScore(name) {
    if (read.has(name)) return read.get(name); const P = Object.prototype.hasOwnProperty.call(G.MUSIC, name) ? G.MUSIC[name] : null; if (!P) return null;
    const names = Object.keys(P.seats), seats = names.map(k => { const [inst, gain, pan, joins, leaves] = P.seats[k]; return { name: k, inst, gain, pan, at: joins || 0, to: leaves || 1 }; }), sets = new Map();
    const set = item => {
      const key = JSON.stringify(item); if (sets.has(key)) return sets.get(key); const o = typeof item === 'string' ? { is: item } : item, D = P.parts[o.is]; if (!D) { wrong.push(name + ' has no part called ' + o.is); return []; }
      const beats = D.beats || P.beats, shift = (P.up || 0) + (o.up || 0), S = { beats, chart: chart(D.chords, beats, 0) }; S.n = D.bars || S.chart.length; while (S.chart.length < S.n) S.chart.push(S.chart[S.chart.length % chart(D.chords, beats, 0).length]);
      const bars = []; for (let i = 0; i < S.n; i++) { const t = D.bpm || P.bpm, bpm = (Array.isArray(t) ? t[i % t.length] : t) * (D.slow ? 1 - D.slow * Math.pow(i / Math.max(1, S.n - 1), 3) : 1); bars.push({ n: beats, q: 60 / bpm, ev: [], s: o.as || D.as || o.is }); }
      const play = Object.assign({}, D.play, o.add); for (const seat in play) {
        if (o.not && o.not.includes(seat) || o.only && !o.only.includes(seat)) continue; const s = names.indexOf(seat); if (s < 0) { wrong.push(name + ' has nobody called ' + seat); continue; }
        for (const e of part(play[seat], S)) {
          let b = e.b; const sw = D.swing === undefined ? P.swing || 0 : D.swing, f = ((b % 1) + 1) % 1; if (sw && Math.abs(f - 0.5) < 0.02) b += sw / 6; const i = Math.floor(b / beats + 1e-6); if (i < 0 || i >= S.n) { wrong.push(`${name}/${o.is}/${seat} runs off the page at beat ${b}`); continue; }
          const x = { b: b - i * beats, d: e.d, n: typeof e.n === 'number' ? e.n + shift : e.n, v: e.v * (o.v || 1), s }; if (e.p) x.p = e.p; if (e.o) x.o = e.o.from === undefined ? e.o : { from: e.o.from + shift }; bars[i].ev.push(x);
        }
      }
      for (const b of bars) b.ev.sort((x, y) => x.b - y.b); sets.set(key, bars); return bars;
    };
    const bars = [], starts = []; for (const f of P.form) { starts.push(bars.length); bars.push(...set(f)); }
    const out = { name, bars, seats, starts, level: P.level === undefined ? 0.6 : P.level, moves: !!P.moves, from: starts[P.from || 0] || 0, to: P.to ? starts[P.to] : bars.length, vamp: P.vamp ? set(P.vamp).slice(0, 2) : null, gain: P.gain || 1, wet: P.wet || 0, lp: P.lp || 0, now: !!P.now, lose: P.lose || 0 }; read.set(name, out); return out;
  }

  /* ---- the tune ---- */
  const TUNE = {
    /* CALL me a TAX-i! | ... and the clarinet's half of the first eight bars */
    ask1: `G4q F4e~ G4e~ Bb4q^ G4q, | rw | Ab4q G4e~ Ab4e~ C5q^ Ab4q, | rw | Bb4q A4e~ Bb4e~ Eb5q^ D5q | C5e D5e~ Eb5e C5e F5q^ Eb5q, | D5q.~ C5e Bb4q G4q, | F4h rh |`,
    /* | YOU'RE a TAX-i! ... and the tuba's */
    tell1: `rw | Eb3q. D3e Eb3q^ Bb2q, | rw | F3q. E3e F3q^ Bb2q, | rw | rw | rw | rq A2q, Bb2q, D3q, |`,
    /* the second eight, which goes home: CALL me a CAB */
    ask2: `G4q F4e~ G4e~ Bb4q^ G4q, | rw | Ab4q G4e~ Ab4e~ C5q^ Ab4q, | rw | Bb4q A4e~ Bb4e~ G5q^ Eb5q | F5q.~ Eb5e C5q Ab4q, | Bb4h C5q D5q | Eb5h. rq |`,
    tell2: `rw | Eb3q. D3e Eb3q^ Bb2q, | rw | F3q. E3e F3q^ D3q, | rw | rw | Bb2h Bb2q, Bb2q, | Eb3q, Bb2q, Eb2q^ rq |`,
    /* the same, once it means something: a minor chord goes under it on the way home, and it leans on that */
    ask3: `G4q F4e~ G4e~ Bb4q^ G4q, | rw | Ab4q G4e~ Ab4e~ C5q^ Ab4q, | rw | Bb4q A4e~ Bb4e~ G5q^ Eb5q | F5q.~ Eb5e Cb5q Ab4q, | Bb4h C5q D5q | Eb5h. rq |`,
    /* the middle eight: thirteen years is a long time to wait for a bus */
    mid: `B4h. C5q | D5h. B4q | Eb5h. D5q | C5h. rq | A4h. Bb4q | C5h. A4q | D5q~ C5q~ Bb4q~ Ab4q | rw |`,
    low1: `Eb2q rq Bb2q rq | Eb2q rq Bb2q G2q | F2q rq C3q rq | Bb2q rq F2q D2q | Eb2q rq G2q rq | C3q rq F2q rq | Bb2q rq G2q rq | F2q A2q Bb2q D2q |`,
    low2: `Eb2q rq Bb2q rq | Eb2q rq Bb2q G2q | F2q rq C3q rq | Bb2q rq F2q D2q | Eb2q rq G2q rq | Ab2q rq C3q Ab2q | Bb2q rq Bb2q rq | Eb2q Bb2q Eb2q rq |`,
    low3: `Eb2q rq Bb2q rq | Eb2q rq Bb2q G2q | F2q rq C3q rq | Bb2q rq F2q D2q | Eb2q rq G2q rq | Ab2q rq Ab2q Cb3q | Bb2q rq Bb2q rq | Eb2q Bb2q Eb2q rq |`,
    lowB: `G2q rq D3q rq | G2q rq B2q rq | C3q rq G2q rq | C3q Bb2q Ab2q G2q | F2q rq C3q rq | F2q rq A2q rq | Bb2q rq F2q rq | Bb2q C3q D3q rq |`,
  };
  const CH1 = 'Eb | Eb | Fm7 | Bb7 | Eb Eb G7+ G7 | Cm F7 | Bb Gm7 | F7 Bb7', CH2 = 'Eb | Eb | Fm7 | Bb7 | Eb Eb7 | Ab6 | Eb Bb7 | Eb', CH3 = 'Eb | Eb | Fm7 | Bb7 | Eb Eb7 | Ab Abm6 | Eb/Bb Bb7 | Eb',
    CHB = 'G7 | G7 | Cm | Cm | F7 | F7 | Bb7 | Bb7';
  const PAH = ['..x...x.'], PAH2 = ['..x...x.', '..x...xo'];

  G.MUSIC = {};

  /* ---- 1. a painted street: a jaunty two-step ---- */
  G.MUSIC.street = {
    bpm: 176, beats: 4, swing: 0.4, level: 0.4, gain: 0.8, moves: true,
    seats: { bass: ['bass', 1, 0.08], br: ['kit', 0.9, 0.05], pno: ['piano', 1, -0.35, 0.08], cl: ['clarinet', 1, -0.22, 0.26], tb: ['tuba', 1, 0.3, 0.26], pz: ['pizz', 0.8, -0.1, 0.4], xy: ['xylo', 0.7, -0.5, 0.5], kit: ['kit', 0.8, 0.05, 0.6], tp: ['trumpet', 0.8, 0.36, 0.74] },
    parts: {
      in: { chords: 'Eb | Eb6 | Fm7 | Bb7', play: { bass: `Eb2q rq Bb2q rq | Eb2q rq C3q Bb2q | F2q rq C3q rq | Bb2q rq F2q D2q |`, pno: stab(['x.xox.x.', '..x...x.'], { at: 62, v: 0.4 }), br: beat({ tap: '..x...x. ..x...xo', swish: 'o...o...' }), kit: beat({ kick: 'x...x...', foot: '..o...o.' }) } },
      a1: { chords: CH1, play: { bass: TUNE.low1, br: beat({ tap: '..x...x. ..x...x. ..x...x. ..x..ox.', swish: 'o...o...' }), kit: beat({ kick: 'x...x...', foot: '..o...o.', hat: '...o...o' }), pno: stab(PAH2, { at: 60, v: 0.4 }), cl: TUNE.ask1, tb: TUNE.tell1, xy: `<0.5 rw | rh. Eb5e, G5e, | rw | rh. D5e, F5e, | Bb5q, A5e Bb5e Eb6q, D6q, | C6e D6e Eb6e C6e F6q, Eb6q, | rw | rq C6e A5e Bb5q, rq |`, tp: `<0.4 rw | rw | rw | rw | G4h F4h | Eb4h Eb4h | D4h D4h | C4h D4h |` } },
      a2: { chords: CH2, play: { bass: TUNE.low2, br: beat({ tap: '..x...x. ..x...x. ..x...x. ..x..ox.', swish: 'o...o...' }), kit: beat({ kick: 'x...x...', foot: '..o...o.', hat: '...o...o' }), pno: stab(PAH2, { at: 60, v: 0.4 }), cl: TUNE.ask2, tb: TUNE.tell2, xy: `<0.5 rw | rh. Eb5e, G5e, | rw | rh. D5e, F5e, | Bb5q, A5e Bb5e G6q, Eb6q, | F6q. Eb6e C6q, Ab5q, | rw | rq Bb5e, G5e, Eb5q, rq |`, tp: `<0.4 rw | rw | rw | rw | G4h G4q Db5q | C5h C5h | Bb4h Ab4h | G4h. rq |` } },
      /* the middle, down in the clarinet's cellar */
      b: { chords: CHB, play: { bass: TUNE.lowB, br: beat({ tap: '..x...x.', swish: 'x...x...' }), kit: beat({ kick: 'o...o...' }), pno: stab(['..x...x.', '..x..xx.'], { at: 63, v: 0.34 }), cl: up(TUNE.mid, -12), xy: `<0.42 rw | rh F5e, D5e, B4e, D5e, | rw | rh G5e, Eb5e, C5e, Eb5e, | rw | rh Eb5e, C5e, A4e, C5e, | rw | rh. rq |`, tp: `<0.36 rw | rh. D5e F5e | rw | rh. G4e C5e | rw | rh. C5e Eb5e | F4h Ab4h | Bb4h rh |`, tb: `rw | rw | rw | rw | rw | rw | rw | Bb2q, C3q, D3q^ rq |` } },
      /* just walking along */
      walk: { chords: 'Eb | C7 | F7 | Bb7 | Eb | C7 | F7 Bb7 | Eb Bb7', play: { bass: `Eb2q F2q G2q Eb2q | E2q rq C3q rq | F2q G2q A2q F2q | Bb2q rq D2q rq | Eb2q F2q G2q Eb2q | C3q Bb2q G2q E2q | F2q A2q Bb2q D2q | Eb2q rq Bb2q rq |`, br: beat({ tap: '..x...x. ..x..ox. ..x...x. ..x.o.xo', swish: 'x...x...' }), pno: `<0.42 rw | rh [E4 Bb4]q, [G4 C5]q, | rw | rq [D4 Ab4]e, [D4 Ab4]e, rh | rw | rq {D#5}E5e C5e Bb4e G4e E4q, | rw | rq [G4 Eb5]q, rq [F4 D5]q, |`, cl: `<0.5 rw | rw | rw | rh. Bb4e~ C5e~ | Eb5q, rq rh | rw | rw | rw |`, pz: `<0.5 rw | rw | rw | rw | rq G4q, rq Bb4q, | rq G4q, rq E4q, | rq Eb4q, rq D4q, | rw |` } },
      /* rain, on strings */
      rain: { chords: 'Cm | G7/B | Eb7/Bb | Ah7 | Ab | Eb/G | F7 | Bb7', play: { bass: `C3h rh | B2h rh | Bb2h rh | A2h rh | Ab2h rh | G2h rh | F2h A2h | Bb2h rq D2q |`, br: beat({ swish: 'x...o...' }), pno: `<0.34 rq [G4 Eb5]q, rh | rq [F4 D5]q, rh | rq [G4 Db5]q, rh | rq [G4 C5]q, rh | rq [Eb4 C5]q, rh | rq [Eb4 Bb4]q, rh | rq [Eb4 A4]q, rh | rq [D4 Ab4]q, rh |`, cl: `<0.46 C5w~ | B4w~ | Bb4w~ | A4w | Ab4w~ | G4w~ | A4h.~ C5q~ | Bb4h.~ Ab4q |`, xy: drops(11, { lo: 75, hi: 94, p: 0.3, v: 0.3 }), pz: drops(5, { lo: 60, hi: 77, p: 0.22, v: 0.45 }) } },
      /* and the other way about: he asks, she answers */
      c1: { chords: CH1, play: { bass: TUNE.low1, br: beat({ tap: '..x...x. ..x...x. ..x...x. ..x..ox.', swish: 'o...o...' }), kit: beat({ kick: 'x...x...', foot: '..o...o.', hat: '.o.o.o.o' }), pno: stab(['..x...x.', '..x..ox.'], { at: 63, v: 0.38 }), tb: `G2q F2e G2e Bb2q^ G2q, | rw | Ab2q G2e Ab2e C3q^ Ab2q, | rw | rw | rw | rw | rq Bb2q, C3q, D3q, |`, cl: `rw | Eb5q.~ D5e Eb5q^ Bb4q, | rw | F5q.~ E5e F5q^ Bb4q, | Bb4e~ A4e~ Bb4e~ C5e Eb5e~ F5e~ Eb5e~ D5e | C5e~ D5e~ Eb5e~ C5e F5e~ G5e~ F5e~ Eb5e, | D5e~ Eb5e~ D5e~ C5e Bb4q, G4q, | F4e~ G4e~ A4e~ C5e Bb4q, rq |`, xy: `<0.45 rh Bb5q, G5q, | rw | rh C6q, Ab5q, | rw | rw | rw | rq D6q, rq Bb5q, | rw |`, tp: `<0.4 rw | rw | rw | rw | G4h F4h | Eb4h Eb4h | D4h D4h | C4h D4h |` } },
      c2: { chords: CH2, play: { bass: TUNE.low2, br: beat({ tap: '..x...x. ..x...x. ..x...x. ..x..ox.', swish: 'o...o...' }), kit: beat({ kick: 'x...x...', foot: '..o...o.', hat: '.o.o.o.o' }), pno: stab(['..x...x.', '..x..ox.'], { at: 63, v: 0.38 }), tb: `G2q F2e G2e Bb2q^ G2q, | rw | Ab2q G2e Ab2e C3q^ Ab2q, | rw | G2q F#2e G2e Eb3q^ Bb2q, | Ab2q. G2e Ab2q C3q, | Bb2h Bb2q, Bb2q, | Eb3q, Bb2q, Eb2q^ rq |`, cl: `rw | Eb5q.~ D5e Eb5q^ Bb4q, | rw | F5q.~ E5e F5q^ D5q, | Bb4q A4e~ Bb4e~ G5q^ Eb5q | F5e~ G5e~ F5e~ Eb5e C5q Ab4q, | Bb4h C5q D5q | Eb5h. rq |`, xy: `<0.45 rh Bb5q, G5q, | rw | rh C6q, Ab5q, | rw | rw | rw | rw | rq Bb5e, G5e, Eb5q, rq |`, tp: `<0.4 rw | rw | rw | rw | G4h G4q Db5q | C5h C5h | Bb4h Ab4h | G4h. rq |` } },
    },
    form: ['in', 'a1', 'a2', 'walk', 'b', 'a2', 'rain', 'c1', 'c2', 'walk'], from: 1, vamp: 'in',
  };

  /* ---- 0. tuning up, three taps of a stick, and the curtain ---- */
  const GO = '..x...x.';
  G.MUSIC.overture = {
    bpm: 132, beats: 4, swing: 0.6, level: 0.7, gain: 0.95,
    seats: { st: ['strings', 0.9, -0.05], cl: ['clarinet', 0.9, -0.22], tb: ['tuba', 0.9, 0.3], tp: ['trumpet', 0.8, 0.36], xy: ['xylo', 0.6, -0.5], pno: ['piano', 1, -0.35], bass: ['bass', 1, 0.08], kit: ['kit', 0.8, 0.05] },
    parts: {
      /* everybody finds an A, or something near it */
      tuning: { bpm: 60, swing: 0, chords: 'D5 | A5', play: {
        st: `<0.5 rq [D3 A3]h.~ | [A3 E4]h.~ [A3 D4]q |`, pno: `<0.45 A4q, rq [A2 A3]q, rq | rh [D4 F#4 A4]q, rq |`, tp: `<0.32 rw | rq A4h E5q |`, tb: `<0.5 rh. Bb1e, Bb1e, | rq D2q, A2q, rq |`,
        cl: `<0.42 rq A4h.~ | A4e~ B4t~ C#5t~ D5t~ E5t~ F#5t~ G5t~ A5t~ B5t~ A5q F#5s~ D5s~ A4s~ F#4s~ re |`, xy: `<0.3 rw | rh. D5t E5t F#5t G5t A5t B5t C#6t D6t |`, kit: `<0.5 rh kick:q tap:s tap:s re | rq tap:t tap:t tap:t tap:t tap:e rq hat:q |` } },
      taps: { bpm: 126, swing: 0, chords: 'Bb7 | Bb7', play: { kit: `rq stick:q stick:q stick:q | rh. <0.35 tap:s tap:s tap:s tap:s |`, pno: `rw | rw |` } },
      /* up it goes */
      rise: { bpm: 184, swing: 0.3, chords: 'Eb | Eb | Fm7 | Bb7 | Eb G7 | Cm F7 | Bb7 | Bb7', play: {
        cl: `G5q F5e~ G5e~ Bb5q^ G5q,^ | rw | Ab5q G5e~ Ab5e~ C6q^ Ab5q,^ | rw | Bb4e~ C5e~ D5e~ Eb5e~ F5e~ Eb5e~ D5q | Eb5e~ F5e~ G5e~ A5e~ Bb5e~ A5e~ G5e~ F5e~ | Bb5w% | Bb5q,^ rh. |`,
        tp: `G4q F4e G4e Bb4q^ G4q,^ | rw | Ab4q G4e Ab4e C5q^ Ab4q,^ | rw | <0.5 G4h F4h | Eb4h A4h | <0.7 Bb4q, Bb4e, Bb4e, D5q, F5q, | Ab5q,^ rh. |`,
        tb: `rw | Eb3q. D3e Eb3q^ Bb2q,^ | rw | F3q. E3e F3q^ Bb2q,^ | Eb2q, rq G2q, rq | C3q, rq F2q, rq | Bb1h Bb2h | Bb1q,^ rh. |`, xy: `<0.5 G5q F5e G5e Bb5q G5q, | rw | Ab5q G5e Ab5e C6q Ab5q, | rw | rw | rw | Bb5w% | Bb5q,^ rh. |`,
        pno: all(stab(['x-......', 'x..xx.x.'], { at: 64, v: 0.55, n: 4 }), `rw | <0.6 [Eb2 Eb3]q. [D2 D3]e [Eb2 Eb3]q [Bb1 Bb2]q, | rw | [F2 F3]q. [E2 E3]e [F2 F3]q [Bb1 Bb2]q, | rw | rw | rw | rw |`), bass: `Eb2q rq Bb2q rq | Eb2q rq Bb2q rq | F2q rq C3q rq | Bb2q rq F2q rq | Eb2q rq G2q rq | C3q rq F2q rq | Bb1q F2q Bb2q F2q | Bb1q, rh. |`,
        kit: `kick:q snare:q kick:q snare:q | kick:q snare:q kick:q snare:q | kick:q snare:q kick:q snare:q | kick:q snare:q kick:q snare:q | kick:q snare:q kick:q snare:q | kick:q snare:q kick:q snare:e snare:e | <0.34 snare:s snare:s snare:s snare:s <0.4 snare:s snare:s snare:s snare:s <0.5 snare:s snare:s snare:s snare:s <0.6 snare:s snare:s snare:s snare:s | <0.8 crash:q rh. |` } },
      /* the same, for people who have waited long enough. It stops on the button, and then nobody breathes. */
      up: { bpm: 184, swing: 0.3, chords: 'Eb | Eb | Fm7 Bb7 | Eb', play: {
        cl: `G5q F5e~ G5e~ Bb5q^ G5q,^ | rw | C6e~ Bb5e~ Ab5e~ G5e~ F5e~ G5e~ Ab5e~ D6e | Eb6q,^ rh. |`, tp: `G4q F4e G4e Bb4q^ G4q,^ | rw | <0.8 Ab4q, Ab4q, Bb4q, D5q, | G5q,^ rh. |`, tb: `rw | Eb3q. D3e Eb3q^ Bb2q,^ | F2q, C3q, Bb2q, D3q, | Eb2q,^ rh. |`,
        xy: `<0.5 G5q F5e G5e Bb5q G5q, | rw | C6e Bb5e Ab5e G5e F5e G5e Ab5e D6e | Eb6q,^ rh. |`, pno: all(stab(['x-......', '........', 'x..xx.x.', '........'], { at: 64, v: 0.55, n: 4 }), `rw | <0.6 [Eb2 Eb3]q. [D2 D3]e [Eb2 Eb3]q [Bb1 Bb2]q, | rw | <0.8 [Eb2 Bb2 Eb3 G3 Bb3 Eb4 G4]q,^ rh. |`), bass: `Eb2q rq Bb2q rq | Eb2q rq Bb2q rq | F2q C3q Bb2q D2q | Eb2q,^ rh. |`,
        kit: all(`kick:q snare:q kick:q snare:q | kick:q snare:q kick:q snare:q | kick:q snare:e snare:e kick:q <0.5 snare:s snare:s <0.6 snare:s snare:s | <0.9 kick:q rh. |`, `rw | rw | rw | <0.8 crash:q, rh. |`) } },
      /* and then an easy one, while people find their seats */
      ease: { chords: 'Eb6 | Eo7 | Fm7 | Bb7 | Eb/G G7 | Cm F9 | Eb/Bb C7 | F7 Bb7', play: {
        pno: `<0.5 [Bb3 Eb4 G4]q F4e G4e [Eb4 G4 Bb4]q [Eb4 G4]q, | [G3 Db4 E4]q. D#4e E4q, rq | [C4 Eb4 Ab4]q G4e Ab4e [Eb4 Ab4 C5]q [Eb4 Ab4]q, | [Ab3 D4 F4]q. E4e F4q, rq | [Eb4 G4 Bb4]q A4e Bb4e [F4 B4 Eb5]q [F4 B4 D5]q | [Eb4 G4 C5]e D5e Eb5e C5e [Eb4 A4 F5]q [Eb4 A4 Eb5]q, | [G4 Bb4 D5]q. C5e [E4 G4 Bb4]q G4q | [Eb4 F4]h [D4 Ab4]q, rq |`,
        bass: `Eb2q rq Bb2q rq | E2q rq Bb2q rq | F2q rq C3q rq | Bb2q rq F2q rq | G2q rq G2q rq | C3q rq F2q rq | Bb2q rq C3q rq | F2q rq Bb2q rq |`, kit: beat({ tap: '..x...x. ..x..ox.', swish: 'x...x...' }), cl: `<0.34 rw | rw | rw | rh Bb4e~ C5e~ D5e~ Eb5e~ | F5q, rh. | rw | rw | rw |` } },
      ease2: { chords: 'Eb6 | Eb6 | Fm7 | Bb7 | Eb Eb7 | Ab Abm6 | Eb/Bb Bb7 | Eb6 Bb7', play: {
        cl: `<0.46 G4q F4e~ G4e~ Bb4q G4q, | rw | Ab4q G4e~ Ab4e~ C5q Ab4q, | rw | Bb4q A4e~ Bb4e~ G5q Eb5q | F5q.~ Eb5e Cb5q Ab4q, | Bb4h C5q D5q | Eb5h. rq |`, tb: `<0.5 rw | Eb3q. D3e Eb3q Bb2q, | rw | F3q. E3e F3q D3q, | rw | rw | rw | rh. Bb2q, |`,
        pno: stab([GO], { at: 60, v: 0.36 }), bass: `Eb2q rq Bb2q rq | Eb2q rq Bb2q E2q | F2q rq C3q rq | Bb2q rq F2q rq | Eb2q rq G2q rq | Ab2q rq Ab2q rq | Bb2q rq Bb2q rq | Eb2q rq Bb2q rq |`, kit: beat({ tap: '..x...x. ..x..ox.', swish: 'x...x...' }) } },
      amble: { chords: 'Eb | C7 | F7 | Bb7 | Eb | C7 | F7 Bb7 | Eb Bb7', play: { bass: `Eb2q rq Bb2q rq | E2q rq C3q rq | F2q rq A2q rq | Bb2q rq D2q rq | Eb2q F2q G2q Eb2q | C3q Bb2q G2q E2q | F2q rq Bb2q rq | Eb2q rq Bb2q rq |`, pno: `<0.4 rw | rh [E4 Bb4]q, [G4 C5]q, | rw | rq [D4 Ab4]e, [D4 Ab4]e, rh | rq [Bb3 G4]q, rh | rq {D#5}E5e C5e Bb4e G4e E4q, | [Eb4 A4]h [D4 Ab4]h | [Eb4 G4]q, rq [D4 F4]q, rq |`, kit: beat({ tap: '..x...x. ..x..ox.', swish: 'x...x...' }), xy: `<0.3 rw | rw | rh. A5e, C6e, | rw | rw | rw | rh. F5e, Ab5e, | G5q, rh. |` } },
    },
    form: ['tuning', 'taps', 'rise', 'ease', 'ease2', 'amble', 'up'], from: 3, to: 6, vamp: 'amble',
  };

  /* ---- backstage: somebody is trying to remember it, two rooms away ---- */
  G.MUSIC.wings = {
    bpm: 63, beats: 4, wet: 0.3, lp: 2600, level: 0.5, gain: 1.15,
    seats: { rh: ['felt', 1, -0.2], lh: ['felt', 0.85, -0.3] },
    parts: {
      one: { chords: 'Eb', bars: 8, play: { rh: `<0.5 rw | G4q F4e G4e Bb4h | rw | rh G4q F4q | rw | Ab4q G4e Ab4e C5h | rh B4h* | rw |`, lh: `rw | [Eb3 Bb3]w* | rw | rw | rw | [F3 C4]w* | rw | rw |` } },
      two: { chords: 'Eb', bars: 8, play: { rh: `<0.46 rh. Bb4q | Bb4q A4e Bb4e Eb5q E5q | rq <0.3 Eb5q <0.46 D5h | rw | rh C5q Bb4q | G4h. rq | rw | rw |`, lh: `rw | [G2 F3]w* | rw | rw | [Ab2 Eb3]w* | rw | Bb2w* | rw |` } },
      three: { chords: 'Eb', bars: 9, play: { rh: `<0.44 rw | rq Bb4q C5q D5q | rw | rw | rh D5q C5q | Bb4h rh | F4h.* rq | rw | rw |`, lh: `rw | rw | Bb2w* | rw | [Ab2 F3]w* | rw | [Bb2 Ab3]w* | rw | rw |` } },
    },
    form: ['one', 'two', 'three'], from: 0,
  };

  /* ---- 2. rooms to let: on tiptoe, stopping to listen ---- */
  G.MUSIC.rooms = {
    bpm: 116, beats: 4, swing: 0.3, level: 0.4, gain: 1.15, moves: true,
    seats: { bc: ['bassclarinet', 1, -0.22], pz: ['pizz', 1, -0.05], bass: ['bass', 0.8, 0.1, 0.22], br: ['kit', 0.7, 0.05, 0.22], cl: ['clarinet', 0.7, -0.3, 0.45], xy: ['xylo', 0.6, -0.5, 0.55], pno: ['piano', 0.7, -0.35, 0.68], tp: ['trumpet', 0.6, 0.36, 0.82] },
    parts: {
      /* the same tune, with its shoes in its hand */
      creep: { chords: 'Cm | Cm | Fm | G7 | Ab7 | G7 | Cm | Cm', play: {
        bc: `<0.75 Eb3q, D3e, Eb3e, G3q,^ Eb3q, | rw | F3q, E3e, F3e, Ab3q,^ F3q, | rw | G3q, Ab3q, A3q, Bb3q, | B3q, C4q, rh | rw | rw |`, pz: `<0.7 rq G3q, rq G3q, | C3q. B2e, C3q, G2q, | rq Ab3q, rq Ab3q, | G2q. F#2e, G2q, D3q, | rw | rh rq G4e, G4e, | rw | rq G2e, G2e, C3q, rq |`,
        bass: `C2q, rh. | rw | F2q, rh. | rw | Ab2q, rq G2q, rq | F2q, rq D2q, rq | rw | rh C2q, rq |`, br: beat({ tap: '..o...o. ..o...oo ..o...o. ..o...oo ..o...o. ..x..... ........ ..x.x...', swish: 'o....... ........ o....... ........ o....... ........ ........ ........' }),
        cl: `<0.4 rw | rh. Eb5e, D5e, | rw | rh. F5e, D5e, | rw | rw | rw | rq G4e, G4e, C5q, rq |`, xy: `<0.4 rw | rw | rw | rw | G5e, re Ab5e, re A5e, re Bb5e, re | B5q, C6q, rh | rw | rw |`, pno: `<0.4 rw | rw | rw | rw | rw | rh [F4 B4]q, rq | rw | rq [D4 F4 B4]e, [D4 F4 B4]e, [Eb4 G4 C5]q, rq |`, tp: `<0.5 rw | rw | rw | rw | rw | rh. D5e,^ re | rw | rw |` } },
      /* up the stairs, and down them */
      stairs: { chords: 'Cm | Cm | Cm | G7 | Cm | G7 | Cm | Cm', play: {
        pz: `<0.7 C3q, rq D3q, rq | Eb3q, rq F3q, rq | G3q, rq Ab3q, rq | B3q, rh. | C4e, B3e, Bb3e, A3e, Ab3e, G3e, F#3e, F3e, | Eb3q, D3q, G2q, rq | rw | C3q, rh. |`, bc: `<0.6 rq Eb3q, rq F3q, | rq G3q, rq Ab3q, | rq B3q, rq C4q, | rq D4q, rh | rw | rw | rq Eb3e~ D3e~ C3h~ | C3q, rh. |`,
        bass: `rw | rw | rw | G2q, rh. | rw | rh G2q, rq | C2q, rh. | rw |`, br: beat({ tap: '..o...o. ..o...o. ..o...o. ..o..... o.o.o.o. o.o.x... ........ x.......' }), xy: `<0.45 rq C5q, rq D5q, | rq Eb5q, rq F5q, | rq G5q, rq Ab5q, | rq B5q, rh | C6e, B5e, Bb5e, A5e, Ab5e, G5e, F#5e, F5e, | Eb5q, D5q, rh | rw | rw |`, cl: `<0.4 rw | rw | rw | rh. D5e,^ re | rw | rw | rw | rq Eb5q, rh |`, pno: `<0.36 rw | rw | rw | [F4 G4 B4]q,^ rh. | rw | rh [F4 B4]q, rq | rw | [Eb4 G4]q, rh. |` } },
      /* is that somebody? */
      listen: { chords: 'Cm | Cm | Cm | G7 | G7 | G7 | Cm | Cm', play: { bc: `<0.42 C3w~ | C3h rh | rw | B2w~ | B2h rh | rw | C3q, rh. | rw |`, pz: `<0.55 rw | rh. G4e, Ab4e, | G4q, rh. | rw | rh. F4e, G4e, | F4q, rh. | rw | rq C4e, C4e, rh |`, br: beat({ tap: '........ ........ ....o... ........ ........ ....o... ........ ..o.....' }), cl: `<0.3 rw | rw | rh Eb5q, rq | rw | rw | rh D5q, rq | rw | rw |`, pno: `<0.3 rw | rw | rw | rw | rw | rw | [C2 C3]q, rh. | rw |` } },
      /* it forgets itself, and hums; and then remembers where it is */
      hum: { chords: 'Eb | Eb | Fm7 | Bb7 | Eb G7 | Cm F7 | D7 | G7', play: {
        cl: `<0.5 G4q, F4e, G4e, Bb4q, G4q, | rw | Ab4q, G4e, Ab4e, C5q, Ab4q, | rw | Bb4q, A4e, Bb4e, Eb5q, D5q, | C5e, D5e, Eb5e, C5e, F5q,^ rq | rw | rw |`, bc: `<0.65 rw | Eb3q. D3e Eb3q, Bb2q, | rw | F3q. E3e F3q, Bb2q, | rw | rw | rq F#3q, rh | rw |`, pz: `<0.6 Eb3q, Bb3q, Eb3q, Bb3q, | rw | F3q, C4q, F3q, C4q, | rw | Eb3q, rq G3q, rq | C3q, rq A2q, rq | rw | rq G2e, G2e, rh |`,
        bass: `Eb2q, rq Bb2q, rq | Eb2q, rh. | F2q, rq C3q, rq | Bb2q, rh. | Eb2q, rq G2q, rq | C3q, rq F2q, rq | F#2q,^ rh. | rw |`, br: beat({ tap: '..x...x. ..x...x. ..x...x. ..x...x. ..x...x. ..x..... x....... ..o.o...', swish: 'o...o... o....... o...o... o....... o...o... o....... ........ ........' }), xy: `<0.4 rw | rh. Eb5e, G5e, | rw | rh. D5e, F5e, | rw | rw | rw | rw |`, pno: stab(['..x...x.', '..x...x.', '..x...x.', '..x...x.', '..x...x.', '..x.....', '........', '........'], { at: 62, v: 0.3 }) } },
    },
    form: ['creep', 'stairs', 'creep', 'listen', 'hum', 'stairs', 'creep', 'listen'], from: 0, vamp: 'listen',
  };

  /* ---- 3. the sea, on rollers. There is a hornpipe under there somewhere ---- */
  const ROLL6 = [[0, 1, 2, 3, 2, 1]];
  G.MUSIC.sea = {
    bpm: 116, beats: 3, level: 0.45, gain: 0.8, moves: true, wet: 0.06,
    seats: { roll: ['piano', 0.9, -0.3], bass: ['bass', 0.9, 0.08], cl: ['clarinet', 1, -0.22, 0.15], tb: ['tuba', 1, 0.3, 0.15], st: ['strings', 0.7, 0.05, 0.4], xy: ['xylo', 0.8, -0.5], br: ['kit', 0.7, 0.05, 0.3], pz: ['pizz', 0.8, 0], gl: ['glock', 0.5, 0.45, 0.62], tp: ['trumpet', 0.7, 0.36, 0.78] },
    parts: {
      swell: { chords: 'Eb | Eb | Eb | Eb6 | Fm7 | Fm7 | Bb7 | Bb7 | Eb | G7+ G7 | Cm | F7 | Bb | Gm7 | F7 | Bb7', play: {
        roll: waves(ROLL6, { at: 41, v: 0.42 }), bass: `Eb2h. | Bb1h. | Eb2h. | Bb1h. | F2h. | C2h. | Bb1h. | F2h. | Eb2h. | G2h. | C2h. | F2h. | Bb1h. | G2h. | F2h. | Bb1h. |`,
        cl: `G4q. F4q~ G4e~ | Bb4q.^ G4q. | rh. | rh. | Ab4q. G4q~ Ab4e~ | C5q.^ Ab4q. | rh. | rh. | Bb4q. A4q~ Bb4e~ | Eb5q.^ D5q. | C5q~ D5e~ Eb5q~ C5e | F5q.^ Eb5q. | D5h~ C5q~ | Bb4q. G4q. | F4h.~ | F4h rq |`, tb: `rh. | rh. | Eb3h+e~ D3e~ | Eb3q.^ Bb2q. | rh. | rh. | F3h+e~ E3e~ | F3q.^ Bb2q. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rq. Bb2e C3e D3e |`,
        st: pad({ at: 60, v: 0.4, n: 3 }), br: beat({ swish: 'x.....', tap: '...o..' }), gl: `<0.3 rh. | rh. | rh. | rq. Eb6e Bb5e G5e | rh. | rh. | rh. | rq. D6e Bb5e F5e | rh. | rh. | rh. | rh. | rh. | rq. D6e Bb5e G5e | rh. | rh. |`, tp: `<0.3 rh. | rh. | Bb4h. | G4h. | rh. | rh. | D5h. | Ab4h. | G4h. | F4h. | Eb4h. | Eb4h. | D4h. | D4h. | C4h. | D4h. |` } },
      /* somebody down there knows a dance */
      pipe: { beats: 2, bpm: 77.33, chords: 'Eb | Bb7 | Eb | Bb7', play: { xy: `<0.6 Bb5s A5s Bb5s C6s Bb5s G5s Eb5s G5s | F5s G5s Ab5s F5s D5e, Bb4e, | Eb5s F5s G5s Ab5s Bb5s A5s Bb5s C6s | D6e,^ re rq |`, pz: `<0.6 Eb3e, Bb3e, Eb3e, Bb3e, | D3e, Bb3e, F3e, Bb3e, | Eb3e, Bb3e, Eb3e, Bb3e, | Bb3e, re rq |`, bass: `Eb2e, re Bb2e, re | Bb2e, re F2e, re | Eb2e, re Bb2e, re | Bb1e, re rq |`, br: beat({ tap: '.x.x .x.x .x.x x...' }) } },
      wash: { chords: 'Bb7 | Bb7 | Eb | Bb7', play: { roll: waves([[0, 1, 2, 3, 4, 5], [6, 5, 4, 3, 2, 1]], { at: 37, v: 0.46 }), bass: `Bb1h. | F2h. | Eb2h. | Bb1h. |`, st: `<0.55 [D4 F4 Ab4]h. | [D4 F4 Ab4]h. | [Eb4 G4]h. | [D4 F4]h. |`, br: `swish:q. swish:q. | swish:h. | swish:h. | swish:h. |`, cl: `<0.5 F5h.~ | F5q.~ Ab5q.~ | G5h.~ | F5h. |`, tb: `<0.5 Bb1h. | rh. | Eb2h. | rh. |` } },
      swell2: { chords: 'Eb | Eb | Eb | Eb6 | Fm7 | Fm7 | Bb7 | Bb7 | Eb | Eb7 | Ab | Ab6 | Eb/Bb | Bb7 | Eb | Eb6', play: {
        roll: waves([[0, 1, 2, 3, 2, 1], [0, 2, 3, 4, 3, 2]], { at: 41, v: 0.42 }), bass: `Eb2h. | Bb1h. | Eb2h. | Bb1h. | F2h. | C2h. | Bb1h. | F2h. | Eb2h. | Bb1h. | Ab1h. | C2h. | Bb1h. | Bb1h. | Eb2h. | Bb1h. |`,
        cl: `G4q. F4q~ G4e~ | Bb4q.^ G4q. | rh. | rh. | Ab4q. G4q~ Ab4e~ | C5q.^ Ab4q. | rh. | rh. | Bb4q. A4q~ Bb4e~ | G5q.^ Eb5q. | F5h~ Eb5q~ | C5q. Ab4q. | Bb4h.~ | C5q.~ D5q.~ | Eb5h.~ | Eb5q. rq. |`, tb: `rh. | rh. | Eb3h+e~ D3e~ | Eb3q.^ Bb2q. | rh. | rh. | F3h+e~ E3e~ | F3q.^ D3q. | rh. | rh. | rh. | rh. | rh. | rh. | Eb3q. Bb2q. | Eb2q. rq. |`,
        st: pad({ at: 58, v: 0.42, n: 3 }), br: beat({ swish: 'x.....', tap: '...o.o' }), gl: `<0.3 rh. | rh. | rh. | rq. Eb6e Bb5e G5e | rh. | rh. | rh. | rq. D6e Bb5e F5e | rh. | rh. | rh. | rh. | rh. | rh. | rq. G5e Bb5e Eb6e | G6q. rq. |`, tp: `<0.32 rh. | rh. | Bb4h. | G4h. | rh. | rh. | D5h. | Ab4h. | G4h. | Db5h. | C5h. | Ab4h. | G4h. | Ab4h. | G4h. | rh. |` } },
      /* it nearly gets out */
      pipe2: { beats: 2, bpm: 77.33, chords: 'Eb | Bb7 | Eb | F7 Bb7 | Eb | Ab | Eb Bb7 | Bb7', play: {
        xy: `<0.6 Bb5s A5s Bb5s C6s Bb5s G5s Eb5s G5s | F5s G5s Ab5s F5s D5e, Bb4e, | Eb5s F5s G5s Ab5s Bb5s A5s Bb5s C6s | A5s G5s F5s Eb5s D5e, Bb4e, | Bb5s A5s Bb5s C6s Bb5s G5s Eb5s G5s | C6s B5s C6s D6s C6s Ab5s F5s Ab5s | G5s Bb5s Eb6s Bb5s C6s Ab5s F5s D5s | <0.75 F5s Ab5s Bb5s D6s F6e,^ re |`,
        cl: `<0.5 rh | rh | rh | rh | G5s F#5s G5s Ab5s G5s Eb5s Bb4s Eb5s | Ab5s G5s Ab5s Bb5s Ab5s F5s C5s F5s | Eb5e, Eb5e, D5e, D5e, | D5s~ F5s~ Ab5s~ Bb5s~ D6e,^ re |`, tb: `<0.6 rh | rh | rh | rh | Eb2e, re Bb2e, re | Ab2e, re C3e, re | Bb2e, re Bb2e, re | Bb1q,^ rq |`, pz: `<0.6 Eb3e, Bb3e, Eb3e, Bb3e, | D3e, Bb3e, F3e, Bb3e, | Eb3e, Bb3e, Eb3e, Bb3e, | F3e, A3e, Bb2e, Bb3e, | Eb3e, Bb3e, Eb3e, Bb3e, | Ab3e, C4e, Ab3e, C4e, | Bb2e, Bb3e, Bb2e, Bb3e, | Bb2q, rq |`,
        bass: `Eb2e, re Bb2e, re | Bb2e, re F2e, re | Eb2e, re Bb2e, re | F2e, re Bb2e, re | Eb2e, re Bb2e, re | Ab2e, re C3e, re | Bb2e, re Bb2e, re | Bb1q, rq |`, br: beat({ tap: '.x.x', swish: 'o.o.' }) } },
      deep: { chords: 'Cm7 | Cm7 | AbM7 | AbM7 | Fm7 | Fm7 | Bb7s | Bb7', play: { roll: waves([[0, 1, 2, 3, 2, 1], [0, null, 2, null, 3, null]], { at: 42, v: 0.34 }), bass: `C2h. | G1h. | Ab1h. | Eb2h. | F2h. | C2h. | Bb1h. | Bb1h. |`, st: pad({ at: 57, v: 0.4, n: 3 }), gl: drops(31, { lo: 82, hi: 99, p: 0.16, v: 0.24 }), cl: `<0.42 rh. | rq. G4q. | C5h.~ | C5h. | rh. | rq. Ab4q. | F4h.~ | F4h. |`, br: `swish:h. | rh. | swish:h. | rh. | swish:h. | rh. | swish:h. | rh. |` } },
    },
    form: ['swell', 'pipe', 'wash', 'swell2', 'pipe2', 'wash', 'deep'], from: 0, vamp: 'wash',
  };

  /* ---- the interval: one piano, being kind ---- */
  const TENTHS = [[0, null, 2, null, 1, null, 3, null], [0, null, 2, 3, null, null, 1, null]];
  G.MUSIC.interval = {
    bpm: [72, 72, 71, 68], beats: 4, wet: 0.08, level: 0.6, gain: 1.8,
    seats: { rh: ['piano', 1, -0.12], lh: ['piano', 0.85, -0.28] },
    parts: {
      one: { chords: 'EbM7 | Cm7 | Fm9 | Bb9 | Eb/G Eb/G G7+ G7 | Cm9 F9 | Eb/Bb C7 | F7 Bb7s', play: { lh: waves(TENTHS, { at: 40, v: 0.4, hold: 3.4 }),
        rh: `<0.6 [Bb3 G4]q F4e G4e [D4 Bb4]q G4q | <0.46 [G3 Eb4]q. D4e Eb4q Bb3q | <0.6 [C4 Ab4]q G4e Ab4e [Eb4 C5]q Ab4q | <0.46 [Ab3 F4]q. E4e F4q C4q | <0.62 [G4 Bb4]q A4e Bb4e [G4 Eb5]q [F4 D5]q | [Eb4 C5]e D5e Eb5e C5e [A4 F5]q [G4 Eb5]q | <0.56 [G4 D5]q. C5e [E4 Bb4]q G4q | <0.48 [A3 Eb4 F4]h [Ab3 Eb4]q [Ab3 D4]q |` } },
      two: { chords: 'EbM7 | Cm7 | Fm9 | Bb9 | EbM7 Eb7 | Ab Abm6 | Eb/Bb Bb7 | Eb6', play: { lh: waves(TENTHS, { at: 40, v: 0.42, hold: 3.4 }),
        rh: `<0.62 [Bb3 D4 G4]q F4e G4e [D4 G4 Bb4]q G4q | <0.48 [G3 C4 Eb4]q. D4e Eb4q G4q | <0.62 [C4 Eb4 Ab4]q G4e Ab4e [Eb4 C5]q Ab4q | <0.48 [Ab3 D4 F4]q. E4e F4q D4q | <0.68 [G4 Bb4]q A4e Bb4e [Bb4 G5]q [G4 Eb5]q | [C5 F5]q. Eb5e <0.54 [Eb4 Cb5]q Ab4q | <0.56 [G4 Bb4]h [Ab4 C5]q [Ab4 D5]q | [G4 Bb4 Eb5]h.& rq |` } },
      mid: { chords: 'G7 | G7b9 | Cm | Cm7 | F9 | F7 | Bb7 | Bb7', play: { lh: waves([[0, null, 1, null, 3, null, 2, null]], { at: 41, v: 0.38, hold: 3.6 }), rh: `<0.52 [F4 B4]h. C5q | [F4 D5]h. B4q | [G4 Eb5]h. D5q | [Eb4 C5]h. G4q | [Eb4 A4]h. Bb4q | [G4 C5]h. A4q | <0.6 [F4 D5]q C5q [D4 Bb4]q Ab4q | <0.44 [Ab3 D4 F4]h.& rq |` } },
      home: { slow: 0.16, chords: 'EbM7 | Eo7 | Fm9 | Bb9 | EbM7 Eb7 | Ab Abm6 | Eb/Bb Bb7 | Eb6', play: { lh: waves(TENTHS, { at: 40, v: 0.4, hold: 3.4 }),
        rh: `<0.56 [Bb4 G5]q F5e G5e [D5 Bb5]q G5q | <0.44 [G4 Db5 E5]q. D#5e E5q Bb4q | <0.56 [C5 Ab5]q G5e Ab5e [Eb5 C6]q Ab5q | <0.46 [Ab4 D5 F5]q. E5e F5q D5q | <0.62 [G4 Bb4]q A4e Bb4e [Bb4 G5]q [G4 Eb5]q | [C5 F5]q. Eb5e <0.5 [Eb4 Cb5]q Ab4q | <0.5 [G4 Bb4]h [Ab4 C5]q [Ab4 D5]q | <0.46 [G4 C5 Eb5]w& |` } },
      air: { chords: 'Eb6 | Fm7 | Eb6 | Bb7s', play: { lh: waves([[0, null, 2, null, 3, null, null, null]], { at: 40, v: 0.34, hold: 4 }), rh: `<0.36 rq Bb5e G5e Eb5h | rq C6e Ab5e F5h | rq Bb5e G5e Eb5h | rw |` } },
    },
    form: ['one', 'two', 'mid', 'home', 'air'], from: 0,
  };

  /* ---- 4. soup, at three speeds ---- */
  const OOM = ['.x.x'];
  G.MUSIC.soup = {
    bpm: 144, beats: 2, level: 0.5, gain: 0.75, moves: true,
    seats: { bass: ['bass', 1, 0.08], pno: ['piano', 1, -0.35], br: ['kit', 0.9, 0.05], cl: ['clarinet', 1, -0.22, 0.1], tb: ['tuba', 1, 0.3, 0.1], xy: ['xylo', 0.7, -0.5, 0.4], pz: ['pizz', 0.8, 0, 0.3], tp: ['trumpet', 0.7, 0.36, 0.62], kit: ['kit', 0.7, 0.05, 0.5] },
    parts: {
      in: { chords: 'Bb7 | Bb7 | Eb | Bb7', play: { bass: `Bb1e, re F2e, re | Bb1e, re D2e, re | Eb2e, re Bb2e, re | Bb2e, re F2e, re |`, pno: stab(OOM, { at: 63, v: 0.42 }), br: beat({ tap: '.x.x .x.x .x.x .xxx' }) } },
      run: { chords: 'Eb | Eb | Fm7 | Bb7 | Eb G7 | Cm F7 | Bb Gm7 | F7 Bb7', play: {
        cl: `G4e F4s~ G4s~ Bb4e^ G4e, | rh | Ab4e G4s~ Ab4s~ C5e^ Ab4e, | rh | Bb4e A4s~ Bb4s~ Eb5e^ D5e, | C5s D5s Eb5s C5s F5e^ Eb5e, | D5s~ Eb5s~ D5s~ C5s~ Bb4e, G4e, | F4s~ G4s~ A4s~ C5s~ Bb4e, re |`, tb: `rh | Eb3e. D3s Eb3e^ Bb2e, | rh | F3e. E3s F3e^ Bb2e, | rh | rh | rh | rq Bb2s C3s D3e, |`,
        bass: `Eb2e, re Bb2e, re | Eb2e, re Bb2e, re | F2e, re C3e, re | Bb2e, re F2e, re | Eb2e, re G2e, re | C3e, re F2e, re | Bb2e, re G2e, re | F2e, re Bb2e, re |`, pno: stab(OOM, { at: 62, v: 0.4 }), br: beat({ tap: '.x.x .x.x .x.x .xox' }), kit: beat({ kick: 'x.x.', hat: '.x.x' }),
        xy: `<0.5 rh | rq Bb5s G5s Eb5e, | rh | rq Bb5s F5s D5e, | Bb5e A5s Bb5s Eb6e D6e, | C6s D6s Eb6s C6s F6e Eb6e, | rh | rh |`, tp: `<0.4 rh | rh | rh | rh | G4e, re F4e, re | Eb4e, re Eb4e, re | D4e, re D4e, re | C4e, re D4e, re |`, pz: `<0.4 rh | G4e, re Eb4e, re | rh | F4e, re D4e, re | rh | rh | rh | rh |` } },
      run2: { chords: 'Eb | Eb | Fm7 | Bb7 | Eb Eb7 | Ab | Eb Bb7 | Eb', play: {
        cl: `G4s~ F#4s~ G4s~ A4s~ Bb4s~ A4s~ Bb4s~ G4s, | rh | Ab4s~ G4s~ Ab4s~ B4s~ C5s~ B4s~ C5s~ Ab4s, | rh | Bb4s~ A4s~ Bb4s~ D5s~ G5e^ Eb5e, | F5s~ G5s~ F5s~ Eb5s~ C5e, Ab4e, | Bb4s~ C5s~ Bb4s~ A4s~ C5e, D5e, | Eb5e,^ re rq |`, tb: `rh | Eb3e. D3s Eb3e^ Bb2e, | rh | F3e. E3s F3e^ D3e, | rh | rh | Bb2e, re Bb2e, re | Eb3e, Bb2e, Eb2e,^ re |`,
        bass: `Eb2e, re Bb2e, re | Eb2e, re Bb2e, re | F2e, re C3e, re | Bb2e, re F2e, re | Eb2e, re G2e, re | Ab2e, re C3e, re | Bb2e, re Bb2e, re | Eb2e, Bb2e, Eb2e, re |`, pno: stab(['.x.x', '.x.x', '.x.x', '.x.x', '.x.x', '.x.x', '.x.x', '.xx.'], { at: 62, v: 0.4 }), br: beat({ tap: '.x.x .x.x .x.x .xox .x.x .x.x .x.x .xx.' }), kit: beat({ kick: 'x.x.', hat: '.x.x' }), xy: `<0.5 rh | rq Bb5s G5s Eb5e, | rh | rq Bb5s F5s D5e, | rh | F6s G6s F6s Eb6s C6e, Ab5e, | rh | rq Eb6e,^ re |`, tp: `<0.4 rh | rh | rh | rh | G4e, re Db5e, re | C5e, re C5e, re | Bb4e, re Ab4e, re | G4e, re G4e, re |` } },
      /* plates */
      spin: { chords: 'Bb7 | Eb | Bb7 | Eb | C7 | Fm | F7 | Bb7', play: {
        xy: `<0.55 F5s Ab5s Bb5s Ab5s F5s D5s Bb4e, | G5s Bb5s Eb6s Bb5s G5s Eb5s Bb4e, | F5s Ab5s Bb5s Ab5s F5s D5s Bb4e, | G5s Bb5s Eb6s Bb5s G5e, re | G5s Bb5s C6s Bb5s G5s E5s C5e, | Ab5s C6s F6s C6s Ab5s F5s C5e, | A5s C6s Eb6s C6s A5s F5s Eb5e, | D5s F5s Ab5s Bb5s D6e, re |`, cl: `<0.6 D4e, D4e, D4e, D4e, | Eb4e, Eb4e, Eb4e, re | D4e, D4e, D4e, D4e, | Eb4e, re G4s~ A4s~ Bb4s~ B4s~ | C5q~ Bb4e~ G4e, | Ab4q rq | C5q~ A4e~ F4e, | Bb4e, re rq |`, tb: `<0.6 rh | rq G2s Ab2s A2e, | rh | rh | rh | rq C3e, F2e, | rh | Bb2e, F2e, Bb1e,^ re |`,
        bass: `Bb2e, re F2e, re | Eb2e, re Bb2e, re | Bb2e, re F2e, re | Eb2e, re Bb2e, re | C3e, re G2e, re | F2e, re C3e, re | F2e, re A2e, re | Bb2e, re Bb1e, re |`, pno: stab(['.x.x', '.xx.'], { at: 62, v: 0.36 }), br: beat({ tap: '.x.x .xx.' }), kit: beat({ kick: 'x.x.', high: '...o' }), pz: `<0.5 rh | rq Eb4e, G4e, | rh | rq Eb4e, G4e, | rh | rq F4e, Ab4e, | rh | rh |` } },
      /* the trio: the tune is carried across the room, slowly, by a tuba, while everything goes on around it */
      tray: { chords: 'Ab | Ab | Ab | Ab | Bbm7 | Bbm7 | Eb7 | Eb7 | Ab | C7+ C7 | Fm | Bb7 | Ab/Eb | F7 | Bb7 | Eb7', play: {
        tb: `<0.75 C3q Bb2e~ C3e~ | Eb3q^ C3q, | Ab2q. G2e~ | Ab2q^ Eb2q, | Db3q C3e~ Db3e~ | F3q^ Db3q, | Bb2q. A2e~ | Bb2q^ Eb2q, | Eb3q D3e~ Eb3e~ | Ab3q^ G3q, | F3e~ G3e~ Ab3e~ F3e | Bb3q^ Ab3q, | G3q.~ F3e | Eb3q C3q, | Bb2h~ | Bb2q, rq |`,
        cl: `<0.42 Eb5s Ab5s Eb5s C5s Eb5s Ab5s Eb5s C5s | Eb5s Ab5s Eb5s C5s Ab4e, re | Eb5s Ab5s Eb5s C5s Eb5s Ab5s Eb5s C5s | Eb5s Ab5s Eb5s C5s Ab4e, re | F5s Ab5s F5s Db5s F5s Ab5s F5s Db5s | F5s Ab5s F5s Db5s Bb4e, re | Eb5s G5s Eb5s Db5s Eb5s G5s Eb5s Db5s | Eb5s G5s Eb5s Db5s Bb4e, re | Eb5s Ab5s Eb5s C5s Eb5s Ab5s Eb5s C5s | E5s G5s E5s C5s Bb4e, re | F5s Ab5s F5s C5s F5s Ab5s F5s C5s | F5s Ab5s F5s D5s Bb4e, re | Eb5s Ab5s Eb5s C5s Eb5s Ab5s Eb5s C5s | F5s A5s F5s Eb5s C5e, re | D5s F5s Ab5s F5s D5s F5s Ab5s F5s | Eb5e, G5e, Bb5e,^ re |`,
        bass: `Ab2e, re Eb2e, re | Ab2e, re Eb2e, re | Ab2e, re Eb2e, re | Ab2e, re Eb2e, re | Bb2e, re F2e, re | Bb2e, re F2e, re | Eb2e, re Bb2e, re | Eb2e, re Bb2e, re | Ab2e, re Eb2e, re | C3e, re G2e, re | F2e, re C3e, re | Bb2e, re F2e, re | Eb2e, re Eb2e, re | F2e, re C3e, re | Bb2e, re F2e, re | Eb2e, re Bb2e, re |`, pno: stab(OOM, { at: 62, v: 0.34 }), br: beat({ tap: '.o.o', swish: 'o.o.' }), kit: beat({ kick: 'x...', high: '..o.' }) } },
      gong: { chords: 'Eb7 | Bb7', play: { bass: `Eb2e, G2e, Bb2e, G2e, | Bb1e, D2e, F2e, Ab2e, |`, pno: stab(['x.x.', 'x.x.'], { at: 63, v: 0.42 }), cl: `<0.6 G4s~ Bb4s~ Db5s~ Eb5s~ G5e, re | F5s~ D5s~ Bb4s~ Ab4s~ F4e, re |`, br: beat({ tap: 'x.x. xxxx' }) } },
    },
    form: ['in', 'run', 'run2', 'spin', 'run2', 'tray', 'gong', 'run', 'spin', 'run2'], from: 1, vamp: 'in',
  };

  /* ---- 5. the school hall: a recorder, a toy piano and a good deal of goodwill ---- */
  G.MUSIC.school = {
    bpm: 104, beats: 3, level: 0.45, gain: 1.1, moves: true,
    seats: { rec: ['recorder', 1, -0.2], toy: ['toy', 0.9, 0.2], tri: ['kit', 0.5, 0.45], pno: ['piano', 0.7, 0.32, 0.4], rec2: ['recorder', 0.7, -0.4, 0.55], bass: ['bass', 0.8, 0.08, 0.35], clop: ['kit', 0.7, -0.05, 0.72], vc: ['cello', 0.6, 0.1, 0.62] },
    parts: {
      verse: { chords: 'Eb | Eb | Eb | Bb7 | Fm | Fm | Bb7 | Bb7 | Eb | G7 | Cm | F7 | Eb/Bb | Eb/G | F7 | Bb7', play: {
        rec: `<0.6 G4q F4e~ G4e~ Bb4q | G4h rq | Eb4q. D4e~ Eb4q | Bb4h rq | Ab4q G4e~ Ab4e~ C5q | Ab4h rq | F4q. E4e~ F4q | Bb4h rq | Bb4q A4e~ Bb4e~ Eb5q | D5h rq | C5e~ D5e~ Eb5q F5q | Eb5h rq | D5q. C5e~ Bb4q | G4h rq | F4h.~ | F4h rq |`,
        toy: `<0.5 [Eb4 Bb4]h rq | rq Eb5q G5q | [Eb4 G4]h rq | rq D5q F5q | [F4 C5]h rq | rq F5q Ab5q | [D4 Ab4]h rq | rq D5q F5q | [Eb4 Bb4]h rq | rq F5q D5q | [C4 G4]h rq | rq C5q A4q | [Bb3 G4]h rq | rq Eb5q Bb4q | [F4 A4]h rq | rq D5q, Bb4q, |`, tri: `<0.5 tri:h. | rh. | rh. | rh. | tri:h. | rh. | rh. | rh. | tri:h. | rh. | rh. | rh. | tri:h. | rh. | rh. | rh. |`,
        pno: stab(['.xx'], { at: 60, v: 0.32 }), bass: `Eb2h. | Bb2h. | Eb2h. | Bb2h. | F2h. | C3h. | Bb2h. | F2h. | Eb2h. | G2h. | C3h. | F2h. | Bb2h. | G2h. | F2h. | Bb2h. |`, clop: beat({ block: 'x.. x.. x.. x.x', high: '.x. .x. .x. .x.' }) } },
      /* second verse. One of them has lost the place */
      verse2: { chords: 'Eb | Eb | Eb | Bb7 | Fm | Fm | Bb7 | Bb7 | Eb | Eb7 | Ab | Ab | Eb/Bb | Bb7 | Eb | Eb', play: {
        rec: `<0.6 G4q F4e~ G4e~ Bb4q | G4h rq | Eb4q. D4e~ Eb4q | Bb4h rq | Ab4q G4e~ Ab4e~ C5q | Ab4h rq | F4q. E4e~ F4q | D4h rq | Bb4q A4e~ Bb4e~ G5q | Eb5h rq | F5q. Eb5e~ C5q | Ab4h rq | Bb4h.~ | C5q. D5q.~ | Eb5h.~ | Eb5h rq |`,
        rec2: `<0.5 rh. | rq Eb4q F4e~ G4e~ | Bb4q G4h | rq D4q Eb4q | F4h. | rq F4q G4e~ Ab4e~ | C5q Ab4h | rh. | G4q F#4e~ G4e~ Bb4q | G4h rq | Ab4h. | F4h rq | G4h.~ | Ab4q. Ab4q.~ | G4h.~ | G4h rq |`, vc: `<0.4 Eb3h.~ | Eb3h. | Bb2h.~ | Bb2h. | F3h.~ | F3h. | Bb2h.~ | Bb2h. | Eb3h. | G3h. | Ab3h.~ | Ab3h. | Bb3h. | Bb2h. | Eb3h.~ | Eb3h. |`,
        toy: `<0.45 [Eb4 Bb4]h rq | rq Eb5q G5q | [Eb4 G4]h rq | rq D5q F5q | [F4 C5]h rq | rq F5q Ab5q | [D4 Ab4]h rq | rq D5q E5q | [Eb4 Bb4]h rq | rq Db5q G5q | [Ab4 C5]h rq | rq C5q F5q | [Bb4 Eb5]h rq | rq Ab4q D5q | [G4 Eb5]h rq | Bb5q G5q Eb5q |`, tri: `<0.5 tri:h. | rh. | rh. | rh. | tri:h. | rh. | rh. | rh. | tri:h. | rh. | rh. | rh. | tri:h. | rh. | tri:h. | rh. |`,
        pno: stab(['.xx'], { at: 62, v: 0.32 }), bass: `Eb2h. | Bb2h. | Eb2h. | Bb2h. | F2h. | C3h. | Bb2h. | F2h. | Eb2h. | G2h. | Ab2h. | C3h. | Bb2h. | Bb2h. | Eb2h. | Eb2h. |`, clop: beat({ block: 'x.. x.. x.. x.x', high: '.x. .x. .x. .x.' }) } },
      /* miss pringle turns the page */
      page: { chords: 'Ab | Eb/G | Fm | Eb | Ab | Eb/G | F7 | Bb7', play: { toy: `<0.45 C5e Eb5e Ab5q rq | Bb4e Eb5e G5q rq | Ab4e C5e F5q rq | G4e Bb4e Eb5q rq | C5e Eb5e Ab5q rq | Bb4e Eb5e G5q rq | A4e C5e F5q rq | Ab4e D5e F5q rq |`, rec: `<0.45 rh. | rh. | rh. | rq. Eb5e~ D5e~ C5e~ | C5h rq | Bb4h rq | rh. | rh. |`, tri: `<0.4 rh. | rh. | rh. | rh. | tri:h. | rh. | rh. | rh. |`, pno: `<0.34 [C4 Ab4]h. | [Bb3 G4]h. | [Ab3 F4]h. | [G3 Eb4]h. | [C4 Ab4]h. | [Bb3 G4]h. | [A3 F4]h. | [Ab3 D4 F4]h. |`, bass: `Ab2h. | G2h. | F2h. | Eb2h. | Ab2h. | G2h. | F2h. | Bb2h. |`, vc: `<0.36 Ab3h. | G3h. | F3h. | Eb3h. | Ab3h. | G3h. | F3h. | Bb2h. |`, clop: beat({ block: 'o.o' }) } },
    },
    form: ['verse', 'verse2', 'page', 'verse2'], from: 0, vamp: 'page',
  };

  /* ---- 6. the big night. They were very good ---- */
  const RIDE = 'x.xox.xo', CHOP = '..x...x.';
  G.MUSIC.bignight = {
    bpm: 208, beats: 4, swing: 0.5, level: 0.9, gain: 0.66, moves: true,
    seats: { bass: ['bass', 1, 0.08], kit: ['kit', 0.9, 0.05], pno: ['piano', 1, -0.35], cl: ['clarinet', 1, -0.25], tb: ['tuba', 1, 0.3], tp: ['trumpet', 1, 0.34, 0.2], tp2: ['trumpet', 0.7, 0.42, 0.4], st: ['strings', 0.6, -0.05, 0.3], xy: ['xylo', 0.7, -0.5, 0.45], cl2: ['clarinet', 0.6, -0.4, 0.55] },
    parts: {
      fan: { chords: 'Eb | Ab6 | F7 | Bb7', play: { tp: `Bb4q, Bb4e, Bb4e, Eb5h^ | Eb5q, F5e, Eb5e, C5h^ | A4q, C5e, Eb5e, F5h^ | D5q,^ F5q,^ Ab5q,^ rq |`, tp2: `<0.6 G4q, G4e, G4e, Bb4h^ | C5q, C5e, C5e, Ab4h^ | F4q, A4e, C5e, Eb5h^ | Bb4q,^ D5q,^ F5q,^ rq |`, tb: `Eb2h Bb2h | Ab2h C3h | F2h A2h | Bb2q,^ F2q,^ Bb1q,^ rq |`, cl: `rh G5e~ Ab5e~ G5e~ F5e~ | rh Ab5e~ Bb5e~ Ab5e~ F5e~ | rh A5e~ Bb5e~ A5e~ F5e~ | Bb5q,^ D6q,^ F6q,^ rq |`, pno: stab(['x..xx-..', 'x..xx-..', 'x..xx-..', 'x.x.x...'], { at: 64, v: 0.5, n: 4 }), bass: `Eb2q Bb2q Eb2q Bb2q | Ab2q C3q Ab2q C3q | F2q A2q C3q A2q | Bb2q, F2q, Bb1q, rq |`, kit: `kick:q snare:q kick:q snare:q | kick:q snare:q kick:q snare:q | kick:q snare:q kick:q snare:e snare:e | snare:q snare:q crash:q tap:e tap:e |` } },
      a: { chords: CH1, play: { bass: TUNE.low1, kit: beat({ hat: RIDE, kick: 'x...x...', tap: '..x...x. ..x...x. ..x...x. ..x..xx.' }), pno: stab([CHOP, '..x..xx.'], { at: 62, v: 0.42, n: 4 }), cl: up(TUNE.ask1, 12, 0.62), tp: TUNE.ask1, tb: TUNE.tell1, st: pad({ at: 62, v: 0.36, n: 3 }), xy: `<0.5 rw | rh. Eb5e, G5e, | rw | rh. D5e, F5e, | Bb5q, A5e Bb5e Eb6q, D6q, | C6e D6e Eb6e C6e F6q, Eb6q, | rw | rq C6e A5e Bb5q, rq |`,
        tp2: `<0.5 Eb4q D4e~ Eb4e~ G4q Eb4q, | rh. G4q, | F4q E4e~ F4e~ Ab4q F4q, | rh. F4q, | G4q F#4e~ G4e~ B4q B4q | G4e A4e~ C5e G4e A4q A4q, | Bb4q.~ A4e G4q D4q, | C4h D4h |`, cl2: `<0.4 rw | Bb5q, G5q, Eb5q, rq | rw | Ab5q, F5q, D5q, rq | rw | rw | F5h~ D5h | C5e~ D5e~ Eb5e~ F5e~ D5q, rq |` } },
      a2: { chords: CH3, play: { bass: TUNE.low3, kit: beat({ hat: RIDE, kick: 'x...x...', tap: '..x...x. ..x...x. ..x...x. ..x..xx. ..x...x. ..x...x. ..x...x. ..x.x...' }), pno: stab([CHOP, '..x..xx.'], { at: 62, v: 0.42, n: 4 }), cl: up(TUNE.ask3, 12, 0.62), tp: TUNE.ask3, tb: TUNE.tell2, st: pad({ at: 62, v: 0.36, n: 3 }), xy: `<0.5 rw | rh. Eb5e, G5e, | rw | rh. D5e, F5e, | Bb5q, A5e Bb5e G6q, Eb6q, | F6q. Eb6e Cb6q, Ab5q, | rw | rq Bb5e, G5e, Eb5q, rq |`,
        tp2: `<0.5 Eb4q D4e~ Eb4e~ G4q Eb4q, | rh. G4q, | F4q E4e~ F4e~ Ab4q F4q, | rh. F4q, | G4q F#4e~ G4e~ Bb4q Bb4q | C5q.~ C5e Ab4q F4q, | G4h Ab4q Ab4q | G4h. rq |`, cl2: `<0.4 rw | Bb5q, G5q, Eb5q, rq | rw | Ab5q, F5q, D5q, rq | rw | Eb5h~ Cb5h | Bb4e~ Eb5e~ G5e~ Eb5e~ Ab5q F5q | G5q, Bb5q, G5q,^ rq |` } },
      b: { chords: CHB, play: { bass: TUNE.lowB, kit: beat({ hat: RIDE, kick: 'x...x...' }), pno: stab(['..x...x.', '.x..x..x'], { at: 63, v: 0.4, n: 4 }), cl: up(TUNE.mid, 0), st: pad({ at: 64, v: 0.44, n: 4 }), tb: `<0.6 rw | rh. G2q, | rw | rh. C3q, | rw | rh. F2q, | rw | Bb2q, C3q, D3q,^ rq |`, tp: `<0.55 rw | rh D5e, F5e, G5q, | rw | rh Eb5e, G5e, C6q, | rw | rh C5e, Eb5e, F5q, | F4h Ab4h | Bb4q, C5q, D5q,^ rq |`, xy: `<0.45 rw | rh F5e, D5e, B4e, D5e, | rw | rh G5e, Eb5e, C5e, Eb5e, | rw | rh Eb5e, C5e, A4e, C5e, | rw | rw |` } },
      /* stop-time: the band stands back, and somebody's shoes answer */
      shoes: { chords: 'Eb | Eb | Fm7 | Bb7 | Eb G7 | Cm F7 | Bb Gm7 | F7 Bb7', play: { bass: `Eb2q,^ rh. | Eb2q,^ rh. | F2q,^ rh. | Bb2q,^ rh. | Eb2q,^ rh. | C3q,^ rh. | Bb2q, D3q, G2q, B2q, | F2q, A2q, Bb2q, D2q, |`, pno: stab(['x.......', 'x.......', 'x.......', 'x.......', 'x.......', 'x.......', 'x.x.x.x.', 'x.x.x.x.'], { at: 64, v: 0.52, n: 4 }), tp: `<0.6 G4q,^ rh. | G4q,^ rh. | Ab4q,^ rh. | Ab4q,^ rh. | Bb4q,^ rh. | C5q,^ rh. | D5q, F5q, G5q, F5q, | Eb5q, C5q, D5q,^ rq |`, tb: `<0.7 Eb2q,^ rh. | Eb2q,^ rh. | F2q,^ rh. | Bb2q,^ rh. | Eb2q,^ rh. | C3q,^ rh. | rw | rw |`,
        kit: all(beat({ shoe: '..x.xxx. ..x.xxxx x.xx.xx. xxx.xxx. ..xxx.xx x.x.xxxx ........ ........', hat: '........ ........ ........ ........ ........ ........ x.x.x.x. x.x.x.x.' }), beat({ kick: 'x....... x....... x....... x....... x....... x....... x...x... x...x...', rim: '........ ......o. ........ ......o. ........ ........ ..o...o. ..o...o.' })), cl: `<0.6 rw | rw | rw | rw | rw | rw | F5e~ E5e~ F5e~ G5e~ F5e~ D5e~ Bb4e~ D5e~ | C5e~ B4e~ C5e~ Eb5e~ D5q, rq |` } },
      shoes2: { chords: 'Eb | Eb | Fm7 | Bb7 | Eb Eb7 | Ab Ao7 | C7 | C7', play: { bass: `Eb2q,^ rh. | Eb2q,^ rh. | F2q,^ rh. | Bb2q,^ rh. | Eb2q, F2q, G2q, Eb2q, | Ab2q, Bb2q, A2q, F#2q, | C2q G2q C3q G2q | C2q, E2q, G2q, Bb2q, |`, pno: stab(['x.......', 'x.......', 'x.......', 'x.......', 'x.x.x.x.', 'x.x.x.x.', 'x..xx..x', 'x.x.x...'], { at: 65, v: 0.52, n: 4 }), tp: `<0.6 G4q,^ rh. | G4q,^ rh. | Ab4q,^ rh. | Ab4q,^ rh. | Bb4q, Eb5q, Db5q, G5q, | F5q, Eb5q, Eb5q, C5q, | <0.75 E5q, E5e, E5e, G5h^ | Bb5q,^ G5q,^ E5q,^ rq |`, tb: `<0.7 Eb2q,^ rh. | Eb2q,^ rh. | F2q,^ rh. | Bb2q,^ rh. | rw | rw | C2h G2h | C3q,^ G2q,^ C2q,^ rq |`,
        kit: all(beat({ shoe: 'x.xxx.x. xx.xx.xx .xxx.xxx x.x.xxxx ........ ........ ........ ........', hat: '........ ........ ........ ........ x.x.x.x. x.x.x.x. x.xxx.xx x.x.x...' }), beat({ kick: 'x....... x....... x....... x....... x...x... x...x... x...x... x...x...', snare: '........ ........ ........ ........ ..o...o. ..o...o. ..x..xxx x.x.x.xx' })), cl: `<0.6 rw | rw | rw | rw | G5e~ F5e~ G5e~ Ab5e~ Bb5e~ G5e~ Db5e~ Eb5e~ | C5e~ Eb5e~ Ab5e~ C6e~ B5e~ A5e~ F#5e~ Eb5e~ | <0.7 E5e~ G5e~ Bb5e~ C6e~ E6h%^ | C6q,^ G5q,^ E5q,^ rq |`, st: `<0.4 rw | rw | rw | rw | rw | rw | [E4 G4 Bb4]w | [E4 Bb4 C5]h. rq |` } },
      /* up a step, and everybody in */
      top: { as: 'top', chords: CH1, play: { bass: TUNE.low1, kit: beat({ hat: RIDE, kick: 'x...x...', snare: '..x...x. ..x...x. ..x...x. ..x..xxx', crash: 'o....... ........ ........ ........' }), pno: stab([CHOP, '..x..xx.'], { at: 64, v: 0.46, n: 4 }), tp: TUNE.ask1, tb: TUNE.tell1, st: pad({ at: 66, v: 0.42, n: 4 }), tp2: `<0.55 Eb4q D4e~ Eb4e~ G4q Eb4q, | <0.45 G4q.~ F#4e~ G4q Eb4q, | <0.55 F4q E4e~ F4e~ Ab4q F4q, | <0.45 Ab4q.~ G4e~ Ab4q F4q, | <0.55 G4q F#4e~ G4e~ B4q B4q | G4e A4e~ C5e G4e A4q A4q, | Bb4q.~ A4e G4q D4q, | C4h D4h |`,
        cl: `<0.6 rh Eb5e~ G5e~ Bb5e~ G5e~ | Eb6q.~ D6e~ Eb6q Bb5q, | rh F5e~ Ab5e~ C6e~ Ab5e~ | F6q.~ E6e~ F6q Bb5q, | Bb5h~ B5h | C6h~ A5h | Bb5e~ C6e~ D6e~ Bb5e~ G5q D5q | C6e~ A5e~ F5e~ A5e~ Bb5q, rq |`, xy: `<0.5 G5q, F5e G5e Bb5q, G5q, | Eb5q, D5e Eb5e Bb5q, rq | Ab5q, G5e Ab5e C6q, Ab5q, | F5q, E5e F5e Bb5q, rq | Bb5q, A5e Bb5e Eb6q, D6q, | C6e D6e Eb6e C6e F6q, Eb6q, | D6q, C6e Bb5e G5q, rq | F5e A5e C6e Eb6e D6q, rq |` } },
      top2: { as: 'top', chords: CH3, play: { bass: TUNE.low3, kit: beat({ hat: RIDE, kick: 'x...x...', snare: '..x...x. ..x...x. ..x...x. ..x..xxx ..x...x. ..x...x. ..x...x. x.x.x...', crash: 'o....... ........ ........ ........ ........ ........ ........ x.......' }), pno: stab([CHOP, '..x..xx.', CHOP, '..x..xx.', CHOP, CHOP, CHOP, 'x.x.x...'], { at: 64, v: 0.46, n: 4 }), tp: TUNE.ask3, tb: TUNE.tell2, st: pad({ at: 66, v: 0.42, n: 4 }), tp2: `<0.55 Eb4q D4e~ Eb4e~ G4q Eb4q, | <0.45 G4q.~ F#4e~ G4q Eb4q, | <0.55 F4q E4e~ F4e~ Ab4q F4q, | <0.45 Ab4q.~ G4e~ Ab4q F4q, | <0.55 G4q F#4e~ G4e~ Bb4q Bb4q | C5q.~ C5e Ab4q F4q, | G4h Ab4q Ab4q | G4h. rq |`,
        cl: `<0.6 rh Eb5e~ G5e~ Bb5e~ G5e~ | Eb6q.~ D6e~ Eb6q Bb5q, | rh F5e~ Ab5e~ C6e~ Ab5e~ | F6q.~ E6e~ F6q D6q, | Eb6h~ Db6h | C6h~ Cb6h | Bb5e~ C6e~ Bb5e~ G5e~ Ab5q F5q | G5e~ Bb5e~ Eb6e~ G6e~ Eb6q,^ rq |`, xy: `<0.5 G5q, F5e G5e Bb5q, G5q, | Eb5q, D5e Eb5e Bb5q, rq | Ab5q, G5e Ab5e C6q, Ab5q, | F5q, E5e F5e Bb5q, rq | Bb5q, A5e Bb5e G6q, Eb6q, | F6q. Eb6e Cb6q, Ab5q, | Bb5e Eb6e G6e Eb6e C6q, D6q, | Eb6q, Bb5q, Eb6q,^ rq |` } },
      down: { chords: 'F6 | Dm7 | Fm7 | Bb7', play: { bass: `F2q C3q F2q C3q | D3q A2q D2q A2q | F2q C3q Ab2q F2q | Bb2q, F2q, Bb1q, rq |`, pno: stab([CHOP, CHOP, CHOP, 'x.x.x...'], { at: 62, v: 0.42, n: 4 }), kit: beat({ hat: RIDE, kick: 'x...x... x...x... x...x... x.x.x...', tap: '..x...x. ..x...x. ..x...x. ......xx' }), tp: `<0.6 C5q, C5e, C5e, F5h^ | A4q, A4e, A4e, D5h^ | Ab4q, Ab4e, Ab4e, C5h^ | D5q,^ F5q,^ Ab5q,^ rq |`, cl: `<0.6 rh A5e~ Bb5e~ A5e~ F5e~ | rh F5e~ G5e~ F5e~ D5e~ | rh Eb5e~ F5e~ Eb5e~ C5e~ | Bb5q,^ D6q,^ F6q,^ rq |`, tb: `<0.6 F2h C3h | D3h A2h | F2h Ab2h | Bb2q,^ F2q,^ Bb1q,^ rq |` } },
    },
    form: ['fan', 'a', 'a2', 'b', 'a2', 'shoes', 'shoes2', { is: 'top', up: 2 }, { is: 'top2', up: 2 }, 'down'], from: 1, vamp: 'fan',
  };

  /* ---- the chair: one held note, and a music box running down ---- */
  const HELD = () => [0, 12].map(b => ({ b, d: 12.2, n: 58, v: 0.6 }));          // even one note needs a new bow now and then
  G.MUSIC.chair = {
    bpm: 66, beats: 3, wet: 0.25, lose: 0.17, level: 0.5,
    seats: { hold: ['strings', 0.6, 0.1], box: ['box', 0.8, -0.15] },
    parts: {
      one: { chords: 'Eb', bars: 8, play: { hold: HELD, box: `<0.5 G5q F5e G5e Bb5q | G5h. | Eb5q. D5e Eb5q | Bb4h. | Ab5q G5e Ab5e C6q | Ab5h. | F5q. E5e F5q | Bb4h. |` } },
      two: { chords: 'Eb', bars: 8, play: { hold: HELD, box: `<0.46 Bb5q A5e Bb5e Eb6q | D6h. | F6q. Eb6e C6q | Ab5h. | Bb5h. | C6q. D6q. | rh. | rh. |` } },
    },
    form: ['one', 'two'], from: 0,
  };

  /* ---- 7. one bulb. The tune, all but the last of it ---- */
  G.MUSIC.ghost = {
    bpm: 60, beats: 4, wet: 0.22, lp: 3400, level: 0.5, gain: 1.25,
    seats: { rh: ['felt', 1, -0.1], lh: ['felt', 0.8, -0.25] },
    parts: {
      one: { slow: 0.12, chords: 'Eb | Cm | Fm7 | Bb7 | Eb Eb7 | Ab Abm6 | Eb/Bb Bb7 | Bb7', play: { rh: `<0.5 G4q F4e G4e Bb4q G4q | <0.36 Eb4q. D4e Eb4q Bb3q | <0.5 Ab4q G4e Ab4e C5q Ab4q | <0.36 F4q. E4e F4q D4q | <0.54 Bb4q A4e Bb4e G5q Eb5q | F5q. Eb5e <0.44 Cb5q Ab4q | <0.44 Bb4h C5q D5q | rw |`, lh: `<0.4 [Eb3 Bb3]h G3h | [C3 G3]h rh | [F3 C4]h Ab3h | [Bb2 Ab3]h rh | [Eb3 Bb3]h [Db3 G3]h | [C3 Ab3]h [Cb3 Ab3]h | [Bb2 G3]h Ab3h | rw |` } },
      wait: { chords: 'Eb', bars: 2, play: {} },
      /* the way to the middle, and no way back */
      two: { chords: 'G7 | G7 | Cm | Cm | Fm7 | Bb7 | Bb7', play: { rh: `<0.42 B4h. C5q | D5h. B4q | Eb5h. D5q | C5h. rq | <0.38 Ab4q G4e Ab4e C5q Ab4q | Bb4h C5q D5q | rw |`, lh: `<0.36 [G2 F3]h. rq | rw | [C3 G3]h. rq | rw | [F2 Eb3]h. rq | [Bb2 Ab3]w | rw |` } },
    },
    form: ['one', 'wait', 'two', 'wait'], from: 0,
  };

  /* ---- the finish that nobody ever saw. It goes past every room they have been in ---- */
  G.MUSIC.finish = {
    bpm: 184, beats: 4, swing: 0.4, level: 1, gain: 0.74, now: true,
    seats: { bass: ['bass', 1, 0.08], kit: ['kit', 0.9, 0.05], pno: ['piano', 1, -0.35], cl: ['clarinet', 1, -0.25], tb: ['tuba', 1, 0.3], tp: ['trumpet', 1, 0.34], tp2: ['trumpet', 0.7, 0.42], st: ['strings', 0.7, -0.05], xy: ['xylo', 0.7, -0.5], pz: ['pizz', 0.9, 0], bc: ['bassclarinet', 1, -0.3], rec: ['recorder', 0.9, -0.15], toy: ['toy', 0.8, 0.2], gl: ['glock', 0.5, 0.45], box: ['box', 0.9, -0.1] },
    parts: {
      /* the note that has been missing since act seven began */
      land: { chords: 'Eb | Eb | Fm7 | Bb7', play: { tp: `Eb5w^ | rh Bb4e, Eb5e, G5q,^ | Ab5h^ F5h | D5q, F5q, Bb5q,^ rq |`, tp2: `<0.6 G4w^ | rh G4e, Bb4e, Eb5q,^ | C5h^ Ab4h | F4q, Bb4q, D5q,^ rq |`, cl: `<0.7 Eb6w% | rh Eb5e~ G5e~ Bb5e~ Eb6e~ | F6h C6h | Ab5e~ Bb5e~ C6e~ D6e~ F6q,^ rq |`, tb: `Eb2w^ | rh Bb2q, Eb2q, | F2h Ab2h | Bb2q, F2q, Bb1q,^ rq |`, st: `<0.6 [Eb4 G4 Bb4]w | [Eb4 G4 Bb4]w | [F4 Ab4 C5]w | [F4 Ab4 D5]h. rq |`, pno: `<0.75 [Eb2 Eb3 G3 Bb3 Eb4 G4]q,^ Bb4t Eb5t G5t Bb5t Eb6e rh | rw | [F4 Ab4 C5 Eb5]q,^ rq [F4 Ab4 C5]q, rq | [F4 Ab4 D5]q, [Ab4 D5 F5]q, [D5 F5 Bb5]q,^ rq |`, xy: `<0.5 Eb5t G5t Bb5t Eb6t G6e rq rh | rh Eb5e G5e Bb5e Eb6e | rw | F5e Ab5e Bb5e D6e F6q, rq |`, gl: `<0.5 Eb6h rh | rw | rw | rw |`, bass: `Eb2q Bb2q Eb2q Bb2q | Eb2q G2q Bb2q G2q | F2q C3q Ab2q F2q | Bb2q, F2q, Bb1q, rq |`, kit: `<0.8 crash:q hat:q kick:q hat:q | <0.6 kick:q snare:q kick:q snare:q | kick:q snare:q kick:q snare:q | snare:q snare:q crash:q snare:e snare:e |` } },
      street: { chords: CH1, play: { bass: TUNE.low1, kit: beat({ hat: 'x.xox.xo', kick: 'x...x...', tap: '..x...x. ..x...x. ..x...x. ..x..xx.' }), pno: stab([CHOP, '..x..xx.'], { at: 62, v: 0.42, n: 4 }), cl: TUNE.ask1, tp: `<0.5 Eb4q D4e~ Eb4e~ G4q Eb4q, | rw | F4q E4e~ F4e~ Ab4q F4q, | rw | G4q F#4e~ G4e~ B4q B4q | G4e A4e~ C5e G4e A4q A4q, | Bb4q.~ A4e G4q D4q, | C4h D4h |`, tb: TUNE.tell1, xy: `<0.5 rw | rh. Eb5e, G5e, | rw | rh. D5e, F5e, | Bb5q, A5e Bb5e Eb6q, D6q, | C6e D6e Eb6e C6e F6q, Eb6q, | rw | rq C6e A5e Bb5q, rq |`, st: pad({ at: 62, v: 0.32 }) } },
      /* in the dark */
      tunnel: { chords: 'Eo7 | Fo7 | Eo7 | Bb7', play: { tb: `<0.6 E2h Bb2h | F2h B2h | E2h Bb2h | F2q, Bb2q, rh |`, st: `<0.6 [E3 G3 Bb3 Db4]w | [F3 Ab3 B3 D4]w | [E3 G3 Bb3 Db4]w | [F3 Ab3 Bb3 D4]w |`, pno: `<0.36 rq E5e G5e Bb5e Db6e rq | rq F5e Ab5e B5e D6e rq | rq G5e Bb5e Db6e E6e rq | rq D5e F5e Ab5e Bb5e rq |`, bass: `E2q E2q E2q E2q | F2q F2q F2q F2q | E2q E2q E2q E2q | Bb2q Bb2q Bb2q Bb2q |`, kit: beat({ foot: 'o.o.o.o.', kick: 'o...o...' }), gl: `<0.4 E6h. rq | F6h. rq | G6h. rq | D6h. rq |` } },
      /* down through the boarding house, on tiptoe, with an anvil */
      rooms: { chords: 'Cm | Cm | Fm | G7 | Ab7 G7 | Cm', play: { bc: `<0.8 Eb3q, D3e, Eb3e, G3q,^ Eb3q, | rw | F3q, E3e, F3e, Ab3q,^ F3q, | rw | rw | rw |`, pz: `<0.8 rq G3q, rq G3q, | C3q. B2e, C3q, G2q, | rq Ab3q, rq Ab3q, | G2q. F#2e, G2q, D3q, | C4e, B3e, Bb3e, A3e, Ab3e, G3e, F#3e, F3e, | Eb3q, D3q, C3q,^ rq |`, bass: `C2q, rq G2q, rq | C2q, rh. | F2q, rq C3q, rq | G2q, rh. | Ab2q, rq G2q, rq | C2q, G2q, C2q, rq |`, kit: beat({ tap: '..x...x. ..x...xo ..x...x. ..x...xo xxxxxxxx x.x.x...' }), xy: `<0.5 rw | rh. G5e, Ab5e, | rw | rh. F5e, D5e, | C6e, B5e, Bb5e, A5e, Ab5e, G5e, F#5e, F5e, | Eb5q, D5q, C5q,^ rq |`, tp: `<0.5 rw | rw | rw | rw | C5w* | G4q, F4q, Eb4q,^ rq |` } },
      /* up the stairwell */
      stairs: { chords: 'Eb6 | F#o7 | Fm7 | Bb7', play: { cl: `<0.6 Bb3e~ C4e~ Eb4e~ F4e~ G4e~ A4e~ Bb4e~ C5e~ | A4e~ C5e~ Eb5e~ F#5e~ F5e~ Eb5e~ C5e~ A4e~ | C4e~ Eb4e~ F4e~ Ab4e~ C5e~ D5e~ Eb5e~ F5e~ | Ab5e~ Bb5e~ C6e~ D6e~ F6q,^ rq |`, xy: `<0.42 rh G5e Bb5e C6e Eb6e | rh Eb6e C6e A5e F#5e | rh Ab5e C6e Eb6e F6e | rh. Bb5q, |`, st: `<0.5 [Eb4 G4 C5]w | [Eb4 A4 C5]w | [Eb4 Ab4 C5]w | [F4 Ab4 D5]w |`, bass: `Eb2q G2q Bb2q C3q | F#2q A2q C3q Eb3q | F2q Ab2q C3q Eb3q | D3q Bb2q Ab2q F2q |`, pno: stab(['..x...x.'], { at: 62, v: 0.38 }), pz: `<0.5 Eb3q, rq Bb3q, rq | F#3q, rq C4q, rq | F3q, rq C4q, rq | Bb3q, rq rh |`, kit: beat({ tap: 'o.o.o.o. o.o.o.o. o.o.o.o. xoxoxxxx', swish: 'x.......' }) } },
      sea: { beats: 3, bpm: 138, swing: 0, chords: 'Eb | Eb | Eb | Eb6 | Fm7 | Fm7 | Bb7 | Bb7', play: { pno: waves(ROLL6, { at: 41, v: 0.46 }), bass: `Eb2h. | Bb1h. | Eb2h. | Bb1h. | F2h. | C2h. | Bb1h. | F2h. |`, cl: `G4q. F4q~ G4e~ | Bb4q.^ G4q. | rh. | rh. | Ab4q. G4q~ Ab4e~ | C5q.^ Ab4q. | rh. | rq. C5e~ D5e~ F5e |`, tb: `rh. | rh. | Eb3h+e~ D3e~ | Eb3q.^ Bb2q. | rh. | rh. | F3h+e~ E3e~ | F3q.^ D3q. |`, st: pad({ at: 62, v: 0.5, n: 4 }), kit: beat({ swish: 'x.....', tap: '...o.o' }), gl: `<0.34 rh. | rh. | rh. | rq. Eb6e Bb5e G5e | rh. | rh. | rh. | rq. D6e Bb5e F5e |`, tp: `<0.42 rh. | rh. | Bb4h. | G4h. | rh. | rh. | D5h. | Ab4h. |` } },
      soup: { swing: 0, chords: 'Eb | Eb | Fm7 | Bb7 | Eb G7 | Cm F7 | Bb Gm7 | F7 Bb7', play: { cl: `G5e F#5e G5e A5e Bb5e A5e Bb5e G5e, | rw | Ab5e G5e Ab5e B5e C6e B5e C6e Ab5e, | rw | Bb4e A4e Bb4e C5e Eb5e F5e Eb5e D5e | C5e D5e Eb5e C5e F5e G5e F5e Eb5e | D5e Eb5e D5e C5e Bb4e C5e Bb4e G4e | F4e G4e A4e C5e Bb4q, rq |`, tb: TUNE.tell1, xy: `<0.5 rw | rh Bb5e G5e Eb5q, | rw | rh Bb5e F5e D5q, | Bb5q, A5e Bb5e Eb6q, D6q, | C6e D6e Eb6e C6e F6q, Eb6q, | rw | rw |`, bass: TUNE.low1, pno: stab(['.x.x.x.x'], { at: 62, v: 0.36 }), kit: beat({ tap: '.x.x.x.x', kick: 'x...x...' }), tp: `<0.4 rw | rw | rw | rw | G4h F4h | Eb4h Eb4h | D4h D4h | C4h D4h |` } },
      stable: { beats: 3, bpm: 138, swing: 0, chords: 'Eb | Eb | Eb | Bb7 | Fm | Fm | Bb7 | Bb7', play: { rec: `<0.7 G4q F4e~ G4e~ Bb4q | G4h rq | Eb4q. D4e~ Eb4q | Bb4h rq | Ab4q G4e~ Ab4e~ C5q | Ab4h rq | F4q. E4e~ F4q | Bb4h rq |`, toy: `<0.55 [Eb4 Bb4]h rq | rq Eb5q G5q | [Eb4 G4]h rq | rq D5q F5q | [F4 C5]h rq | rq F5q Ab5q | [D4 Ab4]h rq | rq D5q F5q |`, bass: `Eb2h. | Bb2h. | Eb2h. | Bb2h. | F2h. | C3h. | Bb2h. | Bb2q Ab2q F2q |`, kit: beat({ block: 'x.. x.. x.. x.x', high: '.x. .x. .x. .x.', tri: 'x.. ... ... ...' }), pno: stab(['.xx'], { at: 60, v: 0.3 }), st: `<0.4 rh. | rh. | rh. | rh. | [F4 Ab4]h. | [F4 Ab4]h. | [F4 Ab4 D5]h. | [F4 Ab4 D5]h. |` } },
      /* the street again, and the ramp at the end of it */
      ramp: { chords: 'Eb | Eb | Fm7 | Bb7 | C7 | Fm | F7 | Bb7', play: { cl: `G4q F4e~ G4e~ Bb4q^ G4q, | rw | Ab4q G4e~ Ab4e~ C5q^ Ab4q, | rw | Bb4q A4e~ Bb4e~ E5q^ Bb4q, | C5q B4e~ C5e~ F5q^ C5q, | C5e~ D5e~ Eb5e~ F5e~ G5e~ A5e~ Bb5e~ C6e~ | D6e~ F6e~ Ab6q,^ rh |`, tp: `<0.5 Eb4q D4e~ Eb4e~ G4q Eb4q, | rw | F4q E4e~ F4e~ Ab4q F4q, | rw | <0.6 G4q F#4e~ G4e~ C5q G4q, | Ab4q G4e~ Ab4e~ C5q Ab4q, | <0.7 A4h C5h | D5q, F5q,^ rh |`, tb: `rw | Eb3q. D3e Eb3q^ Bb2q, | rw | F3q. E3e F3q^ Bb2q, | C3q, rq E2q, rq | F2q, rq C3q, rq | F2q, G2q, A2q, F2q, | Bb2q, Bb1q,^ rh |`, bass: `Eb2q rq Bb2q rq | Eb2q rq Bb2q G2q | F2q rq C3q rq | Bb2q rq F2q D2q | C2q E2q G2q Bb2q | F2q Ab2q C3q Ab2q | F2q G2q A2q C3q | Bb2q, Bb1q, rh |`, pno: stab([CHOP, '..x..xx.', CHOP, '..x..xx.', 'x.x.x.x.', 'x.x.x.x.', 'x.x.x.x.', 'x.x.....'], { at: 63, v: 0.46, n: 4 }), kit: all(beat({ hat: 'x.xox.xo x.xox.xo x.xox.xo x.xox.xo ........ ........ ........ ........', kick: 'x...x... x...x... x...x... x...x... x.x.x.x. x.x.x.x. x.x.x.x. x.......', tap: '..x...x. ..x...x. ..x...x. ..x..xx. ........ ........ ........ ........' }), beat({ snare: '................ ................ ................ ................ o.o.o.o.o.o.o.o. o.o.o.o.o.o.o.o. oooooooooooooooo xxxxX...........' })), xy: `<0.5 rw | rh. Eb5e, G5e, | rw | rh. D5e, F5e, | rw | rw | C5e D5e Eb5e F5e G5e A5e Bb5e C6e | D6e F6e Ab6q, rh |`, st: `<0.5 rw | rw | rw | rw | [G4 Bb4 E5]w | [Ab4 C5 F5]w | [A4 C5 F5]w | [Ab4 D5 F5]h rh |` } },
      /* nobody is holding on to anything */
      air: { chords: 'Bb7', play: {} },
      /* a very small tide */
      tide: { bpm: 120, swing: 0, chords: 'EbM7 | Cm7 | Fm7 | Bb7s', play: { box: `<0.5 G5q F5e G5e Bb5q G5q | Eb5q. D5e Eb5q Bb4q | Ab5q G5e Ab5e C6q Ab5q | F5h. rq |`, st: `<0.42 [Eb3 Bb3 D4 G4]w | [C3 Bb3 Eb4 G4]w | [F3 C4 Eb4 Ab4]w | [Bb2 Ab3 Eb4 F4]w |`, gl: `<0.24 rh. D6e Bb5e | rw | rh. C6e Ab5e | rw |` } },
      /* and home */
      home: { chords: CH3, play: { bass: TUNE.low3, kit: beat({ hat: RIDE, kick: 'x...x...', snare: '..x...x. ..x...x. ..x...x. ..x..xxx ..x...x. ..x...x. ..x...x. x.x.x...', crash: 'x....... ........ ........ ........ ........ ........ ........ x.......' }), pno: stab([CHOP, '..x..xx.', CHOP, '..x..xx.', CHOP, CHOP, CHOP, 'x.x.x...'], { at: 64, v: 0.48, n: 4 }), tp: TUNE.ask3, tb: TUNE.tell2, st: pad({ at: 66, v: 0.46, n: 4 }), tp2: `<0.6 Eb4q D4e~ Eb4e~ G4q Eb4q, | <0.45 G4q.~ F#4e~ G4q Eb4q, | <0.6 F4q E4e~ F4e~ Ab4q F4q, | <0.45 Ab4q.~ G4e~ Ab4q F4q, | <0.6 G4q F#4e~ G4e~ Bb4q Bb4q | C5q.~ C5e Ab4q F4q, | G4h Ab4q Ab4q | G4h. rq |`, cl: `<0.66 rh Eb5e~ G5e~ Bb5e~ G5e~ | Eb6q.~ D6e~ Eb6q Bb5q, | rh F5e~ Ab5e~ C6e~ Ab5e~ | F6q.~ E6e~ F6q D6q, | Eb6h~ Db6h | C6h~ Cb6h | Bb5e~ C6e~ Bb5e~ G5e~ Ab5q F5q | G5e~ Bb5e~ Eb6e~ G6e~ Eb6q,^ rq |`, xy: `<0.55 G5q, F5e G5e Bb5q, G5q, | Eb5q, D5e Eb5e Bb5q, rq | Ab5q, G5e Ab5e C6q, Ab5q, | F5q, E5e F5e Bb5q, rq | Bb5q, A5e Bb5e G6q, Eb6q, | F6q. Eb6e Cb6q, Ab5q, | Bb5e Eb6e G6e Eb6e C6q, D6q, | Eb6q, Bb5q, Eb6q,^ rq |` } },
      bow: { chords: 'Eb | Eb', play: { tp: `Eb5q,^ rq Bb4q, rq | <0.9 Eb5q,^ rh. |`, tp2: `<0.6 G4q,^ rq G4q, rq | <0.8 Bb4q,^ rh. |`, tb: `Eb2q,^ rq Bb2q, rq | <0.9 Eb2q,^ rh. |`, cl: `<0.6 G5q,^ rq D5e~ Eb5e~ F5e~ G5e~ | Eb6q,^ rh. |`, pno: `<0.7 [Eb3 G3 Bb3 Eb4 G4]q,^ rq [D4 Ab4]q, rq | <0.9 [Eb2 Bb2 Eb3 G3 Eb4 Bb4]q,^ rh. |`, bass: `Eb2q, rq Bb1q, rq | Eb2q, rh. |`, xy: `<0.6 Eb6q, rh. | Eb6q,^ rh. |`, kit: `<0.8 crash:q, rq snare:e snare:e snare:e snare:e | kick:q rh. |` } },
    },
    form: ['land', 'street', 'tunnel', 'rooms', 'stairs', 'sea', 'soup', 'stable', 'ramp', 'air', 'tide', 'home', 'bow'], from: 5, vamp: 'land',
  };

  /* ---- 8. eleven o'clock at night. There is one note in this key that nobody plays ---- */
  G.MUSIC.town = {
    bpm: 60, beats: 4, wet: 0.35, lp: 3600, level: 0.5, gain: 1.2,
    seats: { clock: ['kit', 0.5, 0.5], far: ['felt', 0.9, -0.3], box: ['box', 0.6, 0.25], st: ['strings', 0.45, 0, 0.3] },
    parts: {
      one: { chords: 'Eb', bars: 8, play: { clock: beat({ tick: 'x.x.', tock: '.x.x' }), far: `<0.36 rw | Bb3q Eb4h. | rw | rw | rw | rq C4q Bb3h | rw | rw |`, box: `<0.3 rw | rw | rw | Bb5h rh | rw | rw | rh. F5q | rw |`, st: `<0.4 rw | rw | rw | rw | [Eb3 Bb3]w~ | [Eb3 Bb3]w | rw | rw |` } },
      two: { chords: 'Eb', bars: 8, play: { clock: beat({ tick: 'x.x.', tock: '.x.x' }), far: `<0.34 rw | rh. Ab3q | F3q C4h. | rw | rw | rw | rh Bb3h | rw |`, box: `<0.3 rw | rw | rw | rw | rq Bb4q C5q D5q | rw | rw | rw |`, st: `<0.36 rw | rw | [Ab2 F3]w | rw | rw | rw | rw | rw |` } },
      three: { chords: 'Eb', bars: 8, play: { clock: beat({ tick: 'x.x.', tock: '.x.x' }), far: `<0.32 rw | [Eb3 Bb3]h. rq | rw | rw | rh Ab3q Bb3q | Eb4w | rw | rw |`, box: `<0.26 rw | rw | rh. Eb6q | rw | rw | rw | rw | rw |`, st: `<0.36 rw | rw | rw | rw | rw | [Eb3 Bb3]w~ | [Eb3 Bb3]w | rw |` } },
    },
    form: ['one', 'two', 'three'], from: 0,
  };

  /* ---- and home: the whole of it, both of them, twice, and once more for luck ---- */
  G.MUSIC.credits = {
    bpm: 160, beats: 4, swing: 0.55, level: 1, gain: 0.74, now: false,
    seats: { bass: ['bass', 1, 0.08], br: ['kit', 0.9, 0.05], pno: ['piano', 1, -0.35], cl: ['clarinet', 1, -0.22], tb: ['tuba', 1, 0.3], tp: ['trumpet', 0.9, 0.36], tp2: ['trumpet', 0.6, 0.42], st: ['strings', 0.7, 0], xy: ['xylo', 0.6, -0.5], gl: ['glock', 0.4, 0.45] },
    parts: {
      in: { chords: 'Eb6 | C7 | Fm7 | Bb7', play: { bass: `Eb2q rq Bb2q rq | C3q rq G2q rq | F2q rq C3q rq | Bb2q rq F2q D2q |`, pno: stab([GO, '..x..xx.'], { at: 62, v: 0.42 }), br: beat({ tap: '..x...x. ..x..ox.', swish: 'x...x...' }) } },
      a: { chords: CH1, play: { bass: TUNE.low1, br: beat({ tap: '..x...x. ..x...x. ..x...x. ..x..ox.', swish: 'x...x...' }), pno: stab([GO, '..x..xx.'], { at: 60, v: 0.38 }), cl: TUNE.ask1, tb: TUNE.tell1 } },
      a2: { chords: CH3, play: { bass: TUNE.low3, br: beat({ tap: '..x...x. ..x...x. ..x...x. ..x..ox.', swish: 'x...x...' }), pno: stab([GO, '..x..xx.'], { at: 60, v: 0.38 }), cl: TUNE.ask3, tb: TUNE.tell2, st: `<0.34 rw | rw | rw | rw | [G4 Bb4]h [G4 Db5]h | [Ab4 C5]h [Ab4 Cb5]h | [G4 Bb4]h [Ab4 D5]h | [G4 Bb4]h. rq |` } },
      /* he takes the middle, and she stays with him */
      b: { chords: CHB, play: { bass: `G2q rh. | G2q rh. | C3q rh. | C3q rh. | F2q rh. | F2q rh. | Bb2q rq F2q rq | Bb2q C3q D3q rq |`, br: beat({ tap: '..o...o.', swish: 'x...x...' }), pno: stab(['..x...x.'], { at: 64, v: 0.32 }), tb: `<0.75 B2h. C3q | D3h. B2q | Eb3h. D3q | C3h. rq | A2h. Bb2q | C3h. A2q | D3q~ C3q~ Bb2q~ Ab2q | rw |`, cl: `<0.5 rh D5e~ F5e~ G5e~ F5e~ | B4h rh | rh G5e~ Eb5e~ C5e~ Eb5e~ | G4h rh | rh C5e~ Eb5e~ F5e~ Eb5e~ | A4h rh | F4h Ab4h | Bb4e~ C5e~ D5e~ Eb5e~ F5q, rq |`, st: pad({ at: 62, v: 0.36, n: 3 }) } },
      /* together: hers on top, his underneath */
      both: { chords: CH3, play: { bass: TUNE.low3, br: beat({ tap: '..x...x. ..x...x. ..x...x. ..x..ox.', swish: 'x...x...' }), pno: stab([GO, '..x..xx.'], { at: 62, v: 0.4, n: 4 }), cl: `G4q F4e~ G4e~ Bb4q^ G4q, | <0.55 G5q.~ F#5e~ G5q Eb5q, | <0.7 Ab4q G4e~ Ab4e~ C5q^ Ab4q, | <0.55 Ab5q.~ G5e~ Ab5q F5q, | <0.72 Bb4q A4e~ Bb4e~ G5q^ Eb5q | F5q.~ Eb5e Cb5q Ab4q, | Bb4h C5q D5q | Eb5h. rq |`, tb: `<0.6 Eb3h Eb3q G2q, | <0.75 Eb3q. D3e Eb3q^ Bb2q, | <0.6 F3h F3q Ab2q, | <0.75 F3q. E3e F3q^ D3q, | <0.65 G3q F#3e~ G3e~ Bb3q G3q | Ab3q.~ Ab3e Ab3q F3q, | G3h Ab3q F3q | G3h. rq |`, st: pad({ at: 64, v: 0.36, n: 3 }), gl: `<0.3 rw | rh. Eb6e, G6e, | rw | rh. D6e, F6e, | rw | rw | rw | rq Bb6e, G6e, Eb6q, rq |` } },
      /* everybody */
      full: { chords: CH1, play: { bass: TUNE.low1, br: beat({ hat: 'x.xox.xo', tap: '..x...x. ..x...x. ..x...x. ..x..xx.', kick: 'x...x...' }), pno: stab([GO, '..x..xx.'], { at: 64, v: 0.46, n: 4 }), tp: TUNE.ask1, tp2: `<0.5 Eb4q D4e~ Eb4e~ G4q Eb4q, | rh. G4q, | F4q E4e~ F4e~ Ab4q F4q, | rh. F4q, | G4q F#4e~ G4e~ B4q B4q | G4e A4e~ C5e G4e A4q A4q, | Bb4q.~ A4e G4q D4q, | C4h D4h |`, tb: TUNE.tell1, cl: `<0.55 rh Eb5e~ G5e~ Bb5e~ G5e~ | Eb5q, rh. | rh F5e~ Ab5e~ C6e~ Ab5e~ | F5q, rh. | Bb5h~ B5h | C6h~ A5h | Bb5e~ C6e~ D6e~ Bb5e~ G5q D5q | C6e~ A5e~ F5e~ A5e~ Bb5q, rq |`, st: pad({ at: 64, v: 0.4, n: 4 }), xy: `<0.45 rw | rh. Eb5e, G5e, | rw | rh. D5e, F5e, | Bb5q, A5e Bb5e Eb6q, D6q, | C6e D6e Eb6e C6e F6q, Eb6q, | rw | rq C6e A5e Bb5q, rq |` } },
      full2: { chords: CH3, play: { bass: TUNE.low3, br: beat({ hat: 'x.xox.xo', tap: '..x...x. ..x...x. ..x...x. ..x..xx.', kick: 'x...x...' }), pno: stab([GO, '..x..xx.'], { at: 64, v: 0.46, n: 4 }), tp: TUNE.ask3, tp2: `<0.5 Eb4q D4e~ Eb4e~ G4q Eb4q, | rh. G4q, | F4q E4e~ F4e~ Ab4q F4q, | rh. F4q, | G4q F#4e~ G4e~ Bb4q Bb4q | C5q.~ C5e Ab4q F4q, | G4h Ab4q Ab4q | G4h. rq |`, tb: TUNE.tell2, cl: `<0.55 rh Eb5e~ G5e~ Bb5e~ G5e~ | Eb5q, rh. | rh F5e~ Ab5e~ C6e~ Ab5e~ | F5q, rh. | Eb6h~ Db6h | C6h~ Cb6h | Bb5e~ C6e~ Bb5e~ G5e~ Ab5q F5q | G5q, Bb5q, G5q, rq |`, st: pad({ at: 64, v: 0.4, n: 4 }), xy: `<0.45 rw | rh. Eb5e, G5e, | rw | rh. D5e, F5e, | Bb5q, A5e Bb5e G6q, Eb6q, | F6q. Eb6e Cb6q, Ab5q, | rw | rq Bb5e, G5e, Eb5q, rq |` } },
      /* call me a... call me a... */
      tag: { slow: 0.2, chords: 'Eb/Bb Bb7 | Cm Ab | Eb/Bb Bb7 | C7 F7 | Eb/Bb | Bb7', play: { cl: `Bb4h C5q D5q | Eb5h rh | Bb4h C5q D5q | E5h Eb5h | <0.8 Bb4w | C5h D5h |`, tb: `G3h Ab3q F3q | <0.75 rq C3q. B2e C3q | <0.65 G3h Ab3q F3q | <0.75 rq C3q F3q Eb3q | <0.7 G3w | Ab3h F3h |`, tp: `<0.45 rw | rh Ab4h | rw | Bb4h A4h | <0.6 G4w | Ab4h Ab4h |`, st: `<0.45 rw | [Eb4 G4 C5]h [Eb4 Ab4 C5]h | rw | [E4 G4 C5]h [Eb4 A4 C5]h | [Eb4 G4 Bb4]w | [D4 F4 Ab4]w |`, bass: `Bb2q rq Bb2q rq | C3q rq Ab2q rq | Bb2q rq Bb2q rq | C3q rq F2q rq | Bb2h Bb2h | Bb1h Bb1h |`, pno: stab([GO, GO, GO, GO, 'x-------', 'x---x---'], { at: 62, v: 0.4, n: 4 }), br: `tap:q* tap:q tap:q* tap:q | tap:q* tap:q tap:q* tap:q | tap:q* tap:q tap:q* tap:q | tap:q* tap:q tap:q* tap:q | swish:w | <0.24 snare:s snare:s snare:s snare:s <0.3 snare:s snare:s snare:s snare:s <0.4 snare:s snare:s snare:s snare:s <0.5 snare:s snare:s snare:s snare:s |` } },
      /* ...taxi */
      end: { bpm: 110, swing: 0, chords: 'Eb | Eb | Eb | Eb', play: { cl: `Eb5w~ | Eb5h rh | rw | rw |`, tb: `Eb3w | rh Bb2q, Eb2q, | rw | rw |`, tp: `<0.5 Bb4w | rw | rw | rw |`, tp2: `<0.5 G4w | rw | rw | rw |`, st: `<0.55 [Eb4 G4 Bb4]w~ | [Eb4 G4 Bb4]h rh | rw | rw |`, pno: `<0.6 [Eb2 Bb2 Eb3 G3 Bb3 Eb4 G4]w& | rh. <0.45 [Eb3 G3 Bb3]q, | rw | rw |`, gl: `<0.4 rh G5e Bb5e Eb6e G6e | rw | rw | rw |`, bass: `Eb2w | rh Bb2q, Eb2q, | rw | rw |`, br: `<0.6 crash:w | rh. tap:q | rw | rw |` } },
      /* the quick way home, from wherever they are when everybody has gone */
      bye: { bpm: 138, swing: 0, chords: 'Eb/Bb Bb7 | Eb | Eb', play: { cl: `Bb4h C5q D5q | Eb5h. rq | rw |`, tb: `G3h Ab3q F3q | Eb3h Bb2q, Eb2q, | rw |`, tp: `<0.6 rw | Bb4h. rq | rw |`, tp2: `<0.5 rw | G4h. rq | rw |`, st: `<0.5 [Eb4 G4 Bb4]h [D4 F4 Ab4]h | [Eb4 G4 Bb4]h. rq | rw |`, pno: `<0.45 [Bb3 Eb4 G4]q, rq [Bb3 D4 F4 Ab4]q, rq | <0.6 [Eb2 Bb2 Eb3 G3 Bb3 Eb4 G4]h& rq <0.45 [Eb3 G3 Bb3]q, | rw |`, gl: `<0.35 rw | rq G5e Bb5e Eb6q rq | rw |`, bass: `Bb2h Bb1h | Eb2h Bb2q, Eb2q, | rw |`, br: `<0.3 snare:e snare:e <0.36 snare:e snare:e <0.42 snare:s snare:s snare:s snare:s <0.5 snare:s snare:s snare:s snare:s | <0.55 crash:h rq tap:q | rw |` } },
    },
    form: ['in', 'a', 'a2', 'b', 'both', 'full', 'full2', 'b', 'both', 'tag', 'end', 'bye'], from: 0, to: 11, vamp: 'in',
  };

  G.readScore = readScore; G.TUNE = TUNE; G.score = { line, chart, shape, wrong, readAll() { read.clear(); wrong.length = 0; for (const n in G.MUSIC) readScore(n); return wrong; } };
})(globalThis.G = globalThis.G || {});
