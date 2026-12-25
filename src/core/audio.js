/* audio.js: the pit. Nothing here was ever recorded. Struck and plucked things are sums, worked out once
   and kept; blown and bowed things are oscillators; the House is three hundred small throats.
   The music is in score.js. The props table and the cues are in foley.js. */
(function (G) {
  'use strict';
  const { TAU, clamp, lerp, Rng, hash } = G.util;

  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  /* 'C#4' or 'Bb3' to a midi number */
  function pitch(s) {
    if (typeof s === 'number') return s;
    const m = /^([A-G])([#b]?)(-?\d)$/.exec(s);
    return m ? STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1) : NaN;
  }

  /* ---- the bench: sounds worked out in advance ----
     Everything here is plain sums on arrays. It never touches the page. */

  /* Things that ring. Each mode is [frequency, loudness, seconds until it has gone]. */
  function ring(d, sr, modes, at) {
    const from = Math.floor((at || 0) * sr);
    for (const [f, a, long, ph] of modes) {
      if (f > sr * 0.45 || f < 12) continue;
      const w = TAU * f / sr, r = Math.pow(0.001, 1 / (long * sr)), c = 2 * r * Math.cos(w), rr = r * r, p = ph || 0;
      let y1 = a * Math.sin(p - w) / r, y2 = a * Math.sin(p - 2 * w) / rr;
      const end = Math.min(d.length, from + Math.floor(long * 1.4 * sr));
      for (let i = from; i < end; i++) { const y = c * y1 - rr * y2; y2 = y1; y1 = y; d[i] += y; }
    }
    return d;
  }
  /* The usual small filter: lp, hp, bp or peak. */
  function sieve(type, f, q, sr, db) {
    const w = TAU * clamp(f, 10, sr * 0.46) / sr, s = Math.sin(w), c = Math.cos(w), al = s / (2 * q), A = Math.pow(10, (db || 0) / 40);
    let b0, b1, b2, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
    if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; } else if (type === 'hp') { b1 = -1 - c; b0 = b2 = -b1 / 2; } else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; } else { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    return x => { const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
  }
  function strain(d, sr, type, f, q, db) { const go = sieve(type, f, q || 0.7, sr, db); for (let i = 0; i < d.length; i++) d[i] = go(d[i]); return d; }
  /* A puff of noise through a filter. rise and long are in seconds; it wraps round if `loop` is set. */
  function puff(d, sr, rng, o) {
    const go = sieve(o.type || 'bp', o.f, o.q || 0.7, sr), a = o.a === undefined ? 1 : o.a, from = Math.floor((o.at || 0) * sr), rise = Math.max(1, (o.rise === undefined ? 0.0006 : o.rise) * sr);
    const n = Math.floor((o.len || o.long * 1.2) * sr), r = Math.pow(0.001, 1 / (o.long * sr)); let e = a;
    for (let i = 0; i < n; i++) { let k = from + i; if (k >= d.length) { if (!o.loop) break; k %= d.length; } const y = go(rng.next() * 2 - 1); d[k] += y * (i < rise ? e * i / rise : e); if (i >= rise) e *= r; }
    return d;
  }
  /* Take the corners off the two ends, so that nothing clicks. */
  function trim(d, sr, a, b) { const n = d.length, i0 = Math.min(n, Math.floor((a || 0.001) * sr)), i1 = Math.min(n, Math.floor((b || 0.02) * sr)); for (let i = 0; i < i0; i++) d[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / i0); for (let i = 0; i < i1; i++) d[n - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / i1); return d; }
  function level(ds, peak) { let p = 1e-9; for (const d of ds) for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > p) p = a; } for (const d of ds) for (let i = 0; i < d.length; i++) d[i] *= peak / p; return ds; }
  /* Read a line of [time, value] points. */
  function along(pts, t) { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const [t0, v0] = pts[i - 1], [t1, v1] = pts[i]; return v0 + (v1 - v0) * (t - t0) / (t1 - t0); } return pts[pts.length - 1][1]; }

  /* One throat: a buzz, some breath, and a mouth that moves.
     f pitch, a voice, h breath, and m the mouth: [time, [three resonances]]. Each is a line of points. */
  function throat(sr, sec, o, rng) {
    const n = Math.floor(sec * sr), d = new Float32Array(n), B = o.wide || [90, 120, 190], S = [0, 0, 0, 0, 0, 0], K = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    let ph = rng.next(), f = 100, av = 0, ah = 0, dav = 0, dah = 0, jit = 0, tilt = 0; const soft = o.soft === undefined ? 0.35 : o.soft;
    for (let i = 0; i < n; i++) {
      if ((i & 63) === 0) {
        const t = i / sr; jit += (rng.next() * 2 - 1 - jit) * 0.12; f = along(o.f, t) * (1 + jit * (o.jitter === undefined ? 0.03 : o.jitter));
        const a1 = along(o.a, t + 64 / sr), h1 = along(o.h || [[0, 0]], t + 64 / sr); dav = (a1 - av) / 64; dah = (h1 - ah) / 64;
        let m0 = o.m[0][1], m1 = m0, u = 0; for (let j = 1; j < o.m.length; j++) if (t >= o.m[j - 1][0]) { m0 = o.m[j - 1][1]; m1 = o.m[j][1]; u = clamp((t - o.m[j - 1][0]) / (o.m[j][0] - o.m[j - 1][0]), 0, 1); }
        for (let j = 0; j < 3; j++) { const F = lerp(m0[j], m1[j], u), r = Math.exp(-Math.PI * B[j] / sr); K[j * 3 + 1] = 2 * r * Math.cos(TAU * F / sr); K[j * 3 + 2] = -r * r; K[j * 3] = 1 - K[j * 3 + 1] - K[j * 3 + 2]; }
      }
      av += dav; ah += dah;
      const w = f / sr; ph += w; if (ph >= 1) ph -= 1;
      let s = 1 - 2 * ph; if (ph < w) { const x = ph / w; s += x + x - x * x - 1; } else if (ph > 1 - w) { const x = (ph - 1) / w; s += x * x + x + x + 1; }
      tilt += (s - tilt) * (1 - soft * 0.9); const hiss = rng.next() * 2 - 1;
      let y = tilt * av + hiss * ah * (0.6 + 0.4 * (ph < 0.5 ? 1 : 0));
      for (let j = 0; j < 3; j++) { const z = K[j * 3] * y + K[j * 3 + 1] * S[j * 2] + K[j * 3 + 2] * S[j * 2 + 1]; S[j * 2 + 1] = S[j * 2]; S[j * 2] = z; y = z; }
      d[i] = y;
    }
    return d;
  }
  const MOUTH = { a: [760, 1220, 2600], u: [340, 820, 2300], o: [480, 860, 2450], e: [560, 1780, 2550], i: [320, 2250, 3000], uh: [610, 1180, 2480], m: [260, 950, 2200] };
  const jaw = (v, k) => MOUTH[v].map(f => f * k);

  /* Somebody laughing. Real laughs are higher than speech, about five to the second, and run downhill. */
  function laugher(sr, rng, o) {
    const n = o.n, gap = 1 / o.rate, sec = 0.12 + n * gap + 0.35, f = [[0, o.f * 1.05]], a = [[0, 0]], h = [[0, 0]], m = []; let t = 0.03;
    if (o.snort) { h.push([t, 0], [t + 0.02, 0.9], [t + 0.07, 0.25], [t + 0.1, 0.8], [t + 0.17, 0]); t += 0.24; }
    for (let i = 0; i < n; i++) {
      const u = i / Math.max(1, n - 1), loud = Math.pow(1 - u * 0.86, 1.2) * rng.range(0.75, 1) * (i === 0 ? o.first || 1 : 1), g = gap * rng.range(0.9, 1.12) * (1 + u * 0.25), p = o.f * (1.16 - 0.42 * u) * rng.range(0.94, 1.07);
      const v = t + g * 0.34, e = v + g * (i === n - 1 && o.long ? 0.95 : 0.4), M = jaw(rng.chance(0.8) ? o.vowel : 'uh', o.size);
      h.push([t, 0.02], [t + g * 0.14, 0.3 * loud * o.air], [v, 0.13 * loud * o.air], [e, 0.05 * loud], [e + g * 0.1, 0]);
      a.push([v - 0.012, 0], [v + 0.02, loud], [lerp(v, e, 0.6), loud * 0.8], [e + 0.015, 0]);
      f.push([v - 0.02, p * 0.94], [v + 0.03, p * 1.08], [e, p * 0.84]); m.push([v - 0.05, jaw('uh', o.size)], [v + 0.02, M], [e, jaw('uh', o.size)]);
      t += g;
    }
    return trim(level([throat(sr, Math.max(sec, t + 0.1), { f, a, h, m, soft: o.breathy || 0.3, jitter: 0.045, wide: [130, 160, 260] }, rng)], 0.8)[0], sr, 0.004, 0.05);
  }
  const PEOPLE = 22;
  function somebody(i, rng) {
    const she = i % 2 === 1, kind = i % 11;
    return { n: rng.int(3, 9), rate: rng.range(4.3, 6), f: she ? rng.range(290, 470) : rng.range(150, 285), size: she ? rng.range(1.08, 1.2) : rng.range(0.9, 1.04), vowel: rng.pick(['a', 'a', 'a', 'e', 'uh', 'o', 'i']), air: rng.range(0.6, 1.6), first: rng.range(1, 1.3), snort: kind === 4, long: kind === 7, breathy: rng.range(0.15, 0.6) };
  }

  /* One pair of hands. */
  function hands(sr, rng) {
    const d = new Float32Array(Math.floor(sr * 0.05)), f = rng.range(620, 1900), a = rng.range(0.4, 0.9);
    puff(d, sr, rng, { f, q: rng.range(1.1, 2.6), long: rng.range(0.012, 0.03), a: 1, rise: 0.0004 }); puff(d, sr, rng, { f: f * 2.7, q: 0.8, long: 0.007, a: a * 0.5 }); puff(d, sr, rng, { f: 240, type: 'lp', long: 0.022, a: 0.9 * a });
    return trim(level([d], 1)[0], sr, 0.0004, 0.01);
  }

  /* ---- struck and plucked instruments ----
     make() fills a buffer for one pitch; pitches between are the nearest one, hurried or slowed a little. */
  const wood = (f, a, k) => [[f, a, 0.05 * k], [f * 2.41, a * 0.45, 0.028 * k], [f * 4.3, a * 0.2, 0.016 * k]];
  /* Two strings to a note, not quite agreeing. */
  function wires(d, sr, n, rng, o) {
    const f = hz(n), B = 0.00011 * Math.exp(Math.abs(n - 45) * 0.052), long = o.long * Math.pow(2, (40 - n) / 17), off = (rng.next() * 2 - 1) * o.wild, m = [];
    for (let k = 1; k <= 34; k++) {
      const fk = f * k * Math.sqrt(1 + B * k * k); if (fk > o.top) break;
      const box = 1 + 0.5 * Math.exp(-Math.pow(Math.log2(fk / 330) / 0.7, 2)) + 0.22 * Math.sin(fk * 0.0131 + n), a = Math.abs(Math.sin(Math.PI * k * o.where) + 0.06) * Math.pow(10, -o.slope * (fk - f) / 20000) * box, t = long / (1 + 0.27 * (k - 1) + fk / 5200);
      m.push([fk * Math.pow(2, (off - o.beat) / 1200), a * 0.6, t * 0.36, k * 1.7], [fk * Math.pow(2, (off + o.beat * 0.9) / 1200), a * 0.42, t, k * 1.7]);
    }
    ring(d, sr, m);
    puff(d, sr, rng, { type: 'lp', f: o.thud, q: 0.6, long: 0.035, a: o.knock, rise: 0.001 }); ring(d, sr, [[96, o.knock * 0.4, 0.11], [214, o.knock * 0.3, 0.06], [390, o.knock * 0.16, 0.04]]);
  }
  /* A finger, a string, and a box to hear it in. */
  function pluck(d, sr, n, rng, o) {
    const f = hz(n), m = [], long = o.long * Math.pow(55 / Math.max(f, 40), o.fall);
    for (let k = 1; k <= 22; k++) { const fk = f * k * (1 + 0.00006 * k * k); if (fk > o.top) break; m.push([fk, Math.abs(Math.sin(Math.PI * k * 0.21)) / Math.pow(k, 0.55) * Math.pow(10, -o.slope * (fk - f) / 20000) * (1 + 0.5 * Math.exp(-Math.pow(Math.log2(fk / o.body) / 0.5, 2))), long / (1 + o.damp * (k - 1)), k * 0.9]); }
    ring(d, sr, m); puff(d, sr, rng, { type: 'lp', f: o.thud, q: 0.7, long: o.tap, a: o.knock, rise: 0.0012 });
  }
  const STRUCK = {
    /* an upright, last tuned for a pantomime */
    piano: { every: 3, lo: 29, hi: 98, sec: n => clamp(4.4 - (n - 29) * 0.045, 1.1, 4.4), damp: 0.07, gain: 0.5, soft: true, make: (d, sr, n, rng) => wires(d, sr, n, rng, { long: 8.5, beat: 2.3, wild: 4, slope: 14, top: 7500, where: 0.128, thud: 900, knock: 0.2 }) },
    /* the same one with the soft pedal down, in another room */
    felt: { every: 3, lo: 29, hi: 98, sec: n => clamp(5.6 - (n - 29) * 0.05, 1.6, 5.6), damp: 0.16, gain: 0.55, make: (d, sr, n, rng) => { wires(d, sr, n, rng, { long: 10, beat: 1.7, wild: 3, slope: 25, top: 4200, where: 0.14, thud: 420, knock: 0.16 }); trim(d, sr, 0.005, 0.3); } },
    bass: { every: 3, lo: 24, hi: 60, sec: n => clamp(2.4 - (n - 24) * 0.03, 1, 2.4), damp: 0.09, gain: 0.8, make: (d, sr, n, rng) => pluck(d, sr, n, rng, { long: 2.3, fall: 0.45, damp: 0.42, slope: 15, top: 2600, body: 190, thud: 420, tap: 0.05, knock: 0.42 }) },
    pizz: { every: 3, lo: 36, hi: 96, sec: n => clamp(1.05 - (n - 36) * 0.009, 0.4, 1.05), damp: 0.12, gain: 0.55, make: (d, sr, n, rng) => pluck(d, sr, n, rng, { long: 1.5, fall: 0.62, damp: 0.36, slope: 9, top: 5200, body: 460, thud: 1300, tap: 0.022, knock: 0.34 }) },
    xylo: { every: 3, lo: 55, hi: 103, sec: () => 0.9, damp: 0, gain: 0.42, make: (d, sr, n, rng) => { const f = hz(n), T = clamp(0.72 * Math.pow(523 / f, 0.55), 0.22, 0.95); ring(d, sr, [[f, 1, T], [f * 3.01, 0.27, T * 0.34], [f * 6.1, 0.13, T * 0.14], [f * 10.4, 0.05, T * 0.06]]); puff(d, sr, rng, { type: 'bp', f: 2300, q: 0.8, long: 0.012, a: 0.32 }); trim(d, sr, 0.0009, 0.05); } },
    toy: { every: 3, lo: 55, hi: 100, sec: () => 1.1, damp: 0, gain: 0.4, make: (d, sr, n, rng) => { const f = hz(n) * (1 + (rng.next() - 0.5) * 0.007), T = clamp(0.95 * Math.pow(523 / f, 0.4), 0.4, 1.1); ring(d, sr, [[f, 0.9, T], [f * 1.004, 0.25, T * 0.8], [f * 2.02, 0.1, T * 0.6], [f * 3.9, 0.12, T * 0.2], [f * 6.25, 0.36, T * 0.24], [f * 13.1, 0.07, 0.05]]); ring(d, sr, wood(610, 0.16, 1)); puff(d, sr, rng, { f: 1700, q: 0.8, long: 0.02, a: 0.2 }); trim(d, sr, 0.0009, 0.06); } },
    box: { every: 3, lo: 58, hi: 104, sec: () => 2.4, damp: 0, gain: 0.36, make: (d, sr, n, rng) => { const f = hz(n), T = clamp(2.1 * Math.pow(1046 / f, 0.45), 0.8, 2.6); ring(d, sr, [[f, 1, T], [f * 1.0015, 0.22, T * 0.9], [f * 2.0, 0.03, T * 0.5], [f * 6.27, 0.13, T * 0.16], [f * 17.55, 0.03, 0.05]]); puff(d, sr, rng, { type: 'hp', f: 3600, q: 0.6, long: 0.006, a: 0.1 }); trim(d, sr, 0.0012, 0.2); } },
    glock: { every: 3, lo: 67, hi: 110, sec: () => 1.9, damp: 0, gain: 0.3, make: (d, sr, n) => { const f = hz(n), T = clamp(1.7 * Math.pow(1318 / f, 0.5), 0.6, 2); ring(d, sr, [[f, 1, T], [f * 2.76, 0.2, T * 0.4], [f * 5.4, 0.09, T * 0.18], [f * 8.9, 0.03, T * 0.08]]); trim(d, sr, 0.0014, 0.1); } },
  };

  /* The kit, mostly brushes. Four of each, so that no two strokes are the same stroke. */
  const KIT = {
    kick: [0.4, 0.8, (d, sr, r) => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += TAU * (58 + 74 * Math.exp(-t / 0.016)) / sr; d[i] = Math.sin(ph) * Math.exp(-t / 0.075) + 0.32 * Math.sin(ph * 2) * Math.exp(-t / 0.04); } puff(d, sr, r, { type: 'lp', f: 700, long: 0.02, a: 0.35 }); }],
    tap: [0.26, 0.5, (d, sr, r) => { puff(d, sr, r, { f: 2300, q: 0.5, long: 0.1, a: 0.8, rise: 0.003 }); puff(d, sr, r, { type: 'hp', f: 4200, long: 0.13, a: 0.3, rise: 0.003 }); ring(d, sr, [[187, 0.3, 0.09], [331, 0.16, 0.07]]); }],
    swish: [0.42, 0.4, (d, sr, r) => { const go = sieve('bp', r.range(2500, 3300), 0.55, sr), lp = sieve('lp', 5200, 0.6, sr), n = d.length; for (let i = 0; i < n; i++) { const u = i / n; d[i] = lp(go(r.next() * 2 - 1)) * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 1.6) * (0.8 + 0.2 * Math.sin(u * 40)); } }],
    snare: [0.3, 0.75, (d, sr, r) => { puff(d, sr, r, { f: 1900, q: 0.5, long: 0.12, a: 0.9 }); puff(d, sr, r, { type: 'hp', f: 3600, long: 0.2, a: 0.5 }); ring(d, sr, [[192, 0.6, 0.12], [338, 0.35, 0.09]]); }],
    hat: [0.09, 0.3, (d, sr, r) => { puff(d, sr, r, { type: 'hp', f: 6800, long: 0.05, a: 0.6 }); ring(d, sr, [[5300, 0.05, 0.04], [7150, 0.05, 0.05], [8900, 0.04, 0.04]]); }],
    foot: [0.12, 0.32, (d, sr, r) => { puff(d, sr, r, { type: 'hp', f: 4600, long: 0.05, a: 0.6, rise: 0.004 }); puff(d, sr, r, { f: 900, q: 0.8, long: 0.03, a: 0.3 }); }],
    rim: [0.09, 0.5, (d, sr, r) => { ring(d, sr, [[470, 0.8, 0.045], [1130, 0.6, 0.035], [1730, 0.35, 0.025]]); puff(d, sr, r, { f: 2600, long: 0.008, a: 0.4 }); }],
    block: [0.16, 0.55, (d, sr, r) => { ring(d, sr, [[830, 1, 0.09], [1910, 0.3, 0.04], [3300, 0.1, 0.02]]); puff(d, sr, r, { f: 2200, long: 0.006, a: 0.3 }); }],
    high: [0.14, 0.5, (d, sr, r) => { ring(d, sr, [[1180, 1, 0.08], [2680, 0.3, 0.035], [4500, 0.1, 0.02]]); puff(d, sr, r, { f: 2800, long: 0.006, a: 0.3 }); }],
    shoe: [0.1, 0.45, (d, sr, r) => { ring(d, sr, [[1450, 0.5, 0.03], [3120, 0.45, 0.022], [540, 0.35, 0.03]]); puff(d, sr, r, { f: 3400, q: 0.9, long: 0.018, a: 0.6 }); }],
    crash: [1.7, 0.55, (d, sr, r) => { const m = []; for (let i = 0; i < 46; i++) { const f = 380 * Math.pow(24, r.next()); m.push([f, 0.05 * r.range(0.4, 1), r.range(0.5, 1.5) * Math.pow(1200 / f, 0.25), r.next() * 6]); } ring(d, sr, m); puff(d, sr, r, { type: 'hp', f: 3200, long: 0.75, a: 0.5, rise: 0.002 }); }],
    tri: [2.2, 0.28, (d, sr, r) => { ring(d, sr, [[2093, 0.35, 1.5], [3390, 0.16, 1.1], [4790, 0.5, 1.7], [6930, 0.22, 1.2], [8210, 0.16, 0.8], [9960, 0.08, 0.5]].map(([f, a, t]) => [f * (1 + (r.next() - 0.5) * 0.001), a, t, r.next()])); }],
    tick: [0.08, 0.3, (d, sr, r) => { ring(d, sr, [[790, 1, 0.032], [2050, 0.5, 0.02], [4100, 0.2, 0.01]]); puff(d, sr, r, { f: 3000, long: 0.004, a: 0.4 }); }],
    tock: [0.08, 0.3, (d, sr, r) => { ring(d, sr, [[590, 1, 0.036], [1530, 0.5, 0.022], [3100, 0.2, 0.01]]); puff(d, sr, r, { f: 2600, long: 0.004, a: 0.4 }); }],
    stick: [0.07, 0.5, (d, sr, r) => { ring(d, sr, [[2150, 0.7, 0.022], [3700, 0.4, 0.014], [980, 0.35, 0.02]]); puff(d, sr, r, { f: 3000, long: 0.004, a: 0.3 }); }],
  };

  /* ---- blown and bowed instruments ----
     waves: how loud each harmonic is, from a given pitch upwards. */
  const BLOWN = {
    clarinet: { waves: [[0, [1, 0.03, 0.74, 0.05, 0.47, 0.09, 0.27, 0.1, 0.16, 0.09, 0.1, 0.06, 0.05, 0.03]], [60, [1, 0.05, 0.46, 0.07, 0.2, 0.07, 0.1, 0.05, 0.05, 0.03]], [70, [1, 0.13, 0.3, 0.1, 0.09, 0.05, 0.03]], [82, [1, 0.16, 0.1, 0.04, 0.02]]], on: 0.022, off: 0.026, sus: 0.88, scoop: 22, open: [3.2, 5.5], least: 1500, vib: 5, breath: 0.05, gain: 0.3 },
    tuba: { waves: [[0, [0.62, 1, 0.85, 0.6, 0.42, 0.28, 0.18, 0.11, 0.07, 0.04, 0.02]], [46, [0.9, 1, 0.66, 0.4, 0.25, 0.15, 0.09, 0.05, 0.03]], [56, [1, 0.62, 0.32, 0.17, 0.08, 0.04]]], on: 0.03, off: 0.036, sus: 0.72, scoop: 34, open: [2.2, 4.2], least: 380, vib: 0, breath: 0.09, late: 0.018, gain: 0.5 },
    trumpet: { waves: [[0, [0.35, 0.6, 0.85, 1, 0.92, 0.72, 0.55, 0.4, 0.3, 0.22, 0.16, 0.12, 0.08, 0.06]], [72, [0.6, 0.9, 1, 0.7, 0.45, 0.28, 0.17, 0.1, 0.06]]], on: 0.02, off: 0.03, sus: 0.8, scoop: 28, open: [2.4, 5], least: 900, vib: 14, breath: 0.03, mute: [1450, 2.2, 9], gain: 0.22 },
    recorder: { waves: [[0, [1, 0.07, 0.13, 0.03, 0.02]]], on: 0.035, off: 0.03, sus: 0.92, scoop: 45, open: [4, 6], least: 2500, vib: 13, breath: 0.12, wild: 17, gain: 0.3 },
    oboe: { waves: [[0, [0.5, 0.82, 1, 0.78, 0.5, 0.52, 0.36, 0.2, 0.13, 0.1, 0.07, 0.05]]], on: 0.024, off: 0.03, sus: 0.9, scoop: 26, open: [4, 7], least: 2200, vib: 16, breath: 0.02, gain: 0.2 },
    bassoon: { waves: [[0, [0.42, 0.85, 1, 0.9, 0.5, 0.28, 0.2, 0.2, 0.14, 0.09, 0.05]], [55, [0.7, 1, 0.8, 0.4, 0.2, 0.12, 0.08]]], on: 0.026, off: 0.032, sus: 0.85, scoop: 28, open: [3, 5.5], least: 900, vib: 8, breath: 0.04, gain: 0.32 },
    cello: { waves: [[0, [1, 0.88, 0.6, 0.7, 0.44, 0.36, 0.28, 0.2, 0.15, 0.12, 0.09, 0.07]]], on: 0.07, off: 0.07, sus: 0.92, scoop: 12, open: [3, 6], least: 900, vib: 20, breath: 0.03, gain: 0.28 },
    whistle: { waves: [[0, [1, 0.09, 0.05, 0.01]]], on: 0.02, off: 0.024, sus: 0.94, scoop: 40, open: [5, 7], least: 4000, vib: 12, breath: 0.14, gain: 0.2 },
    strings: { waves: [[0, [1, 0.5, 0.36, 0.26, 0.2, 0.15, 0.11, 0.08, 0.06, 0.05, 0.04, 0.03]]], on: 0.24, off: 0.24, sus: 1, scoop: 0, open: [3, 4.5], least: 700, vib: 9, breath: 0, desk: 9, gain: 0.2 },
    reed: { waves: [[0, [0.8, 1, 0.8, 0.75, 0.4, 0.3, 0.16, 0.1, 0.06]]], on: 0.03, off: 0.034, sus: 0.86, scoop: 30, open: [3, 5], least: 1100, vib: 10, breath: 0.05, gain: 0.26 },
  };
  /* the clarinet's cellar */
  BLOWN.bassclarinet = Object.assign({}, BLOWN.clarinet, { on: 0.03, open: [3.6, 6], least: 700, vib: 0, gain: 0.36 });

  /* ---- talking ----
     People babble in instruments, a syllable at a time, for about as long as the line stays up. */
  const VOICES = {
    //         what they sound like, where their voice sits, the length of an easy syllable, how far it wanders
    edie: { reed: 'clarinet', home: 70, pace: 0.135, roam: 1.15, mouth: 0.5, end: 1, gain: 0.8 },
    gus: { reed: 'tuba', home: 46, pace: 0.19, roam: 0.75, mouth: 0.55, end: -5, gain: 0.86, breath: 0.05 },
    cue: { reed: null, home: 70, pace: 0.13, roam: 0.6, mouth: 1, end: 0, gain: 1 },
    pickles: { reed: 'oboe', home: 72, pace: 0.15, roam: 1.3, mouth: 0.4, end: -3, whine: 1.6, gain: 0.95 },
    derek_mum: { reed: 'trumpet', home: 60, pace: 0.17, roam: 0.9, mouth: 1.5, wah: true, end: -2, gain: 0.57 },
    nine: { reed: 'cello', home: 48, pace: 0.42, roam: 0.6, mouth: 0.2, end: -2, few: true, gain: 1.05 },
    teacher: { reed: 'whistle', home: 82, pace: 0.145, roam: 1.3, mouth: 0.25, end: 2, breath: 0.14, gain: 0.8 },
    diner: { reed: 'reed', home: 58, pace: 0.15, roam: 1.1, mouth: 0.8, end: -2, gain: 0.78 },
    hat: { reed: 'bassoon', home: 51, pace: 0.17, roam: 1, mouth: 0.7, end: -3, gain: 0.9 },
    house: { reed: 'bassoon', home: 55, pace: 0.16, roam: 0.7, mouth: 0.6, end: -1, crowd: 3, gain: 0.42 },
    dummy: { reed: 'clarinet', home: 65, pace: 0.14, roam: 1.3, mouth: 1.3, end: 2, clack: true, pinch: true, gain: 0.56 },
  };
  const ALIAS = { hatman: 'hat', tall_hat: 'hat', tallhat: 'hat', landlady: 'pickles', tea: 'pickles', mrs_pickles: 'pickles', mrsp: 'pickles', mother: 'derek_mum', mum: 'derek_mum', table_nine: 'nine', tablenine: 'nine', pringle: 'teacher', miss_pringle: 'teacher', prompter: 'cue', miss_cue: 'cue', glove: 'cue', derek: 'hat', waiter: 'diner', customer: 'diner', king: 'diner', shepherd: 'diner', angel: 'teacher', doll: 'dummy', parent: 'house', crowd: 'house', voice: 'house', somebody: 'house' };
  /* lift in scale steps, how wide, how quick, how loud, how bright, and what the last syllable does */
  const MOOD = {
    plain: {}, glad: { up: 1, wide: 1.25, quick: 1.05, bright: 1.15, end: 3 }, laugh: { up: 2, wide: 1.5, quick: 1.05, bright: 1.2, end: 3, shake: 1 }, shout: { up: 2, wide: 1.15, loud: 1.12, bright: 1.6, end: 0 },
    worry: { up: 1, wide: 0.8, quick: 1.05, bright: 0.9, tremble: 24, end: 2 }, sad: { up: -1, wide: 0.55, quick: 0.86, loud: 0.8, bright: 0.65, end: -4 }, shut: { up: -2, wide: 0.25, quick: 1.05, loud: 0.72, bright: 0.45, end: -1 },
    smug: { up: 0, wide: 1.1, quick: 0.92, bright: 0.95, end: 4, slide: 1 }, soft: { up: 0, wide: 0.6, quick: 0.92, loud: 0.6, bright: 0.55, end: -1 },
  };
  /* Lines that are the tune. Notes counted from E flat; the last one is only sung if there is a syllable for it. */
  const TUNED = [
    [/^(.*\b)?call me a taxi\W*$/i, [4, 2, 4, 7, 4]], [/^(.*\b)?call me a\W*$/i, [7, 9, 11]], [/^you.?re a taxi\W*$/i, [0, -1, 0, -5]], [/^i am a taxi\W*$/i, [7, 9, 11, 12, 12]], [/^you.?re the flying \w+\W*$/i, [4, 7, 9, 11, 12, 12, 12]],
  ];
  const PENTA = [0, 2, 4, 7, 9];
  /* A step on the five-note scale of E flat, counted from the voice's own place in it. */
  function rung(home, step) { const from = PENTA.reduce((b, p, i) => (Math.abs(((home - 63) % 12 + 12) % 12 - p) < Math.abs(((home - 63) % 12 + 12) % 12 - PENTA[b]) ? i : b), 0), i = from + step, oct = Math.floor(i / 5); return home - (((home - 63) % 12 + 12) % 12) + PENTA[i - oct * 5] + 12 * oct; }
  function syllables(word) {
    const w = word.toLowerCase().replace(/[^a-z0-9]/g, ''); if (/^\d+$/.test(w)) return w.split('').map(() => 'a');
    const v = w.replace(/([aeiouy])ing$/, '$1-ing').match(/[aeiouy]+/g) || ['uh']; if (v.length > 1 && /[^aeiouyl]e$|[^aeiouytd]ed$/.test(w)) v.pop();
    return v.map(s => (/^(oo|u|ou|ew)/.test(s) ? 'u' : /^(ee|i|y|ea)/.test(s) ? 'i' : s[0] === 'o' ? 'o' : s[0] === 'e' ? 'e' : 'a'));
  }
  const has = (t, k) => Object.prototype.hasOwnProperty.call(t, k);
  /* 'diner2' and 'king_3' are a diner and a king. Anybody we have never heard of is a murmur. */
  const voiceOf = who => { const w = String(who).toLowerCase(), k = has(VOICES, w) || has(ALIAS, w) ? w : w.replace(/[\s_-]*\d+$/, ''); return has(VOICES, k) ? VOICES[k] : VOICES[has(ALIAS, k) ? ALIAS[k] : 'house']; };
  /* Works out a line of babble: when each note starts, how long it is, which note, how loud, and where it ends up. */
  function babble(who, text, mood) {
    text = String(text === undefined || text === null ? '' : text); const v = voiceOf(who), m = MOOD[mood] || MOOD.plain, r = new Rng(hash(who + '/' + text) || 7);
    const room = (58 + text.length * 2.7) / 60, talk = Math.max(0.3, room * 0.93 - 0.36), parts = text.match(/[A-Za-z0-9’']+|[.,!?…:;–—]+/g) || [], notes = []; let t = 0;
    if (!/[a-z0-9]/i.test(text)) return text ? { secs: 0.3, room, notes: [{ t: 0, d: 0.26, n: rung(v.home, -1), v: 0.35, to: rung(v.home, -2), vow: 'm', last: true }] } : { secs: 0, room, notes: [] };
    const phrases = [[]]; for (const p of parts) { if (/[A-Za-z0-9]/.test(p)) phrases[phrases.length - 1].push(p); else { const l = phrases[phrases.length - 1]; if (l.length) { l.stop = p; phrases.push([]); } else if (phrases.length > 1) phrases[phrases.length - 2].stop += p; } }
    if (!phrases[phrases.length - 1].length) phrases.pop();
    /* somebody of few words drops the light ones, and keeps the last of every phrase */
    if (v.few) { let over = phrases.reduce((n, p) => n + p.length, 0) - Math.max(1, Math.floor(talk / v.pace * 0.72)); for (const { p, w } of phrases.flatMap(p => p.slice(0, -1).map(w => ({ p, w }))).sort((a, b) => a.w.length - b.w.length)) { if (over-- <= 0) break; p.splice(p.indexOf(w), 1); } }
    phrases.forEach((ph, pi) => {
      const stop = ph.stop || '', asks = /\?/.test(stop), cries = /!/.test(stop), all = []; let step = (m.up || 0) + r.int(0, 2);
      for (const w of ph) { const s = syllables(w), caps = w.length > 1 && w === w.toUpperCase() && /[A-Z]{2}/.test(w), small = s.length === 1 && /^(a|an|the|to|of|in|on|at|and|is|it|me|my|i|i’m|he|she|we|you|for|as|or|but|be|so|if)$/i.test(w); if (v.few) s.length = 1; s.forEach((vow, i) => all.push({ vow, caps, hard: i === 0 && !small, small, end: i === s.length - 1 })); }
      all.forEach((s, i) => {
        const last = i === all.length - 1, u = all.length > 1 ? i / (all.length - 1) : 1, len = v.pace / (m.quick || 1) * (s.caps ? 1.35 : s.hard ? 1.12 : s.small ? 0.76 : 0.92) * (last ? (v.few ? 1.5 : 1.45) : 1) * r.range(0.92, 1.1);
        step += r.range(-1.5, 1.35) * v.roam * (m.wide || 1); step += ((m.up || 0) + 1.4 - 2.6 * u - step) * 0.36;
        const lift = (s.caps ? 2 : s.hard ? 0.8 : 0) * v.roam * (m.wide || 1), n = rung(v.home, Math.round(clamp(step + lift, -4, 6)));
        let to = n + (v.whine ? -v.whine : m.slide ? -1 : r.range(-0.5, 0.3)); if (last) to = n + (asks ? 4 : pi === phrases.length - 1 ? (m.end === undefined ? v.end : (m.end + v.end) / 1.6) : -1);
        notes.push({ t, d: len, n, to, v: (s.caps ? 1 : s.hard ? 0.86 : 0.7) * (cries ? 1.12 : 1) * (last && !cries ? 0.88 : 1), vow: s.vow, last: s.end, stop: last });
        t += len + (s.end ? v.pace * 0.1 : 0);
      });
      t += v.pace * (/…/.test(stop) ? 2.2 : /[.!?]/.test(stop) ? 1.5 : 0.8);
    });
    const own = TUNED.find(([re]) => re.test(text.trim().replace(/[*’']/g, c => (c === '*' ? '' : '\u2019')))), tail = own && own[1];
    if (tail) { const home = 63 + 12 * Math.round((v.home - 63 - 3) / 12), k = Math.min(tail.length, notes.length), slow = tail.length === 3 && tail[2] === 11; for (let i = 0; i < k; i++) { const s = notes[notes.length - k + i]; s.n = home + tail[i]; s.to = s.n; s.sung = true; if (slow) s.d *= 1.2; } }
    const last = notes[notes.length - 1], secs0 = last.t + last.d, k = clamp(talk / secs0, v.few ? 0.45 : 0.6, 1.3); for (const s of notes) { s.t *= k; s.d *= k; }
    return { secs: secs0 * k, room, notes };
  }

  /* ---- the pit itself ---- */
  const AHEAD = 0.24;                   // seconds of music booked in advance, in case a frame is late
  const PULSE = 0.6;                    // the engaged tone: 0.3 on, 0.3 off
  const watch = () => (globalThis.performance ? performance.now() / 1000 : 0);
  const TONE = [1, 0.4, 0.52, 0.2, 0.26, 0.1, 0.09, 0.05];
  const MAKEUP = 1 / 1.4651;            // a compressor turns everything up behind your back; this turns it down again

  class Audio {
    constructor() {
      this.ctx = null; this.ready = false; this.paused = false;
      this.vol = { all: 0.9, music: 0.7, sfx: 0.85, voice: 0.85 };
      this.rng = new Rng(1851); this.shelf = new Map(); this.todo = []; this.sweep = []; this.reeds = {};
      this.lvl = 0.6; this.band = null; this.next = null; this.wish = null; this.last = null;
      this.beds = {}; this.bedAt = {}; this.talk = {}; this.recent = new Map(); this.going = new Map(); this.making = new Map(); this.hands = null; this.duckTill = 0; this.ducked = false; this.veiled = 0;
      this.line = null; this.lineOn = null; this.bell = null; this.bellOn = false; this.where = {}; this.empty = 0; this.rest = 0;
    }
    get now() { return this.ctx ? this.ctx.currentTime : 0; }

    /* Browsers only allow sound after a key press or a click. */
    start(ctx) {
      if (this.ctx) { if (!this.paused && this.ctx.state !== 'running' && this.ctx.resume && !this.ctx.startRendering) this.ctx.resume().catch(() => {}); return; }
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!ctx && !AC) return;
      const open = () => {
        const small = globalThis.matchMedia && matchMedia('(pointer: coarse)').matches;          // a tablet: a lower rate, and a third less to keep
        if (small) try { return new AC({ latencyHint: 'interactive', sampleRate: 32000 }); } catch (e) { /* the usual rate, then */ }
        return new AC({ latencyHint: 'interactive' });
      };
      try { this.build(ctx || open()); } catch (e) { this.ctx = null; this.ready = false; return; }
      if (this.paused && this.ctx.suspend && !this.ctx.startRendering) this.ctx.suspend().catch(() => {});
      /* anything that was asked for before there was a band to play it */
      const w = this.wish; this.wish = null; if (w && w.name) this.music(w.name, w.o); if (w && w.vamp) this.vamp(true);
      for (const n in this.bedAt) if (this.bedAt[n]) this.loop(n, this.bedAt[n]);
      if (this.lineOn) this.engaged(true, Object.assign({ phase: this.engagedPhase() }, this.lineOn)); if (this.bellOn) this.phone(true);
      /* some browsers go back to sleep, and only wake for a hand on the glass */
      if (!ctx && globalThis.addEventListener) for (const k of ['pointerup', 'touchend', 'keydown', 'click']) globalThis.addEventListener(k, () => this.start(), { passive: true });
    }
    gain(v, to) { const n = this.ctx.createGain(); n.gain.value = v; if (to) n.connect(to); return n; }
    pan(p, to) { if (!this.ctx.createStereoPanner) return to; const n = this.ctx.createStereoPanner(); n.pan.value = clamp(p || 0, -1, 1); n.connect(to); return n; }
    filter(type, f, q, to, db) { const n = this.ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q === undefined ? 0.7 : q; if (db) n.gain.value = db; try { n.frequency.automationRate = 'k-rate'; } catch (e) { /* older browsers do it the long way */ } if (to) n.connect(to); return n; }
    build(ctx) {
      this.ctx = ctx;
      /* The way out: everything, a limiter, and a ceiling a decibel below the top that nothing gets through. */
      const top = ctx.createWaveShaper(), curve = new Float32Array(4097);
      for (let i = 0; i < 4097; i++) { const x = i / 1024 - 2, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.185 * Math.tanh((a - 0.7) / 0.185)); }
      top.curve = curve; top.connect(ctx.destination);
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 8; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.16;
      lim.connect(this.gain(0.5 * MAKEUP, top)); this.out = this.gain(this.loud('all'), lim);
      /* The veil: what a shut door does to a band. Some telephones run too slowly for 19000. */
      this.clear = Math.min(19000, ctx.sampleRate / 2); this.veil = this.filter('lowpass', this.clear, 0.4, this.out);
      this.music_ = this.gain(this.loud('music'), this.veil); this.duck = this.gain(1, this.music_);
      this.sfx_ = this.gain(this.loud('sfx'), this.veil); this.props = this.gain(1, this.sfx_); this.hushed = this.gain(1, this.veil); this.house_ = this.gain(this.loud('sfx'), this.hushed);
      this.voice_ = this.gain(this.loud('voice'), this.out); this.wire = this.gain(this.loud('sfx'), this.out);
      /* The room: a small theatre with the seats in. */
      this.space = ctx.createConvolver(); this.space.buffer = this.room(1.35); this.space.connect(this.veil);
      this.wets = [[this.music_, 0.2, 0.2], [this.sfx_, 0.16, 0.42], [this.house_, 0.4, 0.5], [this.voice_, 0.1, 0.26]].map(([bus, full, bare]) => { const n = this.gain(lerp(full, bare, this.empty), this.space); bus.connect(n); return [n, full, bare]; });
      this.hiss = this.keep('hiss', 2.7, (d, sr, r) => { for (let i = 0; i < d.length; i++) d[i] = r.next() * 2 - 1; });
      this.ready = true; this.stock();
    }
    room(sec) {
      const sr = this.ctx.sampleRate, n = Math.floor(sr * sec), b = this.ctx.createBuffer(2, n, sr), r = new Rng(404);
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c); let low = 0, lower = 0;
        for (let i = 0; i < n; i++) { const t = i / sr, k = 0.12 + 0.5 * Math.exp(-t * 5.5); low += (r.next() * 2 - 1 - low) * k; lower += (low - lower) * 0.012; d[i] = (low - lower) * Math.exp(-t * 5.4) * (t < 0.018 ? t / 0.018 * 0.7 : 1); }
        for (const [t, a] of c ? [[0.011, 0.5], [0.019, 0.4], [0.031, 0.32], [0.047, 0.2]] : [[0.009, 0.5], [0.023, 0.4], [0.034, 0.28], [0.053, 0.2]]) { const at = Math.floor(t * sr); for (let i = 0; i < 24; i++) d[at + i] += a * Math.sin(Math.PI * i / 24) * 0.35; }
        for (let i = 0; i < sr * 0.1; i++) d[n - 1 - i] *= i / (sr * 0.1);
      }
      return b;
    }
    loud(which) { return Math.pow(this.vol[which], 1.5); }
    setVolume(which, v) {
      if (!(which in this.vol)) return;
      this.vol[which] = clamp(+v || 0, 0, 1);
      if (!this.ready) return;
      const to = (n, x) => n.gain.setTargetAtTime(x, this.now, 0.04);
      if (which === 'all') { if (!this.paused) to(this.out, this.loud('all')); } else if (which === 'music') to(this.music_, this.loud('music')); else if (which === 'voice') to(this.voice_, this.loud('voice')); else for (const n of [this.sfx_, this.house_, this.wire]) to(n, this.loud('sfx'));
    }
    /* The game is paused, or nobody is looking: everything stops exactly where it was. */
    pause(on) {
      on = !!on; if (on === this.paused) return; this.paused = on; const c = this.ctx; if (!c || c.startRendering || !c.suspend) return;
      if (on) { this.out.gain.setTargetAtTime(0, this.now, 0.012); setTimeout(() => { if (this.paused) c.suspend().catch(() => {}); }, 80); } else { c.resume().catch(() => {}); this.out.gain.setTargetAtTime(this.loud('all'), this.now, 0.03); }
    }
    /* A shut door, 0 to 1: the band, the effects and the House go behind it. Speech does not. */
    muffle(v) { this.veiled = clamp(+v || 0, 0, 1); if (this.ready) this.veil.frequency.setTargetAtTime(this.veiled <= 0 ? this.clear : lerp(5200, 260, Math.pow(this.veiled, 0.6)), this.now, 0.1); }

    /* How empty the theatre is, 0 to 1. Three hundred coats soak up a good deal; empty seats give it all back. */
    hollow(v) { v = clamp(+v || 0, 0, 1); if (Math.abs(v - this.empty) < 0.01) return; this.empty = v; if (this.ready) for (const [n, full, bare] of this.wets) n.gain.setTargetAtTime(lerp(full, bare, v), this.now, 0.4); }

    /* Call every frame. Books the music a little ahead, and works out a few sounds while nobody is waiting. */
    pump() {
      if (!this.ready) return;
      const now = this.now;
      /* A little at a time: after a long job, a long sit down. */
      if (this.todo.length && !this.ctx.startRendering && --this.rest <= 0) { const t0 = performance.now(); let ms = 0; while (this.todo.length && ms < 2.5) { this.chore(); ms = performance.now() - t0; } this.rest = Math.floor(ms / 2.5); }
      if (this.ducked && now > this.duckTill) { this.ducked = false; this.duck.gain.setTargetAtTime(1, now, 0.3); this.hushed.gain.setTargetAtTime(1, now, 0.25); }
      for (let i = this.sweep.length - 1; i >= 0; i--) if (this.sweep[i][0] < now) { try { this.sweep[i][1].disconnect(); } catch (e) { /* gone already */ } this.sweep.splice(i, 1); }
      for (const [k, h] of this.going) if (h.end < now) this.going.delete(k);
      if (!this.paused) this.book(now + AHEAD);
    }

    /* ---- the shelf: worked-out sounds, kept once made ---- */
    keep(key, sec, fill, two) {
      let b = this.shelf.get(key); if (b) return b;
      const sr = this.ctx.sampleRate; b = this.ctx.createBuffer(two ? 2 : 1, Math.max(1, Math.floor(sec * sr)), sr);
      fill(b.getChannelData(0), sr, new Rng(hash(key) || 1), two ? b.getChannelData(1) : null); this.shelf.set(key, b); return b;
    }
    /* Something long, done in bits. f does the next one, and says when there are no more. */
    bits(f) { const g = () => { if (!f()) this.todo.unshift(g); }; this.todo.push(g); }
    chore() { const f = this.todo.shift(); try { f(); } catch (e) { /* made on the night instead */ } }
    warm() { while (this.todo.length) this.chore(); }
    stock() {
      for (const n in KIT) for (let i = 0; i < 4; i++) this.todo.push(() => this.kit(n, i));
      for (let i = 0; i < PEOPLE; i++) this.todo.push(() => this.person(i));
      for (let i = 0; i < 14; i++) this.todo.push(() => this.palms(i));
      for (let i = 0; i < 6; i++) this.bits(() => this.mirth('few', i, true)); for (let i = 0; i < 3; i++) this.bits(() => this.applause('few' + i, true));
      for (const k of ['many', 'all']) { this.bits(() => this.mirth(k, 0, true)); this.bits(() => this.mirth(k, 1, true)); this.bits(() => this.applause(k, true)); }
      for (const k of ['gasp', 'ahh', 'ooh']) this.bits(() => this.chorus(k, true)); for (let i = 0; i < 6; i++) this.todo.push(() => this.noise_('cough', i));
      if (G.stockProps) G.stockProps(this, this.todo);
      /* and then every key of everything that is struck or plucked, in the order the evening will want them */
      if (G.readScore) for (const n in G.MUSIC) this.todo.push(() => { for (const f of this.parts(G.readScore(n))) this.todo.push(f); });
    }
    kit(name, i) { const k = KIT[name]; return this.keep('kit/' + name + i, k[0], (d, sr, r) => { k[2](d, sr, r); level([trim(d, sr, 0.0004, 0.02)], 0.9); }); }
    wireOf(name, n) { const k = STRUCK[name]; return k.lo + clamp(Math.round((n - k.lo) / k.every), 0, Math.ceil((k.hi - k.lo) / k.every)) * k.every; }
    key(name, n) { const k = STRUCK[name], at = this.wireOf(name, n); return [at, this.keep('key/' + name + at, k.sec(at), (d, sr, r) => { k.make(d, sr, at, r); level([trim(d, sr, 0.0003, 0.05)], 0.9); })]; }

    /* ---- playing things ---- */
    /* Something off the shelf. o: gain, rate, len (cut short), off (how fast it is damped), lp, hp, from (seconds in) */
    shot(buf, t, dest, o) {
      const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), a = o && o.gain !== undefined ? o.gain : 1; o = o || {};
      s.buffer = buf; if (o.rate) s.playbackRate.value = o.rate; g.gain.value = a;
      let n = s; if (o.lp) { const f = this.filter('lowpass', Math.min(o.lp, c.sampleRate * 0.45), 0.5); n.connect(f); n = f; } if (o.hp) { const f = this.filter('highpass', o.hp, 0.5); n.connect(f); n = f; } n.connect(g); g.connect(dest);
      s.start(t, o.from || 0); let end = t + (buf.duration - (o.from || 0)) / (o.rate || 1);
      if (o.len !== undefined) { const off = o.off || 0.05; g.gain.setValueAtTime(a, t + o.len); g.gain.setTargetAtTime(0, t + o.len, off); if (t + o.len + off * 8 < end) { end = t + o.len + off * 8; s.stop(end); } }
      s.onended = () => g.disconnect(); return end;
    }
    /* One note on anything. o.from slurs from another note, o.to ends on one. */
    note(name, n, t, len, v, dest, o) {
      if (STRUCK[name]) { const k = STRUCK[name], [at, buf] = this.key(name, n), x = { gain: k.gain * v, rate: Math.pow(2, (n - at) / 12) }; if (k.soft && v < 0.95) x.lp = 700 + 7600 * v * v; if (k.damp && !(o && o.ring)) { x.len = Math.max(len, 0.04); x.off = k.damp; } return this.shot(buf, t, dest, x); }
      if (BLOWN[name]) return this.blow(name, n, t, len, v, dest, o || {});
      return this.hit(n, t, v, dest, o);
    }
    hit(name, t, v, dest, o) { const k = KIT[name]; if (!k) return t; return this.shot(this.kit(name, this.rng.int(0, 3)), t, dest, Object.assign({ gain: k[1] * v, rate: this.rng.range(0.98, 1.02) }, o)); }
    reed(name, n) {
      const w = BLOWN[name].waves; let i = 0; while (i + 1 < w.length && n >= w[i + 1][0]) i++; const key = name + i; if (this.reeds[key]) return this.reeds[key];
      const h = w[i][1], K = h.length, re = new Float32Array(K + 1), im = new Float32Array(K + 1); for (let k = 1; k <= K; k++) { const p = -Math.PI * k * (k - 1) / K; re[k] = h[k - 1] * Math.sin(p); im[k] = h[k - 1] * Math.cos(p); }
      return (this.reeds[key] = this.ctx.createPeriodicWave(re, im));
    }
    blow(name, n, t, len, v, dest, o) {
      const k = BLOWN[name], c = this.ctx, f = hz(n), g = c.createGain(), on = Math.min(o.on || k.on, len * 0.5), hold = Math.max(len, on + 0.01), off = o.off || k.off, end = t + hold + off * 7, peak = k.gain * v;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak * (o.swell ? 0.45 : 1), t + on); if (o.swell) g.gain.linearRampToValueAtTime(peak, t + on + (hold - on) * 0.6); else g.gain.setTargetAtTime(peak * k.sus, t + on, 0.1); g.gain.setTargetAtTime(0, t + hold, off);
      const lo = clamp(f * k.open[0], k.least, 9000), hi = clamp(f * lerp(k.open[0], k.open[1] * 1.25, v), k.least * 1.2, 12000), lp = this.filter('lowpass', lo, 0.4, g);
      lp.frequency.setValueAtTime(lo, t); lp.frequency.linearRampToValueAtTime(hi, t + on * 1.6); lp.frequency.setTargetAtTime(lerp(lo, hi, 0.55), t + on * 1.6, 0.12);
      let into = lp; if (k.mute) { const m = this.filter('peaking', k.mute[0], k.mute[1], lp, k.mute[2]); into = m; if (o.wah) { m.frequency.setValueAtTime(520, t); m.frequency.linearRampToValueAtTime(k.mute[0] * 1.15, t + Math.min(0.16, hold * 0.6)); if (hold > 0.3) m.frequency.setTargetAtTime(700, t + hold * 0.7, 0.08); } }
      g.connect(dest); const wild = k.wild ? (this.rng.next() * 2 - 1) * k.wild : 0, desk = k.desk ? [-k.desk, 0.6, k.desk * 0.9] : [0]; let vib = null;
      if (k.vib && hold > 0.42 && !o.plain) { vib = c.createGain(); vib.gain.setValueAtTime(0, t + 0.16); vib.gain.linearRampToValueAtTime(k.vib, t + Math.min(0.6, hold)); const l = c.createOscillator(); l.frequency.value = this.rng.range(4.9, 5.7); l.connect(vib); l.start(t); l.stop(end); }
      desk.forEach((dt, i) => {
        const s = c.createOscillator(); s.setPeriodicWave(this.reed(name, n)); if (o.from !== undefined) { s.frequency.setValueAtTime(hz(o.from), t); s.frequency.exponentialRampToValueAtTime(f, t + Math.min(0.05, hold * 0.35)); } else s.frequency.setValueAtTime(f, t);
        if (o.to !== undefined) { s.frequency.setValueAtTime(f, t + hold * (o.when || 0.5)); s.frequency.exponentialRampToValueAtTime(hz(o.to), t + hold); }
        const d0 = dt + wild; if (k.scoop && o.from === undefined) { s.detune.setValueAtTime(d0 - k.scoop, t); s.detune.linearRampToValueAtTime(d0, t + on * 1.7); } else s.detune.setValueAtTime(d0, t);
        if (vib) vib.connect(s.detune); s.connect(into); s.start(t); s.stop(end); if (!i) s.onended = () => { g.disconnect(); if (vib) vib.disconnect(); };
      });
      if (k.breath && o.from === undefined) this.shot(this.hiss, t, dest, { gain: k.breath * v, lp: clamp(f * 7, 900, 5200), hp: 300, len: 0.03, off: 0.018, from: this.rng.range(0, 2) });
      return end;
    }

    /* ---- the band ----
       Asked for by name. Pieces change on the bar line; asking for what is already playing changes only how hard they play it.
       part: 'sea'      go to that part of the piece at the next bar line, and go round it until asked for another
             'air tide' or go to the first, play on as far as the second, and go round that
         on: true       or play on from there
         after: true    or finish the part they are in first
       then: 'street'   and when they get to the end of all that, go straight into this (or into nothing: null)
       now: 0.4         do not wait for the bar line. Seconds from now */
    music(name, o) {
      o = o || {}; name = name || null; if (o.level !== undefined) this.level(o.level);
      if (name && !(G.MUSIC && Object.prototype.hasOwnProperty.call(G.MUSIC, name))) return;          // nobody has the parts
      if (!this.ready) { this.wish = name ? { name, o, vamp: this.wish && this.wish.name === name && this.wish.vamp } : null; return; }
      const b = this.band, up = this.next || b; if (name && typeof o.now === 'number') { this.hand(name, o, this.now + Math.max(0.03, o.now)); return; }
      if (up ? up.name === name : !name) { if (up && o.speed) up.speed = o.speed; if (up && o.part) this.turnTo(up, o); return; }
      if (b && b.name === name) { this.next = null; if (o.speed) b.speed = o.speed; if (o.part) this.turnTo(b, o); return; }          // changed their minds before the bar line
      if (!name && o.after && up.then === null && !up.held) return;          // on their last page already: let them finish
      if (!name) { this.next = null; this.band = null; if (b) this.leave(b, this.now, o.fade === undefined ? 1.2 : o.fade); return; }
      this.hand(name, o, b && !b.held ? 0 : -1);
    }
    /* Hand out the parts for the next thing. when: nought is the next bar line, less is as soon as you like. */
    hand(name, o, when) {
      const piece = G.readScore && G.readScore(name), b = this.band; if (!piece) return false;
      this.next = { name, piece, speed: o.speed || 1, fade: o.fade, part: o.part, on: o.on, then: o.then, when: when < 0 ? 0 : when || (piece.now ? this.now + 0.05 : this.barline(b)) };
      this.todo.unshift(...this.parts(piece)); return true;
    }
    /* The keys a piece will need that nobody has made yet. */
    parts(piece) {
      const want = new Set(); for (const bar of piece.bars) for (const e of bar.ev) { const s = piece.seats[e.s]; if (STRUCK[s.inst]) want.add(s.inst + ' ' + this.wireOf(s.inst, e.n)); }
      return [...want].filter(w => !this.shelf.has('key/' + w.replace(' ', ''))).map(w => { const [inst, n] = w.split(' '); return () => this.key(inst, +n); });
    }
    /* Where a part begins, and where to go round. */
    way(piece, part) { const [a, z] = String(part || '').split(' ').map(n => piece.bars.findIndex(b => b.s === n)); return a >= 0 ? [a, z >= 0 ? z : a] : null; }
    turnTo(x, o) {
      if (!x.bar) { x.part = o.part; x.on = o.on; x.then = o.then; return; }
      const w = this.way(x.piece, o.part); if (!w) return; x.then = o.then; const home = o.on ? null : w[1], at = x.bar.s;
      if (at === x.piece.bars[w[0]].s || at === x.piece.bars[w[1]].s) { x.home = home; x.jump = null; } else { x.jump = w[0]; x.stay = home; x.patient = !!o.after; }
    }
    level(v) { this.lvl = clamp(+v || 0, 0, 1); }
    /* The next place they could change without anybody noticing. */
    barline(b) {
      const soon = this.now + AHEAD + 0.02, whole = b.bar.n * b.q; let t = b.k === 0 && b.at >= soon ? b.at : b.at + whole;
      while (t < soon) t += whole; if (t - this.now > 1.9) { t = b.at; while (t < soon) t += b.q; } return t;
    }
    sit(x, at) {
      const p = x.piece, w = this.way(p, x.part), i = w ? w[0] : this.where[x.name] || 0; delete this.where[x.name];
      const b = this.band = { name: x.name, piece: p, speed: x.speed, at, bar: p.bars[i], i, k: 0, pass: 0, vi: 0, vamp: !!x.vamp, log: [], held: null, home: w && !x.on ? w[1] : null, then: x.then, jump: null, stay: null, patient: false };
      b.q = b.bar.q / b.speed; this.last = x.name; this.next = null; this.chairs(b);
    }
    chairs(b) {
      const p = b.piece; b.group = this.gain(p.gain * lerp(0.82, 1.06, this.lvl), p.lp ? this.filter('lowpass', p.lp, 0.5, this.duck) : this.duck); if (p.wet) b.group.connect(this.gain(p.wet, this.space));
      b.seats = p.seats.map(s => Object.assign({}, s, { node: this.gain(s.gain, this.pan(s.pan, b.group)) }));
    }
    choke(g, t, off) { g.gain.setTargetAtTime(0, t === undefined ? this.now : t, off || 0.004); this.sweep.push([this.now + 1.5 + (off || 0) * 8, g]); }
    leave(b, t, fade) { this.mark(b); this.choke(b.group, t, Math.max(0.012, fade / 4)); this.sweep[this.sweep.length - 1][0] = t + fade * 2 + 1; }
    /* A pencil cross in the part: next time, start from the next good place. */
    mark(b) { if (b.piece.moves && b.home === null) this.where[b.name] = b.piece.starts.find(i => i > b.i) || b.piece.from; }
    /* Turn over. */
    turn(b, t) {
      const l = b.piece.bars, i = b.i + 1, end = i >= (b.home === null ? b.piece.to : l.length) || (b.home !== null && b.i >= b.home && l[i].s !== l[b.home].s); b.vi = 0;
      if (b.jump !== null && (!b.patient || end || l[i].s !== l[b.i].s)) { b.i = b.jump; b.home = b.stay; b.jump = null; } else if (!end) b.i = i; else {
        b.i = b.home === null ? b.piece.from : b.home; b.pass++;
        if (b.then !== undefined && !this.next) { if (b.then) this.hand(b.then, { fade: 0.4 }, t); else { this.band = null; this.sweep.push([t + 6, b.group]); return; } }
      }
      b.bar = l[b.i];
    }
    book(until) {
      for (let guard = 0; guard < 900; guard++) {
        const b = this.band, x = this.next;
        if (!b) { if (!x) return; this.sit(x, Math.max(this.now + 0.06, x.when)); continue; }
        if (b.held) { if (b.held.until > until) return; if (x) { this.sit(x, Math.max(this.now + 0.02, b.held.until)); continue; } const h = b.held; b.held = null; b.at = Math.max(this.now + 0.01, h.until) - h.beat * b.q; this.chairs(b); continue; }
        if (b.at + b.bar.n * b.q < this.now - 0.3) b.at = this.now + 0.05 - (b.bar.ev[b.k] ? b.bar.ev[b.k].b : b.bar.n) * b.q;       // the tab was asleep
        const e = b.bar.ev[b.k], t = b.at + (e ? e.b : b.bar.n) * b.q;
        if (x && t >= x.when - 0.002) { if (x.when > until) return; this.leave(b, x.when, x.fade === undefined ? 0.2 : x.fade); this.sit(x, x.when); continue; }
        if (t >= until) return;
        if (e) { b.k++; const s = b.seats[e.s]; if (this.lvl >= s.at && this.lvl <= s.to && !(e.p && !this.rng.chance(e.p)) && !(b.piece.lose && STRUCK[s.inst] && this.rng.chance(clamp(b.piece.lose * (b.pass + e.b / 64 + b.i / b.piece.bars.length) - 0.06, 0, 0.9)))) this.part(b, s, e, t); continue; }
        b.log.push({ at: b.at, bar: b.bar, i: b.i, q: b.q, vi: b.vi }); if (b.log.length > 5) b.log.shift();
        b.at = t; b.k = 0; if (b.piece.vamp && (b.vamp || b.vi % 2)) b.bar = b.piece.vamp[b.vi++ % 2]; else this.turn(b, t); if (this.band !== b) continue;
        b.q = b.bar.q / b.speed; b.group.gain.setTargetAtTime(b.piece.gain * lerp(0.82, 1.06, this.lvl), t, 0.3);
      }
    }
    part(b, s, e, t) {
      const k = BLOWN[s.inst], at = Math.max(this.now, t + ((k && k.late) || 0) + this.rng.range(-0.004, 0.006)), v = e.v * this.rng.range(0.93, 1.05);
      if (s.inst === 'kit') this.hit(e.n, at, v, s.node, e.o); else this.note(s.inst, e.n, at, e.d * b.q, v, s.node, e.o);
    }
    /* Everybody stops in the middle of a note. They know exactly where they were. */
    hold(until) {
      const b = this.band, t = this.now; if (!b) return; if (b.held) { b.held.until = Math.max(b.held.until, until); return; }
      let l = b; for (const x of b.log) if (t >= x.at && t < x.at + x.bar.n * x.q) l = x;
      const beat = clamp(Math.floor((t - l.at) / l.q + 0.35), 0, l.bar.n - 1); b.bar = l.bar; b.i = l.i; b.q = l.q; b.vi = l.vi; b.k = 0; while (b.bar.ev[b.k] && b.bar.ev[b.k].b < beat - 0.01) b.k++;
      b.held = { until, beat }; b.log = []; this.choke(b.group);
    }
    /* As if somebody had opened the door on them. */
    stopDead() { const b = this.band; this.wish = null; this.next = null; this.band = null; if (!b) return; this.mark(b); if (!b.held) this.choke(b.group); }
    /* Treading water, two bars at a time, until something happens. */
    vamp(on) { const x = this.next || this.band; if (x) x.vamp = !!on; else if (!this.ready) { if (this.wish) this.wish.vamp = !!on; } else if (on && this.last) { this.music(this.last); if (this.next) this.next.vamp = true; } }
    /* What is being played, or is about to be. */
    get playing() { const x = this.next || this.band; return x ? x.name : this.wish ? this.wish.name : null; }
    /* The band leans back while somebody is speaking. */
    under(sec) { const t = this.now; this.duckTill = Math.max(this.duckTill, t + sec); if (!this.ducked) { this.ducked = true; this.duck.gain.setTargetAtTime(0.5, t, 0.05); this.hushed.gain.setTargetAtTime(0.36, t, 0.11); } }

    /* ---- the props table ---- */
    sfx(name, o) {
      const make = G.prop ? G.prop(name) : null; if (!this.ready || this.paused || !make) return 0;
      o = o || {}; const t = this.now + 0.004, seen = (this.recent.get(make) || []).filter(x => x > t - 0.05); if (seen.length >= 3) return 0; seen.push(t); this.recent.set(make, seen);
      const h = new Hand(this, t, o); if (seen.length > 1) h.less(seen.length > 2 ? 0.4 : 0.6); make(h, o); this.sweep.push([h.end + 0.5, h.out]); if (h.end - t > 1) this.going.set(make, h); return h.end - t;
    }
    /* Stop one of the long ones half-way. */
    cut(name, sec) { const make = G.prop ? G.prop(name) : null, h = make && this.going.get(make); if (!h) return; this.going.delete(make); if (h.end > this.now) h.out.gain.setTargetAtTime(0, this.now, sec || 0.02); }
    /* A bed is made one side at a time, and a little at a time. one: only the next little. */
    half(name, c, one) {
      const k = `half/${name}/${c}`, def = G.BEDS[name], sr = this.ctx.sampleRate; if (this.shelf.has('bed/' + name)) return true;
      let w = this.making.get(k); if (!w) { const d = new Float32Array(Math.floor(def.sec * sr)); w = { d, go: def.one(d, sr, new Rng(hash(k) || 1), c, this) }; this.making.set(k, w); }
      while (w.go && w.go.next && !w.go.next().done) if (one) return null;
      w.go = null; return w.d;
    }
    bed(name) { return this.keep('bed/' + name, G.BEDS[name].sec, (x, sr, r, y) => { x.set(this.half(name, 0)); y.set(this.half(name, 1)); level([x, y], 0.9); for (const c of [0, 1]) this.making.delete(`half/${name}/${c}`); }, true); }
    /* Things that go on: rain, wind, an engine. 0 is off. */
    loop(name, v, o) {
      const def = G.BEDS && Object.prototype.hasOwnProperty.call(G.BEDS, name) ? G.BEDS[name] : null; if (!def) return; v = clamp(+v || 0, 0, 1); this.bedAt[name] = v; if (!this.ready) return;
      let b = this.beds[name]; const t = this.now;
      if (!b) { if (!v) return; const s = this.ctx.createBufferSource(); s.buffer = this.bed(name); s.loop = true; const g = this.gain(0, this.sfx_), p = this.pan(0, g), f = this.filter('lowpass', 9000, 0.5, p); s.connect(f); s.start(t, this.rng.range(0, def.sec * 0.9)); b = this.beds[name] = { s, g, p, f, v: -1 }; }
      if (o && o.pan !== undefined && b.p.pan) b.p.pan.setTargetAtTime(clamp(o.pan, -1, 1), t, 0.05);
      if (Math.abs(b.v - v) < 0.004) return; b.v = v;
      if (!v) { const off = (o && o.off) || def.off || 0.25; b.g.gain.setTargetAtTime(0, t, off); b.s.stop(t + off * 8); this.sweep.push([t + off * 8 + 0.2, b.g]); delete this.beds[name]; return; }
      b.g.gain.setTargetAtTime(def.gain * (def.loud ? def.loud(v) : v), t, def.on || 0.12); if (def.rate) b.s.playbackRate.setTargetAtTime(def.rate(v), t, 0.09); if (def.lp) b.f.frequency.setTargetAtTime(def.lp(v), t, 0.12);
    }

    /* ---- voices ---- */
    say(who, text, o) {
      o = o || {}; if (!this.ready || this.paused) return 0; const v = voiceOf(who), m = MOOD[o.mood] || MOOD.plain, plan = babble(who, text, o.mood), t0 = this.now + 0.02;
      const old = this.talk[who]; if (old) this.choke(old, this.now, 0.01); delete this.talk[who]; if (!plan.notes.length) return plan.room;
      const gate = this.talk[who] = this.gain(v.gain * (m.loud || 1) * (o.young ? 0.76 : 1) * (o.gain === undefined ? 1 : o.gain), this.pan(o.pan || 0, this.voice_)); this.sweep.push([t0 + plan.secs + 1.5, gate]); this.under(plan.secs);
      if (!v.reed) this.whisper(plan, t0, gate); else for (let i = 0; i < (v.crowd || 1); i++) this.throat(v, m, plan, t0 + (i ? this.rng.range(0.03, 0.22) : 0), gate, (o.young ? (who === 'gus' ? 19 : 8) : 0) + (i ? [0, 7, -5][i] : 0));
      return plan.room;
    }
    /* Everybody stops talking, in the middle of a word. */
    shush() { for (const k in this.talk) this.choke(this.talk[k], this.now, 0.008); this.talk = {}; }
    throat(v, m, plan, t0, gate, lift) {
      const c = this.ctx, k = BLOWN[v.reed], end = t0 + plan.secs + 0.4, s = c.createOscillator(), env = this.gain(0, gate), mid = hz(v.home + lift);
      const F = { a: 1050, e: 1500, i: 2100, o: 720, u: 480, uh: 860, m: 360 }, WIDE = { a: 1, e: 0.95, i: 0.8, o: 0.7, u: 0.5, uh: 0.85, m: 0.3 }, size = lift ? 1.25 : 1, on = v.reed === 'tuba' ? 0.012 : v.reed === 'cello' ? 0.03 : 0.007;
      const mouth = this.filter('peaking', 900, v.wah ? 1.6 : 1, env, 11 * v.mouth), open = clamp(mid * 7 * (m.bright || 1), 900, 9000), lp = this.filter('lowpass', open, 0.5, v.pinch ? this.filter('highpass', 620, 0.8, mouth) : mouth);
      s.setPeriodicWave(this.reed(v.reed, v.home + lift)); s.connect(lp); s.start(t0); s.stop(end); s.onended = () => env.disconnect();
      if (m.tremble || m.shake) { const l = c.createOscillator(), d = this.gain(m.tremble || 0.3); l.frequency.value = m.tremble ? 6.4 : 5.6; l.connect(d); d.connect(m.tremble ? s.detune : env.gain); if (m.shake) d.gain.setValueAtTime(k.gain * 0.32, t0); l.start(t0); l.stop(m.shake ? t0 + plan.secs - 0.02 : end); if (m.shake) d.gain.setTargetAtTime(0, t0 + plan.secs - 0.1, 0.03); }
      let breath = null; if (v.breath) { const h = c.createBufferSource(); h.buffer = this.hiss; h.loop = true; breath = this.gain(0, gate); const bp = this.filter('bandpass', clamp(mid * 5, 700, 3600), 0.6, breath); h.connect(bp); h.start(t0, this.rng.range(0, 2)); h.stop(end); h.onended = () => breath.disconnect(); }
      plan.notes.forEach((x, i) => {
        const t = t0 + x.t, d = x.d, f = hz(x.n + lift), P = k.gain * 1.25 * x.v, next = plan.notes[i + 1], joined = next && !x.last;
        s.frequency.setValueAtTime(hz(x.n + lift - (x.sung ? 0.2 : 0.8)), t); s.frequency.exponentialRampToValueAtTime(f, t + Math.min(0.035, d * 0.25)); s.frequency.setValueAtTime(f, t + d * (x.sung ? 0.9 : 0.5)); s.frequency.exponentialRampToValueAtTime(hz(x.to + lift), t + d * 0.96);
        env.gain.setTargetAtTime(P, t, on); env.gain.setTargetAtTime(P * (x.sung ? 0.8 : 0.55), t + d * 0.42, d * 0.2); env.gain.setTargetAtTime(joined ? P * 0.16 : 0, t + d * 0.84, 0.012);
        const wide = open * WIDE[x.vow]; lp.frequency.setTargetAtTime(wide, t, 0.02); if (v.wah) { mouth.frequency.setValueAtTime(420, t); mouth.frequency.linearRampToValueAtTime(F[x.vow] * 1.15, t + d * 0.4); mouth.frequency.linearRampToValueAtTime(480, t + d * 0.95); } else mouth.frequency.setTargetAtTime(F[x.vow] * size, t, 0.025);
        if (breath) { breath.gain.setTargetAtTime(v.breath * x.v * 1.6, t, 0.008); breath.gain.setTargetAtTime(v.breath * x.v * 0.4, t + 0.04, 0.03); breath.gain.setTargetAtTime(0, t + d * 0.84, 0.015); }
        if (v.clack && x.v) this.hit('shoe', t, 0.4 * x.v, gate, { rate: 0.62 });
      });
    }
    /* Miss Cue has no note, only breath. */
    whisper(plan, t0, gate) {
      const c = this.ctx, end = t0 + plan.secs + 0.3, h = c.createBufferSource(), env = this.gain(0, gate), F = { a: [900, 1500], e: [650, 2100], i: [450, 2700], o: [600, 1050], u: [450, 950], uh: [750, 1450], m: [350, 1000] };
      h.buffer = this.hiss; h.loop = true; const a = this.filter('bandpass', 800, 3.2, this.gain(0.9, env)), b = this.filter('bandpass', 1700, 4.5, this.gain(0.85, env)); h.connect(a); h.connect(b); h.start(t0, this.rng.range(0, 2)); h.stop(end); h.onended = () => env.disconnect();
      for (const x of plan.notes) { const t = t0 + x.t, d = x.d; a.frequency.setTargetAtTime(F[x.vow][0], t, 0.012); b.frequency.setTargetAtTime(F[x.vow][1], t, 0.016); env.gain.setTargetAtTime(0.75 * x.v, t, 0.012); env.gain.setTargetAtTime(x.last ? 0 : 0.12, t + d * 0.72, 0.018); if (x.last && this.rng.chance(0.4)) this.shot(this.hiss, t + d * 0.8, gate, { gain: 0.05 * x.v, hp: 4200, len: 0.05, off: 0.02, from: this.rng.range(0, 2) }); }
    }

    /* ---- the House ---- */
    shelve(key, make) { let b = this.shelf.get(key); if (b) return b; const ds = make(this.ctx.sampleRate, new Rng(hash(key) || 1)), l = Array.isArray(ds) ? ds : [ds]; b = this.ctx.createBuffer(l.length, l[0].length, this.ctx.sampleRate); l.forEach((d, i) => b.getChannelData(i).set(d)); this.shelf.set(key, b); return b; }
    person(i) { return this.shelve('person' + i, (sr, r) => laugher(sr, r, somebody(i, r))); }
    /* Somebody saying something, too far off to hear what. */
    mumble(i) {
      return this.shelve('mumble' + i, (sr, r) => {
        const sec = r.range(0.8, 2.1), she = i % 2, f = she ? r.range(185, 220) : r.range(100, 128), k = she ? 1.12 : 0.97, n = Math.round(sec * 4.8), fs = [[0, f]], as = [[0, 0]], ms = [[0, jaw('uh', k)]];
        for (let j = 0; j < n; j++) { const t = (j + 0.3) * sec / n; as.push([t, r.range(0.4, 0.9)], [t + 0.1, 0.12]); fs.push([t, f * r.range(0.88, 1.35)]); ms.push([t, jaw(r.pick(['a', 'e', 'o', 'uh', 'i', 'u']), k)]); } as.push([sec, 0]);
        return trim(level([throat(sr, sec, { f: fs, a: as, h: [[0, 0.02]], m: ms, soft: 0.65 }, r)], 0.8)[0], sr, 0.003, 0.03);
      });
    }
    palms(i) { return this.shelve('palms' + i, (sr, r) => hands(sr, r)); }
    /* Tip one sound into another, hurried or slowed, a little to one side. */
    pour(L, R, buf, at, rate, a, p, swap) {
      const sr = this.ctx.sampleRate, x = buf.getChannelData(swap ? buf.numberOfChannels - 1 : 0), y = buf.getChannelData(swap ? 0 : buf.numberOfChannels - 1), gl = a * Math.cos((p + 1) * Math.PI / 4), gr = a * Math.sin((p + 1) * Math.PI / 4), from = Math.floor(at * sr), n = Math.min(L.length - from, Math.floor((x.length - 2) / rate));
      for (let i = 0, u = 0; i < n; i++, u += rate) { const j = u | 0, k = u - j; L[from + i] += gl * (x[j] + (x[j + 1] - x[j]) * k); R[from + i] += gr * (y[j] + (y[j + 1] - y[j]) * k); }
    }
    /* A crowd comes in a few at a time, so that making one never holds anything up for long. one: only the next few, please. */
    crowd(key, sec, fill, one) {
      const have = this.shelf.get(key), sr = this.ctx.sampleRate; if (have) return have; let w = this.making.get(key);
      if (!w) { w = { L: new Float32Array(Math.floor(sec * sr)), R: new Float32Array(Math.floor(sec * sr)) }; w.go = fill(w.L, w.R, new Rng(hash(key) || 1)); this.making.set(key, w); }
      do { if (w.go.next().done) { this.making.delete(key); return this.shelve(key, () => { level([w.L, w.R], 0.9); trim(w.L, sr, 0.002, 0.25); trim(w.R, sr, 0.002, 0.25); return [w.L, w.R]; }); } } while (!one);
      return null;
    }
    /* Twelve people laughing; four dozen; three hundred. */
    mirth(kind, take, one) {
      const A = this;
      if (kind === 'few') return this.crowd('mirth/few' + take, 3, function* (L, R, r) { for (let i = 0; i < 12; i++) yield A.pour(L, R, A.person((i * 7 + take * 5 + r.int(0, 3)) % PEOPLE), 0.01 + Math.pow(r.next(), 1.6) * 0.55, r.range(0.86, 1.15), 0.25 + 0.75 * Math.pow(r.next(), 1.6), r.range(-0.9, 0.9)); }, one);
      if (kind === 'many') return this.crowd('mirth/many' + take, 3.9, function* (L, R, r) { for (let i = 0; i < 4; i++) yield A.pour(L, R, A.mirth('few', i + take * 2), i * 0.09 + (i === 3 ? 0.7 : 0), r.range(0.92, 1.09), 0.9 - i * 0.1, r.range(-0.4, 0.4), i % 2); }, one);
      return this.crowd('mirth/all' + take, 5.6, function* (L, R, r) { for (let i = 0; i < 6; i++) yield A.pour(L, R, A.mirth('many', i % 2), [0, 0.05, 0.16, 0.42, 0.95, 1.5][i], r.range(0.9, 1.1), [1, 1, 0.9, 0.8, 0.65, 0.4][i], r.range(-0.3, 0.3), i % 3 === 1); for (let i = 0; i < 12; i++) yield A.pour(L, R, A.person(r.int(0, PEOPLE - 1)), r.range(0.1, 2.9), r.range(0.85, 1.12), 0.16, r.range(-0.9, 0.9)); }, one);
    }
    /* Everybody claps at their own speed, and stops when they feel like it. */
    applause(kind, one) {
      const A = this;
      if (kind.startsWith('few')) return this.crowd('claps/' + kind, 6, function* (L, R, r) { for (let i = 0; i < 10; i++) { const b = A.palms(r.int(0, 13)), gap = 1 / r.range(3.3, 5.2), stop = 2.2 + 3.4 * Math.pow(r.next(), 0.8), a = 0.35 + 0.65 * r.next(), p = r.range(-0.9, 0.9), pitch = r.range(0.85, 1.18); for (let t = r.range(0.02, 0.6); t < stop; t += gap * r.range(0.9, 1.1)) A.pour(L, R, b, t, pitch * r.range(0.96, 1.04), a * r.range(0.6, 1) * Math.min(1, 0.5 + t * 0.8), p); yield; } }, one);
      if (kind === 'many') return this.crowd('claps/many', 6.2, function* (L, R, r) { for (let i = 0; i < 9; i++) yield A.pour(L, R, A.applause('few' + (i % 3)), 0.02 + i * 0.03, r.range(0.9, 1.12), r.range(0.6, 1), r.range(-0.5, 0.5), i % 2); }, one);
      return this.crowd('claps/all', 6.8, function* (L, R, r) { for (let i = 0; i < 5; i++) yield A.pour(L, R, A.applause('many'), 0.02 + i * 0.11, r.range(0.9, 1.12), 0.9, r.range(-0.3, 0.3), i % 2); }, one);
    }
    /* 0 is one person's snort. 1 is three hundred people falling about. */
    laugh(size) {
      if (!this.ready || this.paused) return; const s = clamp(+size || 0, 0, 1), t = this.now + 0.03, r = this.rng, H = this.house_, one = (at, g) => this.shot(this.person(r.int(0, PEOPLE - 1)), t + at, this.pan(r.range(-0.8, 0.8), H), { gain: g, rate: r.range(0.88, 1.14) });
      if (s < 0.1) { this.shot(this.person(r.pick([4, 15])), t, this.pan(r.range(-0.6, 0.6), H), { gain: 0.3, rate: r.range(0.9, 1.1) }); return; }
      if (s < 0.3) { const n = 2 + Math.round(s * 16); for (let i = 0; i < n; i++) one(i ? 0.05 + 0.5 * r.next() : 0, 0.24 * r.range(0.6, 1)); return; }
      const big = s >= 0.72; this.shot(this.mirth(big ? 'all' : 'many', r.int(0, 1)), t, H, { gain: big ? lerp(0.5, 0.68, (s - 0.72) / 0.28) : lerp(0.28, 0.5, (s - 0.3) / 0.42), rate: r.range(0.95, 1.05), len: lerp(1.5, 4.6, s), off: 0.4 });
      for (let i = 0; i < 2 + s * 4; i++) one(r.range(0, 0.5), 0.12 * r.range(0.5, 1)); one(lerp(1.6, 3.4, s), 0.1);
    }
    clap(size) {
      if (!this.ready || this.paused) return; const s = clamp(+size || 0, 0, 1), t = this.now + 0.05, r = this.rng; if (s <= 0) return;
      const kind = s < 0.25 ? 'few' + r.int(0, 2) : s < 0.65 ? 'many' : 'all'; let to = this.house_;
      /* There are only three hundred of them. If they start again, it is the same hands. */
      if (s >= 0.25) { const was = this.hands; if (was && was.till > t) { if (was.s > s + 0.1 && was.at > t - 1) return; was.g.gain.setTargetAtTime(0, t, 0.25); } to = this.gain(1, to); this.hands = { g: to, s, at: t, till: t + 1.4 + s * 3.4 }; this.sweep.push([t + 9, to]); }
      this.shot(this.applause(kind), t, to, { gain: s < 0.25 ? 0.3 + s * 0.4 : s < 0.65 ? 0.3 + 0.3 * (s - 0.25) : 0.42 + 0.35 * (s - 0.65), rate: r.range(0.96, 1.05), len: 1.4 + s * 3.4, off: 0.55 });
    }
    /* One breath, one mouth: used for coughs, gasps and the sounds a House makes together. */
    noise_(kind, i) {
      return this.shelve(kind + i, (sr, r) => {
        const she = i % 2, size = she ? 1.14 : 0.98, f0 = she ? r.range(205, 290) : r.range(105, 160); let d;
        if (kind === 'cough') { const two = r.chance(0.7), p = f0 * 1.35, at = [0.02, 0.27 + r.range(0, 0.05)], h = [[0, 0]], a = [[0, 0]], f = [[0, p]]; for (const x of two ? at : at.slice(0, 1)) { const k = x > 0.1 ? 0.62 : 1; h.push([x, 0], [x + 0.008, 1.5 * k], [x + 0.05, 0.55 * k], [x + 0.13, 0.2 * k], [x + 0.19, 0]); a.push([x + 0.012, 0], [x + 0.03, 0.55 * k], [x + 0.09, 0.3 * k], [x + 0.14, 0]); f.push([x + 0.02, p], [x + 0.12, p * 0.66]); } d = throat(sr, 0.62, { f, a, h, m: [[0, jaw('uh', size)], [0.1, jaw('o', size)]], wide: [220, 260, 380], jitter: 0.12, soft: 0.2 }, r); } else if (kind === 'gasp') { const on = r.range(0, 0.07), l = r.range(0.24, 0.4); d = throat(sr, 0.7, { f: [[0, f0 * 1.6], [l, f0 * 2.3]], a: [[0, 0], [on, 0], [on + l * 0.8, r.chance(0.3) ? 0.14 : 0], [on + l, 0]], h: [[0, 0], [on, 0.05], [on + l * 0.85, 1], [on + l, 0.1], [on + l + 0.06, 0]], m: [[0, jaw('uh', size)], [on + l, jaw('a', size * 1.1)]], wide: [260, 240, 340] }, r); } else {
          const ooh = kind === 'ooh', l = ooh ? r.range(0.8, 1.1) : r.range(1.1, 1.6), on = r.range(0, 0.14), p = f0 * (ooh ? 1.25 : 1.3); d = throat(sr, 2, { f: ooh ? [[0, p * 0.84], [on + l * 0.4, p * 1.26], [on + l, p * 0.8]] : [[0, p * 1.12], [on + 0.15, p * 1.2], [on + l, p * 0.74]], a: [[0, 0], [on, 0], [on + 0.16, 0.8], [on + l * 0.6, 0.7], [on + l, 0]], h: [[0, 0], [on, 0.03], [on + 0.1, 0.1], [on + l, 0.02], [on + l + 0.1, 0]], m: ooh ? [[0, jaw('u', size)], [on + l * 0.4, jaw('o', size * 0.94)], [on + l, jaw('u', size)]] : [[0, jaw('uh', size)], [on + 0.2, jaw('a', size)], [on + l, jaw('uh', size)]], soft: 0.7, jitter: 0.025 }, r); }
        return trim(level([d], 0.8)[0], sr, 0.003, 0.05);
      });
    }
    chorus(kind, one) {
      const A = this, [n, sec, spread] = { gasp: [46, 1, 0.1], ahh: [34, 2.4, 0.25], ooh: [34, 2.1, 0.2] }[kind];
      return this.crowd(kind + '/all', sec, function* (L, R, r) { for (let i = 0; i < n; i++) yield A.pour(L, R, A.noise_(kind, i % 8), r.next() * spread, r.range(0.88, 1.14), 0.3 + 0.7 * r.next(), r.range(-0.95, 0.95)); }, one);
    }
    cough() { if (this.ready && !this.paused) this.shot(this.noise_('cough', this.rng.int(0, 5)), this.now + 0.01, this.pan(this.rng.range(-0.75, 0.75), this.house_), { gain: 0.34, rate: this.rng.range(0.92, 1.08) }); }
    gasp() { if (this.ready && !this.paused) this.shot(this.chorus('gasp'), this.now + 0.01, this.house_, { gain: 0.42 }); }
    ahh() { if (this.ready && !this.paused) this.shot(this.chorus('ahh'), this.now + 0.02, this.house_, { gain: 0.42, rate: this.rng.range(0.97, 1.03) }); }
    ooh() { if (this.ready && !this.paused) this.shot(this.chorus('ooh'), this.now + 0.02, this.house_, { gain: 0.42, rate: this.rng.range(0.97, 1.03) }); }
    /* One man, one joke behind. */
    lateLaugh() {
      if (!this.ready || this.paused) return; const b = this.shelve('late', (sr, r) => trim(level([throat(sr, 0.75, { f: [[0, 176], [0.09, 232], [0.2, 214], [0.4, 132]], a: [[0, 0], [0.055, 0], [0.09, 1], [0.24, 0.85], [0.36, 0.2], [0.42, 0]], h: [[0, 0], [0.01, 0.5], [0.06, 0.45], [0.1, 0.12], [0.36, 0.16], [0.52, 0]], m: [[0, jaw('uh', 0.92)], [0.1, jaw('a', 0.95)], [0.3, jaw('a', 0.93)], [0.42, jaw('uh', 0.9)]], soft: 0.12, jitter: 0.03 }, r)], 0.9)[0], sr, 0.003, 0.05));
      this.shot(b, this.now + 0.01, this.pan(0.35, this.house_), { gain: 0.62 });
    }

    /* The same man, on his way home. */
    oh(o) {
      if (!this.ready || this.paused) return; const b = this.shelve('oh', (sr, r) => trim(level([throat(sr, 0.8, { f: [[0, 148], [0.07, 176], [0.17, 252], [0.3, 238], [0.55, 138]], a: [[0, 0], [0.03, 0.5], [0.12, 0.8], [0.18, 1], [0.32, 0.8], [0.48, 0.25], [0.6, 0]], h: [[0, 0], [0.03, 0.12], [0.2, 0.1], [0.5, 0.12], [0.66, 0]], m: [[0, jaw('uh', 0.92)], [0.14, jaw('o', 0.94)], [0.32, jaw('o', 0.92)], [0.56, jaw('u', 0.92)]], soft: 0.2, jitter: 0.025 }, r)], 0.9)[0], sr, 0.004, 0.08));
      const p = this.pan(0.35, this.house_); if (o && o.far) p.connect(this.gain(0.5, this.space)); this.shot(b, this.now + 0.01, p, { gain: (o && o.far ? 0.34 : 0.6) });
    }

    /* ---- the telephone ----
       The engaged tone. Flat, nasal, a quarter to nothing at night. Nothing else in the theatre sounds like it. */
    beep(on, off) { return this.keep(`beep/${on}/${off}`, on + off, (d, sr) => { const n = Math.floor(on * sr), e = 0.006 * sr; for (let k = 1; k <= TONE.length; k++) { const w = TAU * 392 * k / sr, p = -Math.PI * k * (k - 1) / TONE.length; for (let i = 0; i < n; i++) d[i] += TONE[k - 1] * Math.sin(w * i + p); } level([d], 0.8); for (let i = 0; i < n; i++) d[i] *= Math.min(1, i / e, (n - 1 - i) / e); }); }
    dial(t, phase, on, off) { on = on || PULSE / 2; off = off || PULSE / 2; const s = this.ctx.createBufferSource(), g = this.gain(0.42, this.wire), long = on + off; s.buffer = this.beep(on, off); s.loop = true; s.connect(g); s.start(t, (phase || 0) * long); return { s, g, t0: t - (phase || 0) * long, on, long }; }
    /* Three of them, with the band cut dead underneath. Whatever else is going on does it quietly. */
    beeps() {
      if (!this.ready || this.paused || this.line) return; const t = this.now + 0.005, d = this.dial(t), p = this.props.gain; d.s.stop(t + PULSE * 2.75); this.sweep.push([t + 3, d.g]); this.shush(); this.hold(t + PULSE * 3);
      p.cancelScheduledValues(t); p.setTargetAtTime(0.4, t + 0.06, 0.03); p.setTargetAtTime(1, t + PULSE * 2.6, 0.1);
    }
    /* The whole band holds its breath, and comes back in where it was. */
    holdBreath(sec) { if (this.ready && this.band) this.hold(this.now + clamp(+sec || 0, 0, 8)); }
    /* One of them, for a scene that is doing its own counting. */
    pulse(sec) { if (this.ready && !this.paused && !this.line) this.shot(this.beep(clamp(+sec || PULSE / 2, 0.05, 4), 0.02), this.now + 0.005, this.wire, { gain: 0.42 }); }
    /* The same thing for as long as you like. o.phase (0 to 1) puts it back in step if it has wandered.
       o.beep and o.gap are ticks, for a line with a rhythm of its own. */
    engaged(on, o) {
      o = o && typeof o === 'object' ? o : { phase: o }; const was = this.line, a = o.beep ? o.beep / 60 : was ? was.on : PULSE / 2, long = a + (o.gap ? o.gap / 60 : was ? was.long - was.on : PULSE / 2);
      this.lineOn = on ? { beep: a * 60, gap: (long - a) * 60, since: watch() - (o.phase || 0) * long } : null; if (!this.ready) return; const t = this.now + 0.005;
      if (was && on && Math.abs(was.long - long) + Math.abs(was.on - a) < 0.002) { const off = o.phase === undefined ? 0 : (((o.phase - this.engagedPhase()) % 1) + 1.5) % 1 - 0.5; if (Math.abs(off) < 0.07) return; }
      if (was) { this.choke(was.g, this.now, 0.003); was.s.stop(t + 0.1); this.line = null; if (!on && this.band && this.band.held) this.band.held.until = t + PULSE / 2; }
      if (on) { if (!was) this.shush(); this.line = this.dial(t, o.phase, a, long - a); this.line.g.gain.setTargetAtTime(0.2, t + 1.6, 1.5); this.hold(Infinity); }          // nobody holds it to their ear for long
    }
    /* Where we are in the pulse, 0 to 1. It sounds for the first half (or as much of it as was asked for).
       If there is no sound yet, or never will be, somebody keeps time with a watch. */
    engagedPhase() {
      const l = this.line, k = this.lineOn; if (!l && !k) return 0;
      const p = l ? (this.now - (this.ctx.outputLatency || this.ctx.baseLatency || 0) - l.t0) / l.long : (watch() - k.since) * 60 / (k.beep + k.gap); return ((p % 1) + 1) % 1;
    }
    engagedOn() { const k = this.lineOn; return !!k && this.engagedPhase() * (k.beep + k.gap) < k.beep; }
    /* A real bell, in a real box, in somebody's front room. */
    phone(on, o) {
      on = !!on; if (on === this.bellOn && (this.bell || !on || !this.ready)) return; this.bellOn = on; if (!this.ready) return; const t = this.now + 0.01;
      if (!on) { if (this.bell) { this.bell.g.gain.setTargetAtTime(0, t, 0.09); this.bell.s.stop(t + 0.9); this.sweep.push([t + 1.2, this.bell.g]); this.bell = null; } return; }
      const b = this.keep('phone', 3, (d, sr, r) => {
        const gong = (f, at, a) => ring(d, sr, [[f, 0.5, 0.42], [f * 1.006, 0.3, 0.36], [f * 2.71, 0.42, 0.26], [f * 4.9, 0.2, 0.15], [f * 7.6, 0.07, 0.08]].map(([x, y, z]) => [x, y * a, z, r.next() * 6]), at);
        for (const from of [0, 0.6]) for (let i = 0; i < 20; i++) { const at = 0.005 + from + i * 0.02 + r.range(-0.0012, 0.0012), a = r.range(0.75, 1) * (i ? 1 : 0.7); gong(i % 2 ? 1046 : 1318, at, a); puff(d, sr, r, { at, f: 2900, q: 0.8, long: 0.006, a: 0.5 * a }); }
        for (const f of [330, 720]) strain(d, sr, 'peak', f, 1.2, 4); strain(d, sr, 'lp', 6200, 0.6); level([d], 0.9); trim(d, sr, 0.001, 0.2);
      });
      const s = this.ctx.createBufferSource(), g = this.gain(0.4, this.pan((o && o.pan) || 0, this.sfx_)); s.buffer = b; s.loop = true; s.connect(g); s.start(t); this.bell = { s, g };
    }

    /* The last chord. One note each, a hollow fifth, and then the beep's own note comes home in the middle of it.
       E flat and B flat are tuned to the beep, not to the piano, so that the three of them ring. */
    chord(t, dest) {
      const c = this.ctx, G4 = 392, Eb = G4 * 4 / 5, Bb = Eb * 1.5, end = t + 9.5, up = 1.15, held = (name, n, f, on, peak, dark, bright, out, gone, late) => {
        const s = c.createOscillator(), g = this.gain(0, dest), lp = this.filter('lowpass', dark, 0.4, g); s.setPeriodicWave(this.reed(name, n)); s.frequency.setValueAtTime(f * 0.9918, t); s.frequency.setTargetAtTime(f, t + up * 0.7, 0.35);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak * 0.62, t + on); g.gain.linearRampToValueAtTime(peak * 0.7, t + up); g.gain.linearRampToValueAtTime(peak, t + up + 1.1); g.gain.setTargetAtTime(0, t + out, gone); lp.frequency.setValueAtTime(dark, t); lp.frequency.linearRampToValueAtTime(bright, t + up + 1.2); lp.frequency.setTargetAtTime(dark * 0.8, t + out - 0.5, 1); s.connect(lp); s.start(t + (late || 0)); s.stop(end); s.onended = () => g.disconnect();
      };
      /* Her note is already in his, faintly. She comes in a thousandth of a second behind, or the two would cancel out. */
      held('tuba', 51, Eb / 2, 0.16, 0.36, 420, 900, 3.6, 1.15); held('tuba', 39, Eb / 4, 0.5, 0.14, 300, 460, 3.6, 1.3); held('clarinet', 70, Bb, 0.14, 0.12, 1100, 2100, 3.9, 1.1, 0.0009);
      const w = c.createPeriodicWave(new Float32Array(TONE.length + 1), Float32Array.from([0, ...TONE])), s = c.createOscillator(), g = this.gain(0, dest), lp = this.filter('lowpass', 3200, 0.4, g), vib = c.createOscillator(), vg = this.gain(0);
      s.setPeriodicWave(w); s.frequency.value = G4; s.connect(lp); g.gain.setValueAtTime(0, t + up); g.gain.linearRampToValueAtTime(0.085, t + up + 0.012); g.gain.setTargetAtTime(0.19, t + up + 0.35, 0.5); g.gain.setTargetAtTime(0, t + 4.3, 1.25); lp.frequency.setValueAtTime(3000, t + up); lp.frequency.setTargetAtTime(880, t + up + 0.15, 0.45);
      vib.frequency.value = 4.8; vib.connect(vg); vg.connect(s.detune); vg.gain.setValueAtTime(0, t + up + 0.6); vg.gain.linearRampToValueAtTime(7, t + up + 1.8); vib.start(t); vib.stop(end); s.start(t + up); s.stop(end); s.onended = () => g.disconnect();
      const flat = 12 * Math.log2(Eb / 311.127), piano = (n, at, v) => { const [k, buf] = this.key('felt', n); this.shot(buf, t + at, dest, { gain: 0.5 * v, rate: Math.pow(2, (n - k + flat) / 12) }); };
      [[39, 0, 0.5], [46, 0.03, 0.34], [51, 0.07, 0.4], [55, 0.13, 0.34], [58, 0.19, 0.36], [63, 0.26, 0.4], [67, 0.34, 0.5]].forEach(([n, at, v]) => piano(n, up + at, v)); [[75, 1.55, 0.2], [79, 1.95, 0.17], [87, 2.6, 0.12]].forEach(([n, at, v]) => piano(n, up + at, v));
      [[Eb, 0.05], [G4, 0.035], [Bb, 0.035]].forEach(([f, a], i) => { for (const dt of [-3, 3]) { const o = c.createOscillator(), og = this.gain(0, dest), ol = this.filter('lowpass', 900, 0.4, og); o.setPeriodicWave(this.reed('strings', 60)); o.frequency.value = f; o.detune.value = dt; og.gain.setValueAtTime(0, t + up); og.gain.linearRampToValueAtTime(a, t + up + 1.8 + i * 0.2); og.gain.setTargetAtTime(0, t + 4.4, 1.35); o.connect(ol); o.start(t + up); o.stop(end); o.onended = () => og.disconnect(); } });
      return end;
    }
  }

  /* A pair of hands at the props table: where the noise is made, when, and by whom. */
  class Hand {
    constructor(a, t, o) {
      this.a = a; this.t = t; this.r = a.rng; this.who = o.who; this.big = o.young && o.who ? o.who === 'edie' : o.who !== 'edie'; this.up = +o.pitch || 0; this.end = t;
      this.out = a.gain(o.gain === undefined ? 1 : clamp(+o.gain || 0, 0, 2), a.pan(o.pan || 0, a.props));
    }
    till(t) { this.end = Math.max(this.end, t); return t; }
    /* All of it, turned down together. */
    less(v) { this.out.gain.value *= v; }
    /* More of the room, for things that happen in an empty one. */
    far(v) { this.out.connect(this.a.gain(v, this.a.space)); }
    /* Something worked out once and kept: hit('plop', 0.3, (d, sr, r) => ..., { at, gain, rate }) */
    hit(key, sec, fill, o) { o = o || {}; const b = this.a.keep('prop/' + key, sec, (d, sr, r) => { fill(d, sr, r); level([trim(d, sr, 0.0004, Math.min(0.03, sec * 0.2))], 0.9); }); return this.till(this.a.shot(b, this.t + (o.at || 0), this.out, Object.assign({}, o, { rate: (o.rate || 1) * Math.pow(2, this.up / 12) * (o.steady ? 1 : this.r.range(0.985, 1.015)) }))); }
    drum(name, at, v, o) { return this.till(this.a.hit(name, this.t + at, v, this.out, o)); }
    note(inst, n, at, len, v, o) { return this.till(this.a.note(inst, n + this.up, this.t + at, len, v, this.out, o)); }
    draw(p, pts, k, curve) { p.setValueAtTime(pts[0][1] * k, this.t + pts[0][0]); for (let i = 1; i < pts.length; i++) { const t = this.t + pts[i][0], v = pts[i][1] * k; if (curve) p.exponentialRampToValueAtTime(v, t); else p.linearRampToValueAtTime(v, t); } }
    /* A pitch and a loudness, both drawn as lines of [time, value]. wave is a blown instrument, or a plain shape. */
    glide(o) {
      const a = this.a, c = a.ctx, s = c.createOscillator(), g = a.gain(0, this.out), from = this.t + o.f[0][0], end = this.t + o.a[o.a.length - 1][0] + 0.02; let into = g; if (o.lp) into = a.filter('lowpass', o.lp, o.q || 0.6, into); if (o.bp) into = a.filter('bandpass', o.bp, o.q || 1, into);
      if (BLOWN[o.wave]) s.setPeriodicWave(a.reed(o.wave, 69 + 12 * Math.log2(o.f[0][1] / 440))); else s.type = o.wave || 'sine'; this.draw(s.frequency, o.f, Math.pow(2, this.up / 12), true); g.gain.setValueAtTime(0, from); this.draw(g.gain, o.a, 1);
      if (o.vib) { const l = c.createOscillator(), d = a.gain(o.vib[1]); l.frequency.value = o.vib[0]; l.connect(d); d.connect(s.detune); l.start(from); l.stop(end); } s.connect(into); s.start(from); s.stop(end); s.onended = () => g.disconnect(); return this.till(end);
    }
    /* Moving air: noise through a filter that travels. */
    air(o) {
      const a = this.a, s = a.ctx.createBufferSource(), g = a.gain(0, this.out), f = a.filter(o.type || 'bandpass', o.f[0][1], o.q || 0.8, g), from = this.t + o.a[0][0], end = this.t + o.a[o.a.length - 1][0] + 0.02;
      s.buffer = a.hiss; s.loop = true; this.draw(f.frequency, o.f, Math.pow(2, this.up / 12), true); g.gain.setValueAtTime(0, from); this.draw(g.gain, o.a, 1); s.connect(f); s.start(from, this.r.range(0, 2)); s.stop(end); s.onended = () => g.disconnect(); return this.till(end);
    }
  }

  G.audio = new Audio();
  G.Audio = Audio; G.babble = babble; G.VOICES = VOICES; G.ALIAS = ALIAS; G.MOODS = Object.keys(MOOD);
  G.hz = hz; G.pitch = pitch;
  G.bench = { hz, pitch, ring, sieve, strain, puff, trim, level, along, throat, MOUTH, jaw, laugher, somebody, PEOPLE, hands, wood, STRUCK, KIT, BLOWN };
})(globalThis.G = globalThis.G || {});
