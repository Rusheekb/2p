/* guises.js: the pictures for the closing jokes, the bit of business after each punchline,
   and the big finish nobody ever saw.
   One of them says the word and the other one is it. All of it is painted cardboard with a hole
   for the face, drawn facing right and standing at (0, 0). Gus is always the enormous one. */
(function (G) {
  'use strict';
  const { P, PAL, DYE, peep } = G;
  const { bake, keep, put, outline } = G.ink;
  const { clamp, lerp, smooth, hash, TAU } = G.util;

  const C = {};
  const big = who => who === 'gus';

  /* Draw a bit of a costume once, and keep it. */
  const kept = (word, who, bit, box, draw, o) => keep(`guise/${word}/${who}/${bit}`, () => bake(box[0], box[1], box[2], box[3], k => draw(k, DYE[who]), Object.assign({ seed: 1 + hash(word + bit) % 900, card: big(who) ? 2 : 1.5 }, o)));

  /* ---- carpentry ---- */

  /* The hole for the face: a cut edge, and the dark behind the card. */
  const HOLE = { edie: 'M-9.4 -3Q-9.6 -10.8 0 -11Q9.6 -10.8 9.8 -2Q10 5.6 5.2 9.4Q1.7 11.4 -1.9 10Q-9 6.8 -9.4 -3Z', gus: 'M-10.6 -4.4Q-10.4 -11.8 0 -11.8Q10.6 -11.8 11 -3.2Q11.6 6.8 7.2 10.8Q0.7 14.2 -6.1 11Q-11.6 6.4 -10.6 -4.4Z' };
  function hole(k, who, x, y, s) { k.at(x, y, () => { k.shape(P.shift(HOLE[who], 0, 0, 1.07), { tint: 'card', w: 0.9 / s, slip: 0 }); k.solid(P.shift(HOLE[who], -0.7, -0.8), 'ink'); }, s); }

  /* Lettering that still reads when the picture is turned to face the other way. */
  function sign(k, s, x, y, size, face, o) { k.c.save(); k.c.translate(x, y); k.c.scale(face < 0 ? -1 : 1, (o && o.tall) || 1); k.text(s, 0, 0, size, o); k.c.restore(); }

  /* A round thing that bends: an outline along an open path, and hoops round it. */
  function tube(d, width) {
    const pts = outline(d)[0].pts, n = pts.length - 1, L = [], R = [], mid = [];
    pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = width(i / n) / 2; L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]); mid.push([x, y, nx, ny, w]); });
    const at = t => mid[Math.round(clamp(t, 0, 1) * n)];
    return {
      run: [{ pts: L.concat(R.slice().reverse()), closed: true }], at,
      cut(a, b) { const i = Math.round(a * n), j = Math.round(b * n); return [{ pts: L.slice(i, j + 1).concat(R.slice(i, j + 1).reverse()), closed: true }]; },
      hoop(t, bow) { const [x, y, nx, ny, w] = at(t), tx = ny * bow, ty = -nx * bow; return `M${x + nx * w} ${y + ny * w}Q${x + tx * 2} ${y + ty * 2} ${x - nx * w} ${y - ny * w}`; },
    };
  }

  /* A rod with an ink edge: antlers, posts, handles. Give it several and the joins run together. */
  function rod(k, list, w, tint) { for (const d of list) k.line(d, w + 2.4, { even: true }); for (const d of list) k.line(d, w, { color: tint, even: true, wob: 0 }); }
  /* Paint inside an outline and nowhere else. */
  function within(k, d, f) { k.c.save(); k.trace(outline(d)); k.c.clip(); f(); k.c.restore(); }

  const mood = (st, m) => (st.mood === 'plain' ? Object.assign({}, st, { mood: m }) : st);
  const look = (st, x, y) => Object.assign({}, st, { look: [x, y] });
  /* how far t has got from a to b, 0 to 1 */
  const part = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const ez = (t, a, b) => smooth(part(t, a, b));

  /* A beak on elastic. */
  const beak = (word, who) => kept(word, who, 'beak', [-12, -6, 28, 14], k => {
    if (big(who)) { k.line('M1 1.4L-9.6 -0.4', 0.6); k.shape('M2 -0.8Q8 -1.6 14.4 2.2Q8 3.2 2.4 4Q0.6 1.6 2 -0.8Z', { tint: 'gamboge', tone: 'b', gap: 1.2, hw: 0.6, w: 1.05 }); k.line('M3 1.8Q8 1.6 12.8 2.2', 0.7); }
    else { k.line('M2 1.6L-8.4 -0.2', 0.6); k.shape('M2.8 0.3Q7.4 -0.2 12.6 2.8Q7.4 3.6 3 3.8Q1.6 2 2.8 0.3Z', { tint: 'crimson', tone: 'b', gap: 1.2, hw: 0.6, w: 1 }); k.line('M3.6 2Q8 2 11.4 2.7', 0.65); }
  }, { card: 0 });

  /* ---- road and chicken ---- */

  const WALK = who => (big(who) ? [66, 114] : [44, 118]);       // when the chicken crosses. He runs.
  const TROD = [79, 92];              // when she gets to his nose
  C.ROAD = {
    draw(c, who, p, st) {
      const g = big(who), S = g ? 1 : 0.8, b = st.beat, w = WALK(g ? 'edie' : 'gus');
      const q = (u, v) => [u * lerp(63, 44, v), -6 - 38 * v], quad = (u0, u1, v0, v1) => P.poly(q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1));
      const art = kept('ROAD', who, 'body', [-66 * S, -47 * S, 132 * S, 48 * S], (k, d) => k.at(0, 0, () => {
        k.shape('M-63 -7H63V0H-63Z', { tint: 'umber', tone: 'b', gap: 1.8, hw: 0.9, angle: 0.02, w: 1.6 });
        for (let i = 0; i < 17; i++) k.shape(P.oval(-58 + i * 7.3, -3.2 + (i % 2) * 0.9, 2.5, 1.5), { tint: i % 3 ? 'sand' : 'pearl', w: 0.6 });
        k.shape(quad(-1, 1, 0, 1), { tint: 'iron', tone: 'l', dark: 0.8, gap: 2.6, hw: 0.9, angle: 0.01, w: 1.7 });
        k.dots(quad(-0.86, 0.86, 0, 1), { gap: 3.4, r: 0.7, tone: () => 0.6 });
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6; k.shape(quad(s * 0.83, s, a, b), { tint: i % 2 ? 'card' : d.main, tone: 'b', dark: 0.6, gap: 1.6, hw: 0.7, w: 1.05 }); }
        for (const [a, b] of [[0.03, 0.24], [0.4, 0.58], [0.72, 0.87]]) k.shape(quad(-0.05, 0.05, a, b), { tint: 'card', w: 1, slip: 0 });
        /* a drain, for company */
        k.shape(quad(-0.72, -0.46, 0.12, 0.4), { tint: 'ink', w: 1.1 }); for (let i = 0; i < 5; i++) k.line(P.open(q(-0.69 + i * 0.05, 0.14), q(-0.69 + i * 0.05, 0.38)), 1.2, { color: 'pearl', even: true });
        for (const m of ['M12 -38L17 -33L15 -30', 'M41 -34L37 -31', 'M12 -13L16 -14L15 -17', 'M42 -13L38 -14']) k.line(m, 1);
        hole(k, who, 27, -23.4, g ? 1.12 : 1.16);
      }, S));
      put(c, art, 0, 0);
      let e = look(st, st.look[0] * 0.6, -0.75);
      if (b >= 12) { e = look(st, lerp(0.95, -0.95, ez(b, w[0] + 26, w[1])), -0.6); if (g && b > TROD[0] && b < TROD[1]) e = mood(e, 'shut'); else if (b >= TROD[1]) e = mood(e, g ? 'worry' : 'smug'); }
      peep(c, who, 27 * S, -23.4 * S, g ? 1.12 : 1.16 * S, e);
    },
  };

  C.CHICKEN = {
    draw(c, who, p, st) {
      const g = big(who), b = st.beat, q = WALK(who), pace = g ? 0.8 : 0.42, go = b >= q[0] && b < q[1], step = go ? Math.sin((b - q[0]) * pace) : 0, peck = go ? Math.sin((b - q[0]) * pace) * 1.4 : Math.sin(st.t * 0.05) > 0.96 ? 1 : 0;
      const leg = kept('CHICKEN', who, 'leg', [-6, -2, 16, 18], k => { k.line('M0 -1V12', 2.6, { even: true }); k.line('M0 0V11.6', 1.1, { color: 'gamboge', even: true }); k.shape('M-4.6 14.8L-1 11.2H1.4L8 14.8L3 14.2L1.2 15L-0.6 14.2Z', { tint: 'gamboge', w: 0.95 }); }, { card: 1.2 });
      const body = kept('CHICKEN', who, 'body', [-31, -40, 50, 38], (k, d) => {
        for (const [x, y, a] of [[-20, -25, -0.75], [-22, -19, -1.15], [-15, -29, -0.35]]) k.at(x, y, () => k.shape('M-3.4 6Q-6 -5 0 -9Q6 -5 3.4 6Z', { tint: d.deep, tone: 'r', gap: 1.4, hw: 0.7, w: 1.1 }), 1, a);
        k.shape('M-21 -19Q-18 -5 -3 -3.4Q14 -3.4 16.6 -16Q17.6 -24 12 -31H-1Q-6 -22 -12 -22Q-18 -22 -21 -19Z', { tint: d.main, tone: 'b', gap: 1.7, hw: 0.8, angle: 0.03, w: 1.3 });
        for (const [x, y] of [[3, -10], [8, -10], [5.6, -6.8], [10.6, -13], [1, -6.6], [13, -9.6]]) k.line(`M${x - 2} ${y}Q${x} ${y + 2.8} ${x + 2} ${y}`, 0.8);
        k.shape('M-13 -17Q-4 -20.4 3 -16.4Q1 -8.4 -6 -8Q-12 -8.6 -13 -17Z', { tint: d.deep, tone: 'b', gap: 1.4, hw: 0.7, w: 1.15 }); for (const x of [-9, -5.4, -1.8]) k.line(`M${x} -11Q${x + 1.6} -8.8 ${x + 3} -11.4`, 0.8);
      });
      const head = kept('CHICKEN', who, 'head', [-14, -30, 30, 43], (k, d) => {
        k.shape('M-4 -13Q-9 -15 -8 -20Q-6 -24 -2.6 -21Q-2.8 -27.6 2 -27Q5.4 -26 5 -21.6Q8.6 -24.6 11 -20.6Q12 -16 7 -12.4Z', { tint: 'crimson', tone: 'b', gap: 1.4, hw: 0.7, w: 1.2 });
        k.shape('M-10.6 9Q-13.4 -1 -10 -8Q-5 -14.6 3 -14Q11.4 -13 12.6 -4Q13.4 4 10 9.4Q6 6.4 3 9.6Q-0.6 6.6 -4 9.8Q-7 7 -10.6 9Z', { tint: d.main, tone: 'l', dark: 0.8, gap: 1.6, hw: 0.8, w: 1.25 });
        k.shape('M4.4 5.4Q1.6 11.4 5 12Q8.2 11.4 6.6 5.2Z', { tint: 'crimson', w: 1 }); k.shape('M8.2 4.8Q6.6 9.8 9.6 10.2Q12 9.6 10.4 4.6Z', { tint: 'crimson', w: 1 });
        hole(k, who, 1.8, -2.8, g ? 0.78 : 0.9);
      });
      put(c, leg, -4, -15, { turn: step * 0.6 }); put(c, leg, 4, -15, { turn: -step * 0.6 });
      const y = -5 - (go ? Math.abs(step) * 0.8 : 0), s = g ? 0.78 : 0.9, hx = 8.8 + peck, hy = -31.8 + y + Math.abs(peck) * 0.3;
      put(c, body, 0, y); put(c, head, 7 + peck, hy + 2.8);
      peep(c, who, hx, hy, s, st); put(c, beak('CHICKEN', who), hx, hy, { sx: s, sy: s });
    },
  };

  /* ---- early bird and worm ---- */

  C.BIRD = {
    draw(c, who, p, st) {
      const ring = st.beat < 12 ? st.t % 96 < 26 : st.beat > 66 && st.beat < 122, shake = ring ? Math.sin(st.t * 2.4) * 0.16 : 0, tw = Math.max(0, Math.sin(st.t * 0.07) - 0.9) * 3;
      const body = kept('BIRD', who, 'body', [-23, -39, 40, 40], (k, d) => {
        for (const x of [-3, 4]) { k.line(`M${x} -7V-1`, 1.5, { even: true }); k.line(`M${x - 2.6} -0.4L${x} -1.6L${x + 3.6} -0.4`, 1.3); }
        k.shape('M-9 -17L-22 -20L-20.4 -15.4L-22.4 -11.4L-8 -10Z', { tint: d.deep, tone: 'b', gap: 1.4, hw: 0.7, w: 1.1 });
        for (const [x, a] of [[-2.6, -0.5], [0.4, -0.1], [3.6, 0.4]]) k.at(x, -33, () => k.shape('M-1.5 3Q-2.4 -3 0 -5Q2.4 -3 1.5 3Z', { tint: d.deep, w: 0.95 }), 1, a);
        k.shape('M-13.4 -18Q-14.6 -34 1 -34.4Q15.4 -34 14.8 -18Q13.8 -5.6 0.6 -5Q-12 -5.6 -13.4 -18Z', { tint: d.main, tone: 'br', gap: 1.6, hw: 0.8, w: 1.25 });
        k.shape('M-4 -8Q4 -16 12.6 -13Q9.6 -5.8 0.6 -5.4Q-2 -5.6 -4 -8Z', { tint: 'card', w: 0.8 });
        hole(k, who, 2.6, -22.4, 0.9);
      });
      const wing = kept('BIRD', who, 'wing', [-10, -5, 14, 14], (k, d) => { k.shape('M3 -3Q-4 -5 -9 5Q-6 8 -3.4 6Q-1 8.4 1 5.2Q3.6 4 3 -3Z', { tint: d.deep, tone: 'b', gap: 1.4, hw: 0.7, w: 1.05 }); }, { card: 1 });
      const clock = kept('BIRD', who, 'clock', [-9, -20, 18, 21], k => {
        for (const s of [-1, 1]) { k.shape(P.arc(s * 4, -15, 3.6, 0.5, 1)[0].pts, { tint: 'gamboge', w: 1 }); k.line(`M${s * 4.4} -2.4L${s * 6} 0`, 1.5, { even: true }); }
        k.line('M0 -14V-18.4', 1.3, { even: true }); k.shape(P.circle(0, -8, 7), { tint: 'crimson', tone: 'r', gap: 1.4, hw: 0.7, w: 1.15 }); k.shape(P.circle(0, -8, 5), { tint: 'card', w: 0.8, wob: 0.1 }); k.line('M0 -8V-4.8', 1.1, { even: true }); k.line('M0 -8L2 -11', 1.1, { even: true });
      }, { card: 1.2 });
      put(c, body, 0, 0); peep(c, who, 2.6, -22.4, 0.9, st); put(c, beak('BIRD', who), 2.6, -22.4, { sx: 0.9, sy: 0.9 });
      put(c, wing, -7, -15, { turn: tw });
      put(c, clock, 22, ring ? -Math.abs(Math.sin(st.t * 1.2)) * 1.6 : 0, { turn: shake });
      if (ring) { c.lineCap = 'round'; c.beginPath(); for (const a of [-1.72, -1.2, -0.68, -0.16]) { c.moveTo(22 + Math.cos(a) * 14, -9 + Math.sin(a) * 14); c.lineTo(22 + Math.cos(a) * 18, -9 + Math.sin(a) * 18); } for (const [w, tint] of [[3, PAL.card], [1.2, PAL.ink]]) { c.lineWidth = w; c.strokeStyle = tint; c.stroke(); } }
    },
  };

  C.WORM = {
    draw(c, who, p, st) {
      const T = tube('M-12 -3V-10C-20 -26 -32 -42 -13 -54C2 -62 16 -66 17 -82C17.6 -94 18 -104 18 -116', t => (t < 0.72 ? 34 - 4 * Math.sin((t / 0.72) * Math.PI) : 34 + 5 * Math.sin(((t - 0.72) / 0.28) * Math.PI)) * Math.sqrt(1 - Math.pow(clamp((t - 0.86) / 0.145, 0, 1), 2)));
      const soil = kept('WORM', who, 'soil', [-62, -21, 124, 22], k => {
        k.shape('M-60 0Q-58 -11 -42 -12Q-30 -19 -8 -18Q18 -20 34 -12Q56 -12 60 0Z', { tint: 'umber', tone: 'b', gap: 2, hw: 1, w: 1.6 });
        for (const [x, y, r] of [[-46, -5, 2.6], [-30, -9, 2], [30, -6, 3], [44, -5, 2], [12, -5, 2.2], [-12, -7, 1.6]]) k.shape(P.oval(x, y, r * 1.3, r), { tint: 'sand', w: 0.8 });
        for (const x of [-55, -38, 40, 53]) for (const a of [-2.4, 0, 2.6]) k.line(`M${x} -8Q${x + a * 0.3} -13 ${x + a} -16`, 1.3, { color: 'bottle' });
      });
      const tail = kept('WORM', who, 'tail', [-17, -45, 32, 48], k => { const U = tube('M6 0C2 -14 -8 -14 -8 -26C-8 -34 -2 -38 4 -40', t => 15 - 11 * t * t); k.shape(U.run, { tint: 'rose', tone: 'r', gap: 1.9, hw: 0.9, w: 1.5 }); for (let i = 1; i < 9; i++) k.line(U.hoop(i / 9.4, -2), 0.9); });
      const body = kept('WORM', who, 'body', [-42, -118, 82, 118], (k, d) => {
        k.shape(T.run, { tint: 'rose', tone: 'r', gap: 2.2, hw: 1, w: 1.8 });
        for (let i = 1; i < 23; i++) { const t = i / 23; if ((t > 0.14 && t < 0.28) || (t > 0.57 && t < 0.97)) k.line(T.hoop(t, -3.4), 1.05); }
        /* he has kept his jacket on */
        k.shape(T.cut(0.28, 0.57), { tint: d.main, tone: 'r', gap: 2, hw: 1, w: 1.6 });
        k.shape('M-6 -71L13 -64L4 -41Z', { tint: 'card', w: 0.9 });
        k.shape('M-9 -71L-6 -72L4 -40L-2 -39L-15 -53L-10 -57L-17 -61Z', { tint: d.deep, tone: 'l', gap: 1.6, hw: 0.7, w: 1.1 }); k.shape('M13 -66L18 -62L20 -54L15 -54L15.6 -48L4 -40Z', { tint: d.deep, w: 1.1 });
        for (const t of [0.31, 0.38]) { const [x, y, nx, ny, w] = T.at(t); k.shape(P.circle(x - nx * w * 0.5, y - ny * w * 0.5, 2.1), { tint: 'gamboge', w: 0.9, wob: 0.1 }); }
        k.shape('M5 -67L-5.6 -74V-61.4Z', { tint: 'crimson', w: 1 }); k.shape('M5 -67L15.6 -71V-59.6Z', { tint: 'crimson', w: 1 }); k.solid(P.circle(5, -67, 2.1), 'wine');
        hole(k, who, 18, -85, 1.2);
      });
      const nod = Math.sin(st.t * 0.045), w = ez(st.beat, 44, 64) - ez(st.beat, 98, 120);      // he bends down to see what is making that noise
      put(c, tail, -42, -6, { turn: Math.sin(st.t * 0.09) * 0.13 });
      c.save(); c.beginPath(); c.rect(-90, -150, 220, 142); c.clip(); c.translate(-8, -12); c.rotate(nod * 0.02 + w * 0.42); c.scale(1, 1 + nod * 0.012); c.translate(8, 12);
      put(c, body, 0, 0); peep(c, who, 18, -85, 0.923, st.beat >= 44 ? look(mood(st, st.beat > 104 ? 'smug' : 'plain'), 0.9, 0.7 * w) : st, 1.3); c.restore();
      put(c, soil, 0, 0);
    },
  };

  /* ---- big shot, fired ---- */

  const LOAD = 38, SHOT = 48;         // when she is in, and when it goes off
  const BOOT = [100, 120];            // and one boot comes back
  const MUZZLE = [59.3, -65.7];       // the hole in the end of him
  C.CANNON = {
    draw(c, who, p, st) {
      const b = st.beat, A = -0.3, ox = 2, oy = -48, muz = [ox + Math.cos(A) * 60, oy + Math.sin(A) * 60];
      const barrel = kept('CANNON', who, 'barrel', [-60, -85, 128, 68], k => k.at(ox, oy, () => {
        k.shape(P.circle(-52, 0, 6), { tint: 'iron', tone: 'round', gap: 1.8, hw: 1, w: 1.5 });
        k.shape('M-46 -14Q-46 -18 -40 -18.6L46 -14.4L48 -17.4H58Q61 -17 61 0Q61 17 58 17.4H48L46 14.4L-40 18.6Q-46 18 -46 14Q-50 0 -46 -14Z', { tint: 'iron', tone: 'b', gap: 2.1, hw: 1.2, angle: 0.01, cross: true, w: 1.9 });
        for (const [x, h] of [[-38, 18.8], [-16, 17.6], [30, 15.4]]) k.shape(P.rect(x, -h, 7, h * 2, 1.4), { tint: 'gamboge', tone: 'b', gap: 1.7, hw: 0.9, w: 1.3 });
        k.shape(P.oval(58.6, 0, 4, 14.6), { tint: 'ink', w: 1.2 }); k.line('M-28 -14Q4 -15 26 -12', 1.6, { color: 'pearl' });
        k.at(9, 0.6, () => hole(k, who, 0, 0, 1.16), 1, -A);
      }, 1, A));
      const cart = kept('CANNON', who, 'cart', [-58, -40, 84, 41], k => {
        k.shape('M20 -40L26 -30L-34 -4L-38 0H-57Q-58 -5 -50 -7L-16 -30Z', { tint: 'sienna', tone: 'b', gap: 2, hw: 1, angle: 0.93, w: 1.6 });
        k.line('M-46 -5L14 -33', 0.9); k.shape(P.circle(-42, -5.4, 1.8), { tint: 'pearl', w: 0.8 });
      });
      const wheel = kept('CANNON', who, 'wheel', [-26, -26, 52, 52], (k, d) => {
        k.shape(P.circle(0, 0, 24.4), { tint: d.main, tone: 'round', gap: 2, hw: 1, w: 1.8 }); k.shape(P.circle(0, 0, 18), { tint: 'umber', w: 1.3 });
        for (let i = 0; i < 8; i++) k.at(0, 0, () => k.shape('M-2 -4L-1.6 -18.4H1.6L2 -4Z', { tint: d.main, w: 1 }), 1, i * TAU / 8);
        k.shape(P.circle(0, 0, 6), { tint: 'straw', tone: 'br', gap: 1.4, hw: 0.7, w: 1.3 }); k.solid(P.circle(0, 0, 1.8), 'ink');
      }, { card: 1.6 });
      const kick = b >= SHOT ? Math.exp(-(b - SHOT) * 0.07) * Math.cos((b - SHOT) * 0.2) : 0;
      put(c, cart, 0, 0);
      c.save(); c.translate(ox, oy); c.rotate(-0.14 * Math.max(0, kick)); c.translate(-ox - Math.max(0, kick) * 7, -oy); put(c, barrel, 0, 0);
      const fx = ox + Math.cos(A) * 9 - Math.sin(A) * 0.6, fy = oy + Math.sin(A) * 9 + Math.cos(A) * 0.6;
      peep(c, who, fx, fy, 1.16, b >= SHOT - 9 && b < SHOT + 24 ? mood(st, 'shut') : b >= SHOT ? look(mood(st, b < BOOT[1] ? 'plain' : 'worry'), 1, -0.4) : st); c.restore();
      put(c, wheel, -14, -24.6, { turn: b >= SHOT ? -0.35 * ez(b, SHOT, SHOT + 30) : 0 });
      /* the fuse fizzes until it does not */
      if (b < SHOT) spark(c, -40, -57 - (st.t % 6 < 3 ? 1 : 0), 5 + Math.sin(st.t * 1.7) * 1.4, st.t * 0.4);
      if (b >= SHOT && b < SHOT + 11) { const u = (b - SHOT) / 11; const z = Math.sin(Math.PI * (0.3 + 0.7 * u)); put(c, bang(), muz[0] + 16, muz[1] - 5, { turn: 0.2 + u * 0.3, sx: z, sy: z }); }
      if (b >= SHOT) { smoke(c, muz[0] + 2, muz[1] + 4, b - SHOT - 3, 5, 1, 1.6); smoke(c, muz[0] - 4, muz[1] - 8, b - SHOT - 6, 2, 0.5, 1.3); }
      if (b >= BOOT[0]) {
        const boot = kept('CANNON', who, 'boot', [-6, -11, 16, 13], k => { k.shape('M-4 -9H3V-4Q9 -3.4 8.4 1H-4Z', { tint: 'crimson', tone: 'b', gap: 1.3, hw: 0.6, w: 1.1 }); k.line('M-4 -6.4H3', 0.9); }, { card: 1.5 });
        const u = part(b, BOOT[0], BOOT[1]), v = b - BOOT[1], hop = v > 0 && v < 10 ? Math.sin((v / 10) * Math.PI) * 7 : 0;
        put(c, boot, 49 - (1 - u) * 26, -80.5 - (1 - u * u) * 190 - hop, { turn: v < 0 ? (1 - u) * 7 : -0.3 + hop * 0.03 });
      }
    },
  };
  /* A flash: three stars, one inside another. */
  function spark(c, x, y, r, turn) { put(c, keep('guise/spark', () => bake(-12, -12, 24, 24, k => { k.shape(P.star(0, 0, 11, 5, 9), { tint: 'gamboge', w: 1 }); k.shape(P.star(0, 0, 6.6, 3.4, 8, 0.03), { tint: 'card', w: 0 }); }, { card: 0, seed: 12 })), x, y, { turn, sx: r / 11, sy: r / 11 }); }
  const bang = () => keep('guise/bang', () => bake(-62, -62, 124, 124, k => {
    k.shape(P.star(0, 0, 60, 27, 11, 0.02), { tint: 'gamboge', tone: 'br', dark: 0.6, gap: 2.4, hw: 0.9, w: 2 }); k.shape(P.star(0, 0, 43, 21, 11, 0.02), { tint: 'straw', w: 1.1 }); k.solid(P.star(0, 0, 29, 15, 11, 0.02), 'card');
    for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU + 0.14; k.line(`M${Math.cos(a) * 17} ${Math.sin(a) * 17}L${Math.cos(a) * 25} ${Math.sin(a) * 25}`, 1); }
  }, { card: 2, seed: 41 }));
  /* Puffs that roll away from (x, y). t is how long ago. */
  const puff = (i, q = 1) => keep('guise/puff' + i + (q > 1 ? 'big' : ''), () => bake(-13 * q, -12 * q, 26 * q, 24 * q, k => k.at(0, 0, () => { k.shape(['M-8 7Q-13 3 -9 -2Q-9 -9 -2 -8Q3 -12 7 -7Q13 -5 10 1Q12 7 5 8Q0 11 -8 7Z', 'M-9 5Q-13 -2 -7 -5Q-4 -11 2 -8Q9 -10 10 -3Q13 3 8 6Q3 10 -2 7Q-6 10 -9 5Z'][i], { tint: 'card', tone: 'br', dark: 0.8, gap: 1.8 / q, hw: 0.7 / q, w: 1.35 / q }); k.line('M-3 -2Q0 -5 3 -2', 0.9 / q); if (q > 1) k.line('M-6 3Q-5 0 -2 0.6', 0.9 / q); }, q), { card: 0, seed: 13 + i }));
  function smoke(c, x, y, t, n, dir, big1) {
    for (let i = 0; i < n; i++) { const u = (t - i * 1.6) / (big1 ? 44 : 50); if (u <= 0 || u >= 1) continue; const s = (0.5 + 1.1 * Math.sqrt(u) - 0.5 * u) * (big1 || 1) * (0.8 + 0.2 * (i % 3)), a = -0.75 + i * 0.3, q = big1 ? 2 : 1; put(c, puff(i % 2, q), x + dir * (18 + i * 5) * Math.sqrt(u) * 2 * Math.cos(a), y + Math.sin(a) * 26 * Math.sqrt(u) - 26 * u, { sx: (i % 4 < 2 ? s : -s) / q, sy: s / q, alpha: 1 - u * u * u }); }
  }

  C.BALL = {
    draw(c, who, p, st) {
      const art = kept('BALL', who, 'body', [-22, -46, 44, 47], (k, d) => {
        for (const s of [-1, 1]) k.shape(`M${s * 6 - 5} 0V-5H${s * 6 + 2}Q${s * 6 + 7} -4 ${s * 6 + 6} 0Z`, { tint: 'crimson', tone: 'b', gap: 1.3, hw: 0.6, w: 1.1 });
        k.shape(P.circle(0, -22, 18.6), { tint: 'iron', tone: 'round', gap: 1.7, hw: 1.1, cross: true, w: 1.5 });
        k.line(P.arc(0, -22, 14.4, 0.53, 0.63), 1.8, { color: 'card' });
        k.shape('M-14.6 -27Q-14 -43.6 2 -43.8Q17.4 -43 17.6 -27.4Q2 -33.6 -14.6 -27Z', { tint: d.main, tone: 'r', gap: 1.6, hw: 0.8, w: 1.3 });
        k.shape('M-2.6 -43.4H6L7 -30.6H-3.4Z', { tint: 'card', w: 0.9 }); k.shape(P.star(1.8, -36.6, 3.8, 1.7, 5), { tint: 'crimson', w: 0.7 });
        hole(k, who, 1.8, -21, 0.98);
        k.shape('M-14.8 -28Q2 -34.4 17.8 -28.4L17.4 -25.4Q2 -31.2 -14.4 -25Z', { tint: d.deep, w: 1 });
      });
      c.save(); if (st.beat >= LOAD && st.beat < SHOT) { c.beginPath(); c.rect(-40, -70, 80, 60); c.clip(); }       // up to the waist in him
      put(c, art, 0, 0); peep(c, who, 1.8, -21, 0.98, st.beat >= SHOT ? mood(st, 'laugh') : st); put(c, goggles(who, 'crimson'), 1.8, -21, { sx: 0.98, sy: 0.98 }); c.restore();
    },
  };
  /* Goggles, to go over a face. You can see the eyes through them. */
  const goggles = (who, strap) => keep(`guise/goggles/${who}/${strap}`, () => bake(-14, -9, 28, 15, k => {
    const E = G.people.EYES[who], r = big(who) ? 3.9 : 4;
    k.line(`M-10 ${big(who) ? -3 : -2.4}L${E[0][0]} ${E[0][1]}`, 2.6, { even: true }); k.line(`M${E[1][0]} ${E[1][1]}L10.4 ${E[1][1] - 0.6}`, 2.6, { even: true });
    k.c.save(); k.c.globalCompositeOperation = 'destination-out'; for (const [x, y] of E) k.solid(P.circle(x, y, r), '#000'); k.c.restore();
    for (const [x, y] of E) { k.solid(P.circle(x, y, r), 'sky', 0.3); k.line(P.circle(x, y, r), 1.9, { color: 'ink' }); k.line(P.circle(x, y, r), 0.8, { color: 'gamboge' }); k.line(`M${x - 2} ${y - 1.6}L${x - 0.4} ${y - 2.8}`, 0.8, { color: 'card' }); }
  }, { card: 0, seed: 17 }));

  /* ---- dear, welcome ---- */

  const WIPE = [58, 118];             // while he wipes his feet
  C.DEER = {
    draw(c, who, p, st) {
      const b = st.beat, wipe = b > WIPE[0] && b < WIPE[1] ? Math.sin((b - WIPE[0]) * 0.42) * dipped(b, WIPE[0], WIPE[1]) : 0, walk = b > 18 && b < WIPE[0] ? Math.sin((b - 18) * 0.38) * dipped(b, 18, WIPE[0]) : 0;
      const leg = kept('DEER', who, 'leg', [-6, -7, 14, 51], k => { k.shape('M-5.4 0Q-5 -6 0 -6Q5 -6 5.4 0Q4.4 15 2.6 20L3 37H-2.4L-2.6 20Q-5 12 -5.4 0Z', { tint: 'sienna', tone: 'r', gap: 1.6, hw: 0.8, w: 1.4 }); k.shape('M-3 36H3.4L6 43H-3.4Z', { tint: 'ink', w: 1 }); k.shape(P.circle(0, -1, 1.3), { tint: 'straw', w: 0.7 }); }, { card: 1.3 });
      const tail = kept('DEER', who, 'tail', [-14, -12, 18, 20], k => { k.shape('M2 5Q-9 6 -11 -4Q-10 -12 -4 -9Q3 -6 2 5Z', { tint: 'sienna', w: 1.3 }); k.shape('M0 4Q-7 4 -8 -3Q-6 -7 -3 -5Q1 -3 0 4Z', { tint: 'card', w: 0.7 }); }, { card: 1.6 });
      const body = kept('DEER', who, 'body', [-47, -133, 112, 100], (k, d) => {
        rod(k, ['M28 -103C24 -116 8 -112 6 -129', 'M22 -112C16 -108 8 -106 2 -109', 'M12 -116C8 -118 -2 -116 -4 -122', 'M15 -115C18 -120 18 -124 17 -128', 'M39 -103C43 -116 57 -112 60 -129', 'M44 -112C50 -108 57 -106 62 -109', 'M50 -116C48 -120 48 -124 49 -128'], 2.6, 'sand');
        k.shape('M-43 -52Q-46 -72 -28 -73Q-8 -70 10 -71L26 -62Q26 -44 12 -38Q-8 -33 -28 -36Q-41 -39 -43 -52Z', { tint: 'sienna', tone: 'b', gap: 2.2, hw: 1.1, angle: 0.02, w: 1.8 });
        k.shape('M20 -99Q4 -111 -1 -102Q5 -92 20 -92Z', { tint: 'sienna', w: 1.4 }); k.shape('M16 -98Q8 -104 4 -101Q8 -95 17 -94.6Z', { tint: 'rose', w: 0.7 });
        k.shape('M46 -100Q60 -111 65 -103Q60 -93 47 -92Z', { tint: 'sienna', w: 1.4 }); k.shape('M50 -98Q57 -104 61 -101.4Q58 -96 50 -94.8Z', { tint: 'rose', w: 0.7 });
        k.shape('M4 -58Q8 -78 15 -88Q17 -106 33 -106Q49 -106 50 -89Q50 -76 41 -70Q32 -64 29 -54Q20 -44 8 -48Z', { tint: 'sienna', tone: 'l', gap: 2.1, hw: 1, angle: 0.9, w: 1.7 });
        k.shape('M24 -70Q34 -66 40 -71Q32 -62 29 -54Q26 -48 19 -47Q20 -60 24 -70Z', { tint: 'card', w: 0.9 });
        for (const [x, y] of [[-24, -66], [-14, -67], [-4, -65], [-19, -60], [-8, -59], [-27, -46], [-16, -52]]) k.shape(P.oval(x, y, 2.5, 1.8), { tint: 'card', w: 0.7 });
        k.shape('M-37 -46Q-46 -54 -41 -60Q-36.6 -62.6 -34.4 -57Q-30 -61.4 -27 -57Q-26 -50 -37 -46Z', { tint: 'card', w: 1 });                                    // his heart, worn where he sits
        hole(k, who, 33.6, -87.6, 1.16);
        /* the bow */
        k.shape('M17 -56L6 -38L14 -40L18 -33L24 -52Z', { tint: d.main, tone: 'b', gap: 1.8, hw: 0.9, w: 1.3 }); k.shape('M22 -56L32 -36L25 -39L20 -33Z', { tint: d.main, tone: 'b', gap: 1.8, hw: 0.9, w: 1.3 });
        k.shape('M20 -59Q4 -74 1 -62Q0 -50 20 -56Z', { tint: d.main, tone: 'l', gap: 1.8, hw: 0.9, w: 1.4 }); k.shape('M20 -59Q34 -72 39 -61Q40 -50 20 -56Z', { tint: d.main, tone: 'r', gap: 1.8, hw: 0.9, w: 1.4 });
        k.shape(P.circle(20.4, -57.6, 4), { tint: d.deep, tone: 'r', gap: 1.4, hw: 0.7, w: 1.2 });
      });
      put(c, tail, -42, -62, { turn: Math.sin(st.t * 0.11) > 0.8 ? Math.sin(st.t * 1.3) * 0.3 : 0 });
      put(c, leg, -26, -43, { turn: walk * 0.3 - wipe * 0.2 }); put(c, leg, 17, -43, { turn: -walk * 0.3 + wipe * 0.42 });
      put(c, body, 0, 0);
      put(c, leg, -35, -43, { turn: -walk * 0.3 + wipe * 0.2 }); put(c, leg, 6, -43, { turn: walk * 0.3 - wipe * 0.42 });
      peep(c, who, 33.6, -87.6, 1.16, b > WIPE[0] && b < WIPE[1] ? look(st, 0.5, 0.9) : st);
    },
  };
  /* up from nothing and back to nothing, between a and b */
  const dipped = (t, a, b) => Math.sin(Math.PI * part(t, a, b));

  C.MAT = {
    draw(c, who, p, st) {
      const art = kept('MAT', who, 'body' + p.face, [-41, -30, 82, 31], (k, d) => {
        for (let i = 0; i < 31; i++) k.line(`M${-37.4 + i * 2.5} -3L${-38.6 + i * 2.58} 0.4`, 1.1, { color: 'sienna' });
        k.shape('M-39.4 -2.6L-32.6 -28H33L39.8 -2.6Z', { tint: 'crimson', tone: 'b', gap: 1.8, hw: 0.8, angle: 0.02, w: 1.4 });
        k.shape('M-35.4 -5L-30 -25.4H30.4L35.8 -5Z', { tint: d.main, w: 1 });
        k.dots('M-35.4 -5L-30 -25.4H30.4L35.8 -5Z', { gap: 2.6, r: 0.5, tone: () => 0.6, color: 'sienna' });
        sign(k, 'WELCOME', 10.6, -8.8, 14.2, p.face, { font: 'gothic', track: 0.5, tall: 1.2 });
        hole(k, who, -22, -15.2, 0.78);
      });
      const puffs = st.beat > WIPE[0] && st.beat < WIPE[1], sq = puffs ? 1 - 0.12 * Math.abs(Math.sin((st.beat - WIPE[0]) * 0.42)) * dipped(st.beat, WIPE[0], WIPE[1]) : 1;
      c.save(); c.scale(2 - sq, sq); put(c, art, 0, 0); peep(c, who, -22, -15.2, 0.78, puffs ? look(mood(st, 'worry'), 0.8, -0.8) : look(st, st.look[0], -0.6)); c.restore();
      if (puffs) for (let i = 0; i < 3; i++) { const u = ((st.beat * 0.045 + i / 3) % 1); put(c, puff(i % 2), 8 + i * 9 - u * 16, -6 - u * 16, { sx: 0.24 + u * 0.3, sy: 0.24 + u * 0.3, alpha: (1 - u) * 0.8 }); }
    },
  };

  /* ---- the cat's pyjamas ---- */

  C.CAT = {
    draw(c, who, p, st) {
      const tail = kept('CAT', who, 'tail', [-24, -31, 28, 38], (k, d) => { const T = tube('M0 0C-12 6 -20 -4 -15 -13C-12 -20 -14 -26 -20 -26', t => 7 - 2 * t); k.shape(T.run, { tint: d.main, tone: 'l', gap: 1.5, hw: 0.8, w: 1.25 }); for (const t of [0.3, 0.5, 0.7]) k.line(T.hoop(t, 0), 2, { color: 'sienna' }); k.shape(T.cut(0.86, 1), { tint: 'card', w: 0.9 }); });
      const body = kept('CAT', who, 'body', [-17, -52, 38, 53], (k, d) => {
        k.shape('M-9 -21Q2 -26 12 -21Q14.6 -10 13.4 0H-6Q-14 -8 -9 -21Z', { tint: d.main, tone: 'l', gap: 1.6, hw: 0.8, w: 1.25 });
        k.shape('M4 -19Q11 -20 12 -14Q11.6 -8 7.6 -7Q3 -10 4 -19Z', { tint: 'card', w: 0.8 });
        k.shape('M-13 0Q-16.6 -12.6 -5 -13.4Q4 -12.6 3 0Z', { tint: d.main, tone: 'b', gap: 1.6, hw: 0.8, w: 1.2 });
        for (const m of ['M-12.4 -8L-8.6 -7', 'M-11.4 -11L-8 -9.4', 'M-8.8 -17.6L-4.8 -16.8']) k.line(m, 1.7, { color: 'sienna' });
        k.shape('M4.6 0Q3.4 -4 7.4 -4Q15 -4.6 16 -1.6Q16 0 14 0Z', { tint: 'card', w: 1.1 }); k.line('M9 -2.6V-0.6', 0.7); k.line('M12 -2.6V-0.6', 0.7);
        k.shape('M-8.4 -33L-9.4 -49L2 -42.6Z', { tint: d.main, tone: 'l', gap: 1.5, hw: 0.7, w: 1.25 }); k.shape('M-6 -38.6L-7 -45L-1.4 -42Z', { tint: 'rose', w: 0.7 });
        k.shape('M8 -42.6L18.6 -49L18.4 -33Z', { tint: d.main, tone: 'r', gap: 1.5, hw: 0.7, w: 1.25 }); k.shape('M11.4 -42L16.4 -45L16 -38.6Z', { tint: 'rose', w: 0.7 });
        k.shape('M-10 -31Q-10.6 -44 5 -44.4Q20 -44 19.6 -30.6Q18 -19.6 5 -19Q-8.4 -19.6 -10 -31Z', { tint: d.main, tone: 'l', dark: 0.8, gap: 1.6, hw: 0.8, w: 1.3 });
        for (const m of ['M1.4 -44L2.2 -41.4', 'M5 -44.4V-41.2', 'M8.6 -44L7.8 -41.4', 'M-10 -32L-6.4 -31', 'M-9.6 -28L-6 -27.8']) k.line(m, 1.6, { color: 'sienna' });
        hole(k, who, 5, -30.6, 0.96);
        k.shape('M-4.6 -21.4Q5 -16.4 14.6 -21.6L14 -18.6Q5 -13.4 -4 -18.4Z', { tint: 'crimson', w: 1 }); k.shape(P.circle(5.6, -15.4, 2.2), { tint: 'straw', w: 0.9 });
      });
      const whisk = kept('CAT', who, 'whiskers', [-18, -5, 38, 12], k => { for (const [y, z] of [[0, -3], [1.6, 0.4], [3.2, 4]]) { k.line(`M7.4 ${y + 1}L18.4 ${z}`, 0.8); k.line(`M-6.4 ${y + 1}L-16.4 ${z}`, 0.8); } }, { card: 0 });
      const tw = Math.sin(st.t * 0.06) * 0.1 + (st.t % 150 < 20 ? Math.sin(st.t * 0.6) * 0.14 : 0);
      const b = st.beat, on = b > CLING[0] && b < CLING[2] + 3;
      if (on) put(c, kept('CAT', who, 'paws', [-10, -58, 30, 30], (k, d) => { for (const x of [-4, 14]) { k.shape(`M${x - 3.4} -32L${x - 3} -50H${x + 3}L${x + 3.4} -32Z`, { tint: d.main, tone: 'r', gap: 1.4, hw: 0.7, w: 1.2 }); k.shape(P.oval(x, -51, 4.4, 3.6), { tint: 'card', w: 1.1 }); for (const q of [-2.4, 0, 2.4]) k.line(`M${x + q} -53.4L${x + q * 1.2} -56.4`, 1.1); } }), 0, 0);
      put(c, tail, -10, -5, { turn: tw }); put(c, body, 0, 0);
      peep(c, who, 5, -30.6, 0.96, b >= CLING[1] && b < CLING[2] ? look(mood(st, b < CLING[1] + 14 ? 'plain' : 'worry'), 0.2, 0.9) : mood(st, 'smug')); put(c, whisk, 5, -30.6);
    },
  };

  /* Washing lines: two props and a bit of rope, for hanging people out on. */
  const peg = (k, x, y, a) => k.at(x, y, () => { k.shape('M-2 -6H2L2.4 6H0.6V0H-0.6V6H-2.4Z', { tint: 'sand', w: 0.9 }); }, 1, a);

  const CLING = [40, 58, 112], HIGH = 36;      // the cat jumps, holds on this far up, and slides to the floor
  C.PYJAMAS = {
    draw(c, who, p, st) {
      const post = kept('PYJAMAS', who, 'post', [-10, -132, 20, 133], k => { rod(k, ['M0 -122V-1', 'M-4 -127L0 -119L4 -127'], 2.6, 'sand'); k.shape('M-7 0Q0 -5 7 0Z', { tint: 'umber', w: 1.1 }); }, { card: 1.6 });
      const stripes = (k, d, x0, x1, turn, tone) => { k.tint(d, 'card'); within(k, d, () => k.at(0, 0, () => { for (let x = x0; x < x1; x += 8.6) k.solid(P.rect(x, -170, 4.4, 220), 'teal'); }, 1, turn)); k.hatch(d, { tone, gap: 2, w: 0.9, angle: 0.2 }); k.line(d, 1.6); };
      const top = kept('PYJAMAS', who, 'jacket', [-55, -130, 110, 88], (k, d) => {
        for (const s of [1, -1]) k.at(0, 0, () => {
          k.c.save(); k.c.scale(s, 1);
          stripes(k, 'M39 -118L52 -115L30 -64L16 -92Z', -20, 90, 0.42, 'r'); k.shape('M37.6 -119L53.4 -115.4L51 -108.6L36.4 -112.6Z', { tint: d.main, w: 1.2 }); peg(k, 45, -118.4, 0.1);
          k.c.restore();
        });
        stripes(k, 'M-24 -88L-9 -95H9L24 -88Q29 -66 30 -45Q0 -40 -30 -45Q-29 -66 -24 -88Z', -34.4, 40, 0, 'column');
        k.line('M0.6 -84V-43', 1.2); for (const y of [-76, -65, -54]) k.shape(P.circle(3.8, y, 2.1), { tint: 'gamboge', w: 0.9, wob: 0.1 });
        k.shape('M10 -78H22V-65.6Q16 -62.6 10 -65.6Z', { tint: 'card', w: 1.1 }); k.shape('M9.4 -79H22.6V-75.4H9.4Z', { tint: d.main, w: 1 });
        k.shape('M-13 -96L0.6 -80L-9 -76L-20 -89Z', { tint: d.main, tone: 'l', gap: 1.6, hw: 0.8, w: 1.3 }); k.shape('M13 -96L0.6 -80L10 -76L20 -89Z', { tint: d.main, tone: 'r', gap: 1.6, hw: 0.8, w: 1.3 });
        k.shape('M-12 -109Q-10 -125 4 -125Q20 -124 27 -106L31 -98Q22 -104 13 -109Z', { tint: d.main, tone: 'b', gap: 1.9, hw: 0.9, w: 1.4 });
        hole(k, who, 0, -101, 1.08); k.shape('M-13 -113.6Q0 -118.6 13.4 -113.6L13 -108Q0 -113 -12.6 -108Z', { tint: 'card', tone: 'b', dark: 0.5, gap: 1.6, hw: 0.6, w: 1.2 }); k.shape(P.circle(31.6, -96, 4.4), { tint: 'straw', tone: 'br', gap: 1.5, hw: 0.7, w: 1.2 });
      });
      const legs = kept('PYJAMAS', who, 'legs', [-36, -4, 72, 45], (k, d) => {
        stripes(k, 'M-26 -2Q0 4 26 -2Q34 18 33 33H8L0 12L-8 33H-33Q-34 18 -26 -2Z', -36, 40, 0, 'column');
        for (const s of [-1, 1]) k.shape(`M${s * 7.6} 32H${s * 33.4}V38.6H${s * 7}Z`, { tint: d.main, tone: 'b', gap: 1.5, hw: 0.7, w: 1.3 });
      });
      const claws = kept('PYJAMAS', who, 'claws', [-14, -2, 28, 42], k => { for (const x of [-12, -9, -6, 6, 9, 12]) k.line(`M${x} 0L${x - 0.4} 38`, 1.5); }, { card: 0 });
      const b = st.beat, sway = Math.sin(st.t * 0.035), tug = b >= CLING[1] ? Math.exp(-(b - CLING[1]) * 0.05) * Math.sin((b - CLING[1]) * 0.3) : 0, hang = b >= CLING[1] && b < CLING[2] ? 2.4 : 0;
      put(c, post, -58, 0); put(c, post, 58, 0);
      c.beginPath(); c.moveTo(-58, -120); c.quadraticCurveTo(0, -112 + hang * 2 + tug * 3, 58, -120); for (const [w, tint] of [[4.2, PAL.card], [1.5, PAL.ink]]) { c.lineWidth = w; c.strokeStyle = tint; c.stroke(); }
      c.save(); c.translate(0, -118); c.transform(1, 0, sway * 0.03, 1 + tug * 0.03 + hang * 0.012, 0, 0); c.translate(0, 118);
      put(c, legs, 0, -44, { turn: -sway * 0.05 }); put(c, top, 0, 0); peep(c, who, 0, -101, 1.08, b >= CLING[1] && b < CLING[2] + 14 ? mood(st, 'worry') : st);
      if (b >= CLING[1]) { const n = HIGH * slid(b); c.save(); c.beginPath(); c.moveTo(0, -94); c.lineTo(9, -93.6); c.lineTo(23, -87.4); c.quadraticCurveTo(27.6, -66, 28.6, -44); c.lineTo(0, -44); c.clip(); c.beginPath(); c.rect(0, -91, 40, n + 1); c.clip(); put(c, claws, 19, -90); c.restore(); }
      c.restore();
    },
  };
  /* how far down the cat has come, 0 to 1: quickly at first, then as slowly as dignity allows */
  const slid = t => 1 - Math.pow(1 - part(t, CLING[1], CLING[2]), 1.5);

  /* ---- couch, potato ---- */

  const SIT = 66;                     // when the potato lands
  C.COUCH = {
    draw(c, who, p, st) {
      const b = st.beat, t = b - SIT, give = t >= 0 ? Math.exp(-t * 0.055) * Math.sin(t * 0.36) : 0;
      const back = kept('COUCH', who, 'back', [-54, -80, 108, 60], (k, d) => {
        k.shape('M-52 -22V-54Q-50 -66 -36 -67Q-20 -68 0 -77Q20 -68 36 -67Q50 -66 52 -54V-22Z', { tint: d.main, tone: 'column', dark: 0.8, gap: 2.2, hw: 1, angle: 0.25, w: 1.8 });
        k.line('M-47 -24V-53Q-45 -61 -35 -62Q-19 -63 0 -72Q19 -63 35 -62Q45 -61 47 -53V-24', 1);
        for (const [x, y] of [[6, -61], [22, -59.6], [38, -58], [14, -51], [30, -50], [6, -42], [22, -41], [38, -40], [14, -33], [30, -32.6], [-44, -56], [-44.6, -39]]) { k.shape(P.circle(x, y, 1.7), { tint: 'gamboge', w: 0.8, wob: 0.1 }); for (const [u, v] of [[-5, -4], [5, -4], [-5, 4], [5, 4]]) k.line(`M${x + u * 0.35} ${y + v * 0.35}L${x + u} ${y + v}`, 0.8); }
        hole(k, who, -21, -48, 1.24);
      });
      const seat = kept('COUCH', who, 'seat', [-46, -31, 92, 18], (k, d) => {
        for (const s of [-1, 1]) k.shape(s < 0 ? 'M-44 -28Q-42 -31 -34 -30H-3Q0 -30 0 -27V-14H-44Z' : 'M44 -28Q42 -31 34 -30H3Q0 -30 0 -27V-14H44Z', { tint: d.main, tone: 'b', gap: 1.9, hw: 0.9, angle: 0.02, w: 1.5 });
        k.line('M-40 -26.4H-5', 0.8); k.line('M5 -26.4H40', 0.8);
      });
      const front = kept('COUCH', who, 'front', [-65, -46, 130, 47], (k, d) => {
        for (const x of [-52, 47]) k.shape(`M${x} -5H${x + 6}L${x + 5} 0H${x + 1}Z`, { tint: 'umber', w: 1.2 });
        k.shape('M-54 -15H54V-4.6H-54Z', { tint: d.deep, tone: 'b', gap: 1.7, hw: 0.9, angle: 0.02, w: 1.5 });
        for (let i = 0; i < 27; i++) k.line(`M${-50 + i * 4} -14V-9.4`, 1.1, { color: 'gamboge', even: true });
        for (const s of [-1, 1]) {
          k.shape(s < 0 ? 'M-60 -4.6V-28H-45V-4.6Z' : 'M60 -4.6V-28H45V-4.6Z', { tint: d.main, tone: 'r', gap: 1.8, hw: 0.9, w: 1.6 });
          k.shape(P.circle(s * 52.6, -33.6, 10.6), { tint: d.main, tone: 'round', gap: 1.9, hw: 1, w: 1.7 }); k.line(P.arc(s * 52.6, -33.6, 6.6, 0.1, 1.2), 1); k.line(P.arc(s * 52.6, -33.6, 3, 0.1, 1.2), 0.9);
        }
      });
      put(c, back, 0, give * 0.8, { sy: 1 - give * 0.012 }); peep(c, who, -21, -48 + give * 1.4, 0.954, t >= 0 && t < 22 ? mood(st, 'shout') : t >= 22 ? look(st, 0.9, 0.5) : st, 1.3);
      put(c, seat, 0, give * 2.6, { sy: 1 - give * 0.05 }); put(c, front, 0, 0);
      /* a spring that has been meaning to do this for years */
      if (t >= 0) { const h = 15 + give * 11, x = -53; c.save(); c.strokeStyle = PAL.ink; c.lineWidth = 2.6; c.lineJoin = 'round'; for (const pass of [0, 1]) { c.beginPath(); for (let i = 0; i <= 8; i++) c[i ? 'lineTo' : 'moveTo'](x + (i % 2 ? 4 : -4), -42 - (h * Math.min(1, t / 5) * i) / 8); c.stroke(); c.strokeStyle = PAL.pearl; c.lineWidth = 1.1; void pass; } c.restore(); }
    },
  };

  /* A jacket potato. In a jacket. */
  C.POTATO = {
    draw(c, who, p, st) {
      const t = st.beat - SIT, set = t > 26;
      const art = kept('POTATO', who, 'body', [-30, -53, 61, 54], (k, d) => {
        for (const s of [-1, 1]) { k.shape(`M${s * 8 - 5} 0Q${s * 8 - 7} -5 ${s * 8 - 1} -5.4H${s * 8 + 4}Q${s * 8 + 9} -4.6 ${s * 8 + 8} 0Z`, { tint: 'crimson', tone: 'b', gap: 1.3, hw: 0.6, w: 1.1 }); k.shape(P.circle(s * 8 + 4.6, -4.8, 1.9), { tint: 'card', w: 0.8 }); }
        /* the inside of her, very fluffy, coming up through the split */
        k.shape('M-11.6 -31Q-16 -40 -8.6 -41.6Q-6 -47 0 -45Q7 -48 10 -42Q17 -40.4 13 -31Q1 -26 -11.6 -31Z', { tint: '#fcf3cf', tone: 'b', dark: 0.5, gap: 1.9, hw: 0.6, w: 1.25 }); for (const m of ['M-8.6 -37Q-6.6 -39 -4.6 -37.4', 'M8 -37.6Q10 -39.4 11.8 -37.4']) k.line(m, 0.85);
        const spud = 'M-19 -5.4Q-28 -13 -26.6 -23Q-25 -33 -17 -36Q-11.6 -37.6 -10 -33.4Q-6 -30.2 0 -30Q7 -30.2 11.4 -33.4Q13 -38.4 19 -36.4Q27 -33 27.4 -22Q28 -11.4 19 -5.4Q10 -1.8 0 -2.4Q-11 -1.8 -19 -5.4Z';
        k.shape(spud, { tint: '#b98246', tone: 'br', gap: 1.8, hw: 0.8, w: 1.5 }); k.line('M-13.6 -34.6Q-10.4 -29.6 -7.6 -28.8', 1.6, { color: '#f3dfae', even: true }); k.line('M15.4 -35Q12.6 -30 9.4 -28.8', 1.6, { color: '#f3dfae', even: true });
        const r = k.rng; for (let i = 0; i < 26; i++) { const x = r.range(-22, 23), y = r.range(-33, -14); if (Math.hypot(x - 0.6, y + 19.6) > 12) within(k, spud, () => k.solid(P.oval(x, y, r.range(0.5, 1), r.range(0.3, 0.6), r.range(0, 3)), 'umber', 0.8)); }
        for (const [x, y, t1] of [[-18.6, -27, -0.9], [20.4, -28, 0.8], [-21.4, -18, -1.2], [21.6, -18.4, 1.2]]) k.at(x, y, () => { k.line('M-2.8 -0.6Q0 2.2 2.8 -0.8', 1.25); k.solid(P.oval(0, -0.7, 1.2, 0.7), 'ink'); }, 1, t1);
        /* butter */
        k.shape('M-6.4 -46.4L3.6 -49.8L9 -44L-1 -40.4Z', { tint: '#ffd23f', w: 1.2 }); k.shape('M-1 -40.4L9 -44V-40.4Q8.2 -36.6 6.4 -38.4Q5.8 -30.6 3.6 -31Q1.6 -31.4 2.2 -36.8Q-0.2 -35.6 -0.8 -37.4Z', { tint: 'gamboge', w: 1.1 }); k.line('M-3 -45.4L2.8 -47.4', 1.1, { color: 'card' });
        hole(k, who, 0.6, -19.8, 0.9);
        k.shape('M-26.6 -18Q-15 -9.6 -1 -8.4L-1.4 -2.4Q-11 -1.8 -19 -5.4Q-26 -11 -26.6 -18Z', { tint: d.main, tone: 'l', gap: 1.5, hw: 0.7, w: 1.25 }); k.shape('M27.4 -18Q16 -9.6 1.6 -8.4L-1.4 -2.4Q10 -1.8 19 -5.4Q26.6 -11 27.4 -18Z', { tint: d.main, tone: 'r', gap: 1.5, hw: 0.7, w: 1.25 });
        k.shape('M-26.6 -18Q-16 -10.4 -4 -8.6L-8.4 -4.8Q-19 -8.6 -26.6 -18Z', { tint: d.deep, w: 0.95 }); k.shape('M27.4 -18Q17 -10.4 5 -8.6L9 -4.8Q20 -8.6 27.4 -18Z', { tint: d.deep, w: 0.95 }); k.shape(P.circle(1.6, -5, 1.5), { tint: 'crimson', w: 0.8 });
      });
      const sq = t >= 0 ? Math.exp(-t * 0.07) * Math.sin(t * 0.36) * 0.12 : Math.sin(st.t * 0.05) * 0.012;
      steam(c, 1, -47, st.t, 1, 0.75);
      c.save(); c.scale(1 + sq, 1 - sq); put(c, art, 0, 0); peep(c, who, 0.6, -19.8, 0.9, set ? mood(st, 'smug') : st); c.restore();
    },
  };

  /* ---- mouse, big cheese ---- */

  const BITE = 62;
  C.CHEESE = {
    draw(c, who, p, st) {
      const b = st.beat, bit = b >= BITE, twitch = bit ? Math.exp(-(b - BITE) * 0.08) * Math.sin((b - BITE) * 0.7) : 0;
      const art = kept('CHEESE', who, bit ? 'bitten' : 'body', [-62, -88, 126, 89], (k, d) => {
        const front = bit ? 'M-50 -44L43 -30Q38 -24 43.6 -20Q34.6 -17 40.4 -10.4Q34 -7 38 -1H-50Z' : 'M-50 -44L60 -27V-1H-50Z', top = bit ? 'M-50 -44Q-46 -66 -20 -79L50 -35Q45 -36.6 43 -30Z' : 'M-50 -44Q-46 -66 -20 -79L60 -27Z';
        k.shape('M-59 -1V-46Q-54 -72 -24 -85L-19 -79Q-45 -66 -49 -44V-1Z', { tint: d.main, tone: 'l', gap: 2, hw: 1, w: 1.7 });
        k.shape(front, { tint: 'gamboge', w: 1.8 }); k.tint(front, 'straw', { card: false, alpha: 0.62 }); k.hatch(front, { tone: 'b', dark: 0.8, gap: 2.3, w: 0.9, angle: 0.02 }); k.line(front, 1.8);
        k.shape(top, { tint: '#fbe7a4', tone: 'l', dark: 0.5, gap: 2.4, hw: 0.7, angle: 0.08, w: 1.6 });
        const pit = (x, y, rx, ry, over) => { const o = P.oval(x, y, rx, ry); k.shape(o, { tint: 'honey', w: 1.3 }); within(k, o, () => { k.solid(P.oval(x - rx * 0.24, y - ry * 0.34, rx, ry), over || 'sienna', 0.85); k.solid(P.oval(x + rx * 0.2, y + ry * 0.26, rx * 0.96, ry * 0.94), 'honey'); }); k.line(o, 1.3); };
        pit(-40, -33, 5, 5); pit(-41, -10, 4, 4.4); pit(18, -28.4, 4, 3.8); pit(24, -9.4, 5.4, 5); if (!bit) pit(43, -19, 4.4, 4.6);
        pit(-30, -58, 7.4, 3.8); pit(-10, -66, 5, 2.4); pit(-4, -50, 5.6, 2.6); pit(20, -43, 5, 2.2);
        hole(k, who, -11, -21.6, 1.26);
      });
      const cap = kept('CHEESE', who, 'hat', [-17, -20, 34, 22], (k, d) => {
        k.shape('M-9.4 -1Q-10.4 -9 -8.6 -17Q0 -19 8.8 -17Q10.4 -9 9.6 -1Z', { tint: d.main, tone: 'column', gap: 1.7, hw: 0.8, angle: 0.25, w: 1.4 }); k.shape('M-9.8 -5.6Q0 -3.8 9.8 -5.6V-0.6H-9.8Z', { tint: 'ink', w: 0.6 });
        k.shape('M-15 -0.4Q-15.6 -3.2 -11 -2.4Q0 0.4 11 -2.4Q15.6 -3.2 15 -0.4Q0 3.4 -15 -0.4Z', { tint: d.main, tone: 'b', gap: 1.4, hw: 0.7, w: 1.3 });
      });
      c.save(); c.scale(1, 1 - twitch * 0.03); put(c, art, twitch * 1.6, 0); put(c, cap, -31 + twitch * 1.6, -70 - Math.abs(twitch) * 5, { turn: -0.36 + twitch * 0.2 });
      peep(c, who, -11 + twitch * 1.6, -21.6, 0.969, bit ? look(mood(st, b < BITE + 20 ? 'shout' : 'worry'), 1, 0.2) : st, 1.3); c.restore();
    },
  };

  C.MOUSE = {
    draw(c, who, p, st) {
      const b = st.beat, chew = b >= BITE + 6 && b < BITE + 58 ? Math.sin((b - BITE) * 0.55) : 0, tw = Math.sin(st.t * 0.08) * 0.12;
      const tail = kept('MOUSE', who, 'tail', [-27, -26, 30, 32], k => rod(k, ['M0 0C-8 4 -18 2 -17 -7C-16 -14 -25 -14 -23 -22'], 1.7, 'rose'), { card: 1.2 });
      const body = kept('MOUSE', who, 'body', [-16, -43, 40, 44], (k, d) => {
        k.shape('M-13 0Q-16.6 -14 -5 -18H10Q14.6 -8 12 0Z', { tint: d.main, tone: 'l', gap: 1.6, hw: 0.8, w: 1.25 });
        k.shape('M3 -14Q11.6 -14 11.4 -5Q10 0 5 -0.6Q1 -4 3 -14Z', { tint: 'card', w: 0.8 });
        k.shape('M-9 -0.2Q-10 -4 -4 -3.6Q1.6 -3 1 0Z', { tint: 'rose', w: 1 }); k.shape('M6 -0.2Q6 -3 10 -3Q15 -2.6 14.6 0Z', { tint: 'rose', w: 1 });
        for (const [x, y] of [[-5.6, -33.6], [13, -34.6]]) { k.shape(P.circle(x, y, 7.4), { tint: d.main, tone: 'l', gap: 1.5, hw: 0.7, w: 1.25 }); k.shape(P.circle(x + 0.6, y + 0.4, 4.6), { tint: 'rose', w: 0.8 }); }
        k.shape('M-8 -20Q-8.6 -31.6 4.6 -32Q18.4 -31.6 18.6 -20Q17.4 -10 5 -9.6Q-7 -10 -8 -20Z', { tint: d.main, tone: 'l', dark: 0.8, gap: 1.6, hw: 0.8, w: 1.3 });
        hole(k, who, 5, -20.4, 0.86);
      });
      const nose = kept('MOUSE', who, 'nose', [-16, -7, 38, 16], k => { for (const [y, z] of [[0.6, -4], [2, 0.2], [3.4, 4.4]]) { k.line(`M7.6 ${y}L18 ${z}`, 0.75); k.line(`M-6 ${y}L-14 ${z}`, 0.75); } k.shape(P.circle(5, 1.8, 2.1), { tint: 'carmine', w: 0.95 }); }, { card: 0 });
      const crumb = kept('MOUSE', who, 'crumb', [-6, -6, 12, 12], k => { k.shape('M-4.6 -3L4.6 -4Q2 0 5 3.6L-4 4Q-2 0 -4.6 -3Z', { tint: 'straw', w: 1 }); k.shape(P.circle(0, 0, 1.3), { tint: 'honey', w: 0.6 }); }, { card: 1 });
      put(c, tail, -11, -4, { turn: tw }); put(c, body, 0, 0);
      c.save(); c.translate(5, -20.4); c.scale(1 + chew * 0.05, 1 - chew * 0.05); peep(c, who, 0, 0, 0.86, b > BITE + 8 && b < BITE + 58 ? look(st, 0.2, -0.8) : st); put(c, nose, 0, 0, { sx: 0.86, sy: 0.86 }); c.restore();
      if (b >= BITE) put(c, crumb, 13, -8 + chew * 0.5, { sx: b > BITE + 58 ? 0.01 : 1, sy: b > BITE + 58 ? 0.01 : 1 });
      for (const [x, y] of [[8.6, -7.4], [15.6, -7]]) if (b >= BITE && b <= BITE + 58) { c.fillStyle = PAL.ink; c.beginPath(); c.arc(x, y, 2.5, 0, TAU); c.fill(); c.fillStyle = PAL.rose; c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill(); }
    },
  };

  /* ---- wet blanket, drip ---- */

  const drop = () => keep('guise/drop', () => bake(-3.4, -6, 6.8, 10, k => k.shape('M0 -5.4Q3.4 0 2.6 2Q1.4 3.6 0 3.6Q-1.4 3.6 -2.6 2Q-3.4 0 0 -5.4Z', { tint: 'sky', w: 0.9 }), { card: 0.8, seed: 9 }));
  const HEM = 104;                    // the drip lets go
  C.BLANKET = {
    draw(c, who, p, st) {
      const pool = kept('BLANKET', who, 'pool', [-58, -9, 116, 12], k => { k.shape('M-54 -2Q-52 -7 -34 -6Q-18 -9 4 -7Q26 -9 36 -5.6Q54 -6 55 -2Q46 2 20 1.4Q-8 3 -30 1Q-50 2 -54 -2Z', { tint: 'sky', w: 1.3 }); for (const m of ['M-36 -3H-18', 'M-4 -4.4H16', 'M24 -2.4H40']) k.line(m, 0.9, { color: 'prussian' }); }, { card: 1.4 });
      const post = kept('BLANKET', who, 'post', [42, -128, 26, 129], k => rod(k, ['M50 -118L61 -1', 'M46 -124L50 -115L54 -124'], 2.6, 'sand'), { card: 1.6 });
      const rope = kept('BLANKET', who, 'rope', [-52, -119, 104, 16], k => k.line('M-50 -117Q-44 -113 -40 -111Q-20 -104 0 -105Q20 -104 40 -111Q44 -113 50 -117', 1.6, { even: true }), { card: 1.4 });
      const art = kept('BLANKET', who, 'body', [-50, -118, 100, 100], (k, d) => {
        const cloth = 'M-43 -112Q-36 -102 -22 -100Q-8 -98 0 -107Q8 -98 22 -100Q36 -102 43 -112Q42 -70 47 -30Q40 -19 31 -31Q24 -18 14 -29Q4 -16 -6 -28Q-16 -18 -24 -30Q-36 -18 -47 -30Q-42 -70 -43 -112Z';
        k.tint(cloth, d.main);
        within(k, cloth, () => {
          for (const x of [-33, -5, 23]) k.solid(`M${x} -120Q${x * 1.02 + 2} -70 ${x * 1.1} -10H${x * 1.1 + 11}Q${x * 1.02 + 12} -70 ${x + 10} -120Z`, d.deep, 0.62);
          for (const y of [-92, -65, -38]) k.solid(`M-60 ${y - 6}Q-24 ${y + 12} 0 ${y - 1}Q24 ${y + 12} 60 ${y - 6}V${y + 4}Q24 ${y + 22} 0 ${y + 9}Q-24 ${y + 22} -60 ${y + 4}Z`, d.deep, 0.62);
          for (const x of [-41, -13, 15, 42]) k.line(`M${x} -120Q${x * 1.02 + 2} -70 ${x * 1.1} -10`, 1.4, { color: 'straw', even: true });
          for (const y of [-81, -54, -27]) k.line(`M-60 ${y - 3}Q-24 ${y + 15} 0 ${y + 2}Q24 ${y + 15} 60 ${y - 3}`, 1.4, { color: 'straw', even: true });
          k.line('M-60 -34Q-40 -22 -30 -34Q-20 -22 -8 -33Q2 -20 14 -34Q24 -22 34 -35Q42 -22 60 -36', 1);
        });
        k.hatch(cloth, { tone: 'b', dark: 0.9, gap: 2.4, w: 1.1, angle: 0.22 });
        for (const m of ['M-24 -98Q-30 -76 -34 -44', 'M24 -98Q30 -74 36 -46', 'M-3 -104Q-16 -88 -20 -80', 'M3 -104Q14 -90 20 -82', 'M-8 -46Q-12 -38 -14 -30', 'M12 -46Q16 -38 18 -32']) k.line(m, 1.1);
        k.line(cloth, 1.9);
        for (const [x, y, a] of [[-40, -111, -0.12], [0, -106.6, 0], [40, -111, 0.12]]) peg(k, x, y, a);
        hole(k, who, 0, -69, 1.3);
      });
      const sway = Math.sin(st.t * 0.03) * 0.012;
      put(c, pool, 0, 0); put(c, rope, 0, 0); put(c, post, 0, 0); put(c, post, 0, 0, { sx: -1 });
      for (const [x, y, n] of [[-41, -24, 0], [-14, -24, 37], [6, -22, 71], [33, -26, 20]]) { const u = ((st.t + n) % 84) / 84; if (u < 0.3) put(c, drop(), x, y, { sx: u / 0.3, sy: u / 0.3 }); else if (u < 0.62) put(c, drop(), x, y + Math.pow((u - 0.3) / 0.32, 2) * (-4 - y)); else if (u < 0.8) { c.strokeStyle = PAL.prussian; c.lineWidth = 0.9; c.beginPath(); c.ellipse(x, -3, (u - 0.62) * 52, (u - 0.62) * 13, 0, 0, TAU); c.stroke(); } }
      c.save(); c.translate(0, -108); c.transform(1, 0, sway, 1, 0, 0); c.translate(0, 108); put(c, art, 0, 0); peep(c, who, 0, -69, 1, mood(st, 'sad'), 1.3); c.restore();
    },
  };

  C.DRIP = {
    draw(c, who, p, st) {
      const art = kept('DRIP', who, 'body', [-18, -52, 36, 53], (k, d) => {
        for (const s of [-1, 1]) { k.shape(`M${s * 5.4 - 3.4} -9H${s * 5.4 + 3.4}V-4Q${s * 5.4 + 8} -4 ${s * 5.4 + 7.4} 0H${s * 5.4 - 3.8}Z`, { tint: d.main, tone: 'r', gap: 1.3, hw: 0.6, w: 1.1 }); }
        k.shape('M1 -50Q3 -40 9.4 -32Q17.6 -21.6 15.6 -13.6Q12.6 -4.6 0.6 -4.6Q-12 -4.6 -15 -13.6Q-17 -21.6 -8.6 -32Q-1.4 -40 1 -50Z', { tint: 'sky', tone: 'br', gap: 1.6, hw: 0.8, w: 1.4, hc: 'prussian' });
        k.line('M-2.6 -37Q-9 -29 -11.6 -22', 2.2, { color: 'card' }); k.line('M-12 -17.6V-14.6', 1.8, { color: 'card' });
        hole(k, who, 1.2, -18.4, 0.96);
      });
      const w = Math.sin(st.t * 0.12) * 0.025, b = st.beat, e = b >= 84 && b < HEM + 5 ? look(mood(st, 'worry'), 0.2, 1) : b >= HEM + 5 ? look(mood(st, 'smug'), 0.6, -0.5) : st;
      c.save(); c.scale(1 + w, 1 - w); put(c, art, 0, 0); peep(c, who, 1.2, -18.4, 0.96, e); c.restore();
      if (b >= HEM + 5) splash(c, 0, -5, b - HEM - 5, 8, 25, 'sky');
    },
  };

  /* ---- a door, and a jar ---- */

  const SLAM = 122;
  /* how far the door has swung, 0 shut: a crack, then a little more, and then he has had enough */
  const swung = b => (b < 12 ? 0 : (0.5 * ez(b, 12, 42) + 0.5 * ez(b, 72, 98)) * (1 - Math.pow(part(b, SLAM - 5, SLAM), 2)));
  C.DOOR = {
    draw(c, who, p, st) {
      const o = swung(st.beat), k0 = 1 - o * 0.36, hinge = -25;
      const frame = kept('DOOR', who, 'frame', [-44, -130, 88, 131], (k, d) => {
        k.shape('M-41 -5.6H41V0H-41Z', { tint: 'pearl', tone: 'b', gap: 1.8, hw: 0.9, angle: 0, w: 1.6 });
        k.shape('M-34 -5.6V-118H34V-5.6Z', { tint: 'card', tone: 'r', dark: 0.6, gap: 2.2, hw: 0.8, w: 1.7 });
        k.shape('M-39 -118H39L41 -124H-41Z', { tint: 'card', tone: 'b', gap: 1.6, hw: 0.7, w: 1.4 }); k.shape('M-36 -124Q0 -133 36 -124Z', { tint: d.deep, w: 1.4 });
        k.shape('M-25.6 -5.6V-111H25.6V-5.6Z', { tint: 'gamboge', w: 1.4 }); k.tint('M-25.6 -5.6V-111H25.6V-5.6Z', 'straw', { card: false, alpha: 0.7 }); k.hatch('M-25.6 -5.6V-111H25.6V-5.6Z', { tone: 'l', gap: 2.4, w: 1, angle: 0.25 });
        k.line('M-29.8 -6V-114.6H29.8V-6', 0.8);
      });
      const leaf = kept('DOOR', who, 'leaf', [-26, -112, 52, 107], (k, d) => {
        k.shape('M-25 -6V-110.6H25V-6Z', { tint: d.main, tone: 'r', dark: 0.7, gap: 2.3, hw: 0.9, angle: 0.25, w: 1.7 });
        const panel = q => { k.shape(q, { tint: d.main, tone: 'br', gap: 2, hw: 0.9, w: 1.3 }); };
        panel(P.rect(-19, -50, 17, 38)); panel(P.rect(2, -50, 17, 38)); panel(P.rect(-19, -105, 38, 40, 3));
        for (const x of [-16, 5]) k.line(`M${x} -15.4V-46.6H${x + 11}`, 0.9, { color: 'mist' });
        k.shape(P.rect(-11, -60.4, 22, 6.4, 1.4), { tint: 'gamboge', tone: 'b', gap: 1.4, hw: 0.7, w: 1.2 }); k.line('M-8 -57.6H8', 1.1);
        k.shape(P.circle(20, -57, 3), { tint: 'gamboge', tone: 'round', gap: 1.3, hw: 0.7, w: 1.2 });
        hole(k, who, 0, -84.6, 1.26);
      }, { card: 0 });
      put(c, frame, 0, 0);
      if (o > 0) { c.fillStyle = 'rgba(255,248,214,0.7)'; c.fillRect(hinge + 50 * k0, -110, 50 * (1 - k0), 104); c.fillStyle = 'rgba(27,20,16,0.4)'; c.fillRect(hinge + 50 * k0, -110, Math.min(5.4, 50 * (1 - k0)), 104); }
      c.save(); c.translate(hinge, 0); c.transform(k0, o * 0.05, 0, 1, 0, 0); c.translate(-hinge, 0); put(c, leaf, 0, 0);
      const eyes = st.beat >= SLAM ? mood(st, 'smug') : st.beat >= 44 ? look(st, 0.95, 0.9) : o > 0 ? look(st, 0.95, 0.35) : st; peep(c, who, 0, -84.6, 0.969, eyes, 1.3); c.restore();
      if (o > 0) { const x = hinge + 50 * k0; c.fillStyle = PAL.bottle; c.strokeStyle = PAL.ink; c.lineWidth = 1.1; c.beginPath(); c.rect(x, -110.4 + o * 2.4, 1.2 + o * 2.6, 105); c.fill(); c.stroke(); }
    },
  };

  C.JAR = {
    draw(c, who, p, st) {
      const art = kept('JAR', who, 'body', [-20, -50, 40, 51], (k, d) => {
        const glass = 'M-13 0Q-17 0 -17 -5V-28Q-17 -34 -11.6 -36V-39H11.6V-36Q17 -34 17 -28V-5Q17 0 13 0Z';
        k.shape(glass, { tint: 'mist', w: 1.4 }); k.shape('M-14.6 -2.6Q-15 -2 -15 -5V-29Q-8 -31.6 0 -29.6Q8 -27.8 15 -29.6V-5Q15 -2 14.6 -2.6Z', { tint: d.main, tone: 'r', gap: 1.6, hw: 0.8, w: 0.9 });
        for (const m of ['M-13 -25Q-10 -27 -9 -24', 'M12 -8Q14 -10 12 -13', 'M-13 -7Q-10 -4 -8 -6', 'M10 -26Q13 -25 13 -22', 'M6 -3.6Q9 -6 12 -4']) k.line(m, 1.7, { color: 'honey' });
        k.shape(P.star(0.6, -16.4, 13.2, 11.8, 18), { tint: 'card', w: 1 }); hole(k, who, 0.6, -16.4, 0.96);
        const cloth = 'M-13 -37Q-16 -47 0 -48Q16 -47 13 -37L18 -31.6Q14.6 -30 12 -33Q8 -30.4 5 -33.4Q1 -30.6 -3 -33.4Q-7 -30.4 -10 -33Q-14.6 -30 -18 -31.6Z';
        k.tint(cloth, 'card'); within(k, cloth, () => { for (let i = -5; i < 6; i++) { k.solid(P.rect(i * 6.4 - 1.6, -52, 3.2, 26), 'crimson', 0.62); k.solid(P.rect(-22, -50 + (i + 5) * 6.4, 44, 3.2), 'crimson', 0.62); } }); k.hatch(cloth, { tone: 'b', gap: 1.7, w: 0.7 }); k.line(cloth, 1.35);
        k.line('M-13.4 -36.8Q0 -34 13.4 -36.8', 2.2, { even: true }); k.line('M-13.4 -36.8Q0 -34 13.4 -36.8', 0.9, { color: 'straw', even: true });
        k.line('M-14 -27V-9', 1.5, { color: 'card' });
      });
      put(c, art, 0, 0); peep(c, who, 0.6, -16.4, 0.96, st);
    },
  };

  /* ---- big fish, small pond ---- */

  const SPLASH = 70, DUCK = 30;       // when he goes in, and how long the duck is in the air
  C.FISH = {
    draw(c, who, p, st) {
      const b = st.beat, wet = b >= SPLASH, thrash = b >= 14 && b < SPLASH + 24 ? 1 : 0.35, wag = Math.sin(st.t * (thrash === 1 ? 0.5 : 0.1)) * (thrash === 1 ? 0.3 : 0.13);
      const tail = kept('FISH', who, 'tail', [-31, -30, 40, 58], (k, d) => { k.shape('M6 -7Q-10 -12 -26 -28Q-24 -8 -17 0Q-24 9 -27 26Q-10 13 6 7Z', { tint: d.deep, tone: 'l', gap: 2, hw: 1, w: 1.6 }); for (const m of ['M-2 -5L-22 -20', 'M-4 -2L-19 -7', 'M-4 2L-19 8', 'M-2 5L-22 18']) k.line(m, 1); });
      const fin = kept('FISH', who, 'fin', [-22, -5, 26, 20], (k, d) => { k.shape('M2 -3Q-10 -2 -20 9Q-9 15 1 8Q5 2 2 -3Z', { tint: d.deep, tone: 'b', gap: 1.7, hw: 0.8, w: 1.4 }); for (const m of ['M-2 0L-15 8', 'M-1 3L-9 10']) k.line(m, 0.9); }, { card: 1.6 });
      const body = kept('FISH', who, 'body', [-40, -80, 108, 81], (k, d) => {
        k.shape('M-18 -52Q-12 -74 14 -78Q10 -70 24 -62Z', { tint: d.deep, tone: 'l', gap: 2, hw: 1, w: 1.6 }); for (const m of ['M-6 -56L2 -70', 'M2 -59L8 -72', 'M10 -61L13 -69']) k.line(m, 0.9);
        k.shape('M-8 -7L-18 0H0L10 -5Z', { tint: d.deep, w: 1.3 }); k.shape('M22 -6L18 0H34L36 -9Z', { tint: d.deep, w: 1.3 });
        const flesh = 'M-37 -33Q-20 -60 16 -64Q46 -65 60 -42Q64 -32 58 -24Q42 -3 12 -3Q-20 -5 -37 -33Z';
        k.shape(flesh, { tint: d.main, w: 1.9 });
        within(k, flesh, () => { k.solid('M-40 -20Q0 -10 66 -24V4H-40Z', 'straw', 0.92); k.line('M-34 -26Q0 -10 62 -23', 1);
          for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const x = -30 + i * 7.4 + (j % 2) * 3.7, y = -57 + j * 6.2; if (x < 8 && y < -20 + (x + 30) * 0.12) k.line(`M${x - 3.6} ${y - 1.6}Q${x - 0.4} ${y + 5} ${x + 3.6} ${y - 1.6}`, 1); } });
        k.hatch(flesh, { tone: 'b', gap: 2.2, w: 1.05, angle: 0.02 }); k.line(flesh, 1.9);
        k.line('M13 -60Q2 -34 14 -8', 1.7);
        k.shape('M54 -44Q67 -47 67.6 -38Q66 -34 58 -33.6Q67.6 -33 66 -26Q62 -19 52 -23Q58 -33 54 -44Z', { tint: 'carmine', tone: 'b', gap: 1.5, hw: 0.8, w: 1.5 }); k.line('M52 -34L62 -33.6', 1.4);
        hole(k, who, 34, -35, 1.36);
      });
      put(c, tail, -35, -33, { turn: wag }); put(c, body, 0, 0); peep(c, who, 34, -35, 1.0462, wet ? look(mood(st, b < SPLASH + DUCK ? 'smug' : 'plain'), 0.2, b < SPLASH + DUCK - 10 ? 0.3 : -1) : st, 1.3);
      put(c, fin, 6, -22, { turn: -wag * 1.4 });
    },
  };

  C.POND = {
    draw(c, who, p, st) {
      const b = st.beat, hit = b >= SPLASH ? Math.exp(-(b - SPLASH) * 0.05) : 0, bob = Math.sin(st.t * 0.07) + hit * Math.sin((b - SPLASH) * 0.4) * 3.4;
      const art = kept('POND', who, 'body', [-34, -39, 68, 40], (k, d) => {
        k.shape(P.oval(0, -12, 31, 11.6), { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.8, w: 1.4 });
        for (let i = 0; i < 17; i++) { const a = (i / 17) * TAU + 0.1; k.shape(P.oval(Math.cos(a) * 30, -12 + Math.sin(a) * 10.4, 3.2 + (i % 3) * 0.6, 1.9 + (i % 2) * 0.4), { tint: i % 2 ? 'pearl' : 'card', tone: 'b', gap: 1.1, hw: 0.5, w: 0.85 }); }
        k.shape(P.oval(0, -12.4, 27.4, 9.4), { tint: '#6fb4cf', tone: 'l', gap: 1.5, hw: 0.7, angle: 0.01, w: 1.2, hc: 'prussian' }); for (const m of ['M-21 -15H-15', 'M-19 -9H-9', 'M17 -15H23', 'M18 -9.6H24']) k.line(m, 1.2, { color: 'card' }); for (const m of ['M-13 -6.6H-3', 'M13 -6.4H20']) k.line(m, 0.8, { color: 'prussian' });
        for (const [x, y] of [[-28, -5.4], [-22, -2.8], [29, -7], [23.6, -3], [-30.6, -12]]) { k.shape(P.star(x, y, 3.8, 2.6, 8), { tint: d.main, w: 0.8 }); k.solid(P.circle(x, y, 1), 'sienna'); }
        hole(k, who, 7, -13, 0.84);
      });
      const reed = kept('POND', who, 'reed', [-6, -30, 14, 33], k => { k.line('M0 2V-18', 1.7, { color: 'bottle', even: true }); k.shape(P.oval(0, -20, 2.1, 5.4), { tint: 'umber', w: 1 }); k.line('M0 -25.4V-28.4', 1, { even: true }); k.line('M1 2Q5.4 -7 4.4 -15', 1.7, { color: 'emerald' }); }, { card: 1.2 });
      const duck = kept('POND', who, 'duck', [-10, -15, 24, 18], (k, d) => { k.shape('M-8 -4Q-7 1 0 1Q7 1 6.4 -4Q5.6 -6 2 -5.4Q-3 -4 -8 -7Z', { tint: d.main, tone: 'b', gap: 1.3, hw: 0.6, w: 1.1 }); k.shape(P.circle(4.4, -8.6, 3.9), { tint: d.main, w: 1.1 }); k.shape('M7.6 -9.4L11 -7.8L7.4 -6.8Z', { tint: 'crimson', w: 0.8 }); k.solid(P.circle(5.4, -9.4, 0.8), 'ink'); }, { card: 1.1 });
      /* he has sat on the reeds */
      const flat = ez(b, SPLASH - 4, SPLASH + 5), sway = Math.sin(st.t * 0.04) * 0.05;
      put(c, reed, -26, -11, { turn: -0.12 + sway - flat * 1.12 }); put(c, reed, -20.6, -14, { turn: 0.06 + sway - flat * 1.5, sy: 1.12 }); put(c, reed, 26, -11, { turn: 0.16 + sway + flat * 1.1, sx: -1, sy: 0.92 });
      put(c, art, 0, 0); peep(c, who, 7, -13, 0.84, b >= SPLASH - 8 ? mood(look(st, -0.2, -1), b < SPLASH + 36 ? 'shout' : 'worry') : look(st, st.look[0], -0.5));
      const up = part(b, SPLASH + 1, SPLASH + DUCK), sat = ez(b, SPLASH + 1, SPLASH + DUCK);
      put(c, duck, lerp(-13.6, -19, sat), lerp(-13 + Math.min(0.6, bob), -69.6 + ring(b, SPLASH + DUCK, 0.6, 0.12) * 2, sat) - 170 * up * (1 - up), { turn: up > 0 && up < 1 ? up * TAU : bob * 0.05 * (1 - sat) });
      if (b >= SPLASH && b < SPLASH + 40) { const u = (b - SPLASH) / 40; for (let i = 0; i < 10; i++) { const a = -2.75 + (i / 9) * 2.36, r = 24 + (i % 3) * 9; const z = 1.2 * Math.min(1, 0.3 + u * 6); put(c, drop(), Math.cos(a) * (27 + r * u * 1.5), -14 + Math.sin(a) * (4 + r * 2.3 * u) + 74 * u * u, { turn: Math.atan2(Math.sin(a) * 2.3 + 6.2 * u, Math.cos(a) * 1.9) - TAU / 4, sx: z, sy: z, alpha: u > 0.8 ? (1 - u) * 5 : 1 }); } }
    },
  };

  /* ---- a small storm, a very big teacup ---- */

  const BREW = [34, 54, 110];         // she jumps, she is in it, and she comes up again
  const CUP = -86, STRIKES = [64, 94, 126];        // where the tea comes to, and the lightning: never two flashes inside a third of a second, even played fast
  const struck = b => STRIKES.some(q => b >= q && b < q + 7);
  /* how far under she is: 0 is floating, and there is 45 of her to hide */
  const dive = b => (b < BREW[1] ? -17 : b < BREW[2] ? 45 - 62 * Math.pow(1 - part(b, BREW[1], BREW[1] + 19), 2) : 45 - 45 * part(b, BREW[2], BREW[2] + 9) - 8 * dipped(b, BREW[2] + 5, BREW[2] + 16));
  C.STORM = {
    draw(c, who, p, st) {
      const b = st.beat, beat = st.t % 104, flash = b < 0 ? beat < 7 : (b >= 12 && b < 19) || struck(b), wet = b >= BREW[1], line = -17 - dive(b), fly = b >= BREW[0] && b < BREW[1], run = b >= 14 && b < 34;
      const boot = kept('STORM', who, 'boot', [-6, -15, 15, 16], (k, d) => { k.shape('M-3.8 -14H3V-6.4Q7.6 -5.6 7.4 -1.6V0H-4.2Z', { tint: d.main, tone: 'b', gap: 1.4, hw: 0.7, w: 1.2 }); k.line('M-4 -11.4H3', 1.4, { color: 'crimson', even: true }); k.line('M-4 -0.6H7.4', 1.6, { even: true }); }, { card: 1.2 });
      const bolt = kept('STORM', who, 'bolt', [-9, -1, 17, 30], (k, d) => { k.shape('M2 0L-4.6 12.4H0L-7 28.4L7.4 9H2.6L7 0Z', { tint: d.main, w: 1.2 }); k.solid('M3.4 1.8L-1.8 10.6H2L-3 21L4.6 10.4H1L5 1.8Z', 'card', 0.7); }, { card: 1.3 });
      const cloud = kept('STORM', who, 'cloud', [-32, -58, 65, 45], k => {
        const M = 'M-23 -17.6Q-31 -18 -29.4 -26.4Q-31 -35.4 -22 -36.8Q-20 -46.4 -10.6 -45.4Q-4.6 -54.6 5 -50Q14.4 -54 18.6 -45Q28.6 -45 27.6 -35Q33 -27.6 28 -20.6Q23 -15.6 15.6 -18.6Q9 -13.8 2 -17.4Q-5 -13.6 -11 -17.4Q-17.6 -14 -23 -17.6Z';
        k.shape(M, { tint: '#39424f', w: 1.5 }); within(k, M, () => { k.solid(P.shift(M, -1.4, -6.4), '#66727f'); k.solid(P.shift(M, -3.2, -14), 'mist', 0.6); });
        k.hatch(M, { tone: 'b', gap: 1.6, w: 1, angle: 0.02, cross: true }); k.line(M, 1.5);
        for (const m of ['M-21 -36Q-15.6 -37.4 -13.8 -32.6', 'M-9.6 -44.4Q-4 -44.6 -3.4 -41.4', 'M18 -44Q12.6 -43.4 12.8 -39.6', 'M27 -34.6Q22.6 -35 21 -31', 'M-28.4 -26Q-23.6 -27 -22 -23.6']) k.line(m, 1.05);
        hole(k, who, 0, -32, 0.98);
      });
      c.save(); if (wet) { c.beginPath(); c.rect(-40, -120, 80, 120 + line); c.clip(); }
      if (!wet) { c.save(); c.lineCap = 'round'; for (const [w, col] of [[2.4, PAL.card], [1.15, PAL.prussian]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 8; i++) { const u = (i * 0.618 + st.t * 0.045) % 1, x = -21 + i * 6.6 - u * 3, y = -15 + u * 9; c.moveTo(x, y); c.lineTo(x - 1, y + 4.6); } c.stroke(); } c.restore(); }
      if (b < BREW[1] + 8) { const step = run ? Math.sin((b - 14) * 0.63) : fly || wet ? 0.9 : 0; put(c, boot, -6.4, -Math.max(0, step) * 3, { turn: -step * 0.35 }); put(c, boot, 5.6, -Math.max(0, -step) * 3, { turn: step * 0.35 }); }
      if (flash) { put(c, bolt, -19, -23, { sy: 0.84 }); put(c, bolt, 21, -23, { sx: -0.92, sy: 0.82 }); }
      const rum = flash ? Math.sin(st.t * 3) * 0.6 : 0, y = Math.sin(st.t * 0.07) * 0.7;
      put(c, cloud, rum, y); peep(c, who, rum, -32 + y, 0.98, flash && b < BREW[2] ? mood(st, 'shout') : b >= BREW[2] ? mood(look(st, 0.2, 0.5), 'smug') : fly ? look(mood(st, 'shout'), 0.4, 0.9) : st);
      c.restore();
      if (wet && line < -14 && line > -56) { const r = 24 * Math.sqrt(Math.max(0.1, 1 - Math.pow((line + 33) / 26, 2))); c.strokeStyle = PAL.ink; c.lineWidth = 1; c.beginPath(); for (const q of [1, 1.22]) { c.moveTo(r * q, line); c.ellipse(0, line, r * q, 3 * q, 0, 0.1, TAU / 2 - 0.1); } c.stroke(); }
    },
  };

  C.TEACUP = {
    draw(c, who, p, st) {
      const b = st.beat, hit = struck(b), last = STRIKES.reduce((a, q) => (b >= q ? q : a), -99), rattle = b >= STRIKES[0] ? Math.sin(st.t * 1.9) * Math.exp(-(b - last) * 0.11) : 0;
      const dish = kept('TEACUP', who, 'saucer', [-63, -14, 126, 15], (k, d) => { k.shape('M-61 -9.4Q0 -15 61 -9.4Q46 0 18 0H-18Q-46 0 -61 -9.4Z', { tint: 'card', tone: 'b', gap: 1.8, hw: 0.8, w: 1.7 }); k.line('M-50 -6.6Q0 0.6 50 -6.6', 3, { color: d.main }); k.line('M-39 -3Q0 2.4 39 -3', 1, { color: 'gamboge', even: true }); });
      const cup = kept('TEACUP', who, 'cup', [-74, -98, 124, 92], (k, d) => {
        k.line('M-41 -77C-80 -90 -76 -30 -29 -35', 11, { even: true }); k.line('M-41 -77C-80 -90 -76 -30 -29 -35', 7.2, { color: d.main, even: true }); k.line('M-46 -79.6C-70 -84 -71 -44 -47 -37.6', 1.3, { color: 'mist' });
        k.shape('M-18 -17H18L22.6 -8.6Q0 -5 -22.6 -8.6Z', { tint: 'card', tone: 'b', gap: 1.6, hw: 0.8, w: 1.5 });
        const body = `M-47 ${CUP}Q-47 -36 -20 -16Q0 -12 20 -16Q47 -36 47 ${CUP}Z`, band = (y, h) => `M-50 ${y}Q0 ${y + 12} 50 ${y}V${y + h}Q0 ${y + h + 12} -50 ${y + h}Z`;
        k.tint(body, 'card'); within(k, body, () => { k.solid(band(CUP - 2, 13), d.main); k.line(`M-50 ${CUP + 14}Q0 ${CUP + 26} 50 ${CUP + 14}`, 1.7, { color: 'gamboge', even: true }); k.solid('M-50 -25Q0 -14 50 -25V0H-50Z', d.main); for (let i = -4; i < 5; i++) k.solid(P.circle(i * 7, -20.4 + Math.abs(i) * 0.5, 4.2), d.main); });
        k.hatch(body, { tone: 'column', gap: 2.3, w: 1, angle: 0.25 }); k.line(body, 1.9);
        /* the good roses */
        for (const s of [-1, 1]) k.at(s * 30 + 1, -50, () => { for (const m of ['M0 3Q-5 9 -9 9.6', 'M1 3Q5 10 4 15', 'M-3 -2Q-7 -9 -4 -13']) k.line(m, 1.4, { color: 'emerald' }); for (const [x, y, t] of [[-9, 9.6, 0.5], [4.6, 13.4, 1.5], [-5, -10.6, -0.9]]) k.shape(P.oval(x, y, 3.6, 1.9, t), { tint: 'emerald', w: 0.8 }); k.shape(P.star(0, 0, 6.8, 5, 7), { tint: 'crimson', tone: 'br', gap: 1.4, hw: 0.7, w: 1.1 }); k.line('M-2.4 0.6Q0 3 2.4 0.4Q1.6 -2.6 -0.6 -1.6Q-1.4 0 0.6 0.4', 0.9, { color: 'card' }); }, 1, s * 0.2);
        k.shape(P.oval(0, CUP, 47, 9), { tint: 'card', w: 1.8 }); k.shape(P.oval(0, CUP + 0.8, 42, 6.7), { tint: '#b8733c', tone: 'l', gap: 1.8, hw: 0.8, angle: 0.01, w: 1.2 }); k.line(`M6 ${CUP + 4}Q20 ${CUP + 3.4} 30 ${CUP + 1.4}`, 1, { color: 'sand' });
        hole(k, who, 1.4, -44, 1.42);
      });
      put(c, dish, 0, 0); c.save(); c.translate(rattle * 1.4, 0); put(c, cup, 0, 0);
      const eyes = b < 11 ? st : hit ? mood(st, 'shut') : b >= BREW[1] ? look(mood(st, b < BREW[2] + 8 ? 'worry' : 'plain'), 0.1, -1) : b >= BREW[0] ? look(st, 0.5, -1) : st;
      peep(c, who, 1.4, -44, 1.0923, eyes, 1.3);
      if (hit) { const bolt = kept('TEACUP', who, 'bolt', [-16, -56, 30, 57], k => { k.shape('M-2 0L8 -23H0L13 -54L-12 -17H-4L-12 0Z', { tint: 'gamboge', w: 1.5 }); k.solid('M-5 -3L3 -20H-3.4L6 -42L-7.4 -19.4H-0.6L-8.4 -3Z', 'card', 0.75); }); for (const [x, turn, z] of b < BREW[2] ? [[-25, -0.42, 0.86], [2, 0.03, 1.04], [27, 0.36, 0.9]] : [[-30, -0.62, 0.66], [31, 0.62, 0.66]]) put(c, bolt, x, CUP + 3, { turn: turn + rattle * 0.1, sx: x < 0 ? -z : z, sy: z }); }
      c.restore();
      if (b < BREW[1]) steam(c, 0, CUP - 6, st.t, 2, 1.1);
      splash(c, 0, CUP, b - BREW[1], 8, 20); splash(c, 0, CUP, b - BREW[2], 6, 17); for (const q of STRIKES) if (b >= q && b < q + 30) for (const x of [-46, 46]) splash(c, x, CUP + 2, b - q, 4, 8, null, true);
    },
  };
  /* Steam: curls that climb and fade. n of them, s big. */
  const curl = () => keep('guise/curl', () => bake(-7, -22, 14, 24, k => { k.line('M0 0C-8 -6 7 -10 -1 -20', 4, { color: 'card' }); k.line('M0 0C-8 -6 7 -10 -1 -20', 1.2); }, { card: 0, seed: 21 }));
  function steam(c, x, y, t, n, s) { for (let i = 0; i < n * 2; i++) { const u = ((t + i * 47) % 94) / 94; put(c, curl(), x + (i - (n * 2 - 1) / 2) * 11 * s + Math.sin(t * 0.04 + i) * 2, y - u * 18 * s, { sx: s * (i % 2 ? 1 : -1) * (0.7 + u * 0.4), sy: s * (0.6 + u * 0.6), alpha: Math.sin(u * Math.PI) }); } }

  /* ---- two ships ---- */

  const PASS = 78;                    // side by side, eyes front
  C.SHIP = {
    draw(c, who, p, st) {
      const g = big(who), b = st.beat, bob = Math.sin(st.t * (g ? 0.035 : 0.05)), tip = Math.sin(st.t * (g ? 0.035 : 0.05) + 1) * (g ? 0.012 : 0.04);
      const eyes = b < 0 ? st : b < PASS + 14 ? look(st, 0.9, -0.15) : look(st, lerp(0.9, -1, ez(b, PASS + 14, PASS + 26)), 0.1);
      if (g) {
        const ship = kept('SHIP', who, 'body', [-64, -98, 132, 95], (k, d) => {
          for (const x of [-44, 40]) { k.line(`M${x} -46V-94`, 1.8, { even: true }); } k.line('M-60 -47L-44 -92Q-2 -99 40 -92L64 -50', 0.9);
          for (let i = 0; i < 7; i++) { const x = -36 + i * 11.6; k.shape(`M${x} ${-95.4 + Math.abs(i - 3) * 0.7}L${x + 6.4} ${-95.6 + Math.abs(i - 3) * 0.7}L${x + 3.2} ${-89 + Math.abs(i - 3) * 0.7}Z`, { tint: i % 2 ? 'gamboge' : 'crimson', w: 0.8 }); }
          for (const x of [-27, -6, 15]) { k.shape(`M${x - 6} -64L${x - 7.6} -88H${x + 5}L${x + 6} -64Z`, { tint: d.main, tone: 'r', gap: 1.7, hw: 0.9, w: 1.5 }); k.shape(`M${x - 7.4} -84L${x - 7.8} -91H${x + 4.8}L${x + 5.2} -84Z`, { tint: 'ink', w: 1 }); k.shape(`M${x - 6.9} -77.6H${x + 5.3}V-73.6H${x - 6.7}Z`, { tint: 'card', w: 0.8 }); }
          k.shape('M-40 -56V-66H30L33 -56Z', { tint: 'card', tone: 'b', dark: 0.6, gap: 1.7, hw: 0.7, w: 1.4 }); k.shape('M-50 -45V-57H38L42 -45Z', { tint: 'card', tone: 'b', dark: 0.6, gap: 1.7, hw: 0.7, w: 1.4 });
          for (let i = 0; i < 9; i++) k.shape(P.rect(-35 + i * 7.2, -63.6, 3.6, 4.4), { tint: 'straw', w: 0.8 }); for (let i = 0; i < 11; i++) k.shape(P.rect(-45 + i * 7.4, -53.6, 3.8, 4.6), { tint: 'straw', w: 0.8 });
          const hull = 'M-61 -47H66Q59 -28 56 -4H-49Q-60 -18 -61 -47Z';
          k.shape(hull, { tint: d.main, tone: 'b', gap: 2.2, hw: 1.1, angle: 0.02, w: 2 }); within(k, hull, () => { k.solid(P.rect(-70, -13, 140, 12), 'crimson', 0.95); k.line('M-70 -13H70', 1.2); k.solid(P.rect(-70, -45, 140, 3), 'card'); k.line('M-70 -41.6H70', 0.9); }); k.line(hull, 2);
          for (const x of [-48, -36, -24, -12, 0]) k.shape(P.circle(x, -29, 3.3), { tint: 'straw', w: 1.3 });
          k.line('M54 -36Q50 -30 53 -26', 1.6); k.line('M50 -27Q53 -23 56 -26.4', 1.6);
          hole(k, who, 24, -26.4, 1.26);
        });
        for (let i = 0; i < 3; i++) { const u = ((st.t + i * 40) % 120) / 120, x = [-27, -6, 15][i]; put(c, puff(i % 2), x - 3 - u * 32, -93 - u * 17 + bob, { sx: 0.35 + u * 0.75, sy: 0.35 + u * 0.75, alpha: 1 - u }); }
        c.save(); c.translate(0, bob * 1.4 - 2); c.rotate(tip); put(c, ship, 0, 0); peep(c, who, 24, -26.4, 0.969, eyes, 1.3); c.restore();
        put(c, sea(66, 'gus'), Math.sin(st.t * 0.03) * 5, 0);
      } else {
        const ship = kept('SHIP', who, 'body', [-29, -53, 60, 51], (k, d) => {
          k.line('M-20 -18V-46', 1.5, { even: true }); k.shape('M-20 -46L-30 -43L-20 -39.6Z', { tint: 'crimson', w: 0.9 });
          k.shape('M-14 -20L-15 -41H-6.4L-6 -20Z', { tint: 'crimson', tone: 'r', gap: 1.4, hw: 0.7, w: 1.2 }); k.shape('M-15.4 -39L-15.6 -44H-6L-6.4 -39Z', { tint: 'ink', w: 0.8 });
          k.shape('M-6 -17V-39.6H16V-17Z', { tint: 'card', tone: 'r', dark: 0.6, gap: 1.5, hw: 0.7, w: 1.25 }); k.shape('M-9 -39.6Q5 -47 19 -39.6V-37H-9Z', { tint: d.deep, tone: 'b', gap: 1.4, hw: 0.7, w: 1.2 });
          hole(k, who, 5, -27.6, 0.9);
          const hull = 'M-28 -19Q0 -15 30 -22Q28 -8 22 -2H-20Q-27 -7 -28 -19Z';
          k.shape(hull, { tint: d.main, tone: 'b', gap: 1.6, hw: 0.8, angle: 0.02, w: 1.45 }); k.line('M-27 -15.4Q0 -11.6 28.6 -18', 0.9);
          for (const x of [-18, -8, 2]) k.shape(P.circle(x, -8.6, 2.2), { tint: 'straw', w: 1 }); k.shape(P.circle(22, -14, 2.6), { tint: 'card', w: 1 });
        });
        for (let i = 0; i < 2; i++) { const u = ((st.t + i * 38) % 76) / 76; put(c, puff(i), -11 - u * 15, -46 - u * 12 + bob, { sx: 0.2 + u * 0.42, sy: 0.2 + u * 0.42, alpha: 1 - u }); }
        c.save(); c.translate(0, bob * 1.6 - 1); c.rotate(tip); put(c, ship, 0, 0); peep(c, who, 5, -27.6, 0.9, eyes); c.restore();
        put(c, sea(32, 'edie'), Math.sin(st.t * 0.05) * 3, 0);
      }
    },
  };
  /* A strip of cardboard sea, half as wide as w. */
  const sea = (w, who) => kept('SHIP', who, 'sea', [-w - 2, -11, w * 2 + 4, 12], k => { const n = Math.round(w / 8); k.shape(P.scallop(-w, -6, w, -6, n, 2.4) + `L${w} 0L${-w} 0Z`, { tint: 'sky', tone: 'b', gap: 1.6, hw: 0.8, angle: 0, w: 1.4, hc: 'prussian' }); }, { card: 1.5 });

  /* ---- a cup of tea, a biscuit ---- */

  const DUNK = [50, 60, 104];         // touches the tea, right in, and out again: a second too late
  const under = b => (b < DUNK[0] ? 0 : b < DUNK[2] ? 23 * Math.sin((part(b, DUNK[0], DUNK[1]) * TAU) / 4) : 23 * (1 - ez(b, DUNK[2], DUNK[2] + 9)));      // how much of her is in it
  const TEA = -84, SIDE = 15;         // his line hangs over the middle of the mug. She goes in at the side, where she can be seen
  C.MUG = {
    draw(c, who, p, st) {
      const b = st.beat, wet = b >= DUNK[0] ? Math.exp(-(b - DUNK[0]) * 0.06) : 0;
      const art = kept('MUG', who, 'body' + p.face, [-66, -105, 108, 106], (k, d) => {
        k.line('M-36 -76C-66 -80 -68 -26 -34 -24', 11.4, { even: true }); k.line('M-36 -76C-66 -80 -68 -26 -34 -24', 7.4, { color: d.main, even: true }); k.line('M-38 -78C-62 -80 -65 -34 -44 -26', 1.2, { color: 'mist' });
        const body = `M-39 ${TEA}Q-39 -30 -33 -4Q0 3 33 -4Q39 -30 39 ${TEA}Z`;
        k.tint(body, 'card'); within(k, body, () => { for (let i = 0; i < 5; i++) { const y = -77 + i * 17.4; k.solid(`M-44 ${y}Q0 ${y + 10} 44 ${y}V${y + 9}Q0 ${y + 19} -44 ${y + 9}Z`, d.main); } });
        k.hatch(body, { tone: 'column', gap: 2.3, w: 1.05, angle: 0.25 }); k.line(body, 1.9);
        k.shape(P.oval(0, TEA, 39, 8.6), { tint: 'card', w: 1.7 }); k.shape(P.oval(0, TEA + 0.8, 34.6, 6.4), { tint: '#b8733c', tone: 'l', gap: 1.8, hw: 0.8, angle: 0.01, w: 1.2 }); k.line(`M4 ${TEA + 3.4}Q16 ${TEA + 3} 24 ${TEA + 1}`, 1, { color: 'sand' });
        k.line(`M19 ${TEA + 3}Q24 -90 25 -72`, 1.1, { even: true }); k.at(25.6, -72, () => { k.shape('M-6 2L0 -2L6 2V16H-6Z', { tint: 'card', w: 1.2 }); sign(k, 'TEA', 0, 12.4, 7.4, p.face, { font: 'gothic' }); }, 1, -0.06);
        hole(k, who, -2, -44, 1.52);
      });
      put(c, art, 0, 0);
      peep(c, who, -2, -44, 1.0133, b >= DUNK[0] - 16 && b < DUNK[2] ? look(mood(st, b > DUNK[1] + 18 ? 'worry' : 'plain'), 0.3, -1) : b >= DUNK[2] ? look(mood(st, 'worry'), 0.8, -0.1) : st, 1.5);
      steam(c, 0, TEA - 6, st.t, 2, 1.1);
      if (wet > 0.03) splash(c, SIDE * 0.8, TEA, b - DUNK[0], 7, 20);
      if (b >= DUNK[2]) splash(c, SIDE * 0.8, TEA, b - DUNK[2], 5, 14);
      /* and the rest of her, going down */
      const sunk = ez(b, 120, 133); if (b > DUNK[2] + 3 && sunk < 1) put(c, kept('MUG', who, 'lost', [-16, -7, 32, 11], k => k.shape('M-14 0Q-10 -5 -4 -1.8Q1 -6.4 7 -2.2Q11 -4.6 14 0Q8 2.6 0 2.6Q-8 2.6 -14 0Z', { tint: '#a8703a', tone: 'b', gap: 1.3, hw: 0.6, w: 1.1 }), { card: 0 }), SIDE - 3, TEA + 1.6 + sunk * 2, { turn: Math.sin(st.t * 0.12) * 0.09, sx: 1 - sunk * 0.3, sy: 1 - sunk });
    },
  };
  /* A few drops thrown up. n of them, r how wide. They go back where they came from, unless they spill. */
  function splash(c, x, y, t, n, r, tint, spill) {
    const u = t / 30; if (u < 0 || u >= 1) return;
    for (let i = 0; i < n; i++) {
      const a = -2.6 + (i / (n - 1)) * 2.06, v = 0.75 + (i % 3) * 0.25, up = Math.sin(a) * 58 * v * u + 66 * u * u, z = Math.min(1 - u * 0.4, 0.3 + u * 7); if (up > 1 && !spill) continue;
      put(c, blob(tint || '#b8733c'), x + Math.cos(a) * r * (0.7 + 1.4 * u * v), y + up, { sx: z, sy: z });
    }
  }
  const blob = tint => keep('guise/blob/' + tint, () => bake(-3, -3, 6, 6, k => k.shape(P.circle(0, 0, 2.4), { tint, w: 0.9 }), { card: 0.8, seed: 8 }));

  C.BISCUIT = {
    draw(c, who, p, st) {
      const b = st.beat, sog = b >= DUNK[1] + 6, gone = b >= DUNK[2];
      const art = kept('BISCUIT', who, gone ? 'half' : sog ? 'soggy' : 'body', [-25, -47, 50, 48], k => {
        const n = 20, crimp = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * TAU, m = ((i - 0.5) / n) * TAU, q = r => [r * Math.cos(a), -22 + r * Math.sin(a)], o = [26 * Math.cos(m), -22 + 26 * Math.sin(m)]; return i ? `Q${o} ${q(21)}` : `M${q(21)}`; }).join('') + 'Z';
        const bite = 'M-30 -50H30V-9Q25 -14 20 -9.4Q14 -5 9 -9.6Q4 -14 -1 -8.6Q-6 -4.4 -11 -9Q-16 -14 -21 -9Q-25 -7 -30 -9Z';
        const whole = () => {
          k.shape(crimp, { tint: '#e6a548', tone: 'br', gap: 1.7, hw: 0.7, w: 1.4 });
          k.line(P.circle(0, -22, 18.6), 1); for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU; k.line(`M${Math.cos(a) * 19.6} ${-22 + Math.sin(a) * 19.6}L${Math.cos(a) * 21.8} ${-22 + Math.sin(a) * 21.8}`, 0.8, { color: 'sienna' }); }
          for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.26; k.solid(P.circle(Math.cos(a) * 14.8, -22 + Math.sin(a) * 14.8, 1.35), 'umber'); k.line(P.arc(Math.cos(a) * 14.8, -22 + Math.sin(a) * 14.8, 1.9, 0.05, 0.45), 0.6, { color: 'card' }); }
          if (sog) { k.c.save(); k.c.globalCompositeOperation = 'source-atop'; k.solid('M-30 -15Q-14 -18 0 -15Q14 -12 30 -16V4H-30Z', '#7d4a22', 0.6); k.c.restore(); k.line('M-21 -15.6Q-10 -18 0 -15Q12 -12.6 21 -15.8', 0.9, { color: 'umber' }); }
          hole(k, who, 0.2, -24, 0.88);
        };
        if (!gone) { whole(); return; }
        within(k, bite, whole); within(k, crimp, () => k.line('M-23 -8.4Q-21 -9 -21 -9Q-16 -14 -11 -9Q-6 -4.4 -1 -8.6Q4 -14 9 -9.6Q14 -5 20 -9.4L23 -11', 1.6));
      });
      const w = Math.sin(st.t * 0.05) * 0.04;
      /* the tea comes up to here */
      const d = under(b); c.save();
      if (d > 0) { c.beginPath(); c.rect(-40, -80, 80, 80 - d); c.clip(); }
      if (gone) c.translate(0, 7.6 * ez(b, 118, 129));
      c.translate(0, -22); c.rotate(b < 0 ? w : 0); c.translate(0, 22); put(c, art, 0, 0);
      peep(c, who, 0.2, -24, 0.88, gone ? look(mood(st, 'worry'), 0.1, 1) : d > 0 ? mood(st, b > DUNK[0] + 16 ? 'glad' : 'plain') : st);
      c.restore();
      if (d > 0) { c.save(); c.strokeStyle = PAL.ink; c.lineWidth = 1; for (const r of [1, 1.24]) { c.beginPath(); c.ellipse(0, -d, Math.sqrt(Math.max(0, 484 - (22 - d) * (22 - d))) * r, 2.6 * r, 0, 0.1, TAU / 2 - 0.1); c.stroke(); } c.restore(); }
      if (d < 6 && gone && b < 130) for (let i = 0; i < 2; i++) { const u = ((b - DUNK[2]) * 0.05 + i * 0.5) % 1; put(c, blob('#b8733c'), -6 + i * 13, -6 + u * u * 30, { sx: 0.8, sy: 0.9, alpha: 1 - u }); }
    },
  };

  /* ---- waiter, there is a fly ---- */

  const DROWN = 94, SOUP = -58;       // when she lands in it, and how high up it is
  const STROKE = 112;                 // and when she starts on the backstroke
  /* Where the fly has got to, from his middle and his floor, forward of him if x is above 0. g is where she started. */
  function buzzed(t, g) {
    const a = (t - 40) * 0.19, k1 = ez(t, 12, 42), k2 = ez(t, 74, DROWN), swim = ez(t, STROKE, 142) * 38 + (t > STROKE ? Math.sin((t - STROKE) * 0.44) * 1.6 : 0);
    const x = lerp(lerp(g, 66 * Math.cos(a), k1), -14, k2) + swim, y = lerp(lerp(0, -88 + 15 * Math.sin(a), k1), SOUP + 16, k2);
    return [x, y, lerp(lerp(1, clamp(Math.sin(a) * 2.6, -1, 1), k1), 1, ez(t, 80, 90))];
  }
  C.TUREEN = {
    draw(c, who, p, st) {
      const b = st.beat;
      const art = kept('TUREEN', who, 'body', [-66, -102, 132, 103], (k, d) => {
        k.line('M-26 -60L-47 -92Q-51 -99 -57 -95', 6, { even: true }); k.line('M-26 -60L-47 -92Q-51 -99 -57 -95', 3.4, { color: 'pearl', even: true });
        for (const s of [-1, 1]) { const h = s < 0 ? 'M-46 -52C-70 -58 -68 -26 -40 -32' : 'M46 -52C70 -58 68 -26 40 -32'; k.line(h, 8.4, { even: true }); k.line(h, 5, { color: d.main, even: true }); }
        k.shape('M-20 -14H20L28 -1.6Q0 1.6 -28 -1.6Z', { tint: d.main, tone: 'b', gap: 1.8, hw: 0.9, w: 1.6 });
        const bowl = `M-50 ${SOUP}Q-52 -20 -20 -11H20Q52 -20 50 ${SOUP}Z`;
        k.shape(bowl, { tint: 'card', tone: 'br', gap: 2.2, hw: 0.9, w: 1.9 });
        within(k, bowl, () => { k.solid(`M-60 ${SOUP + 6}Q0 ${SOUP + 23} 60 ${SOUP + 6}V${SOUP + 14}Q0 ${SOUP + 31} -60 ${SOUP + 14}Z`, d.main); for (const q of [6, 14]) k.line(`M-60 ${SOUP + q}Q0 ${SOUP + 17 + q} 60 ${SOUP + q}`, 1); });
        for (const x of [-34, 34]) { k.shape(P.star(x, -27.6, 5.4, 3.2, 7), { tint: 'gamboge', w: 0.95 }); k.solid(P.circle(x, -27.6, 1.4), 'crimson'); k.line(`M${x * 0.86} -23Q${x * 0.74} -18 ${x * 0.56} -17`, 1.1, { color: 'emerald' }); }
        k.shape(P.oval(0, SOUP, 51, 10), { tint: 'card', w: 1.7 }); k.shape(P.oval(0, SOUP + 1, 46, 7.6), { tint: '#d6502c', tone: 'l', dark: 0.7, gap: 1.9, hw: 0.9, angle: 0.01, w: 1.3 });
        for (const [x, y] of [[-14, SOUP + 3], [-32, SOUP + 1], [33, SOUP + 2.4]]) k.shape(P.poly([x - 3, y - 1.4], [x + 1.6, y - 2.4], [x + 3, y + 0.4], [x - 1.4, y + 1.4]), { tint: 'straw', w: 0.8 });
        hole(k, who, 0, -32, 1.3);
      });
      const at = b >= 12 ? buzzed(b, 144) : null, eyes = at ? look(mood(st, b >= DROWN ? 'worry' : 'plain'), clamp(at[0] / 46, -1, 1), clamp((at[1] + 14) / 60, -1, 0.4)) : st;
      put(c, art, 0, 0); peep(c, who, 0, -32, 1, eyes, 1.3);
      steam(c, 6, SOUP - 8, st.t, 2, 1.1); splash(c, -14, SOUP, b - DROWN, 8, 14, '#d6502c');
    },
  };

  C.FLY = {
    draw(c, who, p, st) {
      const b = st.beat, air = b >= 12 && b < DROWN, soup = b >= DROWN, buzz = air || (st.t % 70 < 16 && !soup) ? Math.sin(st.t * 2.7) : 0;
      const wing = kept('FLY', who, 'wing', [-29, -25, 32, 28], k => { const w = 'M1 1Q-3 -18 -16 -22.6Q-27 -22 -26 -13Q-22 -3 1 1Z'; k.tint(w, 'mist', { card: false, alpha: 0.82, slip: 0 }); k.line(w, 1.2); for (const m of ['M0 0L-20 -18', 'M-6 -3L-24 -11', 'M-10 -9L-11 -20']) k.line(m, 0.7); }, { card: 0 });
      const body = kept('FLY', who, 'body', [-25, -43, 47, 44], (k, d) => {
        for (const [x0, x1] of [[-14, -20], [-10, -12], [-5, -5], [2, 3], [7, 11], [11, 18]]) { k.line(`M${x0} -10L${x1 * 1.04} -7L${x1} -2`, 1.5, { even: true }); k.shape(`M${x1 - 2} -4H${x1 + 1.4}Q${x1 + 4.4} -3 ${x1 + 4} 0H${x1 - 2}Z`, { tint: d.main, w: 0.95 }); }
        k.shape(P.oval(-10, -15.4, 11.6, 8, -0.16), { tint: '#33525a', tone: 'b', gap: 1.6, hw: 0.9, cross: true, w: 1.35 }); for (const m of ['M-14 -22.4Q-16.6 -15 -13 -8.4', 'M-8 -23Q-11 -15 -7.4 -8']) k.line(m, 0.9);
        k.line('M1 -36Q-1 -41 -5 -42', 1); k.line('M8 -36.4Q10 -41 14 -42', 1);
        k.shape(P.oval(-3.4, -29.6, 5.6, 7.2, -0.4), { tint: 'crimson', tone: 'br', gap: 1.4, hw: 0.7, cross: true, w: 1.25 }); k.shape(P.oval(14, -30.4, 5.4, 7, 0.4), { tint: 'crimson', tone: 'br', gap: 1.4, hw: 0.7, cross: true, w: 1.25 });
        k.line('M-6 -33L-4 -34.6', 1.3, { color: 'card' }); k.line('M11.6 -34L13.4 -35.4', 1.3, { color: 'card' });
        k.shape('M-7.4 -19Q-8 -31.6 5.4 -32Q18.6 -31.6 18.4 -18.6Q17 -8 5 -7.6Q-6 -8 -7.4 -19Z', { tint: '#33525a', tone: 'l', gap: 1.6, hw: 0.8, w: 1.3 });
        hole(k, who, 5.4, -19, 0.86);
        k.shape('M-4 -10Q5 -4.6 15 -10.4L14.6 -6.6Q5 -1.4 -4 -6.6Z', { tint: d.main, w: 1 }); k.shape('M-2 -7L-7 -1L-3.6 -0.6L1 -5.4Z', { tint: d.main, w: 0.9 });
      });
      /* on her back, face up, feet out, arms going round: the old joke */
      const lie = soup ? ez(b, DROWN + 8, STROKE) : 0, oar = b > STROKE ? (b - STROKE) * -0.22 : 0;
      c.save(); if (soup) { c.beginPath(); c.rect(-46, -70, 100, 54); c.clip(); }
      if (lie > 0) { c.translate(0, -17 - lie * 3.4); c.rotate(-1.35 * lie); c.translate(0, 17); }
      put(c, wing, -5, -21, { turn: 0.42 + buzz * 0.2 + oar * lie, sy: 1 - Math.abs(buzz) * 0.3 }); put(c, body, 0, 0);
      peep(c, who, 5.4, -19, 0.86, soup ? (lie > 0.5 ? look(mood(st, 'smug'), 0.4, 0) : look(mood(st, 'worry'), 0.7, 0.2)) : st);
      put(c, wing, -4, -20, { turn: -0.12 - buzz * 0.24 + (oar + (lie > 0 ? 3.1 * lie : 0)), sy: 1 - Math.abs(buzz) * 0.45 });
      c.restore();
      if (soup) { c.strokeStyle = PAL.ink; c.lineWidth = 1; const u = (b - DROWN) * 0.03 % 1; for (const r of [1, 1.15 + u * 0.5]) { c.globalAlpha = r === 1 ? 1 : 1 - u; c.beginPath(); c.ellipse(0, -16, 18 * r, 2.8 * r, 0, 0, TAU / 2); c.stroke(); } c.globalAlpha = 1; }
    },
  };

  /* ---- the pot and the kettle ---- */

  const BOIL = [40, 70], LID = 104;    // both of them, working up to it, and then he goes
  const heat = (b, low) => (b < 0 ? low : low + (1 - low) * (ez(b, BOIL[0], BOIL[1]) - ez(b, LID + 2, LID + 14)));
  C.KETTLE = {
    draw(c, who, p, st) {
      const b = st.beat, hot = heat(b, 0.25), sh = (hot - 0.25) * Math.sin(st.t * 2.1) * 0.9;
      const art = kept('KETTLE', who, 'body', [-25, -52, 57, 53], (k, d) => {
        k.line('M-14.6 -27C-20 -51 20 -51 14.6 -27', 4.8, { even: true }); k.line('M-14.6 -27C-20 -51 20 -51 14.6 -27', 2.2, { color: 'iron', even: true }); k.line('M-8 -43.6Q0 -47 8 -43.6', 6.8, { even: true }); k.line('M-8 -43.6Q0 -47 8 -43.6', 4.4, { color: d.main, even: true });
        k.shape('M15 -9L31 -27L25.4 -31L12 -22Z', { tint: 'iron', tone: 'b', gap: 1.5, hw: 1, w: 1.4 });
        k.shape('M-17 0Q-24 -7 -21 -16Q-15 -29.6 0 -30Q15 -29.6 21 -16Q24 -7 17 0Z', { tint: 'iron', tone: 'round', gap: 1.6, hw: 1.2, cross: true, w: 1.5 });
        k.shape('M-11 -28.4Q0 -36 11 -28.4Q0 -25.6 -11 -28.4Z', { tint: 'iron', tone: 'b', gap: 1.4, hw: 0.8, w: 1.2 }); k.shape(P.circle(0, -34.6, 2.9), { tint: d.main, w: 1.1 });
        k.shape('M-20.6 -3.6H20.6L17 0H-17Z', { tint: d.main, tone: 'b', gap: 1.4, hw: 0.7, w: 1.1 });
        k.line('M-16.6 -17Q-14 -23 -9.6 -25.4', 1.6, { color: 'pearl' });
        hole(k, who, 0, -14.6, 0.96);
      });
      put(c, art, sh, 0, { turn: sh * 0.03 }); peep(c, who, sh, -14.6, 0.96, b >= LID ? look(mood(st, b < LID + 12 ? 'worry' : 'smug'), 0.8, b < LID + 22 ? -0.8 : 0) : hot > 0.8 ? mood(st, 'shout') : st);
      jet(c, 31, -31, st.t, hot, 0.7);
    },
  };
  C.POT = {
    draw(c, who, p, st) {
      const b = st.beat, hot = heat(b, 0.2), sh = (hot - 0.2) * Math.sin(st.t * 1.9), hopU = (st.t % 46) / 46, up = b >= LID ? Math.sin(Math.PI * part(b, LID, LID + 24)) * 46 : 0, lift = b >= LID && b < LID + 24 ? up : b >= LID + 24 ? Math.abs(Math.sin((b - LID - 24) * 0.7)) * 5 * Math.exp(-(b - LID - 24) * 0.25) : hot > 0.5 ? Math.abs(Math.sin(st.t * 0.42)) * 7 * hot : hopU < 0.25 ? Math.sin(hopU * 4 * Math.PI) * 2 : 0;
      const art = kept('POT', who, 'body', [-60, -66, 120, 67], (k, d) => {
        for (const s of [-1, 1]) { const h = s < 0 ? 'M-41 -48C-60 -52 -60 -32 -41 -34' : 'M41 -48C60 -52 60 -32 41 -34'; k.line(h, 8.6, { even: true }); k.line(h, 5, { color: d.main, even: true }); }
        k.shape('M-42 -62H42V-12Q42 0 28 0H-28Q-42 0 -42 -12Z', { tint: 'iron', tone: 'column', gap: 2, hw: 1.35, cross: true, angle: 0.25, w: 2 });
        k.shape('M-42 -62H42V-55H-42Z', { tint: d.main, tone: 'b', gap: 1.6, hw: 0.8, w: 1.4 }); k.shape('M-41 -9Q-41 -2 -33 -0.6H33Q41 -2 41 -9Z', { tint: d.main, tone: 'b', gap: 1.6, hw: 0.8, w: 1.3 });
        k.line('M-34 -49V-17', 2.6, { color: 'pearl' });
        hole(k, who, 0, -31.4, 1.42);
      });
      const lid = kept('POT', who, 'lid', [-47, -85, 94, 26], (k, d) => {
        k.shape('M-45 -61.4Q-46 -66 -40 -67Q-22 -75 0 -75Q22 -75 40 -67Q46 -66 45 -61.4Z', { tint: 'iron', tone: 'b', gap: 1.9, hw: 1.2, w: 1.7 }); k.line('M-30 -69Q-18 -72.4 -8 -72.6', 1.8, { color: 'pearl' });
        k.shape('M-4 -74.6H4L6 -79Q6 -83.6 0 -83.6Q-6 -83.6 -6 -79Z', { tint: d.main, tone: 'r', gap: 1.5, hw: 0.8, w: 1.4 });
      });
      if (b >= LID) for (const s of [-1, 1]) smoke(c, s * 8, -64, b - LID, 4, s); else if (lift > 0.4) for (const s of [-1, 1]) jet(c, s * 43, -62, st.t + s * 9, Math.max(0.35, hot), 0.9, s);
      c.save(); c.translate(sh * 0.8, 0); put(c, art, 0, 0); peep(c, who, 0, -31.4, 1.0923, b >= LID ? look(mood(st, 'worry'), 0.1, b < LID + 24 ? -1 : 0) : hot > 0.8 ? mood(st, 'shout') : st, 1.3); put(c, lid, 0, -lift, { turn: b >= LID && b < LID + 24 ? Math.sin(TAU * part(b, LID, LID + 24)) * 0.5 : lift * 0.012 * Math.sin(st.t * 0.21) }); c.restore();
    },
  };
  /* A jet of steam to one side, harder as k goes to 1. */
  function jet(c, x, y, t, k, s, dir) {
    const n = k > 0.5 ? 5 : 3; for (let i = 0; i < n; i++) { const u = ((t * (0.012 + k * 0.022) + i / n) % 1), r = s * (0.25 + u * (0.4 + k * 0.7)); put(c, puff(i % 2), x + (dir || 1) * u * (12 + 26 * k) * s, y - u * (14 + 12 * k) * s, { sx: i % 4 < 2 ? r : -r, sy: r, alpha: 1 - u * u }); }
  }

  /* ---- a small ham, a very large and very good egg ---- */

  const TAKES = 93, SHINE = -119;     // when she takes it off him, and how high he had it
  const halo = () => keep('guise/halo', () => bake(-26, -8, 52, 16, k => { k.line(P.oval(0, 0, 21.4, 5), 5.4, { even: true }); k.line(P.oval(0, 0, 21.4, 5), 2.8, { color: 'straw', even: true }); }, { card: 1.6, seed: 33 }));
  C.HAM = {
    draw(c, who, p, st) {
      const b = st.beat, t = b - TAKES, give = t >= 11 ? Math.exp(-(t - 11) * 0.1) * Math.sin((t - 11) * 0.5) : 0;
      const plate = kept('HAM', who, 'plate', [-30, -8, 60, 9], (k, d) => { k.shape('M-28.6 -5.4Q0 -8 28.6 -5.4Q22 0 10 0H-10Q-22 0 -28.6 -5.4Z', { tint: 'card', tone: 'b', gap: 1.4, hw: 0.7, w: 1.25 }); k.line('M-23 -3.6Q0 0 23 -3.6', 1.6, { color: d.main }); });
      const art = kept('HAM', who, 'body', [-31, -46, 60, 44], (k, d) => {
        /* the bone, and a paper frill: every ham should have one */
        k.shape('M-14 -28L-22 -34Q-25.6 -39.6 -22 -40.6Q-19 -40.6 -18.4 -37.4Q-16.4 -40.8 -13.6 -38.4Q-12.2 -35.4 -15.8 -33.6L-10 -28Z', { tint: 'card', w: 1.15 });
        const joint = 'M-19 -24Q-13 -33 -4 -37Q5 -42.6 14 -42.4Q26 -40 27 -25Q26 -12 17 -6.4Q8 -2.6 -2 -6Q-14 -10 -19 -24Z';
        k.shape(joint, { tint: '#b4542b', tone: 'b', gap: 1.7, hw: 0.9, w: 1.45 });
        within(k, joint, () => { for (let i = -3; i < 6; i++) { k.line(`M${-28 + i * 7.6} 0L${4 + i * 7.6} -46`, 0.85); k.line(`M${-30 + i * 7.6} -44L${2 + i * 7.6} 0`, 0.85); } });
        k.shape(P.oval(11.6, -23.4, 15.8, 18.4, 0.08), { tint: 'card', w: 1.3 }); k.shape(P.oval(12, -23.2, 13.2, 15.8, 0.08), { tint: '#e77f86', tone: 'round', dark: 0.6, gap: 1.6, hw: 0.6, w: 0.95, hc: 'wine' });
        hole(k, who, 11.8, -22.8, 0.94);
        k.at(-15.6, -28.6, () => { for (let i = 0; i < 5; i++) k.shape(`M-2 ${-7.4 + i * 3.1}L-9 ${-9.4 + i * 3.9}L-8 ${-5.4 + i * 3.7}L-2 ${-4.6 + i * 3.1}Z`, { tint: i % 2 ? 'card' : d.main, w: 0.8 }); k.shape('M-3 -8.4H2.6V9H-3Z', { tint: d.main, tone: 'r', gap: 1.3, hw: 0.6, w: 1.1 }); }, 1, 0.56);
        for (const x of [-20, 25]) for (const [u, v] of [[-2.6, 0], [0, -2.6], [2.6, 0]]) k.shape(P.circle(x + u, -5.6 + v, 2.1), { tint: 'emerald', w: 0.75 });
      });
      put(c, plate, 0, 0); c.save(); c.translate(0, -4); c.scale(1 + give * 0.05, 1 - give * 0.08); c.translate(0, 4); put(c, art, 0, 0);
      peep(c, who, 11.8, -22.8, 0.94, t >= 0 ? mood(st, 'smug') : b >= 58 ? look(st, 0.9, -1) : b >= 14 ? mood(st, 'glad') : st); c.restore();
      /* it is hers now */
      if (t >= 0) { const u = ez(t, 0, 13); put(c, halo(), lerp(26, 5, u), lerp(SHINE + 72, -48, u) + ring(t, 13, 0.5, 0.09) * 2.4, { turn: -0.16 * u + ring(t, 11, 0.42, 0.07) * 0.2, sx: lerp(1, 0.8, u), sy: lerp(1, 0.8, u) }); }
    },
  };

  C.EGG = {
    draw(c, who, p, st) {
      const b = st.beat, t = b - TAKES, sway = Math.sin(st.t * 0.05) * 0.03, spring = t >= 0 ? Math.exp(-t * 0.045) * Math.sin(t * 0.62) * 0.5 : sway;
      const wire = kept('EGG', who, 'wire', [-26, -28, 30, 32], k => { k.line('M0 2Q-13 -3 -14.6 -12Q-14 -20 -4 -22.4', 1.9, { even: true }); }, { card: 1.4 });
      const art = kept('EGG', who, 'body', [-42, -116, 84, 117], (k, d) => {
        k.shape('M0 -113Q19 -112.4 29 -84Q36 -60 31 -40H-31Q-36 -60 -29 -84Q-19 -112.4 0 -113Z', { tint: '#f6e3c3', tone: 'round', gap: 2.2, hw: 0.9, w: 1.9 });
        const r = k.rng; for (let i = 0; i < 30; i++) { const x = r.range(-26, 27), y = r.range(-104, -52); if (Math.hypot(x / 19, (y + 73) / 22) > 1.05 && Math.abs(x) < 31 * Math.sqrt(Math.max(0, 1 - Math.pow((y + 60) / 53, 2)))) k.solid(P.oval(x, y, r.range(0.6, 1.2), r.range(0.4, 0.8), r.range(0, 3)), 'sand'); }
        k.line('M-18.6 -90Q-14.4 -102 -6.6 -106.4', 2.6, { color: 'card' });
        k.shape('M-38 -48Q0 -39 38 -48Q37 -25 15 -18Q9 -15.4 9.4 -11Q13 -4.6 27 -2.4L28 0H-28L-27 -2.4Q-13 -4.6 -9.4 -11Q-9 -15.4 -15 -18Q-37 -25 -38 -48Z', { tint: d.main, tone: 'r', gap: 2, hw: 1, w: 1.8 });
        k.line('M-36.4 -39Q0 -30 36.4 -39', 3.6, { color: 'card' }); k.line('M-34.6 -33.4Q0 -24.4 34.6 -33.4', 1.4, { color: 'gamboge', even: true }); k.line('M-32 -40Q-30 -28 -20 -22.6', 1.5, { color: 'mist' });
        hole(k, who, 1, -73, 1.42);
      });
      c.save(); c.rotate(t < 0 ? sway * 0.5 : 0); put(c, wire, -5, -104, { turn: spring }); put(c, art, 0, 0);
      peep(c, who, 1, -73, 1.0923, t >= 0 && t < 12 ? look(mood(st, 'shout'), 0.4, -1) : t >= 12 ? (t < 26 ? look(mood(st, 'worry'), -0.1, -1) : look(mood(st, 'worry'), 0.9, 0.3)) : b >= 60 ? look(st, 0.8, 0) : st, 1.3);
      if (t < 0) put(c, halo(), 0, SHINE + Math.sin(st.t * 0.05) * 0.8, { turn: spring * 1.4 });
      c.restore();
    },
  };

  /* ---- the dish ran away with the spoon ---- */

  const HANDS = 42, RUN = 64;         // they take hands, and then they go
  const reach = b => ez(b, 16, HANDS), stride = b => (b > RUN ? Math.sin((b - RUN) * 0.62) * ez(b, RUN, RUN + 10) : b > 14 && b < HANDS ? Math.sin((b - 14) * 0.45) * 0.5 * dipped(b, 14, HANDS) : 0);
  const limb = (word, who, tint, l, w) => kept(word, who, 'arm', [-w - 3, -3, w * 2 + 6, l + 8], k => { rod(k, [`M0 0V${l - 3}`], w, tint); k.shape(`M${-w * 0.8} ${l - 4}Q${-w * 1.4} ${l + 2} 0 ${l + 3}Q${w * 1.4} ${l + 2} ${w * 0.8} ${l - 4}Z`, { tint: 'card', w: 1 }); }, { card: 1.2 });
  C.DISH = {
    draw(c, who, p, st) {
      const b = st.beat, r = reach(b), run = stride(b), sw = Math.sin(st.t * 0.05) * 0.06;
      const leg = kept('DISH', who, 'leg', [-7, -4, 20, 26], (k, d) => { rod(k, ['M0 0V14'], 4.6, d.main); k.shape('M-4.4 13H3.4Q11 14.6 11 18.6H-4.4Z', { tint: 'umber', tone: 'b', gap: 1.4, hw: 0.8, w: 1.2 }); }, { card: 1.4 });
      const plate = kept('DISH', who, 'body', [-47, -110, 94, 94], (k, d) => {
        k.shape(P.circle(0, -63, 45), { tint: 'card', tone: 'br', dark: 0.7, gap: 2.3, hw: 0.8, w: 1.9 });
        k.line(P.circle(0, -63, 41.6), 3.4, { color: d.main, even: true }); k.line(P.circle(0, -63, 31), 2, { color: d.main, even: true });
        for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; k.at(Math.cos(a) * 36.2, -63 + Math.sin(a) * 36.2, () => { if (i % 2) k.shape('M0 -3.4Q3.6 0 0 3.4Q-3.6 0 0 -3.4Z', { tint: d.main, w: 0.7 }); else { k.line('M-3 -2.6L3 2.6', 1.3, { color: d.main }); k.line('M3 -2.6L-3 2.6', 1.3, { color: d.main }); } }, 1, a); }
        /* the usual two birds, and the usual bridge */
        for (const f of [-1, 1]) k.at(f * 6.4, -88.4, () => { k.c.scale(f, 1); k.shape('M-5.6 -1Q-2 -4 0 -0.6Q2 -5.6 7.4 -5Q5 -1 1.6 1.6Q-1 3 -5.6 -1Z', { tint: d.main, w: 0.7 }); }, 0.9);
        for (const x of [-10, 0, 10]) k.line(P.arc(x, -35.6, 4.2, 0.5, 1), 1.7, { color: d.main, even: true }); k.line('M-15 -41.4H15', 1.7, { color: d.main, even: true });
        for (const f of [-1, 1]) { k.line(`M${f * 26.6} -52Q${f * 24} -62 ${f * 25.4} -74`, 1.9, { color: d.main, even: true }); for (const y of [-72, -66, -60]) { k.line(`M${f * 25} ${y}Q${f * 28} ${y - 1} ${f * 28.6} ${y + 5}`, 1.2, { color: d.main }); k.line(`M${f * 25} ${y}Q${f * 22} ${y - 1} ${f * 21.6} ${y + 5}`, 1.2, { color: d.main }); } }
        hole(k, who, 0, -63, 1.6);
      });
      const arm = limb('DISH', who, 'teal', 24, 4.4), up = run * run * 1.6;
      put(c, leg, -11, -18.6 - Math.max(0, run) * 3, { turn: run * 0.95 }); put(c, leg, 9, -18.6 - Math.max(0, -run) * 3, { turn: -run * 0.95 });
      c.save(); c.translate(0, -up);
      put(c, arm, -38, -48, { turn: lerp(0.42 + sw, 0.92, r) }); put(c, arm, 38, -48, { turn: lerp(-0.42 - sw, -0.92, r) });
      put(c, plate, 0, 0); peep(c, who, 0, -63, 1.0667, b > HANDS && b < RUN ? look(mood(st, 'glad'), 0.9, 0.3) : b >= RUN ? mood(st, 'laugh') : st, 1.5); c.restore();
    },
  };
  C.SPOON = {
    draw(c, who, p, st) {
      const b = st.beat, r = reach(b), run = stride(b + 3), sw = Math.sin(st.t * 0.06) * 0.08;
      const leg = kept('SPOON', who, 'leg', [-4, -3, 13, 17], (k, d) => { rod(k, ['M0 0V7.6'], 2, 'card'); k.shape('M-2.4 7H1.6Q6.4 8 6.4 11H-2.4Z', { tint: d.main, w: 1 }); }, { card: 1.1 });
      const art = kept('SPOON', who, 'body', [-15, -71, 30, 64], (k, d) => {
        k.shape('M-1.7 -40H1.7Q1.6 -28 3.4 -20Q5.8 -13.4 3.6 -9.4Q0 -7.4 -3.6 -9.4Q-5.8 -13.4 -3.4 -20Q-1.6 -28 -1.7 -40Z', { tint: 'pearl', tone: 'r', gap: 1.4, hw: 0.8, w: 1.3 }); k.line('M-1.4 -14.6Q0 -17 1.4 -14.6', 0.8);
        k.shape('M0 -69.4Q12.4 -68.6 13.2 -53Q12.4 -42 1.8 -37.6H-1.8Q-12.4 -42 -13.2 -53Q-12.4 -68.6 0 -69.4Z', { tint: 'pearl', tone: 'br', gap: 1.6, hw: 0.8, w: 1.45 }); k.line('M-10 -59Q-7.4 -65.6 -2 -66.8', 1.7, { color: 'card' });
        hole(k, who, 0, -53, 0.9);
        k.shape('M0 -31L-8 -35.4V-26.6Z', { tint: d.main, tone: 'l', gap: 1.4, hw: 0.7, w: 1.1 }); k.shape('M0 -31L8 -35.4V-26.6Z', { tint: d.main, tone: 'r', gap: 1.4, hw: 0.7, w: 1.1 }); k.shape(P.circle(0, -31, 1.9), { tint: 'crimson', w: 0.9 });
      });
      const arm = limb('SPOON', who, 'pearl', 14, 1.9), up = run * run * 1.6;
      put(c, leg, -2.4, -10.6 - Math.max(0, run) * 2, { turn: run * 1.05 }); put(c, leg, 2.2, -10.6 - Math.max(0, -run) * 2, { turn: -run * 1.05 });
      c.save(); c.translate(0, -up);
      put(c, arm, -3, -24, { turn: lerp(0.6 + sw, 2.06, r) }); put(c, arm, 3, -24, { turn: lerp(-0.6 - sw, -2.06, r) });
      put(c, art, 0, 0); peep(c, who, 0, -53, 0.9, b > HANDS && b < RUN ? look(mood(st, 'glad'), 0.9, -0.5) : b >= RUN ? mood(st, 'laugh') : st); c.restore();
    },
  };

  /* ---- THE FLYING... ----
     The big finish. All five are Gus, and all five have a flat place for her feet, DECK units up:
     whichever word it was, she can stand on it. */

  const DECK = 70;
  /* a flying helmet, round the hole */
  function helmet(k, who, x, y, s, d) {
    k.at(x, y, () => {
      k.shape('M-13.6 8Q-16.8 -4 -12 -12.4Q-5 -19.4 3.4 -18.2Q13 -16 14.2 -5Q14.8 3 13 9Q14 15 8.6 15.8Q1 18 -8 16Q-14 14 -13.6 8Z', { tint: d.main, tone: 'l', gap: 1.8 / s, hw: 0.8, w: 1.5 / s });
      k.line('M1 -18.4Q0 -15 0.4 -12', 1); k.line('M-12.4 -8Q-9 -10.6 -10 -12.6', 1); k.shape(P.circle(-12.6, 4, 3), { tint: 'gamboge', tone: 'br', gap: 1.2, hw: 0.6, w: 1.1 / s });
    }, s);
    hole(k, who, x, y, s);
  }
  /* his face, with goggles */
  function flier(c, who, x, y, s, st) { peep(c, who, x, y, s / 1.35, st, 1.35); put(c, goggles(who, 'umber'), x, y, { sx: s, sy: s }); }
  const feathers = () => keep('guise/feathers', () => bake(-45, -29, 48, 38, k => {
    const w = 'M1 3Q-2 -12 -16 -20Q-28 -27 -42 -26Q-38 -22 -40 -18.6Q-35 -17 -36 -12.6Q-31 -11 -31 -6.6Q-25 -5 -24.6 -1Q-18 0 -17 4Q-8 8 1 3Z';
    k.shape(w, { tint: 'card', tone: 'b', dark: 0.8, gap: 1.9, hw: 0.8, w: 1.6 }); for (const m of ['M-39 -18.6Q-28 -20 -19 -13', 'M-35 -12.6Q-26 -14 -16 -8', 'M-30 -6.6Q-22 -8 -13 -3.6', 'M-24 -1Q-17 -2.6 -10 0.6', 'M-6 -9Q-12 -15 -20 -18.6']) k.line(m, 1.1);
  }, { card: 1.8, seed: 31 }));
  /* Little wings. They work very hard. */
  const flap = t => Math.sin(t * 0.46);
  function wing(c, x, y, st, s, flip, late) { const f = flap(st.t - (late || 0)); put(c, feathers(), x, y, { turn: (f * 0.62 - 0.06) * (flip ? -1 : 1), sx: s * (flip ? -1 : 1), sy: s * (0.86 + 0.2 * Math.cos((st.t - (late || 0)) * 0.46)) }); }
  /* Streamers, from (x, y) backwards. */
  function streamers(c, x, y, t, list) {
    const n = 8, run = k => {
      const L = 8.8 - k * 0.7; let ax = 0, ay = 0;
      for (let i = 0; i <= n; i++) { const u = i / n, px = x - i * L, py = y + k * 5 + Math.sin(t * 0.17 - i * 0.98 + k * 1.9) * (1.6 + 7 * u) + (k - (list.length - 1) / 2) * 7 * u; if (!i) c.moveTo(px, py); else if (i < n) c.quadraticCurveTo(ax, ay, (ax + px) / 2, (ay + py) / 2); else c.quadraticCurveTo(ax, ay, px, py); ax = px; ay = py; }
    };
    const pull = (w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
    c.save(); c.lineJoin = c.lineCap = 'round';
    c.beginPath(); list.forEach((_, k) => run(k)); pull(7, PAL.card);
    list.forEach((tint, k) => { c.beginPath(); run(k); pull(5, PAL.ink); pull(2.8, PAL[tint]); });
    c.restore();
  }
  const twink = () => keep('guise/twink', () => bake(-7, -7, 14, 14, k => k.shape(P.star(0, 0, 6.6, 1.9, 4), { tint: 'straw', w: 0.95 }), { card: 0.9, seed: 5 }));
  function glitter(c, t, list) { list.forEach(([x, y], i) => { const u = ((t + i * 23) % 80) / 80, s = Math.sin(u * Math.PI); if (s > 0.1) put(c, twink(), x - u * 14, y, { sx: s, sy: s, turn: u * 0.8 }); }); }
  /* A scarf, which is a streamer with stripes and a fringe. */
  function scarf(c, x, y, t) {
    const n = 12, pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([x - i * 6.6, y + u * 9 + Math.sin(t * 0.15 - i * 0.6) * (0.6 + 5 * u)]); }
    c.save(); c.lineJoin = 'round'; c.lineCap = 'butt';
    const run = () => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); };
    for (const [w, col] of [[14, PAL.card], [11, PAL.ink], [8.4, PAL.crimson]]) { c.lineWidth = w; c.strokeStyle = col; run(); c.stroke(); }
    c.strokeStyle = PAL.straw; c.lineWidth = 8.4; c.beginPath(); for (const i of [7, 9]) { c.moveTo(...pts[i]); c.lineTo(lerp(pts[i][0], pts[i + 1][0], 0.45), lerp(pts[i][1], pts[i + 1][1], 0.45)); } c.stroke();
    const [ex, ey] = pts[n]; for (const [w, col] of [[2.6, PAL.ink], [1.2, PAL.straw]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(ex, ey + i * 2.1); c.lineTo(ex - 5, ey + i * 2.7 + Math.sin(t * 0.3 + i)); } c.stroke(); }
    c.restore();
  }
  const swell = st => Math.sin(st.t * 0.23) * 1.2;                      // the whole thing heaves with the wings

  C.FLY_PUDDING = {
    draw(c, who, p, st) {
      const y = swell(st);
      const flame = kept('FLY_PUDDING', who, 'flame', [-36, -14, 40, 28], k => { k.shape('M2 -8Q-10 -14 -20 -8Q-26 -8 -34 -12Q-29 -5 -23 -2Q-30 1 -35 7Q-24 8 -16 7Q-8 12 2 8Z', { tint: 'sky', w: 1.4 }); k.solid('M1 -5Q-8 -7 -17 -3Q-13 0 -19 4Q-8 7 1 5Z', 'card', 0.95); }, { card: 1.4 });
      const art = kept('FLY_PUDDING', who, 'body', [-62, -92, 124, 93], (k, d) => {
        k.shape('M-60 -15Q0 -21 60 -15Q46 -1 22 -1H-22Q-46 -1 -60 -15Z', { tint: 'pearl', tone: 'b', gap: 1.8, hw: 1, w: 1.7 }); k.line('M-48 -9Q0 -2 48 -9', 1.2, { color: 'card' });
        const pud = 'M-45 -13Q-48 -42 -33 -68Q0 -76 33 -68Q48 -42 45 -13Q0 -5 -45 -13Z';
        k.shape(pud, { tint: '#6b3b22', tone: 'br', dark: 1, gap: 2.1, hw: 1.2, cross: true, w: 2 });
        const r = k.rng; within(k, pud, () => { for (let i = 0; i < 44; i++) { const x = r.range(-44, 44), yy = r.range(-58, -12); if (Math.hypot(x - 13, yy + 36) < 23) continue; const t = i % 4; if (t === 0) k.shape(P.circle(x, yy, 2.5), { tint: 'crimson', w: 0.9 }); else if (t === 1) k.shape(P.poly([x - 2.4, yy - 1], [x + 1.6, yy - 2.2], [x + 2.4, yy + 1], [x - 1.4, yy + 2]), { tint: 'gamboge', w: 0.8 }); else k.solid(P.oval(x, yy, 2.4, 1.7, r.range(0, 3)), 'ink'); } });
        /* a ribbon, because it is an occasion */
        k.shape('M-46.6 -29Q-20 -21 -4 -20L-4 -12.6Q-26 -13.6 -46 -21Z', { tint: d.main, tone: 'b', gap: 1.7, hw: 0.8, w: 1.4 }); k.shape('M46.6 -29Q38 -25 30 -23V-15.6Q40 -18 46 -21Z', { tint: d.main, tone: 'b', gap: 1.7, hw: 0.8, w: 1.4 });
        k.shape('M-31 -21Q-44 -34 -48 -25Q-48 -16 -31 -19Z', { tint: d.main, w: 1.4 }); k.shape('M-29 -21Q-19 -34 -13 -25Q-12 -15 -29 -19Z', { tint: d.main, w: 1.4 }); k.shape('M-32 -19L-41 -7L-34 -8L-32 -3L-28 -18Z', { tint: d.main, w: 1.3 }); k.shape(P.circle(-30, -20, 3.4), { tint: d.deep, w: 1.2 });
        /* white sauce, and the top as flat as a table */
        k.shape('M-36 -70Q-40 -60 -41 -55Q-40 -47 -36 -50Q-33 -55 -30 -56Q-26 -56 -26 -48Q-26 -37 -21 -37Q-16 -38 -17 -48Q-17 -56 -11 -57Q-5 -57 -4 -62Q6 -66 20 -63Q28 -60 30 -54Q31 -44 35 -45Q40 -46 39 -55Q39 -62 36 -70Z', { tint: 'card', tone: 'b', dark: 0.55, gap: 1.9, hw: 0.7, w: 1.6 });
        k.shape(P.oval(0, -DECK, 36.6, 7), { tint: 'card', w: 1.6 }); k.line('M-22 -68.4Q-4 -65.6 14 -67', 0.9);
        k.at(-33, -76, () => { for (const [a, q] of [[-0.75, 1], [0.35, 1.05]]) k.at(0, 0, () => { k.shape('M0 3Q-3 0 -6 1Q-5 -3 -8 -5Q-4 -6 -5 -10Q-2 -9 0 -14Q2 -9 5 -10Q4 -6 8 -5Q5 -3 6 1Q3 0 0 3Z', { tint: 'emerald', tone: 'r', gap: 1.4, hw: 0.7, w: 1.2 }); k.line('M0 2V-11', 0.8); }, q, a); for (const [x, q] of [[-1, 1.4], [4, 2.6], [1.6, -2]]) k.shape(P.circle(x, q, 2.6), { tint: 'crimson', w: 1 }); }, 0.92);
        helmet(k, who, 13, -36, 1.32, d);
      });
      wing(c, -16, -56, st, 0.92, false, 2);
      for (const [q, a, z] of [[0, 0.16, 1], [40, -0.1, 0.74]]) { const u = Math.sin(st.t * 0.7 + q); put(c, flame, -43, -44 + y + (z < 1 ? 13 : 0), { sx: z * (1 + u * 0.16), sy: z * (1 - u * 0.14), turn: a + Math.sin(st.t * 0.5 + q) * 0.09 }); }
      streamers(c, -42, -20 + y, st.t, ['crimson', 'gamboge', 'teal']);
      put(c, art, 0, y); flier(c, who, 13, -36 + y, 1.32, st);
      wing(c, -14, -34 + y, st, 1);
      glitter(c, st.t, [[-62, -62], [-78, -40], [-70, -6], [-54, -80]]);
    },
  };

  C.FLY_PIANO = {
    draw(c, who, p, st) {
      const y = swell(st), T = Math.floor(st.t / 7);
      const art = kept('FLY_PIANO', who, 'body', [-53, -86, 106, 87], (k, d) => {
        for (const x of [-42, 42]) { k.shape(`M${x - 2} -8H${x + 2}V-4H${x - 2}Z`, { tint: 'gamboge', w: 1 }); k.shape(P.circle(x, -2.6, 3.2), { tint: 'iron', w: 1.2 }); }
        k.shape('M-47 -68H47V-7H-47Z', { tint: d.main, tone: 'column', gap: 2.3, hw: 1, angle: 0.25, w: 2 });
        k.shape('M-42 -25H42V-11H-42Z', { tint: d.main, tone: 'b', gap: 1.9, hw: 0.9, w: 1.3 }); k.line('M-37 -21.6H37', 0.9, { color: 'mist' });
        for (const x of [-5, 0.6, 6]) k.shape(`M${x - 1.8} -11H${x + 1.8}L${x + 2.4} -4H${x - 2.4}Z`, { tint: 'gamboge', w: 0.95 });
        for (const f of [-1, 1]) { k.shape(f < 0 ? 'M-43 -63H-20V-39H-43Z' : 'M43 -63H20V-39H43Z', { tint: d.main, tone: 'br', gap: 1.9, hw: 0.9, w: 1.3 }); k.at(f * 31.6, -50, () => { k.shape('M0 -7Q3.6 -3.6 7 -5Q5 0 7 5Q3.6 3.6 0 7Q-3.6 3.6 -7 5Q-5 0 -7 -5Q-3.6 -3.6 0 -7Z', { tint: 'gamboge', w: 1 }); }, 0.86); }
        /* the keys, and what they stand on */
        k.shape('M-51 -38H51V-24.6Q46 -22 40 -24.6H-40Q-46 -22 -51 -24.6Z', { tint: d.deep, tone: 'b', gap: 1.6, hw: 0.9, w: 1.7 });
        k.shape('M-45 -37H45V-28H-45Z', { tint: 'card', w: 1.3 }); for (let i = 1; i < 20; i++) k.line(`M${-45 + i * 4.5} -37V-28`, 0.8, { even: true }); for (let i = 0; i < 20; i++) if (![2, 6].includes(i % 7) && i < 19) k.solid(P.rect(-41.8 + i * 4.5, -37, 2.6, 5.4), 'ink');
        k.shape(`M-51 ${-DECK - 0.4}H51L49 ${-DECK + 5}H-49Z`, { tint: d.deep, tone: 'b', gap: 1.5, hw: 0.8, w: 1.7 }); k.line(`M-46 ${-DECK + 1.4}H46`, 0.9, { color: 'mist' });
        helmet(k, who, 0, -50.4, 1.06, d);
      });
      const flame = kept('FLY_PIANO', who, 'candle', [-8, -16, 14, 28], k => { k.line('M0 9Q-7 8 -6 1', 2.6, { even: true }); k.line('M0 9Q-7 8 -6 1', 1, { color: 'gamboge', even: true }); k.shape('M-8 -5H-3.4V2H-8Z', { tint: 'card', w: 0.95 }); k.shape('M-5.7 -5Q-10 -9 -6 -15Q-1.4 -10 -5.7 -5Z', { tint: 'gamboge', w: 0.95 }); }, { card: 1.2 });
      const note = i => kept('FLY_PIANO', who, 'note' + i, [-6, -13, 14, 17], k => { k.shape(P.oval(-1.4, 0, 3.4, 2.5, -0.35), { tint: 'ink', w: 1 }); k.line('M1.7 -0.6V-11', 1.6, { even: true }); if (i) { k.shape(P.oval(6, -1.4, 0.1, 0.1), { w: 0 }); k.line('M1.7 -11Q6.6 -9 5 -4', 1.8); } else k.line('M1.7 -11L6 -9.6', 2.2, { even: true }); }, { card: 1.5 });
      for (let i = 0; i < 5; i++) { const u = ((st.t + i * 26) % 130) / 130; if (u > 0.01 && u < 0.99) put(c, note(i % 2), -46 - u * 40, -58 + Math.sin(u * 7 + i) * 9 - u * 12, { sx: 0.8 + u * 0.5, sy: 0.8 + u * 0.5, turn: Math.sin(st.t * 0.08 + i) * 0.3, alpha: u < 0.1 ? u * 10 : 1 - u * u }); }
      streamers(c, -46, -20 + y, st.t, ['crimson', 'gamboge', 'teal']);
      wing(c, -42, -44 + y, st, 0.86); wing(c, 42, -44 + y, st, 0.86, true);
      put(c, art, 0, y);
      /* he plays it himself, from the inside */
      c.save(); c.fillStyle = PAL.straw; c.strokeStyle = PAL.ink; c.lineWidth = 0.8; for (const q of [T % 20, (T * 7 + 4) % 20, (T * 3 + 11) % 20]) { c.beginPath(); c.rect(-44.6 + q * 4.5, -31.6 + y, 3.8, 4); c.fill(); c.stroke(); } c.restore();
      put(c, flame, -18.6, -56 + y, { turn: -0.16 }); put(c, flame, 18.6, -56 + y, { sx: -1, turn: -0.16 });
      flier(c, who, 0, -50.4 + y, 1.06, st);
      glitter(c, st.t, [[-66, -74], [-84, -34], [-62, -4], [62, -70]]);
    },
  };

  C.FLY_HADDOCK = {
    draw(c, who, p, st) {
      const y = swell(st), wag = Math.sin(st.t * 0.23);
      const tail = kept('FLY_HADDOCK', who, 'tail', [-34, -28, 42, 54], k => { k.shape('M6 -7Q-10 -10 -31 -25Q-26 -10 -20 0Q-26 10 -31 23Q-10 11 6 7Z', { tint: 'slate', tone: 'l', gap: 1.9, hw: 1, w: 1.7 }); for (const m of ['M-1 -4L-24 -18', 'M-4 -1L-20 -5', 'M-4 2L-20 6', 'M-1 5L-24 17']) k.line(m, 1); });
      const body = kept('FLY_HADDOCK', who, 'body', [-46, -80, 116, 82], (k, d) => {
        k.shape('M20 -58Q28 -76 40 -74Q38 -64 46 -56Z', { tint: 'slate', tone: 'l', gap: 1.8, hw: 0.9, w: 1.5 }); k.shape('M-42 -44Q-44 -56 -34 -58Q-32 -52 -24 -53Z', { tint: 'slate', tone: 'l', gap: 1.8, hw: 0.9, w: 1.4 });
        k.shape('M-26 -14L-34 -3L-14 -10Z', { tint: 'slate', w: 1.3 }); k.shape('M2 -9L-6 1L14 -7Z', { tint: 'slate', w: 1.3 });
        const fish = 'M-44 -36Q-24 -60 14 -62Q48 -62 62 -42Q67 -34 60 -26Q44 -7 12 -7Q-22 -9 -44 -36Z';
        k.shape(fish, { tint: 'pearl', w: 2 });
        within(k, fish, () => { k.solid('M-50 -38Q-20 -46 14 -46Q50 -46 70 -38V-70H-50Z', 'slate', 0.85); k.line('M-44 -36Q-10 -44 26 -42', 2.4, { even: true });       // the black line that makes it a haddock and nothing else
          for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = -26 + i * 7.4 + (j % 2) * 3.7, q = -34 + j * 5.8; if (x < 16) k.line(`M${x - 3.2} ${q - 1.4}Q${x - 0.4} ${q + 4} ${x + 3.2} ${q - 1.4}`, 0.95); } });
        k.hatch(fish, { tone: 'b', gap: 2.2, w: 1, angle: 0.02 }); k.line(fish, 2);
        k.solid(P.oval(12, -33, 5, 6.4), 'ink');                                                                                                  // St Peter's thumb
        k.line('M20 -60Q10 -36 20 -10', 1.6);
        k.shape('M58 -44Q70 -46 70 -38Q68 -34.6 60 -34Q69.6 -33.6 68 -27Q64 -21 55 -25Q61 -34 58 -44Z', { tint: 'blush', tone: 'b', gap: 1.5, hw: 0.8, w: 1.5 });
        /* a saddle */
        k.shape('M-30 -60L-26 -40Q-8 -36 10 -42L14 -62Z', { tint: d.main, tone: 'b', gap: 1.9, hw: 0.9, w: 1.5 }); for (let i = 0; i < 9; i++) k.line(`M${-25 + i * 4} ${-39.6 + Math.abs(i - 4) * -0.5}V${-34.6 + Math.abs(i - 4) * -0.5}`, 1.7, { color: 'gamboge', even: true });
        k.shape(`M-34 -62Q-36 -76 -30 -76Q-26 -75 -25 ${-DECK}H12Q17 -72 19 -70Q20 -64 14 -60Q-10 -56 -34 -62Z`, { tint: d.deep, tone: 'b', gap: 1.7, hw: 0.9, w: 1.7 }); k.line('M-24 -66.6H12', 0.9, { color: 'sky' });
        helmet(k, who, 40, -36, 1.26, d);
      });
      wing(c, -4, -52, st, 0.86, false, 2); streamers(c, -36, -56 + y, st.t, ['gamboge', 'crimson']); put(c, tail, -42, -36 + y, { turn: wag * 0.3 });
      put(c, body, 0, y); flier(c, who, 40, -36 + y, 1.26, st); wing(c, 2, -26 + y, st, 0.96);
      glitter(c, st.t, [[-74, -70], [-84, -30], [-58, -8], [-40, -84]]);
    },
  };

  C.FLY_TROUSERS = {
    draw(c, who, p, st) {
      const y = swell(st), k1 = Math.sin(st.t * 0.23), k2 = Math.sin(st.t * 0.23 + 1.2);
      /* one leg: a tube with pinstripes that follow it, a turn-up, and nobody's foot */
      const leg = (bit, d, box, extra) => kept('FLY_TROUSERS', who, bit, box, (k, dye) => {
        const T = tube(d, t => 38 - 9 * t), n = 24;
        k.tint(T.run, dye.main); within(k, T.run, () => { for (const q of [-0.72, -0.36, 0, 0.36, 0.72]) k.line(P.open(...Array.from({ length: n + 1 }, (_, i) => { const [x, yy, nx, ny, w] = T.at(i / n); return [x + nx * w * q, yy + ny * w * q]; })), 1.3, { color: 'mist', even: true }); });
        k.hatch(T.run, { tone: 'b', gap: 2.1, w: 1.05, angle: 0.03 }); k.line(T.run, 1.9);
        k.shape(T.cut(0.86, 1), { tint: dye.deep, tone: 'b', gap: 1.6, hw: 0.9, w: 1.7 });
        const [x, yy, nx, ny, w] = T.at(1); k.shape(P.oval(x, yy, 4.6, w * 0.98, Math.atan2(ny, nx) - TAU / 4), { tint: 'ink', w: 1.6 });
        if (extra) extra(k, T);
      });
      const back = leg('back', 'M4 -2C-10 2 -22 2 -30 8C-36 13 -40 18 -45 24', [-62, -22, 72, 62], k => { k.at(-24, 6, () => { k.shape('M-7 -7L6 -8L8 6L-6 7Z', { tint: 'gamboge', tone: 'br', gap: 1.6, hw: 0.7, w: 1.3 }); for (const m of ['M-10 -4L-5 -4.6', 'M-9.4 3L-4.4 2.4', 'M-2 -10V-5', 'M4.6 -5L10 -5.6', 'M5.4 2.4L10.6 2', 'M1 4.6V9.6']) k.line(m, 1.1); }, 1, 0.3); });
      const front = leg('front', 'M-4 -2C12 -2 24 -1 34 5C39 8 44 12 48 18', [-10, -24, 76, 58]);
      const hips = kept('FLY_TROUSERS', who, 'hips', [-42, -78, 84, 66], (k, d) => {
        const q = 'M-33 -63H33Q41 -48 40 -34Q30 -18 14 -17Q0 -15 -14 -17Q-32 -18 -40 -34Q-41 -48 -33 -63Z';
        k.tint(q, d.main); within(k, q, () => { for (let i = -6; i <= 6; i++) k.line(`M${i * 6.2} -66Q${i * 7.4} -40 ${i * 6.4} -12`, 1.3, { color: 'mist', even: true }); }); k.hatch(q, { tone: 'round', dark: 0.9, gap: 2.1, w: 1, angle: 0.2 }); k.line(q, 1.9);
        for (const f of [-1, 1]) k.line(`M${f * 25} -61Q${f * 27} -50 ${f * 37.4} -46`, 1.6);
        k.line('M-13 -60Q-15 -46 -30 -52', 2.6, { even: true }); k.line('M-13 -60Q-15 -46 -30 -52', 1.1, { color: 'gamboge', even: true });                   // a watch chain
        k.shape(`M-36 ${-DECK}H36L35 -60H-35Z`, { tint: d.deep, tone: 'b', gap: 1.7, hw: 0.9, w: 1.8 }); k.line(`M-32 ${-DECK + 1.8}H32`, 0.9, { color: 'sky' });
        for (const x of [-26, -14, 18, 28]) k.shape(`M${x - 1.8} ${-DECK - 1.6}H${x + 1.8}V-58.4H${x - 1.8}Z`, { tint: d.main, w: 1.1 });
        k.shape('M-5 -71.4H8V-58.6H-5Z', { tint: 'gamboge', tone: 'br', gap: 1.5, hw: 0.7, w: 1.4 }); k.shape('M-1.4 -67.8H4.6V-62.2H-1.4Z', { tint: d.deep, w: 1 });
        for (const x of [-20, 23]) k.shape(P.circle(x, -65, 1.9), { tint: 'gamboge', w: 0.9 });
        hole(k, who, 3, -39, 1.36);
      });
      wing(c, -14, -56, st, 0.94, false, 2);
      /* the braces have come undone and are enjoying it */
      streamers(c, -22, -66 + y, st.t, ['crimson', 'crimson']);
      put(c, back, -20, -34 + y, { turn: k1 * 0.13 }); put(c, front, 20, -34 + y, { turn: -k2 * 0.12 });
      put(c, hips, 0, y); flier(c, who, 3, -39 + y, 1.36, st);
      wing(c, -26, -40 + y, st, 1);
      glitter(c, st.t, [[-70, -78], [-86, -44], [-66, 2], [52, -64]]);
    },
  };

  C.FLY_SNOWMAN = {
    draw(c, who, p, st) {
      const y = swell(st);
      const body = kept('FLY_SNOWMAN', who, 'body', [-66, -80, 134, 80], (k, d) => {
        rod(k, ['M14 -22Q34 -14 58 -20', 'M50 -18.6L60 -28', 'M52 -19L62 -12'], 1.8, 'umber');
        k.shape(P.circle(-37, -34, 25), { tint: 'card', tone: 'br', gap: 2.3, hw: 0.9, w: 1.9, hc: 'prussian' }); k.shape(P.circle(-3, -37, 32), { tint: 'card', tone: 'br', gap: 2.3, hw: 0.9, w: 1.9, hc: 'prussian' });
        for (const [x, q] of [[-14, -10.6], [0, -8.6], [13, -11.6]]) k.shape(P.circle(x, q, 3), { tint: 'ink', w: 0.9 });
        /* a travelling rug */
        const rug = `M-27 -61Q-20 ${-DECK - 0.6} -14 ${-DECK - 0.6}H14Q20 ${-DECK} 24 -57L20 -44Q-4 -48 -27 -42Z`;
        k.tint(rug, d.main); within(k, rug, () => { for (const x of [-16, 0, 16]) { k.solid(P.rect(x - 3.4, -80, 6.8, 50), d.deep, 0.65); k.line(`M${x + 6.6} -80V-30`, 1.2, { color: 'straw', even: true }); } for (const q of [-64, -51]) { k.solid(P.rect(-40, q - 2.4, 80, 4.8), d.deep, 0.65); k.line(`M-40 ${q + 5}H40`, 1.2, { color: 'straw', even: true }); } });
        k.hatch(rug, { tone: 'b', dark: 0.6, gap: 2, w: 0.9, angle: 0.02 }); k.line(rug, 1.7); for (let i = 0; i < 11; i++) k.line(`M${-25.6 + i * 4.4} ${-42.6 - Math.sin(i / 10 * Math.PI) * 3.6}l-0.4 5`, 1.7, { color: 'gamboge', even: true });
        k.shape(P.circle(38, -44, 24), { tint: 'card', tone: 'br', gap: 2.2, hw: 0.9, w: 1.9, hc: 'prussian' });
        k.shape('M15.4 -36Q22 -20 44 -19.4L42 -12Q20 -12 8.6 -30Z', { tint: 'crimson', tone: 'b', gap: 1.7, hw: 0.8, w: 1.5 });
        hole(k, who, 41, -44, 1.3);
      });
      const top = kept('FLY_SNOWMAN', who, 'hat', [-23, -27, 46, 32], (k, d) => {
        k.shape('M-13 -1Q-14 -13 -12.4 -24Q0 -26.4 12.4 -24Q14 -13 13 -1Z', { tint: d.main, tone: 'column', gap: 1.8, hw: 0.9, angle: 0.25, w: 1.6 }); k.shape('M-13.4 -8.4Q0 -6 13.4 -8.4V-1H-13.4Z', { tint: 'crimson', w: 1 });
        k.shape('M-20.6 -0.6Q-21.4 -4 -15 -3Q0 0.6 15 -3Q21.4 -4 20.6 -0.6Q0 4.6 -20.6 -0.6Z', { tint: d.main, tone: 'b', gap: 1.6, hw: 0.8, w: 1.5 });
      });
      const nose = kept('FLY_SNOWMAN', who, 'nose', [-10, -6, 38, 14], k => { k.line('M1 2L-9 0.6', 0.6); k.shape('M2.6 -0.6Q12 -0.8 22 4.4Q11 5.6 2.8 5Q0.6 2.2 2.6 -0.6Z', { tint: 'honey', tone: 'b', gap: 1.4, hw: 0.7, w: 1.1 }); for (const m of ['M7 -0.4Q8 1 7.4 2.4', 'M12 5.2Q12.6 3.6 12 2.6', 'M15.6 1.4Q16.4 2.4 16 3.4']) k.line(m, 0.8); }, { card: 0 });
      wing(c, -8, -52, st, 0.86, false, 2);
      streamers(c, -40, -38 + y, st.t, ['gamboge', 'teal']);
      put(c, body, 0, y); flier(c, who, 41, -44 + y, 1.3, st); put(c, nose, 41, -44 + y, { sx: 1.3, sy: 1.3 }); put(c, top, 34, -65 + y, { turn: -0.2 + swell(st) * 0.02 });
      scarf(c, 14, -20 + y, st.t);
      wing(c, -10, -34 + y, st, 0.98);
      for (let i = 0; i < 6; i++) { const u = ((st.t * 1.1 + i * 19) % 110) / 110; put(c, blob(PAL.card), -52 - u * 44, -20 - i * 9 + Math.sin(u * 8 + i) * 5 + u * 14, { sx: 1 - u * 0.5, sy: 1 - u * 0.5 }); }
      glitter(c, st.t, [[-74, -72], [-90, -30], [-60, -4]]);
    },
  };
  for (const n of ['PUDDING', 'PIANO', 'HADDOCK', 'TROUSERS', 'SNOWMAN']) C['FLY_' + n].deck = DECK;
  /* How tall they are, for the balloons and the lit keys that hang over them. */
  const TALL = { MAT: 31, ROAD: 38, BIRD: 40, MOUSE: 45, HAM: 45, BALL: 47, POND: 47, BISCUIT: 47, FLY: 50, CAT: 51, JAR: 51, KETTLE: 51, DRIP: 52, STORM: 54, POTATO: 61, CHICKEN: 64, SPOON: 72, COUCH: 80, FISH: 81, CANNON: 85, POT: 86, CHEESE: 92, TUREEN: 101, SHIP: 104, DISH: 111, WORM: 119, MUG: 121, TEACUP: 123, BLANKET: 129, EGG: 129, DOOR: 131, PYJAMAS: 132, DEER: 134 };
  G.guiseTall = name => TALL[name] || 96;

  /* Draw whoever it is as whatever they have been called, the way G.costume does. */
  G.guise = (c, p, x, y, st) => {
    const def = C[p.guise]; if (!def) return false;
    st = Object.assign({ mood: 'plain', look: [0.4, 0], t: 0, age: 99, beat: -1 }, st);
    c.save(); c.translate(x, y); c.scale(p.face, 1);
    const a = st.age, pop = a < 14 ? 1 + 0.22 * Math.sin((a / 14) * TAU) * (1 - a / 14) : 1;
    c.scale(1 / pop, pop);
    def.draw(c, p.id, p, st);
    c.restore();
    return true;
  };
  G.guises = C;

  /* ---- and then ----
     The bit of business after each punchline. act(t, gap) says where the two pictures have got to,
     t ticks after it; gap is how far b is to the right of a. Nobody moves for the first few ticks,
     while the laugh gets started.
       dx is to the right and dy is down; turn is clockwise, about the feet;
       sx = -1 turns a picture round to face the other way; front puts it in front of the other one.
     The pictures know the time as well (st.beat), and do their own small things to match. */

  /* A smooth line through [tick, value] pairs: level at both ends, and it never overshoots. */
  function path(t, k) {
    const n = k.length - 1; if (t <= k[0][0]) return k[0][1]; if (t >= k[n][0]) return k[n][1];
    let i = 0; while (t > k[i + 1][0]) i++;
    const by = j => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]), lean = j => { if (j === 0 || j === n) return 0; const a = by(j - 1), b = by(j); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
    const h = k[i + 1][0] - k[i][0], u = (t - k[i][0]) / h, v = u * u, w = v * u;
    return (2 * w - 3 * v + 1) * k[i][1] + (w - 2 * v + u) * h * lean(i) + (3 * v - 2 * w) * k[i + 1][1] + (w - v) * h * lean(i + 1);
  }
  /* A jump from tick a to tick b, this high. */
  const leap = (t, a, b, high) => { const u = part(t, a, b); return -4 * high * u * (1 - u); };
  /* Between tick a and tick b, with soft ends, for scurrying and rattling. */
  const during = (t, a, b) => Math.max(0, Math.min(1, (t - a) / 4, (b - t) / 4));
  /* A knock that dies away. */
  const ring = (t, at, fast, fade) => (t < at ? 0 : Math.exp(-(t - at) * fade) * Math.sin((t - at) * fast));
  /* Turn about a point h above the feet, which itself has moved by (x, y). */
  const about = (h, x, y, turn) => ({ dx: x - h * Math.sin(turn), dy: y - h * (1 - Math.cos(turn)), turn });
  /* How far to lift something this wide at the foot, so that it leans on its edge and not into the floor. */
  const edge = (turn, half) => -half * Math.abs(Math.sin(turn));
  /* A card turned over, twice: look behind you, look back. */
  const glance = (t, a, b) => path(t, [[a, 1], [a + 7, -1], [b - 7, -1], [b, 1]]);

  const BUSINESS = {
    /* She looks both ways, and crosses. There is something in the road, and it is his nose. */
    road(t, s, g) {
      const w = WALK('edie');
      return {
        a: { dx: s * path(t, [[w[0], 0], [70, g - 66], [w[1], g + 72]]), dy: path(t, [[60, 0], [73, -13], [80, -13], [85, -25], [91, -13], [106, -13], [w[1], 0]]), sx: glance(t, 15, 37) * path(t, [[124, 1], [131, -1]]), front: true },
        b: { sy: 1 - 0.05 * dipped(t, 81, 90) },
      };
    },
    /* The first time they ever did it. He looks both ways twice, and then he runs. He does not tread on her. */
    school(t, s, g) {
      const w = WALK('gus');
      return {
        a: { dx: s * path(t, [[w[0], 0], [85, g - 54], [w[1], g + 60]]), dy: path(t, [[74, 0], [84, -11], [106, -11], [w[1], 0]]) + leap(t, 86, 101, 30), sx: glance(t, 13, 33) * glance(t, 38, 60) * path(t, [[121, 1], [128, -1]]), front: true },
        b: {},
      };
    },
    /* The bird comes for the worm. The worm bends down to see. The bird finds that it is not so early after all. */
    bird(t, s, g) {
      const far = Math.max(26, g - 86), hop = far / 3, out = path(t, [[88, 0], [122, far + 210]]);
      return {
        a: {},
        b: { dx: -s * (path(t, [[14, 0], [22, hop], [26, hop], [34, hop * 2], [38, hop * 2], [46, far]]) - out), dy: leap(t, 14, 22, 9) + leap(t, 26, 34, 9) + leap(t, 38, 46, 9) + leap(t, 66, 74, 15) - (t > 88 ? Math.abs(Math.sin((t - 88) * 0.55)) * 5 : 0), turn: s * path(t, [[48, 0], [60, 0.2], [80, 0.2], [90, 0]]), sx: path(t, [[80, 1], [87, -1]]), front: true },
      };
    },
    /* She climbs in. She leaves. */
    shot(t, s, g) {
      const lie = 1.27, mx = g - MUZZLE[0], f = t - SHOT; let a;
      if (t < SHOT) { const u = part(t, 17, LOAD); a = about(11, s * mx * u, (MUZZLE[1] + 11) * u + leap(t, 17, LOAD, 40) + Math.sin((t - LOAD) * 1.9) * 0.7 * dipped(t, LOAD, SHOT), -s * lie * ez(t, 20, LOAD)); a.sy = 1 - 0.14 * dipped(t, 12, 17); }
      else { const vx = 11.5, vy = 3.4 - 0.05 * f, k = Math.min(1, f / 1.5) * Math.exp(-f * 0.12); a = about(11, s * (mx - vx * f), MUZZLE[1] + 11 - 3.4 * f + 0.025 * f * f, s * lerp(-lie, Math.atan2(-vx, vy), Math.min(1, f / 3))); a.sx = 1 - 0.16 * k; a.sy = 1 + 0.34 * k; }
      a.front = true;
      return { a, b: { dx: s * path(t, [[SHOT, 0], [SHOT + 7, 15], [SHOT + 34, 5], [SHOT + 56, 5]]), dy: leap(t, SHOT, SHOT + 9, 5) + leap(t, BOOT[1], BOOT[1] + 5, 1.4), turn: s * 0.05 * ring(t, SHOT, 0.5, 0.1) } };
    },
    /* He walks over, and wipes his feet on WELCOME, for a long time. */
    dear(t, s, g) {
      const scrub = t > WIPE[0] && t < WIPE[1] ? Math.sin((t - WIPE[0]) * 0.42) * dipped(t, WIPE[0], WIPE[1]) : 0;
      return { a: {}, b: { dx: -s * path(t, [[18, 0], [WIPE[0], g - 21]]) + scrub * 1.4, dy: path(t, [[40, 0], [WIPE[0], -10]]) - Math.abs(Math.sin((t - 18) * 0.38)) * 1.6 * dipped(t, 18, WIPE[0]) + leap(t, 122, 133, 6), turn: scrub * 0.012, front: true } };
    },
    /* The cat likes the look of the pyjamas. Gravity has a view as well. */
    pyjamas(t, s, g) {
      const at = 24, u = part(t, CLING[0], CLING[1]), sy = path(t, [[14, 1], [28, 0.84], [37, 0.84], [42, 1.1], [52, 1], [CLING[2], 1], [CLING[2] + 4, 0.86], [CLING[2] + 11, 1]]);
      return { a: {}, b: { dx: -s * (g - at) * u, dy: t < CLING[1] ? -HIGH * u + leap(t, CLING[0], CLING[1], 42) : -HIGH * (1 - slid(t)), turn: Math.sin(t * 0.9) * 0.05 * dipped(t, 20, 38), sy, sx: (1 + (1 - sy) * 0.7) * path(t, [[119, 1], [126, -1]]), front: true } };
    },
    /* The potato gets on the couch, and is not getting off again. */
    couch(t, s, g) {
      const far = g - 26, h = far * 0.2, sy = path(t, [[38, 1], [44, 0.82], [48, 1.12], [60, 1], [SIT, 1], [SIT + 4, 0.8], [SIT + 11, 1.08], [SIT + 19, 1]]);
      return { a: { dx: s * (path(t, [[14, 0], [25, h], [28, h], [39, h * 2]]) + (far - h * 2) * part(t, 45, SIT)), dy: leap(t, 14, 25, 9) + leap(t, 28, 39, 9) - 27 * part(t, 45, SIT) + leap(t, 45, SIT, 52) + leap(t, SIT + 5, SIT + 16, 8) + ring(t, SIT, 0.36, 0.055) * 2.6, sy, sx: 1 + (1 - sy) * 0.6, front: true }, b: {} };
    },
    /* One bite. She thinks about it. Yes. */
    cheese(t, s, g) {
      const far = g - 68, lunge = path(t, [[55, 0], [BITE, 0.24], [BITE + 4, 0.24], [BITE + 13, 0]]), on = Math.abs(Math.sin(t * 0.8)) * 2 * during(t, 13, 56);
      return { a: {}, b: { dx: -s * path(t, [[13, 0], [22, far * 0.36], [27, far * 0.36], [36, far * 0.72], [41, far * 0.72], [52, far], [56, far], [BITE, far + 9], [BITE + 3, far + 9], [BITE + 15, far - 20]]), dy: -on + leap(t, 122, 129, 8) + leap(t, 129, 136, 8) + edge(lunge, 13), turn: -s * lunge, front: true } };
    },
    /* Up she goes, and down she comes, the way they do: a bit, and stop, and a bit, and stop. */
    blanket(t, s, g) {
      const top = -66, far = g - 31, long = path(t, [[HEM - 20, 1], [HEM, 1.24], [HEM + 5, 1.06], [HEM + 8, 0.72], [HEM + 13, 1.13], [HEM + 19, 0.95], [HEM + 26, 1]]);
      const run = path(t, [[46, top], [55, -48], [61, -48], [73, -26], [HEM - 20, -26]]), y = t < 40 ? top * part(t, 16, 40) + leap(t, 16, 40, 36) : t < HEM ? run + 50 * (long - 1) : -14 * (1 - Math.pow(part(t, HEM, HEM + 5), 2));
      return { a: { dx: s * far * part(t, 16, 40), dy: y, sx: 1 + (1 - long) * 0.75, sy: long, front: true }, b: {} };
    },
    /* The door comes open a crack. The jar has a look. */
    jar(t, s, g) {
      const far = g - 40, h = far / 3, look1 = ez(t, 76, 90) - ez(t, SLAM - 5, SLAM), jolt = path(t, [[SLAM, 0], [SLAM + 11, 16]]);
      const turn = 0.32 * look1 - 0.16 * dipped(t, SLAM, SLAM + 14);
      return { a: { dx: s * (path(t, [[44, 0], [52, h], [55, h], [63, h * 2], [66, h * 2], [74, far]]) + look1 * 5 - jolt), dy: leap(t, 44, 52, 9) + leap(t, 55, 63, 9) + leap(t, 66, 74, 9) + leap(t, SLAM, SLAM + 11, 17) + edge(turn, 15), turn: s * turn, front: true }, b: { dx: t >= SLAM ? ring(t, SLAM, 2.2, 0.2) * 1.6 : 0 } };
    },
    /* The fish jumps in. That is to say, some of him does. */
    fish(t, s, g) {
      const far = g - 12, u = part(t, 45, SPLASH), nose = path(t, [[13, 0], [18, 0.16], [25, 0], [28, 0], [33, 0.2], [41, 0], [44, 0], [49, 0.55], [60, 0], [SPLASH - 1, -0.45], [SPLASH + 9, 0.05], [SPLASH + 16, 0]]);
      const b = about(35, -s * (path(t, [[13, 0], [25, far * 0.09], [28, far * 0.09], [41, far * 0.2]]) + far * 0.8 * u), leap(t, 13, 25, 11) + leap(t, 28, 41, 14) + leap(t, 45, SPLASH, 54) - 8 * u + ring(t, SPLASH, 0.4, 0.09) * 6, s * nose); b.sy = 1 - 0.1 * dipped(t, SPLASH, SPLASH + 9);
      return { a: { front: true }, b };
    },
    /* She stamps over in a temper, gets into the teacup, and has the whole of it in there. He waits. */
    storm(t, s, g) {
      const near = g - 72, u = part(t, BREW[0], BREW[1]), sy = 1 - 0.18 * dipped(t, 21, 26) - 0.2 * dipped(t, 31, 37), hop = leap(t, STRIKES[0], STRIKES[0] + 7, 5) + leap(t, STRIKES[1], STRIKES[1] + 8, 7) + leap(t, STRIKES[2], STRIKES[2] + 6, 3);
      return { a: { dy: hop }, b: { dx: -s * (path(t, [[14, 0], [22, near / 2], [24, near / 2], [32, near]]) + 72 * u), dy: leap(t, 14, 22, 11) + leap(t, 24, 32, 11) + (t < BREW[1] ? CUP * u + leap(t, BREW[0], BREW[1], 60) : CUP + 17 + dive(t)) + hop, sx: 1 + (1 - sy) * 0.7, sy, front: true } };
    },
    /* They pass, slowly. They do not look at each other until they have. */
    ships(t, s, g) { const u = ez(t, 2 * PASS - 140, 140); return { a: { dx: s * g * u }, b: { dx: -s * g * u, front: true } }; },
    /* She dunks. It wants a second less than that. */
    biscuit(t, s, g) {
      const u = part(t, 16, DUNK[0]), v = part(t, 116, 129), out = path(t, [[DUNK[2] + 2, 0], [DUNK[2] + 10, -5]]);
      return { a: { dx: s * lerp((g - SIDE) * u, Math.max(20, g - 74), v), dy: (TEA + under(t) + out) * (t < DUNK[0] ? u : 1) * (1 - v) + leap(t, 16, DUNK[0], 40) + leap(t, 116, 129, 16) + (t > DUNK[1] && t < DUNK[2] ? Math.sin((t - DUNK[1]) * 0.14) * 0.9 : 0), turn: s * 0.12 * dipped(t, 16, DUNK[0]), sy: 1 - 0.16 * dipped(t, 129, 138), front: true }, b: {} };
    },
    /* Round, and round, and in; and then the old question. */
    soup(t, s, g) { const [x, y, f] = buzzed(t, g); return { a: { dx: s * (g - x), dy: y + (t > 12 && t < DROWN ? Math.sin(t * 1.3) * 1.4 * dipped(t, 12, DROWN) : t >= DROWN ? ring(t, DROWN, 0.4, 0.07) * 4 : 0), sx: f, front: true }, b: {} }; },
    /* Nose to nose, and both of them steaming. */
    kettle(t, s, g) {
      const go = Math.max(0, (g - 100) / 2) * path(t, [[14, 0], [22, 0.46], [26, 0.46], [36, 1]]), rock = Math.sin((t - 14) * 0.8) * 0.05 * dipped(t, 14, 36), lean = 0.05 * (ez(t, BOIL[0], BOIL[1]) - ez(t, LID, LID + 8));
      return { a: { dx: s * go, dy: leap(t, 14, 22, 3) + leap(t, 26, 36, 3) + leap(t, LID, LID + 10, 5), turn: s * lean + rock }, b: { dx: -s * go, dy: leap(t, 16, 24, 4) + leap(t, 28, 37, 4) + leap(t, LID + 2, LID + 12, 7), turn: -s * lean * 2 - rock * 1.6, front: true } };
    },
    /* A ham takes a bow, and another one. Then she has the halo off him, and takes a bow in that. */
    ham(t, s, g) {
      const near = g - 66, h = near / 2, bow = 0.26 * dipped(t, 14, 32) + 0.4 * dipped(t, 35, 57) + 0.34 * dipped(t, 114, 136);
      return { a: { turn: s * 0.05 * ring(t, TAKES, 0.36, 0.06) }, b: { dx: -s * path(t, [[59, 0], [68, h], [70, h], [79, near], [82, near], [TAKES, g - 26], [TAKES + 11, near - 2]]), dy: leap(t, 59, 68, 9) + leap(t, 70, 79, 9) + leap(t, 82, TAKES + 11, 72) + edge(bow, 27), turn: -s * bow, front: true } };
    },
    /* And the dish ran away with the spoon: off to the right, whichever side they started. */
    dish(t, s, g) {
      const near = g - 77, k = ez(t, 14, HANDS), off = t < RUN ? 0 : (() => { const u = t - RUN; return u < 24 ? (7.4 * u * u) / 48 : 7.4 * (u - 12); })(), round = path(t, [[HANDS + 5, 1], [HANDS + 13, -1]]);
      return { a: { dx: s * near * 0.62 * k + off, sx: s < 0 ? round : 1, front: true }, b: { dx: -s * near * 0.38 * k + off, sx: s < 0 ? 1 : round } };
    },
  };

  const NOISES = {
    road: [[18, 'cluck', 'edie'], [32, 'cluck', 'edie'], [84, 'squeak', 'gus'], [126, 'cluck', 'edie']],
    school: [[16, 'cluck', 'gus'], [42, 'cluck', 'gus'], [68, 'whoosh', 'gus'], [87, 'boing', 'gus'], [123, 'cluck', 'gus']],
    bird: [[14, 'tweet', 'edie'], [38, 'tweet', 'edie'], [47, 'slidedown', 'gus'], [66, 'ding', 'edie'], [76, 'ding', 'edie'], [89, 'whoosh', 'edie']],
    shot: [[17, 'boing', 'edie'], [LOAD, 'bump', 'edie'], [SHOT, 'boom', 'gus'], [SHOT + 4, 'slideup', 'edie'], [BOOT[0] - 8, 'slidedown', null], [BOOT[1], 'bonk', 'gus']],
    dear: [[20, 'coconuts', 'gus'], [42, 'coconuts', 'gus'], [62, 'squeak', 'edie'], [77, 'squeak', 'edie'], [92, 'squeak', 'edie'], [123, 'ding', 'gus']],
    pyjamas: [[18, 'miaow', 'edie'], [CLING[0], 'boing', 'edie'], [CLING[1] + 2, 'slidedown', 'edie'], [CLING[2], 'bump', 'edie'], [122, 'miaow', 'edie']],
    couch: [[25, 'bump', 'edie'], [39, 'bump', 'edie'], [45, 'slideup', 'edie'], [SIT, 'boing', 'gus'], [SIT + 26, 'pop', 'edie']],
    cheese: [[14, 'squeak', 'edie'], [38, 'squeak', 'edie'], [BITE, 'pop', 'edie'], [BITE + 4, 'squeak', 'gus'], [122, 'ding', 'edie']],
    blanket: [[16, 'boing', 'edie'], [47, 'slidedown', 'edie'], [HEM + 5, 'plop', 'edie'], [HEM + 9, 'splash', null]],
    jar: [[13, 'creak', 'gus'], [73, 'creak', 'gus'], [SLAM, 'door', 'gus'], [SLAM + 11, 'clatter', 'edie']],
    fish: [[25, 'plop', 'gus'], [41, 'plop', 'gus'], [45, 'whoosh', 'gus'], [SPLASH, 'splash', 'gus'], [SPLASH + DUCK, 'squeak', null]],
    storm: [[12, 'thunder', 'edie'], [22, 'bump', 'edie'], [32, 'bump', 'edie'], [BREW[0], 'slideup', 'edie'], [BREW[1], 'plop', 'edie'], [STRIKES[0], 'thunder', 'edie'], [STRIKES[0] + 3, 'clatter', 'gus'], [STRIKES[1], 'thunder', 'edie'], [STRIKES[1] + 3, 'clatter', 'gus'], [BREW[2] + 3, 'pop', 'edie'], [STRIKES[2], 'clatter', 'gus']],
    ships: [[PASS + 18, 'foghorn', 'gus'], [PASS + 42, 'foghorn', 'edie']],
    biscuit: [[16, 'boing', 'edie'], [DUNK[0], 'plop', 'edie'], [DUNK[2] - 2, 'splash', 'gus'], [129, 'bump', 'edie']],
    soup: [[13, 'buzz', 'edie'], [52, 'buzz', 'edie'], [DROWN, 'plop', 'edie'], [STROKE + 6, 'splash', 'edie']],
    kettle: [[22, 'clatter', 'gus'], [BOIL[0] + 6, 'kettle', 'edie'], [LID, 'pop', 'gus'], [LID + 24, 'clatter', 'gus']],
    ham: [[18, 'twinkle', 'edie'], [40, 'twinkle', 'edie'], [82, 'boing', 'edie'], [TAKES, 'ding', 'edie'], [TAKES + 11, 'bump', 'edie'], [118, 'twinkle', 'edie']],
    dish: [[HANDS, 'twinkle', null], [RUN, 'whoosh', 'gus'], [RUN + 10, 'coconuts', 'gus'], [124, 'clatter', null]],
  };
  for (const n in G.GAGS || {}) {
    const go = BUSINESS[n]; if (!go) continue;
    G.GAGS[n].act = (t, gap) => go(t, gap < 0 ? -1 : 1, Math.abs(gap));
    G.GAGS[n].cues = NOISES[n];
  }

  /* Go through a joke with nobody watching: G.rehearse(c, 'road'), or one of the big finishes by its own name.
     Inside G.ink.wanted this lists every picture it will need, so that they can be made
     beforehand and not on the punchline. */
  G.rehearse = (c, name) => {
    const g = (G.GAGS || {})[name], cast = g ? [[g.a, g.two], [g.a === 'edie' ? 'gus' : 'edie', g.one]] : [['gus', name]];
    for (const [id, guise] of cast) for (const face of [1, -1]) {
      const p = { id, guise, face };
      for (const mood of ['plain', 'laugh', 'shut'].concat(g ? [] : ['glad', 'shout', 'worry'])) G.guise(c, p, 0, 0, { mood });
      for (let beat = 0; g && beat < 140; beat += 2) G.guise(c, p, 0, 0, { beat, t: beat * 7 });
    }
  };
})(globalThis.G = globalThis.G || {});
