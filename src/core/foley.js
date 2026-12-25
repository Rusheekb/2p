/* foley.js: the props table, and the man who stands at it with a script.
   Every noise is an honest fake: coconuts are coconuts, thunder is a sheet of tin, and the rain is dried peas.
   G.PROPS   one-off noises, by name: G.audio.sfx('honk', { who, pan, gain, pitch })
   G.BEDS    noises that go on: G.audio.loop('rain', 0.4)
   G.foley   once a tick, turns what happened on the stage into sound.
   A scene can ask for sound without touching this file. It emits an event, and the kind of the event is the cue:
     sfx { name }   loop { name, level }   music { name, level, fade, speed, part, then, now }   level { level }   vamp { on }   stopdead
     beeps   engaged { on, phase, beep, gap }   tone { n }   phone { on }   muffle { level }   laugh, clap { size }
     cough gasp ahh ooh latelaugh   drumroll, and then rimshot
   d.sfx(name, o) will do for any of them, and for the beds too: d.sfx('rain', { on: true }), d.sfx('rain', { on: false }).
   A scene can also say `beds: { rain: 0.4 }`, `level: 0.6` and `speed: 1.2` in its definition.
   Any other event whose kind is the name of a noise makes that noise. */
(function (G) {
  'use strict';
  if (!G.bench) { G.PROPS = {}; G.BEDS = {}; G.prop = () => null; G.foley = () => {}; return; }          // no pit, no noise
  const { TAU, clamp, lerp } = G.util, { ring, sieve, strain, puff, throat, jaw, level, laugher } = G.bench;
  const P = G.PROPS = {}, B = G.BEDS = {}, own = (t, k) => (Object.prototype.hasOwnProperty.call(t, k) ? t[k] : null);

  /* ---- small noises that the others are made of ----
     h is a pair of hands (see audio.js). at is in seconds, v is how hard. */
  const cloth = (h, at, len, v, f0, f1, q) => h.air({ f: [[at, f0], [at + len, f1]], q: q || 0.6, a: [[at, 0], [at + len * 0.35, v], [at + len, 0]] });
  const with_ = (at, v, o) => Object.assign({ at, gain: v }, o);
  /* something hollow, tapped */
  const tok = (h, f, T, at, v, o) => h.hit(`tok/${f}/${T}`, T * 2 + 0.06, (d, sr, r) => { ring(d, sr, [[f, 1, T], [f * 2.27, 0.35, T * 0.5], [f * 3.9, 0.14, T * 0.3]]); puff(d, sr, r, { f: f * 2.6, q: 0.8, long: 0.007, a: 0.4 }); }, with_(at, v, o));
  /* something small and metal, tapped */
  const ting = (h, f, T, at, v, o) => h.hit(`ting/${f}/${T}`, T * 1.2 + 0.05, (d, sr) => ring(d, sr, [[f, 1, T], [f * 1.003, 0.3, T * 0.9], [f * 2.74, 0.3, T * 0.4], [f * 5.2, 0.13, T * 0.2], [f * 8.4, 0.04, T * 0.1]]), with_(at, v, o));
  /* something heavy, put down */
  const thud = (h, f, T, at, v, o) => h.hit(`thud/${f}/${T}`, T * 1.6 + 0.08, (d, sr, r) => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += TAU * f * (1 + 1.2 * Math.exp(-t / 0.013)) / sr; d[i] = (Math.sin(ph) + 0.25 * Math.sin(ph * 2.1)) * Math.exp(-t * 6 / T); } puff(d, sr, r, { type: 'lp', f: f * 7, long: 0.035, a: 0.6 }); }, with_(at, v, o));
  /* a wheel with teeth. It can wind up as it goes. */
  const ratchet = (h, at, len, rate, f, v, up, o) => h.hit(`ratchet/${len}/${rate}/${f}/${up || 1}`, len + 0.06, (d, sr, r) => { let t = 0.002; while (t < len) { const k = lerp(1, up || 1, t / len); ring(d, sr, [[f * k, 1, 0.014], [f * 2.3 * k, 0.6, 0.009], [f * 4.1, 0.25, 0.006]], t); puff(d, sr, r, { at: t, f: f * 3, long: 0.004, a: 0.6 }); t += r.range(0.93, 1.07) / (rate * (0.8 + 0.4 * t / len)); } }, with_(at, v, o));
  /* a slide whistle: nearly a plain note, some breath, and a wobble when he runs out of slide */
  function slide(h, f, v, o) {
    o = o || {}; const t0 = f[0][0], end = f[f.length - 1][0], a = o.a || [[t0, 0], [t0 + 0.025, v], [end - 0.06, v * 0.8], [end, 0]];
    h.glide({ wave: 'whistle', f, a, vib: [6.5, o.wob === undefined ? 26 : o.wob], lp: 5200 }); h.air({ f: f.map(([t, x]) => [t, x * 1.6]), q: 1.6, a: a.map(([t, x]) => [t, x * 0.45]) });
  }
  /* a crate of broken crockery */
  const crocks = (d, sr, r, n, spread, lo) => { for (let i = 0; i < n; i++) { const at = 0.002 + (i ? spread * Math.pow(r.next(), 1.9) : 0), f = lo * Math.pow(3.2, r.next()), T = r.range(0.04, 0.2), a = (1 - at / spread * 0.75) * r.range(0.3, 1); ring(d, sr, [[f, a, T], [f * r.range(1.42, 1.7), a * 0.6, T * 0.7], [f * r.range(2.3, 2.9), a * 0.3, T * 0.4]], at); puff(d, sr, r, { at, f: 3600, q: 0.6, long: 0.012, a: a * 0.5 }); } };
  /* a hinge: lots of tiny sticks and slips */
  const hinge = (d, sr, r, f0, f1, len, modes, bend) => { let t = 0.01; while (t < len) { const u = t / len; ring(d, sr, modes.map(([f, a, T]) => [f * (1 + (bend || 0.12) * u), a * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.04)), 0.7) * r.range(0.6, 1), T]), t); t += r.range(0.88, 1.12) / (lerp(f0, f1, u) * (1 + 0.2 * Math.sin(u * 8))); } };
  /* a bubble */
  const blip = (d, sr, at, f, a, T) => { let ph = 0; const from = Math.floor(at * sr), n = Math.floor((T || 0.07) * sr); for (let i = 0; i < n && from + i < d.length; i++) { const u = i / n; ph += TAU * f * (1 + 1.5 * u * u) / sr; d[from + i] += a * Math.sin(ph) * Math.pow(1 - u, 1.4) * Math.min(1, i / 40); } };
  /* wobble between two values: a line of points for a throat to read */
  const wob = (t0, t1, rate, lo, hi) => { const out = []; for (let i = 0, n = Math.round((t1 - t0) * rate * 2); i <= n; i++) out.push([lerp(t0, t1, i / n), i % 2 ? lo : hi]); return out; };
  /* one putt of a small engine */
  const putt = (h, at, v, rate) => h.hit('putt', 0.13, (d, sr, r) => { ring(d, sr, [[74, 1, 0.09], [151, 0.6, 0.06], [310, 0.25, 0.03]]); puff(d, sr, r, { f: 260, q: 0.7, long: 0.05, a: 0.9 }); puff(d, sr, r, { f: 1500, q: 0.9, long: 0.01, a: 0.12 }); }, with_(at, v, { rate: rate || 1 }));
  /* a piece of iron finding its place; a word card on bare boards; curtain rings; a door; a bakelite handset */
  const CLUNK = (d, sr, r) => { ring(d, sr, [[196, 0.8, 0.09], [467, 0.8, 0.07], [1130, 0.55, 0.05], [2240, 0.3, 0.03]]); puff(d, sr, r, { f: 1700, long: 0.01, a: 0.8 }); }, clunk = (h, at, v, rate) => h.hit('clunk', 0.22, CLUNK, { at, gain: v, rate: rate || 1 });
  const SLAB = (d, sr, r) => { ring(d, sr, [[96, 0.7, 0.09], [312, 1, 0.075], [741, 0.75, 0.05], [1290, 0.45, 0.035], [2140, 0.25, 0.02]]); puff(d, sr, r, { f: 2600, q: 0.6, long: 0.014, a: 0.8 }); }, slab = (h, at, v, rate) => h.hit('slab', 0.3, SLAB, { at, gain: v, rate: rate || 1 });
  const RINGS = (d, sr, r) => { for (let i = 0; i < 16; i++) { const f = r.range(2300, 4300), at = 0.05 + 1.1 * i / 16 + r.range(-0.02, 0.02); ring(d, sr, [[f, 0.4, 0.05], [f * 1.7, 0.2, 0.03]], at); } hinge(d, sr, r, 26, 40, 1.1, [[880, 0.2, 0.02], [1720, 0.1, 0.014]]); };
  const LATCH = (d, sr, r) => { ring(d, sr, [[1420, 0.6, 0.022], [2700, 0.4, 0.014]]); ring(d, sr, [[1180, 0.7, 0.025], [2300, 0.4, 0.016]], 0.05); puff(d, sr, r, { f: 2500, long: 0.006, a: 0.5 }); }, latch = (h, at, v, rate) => h.hit('latch', 0.12, LATCH, { at, gain: v, rate: rate || 1 });
  const SLAM = (d, sr, r) => { ring(d, sr, [[82, 1, 0.15], [165, 0.8, 0.11], [348, 0.45, 0.07], [760, 0.2, 0.04]]); puff(d, sr, r, { type: 'lp', f: 900, long: 0.05, a: 0.9 }); }, slam = (h, at, v, rate) => h.hit('slam', 0.4, SLAM, { at, gain: v, rate: rate || 1 });
  const SHELL = (d, sr, r) => { ring(d, sr, [[410, 0.8, 0.05], [930, 0.7, 0.035], [1760, 0.4, 0.02]]); puff(d, sr, r, { f: 1500, q: 0.6, long: 0.012, a: 0.7 }); }, shell = (h, at, v, rate) => h.hit('shell', 0.14, SHELL, { at, gain: v, rate: rate || 1 });
  /* the sawing-a-saw noise that means the moon */
  const saw = (h, f, a, v) => { h.glide({ wave: 'sine', f, a: a.map(([t, x]) => [t, x * v]), vib: [5.6, 32] }); h.glide({ wave: 'sine', f: f.map(([t, x]) => [t, x * 2.01]), a: a.map(([t, x]) => [t, x * v * 0.12]), vib: [5.6, 32] }); };

  /* ---- walking about ---- */
  /* Card shoes on painted boards. */
  P.step = (h, o) => {
    const on = o.on || '', foot = o.foot ? 1 : 0.955;
    if (on === 'velvet') { h.hit('step/soft', 0.09, (d, sr, r) => puff(d, sr, r, { type: 'lp', f: 480, long: 0.05, a: 1, rise: 0.004 }), { gain: 0.22, rate: foot }); return; }
    if (on === 'iron' || on === 'grate') ting(h, 930, 0.05, 0, 0.05, { rate: foot * (h.big ? 0.8 : 1.15) });
    const k = Math.floor(h.r.next() * 3); h.hit(`step/${h.big ? 'g' : 'e'}${k}`, 0.09, (d, sr, r) => { const f = h.big ? 205 : 330; ring(d, sr, [[f * r.range(0.95, 1.05), 1, 0.03], [f * 2.4, 0.5, 0.02], [f * 4.6, 0.25, 0.012]]); puff(d, sr, r, { f: h.big ? 900 : 1500, q: 0.6, long: 0.018, a: 0.9, rise: 0.0012 }); }, { gain: h.big ? 0.2 : 0.15, rate: foot, lp: on === 'brick' ? 1500 : 3400 });
  };
  P.jump = h => { cloth(h, 0, 0.1, h.big ? 0.13 : 0.1, h.big ? 500 : 800, h.big ? 1500 : 2600); if (!h.big) h.note('pizz', 70, 0, 0.06, 0.13); else h.note('pizz', 51, 0, 0.08, 0.16); };
  P.land = (h, o) => {
    const v = clamp((o.v === undefined ? 5 : o.v) / 9, 0.12, 1); P.step(h, { on: o.on, foot: 1 }); if (o.on !== 'velvet') P.step({ hit: (a, b, c, x) => h.hit(a, b, c, Object.assign({}, x, { at: 0.035 })), big: h.big, r: h.r }, { foot: 0 });
    if (v > 0.3) thud(h, h.big ? 84 : 122, 0.12, 0, (h.big ? 0.5 : 0.28) * v);
  };
  P.bow = h => { cloth(h, 0, 0.24, 0.09, 1500, 600); cloth(h, 0.3, 0.22, 0.05, 700, 1700); };
  P.bonk = h => { tok(h, h.big ? 330 : 495, 0.075, 0, 0.5); tok(h, h.big ? 247 : 370, 0.06, 0.07, 0.16); };
  P.bump = (h, o) => {
    const v = clamp((o.v === undefined ? 4 : o.v) / 6, 0.3, 1);
    if (o.shape === 'TAXI' || !o.shape) { thud(h, h.big ? 78 : 150, 0.13, 0, (h.big ? 0.6 : 0.34) * v); h.hit(h.big ? 'bumper' : 'bumper/toy', 0.42, (d, sr, r) => { const k = h.big ? 1 : 2.1; for (let i = 0; i < 9; i++) { const at = 0.004 + 0.3 * Math.pow(r.next(), 1.6); ring(d, sr, [[r.range(420, 900) * k, 0.5 * (1 - at * 2.4), 0.06], [r.range(1200, 2300) * k, 0.3 * (1 - at * 2.4), 0.04]], at); } }, { gain: 0.2 * v }); } else thud(h, 110, 0.12, 0, 0.45 * v);
  };
  P.launch = h => { slide(h, h.big ? [[0, 420], [0.36, 1180]] : [[0, 800], [0.3, 1900]], 0.13); cloth(h, 0.05, 0.34, 0.14, 600, 2400); };
  P.flat = h => { h.hit('splat', 0.3, (d, sr, r) => { puff(d, sr, r, { type: 'lp', f: 900, long: 0.09, a: 1 }); puff(d, sr, r, { f: 1700, q: 0.6, long: 0.05, a: 0.7 }); for (let i = 0; i < 7; i++) ring(d, sr, [[190 - i * 9, 0.4 * (1 - i / 9), 0.02], [430 - i * 14, 0.25, 0.014]], 0.03 + i * 0.022); }, { gain: 0.42 }); h.glide({ wave: 'reed', f: [[0.03, h.big ? 300 : 460], [0.42, h.big ? 96 : 150]], a: [[0.03, 0], [0.06, 0.16], [0.3, 0.1], [0.44, 0]], lp: 1400 }); };
  P.unflat = h => { P.pop(h); slide(h, [[0.02, 420], [0.2, h.big ? 900 : 1300]], 0.13, { wob: 0 }); cloth(h, 0.02, 0.16, 0.12, 900, 3000); };
  /* Down the hole. What is at the bottom varies. */
  P.fall = (h, o) => {
    const why = String(o.why || 'trap').toLowerCase(), top = (h.big ? 1250 : 1720) * h.r.range(0.94, 1.06), wet = /sea|water|wet|swim|splash|drown/.test(why) || (o.wet && why === 'trap'), n = h.r.int(0, 5);
    if (o.bare) { h.far(0.4); cloth(h, 0, 0.6, 0.2, 1500, 300, 0.7); thud(h, h.big ? 66 : 92, 0.2, 0.62, 0.3, { lp: 700 }); return; }          // the man with the slide whistle has gone home
    if (/china|crock|plate|cup|glass/.test(why)) { P.smash(h); return; }
    if (wet) { slide(h, [[0, top], [0.05, top * 1.03], [0.4, top * 0.42]], 0.18); P.splash(h, { at: 0.4 }); return; }
    /* sent back to start again, by somebody in slippers */
    if (why !== 'trap' && !/pit|hole|drop|fell|gap/.test(why)) { P.whoosh(h); slide(h, [[0.05, top * 0.9], [0.5, top * 0.3]], 0.15); thud(h, h.big ? 74 : 104, 0.14, 0.52, 0.3, { lp: 900 }); return; }
    if (why === 'trap') P.trap(h, { soft: true }); slide(h, [[0.04, top], [0.16, top * 1.04], [0.86, top * 0.21]], 0.2); thud(h, h.big ? 66 : 92, 0.2, 0.92, 0.34, { lp: 900 });
    if (n === 0) h.hit('below/cups', 0.9, (d, sr, r) => crocks(d, sr, r, 9, 0.6, 1500), { at: 0.98, gain: 0.1, lp: 3000 }); else if (n === 1) P.boing(h, { at: 0.98, v: 0.35 }); else if (n === 2) ting(h, 1480, 0.5, 1.06, 0.06); else if (n === 3) h.hit('below/pans', 0.8, (d, sr, r) => { for (let i = 0; i < 5; i++) ring(d, sr, [[r.range(300, 800), 0.7, 0.12], [r.range(1000, 2100), 0.4, 0.08]], 0.02 + i * 0.1 * r.range(0.6, 1.3)); }, { at: 1, gain: 0.1, lp: 2400 });
  };
  P.back = h => { slide(h, [[0, h.big ? 360 : 520], [0.24, h.big ? 1050 : 1500]], 0.15, { wob: 0 }); P.pop(h, { at: 0.23 }); P.trap(h, { soft: true, at: 0.25 }); };
  /* They thought you meant it. */
  P.cover = h => { [[75, 0], [79, 0.07], [82, 0.14], [87, 0.22]].forEach(([n, at]) => h.note('xylo', n, at, 0.2, 0.5)); h.drum('tri', 0.22, 0.6); h.drum('snare', 0.02, 0.36); h.drum('snare', 0.12, 0.46, { rate: 0.8 }); h.drum('kick', 0.24, 0.5); h.drum('crash', 0.24, 0.5, { len: 0.14, off: 0.05 }); };

  /* ---- words ---- */
  /* The word leaves: a card off the thumb, and the first breath of a note. */
  P.call = h => { cloth(h, 0, 0.1, 0.13, 1500, 4600); if (h.big) h.note('tuba', 46, 0, 0.07, 0.3, { to: 50 }); else h.note('clarinet', 70, 0, 0.06, 0.32, { to: 74 }); };
  P.release = h => { cloth(h, 0, 0.13, 0.13, 3600, 900); h.hit('drop', 0.1, (d, sr, r) => { puff(d, sr, r, { f: 1300, q: 0.7, long: 0.03, a: 1, rise: 0.002 }); ring(d, sr, [[240, 0.6, 0.04], [520, 0.3, 0.03]]); }, { at: 0.07, gain: 0.16 }); };
  P.lost = (h, o) => P.release(h, o);
  /* An instrument with nobody blowing it: only the pads. */
  P.dots = h => { for (let i = 0; i < 3; i++) { tok(h, h.big ? 410 : 690, 0.022, i * 0.15, 0.16 - i * 0.03, { lp: 1900 }); h.air({ f: [[i * 0.15, h.big ? 500 : 900], [i * 0.15 + 0.07, h.big ? 460 : 820]], q: 1.2, a: [[i * 0.15, 0], [i * 0.15 + 0.015, 0.035], [i * 0.15 + 0.07, 0]] }); } };
  P.noroom = h => { h.hit('rubber/' + (h.big ? 1 : 2), 0.34, (d, sr, r) => hinge(d, sr, r, h.big ? 60 : 95, h.big ? 130 : 190, 0.28, [[h.big ? 420 : 640, 1, 0.02], [h.big ? 910 : 1350, 0.4, 0.012]], 0.5), { gain: 0.2 }); tok(h, h.big ? 262 : 392 * 1.5, 0.05, 0.29, 0.22); };
  P.stuck = h => { for (let i = 0; i < 4; i++) tok(h, (h.big ? 290 : 470) * (i % 2 ? 1.12 : 1), 0.03, i * 0.055, 0.26 - i * 0.03); };
  /* Velvet has eaten the word. */
  P.hush = h => { h.air({ type: 'lowpass', f: [[0, 900], [0.28, 130]], a: [[0, 0], [0.03, 0.4], [0.3, 0]] }); };
  P.clack = (h, o) => {
    h.far(0.5); if (typeof o.n === 'number') { slab(h, 0, 0.6 * clamp(o.n / 8, 0.12, 1), 1 + 0.12 * (1 - clamp(o.n / 8, 0, 1))); return; }          // somebody else is counting the bounces
    slab(h, 0, 0.6); slab(h, 0.15, 0.22, 1.06); slab(h, 0.225, 0.09, 1.1); slab(h, 0.262, 0.04, 1.12);
  };
  /* A word that has gone off. It gets as far as the teeth. */
  P.dud = h => { h.far(0.4); h.air({ f: [[0, h.big ? 900 : 1500], [0.34, h.big ? 420 : 700]], q: 1, a: [[0, 0], [0.03, 0.16], [0.36, 0]] }); if (h.big) h.note('tuba', 46, 0.02, 0.26, 0.3, { to: 39, when: 0.2 }); else h.note('clarinet', 70, 0.02, 0.26, 0.26, { to: 63, when: 0.2 }); };

  /* what each word does when it arrives */
  const dress = (h, v) => cloth(h, 0, h.big ? 0.17 : 0.12, v === undefined ? 0.13 : v, h.big ? 700 : 1100, h.big ? 2600 : 3800);
  const TURN = {
    /* a starting handle, and the last two notes of CALL me a TAX-i */
    TAXI: h => { if (h.big) { ratchet(h, 0, 0.12, 60, 620, 0.2, 1.3); putt(h, 0.1, 0.4); putt(h, 0.2, 0.32, 1.06); putt(h, 0.28, 0.25, 1.12); h.note('tuba', 46, 0.08, 0.09, 0.62); h.note('tuba', 43, 0.21, 0.12, 0.55); } else { ratchet(h, 0, 0.2, 70, 1650, 0.13, 1.5); h.note('toy', 82, 0.08, 0.2, 0.5); h.note('toy', 79, 0.2, 0.2, 0.46); } },
    LAMP: h => { if (h.big) { ratchet(h, 0, 0.24, 55, 560, 0.26, 2.1); h.air({ type: 'lowpass', f: [[0.24, 700], [0.42, 200]], a: [[0.24, 0], [0.26, 0.42], [0.42, 0]] }); ting(h, 1865, 0.5, 0.26, 0.14); } else { tok(h, 2300, 0.014, 0, 0.32); tok(h, 1900, 0.014, 0.07, 0.32); ting(h, 3520, 0.4, 0.08, 0.13); } dress(h, 0.1); },
    ANVIL: h => { dress(h, 0.08); if (h.big) { h.hit('ingot', 0.34, (d, sr, r) => { ring(d, sr, [[233, 0.6, 0.2], [517, 1, 0.16], [1190, 0.7, 0.12], [2480, 0.45, 0.08], [3900, 0.2, 0.05]]); puff(d, sr, r, { f: 3000, long: 0.008, a: 0.6 }); }, { gain: 0.24 }); h.hit('ingot', 0.34, () => {}, { at: 0.13, gain: 0.14, rate: 1.19 }); thud(h, 58, 0.2, 0, 0.42); } else { ting(h, 2349, 0.3, 0, 0.14); ting(h, 2349, 0.22, 0.1, 0.08, { rate: 1.19 }); } },
    FEATHER: h => { if (h.big) { [63, 67, 70, 72, 75, 79].forEach((n, i) => h.note('pizz', n, i * 0.045, 0.3, 0.26 - i * 0.02)); P.flutter(h); } else { [94, 91, 87, 82].forEach((n, i) => h.note('box', n, i * 0.09, 0.5, 0.24 - i * 0.03)); cloth(h, 0, 0.3, 0.05, 3000, 1400); } },
    /* a musical saw, if you like that sort of thing */
    MOON: h => { const k = h.big ? 1 : 2; saw(h, [[0, 233 * k], [0.14, 311.1 * k], [0.36, 466.2 * k], [0.95, 466.2 * k]], [[0, 0], [0.09, 0.7], [0.4, 1], [0.7, 0.6], [1, 0]], h.big ? 0.2 : 0.1); if (h.big) h.note('strings', 55, 0.05, 0.5, 0.18); },
    SOUP: h => { P.gloop(h); ting(h, 1568, 0.25, 0.17, 0.07); },
    CANDLE: h => { P.match(h); h.note('box', 87, 0.24, 0.6, 0.2); },
    SPECIAL: h => { P.wobble(h); h.hit('plate', 0.3, (d, sr) => { for (let i = 0; i < 8; i++) ring(d, sr, [[2050, 0.6, 0.04], [3390, 0.4, 0.03]], 0.002 + 0.2 * (1 - Math.pow(0.8, i))); }, { at: 0.12, gain: 0.07 }); },
    SHEEP: h => P.baa(h), STAR: h => P.twinkle(h),
    FRONT: h => { P.clop(h, { at: 0 }); P.clop(h, { at: 0.11, up: 1 }); h.note('bassoon', 58, 0.05, 0.1, 0.4, { to: 63 }); },
    BACK: h => { P.clop(h, { at: 0 }); P.clop(h, { at: 0.11, up: 1 }); h.note('tuba', 39, 0.08, 0.16, 0.5, { to: 37 }); },
    /* hinges, a wooden jaw, and somebody else's voice */
    DUMMY: h => { h.far(0.12); for (let i = 0; i < 4; i++) tok(h, 610 - i * 30, 0.035, i * 0.075, 0.34); h.hit('jaw', 0.3, (d, sr, r) => hinge(d, sr, r, 38, 70, 0.26, [[720, 1, 0.02], [1610, 0.5, 0.012]]), { at: 0.28, gain: 0.12 }); h.note('bassoon', 55, 0.02, 0.32, 0.34, { to: 48, when: 0.2 }); },
    /* The one that was lost. Only a breath, and the ground letting go: the rest is in P.peel and P.unveil. */
    FLYING: h => { h.far(0.4); cloth(h, 0, 0.5, 0.07, 500, 1500); h.note('strings', 56, 0.05, 0.75, 0.2, { swell: true, on: 0.4, off: 0.25 }); h.note('strings', 60, 0.05, 0.75, 0.18, { swell: true, on: 0.4, off: 0.25 }); },
  };
  /* the closing jokes: a setting up, and a knocking down */
  const JOKE = {
    ROAD: h => P.flop(h), CHICKEN: h => P.cluck(h), BIRD: h => P.tweet(h), WORM: h => P.squelch(h), CANNON: h => { P.creak(h, { v: 0.5 }); h.air({ type: 'highpass', f: [[0.2, 3500], [0.7, 5200]], a: [[0.2, 0], [0.26, 0.06], [0.7, 0]] }); }, BALL: h => P.boom(h),
    DEER: h => { P.clop(h, { at: 0 }); P.clop(h, { at: 0.12, up: 1 }); h.note('strings', 72, 0.05, 0.3, 0.2); h.note('strings', 68, 0.05, 0.3, 0.16); }, MAT: h => P.flop(h), CAT: h => P.miaow(h), PYJAMAS: h => { cloth(h, 0, 0.3, 0.12, 700, 1700); [82, 79, 75].forEach((n, i) => h.note('toy', n, i * 0.09, 0.2, 0.34)); },
    COUCH: h => { P.boing(h, { v: 0.6 }); P.boing(h, { at: 0.13, v: 0.4, up: 4 }); }, POTATO: h => { thud(h, 130, 0.09, 0, 0.5); thud(h, 146, 0.07, 0.12, 0.3); thud(h, 160, 0.05, 0.2, 0.18); }, MOUSE: h => P.squeak(h), CHEESE: h => { P.squelch(h); thud(h, 96, 0.12, 0.04, 0.4); },
    BLANKET: h => { P.slap(h); P.splash(h, { small: true, at: 0.05 }); }, DRIP: h => P.drip(h), DOOR: h => P.creak(h), JAR: h => { ting(h, 1760, 0.3, 0, 0.16); P.pop(h, { at: 0.1 }); }, FISH: h => { P.gloop(h); P.slap(h, { at: 0.2, v: 0.6 }); }, POND: h => P.plop(h),
    STORM: h => P.thunder(h, { short: true }), TEACUP: h => P.china(h), SHIP: h => P.foghorn(h, { short: true }), MUG: h => { tok(h, 880, 0.06, 0, 0.3); P.china(h, { at: 0.08, v: 0.6 }); }, BISCUIT: h => P.crunch(h), TUREEN: h => { P.china(h); P.gloop(h, { at: 0.12 }); },
    FLY: h => P.buzz(h), KETTLE: h => P.kettle(h), POT: h => P.pan(h), HAM: h => { P.slap(h); P.oink(h, { at: 0.12 }); }, EGG: h => { P.crackle(h); P.cheep(h, { at: 0.16 }); }, DISH: h => { ting(h, 1175, 0.6, 0, 0.16); h.hit('spun', 0.5, (d, sr) => { for (let i = 0, t = 0.002; t < 0.42; i++, t += 0.075 * Math.pow(0.86, i)) ring(d, sr, [[2100, 0.5, 0.03], [3650, 0.3, 0.02]], t); }, { at: 0.08, gain: 0.1 }); },
    SPOON: h => P.spoons(h),
  };
  P.turn = (h, o) => {
    const w = String(o.word || '').toUpperCase(), t = own(TURN, w) || (/^(THE )?FLYING/.test(w) ? TURN.FLYING : null); if (t) { t(h); return; }
    const j = own(JOKE, w); if (o.gag) { dress(h, 0.12); h.drum('high', 0, 0.45); if (j) j(h); return; }
    dress(h); h.drum('block', 0, 0.42, { rate: h.big ? 0.8 : 1.1 }); h.drum('high', 0.08, 0.5, { rate: h.big ? 0.8 : 1.1 }); if (j) j(h); else h.drum('tri', 0.08, 0.35);
  };
  P.grown = h => { ting(h, h.big ? 2093 : 3136, 0.45, 0, 0.06); };

  /* ---- what the words can do ---- */
  /* His is a bulb horn. Hers came out of a cracker. */
  P.honk = h => {
    if (h.big) { const f = [[0, 172], [0.035, 208], [0.2, 203], [0.3, 158]], a = [[0, 0], [0.014, 0.5], [0.19, 0.42], [0.31, 0]]; h.glide({ wave: 'bassoon', f, a, bp: 820, q: 0.75, vib: [27, 22] }); h.glide({ wave: 'reed', f: f.map(([t, x]) => [t, x * 1.012]), a: a.map(([t, x]) => [t, x * 0.6]), bp: 1500, q: 1 }); h.air({ f: [[0.33, 900], [0.52, 1500]], q: 1.2, a: [[0.33, 0], [0.4, 0.035], [0.53, 0]] }); } else { for (const at of [0, 0.13]) h.glide({ wave: 'reed', f: [[at, 760], [at + 0.02, 940], [at + 0.07, 900], [at + 0.1, 690]], a: [[at, 0], [at + 0.008, 0.2], [at + 0.06, 0.16], [at + 0.105, 0]], bp: 2100, q: 0.9 }); }
  };
  P.flicker = h => { tok(h, h.big ? 1500 : 2300, 0.014, 0, 0.2); tok(h, h.big ? 1250 : 1900, 0.014, 0.075, 0.2); ting(h, h.big ? 2489 : 3729, 0.3, 0.08, 0.05); };
  P.flutter = h => { for (let i = 0; i < 4; i++) cloth(h, i * 0.06, 0.055, (h.big ? 0.17 : 0.11) * (1 - i * 0.17), h.big ? 500 : 1200, h.big ? 1500 : 3000, 0.8); };
  /* His is a church bell of a clang. Hers is a teaspoon. */
  P.clang = (h, o) => {
    const v = clamp((o.v === undefined ? 9 : o.v) / 13, 0.18, 1);
    if (h.big) { h.hit('clang', 2.2, (d, sr, r) => { const f = 233.1; ring(d, sr, [[f / 2, 0.5, 2.1], [f, 0.6, 1.5], [f * 1.2, 0.55, 1.2], [f * 1.5, 0.3, 0.9], [f * 2, 0.95, 1], [f * 2.51, 0.35, 0.5], [f * 2.66, 0.3, 0.45], [f * 3.01, 0.4, 0.4], [f * 4.17, 0.5, 0.3], [f * 5.43, 0.35, 0.2], [f * 6.8, 0.3, 0.14], [f * 9.1, 0.2, 0.08]]); puff(d, sr, r, { f: 2600, q: 0.6, long: 0.012, a: 1.1 }); }, { gain: 0.62 * Math.pow(v, 0.8), lp: lerp(1400, 9000, v), steady: true }); thud(h, 54, 0.22, 0, 0.75 * v); } else { ting(h, 1864.7, 0.55, 0, 0.17 + 0.14 * v); tok(h, 1100, 0.03, 0, 0.14); }
  };

  /* ---- breakages ---- */
  P.crack = h => { const k = h.r.int(0, 1); h.hit('crack' + k, 0.4, (d, sr, r) => { for (const [at, a] of [[0.002, 1], [r.range(0.03, 0.06), 0.7], [r.range(0.1, 0.14), 0.5], [r.range(0.19, 0.27), 0.3]]) { ring(d, sr, [[r.range(260, 420), 0.8 * a, 0.03], [r.range(900, 1500), 0.8 * a, 0.018], [r.range(2100, 3300), 0.4 * a, 0.01]], at); puff(d, sr, r, { at, f: 2300, q: 0.5, long: 0.01, a }); } }, { gain: 0.5 }); thud(h, 88, 0.16, 0, 0.4); };
  P.smash = h => { const k = h.r.int(0, 2); h.hit('smash' + k, 1.5, (d, sr, r) => { puff(d, sr, r, { f: 1900, q: 0.4, long: 0.16, a: 0.9 }); puff(d, sr, r, { type: 'lp', f: 500, long: 0.12, a: 1.1 }); crocks(d, sr, r, 34, 1.15, 900); }, { gain: 0.62 }); thud(h, 60, 0.3, 0, 0.55); };
  P.china = (h, o) => { const k = h.r.int(0, 2), at = (o && o.at) || 0; h.hit('china' + k, 0.42, (d, sr, r) => crocks(d, sr, r, 6, 0.22, 1700), { at, gain: 0.24 * ((o && o.v) || 1) }); };
  const STANDS = (d, sr, r) => { for (let i = 0; i < 13; i++) { const at = 0.002 + 0.8 * Math.pow(i / 12, 1.3) * r.range(0.85, 1.1), a = (1 - at) * r.range(0.5, 1), tin = r.chance(0.6), f = tin ? r.range(480, 1300) : r.range(220, 520); ring(d, sr, tin ? [[f, a, 0.13], [f * 1.51, a * 0.7, 0.1], [f * 2.6, a * 0.6, 0.07], [f * 4.2, a * 0.3, 0.04]] : [[f, a, 0.05], [f * 2.4, a * 0.4, 0.03]], at); puff(d, sr, r, { at, f: 2400, q: 0.6, long: 0.008, a: a * 0.5 }); } };
  P.clatter = h => { h.hit('clatter' + h.r.int(0, 1), 1.1, STANDS, { gain: 0.42 }); };
  P.pan = h => h.hit('pan', 0.7, (d, sr, r) => { ring(d, sr, [[392 * 0.93, 0.7, 0.5], [612, 0.8, 0.42], [935, 0.7, 0.34], [1420, 0.5, 0.22], [2310, 0.4, 0.14], [3300, 0.2, 0.08]]); puff(d, sr, r, { f: 2600, long: 0.01, a: 0.8 }); }, { gain: 0.34 });
  P.crackle = h => h.hit('eggshell', 0.2, (d, sr, r) => { for (let i = 0; i < 9; i++) puff(d, sr, r, { at: 0.002 + 0.13 * r.next(), f: r.range(1500, 3400), q: 1.2, long: 0.006, a: r.range(0.4, 1) }); }, { gain: 0.3 });
  P.crunch = h => h.hit('crunch', 0.5, (d, sr, r) => { for (const at of [0.002, 0.2]) for (let i = 0; i < 24; i++) puff(d, sr, r, { at: at + 0.13 * Math.pow(r.next(), 1.4), f: r.range(700, 2700), q: 0.9, long: 0.012, a: r.range(0.3, 1) }); }, { gain: 0.34 });
  /* a plank, pushed out and let down; or, in two halves, a plank that takes as long as whoever is talking */
  P.plank = (h, o) => {
    if (o.start) { h.far(0.3); tok(h, 210, 0.05, 0, 0.2); h.hit('shove', 0.7, (d, sr, r) => { hinge(d, sr, r, 46, 30, 0.6, [[287, 1, 0.03], [610, 0.5, 0.02], [1240, 0.2, 0.012]], -0.1); }, { at: 0.03, gain: 0.13 }); return; }
    if (!o.done) h.air({ f: [[0, 600], [0.24, 1100]], q: 1.4, a: [[0, 0], [0.05, 0.1], [0.22, 0.12], [0.25, 0]] }); else h.far(0.35); h.hit('board', 0.3, (d, sr, r) => { ring(d, sr, [[138, 1, 0.12], [377, 0.7, 0.08], [820, 0.4, 0.05], [1480, 0.2, 0.03]]); puff(d, sr, r, { f: 1500, q: 0.6, long: 0.014, a: 0.7 }); }, { at: o.done ? 0 : 0.23, gain: 0.5 });
  };
  P.plankbreak = h => { P.crack(h); h.hit('splinters', 0.9, (d, sr, r) => { for (let i = 0; i < 10; i++) { const at = 0.05 + 0.75 * Math.pow(r.next(), 1.2), f = r.range(300, 900), a = r.range(0.2, 0.8) * (1 - at * 0.8); ring(d, sr, [[f, a, 0.04], [f * 2.5, a * 0.5, 0.025]], at); puff(d, sr, r, { at, f: 2200, long: 0.008, a: a * 0.6 }); } }, { at: 0.06, gain: 0.28 }); };

  /* ---- the pit catches it ---- */
  P.rimshot = h => { h.drum('snare', 0, 0.62); h.drum('snare', 0.125, 0.74, { rate: 0.8 }); h.drum('kick', 0.27, 0.8); h.drum('crash', 0.27, 0.8, { len: 0.17, off: 0.06 }); };
  P.roll = (h, o) => { const len = o.len || 0.8, v = (o.v || 0.7); for (let t = 0, i = 0; t < len; t += h.r.range(0.034, 0.041), i++) h.drum('snare', t, v * lerp(0.16, 0.5, t / len) * (i % 2 ? 0.86 : 1), { rate: 1.06 }); h.drum('snare', len, v); };
  P.tada = h => { const ta = 0.02, da = 0.15; h.less(0.78); h.note('trumpet', 74, ta, 0.08, 0.6); h.note('clarinet', 80, ta, 0.08, 0.5); h.note('tuba', 46, ta, 0.08, 0.7); [58, 62, 68].forEach(n => h.note('piano', n, ta, 0.09, 0.5)); h.note('trumpet', 75, da, 0.75, 0.8, { swell: true }); h.note('trumpet', 70, da, 0.75, 0.5); h.note('clarinet', 82, da, 0.75, 0.6); h.note('tuba', 39, da, 0.75, 0.8); [51, 58, 63, 67, 75].forEach(n => h.note('piano', n, da, 0.8, 0.6)); h.drum('kick', da, 0.7); h.drum('crash', da, 0.42, { len: 0.5, off: 0.15 }); };
  /* one chord, and everybody looks at the two of them */
  P.sting = h => { h.less(0.78); h.note('tuba', 34, 0, 0.16, 0.8); h.note('tuba', 46, 0, 0.16, 0.6); [58, 62, 68, 74, 77].forEach(n => h.note('piano', n, 0, 0.16, 0.6)); h.note('trumpet', 77, 0, 0.14, 0.6); h.note('clarinet', 80, 0, 0.14, 0.5); h.drum('snare', 0, 0.5); h.drum('kick', 0, 0.6); };
  P.fanfare = h => { [[70, 0, 0.12], [70, 0.16, 0.07], [70, 0.25, 0.07], [75, 0.34, 0.6]].forEach(([n, at, l]) => { h.note('trumpet', n, at, l, 0.7); h.note('trumpet', n - (n === 75 ? 5 : 8), at, l, 0.4); }); h.note('tuba', 39, 0.34, 0.6, 0.6); };
  /* Somebody else's line. */
  P.ahem = h => { const n = h.big ? 41 : 62, w = h.big ? 'tuba' : 'clarinet', a = h.big ? 0.42 : 0.26; for (const [at, l, k] of [[0, 0.1, 0.7], [0.19, 0.3, 1]]) { h.glide({ wave: w, f: [[at, G.hz(n)], [at + 0.03, G.hz(n + 2)], [at + l, G.hz(n - (k === 1 ? 2 : 0))]], a: [[at, 0], [at + 0.02, a * k], [at + l * 0.7, a * k * 0.7], [at + l, 0]], vib: [24, 70], lp: h.big ? 700 : 1800 }); h.air({ f: [[at, 1100], [at + l, 700]], q: 0.7, a: [[at, 0], [at + 0.02, 0.09 * k], [at + l * 0.6, 0.02]] }); } };

  /* ---- the theatre itself ---- */
  P.curtain = h => { cloth(h, 0, 1.25, 0.24, 420, 1200, 0.5); cloth(h, 0.05, 1.1, 0.08, 2200, 3600); h.hit('rings', 1.3, RINGS, { gain: 0.075 }); };
  P.curtaindown = h => { cloth(h, 0, 0.98, 0.24, 1300, 330, 0.5); h.hit('rings', 1.3, RINGS, { gain: 0.05, rate: 1.2 }); thud(h, 58, 0.28, 0.93, 0.5); h.air({ type: 'lowpass', f: [[0.92, 700], [1.35, 160]], a: [[0.92, 0], [0.95, 0.3], [1.35, 0]] }); };
  P.sheet = h => { cloth(h, 0, 0.2, 0.17, 700, 2000); h.hit('stiff', 0.16, (d, sr, r) => { puff(d, sr, r, { f: 900, q: 0.6, long: 0.05, a: 1, rise: 0.002 }); ring(d, sr, [[172, 0.8, 0.07], [405, 0.4, 0.04]]); }, { at: 0.16, gain: 0.34 }); };
  P.card = h => { cloth(h, 0, 0.06, 0.12, 1600, 3400); h.hit('flick', 0.06, (d, sr, r) => { puff(d, sr, r, { f: 2100, q: 0.9, long: 0.014, a: 1 }); ring(d, sr, [[590, 0.4, 0.018]]); }, { at: 0.04, gain: 0.2 }); };
  P.page = h => { cloth(h, 0, 0.22, 0.09, 1700, 3300, 0.8); const k = h.r.int(0, 2); h.hit('page' + k, 0.3, (d, sr, r) => { for (let i = 0; i < 12; i++) puff(d, sr, r, { at: 0.002 + 0.23 * r.next(), f: r.range(1800, 4200), q: 0.9, long: r.range(0.004, 0.016), a: r.range(0.2, 1) }); }, { gain: 0.13 }); };
  P.sign = h => { h.air({ f: [[0, 1700], [0.2, 700]], q: 0.8, a: [[0, 0], [0.04, 0.09], [0.2, 0]] }); P.creak(h, { at: 0.2, v: 0.35 }); tok(h, 240, 0.08, 0.19, 0.3); };
  P.trap = (h, o) => { const at = (o && o.at) || 0, k = o && o.soft ? 0.5 : 1; h.hit('trapdoor', 0.4, (d, sr, r) => { ring(d, sr, [[1720, 0.3, 0.03], [2600, 0.2, 0.02]]); puff(d, sr, r, { f: 2200, long: 0.01, a: 0.4 }); ring(d, sr, [[104, 1, 0.13], [237, 0.8, 0.1], [518, 0.5, 0.06], [1090, 0.25, 0.035]], 0.05); puff(d, sr, r, { at: 0.05, f: 700, q: 0.5, long: 0.04, a: 0.9 }); ring(d, sr, [[131, 0.3, 0.08], [290, 0.2, 0.06]], 0.2); }, { at, gain: 0.55 * k }); };
  P.creak = (h, o) => { const k = h.r.int(0, 1), at = (o && o.at) || 0; h.hit('creak' + k, 0.72, (d, sr, r) => hinge(d, sr, r, k ? 30 : 44, k ? 78 : 58, 0.64, [[466, 1, 0.024], [1010, 0.7, 0.018], [1840, 0.4, 0.012], [2900, 0.15, 0.008]], 0.3), { at, gain: 0.2 * ((o && o.v) || 1) }); };
  P.door = (h, o) => { if (o && (o.open === true || o.on === true)) { latch(h, 0, 0.16); P.creak(h, { at: 0.09, v: 0.5 }); } else if (o && o.open === false) { slam(h, 0, 0.36, 0.95); latch(h, 0.05, 0.16); } else { latch(h, 0.07, 0.18); slam(h, 0, 0.55); } };
  P.bolt = h => { h.air({ f: [[0, 2600], [0.13, 3600]], q: 2.4, a: [[0, 0], [0.03, 0.1], [0.13, 0.14], [0.14, 0]] }); clunk(h, 0.13, 0.42); };
  P.clunk = h => { clunk(h, 0, 0.42); thud(h, 74, 0.18, 0.005, 0.45); };
  P.key = h => { [[2790, 0, 1], [3520, 0.05, 0.7], [3140, 0.12, 0.8], [4180, 0.15, 0.4]].forEach(([f, at, v]) => ting(h, f, 0.2, at, 0.1 * v)); };
  P.switch = h => { h.hit('lever', 0.2, (d, sr, r) => { for (const [at, a] of [[0.001, 0.6], [0.07, 1]]) { ring(d, sr, [[330, 0.9 * a, 0.05], [890, 0.7 * a, 0.03], [2050, 0.4 * a, 0.018]], at); puff(d, sr, r, { at, f: 1800, long: 0.008, a: 0.8 * a }); } }, { gain: 0.42 }); };
  P.tassel = (h, o) => { if (o.on === false) { cloth(h, 0, 0.16, 0.08, 1500, 700); tok(h, 520, 0.03, 0.13, 0.12); return; } cloth(h, 0, 0.14, 0.1, 800, 1900); h.hit('pulley', 0.2, (d, sr, r) => hinge(d, sr, r, 50, 90, 0.16, [[1310, 1, 0.012], [2150, 0.5, 0.008]]), { at: 0.03, gain: 0.09 }); tok(h, 640, 0.03, 0, 0.14); };
  P.plate = (h, o) => { tok(h, o.on === false ? 300 : 220, 0.06, 0, o.on === false ? 0.16 : 0.32); if (o.on !== false) thud(h, 96, 0.1, 0, 0.2); };
  P.arrive = (h, o) => { if (/door|gate/.test(o.tag || '')) slam(h, 0, 0.26, 1.15); else clunk(h, 0, 0.14, 0.9); };
  P.depart = (h, o) => { if (/door|gate/.test(o.tag || '')) P.creak(h, { v: 0.45 }); else ratchet(h, 0, 0.18, 40, 700, 0.1, 1.15); };
  P.trapdoor = P.trap;
  /* the lights go: a pop, and everything winding down */
  P.fuse = h => { P.pop(h); h.hit('spit', 0.3, (d, sr, r) => { for (let i = 0; i < 16; i++) puff(d, sr, r, { at: 0.24 * Math.pow(r.next(), 1.5), type: 'hp', f: 2600, long: r.range(0.003, 0.02), a: r.range(0.2, 1) }); }, { gain: 0.2 }); h.glide({ wave: 'reed', f: [[0.02, 233], [0.9, 41]], a: [[0.02, 0], [0.06, 0.16], [0.6, 0.08], [0.95, 0]], lp: 800 }); };
  /* and come back */
  P.mains = h => { P.switch(h); h.glide({ wave: 'reed', f: [[0.08, 58], [0.5, 155.6]], a: [[0.08, 0], [0.2, 0.1], [0.5, 0.09], [0.95, 0]], lp: 900 }); [79, 82, 87, 91].forEach((n, i) => h.note('glock', n, 0.16 + i * 0.07, 0.4, 0.2)); };
  P.zap = h => h.hit('zap', 0.42, (d, sr, r) => { let ph = 0, on = 1; const go = sieve('bp', 1500, 0.6, sr); for (let i = 0; i < d.length; i++) { const t = i / sr; if (i % 380 === 0) on = r.chance(0.75) ? r.range(0.5, 1) : 0.05; ph = (ph + 104 / sr) % 1; d[i] = go(((ph < 0.5 ? 1 : -1) * 0.8 + (r.next() * 2 - 1) * 0.6) * on) * Math.pow(Math.max(0, 1 - t / 0.4), 0.6); } strain(d, sr, 'lp', 4200, 0.6); }, { gain: 0.2 });
  /* A crank, a drum and a length of canvas. */
  P.crank = h => { ratchet(h, 0, 0.9, 17, 520, 0.2, 1.25); };
  P.ratchet = h => { ratchet(h, 0, 0.42, 34, 760, 0.26, 1.2); };
  P.windup = h => { for (const at of [0, 0.3, 0.6]) ratchet(h, at, 0.2, 52, 1650, 0.16, 1.4); };
  /* A sheet of tin, shaken. */
  P.thunder = (h, o) => { const s = o && o.short; h.hit('thunder', 3.4, (d, sr, r) => { for (let i = 0; i < 17; i++) { const u = i / 17, at = 0.002 + i * 0.125 + r.range(-0.02, 0.02), a = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.55)), 0.8) + (i ? 0 : 0.7); for (let k = 0; k < 13; k++) { const f = 48 * Math.pow(26, Math.pow(r.next(), 1.25)); ring(d, sr, [[f, a * 0.3 * Math.pow(120 / f, 0.35) * r.range(0.3, 1), r.range(0.3, 0.95), r.next() * 6]], at); } } strain(d, sr, 'lp', 1700, 0.5); }, { gain: 0.88, len: s ? 0.75 : undefined, off: 0.2 }); };
  P.whoosh = h => { h.air({ f: [[0, 420], [0.16, 1900], [0.38, 600]], q: 0.9, a: [[0, 0], [0.15, 0.36], [0.38, 0]] }); };
  P.clock = h => { h.a.tock = !h.a.tock; h.hit(h.a.tock ? 'tock' : 'tick', 0.09, (d, sr, r) => { const f = h.a.tock ? 610 : 830; ring(d, sr, [[f, 1, 0.035], [f * 2.6, 0.6, 0.022], [f * 5.2, 0.3, 0.012]]); puff(d, sr, r, { f: 3200, long: 0.004, a: 0.6 }); }, { gain: 0.2, steady: true }); };
  P.tick = h => tok(h, 1150, 0.018, 0, 0.18);
  /* A public clock, three streets away. strike({ n: 11 }) */
  P.strike = (h, o) => { h.far(0.35); const n = clamp(Math.round(o.n || 1), 1, 24), gap = o.gap || 1.5; for (let i = 0; i < n; i++) h.hit('bell/town', 4.2, (d, sr, r) => { const f = 261.6; ring(d, sr, [[f / 2, 0.55, 4], [f / 2 * 1.004, 0.2, 3.6], [f, 0.7, 2.8], [f * 1.2, 0.5, 2.2], [f * 1.5, 0.25, 1.4], [f * 2, 0.9, 1.9], [f * 2.01, 0.25, 1.6], [f * 2.52, 0.2, 0.9], [f * 3, 0.32, 0.8], [f * 4.05, 0.3, 0.5], [f * 5.2, 0.16, 0.3], [f * 6.6, 0.1, 0.18]]); puff(d, sr, r, { f: 1500, q: 0.7, long: 0.014, a: 0.45 }); strain(d, sr, 'lp', 2600, 0.5); }, { at: i * gap, gain: 0.4, steady: true }); };
  P.bell = h => ting(h, 1244.5, 1.1, 0, 0.26);
  P.ding = h => ting(h, 1864.7, 0.9, 0, 0.24);
  /* Miss Cue's bell. It would rather not. */
  P.cuebell = h => { ting(h, 2217.5, 0.8, 0, 0.11); ting(h, 2217.5, 0.6, 0.14, 0.06); };
  P.found = h => { h.note('box', 82, 0, 0.5, 0.3); h.note('box', 87, 0.1, 0.8, 0.34); };
  P.flick = h => P.card(h);
  P.chosen = h => { P.page(h); h.note('box', 75, 0.05, 0.4, 0.26); h.note('box', 82, 0.05, 0.4, 0.24); };
  P.twinkle = h => { const l = [87, 91, 94, 99, 96]; for (let i = 0; i < 5; i++) h.note('box', l[i], i * 0.07, 0.5, 0.26 - i * 0.02); h.drum('tri', 0.3, 0.3, { rate: 1.12 }); };
  /* Colour coming back, along the boards and up the walls. */
  P.shimmer = h => {
    h.far(0.25); [51, 55, 58, 60, 63, 65, 67, 70, 72, 75, 77, 79, 82, 84, 87, 89, 91, 94, 96, 99].forEach((n, i) => { const at = 3 * Math.pow(i / 19, 0.92); h.note(n < 70 ? 'felt' : i % 2 ? 'box' : 'glock', n, at, 1.4, n < 70 ? 0.24 : 0.17 + 0.006 * i); });
    [[51, 0], [58, 0.5], [63, 1], [67, 1.5], [70, 2]].forEach(([n, at]) => h.note('strings', n, at, 3.7 - at, 0.34, { swell: true, on: 0.7, off: 0.4 })); h.drum('tri', 3, 0.55); h.drum('tri', 0, 0.2);
  };
  P.chord = h => { h.till(h.a.chord(h.t, h.out)); };
  P.seat = h => { const k = h.r.int(0, 2); cloth(h, 0, 0.08, 0.1, 900, 500); h.hit('seat' + k, 0.3, (d, sr, r) => { hinge(d, sr, r, 40, 95, 0.09, [[1240, 0.25, 0.012]]); const at = 0.1; ring(d, sr, [[r.range(140, 170), 1, 0.07], [r.range(380, 430), 0.7, 0.05], [r.range(840, 990), 0.35, 0.03]], at); puff(d, sr, r, { at, f: 1100, q: 0.6, long: 0.016, a: 0.7 }); ring(d, sr, [[190, 0.3, 0.04], [460, 0.2, 0.03]], at + 0.07); }, { gain: 0.3, rate: h.r.range(0.9, 1.1) }); };
  /* It's the last bus, love. */
  P.bus = h => { h.hit('bus', 2.7, (d, sr, r) => { const go = sieve('lp', 210, 0.8, sr), b = sieve('bp', 520, 0.9, sr); let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, e = Math.min(1, t / 0.7) * Math.min(1, (2.7 - t) / 1), f = 21 + 4 * Math.min(1, t / 1.6); ph += f / sr; const n = r.next() * 2 - 1; d[i] = (go(n) * 5 * (0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.cos(TAU * ph), 3)) + b(n) * 0.35 * (0.6 + 0.4 * Math.cos(TAU * ph))) * e; } }, { gain: 0.32 }); h.air({ f: [[0.55, 5200], [1.1, 2400]], q: 1, a: [[0.55, 0], [0.62, 0.09], [1.1, 0]] }); ting(h, 1568, 0.5, 1.35, 0.1); ting(h, 1568, 0.6, 1.58, 0.1); };
  P.typewriter = h => { const k = h.r.int(0, 3); h.hit('type' + k, 0.1, (d, sr, r) => { ring(d, sr, [[r.range(1700, 2000), 0.8, 0.018], [r.range(3000, 3500), 0.5, 0.012], [r.range(230, 300), 0.9, 0.03]]); puff(d, sr, r, { f: 2700, long: 0.006, a: 1 }); }, { gain: 0.24 }); };
  P.chalk = h => { const k = h.r.int(0, 2); h.hit('chalk' + k, 0.32, (d, sr, r) => { const go = sieve('bp', r.range(2300, 3000), 1.4, sr); ring(d, sr, [[940, 0.6, 0.02], [2100, 0.3, 0.012]]); for (let i = Math.floor(0.03 * sr); i < 0.24 * sr; i++) { const u = (i / sr - 0.03) / 0.21; d[i] += go(r.next() * 2 - 1) * Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.sin(u * 160)) * 1.4; } ring(d, sr, [[880, 0.4, 0.018]], 0.26); }, { gain: 0.15 }); };

  /* ---- wet things ---- */
  P.plop = (h, o) => { const at = (o && o.at) || 0; h.hit('plop', 0.24, (d, sr, r) => { blip(d, sr, 0.004, 330, 1, 0.1); blip(d, sr, 0.09, 620, 0.35, 0.07); puff(d, sr, r, { f: 1100, q: 0.6, long: 0.03, a: 0.3 }); }, { at, gain: 0.42 }); };
  P.drip = h => { h.hit('drip', 0.14, (d, sr) => blip(d, sr, 0.002, 940, 1, 0.08), { gain: 0.32 }); h.hit('drip', 0.14, () => {}, { at: 0.3, gain: 0.12, rate: 1.12 }); };
  const GLOOP = (d, sr, r) => { blip(d, sr, 0.004, 180, 1, 0.14); blip(d, sr, 0.12, 240, 0.8, 0.11); blip(d, sr, 0.22, 205, 0.5, 0.13); puff(d, sr, r, { type: 'lp', f: 700, long: 0.16, a: 0.5, rise: 0.03 }); };
  P.gloop = (h, o) => { const at = (o && o.at) || 0; h.hit('gloop', 0.4, GLOOP, { at, gain: 0.4 * ((o && o.v) || 1) }); };
  P.splash = (h, o) => { const at = (o && o.at) || 0, small = o && o.small, k = h.r.int(0, 1); h.hit('splash' + k, 1.1, (d, sr, r) => { puff(d, sr, r, { f: 1100, q: 0.35, long: 0.36, a: 0.9, rise: 0.012 }); puff(d, sr, r, { type: 'hp', f: 2600, long: 0.24, a: 0.35, rise: 0.02 }); blip(d, sr, 0.01, 210, 1.1, 0.16); for (let i = 0; i < 22; i++) blip(d, sr, 0.07 + 0.85 * Math.pow(r.next(), 1.5), r.range(420, 1500), r.range(0.1, 0.35), r.range(0.03, 0.07)); }, { at, gain: small ? 0.2 : 0.5, rate: small ? 1.5 : h.big ? 0.92 : 1.12 }); };
  P.pour = h => h.hit('pour', 1.1, (d, sr, r) => { for (let i = 0; i < 60; i++) { const u = r.next(); blip(d, sr, u, lerp(330, 760, u) * r.range(0.8, 1.3), r.range(0.15, 0.6) * Math.sin(Math.PI * clamp(u, 0.03, 0.97)), 0.05); } puff(d, sr, r, { f: 1600, q: 0.5, long: 0.9, a: 0.12, rise: 0.1 }); }, { gain: 0.3 });
  P.slurp = (h, o) => { const t = (o && o.at) || 0, v = (o && o.v) || 1; h.air({ f: [[t, 500], [t + 0.2, 900], [t + 0.42, 2300]], q: 4, a: [[t, 0], [t + 0.05, 0.3 * v], [t + 0.38, 0.4 * v], [t + 0.44, 0]] }); };
  P.squelch = h => h.hit('squelch', 0.3, (d, sr, r) => { let ph = 0; const go = sieve('bp', 900, 1.4, sr); for (let i = 0; i < d.length; i++) { const t = i / sr, u = t / 0.26, e = u < 1 ? Math.pow(Math.sin(Math.PI * Math.pow(u, 0.6)), 1.5) : 0; ph += TAU * (150 + 260 * u + 60 * Math.sin(t * 150)) / sr; d[i] = (0.6 * Math.sin(ph) + go(r.next() * 2 - 1) * (0.5 + 0.5 * Math.sin(ph * 0.5))) * e; } }, { gain: 0.32 });
  P.quack = h => { for (const [at, k] of [[0, 1], [0.17, 0.9]]) h.glide({ wave: 'oboe', f: [[at, 370 * k], [at + 0.03, 455 * k], [at + 0.13, 330 * k]], a: [[at, 0], [at + 0.012, 0.34], [at + 0.09, 0.26], [at + 0.14, 0]], bp: 1250, q: 2 }); };

  /* ---- hot things, and cold ---- */
  P.match = h => { h.air({ type: 'highpass', f: [[0, 2300], [0.13, 3800]], a: [[0, 0], [0.02, 0.09], [0.11, 0.14], [0.14, 0.02]] }); h.air({ type: 'lowpass', f: [[0.13, 2400], [0.6, 500]], a: [[0.12, 0], [0.17, 0.26], [0.6, 0]] }); };
  P.kettle = h => { h.air({ f: [[0, 700], [1, 2100]], q: 0.8, a: [[0, 0], [0.5, 0.07], [1.05, 0.09], [1.25, 0]] }); h.glide({ wave: 'whistle', f: [[0.15, 640], [0.8, 1740], [1.1, 1865], [1.28, 1500]], a: [[0.15, 0], [0.4, 0.05], [0.9, 0.14], [1.1, 0.13], [1.28, 0]], vib: [11, 24] }); };
  P.pop = (h, o) => h.hit('pop', 0.12, (d, sr, r) => { let ph = 0; for (let i = 0; i < 0.05 * sr; i++) { const t = i / sr; ph += TAU * (300 + 13000 * t) / sr; d[i] = Math.sin(ph) * Math.exp(-t / 0.011); } puff(d, sr, r, { f: 1300, q: 0.7, long: 0.012, a: 0.5 }); }, { at: (o && o.at) || 0, gain: 0.4 });
  P.boom = h => { h.hit('boom', 1.1, (d, sr, r) => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += TAU * (44 + 70 * Math.exp(-t / 0.03)) / sr; d[i] = Math.sin(ph) * Math.exp(-t / 0.2) * 1.1; } puff(d, sr, r, { type: 'lp', f: 420, long: 0.5, a: 1.6 }); puff(d, sr, r, { f: 900, q: 0.4, long: 0.09, a: 0.8 }); }, { gain: 0.85 }); h.hit('china1', 0.42, (d, sr, r) => crocks(d, sr, r, 6, 0.22, 1700), { at: 0.35, gain: 0.05 }); };
  P.foghorn = (h, o) => { const e = o && o.short ? 0.75 : 1.5, f = [[0, 73], [0.12, 77.8], [e - 0.25, 77.2], [e, 66]], a = [[0, 0], [0.1, 0.38], [e - 0.2, 0.35], [e, 0]]; h.far(0.3); h.glide({ wave: 'tuba', f, a, lp: 520 }); h.glide({ wave: 'reed', f: f.map(([t, x]) => [t, x * 1.505]), a: a.map(([t, x]) => [t, x * 0.5]), lp: 620 }); };

  /* ---- creatures, done by a man behind a flat ---- */
  const beast = (h, key, sec, o, gain, at) => h.hit('beast/' + key, sec, (d, sr, r) => { const t = throat(sr, sec, typeof o === 'function' ? o(r) : o, r); d.set(t.subarray(0, d.length)); }, { at: at || 0, gain });
  P.baa = h => { const k = h.big ? 1 : 1.6, f = h.big ? 232 : 372; beast(h, 'baa' + (h.big ? 1 : 2), 0.86, { f: [[0, f * 0.9], [0.08, f * 1.06], ...wob(0.12, 0.68, 7.5, f * 0.95, f * 1.05), [0.82, f * 0.84]], a: [[0, 0], [0.05, 0.8], ...wob(0.1, 0.68, 7.5, 0.35, 1), [0.8, 0]], h: [[0, 0.06], [0.8, 0.02]], m: [[0, jaw('m', k)], [0.09, jaw('e', k)], [0.4, jaw('a', k)], [0.8, jaw('e', k)]], soft: 0.15 }, 0.34); };
  P.miaow = h => beast(h, 'miaow', 0.82, { f: [[0, 430], [0.12, 640], [0.34, 690], [0.62, 470], [0.78, 370]], a: [[0, 0], [0.06, 0.45], [0.2, 1], [0.5, 0.8], [0.78, 0]], h: [[0, 0.04], [0.8, 0.05]], m: [[0, jaw('m', 1.3)], [0.13, jaw('i', 1.2)], [0.32, jaw('a', 1.3)], [0.55, jaw('o', 1.35)], [0.78, jaw('u', 1.3)]], soft: 0.25 }, 0.34);
  P.hiss = h => h.air({ f: [[0, 3400], [0.4, 4600]], q: 0.8, a: [[0, 0], [0.03, 0.26], [0.3, 0.16], [0.45, 0]] });
  P.cluck = h => beast(h, 'cluck', 0.86, () => { const f = [[0, 420]], a = [[0, 0]]; for (const at of [0.01, 0.13, 0.25]) { f.push([at, 520], [at + 0.05, 390]); a.push([at, 0], [at + 0.01, 0.8], [at + 0.045, 0.5], [at + 0.06, 0]); } f.push([0.38, 440], [0.52, 830], [0.62, 760], [0.8, 520]); a.push([0.38, 0], [0.42, 0.7], [0.55, 1], [0.7, 0.6], [0.82, 0]); return { f, a, h: [[0, 0.05]], m: [[0, jaw('o', 1.3)], [0.38, jaw('o', 1.3)], [0.55, jaw('a', 1.35)], [0.8, jaw('uh', 1.3)]], soft: 0.1 }; }, 0.32);
  P.oink = (h, o) => beast(h, 'oink', 0.4, r => ({ f: [[0, 150], [0.12, 230], [0.3, 120]], a: [[0, 0], ...wob(0.02, 0.28, 24, 0.15, 0.8), [0.34, 0]], h: [[0, 0], ...wob(0.02, 0.28, 24, 0.1, 0.9 * r.range(0.8, 1)), [0.34, 0]], m: [[0, jaw('o', 1.1)], [0.15, jaw('i', 1)], [0.3, jaw('uh', 1)]], wide: [160, 200, 300] }), 0.3, o && o.at);
  /* A camel has never been pleased to be anywhere. */
  P.camel = h => { const k = h.big ? 0.8 : 1; h.glide({ wave: 'bassoon', f: [[0, 110 * k], [0.2, 165 * k], [0.55, 139 * k], [0.95, 82 * k]], a: [[0, 0], [0.12, 0.26], [0.6, 0.3], [0.95, 0]], vib: [19, 90], bp: 620, q: 0.8 }); h.air({ f: [[0.75, 700], [1.15, 420]], q: 1.2, a: [[0.75, 0], [0.88, 0.08], [1.15, 0]] }); };
  P.gull = h => { [[0, 1], [0.27, 0.92], [0.5, 0.86]].forEach(([at, k]) => { h.glide({ wave: 'oboe', f: [[at, 950 * k], [at + 0.05, 1480 * k], [at + 0.22, 930 * k]], a: [[at, 0], [at + 0.03, 0.17 * k], [at + 0.12, 0.13 * k], [at + 0.22, 0]], bp: 2100, q: 1.2 }); }); };
  const chirp = (h, at, f0, f1, len, v) => h.glide({ wave: 'whistle', f: [[at, f0], [at + len, f1]], a: [[at, 0], [at + len * 0.25, v], [at + len, 0]] });
  P.tweet = h => { chirp(h, 0, 2300, 3300, 0.07, 0.16); chirp(h, 0.11, 2500, 3500, 0.06, 0.16); chirp(h, 0.21, 3400, 2400, 0.05, 0.14); chirp(h, 0.27, 3400, 2300, 0.05, 0.12); chirp(h, 0.33, 3300, 2200, 0.06, 0.1); };
  P.cheep = (h, o) => { const at = (o && o.at) || 0; chirp(h, at, 2700, 3500, 0.06, 0.13); chirp(h, at + 0.12, 2800, 3700, 0.07, 0.12); };
  P.squeak = h => { chirp(h, 0, 1500, 2500, 0.07, 0.15); chirp(h, 0.12, 1700, 2850, 0.09, 0.16); };
  P.buzz = h => h.hit('fly', 1.1, (d, sr, r) => { let ph = 0, f = 210, to = 230; const go = sieve('bp', 1050, 0.8, sr); for (let i = 0; i < d.length; i++) { const t = i / sr; if (i % 3000 === 0) to = r.range(180, 262); f += (to - f) * 0.0004; ph = (ph + f / sr) % 1; d[i] = go(ph * 2 - 1) * Math.pow(Math.sin(Math.PI * t / 1.1), 0.7) * (0.7 + 0.3 * Math.sin(t * 9)); } }, { gain: 0.2 });
  P.clop = (h, o) => { const f = (o && o.up ? 1010 : 790) * (h.big ? 0.86 : 1.06); tok(h, Math.round(f), 0.055, (o && o.at) || 0, 0.42, { lp: 4200 }); };
  P.coconuts = (h, o) => { const n = o.n || 2; for (let i = 0; i < n; i++) P.clop(h, { at: Math.floor(i / 2) * 0.3 + (i % 2) * 0.12, up: i % 2 }); };

  /* ---- joke-shop things ---- */
  P.boing = (h, o) => { const at = (o && o.at) || 0; h.hit('boing', 0.75, (d, sr) => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += TAU * 196 * (1 + 0.32 * Math.exp(-t / 0.3) * Math.sin(TAU * (15 - 6 * t) * t)) / sr; d[i] = (Math.sin(ph) + 0.5 * Math.sin(ph * 2) + 0.35 * Math.sin(ph * 3.01) + 0.2 * Math.sin(ph * 5)) * Math.exp(-t / 0.19); } }, { at, gain: 0.34 * ((o && o.v) || 1), rate: Math.pow(2, ((o && o.up) || 0) / 12) }); };
  P.wobble = h => h.hit('jelly', 0.6, (d, sr) => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += TAU * (165 + 70 * Math.sin(TAU * 7.5 * t) * Math.exp(-t / 0.35)) / sr; d[i] = (Math.sin(ph) + 0.3 * Math.sin(ph * 2)) * Math.exp(-t / 0.22) * (0.65 + 0.35 * Math.sin(TAU * 7.5 * t)); } }, { gain: 0.36 });
  P.slideup = h => slide(h, h.big ? [[0, 390], [0.46, 1250]] : [[0, 560], [0.42, 1870]], 0.2);
  P.slidedown = h => slide(h, h.big ? [[0, 1300], [0.1, 1340], [0.72, 300]] : [[0, 1850], [0.1, 1900], [0.66, 420]], 0.2);
  P.slap = (h, o) => h.hit('slap', 0.12, (d, sr, r) => { puff(d, sr, r, { f: 1250, q: 0.5, long: 0.035, a: 1 }); ring(d, sr, [[260, 0.6, 0.04], [640, 0.3, 0.03]]); }, { at: (o && o.at) || 0, gain: 0.4 * ((o && o.v) || 1) });
  P.flop = h => { h.hit('flop', 0.3, (d, sr, r) => { puff(d, sr, r, { type: 'lp', f: 650, long: 0.09, a: 1.2, rise: 0.003 }); puff(d, sr, r, { f: 1500, q: 0.5, long: 0.05, a: 0.5, rise: 0.003 }); ring(d, sr, [[88, 0.8, 0.09]]); }, { gain: 0.48 }); };
  P.spoons = h => { [0, 0.1, 0.15, 0.2, 0.3].forEach((at, i) => { ting(h, 1720, 0.06, at, i === 0 || i === 4 ? 0.26 : 0.17); tok(h, 1240, 0.02, at + 0.008, 0.16); }); };
  P.hat = h => { cloth(h, 0, 0.09, 0.14, 700, 2200); h.hit('operahat', 0.14, (d, sr, r) => { ring(d, sr, [[172, 1, 0.05], [365, 0.5, 0.035]]); puff(d, sr, r, { f: 800, q: 0.6, long: 0.03, a: 0.8 }); }, { at: 0.07, gain: 0.42 }); };
  P.knit = h => { for (const at of [0, 0.09]) tok(h, 2050, 0.02, at, 0.13); };
  P.coin = h => { ting(h, 3322, 0.35, 0, 0.13); ting(h, 3322, 0.25, 0.14, 0.09, { rate: 1.06 }); ting(h, 3322, 0.2, 0.22, 0.06, { rate: 1.03 }); };
  P.cut = h => { for (const at of [0, 0.15, 0.3]) cloth(h, at, 0.13, 0.11, 1300, 2300, 1.5); tok(h, 210, 0.05, 0.44, 0.3); };
  P.rip = h => { const k = h.r.int(0, 1); h.hit('rip' + k, 0.42, (d, sr, r) => { let t = 0.002; while (t < 0.36) { puff(d, sr, r, { at: t, f: lerp(1300, 2900, t / 0.36), q: 0.7, long: 0.007, a: r.range(0.4, 1) }); t += r.range(0.002, 0.007); } }, { gain: 0.24 }); };
  P.knock = h => { for (const at of [0, 0.2, 0.4]) tok(h, 175, 0.07, at, 0.5); };
  P.snore = h => { h.air({ f: [[0, 260], [0.8, 420]], q: 3, a: [[0, 0], [0.4, 0.5], [0.8, 0]] }); chirp(h, 1, 1250, 760, 0.6, 0.05); };
  P.meter = h => { tok(h, 1480, 0.016, 0, 0.2); ting(h, 2637, 0.25, 0.03, 0.05); };
  P.cork = P.pop; P.horn = P.honk; P.lamp = P.flicker; P.thud = h => thud(h, 70, 0.22, 0, 0.6); P.triangle = h => h.drum('tri', 0, 0.8); P.glass = h => ting(h, 1760, 0.4, 0, 0.18);
  P.pickup = h => { P.card(h); h.note('pizz', h.big ? 58 : 70, 0.04, 0.12, 0.34); h.note('pizz', h.big ? 63 : 75, 0.11, 0.16, 0.36); };
  P.laid = h => { P.card(h); slab(h, 0.07, 0.16, 1.1); };
  P.paw = (h, o) => { if (o.act === 7) h.less(0.55); if (o.out === false) { beast(h, 'yowl', 0.42, { f: [[0, 520], [0.08, 980], [0.3, 640]], a: [[0, 0], [0.03, 1], [0.22, 0.7], [0.38, 0]], h: [[0, 0.1]], m: [[0, jaw('i', 1.3)], [0.12, jaw('a', 1.4)], [0.36, jaw('u', 1.3)]], soft: 0.1 }, 0.3); cloth(h, 0.05, 0.25, 0.13, 2600, 800); } else P.miaow(h); };
  for (const k of ['cough', 'gasp', 'ahh', 'ooh']) P[k] = h => h.a[k]();
  P['ahh_'] = h => { for (let i = 0; i < 3; i++) h.till(h.a.shot(h.a.noise_('ahh', h.r.int(0, 7)), h.t + i * 0.07, h.out, { gain: 0.14, rate: h.r.range(0.92, 1.1) })); };          // one table's worth
  P.latelaugh = h => h.a.lateLaugh(); P.laugh = (h, o) => h.a.laugh(o.size === undefined ? 0.5 : o.size); P.clap = (h, o) => h.a.clap(o.size === undefined ? 0.5 : o.size); P.applause = P.clap; P.drumroll = (h, o) => P.roll(h, { len: o.len || 1.2, v: o.v || 0.6 });

  /* ---- the telephone, apart from the two noises that matter ----
     Those are A.engaged and A.phone. These are only bakelite. */
  P.receiver = h => { shell(h, 0, 0.3, h.big ? 0.9 : 1.1); shell(h, 0.09, 0.14, h.big ? 1.1 : 1.3); tok(h, 1900, 0.02, 0.15, 0.1); };
  P.hangup = h => { shell(h, 0, 0.34, 0.85); tok(h, 300, 0.05, 0.015, 0.24); shell(h, 0.075, 0.12, 1.15); };
  /* one long number: all the way round, and all the way back */
  P.dialling = h => { ratchet(h, 0, 0.34, 46, 900, 0.16, 1.25); tok(h, 620, 0.03, 0.36, 0.2); ratchet(h, 0.42, 0.62, 19, 740, 0.2, 0.98); tok(h, 480, 0.03, 1.05, 0.18); };
  /* Two calls waiting. Two shutters fall on a switchboard, and each has a note: his, and hers. */
  P['two-waiting'] = h => { h.far(0.15); [[51, 0], [58, 0.62]].forEach(([n, at]) => { tok(h, 1500, 0.02, at, 0.16); tok(h, 900, 0.03, at + 0.035, 0.12); h.note('felt', n, at + 0.05, 2.4, 0.42); h.note('box', n + 24, at + 0.07, 1.6, 0.16); }); };
  /* A word that gets through, between one beep and the next. The same two notes; or through({ n: 1 }) to 5, which is
     the last line of the tune, a word at a time, as far as it goes. */
  P.through = (h, o) => { const she = h.who === 'edie', k = [72, 68, 70, 72, 74][(o.n | 0) - 1], n = k ? k - (she ? 0 : 12) : she ? 70 : 51; h.note('felt', n, 0, 1.1, 0.5); h.note('box', k ? n + 12 : she ? 82 : 75, 0.02, 0.8, 0.14); };
  P['call-boy'] = h => { h.far(0.3); for (const at of [0, 0.17, 0.34]) tok(h, 190, 0.06, at, 0.36, { lp: 1500 }); };
  P.breath = h => h.air({ f: [[0, h.big ? 700 : 1100], [0.36, h.big ? 1350 : 2100]], q: 0.9, a: [[0, 0], [0.22, 0.12], [0.31, 0.1], [0.37, 0]] });
  P.sigh = h => h.air({ f: [[0, h.big ? 1000 : 1600], [0.7, h.big ? 420 : 700]], q: 0.8, a: [[0, 0], [0.09, 0.14], [0.35, 0.07], [0.72, 0]] });
  P.sniff = h => { for (const at of [0, 0.17]) h.air({ f: [[at, 1500], [at + 0.1, 2700]], q: 1.4, a: [[at, 0], [at + 0.07, 0.16], [at + 0.11, 0]] }); };

  /* ---- paper, cloth and dinner ---- */
  P.cloth = h => { cloth(h, 0, 0.17, 0.13, 900, 2100); cloth(h, 0.24, 0.15, 0.09, 1900, 900); };
  P.unroll = h => { cloth(h, 0, 0.12, 0.12, 700, 1500); h.hit('unroll', 0.8, (d, sr, r) => { for (let i = 0; i < 30; i++) { const u = i / 30, at = 0.06 + 0.62 * Math.pow(u, 0.8); puff(d, sr, r, { at, f: r.range(900, 2600), q: 0.8, long: r.range(0.01, 0.04), a: 0.4 + 0.6 * u * r.next() }); } puff(d, sr, r, { at: 0.68, f: 900, q: 0.5, long: 0.05, a: 1 }); }, { gain: 0.2 }); };
  P.paper = h => { for (let i = 0; i < 4; i++) cloth(h, i * 0.13, 0.1, 0.1 * (1 - i * 0.16), i % 2 ? 3400 : 2300, i % 2 ? 2300 : 3400, 1.2); };
  const BITE = (d, sr, r) => { for (let i = 0; i < 16; i++) puff(d, sr, r, { at: 0.002 + 0.11 * Math.pow(r.next(), 1.3), f: r.range(600, 1700), q: 0.9, long: 0.012, a: r.range(0.3, 1) }); };
  P.munch = h => { for (let i = 0; i < 4; i++) h.hit('bite' + i % 2, 0.2, BITE, { at: i * 0.21, gain: i ? 0.13 : 0.24 }); };
  P.teacup = (h, o) => { const at = (o && o.at) || 0; ting(h, 2637, 0.16, at, 0.1); tok(h, 1480, 0.03, at + 0.004, 0.16); ting(h, 3136, 0.12, at + 0.09, 0.05); };
  P.tea = h => { P.teacup(h); P.pour(h); };
  P.order = h => { tok(h, 1650, 0.02, 0, 0.16); ting(h, 2093, 0.4, 0.05, 0.12); };
  P.served = h => { tok(h, 1280, 0.05, 0, 0.3); ting(h, 2350, 0.18, 0, 0.08); h.note('pizz', 70, 0.06, 0.14, 0.4); h.note('pizz', 75, 0.14, 0.2, 0.44); };
  /* sent back: the trumpet has an opinion */
  P.returned = h => { h.note('trumpet', 63, 0, 0.17, 0.5, { wah: true }); h.note('trumpet', 62, 0.22, 0.17, 0.5, { wah: true }); h.note('trumpet', 61, 0.44, 0.52, 0.54, { wah: true, to: 59.6 }); };
  /* the last thing the anvil finds. Then the pipes, and then the hot air */
  P.boiler = h => {
    h.far(0.4); h.hit('boiler', 1.6, (d, sr, r) => { ring(d, sr, [[92, 1, 0.5], [187, 0.8, 0.45], [263, 0.6, 0.3], [411, 0.4, 0.25], [690, 0.25, 0.14], [1130, 0.12, 0.08]]); puff(d, sr, r, { type: 'lp', f: 900, long: 0.06, a: 0.9 }); }, { gain: 0.5 });
    h.glide({ wave: 'tuba', f: [[0.32, 58], [0.62, 77], [0.95, 63], [1.3, 104]], a: [[0.32, 0], [0.45, 0.2], [0.95, 0.16], [1.3, 0]], vib: [9, 50], lp: 420 }); h.air({ f: [[0.5, 500], [1.25, 2900], [1.9, 1700]], q: 0.7, a: [[0.5, 0], [1.1, 0.2], [1.4, 0.16], [2, 0]] });
  };
  P.steam = h => { h.air({ f: [[0, h.big ? 2100 : 3000], [0.36, h.big ? 3000 : 4200]], q: 0.7, a: [[0, 0], [0.05, 0.13], [0.2, 0.09], [0.38, 0]] }); };
  P.tepid = h => { P.creak(h, { v: 0.7 }); [3100, 2790, 2510].forEach((f, i) => ting(h, f, 0.06, 0.04 + i * 0.09, 0.11)); };          // a dish going cold
  P.fly = h => { h.hit('wet', 0.08, (d, sr, r) => { blip(d, sr, 0.003, 900, 0.8, 0.035); puff(d, sr, r, { f: 2600, q: 0.8, long: 0.012, a: 0.5 }); }, { gain: 0.2 }); };          // one, landing in soup
  P.adored = h => { for (let i = 0; i < 12; i++) thud(h, 190 + (i % 4) * 26, 0.03, 1.1 + i * 0.055 + h.r.range(-0.03, 0.03), h.r.range(0.05, 0.12)); };          // a dozen roses, coming down on a tablecloth
  P.sizzle = h => h.hit('sizzle', 0.8, (d, sr, r) => { for (let i = 0; i < 70; i++) puff(d, sr, r, { at: 0.76 * Math.pow(r.next(), 1.4), type: 'hp', f: 3000, long: r.range(0.003, 0.012), a: r.range(0.1, 0.8) }); puff(d, sr, r, { type: 'hp', f: 4200, long: 0.7, a: 0.22, rise: 0.02 }); }, { gain: 0.16 });
  P.snuff = h => { h.air({ type: 'lowpass', f: [[0, 1900], [0.17, 300]], a: [[0, 0], [0.02, 0.26], [0.18, 0]] }); h.air({ type: 'highpass', f: [[0.12, 3200], [0.4, 4200]], a: [[0.12, 0], [0.16, 0.05], [0.42, 0]] }); };
  P.slop = (h, o) => { if (o && o.act === 7) { P.gloop(h, { v: 0.22 }); return; } P.gloop(h); P.splash(h, { small: true, at: 0.04 }); };          // in the ride there is a whole tableful of it
  P.spoonful = h => { ting(h, 2100, 0.12, 0, 0.08); P.slurp(h, { at: 0.16, v: 0.5 }); };
  P.cloche = h => { ting(h, 932, 0.7, 0, 0.14); ting(h, 1397, 0.5, 0.01, 0.09); h.air({ f: [[0, 900], [0.2, 2200]], q: 0.8, a: [[0, 0], [0.1, 0.07], [0.22, 0]] }); };
  P.gong = h => { h.hit('gong', 2.6, (d, sr, r) => { ring(d, sr, [[131, 0.7, 2.4], [214, 0.8, 2], [349, 0.6, 1.5], [467, 0.45, 1.1], [623, 0.35, 0.8], [905, 0.2, 0.5], [1310, 0.12, 0.3]]); puff(d, sr, r, { type: 'lp', f: 500, long: 0.05, a: 0.6, rise: 0.006 }); }, { gain: 0.4 }); };
  P.till = h => { tok(h, 520, 0.04, 0, 0.26); ratchet(h, 0.05, 0.14, 44, 700, 0.16, 1.2); ting(h, 1976, 0.7, 0.2, 0.18); };
  /* The whole stage goes round, with everybody holding on to something. */
  P.turntable = h => { ratchet(h, 0, 0.62, 22, 260, 0.22, 1.1); h.air({ type: 'lowpass', f: [[0, 160], [0.3, 380], [0.66, 150]], a: [[0, 0], [0.1, 0.4], [0.5, 0.34], [0.68, 0]] }); thud(h, 70, 0.12, 0.62, 0.42); };
  P.swingdoor = h => { cloth(h, 0, 0.2, 0.13, 500, 1100); cloth(h, 0.26, 0.2, 0.08, 1000, 500); cloth(h, 0.5, 0.18, 0.04, 500, 900); };
  /* The bell is picked up, and put down again without ringing. */
  P['bell-down'] = h => { ting(h, 2217.5, 0.05, 0, 0.05); tok(h, 760, 0.04, 0.42, 0.16); };

  /* ---- a boarding house ---- */
  P.floor = h => { const k = h.r.int(0, 1); h.hit('floorboard' + k, 0.55, (d, sr, r) => hinge(d, sr, r, k ? 22 : 30, k ? 44 : 36, 0.46, [[233, 1, 0.045], [527, 0.6, 0.03], [990, 0.3, 0.02]], 0.22), { gain: 0.26 }); };
  P.springs = h => { P.boing(h, { v: 0.45, up: -3 }); P.boing(h, { at: 0.12, v: 0.26, up: 2 }); };
  P.lift = h => { ratchet(h, 0, 0.7, 14, 480, 0.2, 1.1); h.hit('pulley/long', 0.7, (d, sr, r) => hinge(d, sr, r, 34, 60, 0.62, [[1310, 1, 0.012], [2150, 0.5, 0.008]]), { at: 0.02, gain: 0.08 }); };
  P.hatch = h => { latch(h, 0, 0.12, 1.2); slam(h, 0.05, 0.26, 1.5); };
  P.laundry = h => { P.flop(h); cloth(h, 0.05, 0.3, 0.12, 1100, 500); };
  P.slammed = h => { thud(h, 78, 0.18, 0, 0.55); slab(h, 0.004, 0.3, 0.8); };
  P.feathers = h => { for (let i = 0; i < 4; i++) cloth(h, i * 0.11, 0.16, 0.08 * (1 - i * 0.18), 1300, 2600, 0.9); };
  P.seesaw = h => { P.floor(h); thud(h, 104, 0.12, 0.3, 0.4); };
  P.window = h => { latch(h, 0, 0.2); cloth(h, 0.08, 0.26, 0.12, 700, 2200); tok(h, 165, 0.08, 0.26, 0.34); for (const at of [0.27, 0.31, 0.36]) ting(h, 2900, 0.05, at, 0.05); };
  P.gust = h => { h.air({ f: [[0, 260], [0.5, 880], [1.4, 300]], q: 1, a: [[0, 0], [0.45, 0.42], [0.8, 0.3], [1.4, 0]] }); h.air({ f: [[0.1, 620], [0.55, 1500], [1.3, 700]], q: 4, a: [[0.1, 0], [0.5, 0.12], [1.3, 0]] }); };
  P.lull = h => { h.air({ f: [[0, 760], [1.2, 230]], q: 1, a: [[0, 0], [0.05, 0.15], [1.2, 0]] }); [0, 0.1, 0.22, 0.37, 0.56, 0.82].forEach((at, i) => cloth(h, at, 0.07, 0.1 * (1 - i * 0.14), 900, 480, 0.8)); };          // and the canvas runs down to nothing
  P.draught = h => h.air({ f: [[0, 760], [0.35, 1320], [0.95, 820]], q: 3.4, a: [[0, 0], [0.3, 0.2], [0.6, 0.12], [0.98, 0]] });
  P.bath = h => { h.hit('tub', 1.3, (d, sr, r) => { ring(d, sr, [[98, 0.7, 0.5], [187, 1, 0.6], [263, 0.8, 0.45], [402, 0.6, 0.35], [655, 0.4, 0.25], [1130, 0.25, 0.14], [2300, 0.12, 0.07]]); ring(d, sr, [[187, 0.4, 0.4], [430, 0.3, 0.25], [905, 0.2, 0.15]], 0.13); puff(d, sr, r, { f: 1500, q: 0.5, long: 0.03, a: 0.8 }); }, { gain: 0.5 }); thud(h, 62, 0.2, 0, 0.45); };
  P.locked = h => { for (const [at, v] of [[0, 1], [0.09, 0.7], [0.16, 0.9], [0.36, 0.8], [0.43, 0.6]]) latch(h, at, 0.2 * v, 0.85); tok(h, 150, 0.05, 0.16, 0.2); };
  /* a flight of stairs let down on a rope */
  P.stairs = h => { ratchet(h, 0, 0.4, 24, 420, 0.14, 0.9); for (let i = 0; i < 6; i++) tok(h, 300 - i * 18, 0.05, 0.06 + i * 0.065, 0.26); thud(h, 72, 0.2, 0.47, 0.5); slab(h, 0.47, 0.3, 0.8); };
  P.yawn = h => beast(h, 'yawn', 1.3, { f: [[0, 190], [0.35, 270], [0.8, 220], [1.2, 120]], a: [[0, 0], [0.15, 0.3], [0.4, 0.8], [0.9, 0.5], [1.22, 0]], h: [[0, 0.1], [0.4, 0.12], [1.2, 0.2], [1.28, 0]], m: [[0, jaw('uh', 1.05)], [0.4, jaw('a', 1.1)], [0.9, jaw('o', 1.05)], [1.2, jaw('m', 1.05)]], soft: 0.6 }, 0.26);

  /* ---- a cardboard sea ---- */
  P.duck = h => h.glide({ wave: 'reed', f: [[0, 820], [0.06, 1180], [0.17, 760]], a: [[0, 0], [0.02, 0.2], [0.12, 0.14], [0.18, 0]], bp: 1900, q: 1.4 });
  P.rock = h => { thud(h, 88, 0.16, 0, 0.5); h.hit('scrape', 0.6, (d, sr, r) => hinge(d, sr, r, 62, 34, 0.5, [[310, 1, 0.03], [720, 0.5, 0.02], [1500, 0.2, 0.012]], -0.2), { gain: 0.24 }); };
  P.scrape = h => h.hit('scrape', 0.6, (d, sr, r) => hinge(d, sr, r, 62, 34, 0.5, [[310, 1, 0.03], [720, 0.5, 0.02], [1500, 0.2, 0.012]], -0.2), { gain: 0.22 });
  P.paddle = h => { h.air({ f: [[0, 500], [0.12, 1100], [0.3, 600]], q: 0.7, a: [[0, 0], [0.05, 0.12], [0.3, 0]] }); h.hit('dip', 0.2, (d, sr) => { blip(d, sr, 0.03, 380, 0.7, 0.09); blip(d, sr, 0.1, 620, 0.35, 0.06); }, { gain: 0.14 }); };
  P.swell = h => { h.air({ type: 'lowpass', f: [[0, 240], [0.8, 900], [1.8, 230]], a: [[0, 0], [0.75, 0.42], [1.8, 0]] }); };
  P.afloat = h => { h.hit('gloop', 0.4, GLOOP, { gain: 0.24, rate: 0.84 }); P.creak(h, { at: 0.12, v: 0.4 }); };
  P.spray = (h, o) => { const v = clamp((o.n || 9) / 15, 0.3, 1); h.air({ type: 'highpass', f: [[0, 1700], [0.3, 3400]], a: [[0, 0], [0.03, 0.09 * v], [0.32, 0]] }); for (let i = 0; i < 5; i++) h.hit('bubble' + i % 2, 0.12, (d, sr) => blip(d, sr, 0.002, i % 2 ? 560 : 700, 1, 0.07), { at: 0.12 + i * 0.07 + h.r.range(0, 0.05), gain: 0.13 * v, rate: h.r.range(1.1, 1.9) }); };
  P.bubbles = h => { for (let i = 0; i < 4; i++) h.hit('bubble' + i % 2, 0.12, (d, sr) => blip(d, sr, 0.002, i % 2 ? 560 : 700, 1, 0.07), { at: i * 0.12 + h.r.range(0, 0.04), gain: 0.16, rate: h.r.range(0.9, 1.4) }); };
  P.flap = h => { for (let i = 0; i < 3; i++) { cloth(h, i * 0.1, 0.07, 0.24 * (1 - i * 0.22), 500, 1500, 0.6); tok(h, 240, 0.02, i * 0.1 + 0.04, 0.14 * (1 - i * 0.22), { lp: 900 }); } };
  P.wheel = h => { ratchet(h, 0, 0.75, 10, 330, 0.28, 1.08); P.creak(h, { at: 0.1, v: 0.6 }); };
  P.shipbell = h => { for (const at of [0, 0.22]) ting(h, 1108, 0.9, at, 0.2); };

  /* ---- a school hall ---- */
  P.button = (h, o) => { const at = (o && o.at) || 0; P.pop(h, { at }); tok(h, 900, 0.02, at + 0.03, 0.1); };
  P.buttons = h => { for (const i of [0, 1, 2]) h.hit('popper', 0.1, (d, sr, r) => { ring(d, sr, [[640, 1, 0.03], [1380, 0.6, 0.02]]); puff(d, sr, r, { f: 1900, q: 0.7, long: 0.01, a: 0.8 }); }, { at: i * 0.27, gain: 0.34, rate: 1 + i * 0.12 }); };
  P.hay = h => { const k = h.r.int(0, 1); h.hit('hay' + k, 0.5, (d, sr, r) => { for (let i = 0; i < 46; i++) puff(d, sr, r, { at: 0.42 * Math.pow(r.next(), 1.2), f: r.range(2000, 5200), q: 1.1, long: r.range(0.003, 0.012), a: r.range(0.1, 0.9) }); }, { gain: 0.2 }); };
  P.hoist = h => { h.hit('pulley/long', 0.7, (d, sr, r) => hinge(d, sr, r, 34, 60, 0.62, [[1310, 1, 0.012], [2150, 0.5, 0.008]]), { gain: 0.15 }); };
  P.sitdown = h => { P.flop(h); P.camel(h); };
  P.scatter = h => { [[0, 520, 1500], [0.09, 640, 1750], [0.18, 430, 1300]].forEach(([at, a, b]) => slide(h, [[at, a], [at + 0.3, b]], 0.1, { wob: 0 })); for (let i = 0; i < 8; i++) tok(h, i % 2 ? 330 : 280, 0.03, 0.05 + i * 0.06, 0.18 * (1 - i * 0.08)); };
  P.ruler = h => { tok(h, 520, 0.04, 0, 0.4); tok(h, 520, 0.04, 0.16, 0.36); };

  /* ---- one chair ---- */
  P.jaw = h => { h.far(0.12); tok(h, 610, 0.03, 0, 0.32); tok(h, 480, 0.035, 0.1, 0.28); };
  P.hinge = h => h.hit('hinge', 0.34, (d, sr, r) => hinge(d, sr, r, 42, 60, 0.28, [[720, 1, 0.02], [1610, 0.5, 0.012]]), { gain: 0.14 });
  P.eyes = h => { tok(h, 1700, 0.012, 0, 0.17); tok(h, 1500, 0.012, 0.08, 0.15); };
  /* a very large switch, somewhere up in the dark, and one light */
  P.limelight = h => { h.far(0.2); clunk(h, 0, 0.4, 0.8); tok(h, 150, 0.07, 0.01, 0.4); h.glide({ wave: 'reed', f: [[0.02, 98], [0.4, 100], [0.9, 100]], a: [[0.02, 0], [0.12, 0.05], [0.9, 0]], lp: 700 }); };
  P.facedown = h => { h.far(0.15); cloth(h, 0, 0.16, 0.09, 1900, 800); slab(h, 0.16, 0.2, 0.9); };
  P.sit = h => { h.far(0.12); cloth(h, 0, 0.2, 0.08, 1300, 600); tok(h, h.big ? 170 : 240, 0.06, 0.16, 0.24); P.creak(h, { at: 0.2, v: 0.3 }); };

  /* ---- an empty theatre ---- */
  P.irondoor = h => { h.far(0.4); h.hit('iron', 1.1, (d, sr, r) => { hinge(d, sr, r, 12, 26, 0.95, [[118, 1, 0.1], [271, 0.7, 0.07], [640, 0.5, 0.05], [1370, 0.25, 0.03]], 0.15); }, { gain: 0.4 }); };
  P.hook = h => { ting(h, 1397, 0.22, 0, 0.16); tok(h, 420, 0.03, 0.005, 0.22); };
  /* a street, falling on its face */
  const WHUMP = (d, sr, r) => { puff(d, sr, r, { type: 'lp', f: 420, long: 0.24, a: 1.3, rise: 0.004 }); puff(d, sr, r, { f: 1300, q: 0.4, long: 0.08, a: 0.7, rise: 0.003 }); ring(d, sr, [[61, 1, 0.24], [128, 0.5, 0.14], [270, 0.3, 0.08]]); };
  P.flatfall = h => { h.far(0.4); h.air({ f: [[0, 260], [0.5, 900]], q: 0.7, a: [[0, 0], [0.45, 0.24], [0.53, 0]] }); h.hit('whump', 0.7, WHUMP, { at: 0.5, gain: 0.7 }); };
  /* the rope is let go, and three quarters of a second later so is the street */
  P['flat-loose'] = h => { h.far(0.3); P.hook(h); ratchet(h, 0.05, 0.62, 60, 1250, 0.14, 1.7); h.air({ f: [[0.1, 320], [0.74, 1300]], q: 0.8, a: [[0.1, 0], [0.6, 0.2], [0.76, 0.02]] }); };
  P['flat-down'] = h => { h.far(0.4); h.hit('whump', 0.7, WHUMP, { gain: 0.7 }); };
  /* What people leave in an orchestra pit. Mind the drums; and the piano; and whose is that? */
  P.pit = (h, o) => {
    const at = 0.62, n = ((Math.max(1, o.n | 0) - 1) % 6); h.far(0.5);
    if (n === 0) { h.drum('kick', at, 0.7); h.drum('snare', at + 0.02, 0.3); h.drum('crash', at + 0.05, 0.4, { len: 0.7, off: 0.3 }); } else if (n === 1) { [36, 37, 39, 40, 42, 43, 44, 46].forEach((k, i) => h.note('piano', k, at + i * 0.006, 1.3, 0.34)); thud(h, 80, 0.14, at, 0.3); }
    else if (n === 2) { h.note('tuba', 34, at, 0.34, 0.6, { to: 30, when: 0.2 }); h.air({ f: [[at + 0.36, 500], [at + 0.7, 900]], q: 1, a: [[at + 0.36, 0], [at + 0.45, 0.05], [at + 0.7, 0]] }); } else if (n === 3) h.hit('clatter0', 1.1, STANDS, { at, gain: 0.34 });
    else if (n === 4) { thud(h, 90, 0.12, at, 0.3); h.drum('tri', at + 0.55, 0.5); } else [36, 43, 50, 57].forEach((k, i) => h.note('pizz', k, at + i * 0.05, 0.9, 0.5));
  };
  /* It is so stupid that there is only one thing left to do. She goes first. */
  P['pair-laugh'] = h => {
    h.far(0.3); const she = (n, rate, f, o) => Object.assign({ n, rate, f, size: 1.12, vowel: 'a', air: 1, breathy: 0.25 }, o), he = (n, rate, f, o) => Object.assign({ n, rate, f, size: 0.94, vowel: 'o', air: 0.9, breathy: 0.3 }, o);
    [['e1', 0, 0.3, she(2, 5, 350, { snort: true })], ['g1', 0.42, 0.34, he(3, 4.4, 148)], ['e2', 0.86, 0.4, she(7, 5.6, 415, { first: 1.2 })], ['g2', 1.12, 0.46, he(6, 4.3, 176, { vowel: 'a' })], ['e3', 2.02, 0.36, she(6, 5.1, 445, { long: true })], ['g3', 2.3, 0.4, he(4, 4, 160, { long: true })]]
      .forEach(([k, at, gain, l]) => h.hit('pair/' + k, 2.2, (d, sr, r) => { const x = laugher(sr, r, l); d.set(x.subarray(0, d.length)); }, { at, gain: gain * 1.65 }));
  };
  /* The paint comes off the word while she holds the key, and each letter is the next note of the tune: peel({ n: 0 }) to 6.
     It stops where it always stops. P.unveil is the one that has been missing since the end of act six. */
  P.peel = (h, o) => {
    const n = clamp(o.n | 0, 0, 6), v = 0.3 + 0.045 * n; h.far(0.35); cloth(h, 0, 0.1, 0.1, 1700, 3400, 1.2); if (n > 5) return;
    [[[77, 0], [75, 0.18]], [[72, 0]], [[68, 0]], [[70, 0]], [[72, 0]], [[74, 0]]][n].forEach(([k, at]) => { h.note('clarinet', k, at, n || at ? 0.31 : 0.17, v * 0.8, { swell: n === 5 }); h.note('felt', k - 12, at, 0.9, v * 0.8); });
    const pad = { 0: [[56, 60, 65], 1.05], 3: [[58, 63, 67], 0.68], 5: [[56, 62, 65], 0.42] }[n]; if (pad) for (const k of pad[0]) h.note('strings', k, 0, pad[1], 0.2 + 0.03 * n, { swell: true, on: 0.15, off: 0.1 }); if (n === 0 || n === 3 || n === 5) h.note('pizz', n ? 46 : 44, 0, 0.5, 0.4);
  };
  P.unveil = (h, o) => {
    /* everybody leans forward while she says it, and it lands when she does: `at` is where her voice gets home */
    const at = o.at === undefined ? 0.85 : o.at; h.far(0.3); h.drum('tri', 0, 0.5); cloth(h, 0, at, 0.1, 700, 2600, 0.7); [56, 62, 65].forEach(n => h.note('strings', n, 0.02, at, 0.26, { swell: true, on: 0.3, off: 0.06 })); h.note('bass', 34, 0, at, 0.4);
    h.drum('kick', at, 0.5); h.drum('tri', at, 0.6); h.drum('crash', at, 0.32, { len: 1.1, off: 0.5 }); [[39, 0.56], [51, 0.4], [58, 0.37], [63, 0.4], [67, 0.4], [70, 0.37], [75, 0.5]].forEach(([n, v], i) => h.note('piano', n, at + i * 0.012, 2.2, v));
    h.note('trumpet', 67, at, 1.7, 0.35, { swell: true }); h.note('tuba', 39, at, 1.7, 0.47); [55, 58, 63, 67].forEach(n => h.note('strings', n, at, 2.2, 0.28, { on: 0.1, off: 0.5 })); h.note('clarinet', 75, at + 0.3, 1.4, 0.45, { swell: true }); [87, 91, 94, 99].forEach((n, i) => h.note('glock', n, at + 0.3 + i * 0.09, 0.9, 0.2));
  };
  /* HUP. The first time all night that pressing together is right. */
  P.hup = h => { h.note('tuba', 39, 0, 0.2, 0.8, { to: 51, when: 0.35 }); h.note('clarinet', 58, 0, 0.2, 0.66, { to: 70, when: 0.35 }); h.note('pizz', 63, 0.2, 0.4, 0.4); h.note('pizz', 70, 0.2, 0.4, 0.4); cloth(h, 0, 0.3, 0.16, 500, 1900); };
  /* the paint comes off, a letter at a time: letter({ n: 0 }) and up */
  P.letter = (h, o) => { const l = [63, 65, 67, 70, 72, 75, 77, 79, 82, 84, 87, 89, 91, 94]; cloth(h, 0, 0.1, 0.11, 1700, 3400, 1.2); h.note('felt', l[clamp(o.n | 0, 0, 13)], 0.05, 1, 0.34); h.note('box', l[clamp(o.n | 0, 0, 13)] + 12, 0.06, 0.8, 0.12); };

  /* ---- a town, at night ---- */
  P.train = h => { h.far(0.6); for (const [a, b] of [[0, 0.4], [0.58, 1.6]]) for (const [f, v] of [[277.2, 0.05], [349.2, 0.045], [466.2, 0.035]]) h.glide({ wave: 'reed', f: [[a, f * 0.95], [a + 0.08, f], [b - 0.1, f], [b, f * 0.96]], a: [[a, 0], [a + 0.09, v], [b - 0.14, v * 0.9], [b, 0]], lp: 1300 }); };
  P.dial = h => tok(h, h.big ? 900 : 1250, 0.014, 0, 0.3);
  P.press = h => { thud(h, 74, 0.14, 0, 0.42); ratchet(h, 0.1, 0.18, 30, 600, 0.14); clunk(h, 0.32, 0.24); };
  P.stamp = h => { thud(h, 82, 0.14, 0, 0.6); slab(h, 0.002, 0.34, 0.85); };
  P.lampon = h => { tok(h, 1500, 0.014, 0, 0.21); ting(h, 2794, 0.2, 0.01, 0.045); };
  P.lampout = h => tok(h, 1150, 0.016, 0, 0.24);
  P.starout = h => { h.far(0.3); h.note('box', h.r.pick([87, 91, 94, 99]), 0, 0.4, 0.13); };
  /* a light going all the way across a town, on a wire: five seconds */
  P.crossing = h => { h.far(0.3); h.note('strings', 82, 0, 4.8, 0.16, { swell: true, on: 1.4, off: 0.12 }); h.note('strings', 75, 0.4, 4.4, 0.12, { swell: true, on: 1.6, off: 0.12 }); for (let i = 0; i < 16; i++) h.note('box', [75, 82, 87, 94][i % 4], 0.15 + i * 0.3, 0.3, 0.05 + 0.002 * i); };

  /* ---- the House, asked for by name ---- */
  P.giggle = h => h.a.laugh(0.05); P.titter = h => h.a.laugh(0.18); P.chuckle = h => h.a.laugh(0.34); P.roar = h => h.a.laugh(1); P.cheer = h => { h.a.clap(1); h.a.ahh(); }; P.oh = (h, o) => h.a.oh(o);

  /* one turn of the handle, for things that usually go on */
  P.wind = h => P.gust(h); P.sea = h => P.swell(h); P.rain = h => h.hit('peas', 0.5, (d, sr, r) => { for (let i = 0; i < 40; i++) puff(d, sr, r, { at: 0.42 * r.next(), f: r.range(1300, 4600), q: 2, long: r.range(0.006, 0.02), a: Math.pow(r.next(), 2) }); }, { gain: 0.22 });
  P.engine = h => { if (!h.big) { ratchet(h, 0, 0.4, 42, 1650, 0.13, 1.1); return; } for (let i = 0; i < 6; i++) putt(h, i * 0.11, 0.3 - i * 0.03, 1 - i * 0.02); };
  /* the drummer, before a curtain */
  P.sticks = h => { h.drum('stick', 0, 0.75); h.drum('stick', 0.23, 0.9); };

  /* ---- the dummy, and after ---- */
  P.dummy = (h, o) => { h.far(0.12); const k = 1 + 0.03 * Math.min(6, o.n || 0); tok(h, 610, 0.03, 0, 0.3, { rate: k }); tok(h, 470, 0.035, 0.085, 0.26, { rate: k }); };
  /* It is only a card on the floor. It is a semitone out. */
  P['card-lit'] = (h, o) => { h.far(0.3); h.note('box', 82, 0, 1.4, 0.24); h.note('box', o.act === 7 ? 84 : 81, 0.5, 1.6, 0.18); };          // the last time, it is not
  P['card-down'] = h => P.facedown(h);
  P['exit-lit'] = h => { h.far(0.4); tok(h, 1300, 0.016, 0, 0.16); tok(h, 980, 0.02, 0.06, 0.12); h.glide({ wave: 'reed', f: [[0.08, 99], [0.5, 100], [1.4, 100]], a: [[0.08, 0], [0.2, 0.05], [0.7, 0.03], [1.4, 0]], lp: 620 }); };
  /* the great big lever, the other way */
  P['mains-off'] = h => { h.far(0.5); clunk(h, 0, 0.46, 0.8); thud(h, 62, 0.24, 0.004, 0.5); h.glide({ wave: 'reed', f: [[0.03, 100], [0.3, 98], [1.5, 31]], a: [[0.03, 0], [0.07, 0.13], [0.7, 0.05], [1.5, 0]], lp: 640 }); };
  /* one lamp, on a stand, on three wheels, and one of the wheels */
  P.trolley = h => { h.far(0.35); h.air({ type: 'lowpass', f: [[0, 260], [1, 420], [2.2, 240]], a: [[0, 0], [0.3, 0.2], [1.7, 0.18], [2.2, 0]] }); for (let i = 0; i < 5; i++) { const at = 0.12 + i * 0.4; chirp(h, at, 1750 + i % 2 * 160, 2150 + i % 2 * 160, 0.09, 0.035 + 0.008 * (i % 2)); } tok(h, 240, 0.06, 2.2, 0.3); tok(h, 330, 0.04, 2.27, 0.14); };

  /* other names for the same things: nobody remembers what a prop is called */
  const SAME = {
    receiver: 'handset pickup-phone unhook phoned', hush: 'word-lost wordlost swallowed', hangup: 'hang-up hungup putdown-phone', dialling: 'dialing', 'two-waiting': 'waiting', through: 'gotthrough wordthrough', 'call-boy': 'callboy beginners knocking', knock: 'knocks', breath: 'inhale breathe', sniff: 'sniffs',
    cloth: 'collar rustle clothes', unroll: 'poster posters wallpaper scroll', paper: 'ticket leaflet', cut: 'knife saw', munch: 'eat eaten eating chew', teacup: 'cup saucer saucers', tea: 'pourtea', order: 'orders', served: 'serve delivered', returned: 'sendback sent-back cold wah wahwah trombone', steam: 'steams',
    sizzle: 'hotplate hot-plate', snuff: 'blowout blownout out puffout', slop: 'slops spill spilt', spoonful: 'spoon sip', cloche: 'lid', till: 'cash cashtill chaching', turntable: 'revolve revolving stageturn turnstage turning', swingdoor: 'swing velvetdoor', 'bell-down': 'belldown nobell bellheld',
    floor: 'floorboard floorboards boards creaky', springs: 'bed bedsprings mattress', lift: 'dumbwaiter dumb-waiter', arrive: 'tray', hatch: 'cupboard', laundry: 'basket', seesaw: 'see-saw ironingboard ironing', window: 'sash casement', gust: 'windgust blow', draught: 'draft', bath: 'tub bathtub bathfall', locked: 'rattle', stairs: 'staircase banisters bannisters stairsdown ramp', yawn: 'yawns',
    duck: 'rubberduck rubber-duck', rock: 'rocks aground', paddle: 'oar row', swell: 'tide wave', bubbles: 'bubble fish goldfish', flap: 'flag sail flaps', wheel: 'helm shipswheel turnabout about', shipbell: 'ships-bell', crank: 'derek windingup', foghorn: 'hooter',
    button: 'popper', buttons: 'buttoned', hay: 'straw bale', hoist: 'string pulley winch', sitdown: 'camelsit', scatter: 'kings scattered', ruler: 'desk', coconuts: 'gallop hooves', clop: 'hoof trot', bump: 'bounce',
    jaw: 'dummyjaw', hinge: 'hinges', eyes: 'eye', limelight: 'spot spotlight lights houselights', facedown: 'putdown laydown', sit: 'sits', page: 'pages wrongpage', irondoor: 'iron shutter safetycurtain', hook: 'cleat', flatfall: 'flat-fall scenery sceneryfall', hup: 'heave', letter: 'letters paint', shimmer: 'colour color colours', clack: 'fallenword worddrop',
    train: 'trainwhistle', dial: 'dialtick notch', press: 'print printing printer', stamp: 'thump', lampon: 'windowon lamp-on', lampout: 'windowout lamp-out lightsout', starout: 'starsout', crossing: 'wire travelling', smash: 'crash', china: 'tinkle', boom: 'bang explosion cannon', slideup: 'swanee', honk: 'toot', ding: 'servicebell', whoosh: 'swish swoosh', tada: 'ta-da', drip: 'drips', tick: 'click',
  };
  for (const k in SAME) if (P[k]) for (const a of SAME[k].split(' ')) if (a && !P[a]) P[a] = P[k];
  /* 'Bell down', 'bell_down' and 'bellDown' are all the same bell. */
  const plain = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, ''), shelf = {}; for (const k in P) if (!own(shelf, plain(k))) shelf[plain(k)] = P[k];
  G.prop = name => own(P, name) || own(shelf, plain(name));

  /* ---- things that go on ----
     sec long, joined up at the ends, and made one side at a time: one(d, sr, r, side, A). The long ones stop for breath now and then. loud(v), rate(v) and lp(v) say what turning it up does. */
  /* Noise that meets its own tail. */
  function* seam(d, sr, r, go) { const n = d.length, x = Math.floor(Math.min(0.25 * sr, n / 3)), head = new Float32Array(x); for (let i = -Math.floor(sr * 0.05); i < 0; i++) go(r.next() * 2 - 1, i); for (let i = 0; i < n + x; i++) { if ((i & 16383) === 16383) yield; const y = go(r.next() * 2 - 1, i % n); if (i < x) head[i] = y; else if (i < n) d[i] = y; else { const u = (i - n) / x; d[i - n] = head[i - n] * Math.sqrt(u) + y * Math.sqrt(1 - u); } } return d; }
  /* A few dozen people, each saying something to somebody else. */
  function* talk(d, sr, r, A, n, sec, lo, hi) { for (let i = 0; i < n; i++) { if (i % 8 === 7) yield; const x = A.mumble(r.int(0, 11)).getChannelData(0), k = r.range(0.88, 1.14), a = r.range(lo, hi), m = Math.floor((x.length - 2) / k), from = Math.floor(r.next() * (sec * sr - m - 1)); for (let q = 0, u = 0; q < m; q++, u += k) { const f = u | 0; d[from + q] += a * (x[f] + (x[f + 1] - x[f]) * (u - f)); } } }
  /* dried peas in a drum */
  B.rain = { sec: 3.7, gain: 0.32, off: 0.6, on: 0.5, lp: v => lerp(2600, 6500, v), *one(d, sr, r) { const lp = sieve('lp', 900, 0.5, sr), bp = sieve('bp', 3100, 0.5, sr); yield* seam(d, sr, r, x => lp(x) * 0.12 + bp(x) * 0.13); for (let i = 0; i < 620; i++) { if (i % 90 === 89) yield; puff(d, sr, r, { at: r.next() * 3.69, f: r.range(1300, 4600), q: 2, long: r.range(0.006, 0.02), a: 0.75 * Math.pow(r.next(), 3), loop: true }); } } };
  /* canvas over a slatted drum, with a handle */
  B.wind = { sec: 4, gain: 0.5, off: 0.5, on: 0.3, rate: v => lerp(0.72, 1.2, v), lp: v => lerp(700, 2600, v), *one(d, sr, r, c) { const a = sieve('bp', 430, 0.9, sr), b = sieve('bp', 860, 1.6, sr); yield* seam(d, sr, r, (x, i) => { const t = i / sr, slat = 0.72 + 0.28 * Math.sin(TAU * 13 * t + c), turn = 0.62 + 0.38 * Math.sin(TAU * t * 0.75 + c * 0.4) * Math.sin(TAU * t * 0.25); return (a(x) + b(x) * 0.5 * (0.5 + 0.5 * turn)) * slat * turn; }); } };
  /* a tray of peas, tipped one way and then the other */
  B.sea = { sec: 7.2, gain: 0.34, off: 1, on: 0.8, lp: v => lerp(900, 3200, v), *one(d, sr, r, c) { const lp = sieve('lp', 620, 0.5, sr), bp = sieve('bp', 1700, 0.5, sr); yield* seam(d, sr, r, (x, i) => { const u = i / sr / 3.6 + c * 0.06, w = Math.pow(0.5 - 0.5 * Math.cos(TAU * u), 1.8); return lp(x) * (0.16 + 0.8 * w) + bp(x) * 0.42 * Math.pow(w, 2); }); for (let i = 0; i < 200; i++) { if (i % 90 === 89) yield; const t = r.next() * 7.19, w = Math.pow(0.5 - 0.5 * Math.cos(TAU * (t / 3.6 + c * 0.06)), 3); puff(d, sr, r, { at: t, f: r.range(1500, 3600), q: 1.8, long: 0.01, a: 0.4 * w * r.next(), loop: true }); } } };
  /* four cylinders, one of them unwell */
  B.engine = { sec: 1.52, gain: 0.42, off: 0.1, on: 0.08, loud: v => 0.32 + 0.68 * v, rate: v => lerp(0.72, 1.62, v), lp: v => lerp(650, 1900, v), one: (d, sr, r, c) => { const n = 16, sec = d.length / sr, gap = sec / n; for (let i = 0; i < n; i++) { const a = [1, 0.62, 0.84, 0.5][i % 4] * (i === 11 ? 0.25 : 1), at = i * gap + 0.0005 + (i ? r.range(-0.004, 0.004) : 0), m = [[66, 0.8 * a, 0.11], [134, 0.55 * a, 0.07], [270, 0.2 * a, 0.035]]; ring(d, sr, m, at); puff(d, sr, r, { at, f: 238, q: 0.8, long: 0.045, a: 0.9 * a, loop: true }); puff(d, sr, r, { at: at + gap * 0.45, f: 2100, q: 1.4, long: 0.007, a: (c ? 0.13 : 0.17) * a, loop: true }); } } };
  /* hers has a key in the side */
  B.toy = { sec: 1, gain: 0.13, off: 0.07, on: 0.05, loud: v => 0.4 + 0.6 * v, rate: v => lerp(0.75, 1.4, v), one: (d, sr, r, c) => { const n = 42; for (let i = 0; i < n; i++) { const at = i / n + 0.0004, a = i % 7 === 0 ? 1 : i % 2 ? 0.55 : 0.75; if (at < 0.97) ring(d, sr, [[1420 + (c ? 40 : 0), 0.8 * a, 0.012], [2950, 0.5 * a, 0.008], [5100, 0.2 * a, 0.005]], at); puff(d, sr, r, { at, f: 3300, long: 0.004, a: 0.5 * a, loop: true }); } } };
  B.drumroll = { sec: 1.84, gain: 0.5, off: 0.03, on: 0.08, loud: v => Math.pow(v, 1.3), lp: v => lerp(2400, 7000, v), *one(d, sr, r, c) { const n = 46; for (let i = 0; i < n; i++) { if (i % 12 === 11) yield; const at = i * 0.04 + (i ? r.range(-0.003, 0.003) : 0) + c * 0.0004, a = (i % 2 ? 0.8 : 1) * r.range(0.85, 1.1); puff(d, sr, r, { at, f: 2000, q: 0.5, long: 0.09, a: 0.8 * a, loop: true }); puff(d, sr, r, { at, type: 'hp', f: 3800, long: 0.12, a: 0.35 * a, loop: true }); puff(d, sr, r, { at, f: 210, q: 2.4, long: 0.07, a: 1.1 * a, loop: true }); } } };
  /* three hundred people looking for the other sleeve */
  B.stairs = { sec: 8.3, gain: 0.5, off: 1.4, on: 1, lp: v => lerp(700, 1900, v), *one(d, sr, r, c, A) { const lp = sieve('bp', 420, 0.5, sr); yield* seam(d, sr, r, x => lp(x) * 0.07); for (let i = 0; i < 95; i++) { if (i % 40 === 39) yield; const at = r.next() * 8, f = r.range(120, 260), a = 0.5 * r.range(0.3, 1); ring(d, sr, [[f, a, 0.05], [f * 2.4, a * 0.4, 0.03]], at); puff(d, sr, r, { at, f: 800, q: 0.6, long: 0.03, a: a * 0.7, loop: true }); } yield* talk(d, sr, r, A, 20, 8.3, 0.05, 0.16); } };
  /* one landlady, on her way up, with all her keys */
  B.climb = { sec: 5.12, gain: 0.6, off: 0.05, on: 0.05, lp: v => lerp(900, 3400, v), one: (d, sr, r, c) => { for (let i = 0; i < 8; i++) { const at = 0.01 + i * 0.64, f = i % 2 ? 104 : 92, k = r.range(0.85, 1.1); ring(d, sr, [[f, 1.3 * k, 0.09], [f * 2.1, 0.8 * k, 0.05], [f * 4.6, 0.35 * k, 0.03]], at); puff(d, sr, r, { at, f: 520, q: 0.6, long: 0.03, a: 0.9 * k }); if (i === 2 || i === 6) hinge(d.subarray(Math.floor((at + 0.05) * sr)), sr, r, 34, 60, 0.34, [[466, 0.2, 0.024], [1010, 0.14, 0.018], [1840, 0.08, 0.012]], 0.25); for (let j = 0; j < 4; j++) ring(d, sr, [[r.range(3000, 4600), 0.13 * r.next(), 0.07]], at + 0.09 + j * 0.035 + (c ? 0.004 : 0)); } } };
  /* somebody's scarf, getting longer */
  B.knit = { sec: 2.6, gain: 0.3, off: 0.03, on: 0.02, rate: v => lerp(0.85, 1.25, v), one: (d, sr, r) => { for (let i = 0; i < 9; i++) { const at = 0.004 + i * 2.6 / 9; for (const [k, a] of [[0, 1], [0.085, 0.6]]) { ring(d, sr, [[2050 * r.range(0.97, 1.03), a, 0.018], [4300, a * 0.4, 0.01]], at + k); puff(d, sr, r, { at: at + k, f: 3000, long: 0.005, a: 0.5 * a }); } puff(d, sr, r, { at: at + 0.12, f: 1500, q: 0.7, long: 0.05, a: 0.06, rise: 0.02 }); } } };
  /* it has been running since she got in */
  B.meter = { sec: 4, gain: 0.3, off: 0.04, on: 0.04, rate: v => lerp(0.8, 1.2, v), one: (d, sr, r) => { for (let i = 0; i < 8; i++) { const at = 0.004 + i * 0.5; ring(d, sr, [[i % 2 ? 1250 : 1480, 1, 0.016], [3300, 0.5, 0.01]], at); puff(d, sr, r, { at, f: 2600, long: 0.004, a: 0.5 }); } for (let i = 0; i < 5; i++) ring(d, sr, [[1900, 0.5, 0.01], [3900, 0.3, 0.007]], 3.62 + i * 0.03); ring(d, sr, [[2637, 0.35, 0.22]], 3.76); } };
  /* the House, waiting: bigger than quiet, smaller than talk */
  B.murmur = { sec: 7.7, gain: 0.3, off: 0.5, on: 0.8, lp: v => lerp(500, 1500, v), one: (d, sr, r, c, A) => talk(d, sr, r, A, 34, 7.7, 0.06, 0.24) };
  /* one bulb */
  B.bulb = { sec: 2, gain: 0.05, off: 0.6, on: 0.6, one: (d, sr, r, c) => { for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = (0.6 * Math.sin(TAU * 100 * t) + 0.3 * Math.sin(TAU * 200 * t + 1) + 0.12 * Math.sin(TAU * 300 * t + c)) * (0.9 + 0.1 * Math.sin(TAU * t)); } } };

  /* ---- the cue sheet ---- */
  /* where it is in the picture, if the picture has come closer or gone for a walk */
  const side = x => clamp((S.near ? (x - S.near.x) * (S.near.k || 1) : x - 480) / 384, -1, 1) * 0.65;
  /* where the people who are not on the stage are sitting or standing */
  const PLACE = { hatman: 0.4, hat: 0.4, nine: 0.1, mother: -0.15, landlady: -0.35, cue: 0, teacher: 0.3 };
  const FELT = { edie: 34.1, gus: 46.7 };                       // how far one step takes them
  const S = { world: null, tick: -1, on: 0, id: null, act: null, walked: { edie: 0, gus: 0 }, foot: { edie: 0, gus: 0 }, car: { edie: 0, gus: 0 }, roll: 0, rolled: 0, falls: 0, busy: 0, base: null, moves: false, open: 0, card: false, off: null, line: null, bell: false, ride: 0, later: [], knock: {}, near: null, beds: null, gone: 0, going: 0 };
  const KNOCK = new Set(['bonk', 'bump', 'clang', 'land', 'launch', 'flutter', 'squash']);
  const after = (ticks, f) => S.later.push([S.on + ticks, f]);
  /* Is there anybody out there to laugh? */
  const full = d => !!(d && d.def && /^[1-6]\./.test(d.def.id) && !d.def.bare && !(d.house && d.house.empty > 0.3));
  /* How far something has been turned up, whatever they called it. */
  const amount = (e, or) => { for (const k of ['level', 'to', 'v', 'size']) if (typeof e[k] === 'number') return e[k]; return e.on === false ? 0 : or; };
  /* Beds, by any other name, and how loud each one is if nobody says. */
  const BED = { climbing: 'climb', tread: 'climb', going: 'stairs', leaving: 'stairs', exodus: 'stairs', waves: 'sea', water: 'sea', gale: 'wind', storm: 'wind', breeze: 'wind', gust: 'wind', cab: 'engine', car: 'engine', motor: 'engine', taxi: 'engine', drizzle: 'rain', shower: 'rain', knitting: 'knit', needles: 'knit', ticking: 'meter', roll: 'drumroll', crowd: 'murmur', chatter: 'murmur', house: 'murmur', hubbub: 'murmur', hum: 'bulb', ghostlight: 'bulb', lamp: 'bulb' };
  const EASY = { rain: 0.45, wind: 0.5, sea: 0.45, engine: 0.3, toy: 0.3, drumroll: 0.3, stairs: 0.7, climb: 0.5, knit: 0.6, meter: 0.45, murmur: 0.5, bulb: 0.5 };
  /* What each place sounds like if the scene does not say. Rain, on strings. */
  const PLACES = { street: { rain: 0.35 }, passage: { rain: 0.25 }, bare: { bulb: 0.5 }, pit: { bulb: 0.4 } };
  /* In the boarding house, the stairs are only ever Mrs Pickles. */
  const bedOf = name => (own(B, name) ? (name === 'stairs' && S.act === 2 ? 'climb' : name) : own(BED, plain(name)));
  /* Cues that may be asked for as if they were noises: d.sfx('phone', { on: true }) is as good as d.emit('phone', { on: true }). */
  const CUE = new Set(['engaged', 'phone', 'beeps', 'muffle', 'laugh', 'clap', 'giggle', 'cough', 'gasp', 'ahh', 'ooh', 'latelaugh', 'vamp', 'stopdead', 'silence', 'music', 'level', 'rimshot', 'tone', 'toneoff']);

  /* ---- the band's end of it ----
     Most pieces are played at one strength. Those marked `moves` in the score play up when there is something to play up to. */
  function play(A, name, o) {
    const p = name && G.readScore ? G.readScore(name) : null; S.moves = !!(p && p.moves && S.base === null);
    A.music(name || null, Object.assign({}, o, { level: S.base !== null ? S.base : p ? p.level + (p.moves ? 0.6 * S.busy - 0.1 : 0) : undefined }));
  }
  /* The band stops for a joke, and comes back when it is over. */
  function resume(A, ticks, level) { const name = S.off; if (name) after(ticks, () => { if (S.off !== name) return; S.off = null; if (level !== undefined) { S.moves = false; A.music(name, { level }); } else play(A, name); }); }

  /* The big finish goes past every room they have been in, as fast as they can drive it, and the band goes with them:
     who calls what, and which part that is. RIDING is where each scene of it finds them. The last is a silence, and a very small tide. */
  const RIDE = [['edie', 'TAXI', 'street'], ['gus', 'LAMP', 'tunnel'], ['edie', 'ANVIL', 'rooms'], ['gus', 'FEATHER', 'stairs'], ['edie', 'MOON', 'sea'], ['gus', 'SOUP', 'soup'], ['edie', 'SHEEP', 'stable'], ['edie', 'TAXI', 'ramp'], ['gus', 'MOON', 'air tide']], RIDING = { 7.5: 'street', 7.51: 'street', 7.52: 'tunnel', 7.53: 'stairs', 7.54: 'sea', 7.55: 'stable', 7.56: 'ramp' };
  function follow(A, e) {
    if (A.playing !== 'finish' || S.ride < 0) return; const i = RIDE.findIndex((x, k) => k >= S.ride && k <= S.ride + 2 && x[0] === e.by && x[1] === e.word); if (i < 0) return;
    S.ride = i; A.music('finish', { part: RIDE[i][2], after: i === 0 });
  }

  const bed = (A, n, v, o) => { if (n === 'stairs') S.going = -1; if (n === 'engine' && S.act === 8) cab(A, v); else A.loop(n, v, o); };
  /* The last taxi of the evening. It pulls away to the right, and takes its time going out of hearing. */
  function cab(A, v) { if (!v) { S.later = []; A.loop('engine', 0, { off: 0.8 }); return; } for (let i = 0; i <= 10; i++) after(i * 10, () => A.loop('engine', v * (0.55 + 0.1 * i), { pan: 0.36 + 0.03 * i })); }

  function cue(A, e, w, d, all) {
    const p = e.who && w && w[e.who], x = e.x !== undefined && e.x !== null ? e.x : p ? p.cx : undefined, o = { who: e.who, pan: e.pan !== undefined ? e.pan : x === undefined ? 0 : side(x) }, act = d && d.def ? d.def.act : undefined, bare = act === 7 && A.playing !== 'finish'; if (w && w.young) o.young = true;
    switch (e.kind) {
      /* the band */
      case 'scene': scene(A, e, d); return;
      case 'music': S.off = null; S.open = 0; S.card = false; if (e.part) S.ride = -1; S.base = typeof e.level === 'number' ? e.level : null; play(A, e.name, e); return;
      case 'level': S.base = amount(e, 0.6); S.moves = false; A.level(S.base); return;
      case 'vamp': A.vamp(e.on !== false); return;
      case 'stopdead': case 'silence': S.off = null; S.roll = 0; A.loop('drumroll', 0); A.stopDead(); return;
      case 'loop': case 'bed': { const n = bedOf(e.name); if (n) bed(A, n, amount(e, EASY[n]), x === undefined ? undefined : o); return; }
      case 'muffle': A.muffle(amount(e, 0.7)); return;
      /* the telephone */
      case 'beeps': S.roll = 0; A.loop('drumroll', 0); for (const n of ['crossing', 'dialling', 'strike']) A.cut(n); A.beeps(); if (d && d.gag && d.gag.state === 'first') { const g = d.gag; after(112, () => { if (d.gag === g && g.state === 'first') S.roll = 1; }); } return;
      case 'engaged': A.engaged(e.on !== false, { phase: e.phase, beep: e.beep, gap: e.gap }); return;
      /* and one that a scene is counting for itself: a pulse of n ticks. The piano knows when it is beaten. */
      case 'tone': if (e.on === false) { A.engaged(false); return; } S.off = null; if (A.playing) A.stopDead(); A.pulse((e.n || 18) / 60); return;
      case 'toneoff': case 'tone-off': A.engaged(false); return;
      case 'phone': A.cut('crossing'); A.phone(e.on !== false, o); return;
      /* people */
      case 'line': say(A, e, w, o, d); return;
      case 'laugh': A.laugh(amount(e, 0.5)); return;
      case 'giggle': if (!all.some(k => k.kind === 'laugh')) A.laugh(amount(e, 0.1)); return;
      case 'clap': A.clap(amount(e, 0.5)); return;
      case 'cough': case 'gasp': case 'ahh': case 'ooh': A[e.kind](); return;
      case 'latelaugh': A.lateLaugh(); return;
      case 'regular': A.sfx('seat', { pan: 0.4, gain: 1.2 }); A.sfx('hat', { pan: 0.2 }); after(24, () => A.clap(0.3)); return;
      /* the joke at the end */
      case 'drumroll': if (e.on === false) { S.roll = 0; A.loop('drumroll', 0); resume(A, 30); return; } if (e.long) { S.roll = 3; return; } S.off = A.playing || S.off; A.stopDead(); A.sfx('sting'); S.roll = 1; return;
      case 'rimshot':
        S.roll = 0; A.loop('drumroll', 0); A.sfx('rimshot'); if (!all.some(k => k.kind === 'gag')) resume(A, 100);
        if (S.open) { S.open = 0; S.busy = 0.4; A.vamp(false); } return;
      case 'gag': { const g = (G.GAGS && G.GAGS[e.name]) || {}; resume(A, g.quiet ? 210 : (g.long || 138) - 6 - (e.at || 10), g.quiet ? 0.2 : undefined); return; }
      case 'turn': if (e.gag) { S.roll = S.roll === 1 ? 2 : 0; A.loop('drumroll', 0); A.sfx('turn', Object.assign(o, { word: e.word, gag: true })); return; } S.busy = 1; A.sfx('turn', Object.assign(o, { word: e.word })); follow(A, e); return;
      case 'puff': case 'burst': case 'jolt': case 'squash': return;
      /* nothing to say. Unless they were only turning a page */
      case 'dots': if (d && (d.sheet || (d.def && d.def.last))) return; A.sfx('dots', o); return;
      /* accidents */
      case 'fall':
        A.sfx('fall', Object.assign(o, { why: e.why, wet: !!(w && w.sea && w.sea.on !== false), bare }));
        if (full(d) && !all.some(k => k.kind === 'laugh')) { const s = [0.34, 0.28, 0.2, 0.14][S.falls++]; if (s) after(50, () => A.laugh(s)); } return;
      case 'cover': A.sfx('cover', o); if (full(d)) after(8, () => { A.laugh(0.3); A.clap(0.22); }); return;
      case 'land': if (p && p.still && p.unseen) return; if ((e.v || 0) > 1.2 && e.shape !== 'ANVIL') A.sfx(e.shape === 'TAXI' ? 'bump' : 'land', Object.assign(o, { v: e.shape === 'TAXI' ? e.v * 0.4 : e.v, on: skin(e.on), shape: e.shape, gain: e.shape === 'FEATHER' ? 0.3 : 1 })); return;
      case 'launch': A.sfx('launch', Object.assign({}, e, o)); if (d && d.def && d.def.id === '7.55' && e.v > 4) A.holdBreath(0.95); return;          // off the top of the ramp
      case 'bonk': if (e.shape === undefined && p && p.shape === 'FEATHER') { A.sfx('flutter', Object.assign(o, { gain: 0.6 })); return; } A.sfx('bonk', o); return;
      case 'clang': A.sfx('clang', Object.assign(o, { v: e.v })); return;
      /* Boards going is a crate of crockery, until there is nobody left to laugh at one. A bale of straw is only a thump. */
      case 'smash': A.sfx(bare ? 'plankbreak' : 'smash', o); return;
      case 'crash': A.sfx('thud', o); return;
      case 'bump': A.sfx('bump', Object.assign(o, { v: e.v, shape: e.shape })); return;
      /* cards and paper */
      case 'cards':
        if (e.edie) A.sfx('card', { who: 'edie', pan: -0.4 }); if (e.gus) after(e.edie ? 5 : 0, () => A.sfx('card', { who: 'gus', pan: 0.4 }));
        if (S.open && e.edie) { S.open = 4; A.music('street', { level: 0.2 }); A.vamp(true); } return;
      case 'sheet': A.sfx('sheet'); if (e.sheet === 'number') { if (full(d)) A.loop('murmur', 0.5); if (S.open === 1) { S.open = 2; A.music('overture', { part: 'tuning', level: 0.7 }); } else if (A.playing) { S.card = true; A.vamp(true); } } return;
      case 'cue': A.sfx('cuebell', { gain: 0.7 + 0.15 * (e.level || 1) }); return;
      case 'curtain':
        A.sfx(e.up === false ? 'curtaindown' : 'curtain'); if (e.up === false) return; if (A.bedAt.murmur) A.loop('murmur', (S.beds && S.beds.murmur) || 0);
        if (S.open === 2) { S.open = 3; A.sfx('sticks'); A.music('overture', { part: 'up', then: null, now: 0.46, level: 0.7 }); } if (S.card) { S.card = false; A.vamp(false); } return;
      case 'sfx': {
        const n = plain(e.name || ''), b = bedOf(e.name); if (CUE.has(n)) { cue(A, Object.assign({}, e, { kind: n, name: undefined }), w, d, all); return; }
        /* a gust is one gust, unless they say when it starts and stops */
        if (b && (typeof e.on === 'boolean' || (typeof e.level === 'number' && (own(B, n) || !G.prop(e.name))))) { bed(A, b, amount(e, EASY[b]), x === undefined ? undefined : o); return; }
        if (!e.who && typeof e[0] === 'string') { const q = w && w[o.who = e[0] === 'e' ? 'edie' : 'gus']; if (q) o.pan = side(q.cx); }          // a bare name, which arrives in letters
        /* nobody plays under this, or after it */
        if (n === 'chord') A.music(null, { fade: 0.5 });
        if (n === 'unveil') { const l = all.find(k => k.kind === 'line'), home = l && G.babble(l.who, l.text, l.mood).notes.find(k => k.n % 12 === 3); if (home) o.at = home.t; }
        A.sfx(e.name, Object.assign({}, e, o, { act })); return;
      }
      default: if (own(P, e.kind)) A.sfx(e.kind, Object.assign({}, e, o, { act }));
    }
  }
  const skin = s => (s && (s.skin || (s.isLine ? 'wood' : s.as ? 'card' : ''))) || '';

  /* ---- a new scene ----
     Opening night is a special case. They tune up while the first card is read; two taps of a stick, a flourish for the curtain;
     and then the band waits, like everybody else, to hear whether the joke still works. */
  function scene(A, e, d) {
    const def = (d && d.def) || {}; S.falls = 0; S.roll = 0; S.busy = 0; S.card = false; S.ride = Math.max(0, RIDE.findIndex(x => x[2] === own(RIDING, def.id))); S.base = typeof def.level === 'number' ? def.level : null; S.open = def.id === '1.1' ? 1 : 0;
    /* A telephone left off the hook stays off until the act is over. A bell never rings on into another scene. And a scene tried again starts as it started. */
    if (S.id === def.id) { A.engaged(!!S.line, S.line); A.phone(S.bell); } else { A.phone(false); if (S.act !== def.act) A.engaged(false); S.line = A.lineOn; S.bell = false; } S.id = def.id; S.act = def.act;
    A.muffle(def.muffle || 0); const name = e.music !== undefined ? e.music : S.off || A.playing; S.off = null; A.vamp(false); if (S.open) A.music(null, { fade: 1 }); else play(A, name, { speed: def.speed || 1, part: name === 'finish' ? (def.id === '7.56' ? 'street' : own(RIDING, def.id)) : undefined, after: def.id !== '7.56' });
    const beds = def.beds || own(PLACES, String(def.set)) || {}; for (const n in B) { const v = beds[n] || 0; if (v || A.bedAt[n]) A.loop(n, v); } S.beds = beds; S.gone = d && d.house ? d.house.empty || 0 : 0; S.going = 0;
  }
  /* Where a voice comes from: the speaker, or wherever the line was hung up. */
  function place(e, p, o, d) {
    if (e.pan !== undefined || p) return o.pan; const n = d && d.lines && d.lines.find(k => k.who === e.who); let at = n && n.at; try { if (typeof at === 'function') at = at(); } catch (err) { at = null; }
    return at && typeof at.x === 'number' ? side(at.x) : PLACE[e.who] || 0;
  }
  function say(A, e, w, o, d) {
    const p = w && w[e.who], q = { mood: e.mood, pan: place(e, p, o, d), young: !!(w && w.young && p) }, text = String(e.text === undefined ? '' : e.text);
    /* the man in the tall hat has got one */
    if (/^(hatman|hat)$/.test(e.who) && /^\W*ha\b/i.test(text)) { A.lateLaugh(); after(30, () => A.say(e.who, text.replace(/^\W*ha\W*/i, ''), q)); return; }
    if (/^(hatman|hat)$/.test(e.who) && /^\W*OH!/.test(text)) { A.oh({ far: true }); after(44, () => A.say(e.who, text.replace(/^\W*OH\W*/, ''), q)); return; }
    A.say(e.who, text, q);
  }
  /* Somebody walking: a tap for every step they are drawn taking. */
  function walk(A, p) {
    if (p.shape || p.away || p.flat || p.unseen || !p.ground || p.bow || Math.abs(p.vx) < 0.35) { S.walked[p.id] = Math.max(S.walked[p.id], FELT[p.id] * 0.6); return; }
    S.walked[p.id] += Math.abs(p.vx); if (S.walked[p.id] < FELT[p.id]) return; S.walked[p.id] = 0; S.foot[p.id] ^= 1; A.sfx('step', { who: p.id, foot: S.foot[p.id], on: skin(p.ground), pan: side(p.cx), gain: 0.55 + 0.16 * Math.abs(p.vx) });
  }
  /* Somebody being driven. */
  function drive(A, p, young) {
    const bed = (p.id === 'gus') === !young ? 'engine' : 'toy', going = p.shape === 'TAXI' && !p.away && !p.stuck, v = going ? clamp(0.06 + Math.abs(p.vx) / (p.as ? p.as.run * 1.1 : 6), 0.06, 1) : 0;
    if (going || S.car[p.id]) { S.car[p.id] += (v - S.car[p.id]) * (going ? 0.2 : 1); A.loop(bed, S.car[p.id], { pan: side(p.cx) }); }
  }
  /* The drummer watches the House. As it leans in, he leans in. If nothing comes of it, he gives up. */
  function drummer(A, d) {
    if (S.roll === 3) { S.rolled++; A.loop('drumroll', S.rolled < 40 ? 0.36 : Math.max(0.16, 0.36 - (S.rolled - 40) * 0.001)); return; }          // for as long as his arms last
    if (S.roll === 1) { S.rolled++; if (S.rolled > 420 && !(d && d.gag)) { S.roll = 0; A.loop('drumroll', 0); resume(A, 20); return; } A.loop('drumroll', S.rolled < 50 ? 0.42 : Math.max(0.24, 0.42 - (S.rolled - 50) * 0.002)); } else S.rolled = 0;
    if (S.roll === 2) A.loop('drumroll', d && d.house && d.gag ? clamp(d.house.lean, 0, 1) * 0.72 : 0);
  }
  /* The band plays up when there is something to play up to. */
  function spirits(A, w) {
    const moving = w.players.some(p => p.shape && Math.abs(p.vx) > 2), shaped = w.players.some(p => p.shape); S.busy += ((moving ? 1 : shaped ? 0.6 : 0.15) - S.busy) * (moving || shaped ? 0.006 : 0.0025);
    if (S.moves && !S.open && S.on % 20 === 0) { const p = G.readScore(A.playing); if (p) A.level(p.level - 0.1 + 0.6 * S.busy); }
  }
  /* Three hundred people, going home without looking at you. If the scene has not sent for the noise, it comes anyway. */
  function leaving(A, d) {
    const v = d && d.house ? d.house.empty || 0 : 0, went = v - S.gone; S.gone = v; if (went > 0.5 && A.playing === 'credits') A.music('credits', { part: A.band && A.band.bar && A.band.bar.s === 'end' ? 'end' : 'bye', then: null }); if (S.going < 0) return; if (went > 0 && went < 0.05) S.going = 110; else if (S.going > 0) S.going--; else return;
    A.loop('stairs', 0.6 * Math.min(1, S.going / 90));
  }
  /* His meter has been running since the interval. Once they are out in the street you can hear it, when nothing else is making a noise. */
  function running(A, d) {
    const on = !!(d && d.memo && d.memo.meter && d.def && d.def.act === 8 && d.def.id !== 'credits'), v = !on || A.lineOn || A.bellOn ? 0 : A.playing ? 0.12 : 0.4;
    if (!S.meter && (on || S.ticking) && A.bedAt.meter !== v) { S.ticking = !!v; A.loop('meter', v); }
  }

  /* Once a tick, with whatever has just happened. The director comes along too, if there is one. */
  G.foley = function (events, world, d) {
    const A = G.audio; if (!A || !A.music || !events) return; S.on++;
    if (world !== S.world) {
      S.world = world; S.tick = -1; S.later = []; S.meter = false; for (const id of ['edie', 'gus']) { S.car[id] = 0; S.walked[id] = 0; } A.loop('engine', 0); A.loop('toy', 0);
      /* a scene that was opened from the menu has nobody to announce it */
      if (d && d.def && !events.some(e => e.kind === 'scene')) scene(A, { music: d.def.music }, d);
    }
    S.near = null; if (d && d.def && d.def.near) { try { S.near = typeof d.def.near === 'function' ? d.def.near(d) : d.def.near; } catch (err) { /* it wanted to see the picture */ } }
    for (const e of events) {
      if (e.kind === 'sfx' && /^meter$/i.test(e.name)) S.meter = e.on !== false;
      /* leaning on something is one bump, not sixty a second */
      if (KNOCK.has(e.kind)) { const k = e.kind + e.who, was = S.knock[k]; S.knock[k] = S.on; if (S.on - was < 4) continue; }
      cue(A, e, world, d, events);
    }
    if (S.later.length) { const due = S.later.filter(x => x[0] <= S.on); if (due.length) { S.later = S.later.filter(x => x[0] > S.on); for (const x of due) x[1](); } }
    drummer(A, d); if (S.on % 15 === 0) running(A, d); if (d && d.house) A.hollow(d.house.empty || 0); leaving(A, d);
    if (!world || world.tick === S.tick) return; S.tick = world.tick;
    for (const p of world.players || []) { walk(A, p); drive(A, p, world.young); } if (world.players) spirits(A, world);
  };

  /* What to work out while the curtain is down, so that nothing has to be made on the night. */
  G.stockProps = (A, todo) => { for (let i = 0; i < 12; i++) todo.push(() => A.mumble(i)); for (const n in B) { A.bits(() => A.half(n, 0, true)); A.bits(() => A.half(n, 1, true)); todo.push(() => A.bed(n)); } };
})(globalThis.G = globalThis.G || {});
