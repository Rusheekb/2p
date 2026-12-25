/* util.js: small shared helpers. Nothing here touches the page, so tests can load it. */
(function (G) {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const inv = (a, b, v) => (a === b ? 0 : clamp((v - a) / (b - a), 0, 1));
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const approach = (v, to, by) => (v < to ? Math.min(v + by, to) : Math.max(v - by, to));
  const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  const sign = v => (v > 0 ? 1 : v < 0 ? -1 : 0);

  const ease = {
    out: t => 1 - Math.pow(1 - clamp(t, 0, 1), 3),
    in: t => Math.pow(clamp(t, 0, 1), 3),
    inOut: smooth,
    back: t => { t = clamp(t, 0, 1) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; },
    elastic: t => {
      t = clamp(t, 0, 1);
      return t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (TAU / 3)) + 1;
    },
  };

  /* A seeded generator (mulberry32). The simulation must never use Math.random:
     the same seed and the same key presses always give the same game. */
  class Rng {
    constructor(seed) { this.s = (seed >>> 0) || 1; }
    next() {
      let t = (this.s = (this.s + 0x6d2b79f5) >>> 0);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    range(a, b) { return a + (b - a) * this.next(); }
    int(a, b) { return Math.floor(this.range(a, b + 1)); }
    pick(list) { return list[Math.floor(this.next() * list.length)]; }
    chance(p) { return this.next() < p; }
  }

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  G.util = { TAU, clamp, lerp, inv, smooth, approach, dist, sign, ease, Rng, hash };
})(globalThis.G = globalThis.G || {});
