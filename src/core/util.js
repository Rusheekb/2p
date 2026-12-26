/* util.js: small shared helpers. Nothing here touches the page, so tests can load it. */
(function (G) {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const inv = (a, b, v) => (a === b ? 0 : clamp((v - a) / (b - a), 0, 1));
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const approach = (v, to, by) => (v < to ? Math.min(v + by, to) : Math.max(v - by, to));
  const sign = v => (v > 0 ? 1 : v < 0 ? -1 : 0);

  /* Two devices on one telephone line each work out the whole game for themselves, and must agree to the last digit.
     Browsers promise that for + - * / and square roots, but not for Math.sin and its relations. So the rules use these.
     (The polynomials are the old ones from Sun's fdlibm and from Cephes.) */
  const bit = (r, z) => r + r * z * (-1.66666666666666324348e-1 + z * (8.33333333332248946124e-3 + z * (-1.98412698298579493134e-4 + z * (2.75573137070700676789e-6 + z * (-2.50507602534068634195e-8 + z * 1.58969099521155010221e-10)))));
  const rest = z => 1 - 0.5 * z + z * z * (4.16666666666666019037e-2 + z * (-1.38888888888741095749e-3 + z * (2.48015872894767294178e-5 + z * (-2.75573143513906633035e-7 + z * (2.08757232129817482790e-9 - z * 1.13596475577881948265e-11)))));
  const wave = (x, q) => { const n = Math.round(x * 0.6366197723675814), r = x - n * 1.57079632673412561417 - n * 6.07710050650619224932e-11, k = (n + q) & 3, v = k & 1 ? rest(r * r) : bit(r, r * r); return k & 2 ? -v : v; };
  const sin = x => wave(x, 0), cos = x => wave(x, 1);
  const atan = x => {
    if (x < 0) return -atan(-x);
    let y = 0; if (x > 2.41421356237309504880) { y = Math.PI / 2; x = -1 / x; } else if (x > 0.66) { y = Math.PI / 4; x = (x - 1) / (x + 1); }
    const z = x * x; return y + (x + x * z * (-6.485021904942025371773e1 + z * (-1.228866684490136173410e2 + z * (-7.500855792314704667340e1 + z * (-1.615753718733365076637e1 - z * 8.750608600031904122785e-1)))) / (1.945506571482613964425e2 + z * (4.853903996359136964868e2 + z * (4.328810604912902668951e2 + z * (1.650270098316988542046e2 + z * (2.485846490142306297962e1 + z))))));
  };
  const atan2 = (y, x) => (x > 0 ? atan(y / x) : x < 0 ? atan(y / x) + (y < 0 ? -Math.PI : Math.PI) : sign(y) * Math.PI / 2);
  const LN2 = 6.93147180369123816490e-1, ln2 = 1.90821492927058770002e-10;          // the logarithm of two, in two pieces
  const exp = x => {
    if (x < -700) return 0; const k = Math.round(x / Math.LN2), hi = x - k * LN2, lo = k * ln2, r = hi - lo, t = r * r;
    const c = r - t * (1.66666666666666019037e-1 + t * (-2.77777777770155933842e-3 + t * (6.61375632143793436117e-5 + t * (-1.65339022054652515390e-6 + t * 4.13813679705723846039e-8))));
    let v = 1 - (lo - r * c / (2 - c) - hi); for (let i = k; i > 0; i--) v *= 2; for (let i = k; i < 0; i++) v /= 2; return v;
  };
  const log = x => {
    let k = 0; while (x > Math.SQRT2) { x /= 2; k++; } while (x < Math.SQRT1_2) { x *= 2; k--; }
    const f = x - 1, s = f / (2 + f), z = s * s, h = 0.5 * f * f;
    const r = z * (6.666666666666735130e-1 + z * (3.999999999940941908e-1 + z * (2.857142874366239149e-1 + z * (2.222219843214978396e-1 + z * (1.818357216161805012e-1 + z * (1.531383769920937332e-1 + z * 1.479819860511658591e-1))))));
    return k * LN2 - (h - (s * (h + r) + k * ln2) - f);
  };
  const pow = (x, y) => (x <= 0 ? 0 : exp(y * log(x))), far = (x, y) => Math.sqrt(x * x + y * y);          // pow: of nothing negative
  const dist = (ax, ay, bx, by) => far(bx - ax, by - ay);

  const cube = t => t * t * t;
  const ease = {
    out: t => 1 - cube(1 - clamp(t, 0, 1)),
    in: t => cube(clamp(t, 0, 1)),
    inOut: smooth,
    back: t => { t = clamp(t, 0, 1) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; },
    elastic: t => {
      t = clamp(t, 0, 1);
      return t === 0 || t === 1 ? t : pow(2, -10 * t) * sin((t * 10 - 0.75) * (TAU / 3)) + 1;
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

  G.util = { TAU, clamp, lerp, inv, smooth, approach, dist, sign, sin, cos, atan2, exp, log, pow, hypot: far, ease, Rng, hash };
})(globalThis.G = globalThis.G || {});
