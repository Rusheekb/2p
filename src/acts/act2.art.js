/* act2.art.js: a house with the front off. Roses at the top, stripes on the landing, trellis in the hall,
   and the same chair, the same cat and the same notices wherever they will do the most harm. */
(function (G) {
  'use strict';
  const { P, PAL, STAGE: S } = G, { keep, bake, put } = G.ink, { clamp, lerp, ease, TAU, hash } = G.util, X = G.scenery;
  const F = S.floor, TOP = F - 256, MID = F - 128, A = G.art2 = {};
  const pic = (name, x, y, w, h, f, o) => keep('act2/' + name, () => bake(x, y, w, h, f, Object.assign({ seed: hash(name) % 997 }, o)));
  const clipped = (k, d, f) => { k.c.save(); k.trace(G.ink.outline(d)); k.c.clip(); f(); k.c.restore(); };
  const rope = (c, pts, w, tint) => { c.save(); c.lineCap = c.lineJoin = 'round'; for (const [q, s] of [[w + 1.8, PAL.ink], [w, tint || PAL.sand]]) { c.lineWidth = q; c.strokeStyle = s; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } c.restore(); };

  /* ---- what the house is papered with ---- */
  const wall = {
    roses(k, x, y, w, h) {
      k.shape(P.rect(x, y, w, h), { tint: '#f1e0bf', w: 0, blots: 14 });
      clipped(k, P.rect(x, y, w, h), () => { for (let i = 0; i * 25 < w + 25; i++) { const xx = x + i * 25; k.line(`M${xx} ${y}V${y + h}`, 0.6, { even: true, color: 'sienna', alpha: 0.6 }); k.line(`M${xx + 3} ${y}V${y + h}`, 0.5, { even: true, color: 'sienna', alpha: 0.45 }); for (let yy = y + 9 + (i % 2) * 14; yy < y + h; yy += 28) { k.solid(P.oval(xx + 10, yy + 4, 4, 1.7, 0.6), 'sap'); k.solid(P.oval(xx + 18.4, yy + 4, 4, 1.7, -0.6), 'sap'); k.solid(P.circle(xx + 14, yy, 3.7), 'carmine', 0.8); k.line(P.arc(xx + 14, yy, 1.9, 0.1, 0.8), 0.7); } } });
    },
    stripes(k, x, y, w, h) {
      k.shape(P.rect(x, y, w, h), { tint: '#c9dfde', w: 0, blots: 14 });
      clipped(k, P.rect(x, y, w, h), () => { for (let i = 0; i * 22 < w + 22; i++) { const xx = x + i * 22; k.solid(P.rect(xx, y, 10, h), '#eef3e8'); for (const q of [0, 10]) k.line(`M${xx + q} ${y}V${y + h}`, 0.6, { even: true, color: 'prussian', alpha: 0.6 }); for (let yy = y + 8 + (i % 2) * 8; yy < y + h; yy += 16) k.solid(P.star(xx + 16, yy, 2, 0.9, 4), 'prussian', 0.5); } });
    },
    trellis(k, x, y, w, h) {
      k.shape(P.rect(x, y, w, h), { tint: '#e6e5bb', w: 0, blots: 14 });
      clipped(k, P.rect(x, y, w, h), () => { const g = 26; for (let i = -Math.ceil(h / g); i * g < w + g; i++) for (const s of [0, 1]) k.line(s ? `M${x + i * g} ${y}L${x + i * g + h} ${y + h}` : `M${x + i * g + h} ${y}L${x + i * g} ${y + h}`, 0.7, { even: true, color: 'emerald', alpha: 0.42 }); for (let r = 0, yy = y; yy < y + h + g; yy += g / 2, r++) for (let xx = x + (r % 2) * (g / 2); xx < x + w + g; xx += g) { k.solid(P.oval(xx - 2.6, yy, 3, 1.4, 0.5), 'sap', 0.9); k.solid(P.oval(xx + 2.6, yy, 3, 1.4, -0.5), 'emerald', 0.5); } });
    },
    damask(k, x, y, w, h) {
      k.shape(P.rect(x, y, w, h), { tint: '#d89a90', w: 0, blots: 14 });
      clipped(k, P.rect(x, y, w, h), () => { for (let i = 0; i * 34 < w + 34; i++) { const xx = x + i * 34; k.solid(P.rect(xx, y, 17, h), '#e6b3a7'); for (const q of [0, 17]) k.line(`M${xx + q} ${y}V${y + h}`, 0.6, { even: true, color: 'wine', alpha: 0.5 }); for (let yy = y + 12; yy < y + h; yy += 24) { k.line(`M${xx + 25.5} ${yy + 8}V${yy - 2}Q${xx + 20} ${yy - 4} ${xx + 21} ${yy + 3}M${xx + 25.5} ${yy - 2}Q${xx + 31} ${yy - 4} ${xx + 30} ${yy + 3}`, 0.8, { color: 'wine', alpha: 0.6 }); k.solid(P.circle(xx + 25.5, yy - 5, 1.6), 'wine', 0.5); } } });
    },
    tiles(k, x, y, w, h) {
      k.shape(P.rect(x, y, w, h), { tint: '#e9ece6', w: 0, blots: 14 });
      clipped(k, P.rect(x, y, w, h), () => { const g = 13; for (let yy = y; yy < y + h; yy += g) k.line(`M${x} ${yy}H${x + w}`, 0.6, { even: true, alpha: 0.55 }); for (let xx = x; xx < x + w; xx += g) k.line(`M${xx} ${y}V${y + h}`, 0.6, { even: true, alpha: 0.55 }); for (let r = 0, yy = y; yy < y + h; yy += g, r++) for (let xx = x + (r % 4) * g; xx < x + w; xx += g * 4) k.solid(P.star(xx + g / 2, yy + g / 2, 4, 1.4, 4), 'prussian', 0.42); });
    },
    brick(k, x, y, w, h, tint) {
      k.shape(P.rect(x, y, w, h), { tint: tint || '#b98468', w: 0, blots: 14 });
      clipped(k, P.rect(x, y, w, h), () => { for (let yy = y, q = 0; yy < y + h; yy += 9, q++) { k.line(`M${x} ${yy}H${x + w}`, 0.6, { even: true, alpha: 0.6 }); for (let xx = x + (q % 2) * 10; xx < x + w; xx += 20) k.line(`M${xx} ${yy}V${yy + 9}`, 0.6, { even: true, alpha: 0.6 }); } });
    },
  };
  /* panelling with a rail along the top, standing on the floor at y */
  function dado(k, x, y, w, h, tint) { k.shape(P.rect(x, y - h, w, h), { tint: tint || '#b98a62', tone: 'b', dark: 0.5, gap: 2.8, hw: 0.6, angle: 0, w: 0.9 }); for (let xx = x + 5; xx < x + w - 14; xx += 27) k.line(P.rect(xx, y - h + 6, 20, h - 14, 1), 0.7); k.shape(P.rect(x, y - h - 3, w, 5), { tint: 'sand', w: 0.9 }); k.shape(P.rect(x, y - 5, w, 5), { tint: 'umber', w: 0.8 }); }
  /* where the saw went through */
  function cut(k, x, y, w, h) { k.shape(P.rect(x, y, w, h), { tint: 'rose', w: 1.2 }); k.hatch(P.rect(x, y, w, h), { tone: () => 0.8, gap: 3.4, w: 0.9, angle: 0.125 }); }
  function notice(k, x, y, w, lines, o) {
    o = Object.assign({ size: 7.6, tint: 'card', turn: 0 }, o); const h = lines.length * o.size * 1.18 + 8;
    k.at(x, y, () => { k.shape(P.rect(-w / 2, 0, w, h), { tint: o.tint, w: 1 }); lines.forEach((t, i) => { k.c.font = G.font(o.size, 'fat'); k.text(t, 0, 4 + (i + 0.86) * o.size * 1.18, o.size, { font: 'fat', sx: Math.min(1, (w - 8) / k.c.measureText(t).width) }); }); for (const q of [-1, 1]) k.solid(P.circle(q * (w / 2 - 3), 3, 1), 'ink'); }, 0, o.turn);
  }
  function framed(k, x, y, w, h, tint, f, cord) { if (cord !== false) k.line(`M${x - w * 0.3} ${y - h / 2 - 4}L${x} ${y - h / 2 - 18}L${x + w * 0.3} ${y - h / 2 - 4}`, 0.8); k.shape(P.rect(x - w / 2 - 5, y - h / 2 - 5, w + 10, h + 10), { tint: 'honey', tone: 'br', gap: 1.8, hw: 0.7, w: 1.2 }); k.shape(P.rect(x - w / 2, y - h / 2, w, h), { tint, w: 0.9 }); clipped(k, P.rect(x - w / 2, y - h / 2, w, h), () => k.at(x, y, f)); }
  /* The late Mr Pickles, who is on every floor and approves of none of it. */
  function pickles(k, x, y, s, plate) {
    framed(k, x, y, 46 * s, 58 * s, '#a9b79a', () => { k.c.scale(s, s); k.shape('M-22 32Q-20 13 -8 10H8Q20 13 22 32Z', { tint: 'night', tone: 'r', gap: 2, hw: 0.7, w: 1.1 }); k.shape('M-6 9L0 17L6 9L4 6H-4Z', { tint: 'card', w: 0.8 }); k.shape('M-10.5 -14Q-11.5 9 0 11Q11.5 9 10.5 -14Z', { tint: 'flesh', tone: 'r', dark: 0.7, gap: 2, hw: 0.6, w: 1.1 }); k.shape('M-12 -12Q-13 -24 0 -24Q13 -24 12 -12Q8 -19 0 -19Q-8 -19 -12 -12Z', { tint: 'slate', w: 1 }); k.shape('M-12 -6Q-18 8 -9 10Q-8 0 -8 -4ZM12 -6Q18 8 9 10Q8 0 8 -4Z', { tint: 'slate', w: 0.8 }); k.line('M-7 -10L-1.6 -7.4M7 -10L1.6 -7.4', 1.5); for (const q of [-4, 4]) k.solid(P.circle(q, -5, 1), 'ink'); k.line('M-5 4Q0 0.6 5 4', 1.2); });
    if (plate) { const lines = plate === true ? ['THE LATE', 'MR PICKLES'] : plate; k.shape(P.rect(x - 24 * s, y + 38 * s, 48 * s, lines.length * 7 * s + 3), { tint: 'straw', w: 0.8 }); lines.forEach((t, i) => k.text(t, x, y + (43.6 + i * 7) * s + 1, 6 * s, { font: 'fat', sx: 0.84 })); }
  }
  function door(k, x, y, no, o) { o = Object.assign({ w: 40, h: 88, tint: '#9c6a48' }, o); k.shape(P.rect(x - o.w / 2 - 4, y - o.h - 4, o.w + 8, o.h + 4), { tint: 'sand', w: 1 }); k.shape(P.rect(x - o.w / 2, y - o.h, o.w, o.h), { tint: o.tint, tone: 'r', dark: 0.6, gap: 2.4, hw: 0.7, w: 1.1 }); for (const [yy, hh] of [[y - o.h + 8, o.h * 0.4], [y - o.h * 0.44, o.h * 0.34]]) for (const q of [-1, 1]) k.line(P.rect(x + (q < 0 ? -o.w / 2 + 5 : 3), yy, o.w / 2 - 8, hh), 0.8); k.solid(P.circle(x + o.w / 2 - 5, y - o.h * 0.47, 2), 'gamboge'); if (no) { k.shape(P.oval(x, y - o.h + 5 + o.h * 0.2, 6.4, 5), { tint: 'card', w: 0.8 }); k.text(no, x, y - o.h + 8 + o.h * 0.2, 8, { font: 'fat' }); } }
  function boots(k, x, y) { for (const q of [-6, 5]) k.shape(`M${x + q - 3} ${y - 13}H${x + q + 3}V${y - 6}Q${x + q + 9} ${y - 5} ${x + q + 8} ${y}H${x + q - 4}Z`, { tint: 'night', w: 0.9 }); }
  function gasLamp(k, x, y) { k.line(`M${x} ${y + 26}V${y + 10}`, 2.2, { even: true }); k.shape(P.oval(x, y + 26, 4, 6), { tint: 'honey', w: 0.9 }); k.shape(P.rect(x - 4, y + 7, 8, 4, 1), { tint: 'honey', w: 0.9 }); k.shape(`M${x - 5} ${y + 7}Q${x - 12} ${y - 2} ${x - 7} ${y - 13}Q${x} ${y - 16} ${x + 7} ${y - 13}Q${x + 12} ${y - 2} ${x + 5} ${y + 7}Z`, { tint: 'straw', w: 1.1 }); k.shape(`M${x - 2.6} ${y + 5}Q${x - 4} ${y - 2} ${x} ${y - 8}Q${x + 4} ${y - 2} ${x + 2.6} ${y + 5}Z`, { tint: 'card', w: 0.7 }); }
  /* between one floor and the ceiling below it: dark, dust, and a lost collar stud */
  function hollow(k, x, y, w) { k.shape(P.rect(x, y, w, 12), { tint: '#3b2a22', w: 0.8 }); for (let xx = x + 12; xx < x + w; xx += 31) k.shape(P.rect(xx, y + 1, 7, 10), { tint: 'umber', w: 0.7 }); }
  function boardSkirt(k, x, y, w) { k.shape(P.rect(x, y - 7, w, 7), { tint: '#c79a6d', w: 0.9 }); }

  /* ---- the cat ----  asleep, awake, or not here at all */
  A.cat = (r, o) => {
    const c = r.c;
    if (o.hid) {                                       // nobody here but us lamps
      put(c, pic('cat/lamp', -18, -48, 40, 50, k => { k.line('M8 -3Q20 -1 17 -13Q14 -20 18 -25', 7, { even: true }); k.line('M8 -3Q20 -1 17 -13Q14 -20 18 -25', 4.6, { even: true, color: 'honey' }); k.shape('M-9 0Q-13 -18 -4 -26H4Q13 -18 10 0Z', { tint: 'honey', tone: 'r', gap: 1.9, hw: 0.8, w: 1.4 }); for (const y of [-15, -10, -5]) k.line(`M11 ${y}Q6 ${y + 1} 4 ${y - 2}`, 1.3); for (const q of [-1, 1]) k.line(`M${q * 4} -22.4L${q * 15} -23M${q * 4} -21L${q * 14} -19`, 0.7); k.shape('M-14 -24L-8 -45H8L14 -24Q0 -21 -14 -24Z', { tint: 'crimson', tone: 'r', gap: 1.8, hw: 0.8, w: 1.4 }); k.line('M-13.4 -26Q0 -23 13.4 -26', 1.2, { color: 'straw' }); }, { card: 1.3 }), o.den[0], o.den[1], { turn: Math.sin(r.t * 0.02) * 0.03 }); return;
    }
    if (o.up > 0) {
      const near = r.world.gus.away ? r.world.edie : r.world.gus, look = clamp((near.cx - o.x) / 160, -1, 1) * 1.5, jump = o.up > 100 ? Math.sin((110 - o.up) / 10 * Math.PI) * 9 : 0;
      put(c, pic('cat/up', -18, -44, 40, 46, k => { k.shape('M8 -2Q20 0 17 -12Q15 -20 19 -24', { card: false, w: 0 }); k.line('M10 -3Q21 -1 17 -13Q14 -21 19 -26', 7, { even: true }); k.line('M10 -3Q21 -1 17 -13Q14 -21 19 -26', 4.6, { even: true, color: 'honey' }); k.shape('M-9 0Q-13 -18 -4 -24H4Q14 -16 11 0Z', { tint: 'honey', tone: 'r', gap: 1.9, hw: 0.8, w: 1.4 }); for (const y of [-18, -13, -8]) k.line(`M12 ${y}Q6 ${y + 1} 4 ${y - 2}`, 1.3); k.shape('M-12 -30L-13 -42L-5 -37H4L12 -42L11 -30Q10 -20 -0.6 -20Q-11 -20 -12 -30Z', { tint: 'honey', w: 1.4 }); k.line('M-4 -37V-33M0 -37.4V-34M4 -37V-33', 1.2); for (const q of [-5, 5]) k.shape(P.circle(q, -29, 3.8), { tint: 'straw', w: 1 }); k.shape('M-1.6 -25.4H1.6L0 -23.4Z', { tint: 'blush', w: 0.7 }); for (const q of [-1, 1]) k.line(`M${q * 5} -24L${q * 14} -25.6M${q * 5} -23L${q * 14} -22`, 0.6); k.shape('M-8 0Q-9 -9 -4 -9Q0 -9 0 0Z', { tint: 'honey', w: 1 }); }, { card: 1.3 }), o.x, o.y - Math.max(0, jump));
      c.fillStyle = PAL.ink; for (const e of [-5, 5]) c.fillRect(o.x + e - 0.8 + look, o.y - 32 - Math.max(0, jump), 1.6, 6); return;
    }
    put(c, pic('cat/asleep', -24, -20, 48, 22, k => { k.shape('M-20 0Q-24 -14 -8 -16Q12 -19 19 -9Q23 0 16 0Z', { tint: 'honey', tone: 'b', gap: 1.9, hw: 0.8, w: 1.4 }); for (const x of [-4, 2, 8, 14]) k.line(`M${x} -17Q${x + 3} -11 ${x + 1} -7`, 1.3); k.shape('M-19 -3L-21 -14L-14 -11H-8L-3 -14L-3 -4Q-4 1 -11 1Q-18 1 -19 -3Z', { tint: 'honey', w: 1.3 }); k.line('M-16.4 -5.6Q-14.6 -4 -12.8 -5.6M-9 -5.6Q-7.2 -4 -5.4 -5.6', 1); k.shape('M20 -4Q18 3 2 1.4Q-4 0.6 0 -2.4Q10 0 17 -5Z', { tint: 'honey', w: 1 }); }, { card: 1.2 }), o.x, o.y, { sy: 1 + Math.sin(r.t * 0.045) * 0.035 });
  };

  /* ---- doors with somebody behind them ---- */
  const curlers = (c, x, y, s) => { c.beginPath(); c.moveTo(x - 24 * s, y + 46 * s); c.quadraticCurveTo(x - 23 * s, y + 20 * s, x - 6 * s, y + 17 * s); c.lineTo(x + 6 * s, y + 17 * s); c.quadraticCurveTo(x + 23 * s, y + 20 * s, x + 24 * s, y + 46 * s); c.closePath(); c.fill(); c.beginPath(); c.ellipse(x, y + 4 * s, 11.6 * s, 14 * s, 0, 0, TAU); c.fill(); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.ellipse(x + (j - 1) * 9.4 * s, y - (5 + i * 6.6) * s, 5.4 * s, 3.5 * s, 0, 0, TAU); c.fill(); } };
  A.pane = (r, o) => {
    const c = r.c, small = o.y < 300, h = small ? 84 : 96, w = 44, shake = o.rattle > 0 ? Math.sin(r.t * 2.4) * 1.4 : 0, x = o.x + shake, n = o.near || 0;
    put(c, pic(`pane/${small}`, -w / 2 - 6, -h - 6, w + 12, h + 6, k => { k.shape(P.rect(-w / 2 - 5, -h - 5, w + 10, h + 5), { tint: 'sand', tone: 'br', dark: 0.5, gap: 2, hw: 0.7, w: 1.2 }); k.shape(P.rect(-w / 2, -h, w, h), { tint: 'bottle', tone: 'r', gap: 2, hw: 0.8, w: 1.4 }); k.shape(P.rect(-w / 2 + 5, -h + 6, w - 10, h * 0.52), { tint: 'night', w: 1.1 }); k.line(P.rect(-w / 2 + 6, -h * 0.34, w - 12, h * 0.26), 0.9); k.shape(P.circle(w / 2 - 6, -h * 0.38, 2.6), { tint: 'gamboge', w: 0.8 }); if (!small) { k.shape(P.rect(-17, -h * 0.33, 34, 10), { tint: 'card', w: 0.8 }); k.text('PRIVATE', 0, -h * 0.33 + 7.6, 7, { font: 'fat', sx: 0.86 }); } }), x, o.y);
    if (n <= 0.01) return; const gx = x - w / 2 + 5, gy = o.y - h + 6, gw = w - 10, gh = h * 0.52;
    c.save(); c.beginPath(); c.rect(gx, gy, gw, gh); c.clip(); c.globalAlpha = n; const g = c.createRadialGradient(x, gy + gh * 0.4, 4, x, gy + gh * 0.4, 44); g.addColorStop(0, '#ffeeb0'); g.addColorStop(1, '#e8b553'); c.fillStyle = g; c.fillRect(gx, gy, gw, gh);
    c.globalAlpha = n * 0.86; c.fillStyle = '#3a2a22'; curlers(c, x + lerp(16, 0, n) + Math.sin(r.t * 0.05) * 1.2, gy + gh * 0.62, 0.72); c.globalAlpha = n * 0.28; c.strokeStyle = '#fff'; c.lineWidth = 0.7; for (let i = -4; i < 9; i++) { c.beginPath(); c.moveTo(gx + i * 7, gy + gh); c.lineTo(gx + i * 7 + 18, gy); c.stroke(); } c.restore();
    c.save(); c.strokeStyle = PAL.ink; c.lineWidth = 1.2; c.strokeRect(gx, gy, gw, gh); c.restore();
  };

  /* ---- stairs, put away at ten ---- */
  const flight = (dx, dy) => pic(`flight/${dx}/${dy}`, -Math.abs(dx) / 2 - 8, -Math.abs(dy) / 2 - 40, Math.abs(dx) + 16, Math.abs(dy) + 62, k => {
    const n = Math.round(Math.abs(dy) / 8.4), w = Math.abs(dx), h = Math.abs(dy), down = dy > 0, X_ = t => -w / 2 + w * t, Y = t => (down ? -h / 2 + h * t : h / 2 - h * t);
    for (let i = 0; i <= n; i += 2) { const t = clamp(i / n, 0.012, 0.988); k.shape(P.rect(X_(t) - 1.7, Y(t) - 31, 3.4, 33), { tint: 'card', tone: 'r', gap: 1.4, hw: 0.7, w: 0.9 }); }
    k.shape(P.poly([X_(0) - 5, Y(0) - 35], [X_(1) + 5, Y(1) - 35], [X_(1) + 5, Y(1) - 30], [X_(0) - 5, Y(0) - 30]), { tint: 'sienna', tone: 'b', gap: 1.5, hw: 0.8, w: 1.3 });
    const u = 16 / h; k.shape(down ? P.poly([X_(0) - 3, Y(0) + 1], [X_(1) + 3, Y(1)], [X_(1 - u), Y(1)], [X_(0) - 3, Y(0) + 16]) : P.poly([X_(0) - 3, Y(0)], [X_(1) + 3, Y(1) + 1], [X_(1) + 3, Y(1) + 16], [X_(u), Y(0)]), { tint: 'umber', tone: 'b', gap: 2, hw: 0.9, w: 1.5 });
    for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, y = down ? Y(t0) + 4 : Y(t1) + 4, x0 = X_(t0), x1 = X_(t1); k.shape(P.poly([x0, y], [x1, y], down ? [x1, y + 9] : [x1, y], down ? [x1, y + 9] : [x0, y + 9]), { tint: 'sienna', w: 0.7 }); k.shape(P.rect(x0 - 1.4, y - 3.4, x1 - x0 + 2.8, 3.6), { tint: 'sand', w: 0.9 }); k.solid(P.rect(x0 + 1.4, y - 3, x1 - x0 - 2.8, 2.2), 'crimson', 0.72); }
    for (const t of [0, 1]) { k.shape(P.rect(X_(t) - 4, Y(t) - 40, 8, 44, 1), { tint: 'sienna', tone: 'r', gap: 1.6, hw: 0.8, w: 1.3 }); k.shape(P.circle(X_(t), Y(t) - 40, 4.6), { tint: 'honey', tone: 'round', gap: 1.3, hw: 0.7, w: 1.1 }); }
  });
  A.stairs = (r, o) => {
    const c = r.c, dx = o.x1 - o.x0, dy = o.y1 - o.y0, L = Math.hypot(dx, dy), a = Math.atan2(dy, dx), e = o.at, cx = (o.x0 + o.x1) / 2, cy = lerp(o.top, (o.y0 + o.y1) / 2, e), top = o.ceil || S.y - 6, shake = e >= 1 && o.t < 24 ? Math.sin(o.t * 1.4) * (24 - o.t) * 0.1 : e > 0 && e < 1 ? Math.sin(r.t * 0.5) * 1.2 : Math.sin(r.t * 0.02) * 0.8;
    const turn = lerp(-a, 0, ease.inOut(e)), t = a + turn;
    for (const s of [-1, 1]) { const x = cx + Math.cos(t) * L * 0.44 * s, y = cy + Math.sin(t) * L * 0.44 * s; rope(c, [[x, top], [x, y - 30]], 1.6); }
    put(c, flight(Math.round(dx), Math.round(dy)), cx, cy + shake, { turn });
  };
  const pulley = () => pic('pulley', -7, -9, 14, 17, k => { k.shape(P.rect(-2, -8, 4, 8), { tint: 'iron', w: 0.9 }); k.shape(P.circle(0, 1, 5.4), { tint: 'honey', tone: 'round', gap: 1.3, hw: 0.7, w: 1.1 }); k.solid(P.circle(0, 1, 1.4), 'ink'); }, { card: 1 });
  /* The bolt that lets them down. It is the only new brass in the house. */
  A.bolt = (r, o) => {
    const c = r.c, x = o.x + o.w / 2, y = o.y + o.h / 2, u = o.done ? ease.back(1 - o.throwT / 20) : 0;
    if (o.up) { rope(c, [[x, y - 14], [x, o.up], [o.to, o.up]], 1.6); put(c, pulley(), x, o.up); }
    if (!o.done) { const p = 0.5 + 0.5 * Math.sin(r.t * 0.09), g = c.createRadialGradient(x, y, 4, x, y, 42); g.addColorStop(0, `rgba(255,222,130,${0.5 + 0.25 * p})`); g.addColorStop(1, 'rgba(255,222,130,0)'); c.fillStyle = g; c.fillRect(x - 44, y - 44, 88, 88); }
    put(c, pic('bolt/plate', -13, -19, 26, 38, k => { k.shape(P.rect(-12, -18, 24, 36, 3), { tint: 'iron', tone: 'br', gap: 1.7, hw: 0.9, w: 1.5 }); for (const [a, b] of [[-8.4, -14.4], [8.4, -14.4], [-8.4, 14.4], [8.4, 14.4]]) k.shape(P.circle(a, b, 1.4), { tint: 'pearl', w: 0.5 }); for (const yy of [-12, 8]) k.shape(P.rect(-6.4, yy, 12.8, 4.4, 1), { tint: 'pearl', w: 0.9 }); }), x, y);
    put(c, pic('bolt/bar', -9, -22, 20, 34, k => { k.shape(P.rect(-3, -21, 6, 31, 2), { tint: 'straw', tone: 'r', gap: 1.2, hw: 0.7, w: 1.2 }); k.shape('M2 -4H9V1H2Z', { tint: 'crimson', w: 1 }); k.shape(P.circle(8, -1.6, 3.4), { tint: 'crimson', tone: 'round', gap: 1.1, hw: 0.7, w: 1.1 }); }, { card: 1 }), x, y + lerp(-4, 9, u));
    /* one of its two nails comes out when the bolt goes, so that it does not hang behind anybody's hat for the rest of the scene */
    const drop = o.done ? ease.back(1 - o.throwT / 20) * -Math.PI / 2 + Math.sin(r.t * 0.04) * 0.05 : 0; c.save(); c.translate(x + 23, y - 34); c.rotate(drop);
    put(c, pic('bolt/label', -27, -12, 54, 16, k => { k.shape(P.rect(-26, -11, 52, 14, 2), { tint: 'card', w: 1.2 }); k.text('STAIRS', 0, 0, 10, { font: 'fat', sx: 0.9 }); }), -23, 7); c.restore();
  };

  /* ---- something wooden giving notice ---- */
  A.boards = (r, o) => {
    const s = o.solid, c = r.c, x0 = s.x, x1 = s.x + s.w, y = s.y;
    if (s.on) { const n = 3 - s.thin, p = r.world.on(s)[0]; c.save(); c.strokeStyle = PAL.ink; c.lineCap = 'round'; for (let i = 0; i < 2 + n * 4; i++) { const x = x0 + ((i * 37 + 13) % (s.w - 12)) + 6; c.lineWidth = 0.8 + n * 0.5; c.beginPath(); c.moveTo(x, y + 0.5); c.lineTo(x + ((i % 3) - 1) * 4, y + 6); c.lineTo(x + ((i % 2) * 2 - 1) * 4, y + 12); c.stroke(); } if (p && p.id === 'gus' && Math.sin(r.t * 0.5) > 0.2) { c.lineWidth = 1; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(p.cx + q * 24, y + 15); c.lineTo(p.cx + q * 27, y + 20); c.stroke(); } } c.restore(); return; }
    for (const [x, f] of [[x0, 1], [x1, -1]]) put(c, pic('stub', -1, -2, 20, 22, k => { k.shape('M0 0H13L8 3L16 5.4L7 7.4L11 12H0Z', { tint: 'honey', tone: 'b', gap: 1.5, hw: 0.8, w: 1.2 }); k.shape('M3 11L6 20L8 11Z', { tint: 'honey', w: 0.9 }); }, { card: 1 }), x, y, { sx: f });
  };

  /* On the top floor there is no room over anybody's hat, so a voice goes beside it, and here is the tail to go with it. */
  const size = n => { const r = G.game && G.game.view; if (!r) return [160, 34]; const o = G.props.layout(r.c, n.text, (n.big ? 21 : 15.6) * r.textScale, n.big ? 330 : 236); return [o.w + 24, o.h + 14]; };
  const seen = p => !p.away && !p.shape && !p.unseen && !p.guise, HIGH = S.y + 42;
  const squeezed = (d, n) => { const p = d.world[n.who]; return seen(p) && (n.who === 'gus' ? p.y < 104 : p.y < 98 || HIGH + size(n)[1] > p.y + 10 || (p.y < 150 && seen(p.mate) && p.mate.y < 104)); };
  A.beside = (d, who, side) => {
    const p = d.world[who], q = p.mate, n = d.lines.find(l => l.who === who); if (!n || n.big || !squeezed(d, n)) return null;
    /* The view will not have it across the other one's face, so go past. His words can go over her head; hers cannot go over his. */
    const [w, h] = size(n), gap = who === 'gus' ? 27 : 20, hits = (x0, x1) => seen(q) && HIGH + h > q.y - 3 && HIGH < q.y + 32 && x1 > q.cx - 18 && x0 < q.cx + 18, crosses = (s, g) => hits(p.cx + (s > 0 ? g : -g - w), p.cx + (s > 0 ? g + w : -g));
    const mid = clamp(p.cx, S.x + w / 2 + 6, S.r - w / 2 - 6); if (p.y >= 98 && HIGH + h <= p.y + 10 && !hits(mid - w / 2, mid + w / 2)) return null;      // she is short: over her own hat will do
    if (who === 'edie' && seen(q) && q.y < 104) side = p.cx >= q.cx ? 1 : -1;
    for (const s of [side, -side]) { const g = crosses(s, gap) ? Math.max(gap, (q.cx - p.cx) * s + 20) : gap; if (g < gap + (who === 'gus' ? 120 : 12) && (s > 0 ? p.cx + g + w + 7 <= S.r : p.cx - g - w - 7 >= S.x)) return { x: p.cx + s * (w / 2 + g), y: 96 }; }
    if (who === 'edie' && seen(q) && q.y < 104) { n.up = -13; return { x: p.cx - side * (w / 2 + gap), y: q.y + 48 + h }; }           // and failing that, under his chin
    return { x: p.cx + side * (w / 2 + gap), y: 96 };
  };
  A.aside = (d, n) => { const q = n.left || G.game.view.pos(d.world[n.who]), [w] = size(n), y = n.left ? q.y : q.y - d.world[n.who].h; return { x: q.x + (q.x - w - 30 < S.x ? 1 : -1) * (w / 2 + 22), y: y + 25 }; };
  const spur = (c, ex, y, tx, ty, left, k) => { c.save(); c.globalAlpha = k; c.lineJoin = 'round'; const path = () => { c.beginPath(); c.moveTo(ex, y - 6); c.quadraticCurveTo((ex + tx) / 2, y, tx, ty); c.quadraticCurveTo((ex + tx) / 2, y + 6, ex, y + 5); }; path(); c.strokeStyle = PAL.card; c.lineWidth = 4.4; c.stroke(); c.fillStyle = PAL.card; c.fill(); path(); c.strokeStyle = PAL.ink; c.lineWidth = 1.5; c.stroke(); c.fillStyle = PAL.card; c.fillRect(left ? ex + 2.2 : ex - 7, y - 5, 4.8, 9.4); c.restore(); }, fades = n => clamp(n.t / 7, 0, 1) * clamp((n.life - n.t) / 7, 0, 1);
  A.tail = (r, d) => {
    const v = d.voices.landlady, m = v && v.door && d.lines.find(l => l.who === 'landlady' && !l.at), mb = m && (r.boxes || []).find(q => q.who === 'landlady'); if (mb) spur(r.c, mb.x + mb.w - 1.4, mb.y + mb.h * 0.55, v.door, mb.y + mb.h * 0.8, false, fades(m));      // through a door
    for (const who of ['gus', 'edie']) {
      const p = d.world[who], n = d.lines.find(l => l.who === who), b = (r.boxes || []).find(q => q.who === who); if (!n || !b || (n.aside ? n.left : n.at || n.big || !squeezed(d, n))) continue;
      const c = r.c, q = r.pos(p), left = b.x > q.x; if (!left && b.x + b.w > q.x) continue;
      const ex = left ? b.x + 1.4 : b.x + b.w - 1.4, o = p.mate, past = who === 'gus' && seen(o) && (o.cx - q.x) * (left ? 1 : -1) > 0 && Math.abs(o.cx - q.x) < Math.abs(ex - q.x) + 12, y = Math.min(b.y + b.h * (n.aside ? 0.5 : 0.6), past ? o.y - 13 : S.H), tx = q.x + (left ? 1 : -1) * (who === 'gus' ? 15 : 12), ty = q.y - (who === 'gus' ? 55 : n.aside ? 34 : 29); if (Math.abs(ex - tx) > (past ? 136 : 40)) continue;
      spur(c, ex, y, tx, ty, left, fades(n));
    }
  };

  /* ---- 2.1 Attic Room ---- */
  const rooms1 = () => X.cloth('rooms1', (k, c) => {
    X.sky(k, c, [[0, '#3f5f78'], [0.6, '#b98f86'], [1, '#e7b48c']], S.y - 6, TOP + 20);
    for (const [x, y] of [[104, 82], [118, 102]]) k.solid(P.star(x, y, 3, 1.2, 4), 'card');
    /* the attic: a slope on the left, everything they own on a string */
    clipped(k, P.poly([96, 146], [172, 40], [870, 40], [870, TOP], [96, TOP]), () => { wall.roses(k, 90, 40, 780, 130); k.shape(P.poly([90, 156], [90, 146], [168, 38], [184, 38]), { tint: 'umber', tone: 'b', gap: 2, hw: 0.8, w: 1.2 }); boardSkirt(k, 90, TOP, 780); }); hollow(k, 90, TOP, 780);
    for (let i = 0; i < 6; i++) k.shape(P.poly([88 + i * 14, 150 - i * 19.4], [100 + i * 14, 150 - i * 19.4], [108 + i * 14, 132 - i * 19.4], [94 + i * 14, 134 - i * 19.4]), { tint: 'slate', tone: 'r', gap: 2, hw: 0.7, w: 0.9 });
    X.windowPane(k, 520, 92, 56, 50, false, { curtain: false }); clipped(k, P.rect(520, 92, 56, 50), () => { X.sky(k, c, [[0, '#35546c'], [1, '#d59f86']], 92, 142); k.solid(P.circle(562, 104, 6), 'card'); for (const [x, h] of [[518, 20], [536, 28], [556, 17]]) { k.shape(P.poly([x, 144], [x, 142 - h], [x + 10, 134 - h], [x + 20, 142 - h], [x + 20, 144]), { tint: 'night', w: 0.8 }); k.shape(P.rect(x + 13, 130 - h, 4, 9), { tint: 'sienna', w: 0.6 }); } }); k.line('M548 92V142M520 117H576', 1.2, { even: true }); k.shape('M531 142L533 131H543L545 142Z', { tint: 'sienna', w: 0.9 }); k.line('M538 131Q537 122 531 119M538 131Q541 121 546 124', 1.1); k.solid(P.circle(530, 118, 2.4), 'blush');
    k.line('M352 88Q440 104 512 90M584 90Q680 106 776 88', 1.1); k.shape('M392 97H412L411 113L418 128H410L403 114L396 128H388L394 113Z', { tint: 'card', tone: 'r', dark: 0.5, gap: 2, hw: 0.6, w: 1 }); for (const x of [396, 402, 408]) k.solid(P.circle(x, 103, 0.7), 'ink'); k.shape('M440 98H448V110L456 114Q457 119 451 118L441 114Z', { tint: 'crimson', w: 1 }); k.solid(P.circle(445, 108, 1.7), 'flesh'); k.shape('M466 97H474V108L481 111Q482 116 476 115L467 112Z', { tint: 'crimson', w: 1 });
    for (let i = 0; i < 5; i++) k.shape(P.oval(622 + i * 13, 101 + Math.sin(i * 0.8) * 3, 6.6, 3.6, 0.5 - i * 0.2), { tint: 'sienna', tone: 'b', gap: 1.4, hw: 0.7, w: 0.9 }); k.shape('M700 98L714 96L716 106L708 102L698 108Z', { tint: 'night', w: 0.9 });
    notice(k, 650, 122, 92, ['NO COOKING', 'IN ROOMS']); notice(k, 744, 116, 50, ['NO', 'CATS'], { size: 9, turn: 0.04 });
    k.at(376, TOP, () => { k.line('M0 0L6 -56M22 0L16 -56', 1.6); k.shape(P.oval(11, -38, 13, 21), { tint: 'honey', w: 1.2 }); k.shape(P.oval(11, -38, 10, 18), { tint: '#dbe9e6', tone: 'br', dark: 0.5, gap: 2.4, hw: 0.6, w: 0.9 }); k.line('M5 -44L13 -52M7 -36L18 -48', 0.8); });
    k.at(124, TOP, () => { k.shape('M-12 0L-10 -26H12L14 0H10L9 -22H-7L-8 0Z', { tint: 'sienna', w: 1 }); k.shape('M-13 -26Q-11 -36 1 -36Q13 -36 15 -26Z', { tint: 'card', w: 1 }); k.shape('M-2 -36Q-8 -46 -3 -50H6Q11 -46 6 -36Z', { tint: 'sky', tone: 'r', gap: 1.6, hw: 0.7, w: 1 }); });
    /* the landing: numbered doors, and boots put out for somebody else to clean */
    wall.stripes(k, 90, TOP + 12, 350, 116); dado(k, 90, MID, 350, 28, '#8fa8a5'); door(k, 158, MID, '3'); door(k, 240, MID, '4'); boots(k, 194, MID); gasLamp(k, 112, 226); pickles(k, 292, 226, 0.72); notice(k, 348, 183, 62, ['STAIRS ARE', 'PUT AWAY', 'AT TEN'], { size: 9 });
    /* her parlour, under the landing: one chair, one fire, no cats */
    wall.damask(k, 90, MID + 12, 350, 116); dado(k, 90, F, 340, 26, '#8a5a44');
    k.at(164, F, () => { k.shape(P.rect(-46, -70, 92, 70), { tint: 'card', tone: 'br', dark: 0.5, gap: 2.4, hw: 0.7, w: 1.3 }); k.shape('M-26 0V-34Q-26 -50 0 -50Q26 -50 26 -34V0Z', { tint: 'ink', w: 1.2 }); k.shape('M-18 0Q-24 -14 -14 -20Q-12 -32 -2 -34Q0 -24 8 -28Q18 -18 16 0Z', { tint: 'honey', w: 1 }); k.shape('M-10 0Q-14 -10 -5 -16Q0 -20 4 -12Q12 -10 8 0Z', { tint: 'straw', w: 0.7 }); k.shape(P.rect(-52, -77, 104, 8), { tint: 'pearl', tone: 'b', gap: 1.6, hw: 0.7, w: 1.2 }); k.shape('M-9 -77V-92Q0 -101 9 -92V-77Z', { tint: 'sienna', w: 1 }); k.shape(P.circle(0, -87, 6), { tint: 'card', w: 0.9 }); k.line('M0 -87V-91M0 -87L3 -86', 0.9); for (const q of [-34, 34]) { k.shape(`M${q - 7} -77Q${q - 8} -88 ${q - 2} -90L${q - 5} -97H${q + 5}Q${q + 7} -90 ${q + 5} -77Z`, { tint: 'card', w: 0.9 }); k.solid(P.circle(q + 1, -93, 0.9), 'ink'); } });
    k.at(300, F, () => rocker(k)); k.at(372, F, () => { k.shape('M-16 -34H16V-30H-16Z', { tint: 'sienna', w: 1 }); k.line('M-11 -30L-14 0M11 -30L14 0', 1.6); k.shape('M-3 -34V-46H3V-34Z', { tint: 'honey', w: 0.9 }); k.shape('M-13 -46L-7 -63H7L13 -46Z', { tint: 'crimson', tone: 'r', gap: 1.7, hw: 0.7, w: 1 }); }); k.at(232, F, () => { k.shape('M-13 0L-15 -15H15L13 0Z', { tint: 'sand', w: 1 }); for (const [x, y, t] of [[-7, -17, 'carmine'], [2, -20, 'sky'], [9, -16, 'sap']]) { k.shape(P.circle(x, y, 6.4), { tint: t, w: 1 }); k.line(P.arc(x, y, 4, 0.05, 0.5), 0.7); } });
    framed(k, 300, MID + 34, 54, 26, 'card', () => k.text('NO FUN', 0, 4, 11, { font: 'fat', sx: 0.9 })); cut(k, 428, MID + 12, 12, 116);
    /* the hall, two floors high */
    wall.trellis(k, 440, TOP + 12, 430, F - TOP - 12); dado(k, 440, F, 430, 42); pickles(k, 566, 268, 1, true); gasLamp(k, 664, 286); notice(k, 740, 222, 92, ['WIPE YOUR FEET', 'AND YOUR HANDS']); k.at(846, F - 96, () => { k.line('M-10 0H12M-8 0V8M1 0V8M10 0V8', 1.8); k.line('M-8 8Q-10 50 -8 84', 2.4); k.shape('M-13 26Q-8 12 -3 26L-6 80H-10Z', { tint: 'night', w: 1 }); k.shape('M4 6Q14 4 13 16L10 50H1Z', { tint: 'sap', tone: 'r', gap: 2, hw: 0.7, w: 1 }); });
    k.shape(P.rect(440, TOP + 12, 430, 5), { tint: 'card', w: 0.8 });
  }, { haze: 0.24 });
  /* Her chair. She is not always in it. */
  function rocker(k) { k.line('M-34 -2Q0 6 36 -5', 4.2, { even: true }); k.line('M-34 -2Q0 6 36 -5', 2, { even: true, color: 'sienna' }); for (const [a, b] of [[-20, -30], [18, -28]]) k.shape(`M${a - 2} -1H${a + 2}V${b}H${a - 2}Z`, { tint: 'sienna', w: 1 }); k.shape('M16 -28L26 -84Q28 -90 22 -90Q18 -90 16 -84L8 -34Z', { tint: 'sienna', tone: 'r', gap: 1.8, hw: 0.8, w: 1.2 }); for (const y of [-78, -68, -58, -48]) k.line(`M${15 + (y + 78) * -0.16} ${y}L${24 + (y + 78) * -0.16} ${y + 1}`, 1.2); k.shape('M-24 -36Q0 -40 22 -34V-28H-24Z', { tint: 'rose', tone: 'b', gap: 1.6, hw: 0.7, w: 1.1 }); k.line('M-22 -52H14M-20 -52V-34', 3); k.line('M-22 -52H14M-20 -52V-34', 1.4, { color: 'sand' }); }
  G.SETS.rooms1 = { cloth: rooms1 };

  A.bed = (r, o) => {
    const c = r.c, bent = o.fall > 0, wob = bent ? Math.sin(o.fall * 0.5) * Math.exp(-o.fall * 0.06) * 0.06 : 0;
    put(c, pic(`bed/${bent}`, -58, -52, 116, 54, k => {
      const leg = q => (bent ? `M${q * 41} -14L${q * 55} 0H${q * 51}L${q * 38} -12Z` : `M${q * 42 - 2} 0V-14H${q * 42 + 2}V0Z`); for (const q of [-1, 1]) k.shape(leg(q), { tint: 'iron', w: 1.1 });
      for (const [q, h] of [[-1, 50], [1, 36]]) { const x = q * 44; k.line(`M${x} -10V${-h + 6}`, 4.4, { even: true }); k.line(`M${x} -10V${-h + 6}`, 2.2, { even: true, color: 'pearl' }); k.shape(P.circle(x, -h + 3, 4), { tint: 'straw', tone: 'round', gap: 1.2, hw: 0.7, w: 1.1 }); }
      k.shape('M-42 -14V-26Q0 -30 42 -25V-12Q0 -9 -42 -14Z', { tint: 'card', w: 1.1 }); k.shape('M-41 -26Q-42 -38 -28 -37Q-16 -37 -17 -27Q-28 -24 -41 -26Z', { tint: 'card', tone: 'b', gap: 1.8, hw: 0.7, w: 1.2 });
      const q = 'M-18 -29Q10 -36 42 -27V-9Q20 -5 -16 -10Z'; k.shape(q, { tint: 'blush', w: 1.3 }); clipped(k, q, () => { const t = ['sap', 'straw', 'carmine', 'card', 'sky']; for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) k.shape(P.rect(-20 + i * 9.4, -33 + j * 9, 9.4, 9), { tint: t[(i * 2 + j) % 5], w: 0.6 }); }); k.line(q, 1.3);
    }), o.x, o.y + (bent ? 1 : 0), { turn: wob });
  };

  /* Best china, laid out by somebody who wanted to hear about it. */
  const WARE = [
    ['cups', 456, k => { for (let i = 0; i < 5; i++) { const x = [0, 2.4, -1.6, 2, -0.6][i], y = -i * 9.4; k.shape(`M${x - 11} ${y}Q${x} ${y + 1.4} ${x + 11} ${y}L${x + 8} ${y - 2}H${x - 8}Z`, { tint: 'card', w: 1 }); k.shape(`M${x - 7} ${y - 9.4}H${x + 7}Q${x + 6} ${y - 2} ${x + 3} ${y - 1.6}H${x - 3}Q${x - 6} ${y - 2} ${x - 7} ${y - 9.4}Z`, { tint: 'card', tone: 'r', dark: 0.6, gap: 1.5, hw: 0.6, w: 1.1 }); k.line(`M${x - 6} ${y - 6.6}H${x + 6}`, 1.6, { color: 'prussian' }); k.line(P.arc(x + 8, y - 5.4, 2.6, -0.25, 0.25), 1.2); } }],
    ['plates', 482, k => { for (let i = 0; i < 9; i++) { const x = [0, 1, -1, 1.6, 0, -1.8, 1, 2, 0][i], y = -i * 3.2, w = 15 - (i % 3); k.shape(`M${x - w} ${y - 2.6}Q${x} ${y - 5} ${x + w} ${y - 2.6}Q${x + w * 0.6} ${y + 0.4} ${x} ${y + 0.4}Q${x - w * 0.6} ${y + 0.4} ${x - w} ${y - 2.6}Z`, { tint: i % 2 ? 'mist' : 'card', w: 0.9 }); } k.shape('M-6 -38H6Q5 -30 2.4 -29.6H-2.4Q-5 -30 -6 -38Z', { tint: 'card', w: 1.1 }); k.shape('M-4.6 -39Q0 -48 4.6 -39Z', { tint: 'card', w: 1 }); k.line('M-5 -35H5', 1.4, { color: 'prussian' }); }],
    ['stand', 508, k => { k.shape('M-1.6 0H1.6V-50H-1.6Z', { tint: 'pearl', w: 0.9 }); k.shape('M-8 0Q0 -5 8 0Z', { tint: 'pearl', w: 1 }); for (const [y, w] of [[-8, 18], [-25, 13], [-41, 9]]) { k.shape(`M${-w} ${y - 2}Q0 ${y - 4} ${w} ${y - 2}Q0 ${y + 4} ${-w} ${y - 2}Z`, { tint: 'card', w: 1 }); k.line(`M${-w + 2} ${y}Q0 ${y + 3} ${w - 2} ${y}`, 1.1, { color: 'prussian' }); for (const q of w > 10 ? [-w * 0.6, w * 0.6] : [0]) k.shape(`M${q - 4} ${y - 9}H${q + 4}L${q + 2.4} ${y - 2.6}H${q - 2.4}Z`, { tint: 'mist', w: 0.9 }); } }],
    ['pot', 538, k => { k.shape('M-7 0L-9 -11H9L7 0Z', { tint: 'card', w: 1 }); k.shape('M-13 -11H13L10 -14H-10Z', { tint: 'mist', w: 1 }); k.shape('M-13 -26Q-14 -14 0 -14Q14 -14 13 -26Q8 -35 0 -35Q-8 -35 -13 -26Z', { tint: 'card', tone: 'r', dark: 0.7, gap: 1.8, hw: 0.7, w: 1.3 }); k.line('M12 -22Q20 -22 21 -32', 3.4); k.line('M12 -22Q20 -22 21 -32', 1.6, { color: 'card' }); k.line(P.arc(-14, -24, 5.4, 0.22, 0.8), 1.8); k.shape('M-6 -35Q0 -41 6 -35Z', { tint: 'card', w: 1 }); k.shape(P.circle(0, -40, 2), { tint: 'crimson', w: 0.8 }); k.at(0, -24, () => { k.solid(P.circle(0, 0, 4.4), 'prussian', 0.65); k.solid(P.star(0, 0, 4, 1.5, 6), 'card'); }); }],
    ['dog', 566, k => { k.shape('M-10 0Q-12 -16 -5 -21L-7 -29Q0 -34 6 -28L5 -20Q12 -12 10 0Z', { tint: 'card', tone: 'r', dark: 0.6, gap: 1.8, hw: 0.7, w: 1.2 }); k.solid(P.oval(-7, -25, 2.6, 5, 0.2), 'sienna'); k.solid(P.oval(7, -25, 2.6, 5, -0.2), 'sienna'); for (const q of [-2.4, 2.4]) k.solid(P.circle(q, -26, 0.9), 'ink'); k.line('M-2 -22.6Q0 -21.4 2 -22.6', 1); k.line('M-5 -17Q0 -14 5 -17', 1.6, { color: 'crimson' }); k.shape('M-8 -31Q0 -29.6 8 -31L6 -33H-6Z', { tint: 'card', w: 0.9 }); k.shape('M-5 -41H5Q4 -33.6 2 -33H-2Q-4 -33.6 -5 -41Z', { tint: 'mist', w: 1 }); }],
    ['jug', 590, k => { k.shape('M-8 0Q-13 -12 -7 -22L-8 -30H8L7 -22Q13 -12 8 0Z', { tint: 'card', tone: 'r', dark: 0.7, gap: 1.8, hw: 0.7, w: 1.2 }); k.line(P.arc(12, -17, 6, -0.3, 0.28), 1.8); k.line('M-9 -10Q0 -5 10 -10M-8 -15Q0 -10 9 -15', 1.3, { color: 'prussian' }); for (let i = 0; i < 5; i++) { const x = [0, 2, -1, 2.6, 1][i], y = -31 - i * 2.9; k.shape(`M${x - 12 + i} ${y - 1.4}Q${x} ${y - 3} ${x + 12 - i} ${y - 1.4}Q${x} ${y + 1.6} ${x - 12 + i} ${y - 1.4}Z`, { tint: i % 2 ? 'mist' : 'card', w: 0.9 }); } k.shape('M-2.6 -49H5Q4.4 -45 1.2 -45Q-2 -45 -2.6 -49Z', { tint: 'card', w: 0.9 }); }],
    ['tureen', 620, k => { k.shape('M-7 0L-5 -5H5L7 0Z', { tint: 'card', w: 1 }); k.shape('M-19 -20Q-18 -4 0 -4Q18 -4 19 -20Z', { tint: 'card', tone: 'r', dark: 0.7, gap: 1.9, hw: 0.7, w: 1.3 }); k.line('M-18 -15H18', 1.6, { color: 'prussian' }); for (const q of [-1, 1]) k.line(P.arc(q * 20, -16, 3.4, q > 0 ? -0.25 : 0.25, q > 0 ? 0.25 : 0.75), 1.6); k.shape('M-20 -20Q0 -35 20 -20Z', { tint: 'card', tone: 'r', dark: 0.7, gap: 1.9, hw: 0.7, w: 1.3 }); k.shape(P.circle(0, -30, 2.8), { tint: 'crimson', w: 0.9 }); k.line('M9 -24L18 -38', 1.8); }],
  ];
  const ware = i => pic('ware/' + WARE[i][0], -26, -54, 52, 57, WARE[i][2], { card: 1.3 });
  A.china = (r, o) => {
    const c = r.c;
    put(c, pic('china/card', -42, -2, 84, 32, k => { k.shape(P.rect(-40, 0, 80, 27, 2), { tint: 'card', w: 1.2 }); k.text('BEST CHINA', 0, 12, 10.4, { font: 'fat', sx: 0.92 }); k.text('do not breathe', 0, 22.6, 10, { font: 'text' }); for (const q of [-36, 36]) k.solid(P.circle(q, 4, 1.1), 'ink'); }, { card: 1 }), 492, F - 100);
    put(c, pic('china/cloth', 440, -5, 200, 9, k => { k.shape('M444 0L448 -4H632L636 0Q540 3 444 0Z', { tint: 'card', tone: 'b', dark: 0.5, gap: 1.5, hw: 0.6, w: 1 }); }, { card: 1 }), 0, F);
    for (let i = 0; i < WARE.length; i++) {
      const x = WARE[i][1], gone = o.broken > 0 && Math.abs(x - o.hit) < 64;
      if (gone) { put(c, pic('ware/bits/' + (i % 2), -18, -12, 36, 14, k => { for (const [a, b, q] of i % 2 ? [[-12, -2, 0.4], [-3, -4, 1.6], [7, -2, 2.6], [1, -8, 0.8]] : [[-9, -2, 2], [2, -3, 0.2], [11, -2, 1.1], [-3, -7, 2.9]]) k.shape(P.turn(P.poly([a - 6, b], [a, b - 5], [a + 6, b - 1], [a + 1, b + 2]), q, a, b), { tint: 'card', w: 1 }); k.line('M-8 -3L-3 -4', 1.4, { color: 'prussian' }); }, { card: 1 }), x, F); continue; }
      let lean = Math.sin(r.t * 0.031 + i * 1.9) * 0.008 + Math.sin(r.t * (0.9 + i * 0.07) + i * 2) * o.rattle * 0.12; for (const p of r.world.players) if (!p.away && !p.ground && p.feet > F - 100) lean += clamp(1 - Math.abs(p.cx - x) / 56, 0, 1) * 0.07 * Math.sign(x - p.cx || 1);
      put(c, ware(i), x, F - 1, { turn: lean });
      if (i < o.glued * 2 + 0) put(c, pic('plaster', -7, -7, 14, 14, k => { for (const q of [0.6, -0.8]) k.shape(P.turn(P.rect(-6, -1.8, 12, 3.6, 1.4), q, 0, 0), { tint: 'blush', w: 0.8 }); }, { card: 0.8 }), x + (i % 2 ? 4 : -3), F - 14 - (i % 3) * 7, { turn: lean });
    }
    if (o.spin > 0) { const u = o.spin / 130, sq = lerp(0.16, 0.9, u * u) * Math.abs(Math.cos(r.t * lerp(0.9, 0.3, u))); put(c, pic('saucer', -10, -10, 20, 20, k => { k.shape(P.circle(0, 0, 9), { tint: 'card', w: 1.1 }); k.line(P.circle(0, 0, 6), 1.2, { color: 'prussian' }); k.line(P.circle(0, 0, 3), 0.8); }, { card: 0.8 }), 648, F - 2 - sq * 7, { sy: 0.16 + sq * 0.8 }); }
  };
  /* The sound of thirteen years' rent going up. */
  A.crash = (r, e) => {
    if (e.kind === 'crockery') r.burst(e.x, F - 16, 52, 'card'); if (e.kind === 'crockery') for (let i = 0; i < 24; i++) { const a = r.rng.range(-1, 1); r.note('bit', { x: e.x + a * 26, y: F - r.rng.range(4, 30), vx: a * 3.8, vy: -r.rng.range(2, 7.2), g: 0.27, a: r.rng.range(0, TAU), spin: r.rng.range(-0.35, 0.35), floor: F - 3, life: r.rng.range(50, 84), n: i % 4, draw(v, f, u) { put(v.c, bit(f.n), f.x, f.y, { turn: f.a, alpha: clamp((1 - u) * 4, 0, 1) }); } }); }
    if (e.kind === 'feathers') for (let i = 0; i < 16; i++) r.note('down', { n: i % 2, x: e.x + r.rng.range(-44, 34), y: e.y - r.rng.range(0, 14), vx: r.rng.range(-1.2, 1.2), vy: -r.rng.range(0.9, 2.5), g: 0.024, a: r.rng.range(0, TAU), spin: r.rng.range(-0.05, 0.05), life: r.rng.range(100, 170), draw(v, f, u) { put(v.c, plume(f.n), f.x + Math.sin(f.t * 0.09 + f.a) * 5, f.y, { turn: f.a + Math.sin(f.t * 0.07) * 0.6, alpha: clamp((1 - u) * 3, 0, 1) }); } });
  };
  const bit = n => pic('bit/' + n, -9, -8, 18, 16, k => { k.shape([['M-6 -5L5 -6L7 2L-3 6Z'], ['M-7 0Q0 -7 7 -1L3 5Z'], ['M-5 -6H4Q3 4 0 5Q-4 4 -5 -6Z'], ['M-4 -4L6 -2L2 5L-6 3Z']][n][0], { tint: n === 3 ? 'mist' : 'card', w: 1.1 }); k.line('M-4 -2L4 -3', 1.4, { color: 'prussian' }); if (n === 2) k.line(P.arc(5, -2, 3, -0.25, 0.25), 1.2); }, { card: 1 });
  const plume = n => pic('plume/' + n, -18, -12, 36, 24, k => { k.shape(['M-9 6Q-13 3 -10 0Q-12 -3 -7 -4Q-6 -8 0 -7Q8 -9 15 -9Q13 -5 9 -4L11 -2Q6 0 3 -0.6L4 2Q-1 4 -4 3Q-6 7 -9 6Z', 'M-8 5Q-12 3 -9 -1Q-10 -5 -4 -5Q2 -10 11 -9Q10 -5 6 -4L8 -1Q3 1 0 0L0 3Q-4 6 -8 5Z'][n], { tint: 'card', tone: 'b', dark: 0.35, gap: 2, hw: 0.5, w: 1 }); k.line(n ? 'M-14 9Q-6 3 4 -5' : 'M-15 10Q-6 4 7 -6', 1.1); }, { card: 1.6 });

  /* ---- the other lodgers ----  they are always at home, and never any help */
  function lodger(k, x, y, kind, shut) {
    k.at(x, y, () => {
      const bust = (t, w) => k.shape(`M${-w} 0Q${-w} -13 -6 -15H6Q${w} -13 ${w} 0Z`, { tint: t, tone: 'r', dark: 0.6, gap: 2, hw: 0.6, w: 1 }), face = t => { k.shape(P.oval(0, -23, 7, 8.4), { tint: t || 'flesh', w: 1 }); for (const q of [-2.6, 2.6]) if (shut) k.line(`M${q - 1.6} -24Q${q} -22.8 ${q + 1.6} -24`, 0.9); else k.solid(P.circle(q, -24, 0.9), 'ink'); };
      if (kind === 'strong') { k.shape('M-15 0Q-19 -16 -7 -16H7Q19 -16 15 0Z', { tint: 'flesh', w: 1.1 }); k.shape('M-8 0L-9 -15H-5L0 -8L5 -15H9L8 0Z', { tint: 'crimson', w: 0.9 }); face(); k.line('M-6 -19Q0 -15 6 -19', 2.2); }
      else if (kind === 'thin') { bust('night', 8); k.shape(P.oval(0, -26, 5, 11), { tint: 'flesh', w: 1 }); for (const q of [-2, 2]) k.solid(P.circle(q, -27, 0.8), 'ink'); k.line('M-2 -20H2', 0.9); k.line('M-5 -35Q0 -39 5 -35', 1.4); }
      else if (kind === 'parrot') { bust('sap', 11); face(); k.shape('M-9 -24Q-11 -35 0 -35Q11 -35 9 -24Q5 -30 0 -30Q-5 -30 -9 -24Z', { tint: 'sienna', w: 1 }); k.shape('M11 -14Q10 -26 16 -27Q21 -26 19 -19L17 -11Z', { tint: 'emerald', w: 0.9 }); k.shape('M20 -24L24 -22L20 -20Z', { tint: 'straw', w: 0.6 }); k.solid(P.circle(16.6, -24, 0.8), 'ink'); }
      else if (kind === 'asleep') { bust('sky', 11); k.shape(P.oval(2, -21, 7, 8, 0.4), { tint: 'flesh', w: 1 }); k.line('M-2 -22Q0 -21 1.4 -22.6M4 -21Q6 -20 7 -21.6', 0.9); k.shape('M-4 -27Q0 -36 10 -28L20 -30L10 -24Q2 -28 -4 -27Z', { tint: 'card', w: 0.9 }); k.solid(P.circle(20, -30, 2), 'crimson'); }
      else { bust('blush', 10); face(); k.shape('M-8 -25Q-9 -34 0 -34Q9 -34 8 -25L6 -29H-6Z', { tint: 'slate', w: 1 }); k.shape(P.circle(0, -35, 3.6), { tint: 'slate', w: 0.9 }); }
    });
  }

  /* ---- 2.2 The Dumb Waiter ----  hall, kitchen, laundry, one on top of the other */
  const rooms2 = () => X.cloth('rooms2', (k, c) => {
    wall.trellis(k, 90, S.y - 6, 240, TOP - S.y + 6); dado(k, 90, TOP, 240, 30); pickles(k, 136, 104, 0.6); notice(k, 283, 78, 58, ['SHEETS', 'ONLY'], { size: 10 }); k.line('M268 112H298M291 107L299 112L291 117', 2.2);
    /* the shaft: dark, and full of things that were never sheets */
    wall.brick(k, 330, S.y - 6, 140, MID - S.y + 6, '#6f5a55'); k.hatch(P.rect(330, S.y - 6, 140, MID - S.y + 6), { tone: 'column', gap: 3, w: 0.8, angle: 0.25 }); k.at(452, 118, () => { k.line('M0 0L-6 -2', 2.2); k.shape('M-9 -2H-1V12L6 15Q7 20 1 19L-8 16Z', { tint: 'crimson', w: 1 }); }); k.at(342, 92, () => { k.line('M0 0L6 -2', 2.2); k.shape('M2 -2L18 0L16 12L4 11Z', { tint: 'card', w: 0.9 }); k.text('HELP', 10, 7.6, 6, { font: 'fat', turn: 0.08 }); }); k.at(342, 140, () => { k.line('M0 0L6 -2', 2.2); k.shape('M2 -1H20L21 4Q12 7 1 4Z', { tint: 'slate', w: 0.9 }); k.shape('M5 -1V-11H17V-1Z', { tint: 'slate', w: 0.9 }); });
    /* the dining room. Nobody has started. */
    wall.damask(k, 484, S.y - 6, 390, TOP - S.y + 6); dado(k, 484, TOP, 390, 30, '#8a5a44'); ['strong', 'thin', 'parrot', 'asleep', 'lady'].forEach((q, i) => lodger(k, 556 + i * 58, 130, q));
    k.shape('M528 128H822L828 136H522Z', { tint: 'card', w: 1.1 }); k.shape('M524 136H826V152Q812 158 800 152Q786 158 774 152Q760 158 748 152Q734 158 722 152Q708 158 696 152Q682 158 670 152Q656 158 644 152Q630 158 618 152Q604 158 592 152Q578 158 566 152Q552 158 540 152Q532 156 524 152Z', { tint: 'card', tone: 'b', dark: 0.6, gap: 2.2, hw: 0.6, w: 1.1 }); for (const x of [536, 814]) k.line(`M${x} 154V${TOP}`, 3); for (let i = 0; i < 5; i++) { k.shape(P.oval(556 + i * 58, 131, 10, 2.2), { tint: 'mist', w: 0.8 }); k.line(`M${542 + i * 58} 126V117M${570 + i * 58} 126V117`, 1.2); }
    notice(k, 676, 79, 112, ['DINNER IS AT SIX']);
    /* the kitchen */
    wall.tiles(k, 90, TOP + 12, 560, MID - TOP - 12); boardSkirt(k, 90, MID, 560);
    k.at(140, MID, () => { k.shape(P.rect(-42, -58, 78, 58), { tint: 'iron', tone: 'br', dark: 0.7, gap: 2.2, hw: 0.8, w: 1.3 }); k.shape(P.rect(-46, -63, 86, 7), { tint: 'night', w: 1.1 }); k.shape(P.rect(-34, -46, 30, 30, 2), { tint: 'night', w: 1 }); k.shape(P.rect(2, -46, 28, 14, 2), { tint: 'honey', w: 1 }); k.line('M6 -46V-32M12 -46V-32M18 -46V-32M24 -46V-32', 1); k.shape(P.rect(2, -26, 28, 14, 2), { tint: 'night', w: 1 }); k.shape('M-32 -63V-82H-6V-63Z', { tint: 'slate', tone: 'r', gap: 1.8, hw: 0.7, w: 1.1 }); k.shape('M-34 -82H-4L-8 -88H-30Z', { tint: 'slate', w: 1 }); k.shape(P.circle(-19, -90, 2.2), { tint: 'crimson', w: 0.8 }); k.shape('M8 -63Q4 -76 18 -76Q32 -76 28 -63Z', { tint: 'sienna', w: 1 }); k.line('M10 -76Q18 -88 26 -76', 1.8); });
    k.line('M352 190H628', 2.2, { even: true }); for (const [x, q, t] of [[372, 9, 'sienna'], [400, 12, 'honey'], [432, 8, 'sienna'], [508, 13, 'sienna'], [540, 9, 'honey']]) { k.line(`M${x} 190V206`, 1.6); k.shape(P.circle(x, 206 + q, q), { tint: t, tone: 'round', gap: 1.8, hw: 0.7, w: 1.1 }); }
    for (let i = 0; i < 6; i++) k.shape(P.oval(462 + (i % 2) * 7, 200 + i * 8, 5.4, 5), { tint: i % 2 ? 'blush' : 'card', w: 0.9 }); notice(k, 296, 200, 58, ['NO', 'COOKING'], { size: 9 });
    k.at(586, MID, () => { k.shape(P.rect(-36, -34, 72, 34), { tint: 'sienna', tone: 'r', gap: 2.2, hw: 0.7, w: 1.2 }); for (const q of [-1, 1]) { k.line(P.rect(q < 0 ? -31 : 3, -28, 28, 22), 0.9); k.solid(P.circle(q * 6, -17, 1.8), 'gamboge'); } k.shape(P.rect(-34, -86, 68, 52), { tint: 'umber', w: 1.1 }); for (const y of [-68, -50]) { k.shape(P.rect(-36, y, 72, 3), { tint: 'sand', w: 0.8 }); for (let i = 0; i < 5; i++) { k.shape(P.circle(-26 + i * 13, y - 6.4, 5.6), { tint: i % 2 ? 'mist' : 'card', w: 0.9 }); k.line(P.circle(-26 + i * 13, y - 6.4, 3), 0.7, { color: 'prussian' }); } } });
    /* the lift: one open slot, so that dinner can be watched going cold */
    for (const [y, h] of [[102, TOP - 102], [TOP + 12, MID - TOP - 12]]) { k.shape(P.rect(186, y, 68, h), { tint: 'sand', w: 1.1 }); k.shape(P.rect(192, y + (y < TOP ? 6 : 0), 56, h - (y < TOP ? 6 : 0)), { tint: '#4b3a34', tone: 'column', gap: 2.6, hw: 0.8, w: 1 }); for (const x of [195, 245]) k.line(`M${x} ${y + 6}V${y + h}`, 1.4, { even: true, color: 'pearl' }); } notice(k, 220, 84, 62, ['DINNERS'], { size: 9 });
    /* the laundry */
    wall.brick(k, 90, MID + 12, 700, F - MID - 12, '#d3c3b0'); k.shape(P.rect(640, TOP + 12, 150, F - TOP - 12), { tint: '#cbbba9', w: 0 }); wall.brick(k, 640, TOP + 12, 150, F - TOP - 12, '#d3c3b0'); cut(k, 790, TOP + 12, 14, F - TOP - 12); cut(k, 628, MID + 12, 12, 26); k.shape(P.rect(624, F - 94, 20, 5, 1), { tint: 'straw', w: 1.1 });
    k.at(146, F, () => { k.shape('M-34 0V-44Q-34 -50 0 -50Q34 -50 34 -44V0Z', { tint: 'sienna', tone: 'r', gap: 2.2, hw: 0.8, w: 1.3 }); k.shape(P.oval(0, -48, 32, 5), { tint: 'pearl', w: 1 }); k.shape('M-13 0V-15Q0 -26 13 -15V0Z', { tint: 'ink', w: 1 }); k.shape('M-8 0Q-9 -10 -2 -14Q3 -9 6 -11Q9 -4 7 0Z', { tint: 'honey', w: 0.8 }); k.line('M10 -50L22 -76', 3.4); });
    k.at(246, F, () => { for (const x of [-20, 20]) k.line(`M${x} 0L${x * 0.8} -62`, 3); for (const y of [-40, -52]) k.shape(P.rect(-20, y - 5, 40, 10, 4), { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.7, w: 1.1 }); k.shape(P.circle(26, -46, 11), { tint: 'iron', w: 1.2 }); k.shape(P.circle(26, -46, 7.6), { tint: '#d3c3b0', w: 0.9 }); k.line('M26 -57V-35M15 -46H37', 1.2); k.shape('M-14 -40H14L16 -14Q0 -10 -16 -14Z', { tint: 'card', tone: 'b', dark: 0.6, gap: 2, hw: 0.6, w: 1 }); });
    k.line('M296 322Q344 332 398 322', 1); k.shape('M306 325H346L344 372Q326 376 304 371Z', { tint: 'card', tone: 'r', dark: 0.5, gap: 2.6, hw: 0.6, w: 1 }); k.shape('M356 326H388L394 356H380L373 338L364 356H350Z', { tint: 'card', tone: 'r', dark: 0.5, gap: 2.4, hw: 0.6, w: 1 });
    k.shape(P.rect(456, 318, 92, 34), { tint: 'umber', w: 1.1 }); k.shape(P.rect(460, 322, 84, 26), { tint: 'night', w: 0.9 }); boots(k, 480, 347); boots(k, 520, 347); for (let i = 0; i < 7; i++) k.line(`M${466 + i * 12} 322V348`, 1.6, { even: true }); notice(k, 715, 196, 76, ['LAUNDRY'], { size: 11 }); k.line('M715 222V246M708 239L715 247L722 239', 2.4);
    /* the larder, counted nightly */
    k.shape(P.rect(804, TOP + 12, 66, F - TOP - 12), { tint: '#b98d6a', tone: 'l', gap: 2.6, hw: 0.7, w: 1 }); for (const [y, n] of [[218, 0], [256, 1], [MID, 2], [342, 1], [384, 0]]) { k.shape(P.rect(804, y, 66, 4), { tint: 'sand', w: 0.9 }); if (n === 2) continue; for (let i = 0; i < 3; i++) if (n) { k.shape(P.rect(810 + i * 18, y - 15, 13, 15, 3), { tint: ['carmine', 'straw', 'sap'][i], w: 0.9 }); k.shape(P.rect(811 + i * 18, y - 18, 11, 4), { tint: 'card', w: 0.7 }); } else k.shape(`M${808 + i * 19} ${y}Q${809 + i * 19} ${y - 10} ${817 + i * 19} ${y - 10}Q${825 + i * 19} ${y - 10} ${826 + i * 19} ${y}Z`, { tint: 'honey', w: 0.9 }); }
    k.at(834, F, () => { k.shape('M-22 0V-16L20 -26V0Z', { tint: 'straw', w: 1.2 }); for (const [x, y, q] of [[-10, -7, 3], [4, -12, 3.6], [12, -5, 2.4]]) k.shape(P.circle(x, y, q), { tint: 'honey', w: 0.8 }); });
  }, { haze: 0.22 });
  G.SETS.rooms2 = { cloth: rooms2 };

  /* the wall with the hatch in it, and a flap that has seen a great many sheets */
  A.chute = (r, o) => {
    const c = r.c; put(c, pic('chute/wall', 316, S.y - 6, 170, TOP - S.y + 22, k => { cut(k, 316, S.y - 6, 14, TOP - 40 - S.y + 6); cut(k, 470, S.y - 6, 14, TOP - S.y + 18); k.shape(P.rect(312, TOP - 45, 22, 6, 1), { tint: 'straw', w: 1.3 }); }, { card: 0 }), 0, 0);
    const a = (o.a || 0) + Math.sin(r.t * 0.03) * 0.03;
    put(c, pic('chute/flap', -4, -1, 9, 38, k => { k.shape(P.rect(-3, 0, 6, 35, 1), { tint: 'crimson', tone: 'r', gap: 1.4, hw: 0.8, w: 1.3 }); k.line('M0 4V31', 0.8); }, { card: 1.2 }), 323, TOP - 39, { turn: a });
  };
  const cuppa = () => pic('cuppa', -13, -20, 28, 22, k => { k.shape('M-12 -1Q0 1 12 -1L9 -3H-9Z', { tint: 'card', w: 1 }); k.shape('M-8 -13H8Q7 -3 3 -2.6H-3Q-7 -3 -8 -13Z', { tint: 'card', tone: 'r', dark: 0.6, gap: 1.6, hw: 0.6, w: 1.2 }); k.line('M-7 -10H7', 1.8, { color: 'prussian' }); k.line(P.arc(9, -8.6, 3, -0.25, 0.25), 1.5); k.shape(P.oval(0, -13, 7.4, 1.6), { tint: 'sienna', w: 0.8 }); });
  /* edge on, until somebody opens it */
  A.swing = (r, o) => {
    const c = r.c, u = o.at || 0;
    if (u > 0.02) put(c, pic('swing/leaf', -46, -90, 48, 92, k => { k.shape(P.rect(-44, -88, 44, 88), { tint: 'slate', tone: 'r', dark: 0.6, gap: 2.2, hw: 0.7, w: 1.3 }); k.line(P.rect(-38, -82, 32, 30), 0.9); k.line(P.rect(-38, -46, 32, 38), 0.9); k.text('WASH', -22, -64, 9.4, { font: 'fat', color: 'card', sx: 0.9 }); k.shape(P.circle(-38, -48, 2.4), { tint: 'gamboge', w: 0.8 }); }, { card: 1.2 }), 630, F, { sx: Math.max(0.05, Math.sin(u * 1.35)) });
    else put(c, pic('swing/edge', 624, F - 90, 20, 92, k => { k.shape(P.rect(630, F - 88, 7, 88, 1), { tint: 'slate', tone: 'r', dark: 0.7, gap: 1.6, hw: 0.7, w: 1.4 }); k.shape(P.circle(640, F - 44, 2.2), { tint: 'gamboge', w: 0.8 }); }, { card: 1.2 }), 0, 0);
  };
  A.tray = (r, o) => {
    const c = r.c, x = o.x, y = o.feet, move = !o.still || o.at !== o.to, sway = move ? Math.sin(r.t * 0.6) * 0.8 : 0;
    rope(c, [[x, 108], [x, y - 42]], 2); if (o.at > 0.01) rope(c, [[x - 23, 108], [x - 23, MID - 6]], 1.2);
    put(c, pic('tray', -27, -45, 54, 54, k => { k.shape('M-25 -42H25V6H-25Z', { tint: 'honey', tone: 'column', gap: 2.2, hw: 0.8, w: 1.5 }); k.shape(P.rect(-20, -37, 40, 37), { tint: 'umber', tone: 't', gap: 1.8, hw: 0.8, w: 1.1 }); k.shape(P.rect(-26, 0, 52, 7, 1), { tint: 'sand', w: 1.3 }); k.shape('M-4 -42Q0 -50 4 -42Z', { tint: 'iron', w: 1 }); }), x, y + sway);
    if (o.tea) { put(c, cuppa(), x, y + sway); steam(r, x, y - 16, 3, 24, 0.8); }
  };
  /* The key that lays a card in it, for whoever is standing there with one. */
  A.trayKey = (r, o) => {
    if (o.card || !o.still || r.d.lit.gus || r.d.lit.edie) return; const p = r.world.players.find(q => q.card && !q.shape && !q.away && !q.call && q.ground && o.beside(q, o.at)); if (!p || (o.at && p.id === 'edie')) return;
    G.props.keycap(r, o.x + 40, o.feet - 24, G.input.label(p.id === 'edie' ? 0 : 1, 'B'), { size: 13 });
  };
  /* a few curls of steam, going up */
  const curl = n => pic('steam/' + n, -12, -16, 24, 32, k => { const d = n ? 'M1 14Q-9 8 -1 1Q8 -5 -1 -14' : 'M-1 14Q9 8 1 1Q-8 -5 3 -14'; k.line(d, 7.6, { wob: 0.1 }); k.line(d, 5.6, { color: 'card', wob: 0.1 }); }, { card: 0 });
  function steam(r, x, y, n, rise, s, off) { for (let i = 0; i < n; i++) { const u = (r.t * 0.0085 + i / n + (off || 0)) % 1; put(r.c, curl(i % 2), x + Math.sin(u * 5 + i * 2 + (off || 0) * 9) * 6 * s, y - u * rise, { sx: s * (0.6 + u * 0.7), sy: s * (0.6 + u * 0.7), alpha: 0.8 * Math.sin(Math.pow(u, 0.7) * Math.PI) }); } }

  A.washing = (r, o) => {
    const c = r.c, q = o.squash > 0 ? Math.sin(o.squash / 26 * Math.PI * 2.5) * o.squash / 26 : 0, on = r.world.steam && r.world.steam.on;
    if (on) for (let i = 0; i < 5; i++) steam(r, 662 + i * 26 + (i % 2) * 5, F - 36, 2, 112, 1, (i * 0.37) % 1);
    put(c, pic('washing/heap', 640, -46, 150, 48, k => { k.shape('M646 -8Q640 -28 660 -32Q668 -44 688 -38Q704 -46 722 -38Q742 -44 756 -34Q784 -34 782 -8Z', { tint: 'card', tone: 'b', gap: 2.6, hw: 0.7, w: 1.4 }); k.line('M660 -32Q676 -30 684 -16M688 -38Q700 -28 696 -14M722 -38Q716 -26 728 -14M756 -34Q746 -26 754 -14', 1.1); k.shape('M700 -30Q716 -36 728 -26L722 -16Q710 -22 698 -18Z', { tint: 'sky', w: 1 }); k.shape('M664 -26L676 -30L682 -18L670 -14Z', { tint: 'rose', w: 1 }); k.shape('M744 -30L760 -26L754 -14L742 -18Z', { tint: 'straw', w: 1 }); }, { card: 1.4 }), 0, F, { sy: 1 - q * 0.45 });
    put(c, pic('washing/basket', 638, -24, 154, 28, k => { const d = 'M642 -21H788L782 3H648Z'; k.shape(d, { tint: 'sand', w: 1.6 }); clipped(k, d, () => { for (let y = -19, i = 0; y < 3; y += 5, i++) for (let x = 640 + (i % 2) * 6; x < 790; x += 12) k.shape(P.oval(x + 5, y + 2, 6, 2.6), { tint: i % 2 ? 'honey' : 'sand', w: 0.8 }); }); k.shape(P.rect(640, -24, 150, 6, 3), { tint: 'honey', tone: 'b', gap: 1.6, hw: 0.7, w: 1.4 }); }, { card: 1.2 }), 0, F);
  };
  /* What comes out of the wash with you. */
  A.pants = (r, o) => {
    for (const p of r.world.players) {
      const t = o.wears[p.id]; if (!t || p.shape || p.away || p.unseen || p.guise) continue; const q = r.pos(p), big = p.id === 'gus', fall = t < 24 ? (24 - t) * 1.6 : 0;
      put(r.c, big ? pic('bloomers', -22, -22, 44, 34, k => { k.shape('M-13 -16Q0 -20 13 -16L19 7Q12 11 6 8L0 -2L-6 8Q-12 11 -19 7Z', { tint: 'card', tone: 'r', dark: 0.7, gap: 2, hw: 0.6, w: 1.4 }); k.line('M-18 4Q-12 7 -7 5M18 4Q12 7 7 5', 1); k.shape('M-4 -17L0 -14L4 -17L4 -12L0 -14L-4 -12Z', { tint: 'carmine', w: 0.8 }); }) : pic('oddsock', -10, -12, 22, 24, k => { k.shape('M-5 -10H4V2L10 5Q11 10 5 9L-4 6Z', { tint: 'crimson', tone: 'r', gap: 1.8, hw: 0.7, w: 1.3 }); k.line('M-5 -6H4M-5 -2H4', 1.4, { color: 'card' }); }), q.x, q.y - p.h + (big ? 2 : 0) + fall, { turn: Math.sin(r.t * 0.1) * 0.05 + (big ? 0.06 : -0.3), alpha: clamp(t / 14, 0, 1) });
    }
  };

  /* ---- 2.3 Engaged ---- */
  const rooms3 = () => X.cloth('rooms3', (k, c) => {
    wall.trellis(k, 90, S.y - 6, 530, F - S.y + 6); wall.stripes(k, 620, S.y - 6, 250, 174 - S.y + 6); wall.trellis(k, 620, 186, 250, F - 186); dado(k, 90, F, 780, 42); dado(k, 620, 174, 250, 26, '#8fa8a5');
    k.shape(P.rect(612, S.y - 6, 9, 174 - S.y + 6), { tint: 'card', tone: 'r', gap: 2, hw: 0.7, w: 1 }); door(k, 772, 174, '7', { h: 82, w: 36 }); boots(k, 744, 174); pickles(k, 828, 112, 0.6);
    /* the way back down, which is where people are sent */
    k.shape('M88 424V318Q88 292 124 292Q160 292 160 318V424Z', { tint: 'sand', w: 1.3 }); k.shape('M88 424V322Q90 300 124 300Q152 300 152 322V424Z', { tint: '#4b3a34', tone: 't', gap: 2.4, hw: 0.8, w: 1 }); for (let i = 0; i < 5; i++) k.shape(P.rect(88, 412 - i * 11, 64 - i * 9, 12), { tint: 'sienna', w: 0.9 }); notice(k, 124, 270, 58, ['STAIRS'], { size: 9 });
    /* ten o'clock, and what is not allowed after it */
    k.at(216, F, () => { k.shape('M-18 0V-10H18V0Z', { tint: 'umber', w: 1.1 }); k.shape(P.rect(-14, -84, 28, 74), { tint: 'sienna', tone: 'r', gap: 2.2, hw: 0.8, w: 1.3 }); k.shape(P.rect(-9, -76, 18, 56, 2), { tint: 'night', w: 1 }); k.line('M0 -74V-40', 1.4, { color: 'straw' }); k.shape(P.circle(0, -36, 6), { tint: 'gamboge', w: 0.9 }); k.shape('M-19 -84V-118Q-19 -132 0 -138Q19 -132 19 -118V-84Z', { tint: 'sienna', tone: 'r', gap: 2.2, hw: 0.8, w: 1.3 }); k.shape(P.circle(0, -106, 14), { tint: 'card', w: 1.1 }); for (let i = 0; i < 12; i++) k.solid(P.circle(Math.cos(i / 12 * TAU) * 11, -106 + Math.sin(i / 12 * TAU) * 11, 0.9), 'ink'); k.line('M0 -106L-6.4 -110', 1.8); k.line('M0 -106V-117', 1.2); });
    pickles(k, 312, 236, 1.24, true);
    k.at(424, 158, () => { k.shape(P.rect(-47, 0, 94, 118), { tint: 'card', w: 1.2 }); k.line(P.rect(-43, 4, 86, 110), 0.7); k.text('HOUSE RULES', 0, 17, 10.4, { font: 'fat', sx: 0.86 }); ['NO CATS', 'NO COOKING', 'NO TURNS AFTER TEN', 'NO VISITORS', 'NO SINGING', 'NO LODGERS'].forEach((t, i) => { k.c.font = G.font(9.6, 'text'); k.text(`${i + 1}. ${t}`, -38, 32 + i * 14.4, 9.6, { font: 'text', align: 'left', sx: Math.min(1, 74 / k.c.measureText(`${i + 1}. ${t}`).width) }); }); });
    gasLamp(k, 504, 246); gasLamp(k, 700, 250); k.at(740, F, () => { k.shape('M-9 0L-11 -34H11L9 0Z', { tint: 'sienna', tone: 'r', gap: 2, hw: 0.7, w: 1.1 }); k.line('M-5 -34L-8 -62Q-12 -66 -13 -60', 2); k.shape('M2 -34L4 -66L8 -34Z', { tint: 'night', w: 1 }); k.line('M4 -66V-72', 1.6); });
  }, { haze: 0.24 });
  G.SETS.rooms3 = { cloth: rooms3 };

  /* The front door. Somebody has thought about it. */
  A.lock = (r, o) => {
    const c = r.c, shake = o.tried && o.t < 30 ? Math.sin(o.t * 1.9) * (30 - o.t) * 0.07 : 0;
    put(c, pic('frontdoor', -38, -146, 76, 148, k => { k.shape(P.rect(-36, -120, 72, 120), { tint: 'card', tone: 'br', dark: 0.5, gap: 2.4, hw: 0.7, w: 1.4 }); k.shape('M-36 -120Q-34 -145 0 -145Q34 -145 36 -120Z', { tint: 'card', w: 1.4 }); k.shape('M-28 -121Q-26 -138 0 -138Q26 -138 28 -121Z', { tint: 'sky', w: 1.1 }); k.line('M0 -121V-138M0 -121L-19 -134M0 -121L19 -134', 1.3); k.shape(P.rect(-28, -114, 56, 114), { tint: 'crimson', tone: 'r', gap: 2.2, hw: 0.8, w: 1.4 }); for (const [y, h] of [[-106, 40], [-58, 46]]) for (const q of [-1, 1]) k.line(P.rect(q < 0 ? -22 : 4, y, 18, h), 0.9); k.shape(P.rect(-30, -2, 60, 4), { tint: 'pearl', w: 1 }); }), o.x + shake, o.y);
    put(c, pic('frontdoor/locks', -32, -112, 64, 104, k => { k.line('M-24 -98Q0 -84 24 -100', 3.2); k.line('M-24 -98Q0 -84 24 -100', 1.4, { color: 'pearl' }); for (const y of [-90, -44, -18]) { k.shape(P.rect(-26, y, 26, 6, 1), { tint: 'iron', w: 1 }); k.shape(P.rect(-8, y - 2, 7, 10, 1), { tint: 'pearl', w: 0.9 }); } for (const [x, y] of [[12, -72], [-13, -64], [14, -30]]) { k.line(P.arc(x, y - 4, 4.6, 0.5, 1), 2.2); k.shape(P.rect(x - 7, y - 4, 14, 12, 2), { tint: 'honey', tone: 'r', gap: 1.4, hw: 0.7, w: 1.1 }); k.solid(P.circle(x, y + 1, 1.7), 'ink'); } k.shape(P.oval(16, -52, 4.6, 6.4), { tint: 'gamboge', w: 1 }); k.solid(P.circle(16, -54, 1.7), 'ink'); k.solid(P.poly([15, -53], [17, -53], [17.8, -48.6], [14.2, -48.6]), 'ink'); }, { card: 1 }), o.x + shake * 1.8, o.y);
    put(c, pic('mat', -32, -6, 64, 9, k => { k.shape('M-30 1L-26 -5H26L30 1Z', { tint: 'sienna', w: 1.2 }); k.text('GO AWAY', 0, 0, 5.6, { font: 'fat', color: 'card' }); }, { card: 1 }), o.x, o.y + 3);
  };

  /* A standard lamp. She has only the one. */
  const lampstand = () => pic('hall/lamp', -20, -104, 40, 106, k => { k.shape('M-13 0Q-12 -5 -3 -6H3Q12 -5 13 0Z', { tint: 'umber', w: 1.2 }); k.shape('M-2 -6V-74H2V-6Z', { tint: 'sienna', tone: 'r', gap: 1.4, hw: 0.8, w: 1.1 }); for (const y of [-26, -48]) k.shape(P.oval(0, y, 4.4, 3), { tint: 'honey', w: 0.9 }); k.shape('M-18 -74L-9 -102H9L18 -74Q0 -69 -18 -74Z', { tint: 'crimson', tone: 'r', gap: 2, hw: 0.9, w: 1.5 }); k.line('M-6 -101L-11 -73M0 -102V-72M6 -101L11 -73', 0.9); for (let i = 0; i < 8; i++) k.line(`M${-16 + i * 4.6} -73V-68`, 1.6, { color: 'honey' }); });
  const NEST = [[520, 0.34], [574, 0.26], [492, 0.44], [452, 0.24], [546, 0.18]];
  function lamps(r, o) {
    const c = r.c, g = c.createRadialGradient(556, F - 86, 6, 556, F - 86, 96); g.addColorStop(0, 'rgba(255,226,140,0.5)'); g.addColorStop(1, 'rgba(255,226,140,0)'); c.fillStyle = g; c.fillRect(456, F - 186, 200, 190); put(c, lampstand(), 556, F);
    for (let i = 0; i < o.brood.length; i++) { const u = ease.back(clamp((r.world.tick + r.a - o.brood[i] - 40) / 20, 0, 1)), [x, s] = NEST[i]; if (u > 0) put(c, lampstand(), x, F, { sx: s * (2 - u) * 1.25 * Math.min(1, u * 2), sy: s * u, turn: Math.sin(r.t * 0.06 + i * 2) * 0.05 }); }
  }

  /* ---- Mrs Pickles ----  origin where she sits, or stands. She faces the room, except on the telephone. */
  const rollers = () => pic('mrsp/rollers', -17, -6, 34, 12, k => { for (const x of [-10, 0, 10]) { k.shape(P.rect(x - 5.2, -4, 10.4, 8, 3.4), { tint: 'rose', tone: 'b', gap: 1.4, hw: 0.7, w: 1.2 }); k.line(`M${x - 2} -3.6V3.6M${x + 2} -3.6V3.6`, 0.8); } }, { card: 1 });
  const FACE = {
    down: k => { k.line('M-9 0Q-6 2 -3.4 0M1 0Q3.6 2 6.4 0', 1.3); k.line('M-8 8.4Q-4 7 -1 8.4', 1.3); k.line('M-11 -5.6L-4 -5M2 -5L8 -5.6', 1.6); },
    up: k => { for (const x of [-5.6, 4.2]) k.solid(P.circle(x - 1.4, 0, 1.7), 'ink'); k.line('M-7 9H-2', 1.6); k.line('M-11 -8L-4 -7M2 -7L8 -8', 1.8); },
    cross: k => { for (const x of [-5.6, 4.2]) k.solid(P.circle(x - 1.2, 0.4, 1.6), 'ink'); k.line('M-12 -9L-3 -4M1 -4L9 -9', 2.4); k.shape('M-10 6Q-4 3 3 6Q4 15 -3 15.6Q-10 15 -10 6Z', { tint: 'wine', w: 1.2 }); k.shape('M-8 6.2Q-4 4.6 1 6.2V8H-8Z', { tint: 'card', w: 0.7 }); },
    look: k => { k.line('M-12 -8L-3 -5.4M1 -5.4L9 -8', 2.2); k.line('M-7 9.4Q-4 7.6 -1 9.4', 1.8); },
    sleep: k => { k.line('M-9 -1Q-6 1 -3.4 -1M1 -1Q3.6 1 6.4 -1', 1.3); k.shape(P.oval(-4, 10.4, 2.3, 2.8), { tint: 'carmine', w: 1 }); k.line('M-11 -7Q-7 -9 -4 -7M2 -7Q5 -9 8 -7', 1.3); },
  };
  const headOf = f => pic('mrsp/head/' + f, -18, -20, 36, 38, k => {
    k.shape('M-12 -4Q-14 -17 0 -17Q14 -17 12 -3L11 6Q13 -6 8 -10Q0 -13 -8 -10Q-12 -8 -12 -4Z', { tint: 'slate', w: 1.2 }); k.shape('M-11 -5Q-14 12 -2 15Q11 14 11 -3Q9 -12 0 -12Q-9 -12 -11 -5Z', { tint: 'flesh', tone: 'r', dark: 0.7, gap: 2, hw: 0.7, w: 1.5 }); k.solid(P.circle(-8, 6, 2.6), 'carmine', 0.4); k.solid(P.circle(6, 6, 2.8), 'carmine', 0.4);
    const g = f === 'sleep' ? 4.4 : 0; for (const x of [-5.6, 4.2]) k.shape(P.oval(x, g, 4.8, 4.2), { tint: f === 'look' ? 'card' : '#e6f0ee', w: 1.4 }); k.line(`M-0.8 ${g}Q-0.2 ${g - 1.6} -0.6 ${g}`, 1.4); k.line(`M9 ${g - 0.6}L12 ${g - 2}`, 1.2); FACE[f](k); k.shape('M-3 1Q-9 5 -5 7Q-2 7.4 -1 5Z', { tint: 'blush', w: 1.1 }); k.shape(P.oval(11.4, 1, 2.4, 3.6), { tint: 'flesh', w: 1 });
  });
  const seated = () => pic('mrsp/seated', -36, -74, 62, 78, k => {
    for (const x of [-27, -14]) { k.shape(`M${x - 7} 1Q${x - 9} -8 ${x + 1} -8H${x + 6}V1Z`, { tint: 'carmine', w: 1.3 }); k.shape(P.circle(x - 3, -7.6, 3.2), { tint: 'card', w: 0.9 }); }
    k.shape('M-28 -6Q-30 -36 -14 -42H14Q23 -34 19 -8Q-4 -1 -28 -6Z', { tint: 'wine', tone: 'r', gap: 2, hw: 0.9, w: 1.6 }); k.shape('M-13 -38Q-19 -62 -6 -69H9Q21 -62 18 -36Z', { tint: 'wine', tone: 'r', gap: 2, hw: 0.9, w: 1.6 }); k.shape('M-26 -9Q-27 -34 -13 -43H5Q8 -26 3 -7Q-12 -3 -26 -9Z', { tint: 'card', tone: 'b', dark: 0.6, gap: 2.2, hw: 0.7, w: 1.3 }); k.shape('M-12 -64Q-3 -71 8 -69Q20 -64 20 -46L10 -56L-2 -50L-15 -54Z', { tint: 'pearl', tone: 'r', gap: 2, hw: 0.7, w: 1.3 }); for (let i = 0; i < 6; i++) k.line(`M${-13 + i * 6} ${-52 + (i % 2) * -3}V${-47 + (i % 2) * -3}`, 1);
  });
  const keyArt = () => pic('mrsp/key', -7, -15, 14, 30, k => { k.line('M-6 -14L0 -5L6 -14', 1.8, { color: 'crimson' }); k.line(P.circle(0, -2, 3.4), 3); k.line(P.circle(0, -2, 3.4), 1.4, { color: 'gamboge' }); k.shape('M-1.2 1H1.2V12H5V9.4H1.2V7.4H4V5H1.2V1Z', { tint: 'gamboge', w: 0.9 }); }, { card: 1 });
  const arms = () => pic('mrsp/arms', -32, -64, 48, 34, k => { k.shape('M8 -60Q16 -46 4 -40L-17 -39L-18 -46L-2 -48Z', { tint: 'wine', tone: 'b', gap: 1.9, hw: 0.8, w: 1.5 }); k.shape('M-14 -58Q-22 -52 -25 -44L-19 -41L-9 -51Z', { tint: 'wine', w: 1.4 }); for (const [x, y] of [[-19, -42.6], [-23, -45]]) k.shape(P.circle(x, y, 4), { tint: 'flesh', w: 1.2 }); });
  const needle = () => pic('mrsp/needle', -3, -22, 6, 32, k => { k.shape('M-1.1 9L-1 -18L0 -21L1 -18L1.1 9Z', { tint: 'pearl', w: 0.8 }); k.shape(P.circle(0, 8, 2.2), { tint: 'crimson', w: 0.8 }); }, { card: 0.8 });
  const scarf = n => pic('mrsp/scarf/' + n, -30, -4, 34, n ? 32 : 50, k => { const d = n ? 'M-14 0H2L4 26H-16Z' : 'M-9 0H3Q4 24 -2 38Q-3 44 -14 45H-28V37H-15Q-11 24 -9 0Z'; k.shape(d, { tint: 'sap', w: 1.5 }); clipped(k, d, () => { for (let i = 0; i < 8; i++) k.shape(P.rect(-32, 3 + i * 12, 40, 6), { tint: 'prussian', w: 0.7 }); }); k.line(d, 1.5); });
  const standing = () => pic('mrsp/back', -30, -112, 60, 116, k => {
    for (const x of [-10, 10]) k.shape(`M${x - 7} 2V-6H${x + 7}V2Z`, { tint: 'carmine', w: 1.2 }); k.shape('M-24 -4Q-27 -44 -13 -56H13Q27 -44 24 -4Q0 3 -24 -4Z', { tint: 'wine', tone: 'r', gap: 2, hw: 0.9, w: 1.6 }); k.shape('M-14 -52Q-20 -80 -8 -86H8Q20 -80 14 -52Z', { tint: 'wine', tone: 'r', gap: 2, hw: 0.9, w: 1.6 }); k.shape('M-13 -82Q0 -90 13 -82Q18 -72 16 -64L0 -58L-16 -64Q-18 -72 -13 -82Z', { tint: 'pearl', tone: 'r', gap: 2, hw: 0.7, w: 1.3 });
    k.shape('M0 -51Q-13 -60 -13 -51Q-13 -42 0 -49Q13 -42 13 -51Q13 -60 0 -51Z', { tint: 'card', w: 1.2 }); k.shape('M-2 -49L-8 -24L-3 -23L1 -48Z', { tint: 'card', w: 1.1 }); k.shape('M1 -49L9 -26L4 -23L-1 -48Z', { tint: 'card', w: 1.1 }); k.shape(P.oval(0, -96, 12, 13), { tint: 'slate', tone: 'r', gap: 2, hw: 0.8, w: 1.5 }); k.line('M-9 -90Q0 -84 9 -90', 1);
  });
  const chair = () => pic('mrsp/chair', -40, -94, 82, 100, k => rocker(k)), chairArm = () => pic('mrsp/chairarm', -28, -58, 48, 28, k => { k.line('M-23 -50H13M-20 -50V-33', 5); k.line('M-23 -50H13M-20 -50V-33', 2.6, { color: 'sand' }); }, { card: 1 });
  const phoneBox = () => pic('mrsp/phone', -15, -26, 32, 54, k => { k.shape(P.rect(-13, -18, 26, 42, 3), { tint: 'umber', tone: 'r', gap: 1.9, hw: 0.9, w: 1.5 }); for (const x of [-6, 6]) k.shape(P.circle(x, -19, 5), { tint: 'gamboge', tone: 'round', gap: 1.3, hw: 0.7, w: 1.1 }); k.shape(P.circle(0, -3, 7.4), { tint: 'pearl', w: 1.1 }); k.shape(P.circle(0, -3, 3), { tint: 'card', w: 0.8 }); for (let i = 0; i < 8; i++) k.solid(P.circle(Math.cos(i / 8 * TAU) * 5.2, -3 + Math.sin(i / 8 * TAU) * 5.2, 0.9), 'ink'); k.shape('M-4 12L4 12L7 20H-7Z', { tint: 'ink', w: 0.9 }); });
  const receiver = () => pic('mrsp/receiver', -5, -14, 12, 28, k => { k.shape('M-3 -12H4V-5L1 -4V4L4 5V12H-3Z', { tint: 'night', tone: 'r', gap: 1.4, hw: 0.7, w: 1.2 }); });

  A.landlady = (r, o) => {
    const c = r.c, st = o.state, up = st === 'phone' || st === 'back', walking = up && Math.abs(o.x - (st === 'phone' ? o.desk : o.seat)) > 1, t = o.t + r.a, bell = o.ring > 0 || (st === 'phone' && walking), px = 600, py = F - 92;
    lamps(r, o);
    /* the telephone, on its hook or off it */
    put(c, phoneBox(), px + (bell ? Math.sin(r.t * 2.6) * 1.4 : 0), py); if (bell) { c.save(); c.strokeStyle = PAL.ink; c.lineWidth = 1.5; c.lineCap = 'round'; for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const a = -0.9 + i * 0.45, l = 17 + Math.sin(r.t * 0.9 + i) * 2; c.beginPath(); c.moveTo(px + q * Math.cos(a) * l, py - 17 + Math.sin(a) * l); c.lineTo(px + q * Math.cos(a) * (l + 7), py - 17 + Math.sin(a) * (l + 7)); c.stroke(); } c.restore(); }
    const off = st === 'phone' && !walking; if (!off) put(c, receiver(), px - 15, py - 2, { turn: bell ? Math.sin(r.t * 2.1) * 0.12 : 0 });
    if (up) {
      const rock = Math.sin(r.t * 0.12) * 0.06 * clamp(1 - t / 150, 0.15, 1); put(c, chair(), o.seat, F - 2, { turn: rock }); put(c, scarf(1), o.seat - 2, F - 46, { turn: rock }); for (const a of [0.9, -0.7]) put(c, needle(), o.seat - 6, F - 48, { turn: a + rock }); put(c, chairArm(), o.seat, F - 2, { turn: rock });
      const bob = walking ? Math.abs(Math.sin(r.t * 0.35)) * 3 : 0, nod = off ? Math.sin(r.t * 0.16) * 0.03 : 0; c.save(); c.translate(o.x, F - bob); c.rotate(walking ? Math.sin(r.t * 0.35) * 0.05 : nod * 0.6); r.shadow(0, bob, 40);
      put(c, standing(), 0, 0); for (let i = 0; i < 3; i++) put(c, rollers(), nod * -30 * (i + 1) * 0.3, -104 - i * 6.6);
      if (off) { put(c, receiver(), -13, -96, { turn: -0.2 + nod }); put(c, pic('mrsp/elbow', -32, -98, 26, 34, k => { k.shape('M-10 -76Q-24 -66 -28 -76L-19 -94L-12 -92L-17 -78Z', { tint: 'wine', w: 1.5 }); k.shape(P.circle(-15, -93, 4), { tint: 'flesh', w: 1.1 }); }), 0, 0); rope(c, [[-15, -84], [-22, -62], [-12, -52], [px - o.x - 8, -78]], 1, PAL.iron); }
      c.restore(); return;
    }
    const asleep = st === 'sleep' ? 1 : st === 'doze' ? ease.inOut(t / 70) : 0, breath = Math.sin(r.t * 0.042), f = asleep > 0.5 ? 'sleep' : st === 'stop' ? 'up' : st === 'look' ? 'look' : st === 'cross' ? 'cross' : 'down';
    const rock = asleep ? 0.05 * asleep + breath * 0.016 * asleep : st === 'knit' ? Math.sin(r.t * 0.055) * 0.045 : st === 'look' ? -0.09 * ease.out(t / 8) : st === 'cross' ? -0.1 + Math.sin(r.t * 0.9) * 0.02 : -0.02;
    c.save(); c.translate(o.x, F - 2); c.rotate(rock); put(c, chair(), 0, 0); put(c, seated(), 0, 0);
    const hy = f === 'down' ? 2 : 0, hx = f === 'look' ? -7 * ease.out(t / 8) : f === 'cross' ? -4 : lerp(0, 6, asleep), tilt = f === 'down' ? -0.16 + Math.sin(r.t * 0.11) * 0.03 : f === 'look' ? -0.06 : f === 'cross' ? Math.sin(r.t * 0.8) * 0.06 : lerp(0.02, 0.42, asleep);
    c.save(); c.translate(hx, -80 + hy); c.rotate(tilt); put(c, headOf(f), 0, 0);
    /* when she stops, the curlers come up a row at a time. When the last one is up, she looks. */
    const rows = st === 'stop' ? 1 + Math.floor(t / 40) : st === 'look' || st === 'cross' ? 3 : 0;
    for (let i = 0; i < 3; i++) { const on = i >= 3 - rows, since = st === 'stop' ? t - (2 - i) * 40 : 60, spring = on ? 9 + Math.sin(since * 0.7) * 6 * Math.exp(-since * 0.09) : 0, lift = [0, 1, 2].reduce((a, j) => a + (j <= i && j >= 3 - rows ? 1 : 0), 0) * (spring || 9) * 0.62; put(c, rollers(), 0, -14 - i * 6.6 - (on ? lift : 0), { turn: on ? Math.sin(r.t * 0.5 + i) * 0.05 : 0 }); }
    if (f === 'look') for (const q of [-5.6, 4.2]) { const l = 5 + Math.sin(r.t * 0.6 + q) * 1.6 + 7 * Math.max(0, 1 - t / 12); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, m = i % 2 ? 1.5 : l; c.lineTo(q + Math.cos(a) * m, Math.sin(a) * m); } c.fill(); }
    c.restore();
    const key = () => put(c, keyArt(), lerp(-1, 5, asleep), lerp(-53, -50, asleep), { turn: -rock + Math.sin(r.t * 0.05) * 0.1, sx: 1.25, sy: 1.25 }); if (asleep < 0.5) key();
    /* hands, needles, and whatever it is she is making */
    const ny = asleep ? lerp(-46, -50 - breath * 3, asleep) : -46, nx = lerp(-21, -8, asleep); put(c, scarf(asleep > 0.5 ? 1 : 0), nx + 3, ny + 2, { sy: 1 + breath * 0.05 * asleep }); if (st === 'cross') { put(c, pic('mrsp/shake', -34, -100, 40, 56, k => { k.shape('M4 -60Q-6 -50 -18 -64L-26 -82L-19 -86L-11 -70Z', { tint: 'wine', w: 1.5 }); k.shape(P.circle(-23, -86, 4.4), { tint: 'flesh', w: 1.2 }); }), 0, 0); put(c, needle(), -24, -92, { turn: -0.5 + Math.sin(r.t * 0.9) * 0.3 }); }
    const click = st === 'knit' ? Math.sin(r.t * 0.42) : 0; for (const q of [-1, 1]) if (!(st === 'cross' && q > 0)) put(c, needle(), nx + q * 1.6, ny - 1, { turn: q * (st === 'stop' ? 0.95 : asleep ? 1.25 : 0.62 + click * 0.26) }); put(c, arms(), nx + 21, ny + 46 + click * 0.7); put(c, chairArm(), 0, 0); if (asleep >= 0.5) key(); c.restore();      // and there it hangs, in front of everything
    /* wool */
    put(c, pic('mrsp/wool', -9, -18, 18, 20, k => { k.shape(P.circle(0, -8, 7.6), { tint: 'sap', tone: 'round', gap: 1.8, hw: 0.7, w: 1.3 }); k.line(P.arc(0, -8, 4.6, 0.1, 0.5), 1); k.line(P.arc(-1, -9, 5.6, 0.55, 0.95), 1); }), o.seat - 50, F, { turn: st === 'knit' ? r.t * 0.02 % TAU * 0 + Math.sin(r.t * 0.21) * 0.3 : 0 });
    if (asleep > 0.6) { snore(r, o.x + 26, F - 104); if (Math.sin(r.t * 0.05) > 0.7) { c.save(); c.translate(o.x + 10, F - 44); c.rotate(r.t * 0.03); c.fillStyle = PAL.card; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = i % 2 ? 1.6 : 7; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.restore(); } }
    if (st === 'stop') { c.save(); c.strokeStyle = PAL.ink; c.lineCap = 'round'; c.lineWidth = 1.8; for (let i = 0; i < 3; i++) { const a = Math.PI + (i - 1) * 0.42, l = 21 + Math.sin(r.t * 0.3) * 1.5; c.beginPath(); c.moveTo(o.x + Math.cos(a) * l, F - 82 + Math.sin(a) * l); c.lineTo(o.x + Math.cos(a) * (l + 6), F - 82 + Math.sin(a) * (l + 6)); c.stroke(); } c.restore(); }
  };
  /* What it is like to be looked at. */
  A.stare = (r, o) => {
    if (o.state !== 'look') return; const c = r.c, k = clamp(o.t / 6, 0, 1) * clamp((62 - o.t) / 10, 0, 1), x = o.x - 34, y = F - 82, far = S.x - 10;
    c.save(); c.globalAlpha = k * (0.9 + 0.1 * Math.sin(r.t * 0.7)); const g = c.createLinearGradient(x, 0, far, 0); g.addColorStop(0, 'rgba(255,252,226,0.7)'); g.addColorStop(1, 'rgba(255,252,226,0.16)'); c.fillStyle = g; const path = () => { c.beginPath(); c.moveTo(far, y - 118); c.lineTo(x, y - 7); c.lineTo(x, y + 9); c.lineTo(x - 110, F); }; path(); c.lineTo(far, F); c.closePath(); c.fill(); path(); c.strokeStyle = 'rgba(27,20,16,0.38)'; c.lineWidth = 1; c.stroke(); c.restore();
  };

  /* ---- 2.4 The Ironing Board ---- */
  const rooms4 = () => X.cloth('rooms4', (k, c) => {
    wall.stripes(k, 90, S.y - 6, 552, F - S.y + 6);
    /* where the bed was. The bed is extra. */
    k.solid('M306 424V300Q306 286 314 286Q322 286 322 300V352H494V330Q494 320 501 320Q508 320 508 330V424Z', 'prussian', 0.17); notice(k, 410, 316, 62, ['BED EXTRA'], { size: 8.4 }); dado(k, 90, F, 552, 34, '#8fa8a5');
    k.shape(P.rect(97, 214, 54, 5), { tint: 'sand', w: 1.1 }); for (const [x, q] of [[104, 9], [144, -9]]) k.shape(`M${x} 219V231L${x + q} 219Z`, { tint: 'umber', w: 0.9 }); notice(k, 124, 234, 46, ['NO CATS'], { size: 7.4 }); pickles(k, 232, 196, 0.94);
    /* the last man in here was a professor. He had the right idea and he was too thin. */
    k.at(414, 156, () => {
      k.shape(P.rect(-72, -54, 144, 112), { tint: 'card', w: 1.2 }); for (const q of [-1, 1]) k.solid(P.circle(q * 67, -49, 1.7), 'crimson'); k.text('FIG. 1', -46, -39, 9.4, { font: 'fat' });
      k.line('M-60 32H62', 1.4); k.line('M-20 32L-13 22L-6 32Z', 1.3); k.line('M-48 10L22 31', 2.2); k.line('M-49 5L-44 -5L-39 4M-44 -5V-17M-52 -17L-44 -13L-36 -17', 1.3); k.line(P.circle(-44, -20.4, 3.2), 1.2); k.line('M-50 -24H-38M-47.4 -24V-31H-40.6V-24', 1.3); k.line('M-58 -18V-6M-30 -18V-6', 1); k.line('M16 28L19 20L23 29M19 20V11M13 14L19 13L25 10', 1.3); k.line(P.circle(19, 8, 3), 1.2);
      k.shape(P.rect(40, -22, 20, 54), { tint: 'sand', w: 1.2 }); k.line('M50 -22V32', 0.9); for (const [x, y] of [[20, 0], [22, -7], [26, -11.6], [31, -11], [35, -6.4]]) k.solid(P.circle(x, y, 1.2), 'crimson'); k.solid(P.star(39, 1, 7, 2.6, 7), 'crimson'); k.text('?', 50, -26, 17, { font: 'fat', color: 'crimson' }); k.text('W × D = OW', 0, 49, 12, { font: 'text' });
    }, 0, -0.025);
    gasLamp(k, 316, 226); notice(k, 520, 204, 54, ['WAY OUT', 'BEHIND', 'WARDROBE'], { size: 9 }); k.line('M506 252H534M527 246L535 252L527 258', 2.4); boots(k, 540, F);
    /* the passage, and a bath with somebody in it */
    k.shape(P.rect(640, S.y - 6, 230, F - S.y + 6), { tint: '#e3d9bd', w: 0, blots: 14 }); wall.tiles(k, 646, 252, 224, F - 252); k.shape(P.rect(640, 247, 230, 6), { tint: 'sap', w: 0.9 }); boardSkirt(k, 640, F, 230); for (const w of [9, 6.4]) k.line('M676 34V236Q676 246 686 246H708', w, { color: w > 7 ? 'ink' : 'pearl', even: true }); for (const y of [90, 170]) k.shape(P.rect(669, y, 14, 7, 1), { tint: 'pearl', w: 0.9 });
    door(k, 740, F, null, { w: 50, h: 104, tint: '#8aa39a' }); notice(k, 740, 290, 54, ['BATH'], { size: 13 }); k.shape(P.rect(720, 352, 40, 11, 2), { tint: 'crimson', w: 1 }); k.text('ENGAGED', 740, 360.4, 7.6, { font: 'fat', color: 'card', sx: 0.86 });
    notice(k, 806, 150, 84, ['BATHS 6d', 'WATER EXTRA'], { size: 10 }); notice(k, 820, 330, 56, ['QUEUE'], { size: 11 }); k.line('M840 364H802M809 358L801 364L809 370', 2.2); for (const [x, t] of [[786, 'carmine'], [810, 'sap'], [834, 'night'], [856, 'sienna']]) for (const q of [-5, 4]) { k.shape(`M${x + q - 5} ${F}Q${x + q - 6} ${F - 6} ${x + q} ${F - 6}H${x + q + 4}V${F}Z`, { tint: t, w: 0.9 }); k.solid(P.circle(x + q - 2, F - 5.6, 1.7), 'card'); }
  }, { haze: 0.24 });
  G.SETS.rooms4 = { cloth: rooms4, back(r) { for (let i = 0; i < 4; i++) steam(r, 722 + i * 12, F - 4, 1, 30, 0.55, i * 0.29); } };

  /* A chest of drawers, as left by somebody looking for the other sock. */
  A.drawers = r => {
    const c = r.c, U = r.world.gus, on = i => (U && !U.away && U.ground && U.cx > [150, 192, 234][i] && U.cx < [192, 234, 290][i] && Math.abs(U.feet - F + 24 * (i + 1)) < 3 ? 1.4 : 0);
    const wood = (k, d, t) => k.shape(d, { tint: t || 'sienna', tone: 'br', gap: 2.2, hw: 0.8, w: 1.5 }), linen = (k, x, y, w) => { k.shape(P.rect(x, y, w, 7, 2), { tint: 'card', tone: 'b', dark: 0.5, gap: 1.8, hw: 0.6, w: 1.2 }); for (let i = 8; i < w - 4; i += 11) k.line(`M${x + i} ${y + 1}V${y + 6}`, 1.5, { color: ['rose', 'sky', 'sap'][(i / 11 | 0) % 3] }); };
    put(c, pic('drawers/chest', 228, -76, 68, 78, k => { for (const x of [240, 282]) k.shape(P.rect(x - 4, -5, 8, 6), { tint: 'umber', w: 1 }); wood(k, P.rect(236, -68, 52, 64)); k.line(P.rect(243, -60, 38, 48), 1); k.line(P.rect(247, -56, 30, 40), 0.7); k.shape(P.rect(234, -72, 56, 6, 1), { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.7, w: 1.4 }); }), 0, F + on(2));
    put(c, pic('drawers/mid', 184, -54, 56, 34, k => { wood(k, P.rect(194, -42, 44, 18)); linen(k, 195, -48, 40); k.shape(P.rect(191, -46, 6, 22, 1), { tint: 'honey', w: 1.4 }); k.shape(P.circle(188.6, -34, 2.8), { tint: 'gamboge', w: 1 }); k.shape('M206 -44H214V-30L220 -27Q221 -22 215 -22L206 -26Z', { tint: 'crimson', w: 1.2 }); k.line('M206 -40H214M206 -36H214', 1.3, { color: 'card' }); }), 0, F + on(1));
    put(c, pic('drawers/low', 142, -30, 98, 32, k => { wood(k, P.rect(152, -18, 86, 18)); linen(k, 153, -24, 82); k.shape(P.rect(149, -22, 6, 22, 1), { tint: 'honey', w: 1.4 }); k.shape(P.circle(146.6, -11, 2.8), { tint: 'gamboge', w: 1 }); k.shape('M160 -20H170L172 -4H167L165 -14L163 -4H158Z', { tint: 'card', w: 1.1 }); }), 0, F + on(0));
  };

  /* An ironing board, a rolling pin and a footstool. It has always been a see-saw, really. */
  A.board = (r, o) => {
    const c = r.c, wob = o.hit > 0 ? Math.sin(o.hit * 1.5) * o.hit / 24 : 0, yl = -62 + 48 * o.tip, yr = -14 - 48 * o.tip, a = Math.atan2(yr - yl, 130) + wob * 0.035;
    put(c, pic('see/stool', -30, -20, 60, 22, k => { for (const q of [-1, 1]) k.shape(`M${q * 14 - 3} -12H${q * 14 + 3}L${q * 22 + 3} 0H${q * 22 - 3}Z`, { tint: 'umber', w: 1.2 }); k.shape(P.rect(-24, -16, 48, 6, 2), { tint: 'sienna', tone: 'b', gap: 1.6, hw: 0.8, w: 1.4 }); }), o.x, F, { sy: 1 - Math.abs(wob) * 0.16, sx: 1 + Math.abs(wob) * 0.07 });
    put(c, pic('see/pin', -12, -8, 24, 16, k => { k.shape(P.rect(-11, -2, 22, 4, 2), { tint: 'crimson', w: 1 }); k.shape(P.circle(0, 0, 6), { tint: 'straw', tone: 'round', gap: 1.5, hw: 0.7, w: 1.3 }); }), o.x, F - 22, { turn: a * 2 });
    put(c, pic('see/plank', -82, -9, 164, 22, k => { k.shape('M-78 -4.5H70Q80 -4 80 0Q80 4 70 4.5H-78Z', { tint: 'sand', tone: 'b', gap: 1.8, hw: 0.8, w: 1.5 }); k.shape('M-72 -5H60V3Q55 8 50 3Q45 8 40 3Q35 8 30 3Q25 8 20 3Q15 8 10 3Q5 8 0 3Q-5 8 -10 3Q-15 8 -20 3Q-25 8 -30 3Q-35 8 -40 3Q-45 8 -50 3Q-55 8 -60 3Q-66 8 -72 3Z', { tint: 'card', tone: 'b', dark: 0.5, gap: 1.8, hw: 0.6, w: 1.2 }); k.shape('M-8 -3H8Q9 2 0 2.6Q-7 2 -8 -3Z', { tint: 'umber', w: 0.7 }); }), o.x, F + (yl + yr) / 2 + 10, { turn: a });
    [[-65, yl, 'GENTS'], [65, yr, 'LADIES']].forEach(([x, y, t], i) => { const down = (i ? 1 - o.tip : o.tip) > 0.9, sq = down && wob ? 1 - Math.abs(wob) * 0.28 : 1; put(c, pic('see/pad/' + t, -38, -4, 76, 20, k => { k.shape(P.rect(-35, 0, 70, 12, 4), { tint: 'mist', tone: 'b', gap: 1.9, hw: 0.7, w: 1.6 }); for (const q of [-30, -25.4, 25.4, 30]) k.line(`M${q} 1V11`, 1.4, { color: 'prussian' }); k.shape(P.rect(-21, 1.8, 42, 8.6, 1), { tint: 'card', w: 0.9 }); k.text(t, 0, 8.8, 7.6, { font: 'fat' }); }), o.x + x, F + y + (1 - sq) * 6, { sy: sq }); });
  };

  const WIND = (u, q) => { const e = 1 - u, p = [[104 + q * 260, F - 16 - q * 96], [430, F - 40 - q * 60], [520, 92 + q * 46], [770, 104 + q * 74]]; return [0, 1].map(i => e * e * e * p[0][i] + 3 * e * e * u * p[1][i] + 3 * e * u * u * p[2][i] + u * u * u * p[3][i]); };
  /* The whole room breathing out. */
  A.draught = (r, o) => {
    if (!o.wide) return; const c = r.c; c.save(); c.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const u = (r.t * (0.0062 + (i % 5) * 0.001) + i * 0.137) % 1, q = (i * 0.618) % 1, n = 14, line = () => { c.beginPath(); for (let j = 0; j <= n; j++) { const [x, y] = WIND(clamp(u + (j / n) * 0.17, 0, 1), q); c.lineTo(x, y + Math.sin(j * 0.7 + r.t * 0.12 + i) * 3); } };
      const [hx, hy] = WIND(clamp(u + 0.17, 0, 1), q), wy = hy + Math.sin(n * 0.7 + r.t * 0.12 + i) * 3; c.globalAlpha = Math.sin(u * Math.PI) * Math.min(1, o.open * 1.2); for (const [w, s] of [[3.6, 'rgba(27,20,16,0.4)'], [2.2, PAL.card]]) { c.lineWidth = w; c.strokeStyle = s; line(); if (i % 3 === 0) { c.arc(hx, wy - 6, 6, Math.PI / 2, -Math.PI * 0.95, true); } c.stroke(); }
    }
    c.restore(); for (let i = 0; i < 4; i++) { const u = (r.t * 0.0046 + i * 0.27) % 1, [x, y] = WIND(u, 0.2 + i * 0.2); put(c, blown(i), x, y - Math.sin(u * 9 + i) * 8, { turn: r.t * 0.05 * (i % 2 ? 1 : -1) + i, alpha: Math.min(1, Math.sin(u * Math.PI) * 3) * o.open }); }
  };
  const blown = i => pic('blown/' + i, -11, -11, 22, 22, k => { if (i === 0) { k.shape('M-8 -6L6 -8L8 5L-6 8Z', { tint: 'card', w: 1.1 }); k.line('M-5 -3L4 -4M-4 0L5 -1M-4 3L3 2', 0.8); } else if (i === 1) k.shape('M-4 -9H4V2L9 5Q10 9 4 9L-4 6Z', { tint: 'crimson', w: 1.2 }); else if (i === 2) { k.shape('M-9 -2Q0 -8 9 -2Q2 5 -9 -2Z', { tint: 'card', w: 1 }); k.line('M-9 -2L7 -2', 0.7); } else { k.shape('M-8 -5H8L5 7H-5Z', { tint: 'straw', w: 1.1 }); k.line('M-6 -1H6', 1); } }, { card: 1 });

  /* The wardrobe is number four and a half. He has put his boots out. */
  const leaf = () => pic('robe/door', -3, -232, 50, 226, k => { k.shape(P.rect(0, -226, 43, 216), { tint: 'sienna', tone: 'r', gap: 2.4, hw: 0.9, w: 1.5 }); k.shape(P.oval(21.5, -160, 13, 44), { tint: 'honey', w: 1.1 }); k.shape(P.oval(21.5, -160, 10, 40), { tint: 'mist', tone: 'br', dark: 0.5, gap: 2.6, hw: 0.7, w: 1 }); k.line('M15 -150L27 -182M17 -136L30 -168', 1, { color: 'card' }); k.line(P.rect(7, -96, 29, 76), 1); k.line(P.rect(11, -92, 21, 68), 0.7); k.shape(P.circle(38, -108, 3), { tint: 'gamboge', w: 1 }); });
  const inside = () => pic('robe/inside', 546, -242, 98, 244, k => {
    k.shape(P.rect(550, -240, 90, 240), { tint: '#4a3126', tone: 'column', gap: 2.6, hw: 0.9, w: 1.5 }); k.line('M553 -222H637', 2.6, { color: 'pearl' });
    for (const [x, t] of [[566, 'night'], [584, 'sap'], [604, 'wine'], [622, 'slate']]) { k.line(`M${x} -222V-216`, 1.4); k.shape(`M${x - 9} -208Q${x} -219 ${x + 9} -208L${x + 8} -168H${x - 8}Z`, { tint: t, tone: 'r', gap: 1.9, hw: 0.8, w: 1.2 }); }
    for (const [x, y, w, t] of [[622, -86, 24, 'rose'], [620, -103, 20, 'mist'], [568, -86, 22, 'straw']]) { k.shape(P.rect(x - w / 2, y - 11, w, 17, 1), { tint: t, w: 1.1 }); k.shape(P.rect(x - w / 2 - 1, y - 14, w + 2, 5, 1), { tint: t, w: 1 }); }
    for (const y of [-160, -80]) { k.shape(P.rect(552, y, 86, 6), { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.7, w: 1.3 }); }
  });
  /* the lodger in it, who paid in advance */
  const tenant = up => pic('robe/lodger/' + up, 556, -76, 80, 76, k => {
    k.shape('M566 -2Q562 -34 584 -36Q606 -36 604 -2Z', { tint: 'sky', tone: 'r', gap: 2, hw: 0.7, w: 1.3 }); k.shape('M588 -2Q592 -30 612 -28Q628 -22 626 -2Z', { tint: 'sky', tone: 'r', gap: 2, hw: 0.7, w: 1.3 }); for (const x of [612, 626]) k.shape(`M${x - 6} -2Q${x - 6} -9 ${x + 2} -8Q${x + 8} -7 ${x + 7} -2Z`, { tint: 'flesh', w: 1.1 }); k.shape(P.oval(585, -46, 11, 12.4), { tint: 'flesh', tone: 'r', dark: 0.6, gap: 1.9, hw: 0.7, w: 1.3 });
    if (up) { for (const x of [580, 589]) { k.shape(P.circle(x, -48, 3), { tint: 'card', w: 0.9 }); k.solid(P.circle(x + 0.8, -48, 1.2), 'ink'); } k.line('M582 -39H588', 1.4); } else { k.line('M577 -47Q580 -45 583 -47M587 -47Q590 -45 593 -47', 1.2); k.shape(P.oval(586, -39.4, 2.6, 2), { tint: 'wine', w: 0.8 }); }
    k.line('M577 -43Q584 -40 586 -43Q590 -40 595 -43', 2); k.shape('M573 -52Q574 -70 592 -66Q606 -64 612 -52L606 -50Q600 -58 597 -54Z', { tint: 'card', tone: 'r', dark: 0.6, gap: 1.8, hw: 0.7, w: 1.3 }); k.shape(P.circle(609, -50, 3.4), { tint: 'crimson', w: 1 });
  });
  A.wardrobe = (r, o) => {
    const c = r.c, u = ease.out(o.open), sh = o.shudder > 0 ? Math.sin(o.shudder * 1.9) * o.shudder * 0.09 : 0, x = sh, gap = o.shudder > 0 ? Math.abs(sh) * 0.05 : 0; const since = o.wide ? o.wide + r.a : 0;
    put(c, pic('partition', 632, S.y - 6, 28, F - S.y + 8, k => { cut(k, 640, S.y - 6, 11, 70 - S.y); cut(k, 640, 184, 11, F - 184); for (const y of [181, 62]) k.shape(P.rect(635, y, 21, 5, 1), { tint: 'sand', w: 1.2 }); }, { card: 0 }), 0, 0);
    /* the window: shut, edge on; open, slapping about in the passage */
    put(c, pic('robe/sash', -2, -2, 48, 118, k => { k.shape(P.rect(0, 0, 44, 113), { tint: 'card', w: 1.3 }); for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) k.shape(P.rect(4 + i * 19, 4 + j * 27, 17, 24), { tint: 'sky', tone: 'br', dark: 0.5, gap: 2.4, hw: 0.6, w: 0.9 }); }), 640, 67, { sx: lerp(0.15, 0.82 + Math.sin(r.t * 0.33) * 0.12, u) });
    put(c, inside(), x, F); if (u > 0.05) { put(c, tenant(since > 14 && since < 150), 0, F); if (since > 190) snore(r, 604, F - 58); }
    const d = lerp(1 - gap, -0.36 + Math.sin(r.t * 0.27) * 0.05 * u, u); put(c, leaf(), 551 + x, F, { sx: Math.abs(d) < 0.02 ? 0.02 : d }); put(c, leaf(), 639 + x, F, { sx: Math.abs(d) < 0.02 ? -0.02 : -Math.max(d, -0.12) });
    if (u < 0.5) put(c, pic('robe/plate', -9, -6, 18, 13, k => { k.shape(P.oval(0, 0, 8, 5.6), { tint: 'card', w: 1 }); k.text('4½', 0, 3.2, 8.4, { font: 'fat' }); }, { card: 0.8 }), 572.5 + x, F - 214);
    put(c, pic('robe/top', 544, -244, 102, 246, k => { k.shape(P.rect(547, -240, 95, 12, 1), { tint: 'sienna', tone: 'b', gap: 1.8, hw: 0.8, w: 1.6 }); k.line('M549 -232H640', 1); for (let i = 0; i < 9; i++) k.solid(P.oval(556 + i * 9.6, -239.4, 4.6, 1.5), 'pearl', 0.8); k.shape(P.rect(547, -9, 95, 9, 1), { tint: 'umber', tone: 'b', gap: 1.8, hw: 0.8, w: 1.5 }); }, { card: 1 }), x, F);
    /* curtains, which have been waiting years for this */
    const b = u * (0.9 + 0.1 * Math.sin(r.t * 0.31)), q = Math.sin(r.t * 0.29) * 9 * u, s = Math.sin(r.t * 0.04) * 1.4; c.save(); c.lineJoin = 'round'; const sheet = () => { c.beginPath(); c.moveTo(620, 74); c.quadraticCurveTo(lerp(618, 646, b), lerp(112, 78, b), lerp(616, 684, b) + s, lerp(152, 92, b) + q); c.lineTo(lerp(637, 690, b) + s, lerp(152, 122, b) + q * 0.6); c.quadraticCurveTo(lerp(636, 652, b), lerp(112, 112, b), 639, 74); c.closePath(); };
    sheet(); c.strokeStyle = PAL.card; c.lineWidth = 4.6; c.stroke(); c.fillStyle = PAL.rose; c.fill(); c.save(); c.clip(); c.strokeStyle = PAL.carmine; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(622 + i * 5, 74); c.quadraticCurveTo(lerp(620 + i * 5, 650, b), lerp(112, 84 + i * 8, b), lerp(618 + i * 5, 688, b) + s, lerp(154, 96 + i * 8, b) + q); c.stroke(); } c.restore(); sheet(); c.strokeStyle = PAL.ink; c.lineWidth = 1.6; c.stroke(); c.restore();
  };
  function snore(r, x, y, s) { const c = r.c; s = s || 1; c.save(); c.fillStyle = PAL.ink; c.textAlign = 'center'; for (let i = 0; i < 3; i++) { const u = (r.t * 0.006 + i / 3 + y * 0.01) % 1; c.globalAlpha = Math.sin(u * Math.PI); c.font = G.font((9 + u * 13) * s, 'fat'); c.fillText('z', x + (u * 26 + Math.sin(u * 7) * 4) * s, y - u * 52 * s); } c.restore(); }

  /* FEATHER, folded once and jammed in the window to stop the noise. */
  A.wedge = (r, o) => {
    const c = r.c, p = 0.5 + 0.5 * Math.sin(r.t * 0.09), g = c.createRadialGradient(o.x, o.feet - 24, 4, o.x, o.feet - 24, 40); g.addColorStop(0, `rgba(255,222,130,${0.5 + 0.25 * p})`); g.addColorStop(1, 'rgba(255,222,130,0)'); c.fillStyle = g; c.fillRect(o.x - 42, o.feet - 66, 84, 84);
    c.save(); c.translate(o.x, o.feet - 25); c.rotate(0.16 + (r.t % 170 < 22 ? Math.sin(r.t * 1.7) * 0.05 : 0)); G.props.cardFace(r, o.word, 'edie', 0, 0, 0.7); c.strokeStyle = 'rgba(27,20,16,0.4)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-16, -8); c.lineTo(16, -13); c.stroke(); c.restore();
  };

  /* Downstairs, and what downstairs has in its hand. */
  A.broom = (r, o) => {
    if (!o.used) return; const c = r.c, t = o.t + r.a, u = t >= 0 && t < 66 ? (t % 22) / 13 : 2, up = u < 1 ? Math.sin(u * Math.PI) * 25 : 0;
    if (up > 0.5) { c.save(); c.beginPath(); c.rect(o.x - 14, F - 60, 28, 61); c.clip(); put(c, pic('broom', -6, -4, 12, 44, k => { k.shape(P.rect(-3, 0, 6, 40, 3), { tint: 'honey', tone: 'r', gap: 1.4, hw: 0.8, w: 1.3 }); k.line('M-3 9H3M-3 12H3', 1.6, { color: 'crimson' }); }), o.x, F - up); c.restore(); if (u < 0.6) { c.save(); c.strokeStyle = PAL.ink; c.lineWidth = 1.7; c.lineCap = 'round'; for (const a of [-2.4, -1.95, -1.2, -0.75]) { c.beginPath(); c.moveTo(o.x + Math.cos(a) * 12, F - up + Math.sin(a) * 12); c.lineTo(o.x + Math.cos(a) * 19, F - up + Math.sin(a) * 19); c.stroke(); } c.restore(); } }
    put(c, pic('broom/hole', -12, -5, 24, 9, k => { k.shape('M-9 2L-6 -1L-8 -4L-3 -1L0 -3L2 -1L7 -4L6 -1L9 2Z', { tint: 'sand', w: 1 }); k.solid('M-6 2Q0 -1.4 6 2Z', 'ink'); }, { card: 0 }), o.x, F);
  };
  A.slam = (r, e) => {
    if (e.kind === 'slammed') { r.puff(345, F, 8, 1.3); r.puff(570, TOP + 18, 5, 0.9); r.puff(616, TOP + 18, 5, 0.9); if (e.who) r.burst(475, F - 62, 46, 'card'); }
    if (e.kind === 'sagged') r.puff(345, F, 3, 0.6);
    if (e.kind === 'gust') r.puff(640, 150, 9, 1.3);
  };

  /* ---- 2.5 Up and Down ---- */
  const rooms5 = () => X.cloth('rooms5', (k, c) => {
    wall.roses(k, 90, S.y - 6, 330, TOP - S.y + 6); dado(k, 90, TOP, 330, 26); wall.stripes(k, 90, TOP + 12, 330, MID - TOP - 12); dado(k, 90, MID, 330, 28, '#8fa8a5'); wall.trellis(k, 90, MID + 12, 330, F - MID - 12); dado(k, 90, F, 330, 30);
    /* top landing: where the bath came from, and nobody saw it leave */
    door(k, 330, TOP, null, { h: 84, w: 40, tint: '#8aa39a' }); k.shape(P.rect(312, 96, 36, 11, 1), { tint: 'card', w: 0.9 }); k.text('BATH', 330, 105, 9.4, { font: 'fat' }); notice(k, 268, 84, 66, ['PLEASE DO', 'NOT REMOVE'], { size: 8.6 }); k.line('M252 120H284', 1); k.line('M268 112V120', 1); k.shape('M257 120H279V146H257Z', { tint: 'card', tone: 'b', dark: 0.5, gap: 2, hw: 0.6, w: 1 }); k.line('M257 128H279M257 132H279', 1.2, { color: 'carmine' }); pickles(k, 186, 108, 0.62); k.shape('M118 168L121 140H137L140 168Z', { tint: 'sienna', w: 1 }); for (const [x, y, q] of [[122, 128, -0.5], [129, 120, 0], [137, 128, 0.5]]) k.shape(P.oval(x, y, 4.4, 13, q), { tint: 'emerald', w: 0.9 });
    /* first floor */
    door(k, 232, MID, '3'); door(k, 306, MID, '4'); boots(k, 268, MID); notice(k, 126, 196, 60, ['STAIRS ARE', 'PUT AWAY', 'AT TEN'], { size: 8.6 }); notice(k, 172, 236, 50, ['NO CATS'], { size: 8 });
    /* the hall */
    pickles(k, 196, 356, 0.86); k.at(268, F, () => { k.shape(P.rect(-26, -34, 52, 4), { tint: 'sienna', w: 1 }); k.line('M-21 -30L-23 0M21 -30L23 0', 2); k.shape(P.rect(-9, -56, 18, 22, 2), { tint: 'umber', w: 1 }); k.shape(P.circle(0, -45, 5), { tint: 'pearl', w: 0.9 }); k.line('M-13 -58Q0 -66 13 -58', 4); }); notice(k, 268, 322, 70, ['NO CALLS', 'AFTER EIGHT'], { size: 8.4 }); k.at(126, F, () => { k.line('M0 0V-84', 3); k.line('M-13 0L0 -8L13 0', 2.4); for (const [q, y] of [[-1, -80], [1, -72], [-1, -62]]) k.line(`M0 ${y}Q${q * 11} ${y + 3} ${q * 12} ${y - 7}`, 1.8); k.shape('M4 -72Q19 -70 17 -52L14 -24H3Z', { tint: 'night', tone: 'r', gap: 2, hw: 0.7, w: 1.1 }); });
    for (const y of [TOP, MID]) hollow(k, 90, y, 330);
    /* the doors she comes out of, on every floor */
    for (const [y, h] of [[MID, 96], [F, 104]]) { k.shape(P.rect(370, y - h - 4, 40, h + 4), { tint: 'sand', w: 1 }); k.shape(P.rect(374, y - h, 32, h), { tint: '#9c6a48', tone: 'r', dark: 0.6, gap: 2.4, hw: 0.7, w: 1.1 }); for (const [a, b] of [[8, 0.42], [h * 0.56, 0.34]]) k.line(P.rect(378, y - h + a, 24, h * b), 0.8); }
    /* the well. The stairs are away; you can see where they go. */
    wall.brick(k, 420, S.y - 6, 154, F - S.y + 6, '#8d7467'); k.hatch(P.rect(420, S.y - 6, 154, F - S.y + 6), { tone: (x, y) => 0.18 + 0.5 * Math.abs((x - 497) / 77) + 0.16 * (y / 424), gap: 3, w: 0.8, angle: 0.25 });
    for (const y0 of [TOP, MID]) for (let i = 0; i < 11; i++) k.line(`M${574 - i * 14} ${y0 + i * 11.6}V${y0 + (i + 1) * 11.6}H${574 - (i + 1) * 14}`, 1.2, { color: 'card', alpha: 0.34 });
    notice(k, 540, 330, 50, ['MIND THE', 'STAIRS'], { size: 8.6 }); cut(k, 574, S.y - 6, 12, F - S.y + 6);
    /* and who lives on the other side of it */
    wall.roses(k, 586, S.y - 6, 284, TOP - S.y + 6); dado(k, 586, TOP, 284, 22); wall.stripes(k, 586, TOP + 12, 284, MID - TOP - 12); dado(k, 586, MID, 284, 22, '#8fa8a5'); wall.damask(k, 586, MID + 12, 284, F - MID - 12); dado(k, 586, F, 284, 22, '#8a5a44'); for (const y of [TOP, MID]) { k.shape(P.rect(586, y, 284, 12), { tint: 'sand', tone: 'b', gap: 1.8, hw: 0.7, w: 1 }); }
    X.windowPane(k, 792, 92, 40, 38, false, { curtain: false }); k.solid(P.circle(820, 104, 5), 'card'); k.at(620, TOP, () => { k.line('M-22 -4H22', 3.4); for (const q of [-20, 20]) k.shape(P.circle(q, -8, 8), { tint: 'night', tone: 'round', gap: 1.6, hw: 0.8, w: 1.1 }); }); notice(k, 640, 100, 62, ['NO LIFTING'], { size: 8.4 });
    k.at(822, 214, () => { k.line('M0 -20V-14', 1.4); k.line(P.oval(0, 2, 14, 17), 1.6); for (const q of [-7, 0, 7]) k.line(`M${q} -14V18`, 0.8); k.line('M-14 16H14', 2.4); k.shape('M-5 10Q-6 -4 1 -5Q7 -4 5 4L2 14Z', { tint: 'emerald', w: 1 }); k.shape('M5 -2L9 0L5 2Z', { tint: 'straw', w: 0.6 }); }); framed(k, 636, 224, 34, 24, 'sky', () => { k.shape('M-18 8L-6 -4L2 4L9 -2L18 8V14H-18Z', { tint: 'sap', w: 0.8 }); });
    k.at(828, F, () => { k.shape(P.rect(-24, -26, 48, 26), { tint: 'sienna', tone: 'r', gap: 2, hw: 0.7, w: 1.1 }); k.line('M-20 -13H20', 0.9); for (const y of [-19, -7]) k.solid(P.circle(0, y, 1.6), 'gamboge'); k.shape('M-14 -26Q-16 -40 -10 -40Q-4 -40 -6 -26Z', { tint: 'sky', w: 1 }); k.shape('M4 -26V-38H16V-26Z', { tint: 'card', w: 1 }); k.line('M6 -34H14M6 -31H14', 0.7); }); framed(k, 640, 350, 44, 28, 'card', () => k.text('HUSH', 0, 4.4, 11.5, { font: 'fat' }));
  }, { haze: 0.24 });
  /* Three beds. Whoever is in them sits up when a bath goes by, and thinks no more about it. */
  const bunk = (kind, up) => pic(`bunk/${kind}/${up}`, -76, -66, 152, 68, k => {
    for (const [x, h] of [[-66, 44], [62, 30]]) { k.shape(P.rect(x - 2, -h, 5, h, 1), { tint: 'iron', w: 1.1 }); k.shape(P.circle(x + 0.5, -h - 2, 3.4), { tint: 'straw', w: 1 }); } k.shape(P.rect(-64, -18, 126, 8), { tint: 'card', w: 1.1 }); k.shape(P.rect(-60, -26, 34, 9, 4), { tint: 'card', tone: 'b', dark: 0.5, gap: 1.8, hw: 0.6, w: 1.1 });
    if (up) lodger(k, -40, -20, kind); else k.at(-22, -26, () => lodger(k, 0, 0, kind, true), 0.94, -Math.PI / 2);
    k.shape(up ? 'M-28 -19Q-26 -27 -14 -28Q14 -30 26 -26Q40 -34 48 -24L60 -19V-9H-28Z' : 'M-30 -18Q-32 -36 -18 -37Q14 -39 28 -31Q42 -38 50 -27L60 -19V-9H-30Z', { tint: { strong: 'rose', thin: 'sky', parrot: 'sap', lady: 'straw' }[kind] || 'mist', tone: 'b', gap: 2.2, hw: 0.7, w: 1.4 }); k.line(up ? 'M-26 -14H58' : 'M-28 -14H58', 1.2, { color: 'card' });
  });
  const BEDS = [[720, TOP, 'strong'], [716, MID, 'lady'], [722, F, 'thin']];
  G.SETS.rooms5 = { cloth: rooms5, back(r) {
    const c = r.c, b = r.world.bath; if (!b) { for (const [x, y, kind] of BEDS) put(c, bunk(kind, 0), x, y); return; }
    BEDS.forEach(([x, y, kind], i) => { const n = b.woke[i] + r.a, up = b.woke[i] && n < 130, hop = up && n < 12 ? Math.sin(n / 12 * Math.PI) * 7 : 0; put(c, bunk(kind, up ? 1 : 0), x, y - hop, { sy: up ? 1 : 1 + Math.sin(r.t * 0.045 + i) * 0.025 }); if (!up) snore(r, x - 44, y - 42, 0.7); });
  } };

  /* A window in the roof. It opens for a draught, and shuts for anything else. */
  A.skylight = (r, o) => {
    const c = r.c, u = ease.out(o.at), k = 0.16 + 0.2 * u, g = c.createLinearGradient(0, 70, 0, 380); g.addColorStop(0, `rgba(214,232,255,${k + 0.16})`); g.addColorStop(1, 'rgba(214,232,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(440, 74); c.lineTo(556, 74); c.lineTo(574, 380); c.lineTo(420, 380); c.closePath(); c.fill();
    put(c, pic('sky/hole', 418, 60, 158, 46, k_ => { k_.shape('M424 62H570L558 100H436Z', { tint: 'card', w: 1.4 }); clipped(k_, 'M430 64H564L554 95H440Z', () => { k_.shape('M424 60H570V100H424Z', { tint: 'night', tone: 'b', gap: 2.4, hw: 0.7, w: 0 }); k_.shape(P.circle(530, 80, 7), { tint: 'straw', w: 0.9 }); for (const [x, y] of [[448, 78], [468, 88], [486, 77], [505, 90], [548, 90]]) k_.solid(P.star(x, y, 2.6, 0.9, 4), 'card'); }); k_.line('M430 64L440 95H554L564 64', 1.4); }, { card: 0 }), 0, 0);
    for (const q of [-1, 1]) { const w = lerp(1, 0.16, u); put(c, pic('sky/leaf', 0, 62, 62, 34, k_ => { k_.shape('M0 64H60L56 94H0Z', { tint: 'sky', tone: 'br', dark: 0.4, gap: 2.6, hw: 0.6, w: 1.3 }); k_.line('M20 64V94M40 64L38 94M0 79H58', 1.3); }, { card: 0 }), 497 + q * lerp(0, 64, u), Math.sin(r.t * 0.5) * u * 1.5, { sx: q * w, alpha: 0.92 }); }
    notice3(r);
  };
  /* under the shelf, and round it */
  const notice3 = r => put(r.c, pic('sky/roof', -28, -2, 56, 44, k => { notice(k, 0, 0, 44, ['ROOF'], { size: 11 }); k.line('M14 36H-8V27M-14 33L-8 26L-2 33', 2.4); }, { card: 0 }), 550, 185);
  /* The geyser. Hot was never promised. */
  A.geyser = (r, o) => {
    const c = r.c, q = o.shake > 0 ? o.shake / 54 : 0;
    put(c, pic('geyser/pipe', -4, -78, 26, 26, k => { for (const w of [6.4, 4]) k.line('M4 -52V-60Q4 -65 9 -65H20', w, { color: w > 5 ? 'ink' : 'pearl', even: true }); }, { card: 0 }), o.x, o.y);
    put(c, pic('geyser', -26, -62, 46, 66, k => { for (const x of [-9, 9]) k.line(`M${x} -6L${x * 1.2} 0`, 2.6); k.line('M-13 -17H-19V-12', 3.4); k.line('M-13 -17H-19V-12', 1.4, { color: 'pearl' }); k.shape(P.circle(-16, -21, 2.4), { tint: 'crimson', w: 0.8 }); k.shape(P.rect(-14, -46, 28, 41, 3), { tint: 'sienna', tone: 'r', gap: 1.9, hw: 0.8, w: 1.4 }); k.shape('M-14 -44Q-12 -57 0 -57Q12 -57 14 -44Z', { tint: 'sienna', tone: 'r', gap: 1.9, hw: 0.8, w: 1.3 }); k.line('M-14 -43H14M-14 -9H14', 1.4); k.shape(P.rect(-13, -37, 26, 12, 1), { tint: 'card', w: 1 }); k.text('TEPID', 0, -27.9, 8.6, { font: 'fat', sx: 0.72 }); }, { card: 1.2 }), o.x + Math.sin(o.shake * 1.9) * q * 1.8, o.y - Math.abs(Math.sin(o.shake * 0.8)) * q * 2.4, { turn: Math.sin(o.shake * 1.3) * q * 0.06 });
    if (q > 0) { steam(r, o.x - 2, o.y - 56, 3, 26, 0.8); for (const f of [0, 0.4]) { const u = (1 - q) * 1.8 - f; if (u > 0 && u < 1) put(c, pic('drop', -4, -6, 8, 11, k => k.shape('M0 -5Q4 1 0 4Q-4 1 0 -5Z', { tint: 'sky', w: 0.9 }), { card: 0.7 }), o.x - 19, o.y - 10 + u * u * 8, { sx: 0.7, sy: 0.7 }); } }
  };
  /* Something to stop him walking straight through to the ground floor. */
  A.rail = r => put(r.c, pic('towelrail', -6, -46, 40, 48, k => { k.shape(P.rect(-3, -40, 5, 40), { tint: 'honey', tone: 'r', gap: 1.4, hw: 0.8, w: 1.3 }); k.shape(P.circle(-0.5, -42, 3.6), { tint: 'gamboge', tone: 'round', gap: 1.2, hw: 0.7, w: 1.1 }); k.line('M2 -35H28', 3.6); k.line('M2 -35H28', 1.6, { color: 'honey' }); k.shape('M8 -36H25V-10H8Z', { tint: 'card', tone: 'b', dark: 0.5, gap: 2, hw: 0.6, w: 1.2 }); k.line('M8 -18H25M8 -14H25', 1.4, { color: 'carmine' }); }), 504, TOP);

  /* A bath, four feet, one duck. */
  const tubBack = () => pic('bath/back', -46, -46, 92, 18, k => { k.shape(P.oval(0, -37, 42, 6), { tint: 'pearl', tone: 'b', gap: 1.8, hw: 0.7, w: 1.5 }); });
  const tub = () => pic('bath/front', -50, -44, 100, 48, k => {
    for (const q of [-1, 1]) { k.shape(`M${q * 24} -8Q${q * 34} -8 ${q * 33} -2L${q * 38} 0H${q * 24}Q${q * 27} -4 ${q * 22} -6Z`, { tint: 'gamboge', tone: 'r', gap: 1.4, hw: 0.7, w: 1.2 }); }
    k.shape('M-43 -37Q-42 -5 -24 -5H24Q42 -5 43 -37Q0 -30 -43 -37Z', { tint: 'card', tone: 'br', dark: 0.8, gap: 2.2, hw: 0.8, w: 1.7 }); k.shape('M-46 -40Q0 -31 46 -40Q48 -35 43 -34Q0 -26 -43 -34Q-48 -35 -46 -40Z', { tint: 'card', tone: 'b', gap: 1.6, hw: 0.7, w: 1.5 }); k.line('M-32 -24Q-30 -12 -22 -10', 1.1);
  });
  const suds = i => pic('bath/suds/' + i, -12, -10, 24, 16, k => { for (const [x, y, q] of [[[-5, -1, 5], [3, -3, 6], [8, 1, 3.6]], [[-6, 0, 4], [0, -2, 5.4], [6, 0, 4.4]]][i]) k.shape(P.circle(x, y, q), { tint: 'card', tone: 'b', dark: 0.4, gap: 1.6, hw: 0.5, w: 0.9 }); }, { card: 0 });
  const duck = () => pic('bath/duck', -10, -14, 22, 18, k => { k.shape('M-9 -5Q-4 -3 0 -5Q8 -6 8 1Q0 5 -6 2Q-9 -1 -9 -5Z', { tint: 'straw', tone: 'b', gap: 1.6, hw: 0.7, w: 1.1 }); k.shape(P.circle(3, -8, 4.2), { tint: 'straw', w: 1.1 }); k.shape('M6.6 -8.6L11 -7L6.6 -5.6Z', { tint: 'crimson', w: 0.7 }); k.solid(P.circle(4, -9, 0.9), 'ink'); });
  A.bath = (r, o) => {
    const c = r.c, U = r.world.gus, q = o.in ? r.pos(U) : { x: o.x, y: o.feet }, y = q.y, s = o.slop / 44, v = o.in ? U.vy : o.vy, turn = Math.abs(v) > 3 ? Math.sin(r.t * 0.7) * 0.05 : Math.sin(r.t * 1.1) * 0.04 * s;
    if (o.blow > 0) gale(r, o.blow / 220);
    if (o.state === 'lift') for (const x of [-38, 38]) rope(c, [[o.x + x, S.y - 6], [o.x + x, y - 34]], 1.8);
    c.save(); c.translate(o.x, y); c.rotate(turn); put(c, tubBack(), 0, 0);
    if (o.in && !U.shape && r.puppet) { c.save(); c.beginPath(); c.rect(-70, -160, 140, 128); c.clip(); c.translate(-o.x, -y + 7 - Math.sin(r.t * 0.05) * 0.8 - s * 4); const un = U.unseen, g = U.ground; U.unseen = false; U.ground = null; const vy = U.vy; if (g) U.vy = 0; if (g) U.ground = g; r.person(U, 0); U.vy = vy; U.unseen = un; U.ground = g; c.restore(); }
    for (let i = 0; i < 5; i++) put(c, suds(i % 2), -30 + i * 14.6, -35 + Math.sin(r.t * 0.06 + i * 1.7) * 1.2 - s * Math.abs(Math.sin(r.t * 0.5 + i)) * 9);
    put(c, tub(), 0, 0);
    const fly = Math.abs(v) > 3 ? Math.min(22, Math.abs(v) * 2) : s * 16 * Math.abs(Math.sin(o.slop * 0.36)); put(c, duck(), -27, -39 - fly + Math.sin(r.t * 0.07) * 1.1, { turn: Math.sin(r.t * 0.05) * 0.1 + fly * 0.02 });
    if (o.cups) { put(c, pic('bath/shelf', -4, -6, 52, 9, k => k.shape(P.rect(-2, -4, 46, 5, 1), { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.7, w: 1.2 })), 4, -39); for (let i = 0; i < Math.min(3, o.cups); i++) put(c, cuppa(), 20 + (i % 2) * 5 + i * 1.6, -43 - i * 11.6, { turn: Math.sin(r.t * 0.09 + i) * 0.03 * (i + 1), sx: 0.92, sy: 0.92 }); }
    c.restore();
    if (o.slop > 0) for (let i = 0; i < 9; i++) { const u = 1 - s, a = -Math.PI * (0.12 + 0.095 * i), d = 18 + 54 * u, h = -34 * u + 74 * u * u; c.globalAlpha = 1 - u; put(c, pic('drop', -4, -6, 8, 11, k => k.shape('M0 -5Q4 1 0 4Q-4 1 0 -5Z', { tint: 'sky', w: 0.9 }), { card: 0.7 }), o.x + Math.cos(a) * d * 1.2, y - 40 + Math.sin(a) * d * 0.5 + h); c.globalAlpha = 1; }
  };
  /* Out of the hall, up the well and away over the roofs. */
  function gale(r, k) { const c = r.c; c.save(); c.beginPath(); c.rect(420, S.y - 6, 154, F - S.y); c.clip(); c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const u = (r.t * (0.019 + (i % 4) * 0.004) + i * 0.173) % 1, x = 428 + ((i * 61) % 142), y = lerp(F + 10, S.y - 60, u); c.globalAlpha = Math.min(1, k * 2.4) * Math.sin(u * Math.PI); for (const [w, s] of [[3.8, 'rgba(27,20,16,0.45)'], [2.2, PAL.card]]) { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); for (let j = 0; j < 9; j++) c.lineTo(x + Math.sin(j * 0.6 + i + r.t * 0.1) * 4, y + j * 9); c.stroke(); } } c.restore(); for (let i = 0; i < 5; i++) { const u = (r.t * 0.012 + i * 0.21) % 1; put(c, blown(i % 4), 440 + ((i * 47) % 116) + Math.sin(u * 8 + i) * 12, lerp(F, 60, u), { turn: r.t * 0.08 + i, alpha: Math.min(1, k * 3) * Math.min(1, Math.sin(u * Math.PI) * 3) }); } }

  /* She is on every landing, with a cup. */
  A.tea = (r, o) => {
    if (o.out <= 0.01) return; const c = r.c, u = ease.out(o.out), x = lerp(392, o.x + 10, u), y = o.y + Math.sin(r.t * 0.1 + o.y) * 1.2, top = o.y > MID ? F - 104 : MID - 96, h = o.y > MID ? 104 : 96;
    c.save(); c.fillStyle = PAL.straw; c.strokeStyle = PAL.ink; c.lineWidth = 1.3; c.beginPath(); c.rect(406 - 13 * u, top, 13 * u, h); c.fill(); c.stroke(); c.beginPath(); c.rect(406 - 13 * u, y - 60, 140, 120); c.clip();
    put(c, pic('tea/arm/' + (o.full ? 1 : 0), -60, -26, 80, 44, k => { k.shape('M-58 -8Q-30 -12 -14 -7V7Q-32 11 -58 9Z', { tint: 'wine', tone: 'b', gap: 1.9, hw: 0.8, w: 1.5 }); k.shape(P.rect(-17, -8, 7, 16, 2), { tint: 'card', w: 1.2 }); if (o.full) { k.shape('M-10 -5Q4 -6 9 -1Q9 5 -10 6Z', { tint: 'flesh', w: 1.3 }); k.line('M-2 0H8', 0.9); } else { k.shape('M-10 -5H2Q8 -5 7 1Q7 7 0 7H-10Z', { tint: 'flesh', w: 1.3 }); k.shape('M-6 -5Q-6 -16 -1 -17Q2 -16 1 -5Z', { tint: 'flesh', w: 1.2 }); k.line('M1 -1H7M0 3H7', 0.9); } }), x, y);
    if (o.full) { put(c, cuppa(), x + 4, y - 2); steam(r, x + 4, y - 18, 2, 20, 0.7); } c.restore();
  };

  /* ---- 2.6 The Front Door ---- */
  const rooms6 = () => X.cloth('rooms6', (k, c, rng) => {
    X.sky(k, c, [[0, '#22344f'], [0.55, '#4a6a86'], [1, '#a9a6a0']], S.y - 6, F + 10);
    for (let i = 0; i < 46; i++) { const x = rng.range(98, 862), y = rng.range(74, 236); k.solid(P.star(x, y, rng.range(1.4, 3), 0.7, 4), 'card', 0.9); }
    k.at(796, 124, () => { k.shape(P.circle(0, 0, 25), { tint: 'straw', tone: 'round', dark: 0.5, gap: 2.2, hw: 0.6, w: 1.3 }); k.line('M-12 -5Q-8 -8 -4 -5M4 -5Q8 -8 12 -5', 1.2); k.line('M0 -4Q5 4 -1 5', 1); k.line('M-9 10Q0 16 9 10', 1.2); k.shape('M-22 -13Q-16 -30 2 -27Q20 -30 34 -14L25 -9Q14 -17 -2 -16Q-14 -16 -22 -13Z', { tint: 'card', tone: 'b', gap: 2, hw: 0.6, w: 1.1 }); k.shape(P.circle(33, -10, 4), { tint: 'crimson', w: 0.9 }); });
    X.cloud(k, 676, 164, 78, '#c9cdd2'); X.cloud(k, 108, 142, 96, '#c9cdd2');
    /* the rest of the street has gone to bed */
    X.terrace(k, 92, F, 92, 3, { tint: '#6f7f8c', trim: '#b9c2c4', lit: 0.12, fh: 60, door: 'wine' }); X.terrace(k, 184, F, 92, 3, { tint: '#8a6f6a', trim: '#b9c2c4', lit: 0.12, fh: 56, brick: true, door: 'bottle' });
    /* all but one of them */
    k.at(752, F, () => {
      k.shape(P.rect(-104, -128, 214, 128), { tint: '#c9ab84', tone: 'br', dark: 0.5, gap: 2.8, hw: 0.7, w: 1.4 }); k.shape('M-112 -128L0 -172L118 -128Z', { tint: '#d8bd96', tone: 'b', dark: 0.5, gap: 2.6, hw: 0.7, w: 1.4 }); k.shape(P.circle(0, -143, 9), { tint: 'gamboge', w: 1 }); k.line('M-4 -145V-144M4 -145V-144M-5 -141Q0 -136 5 -141', 1.2); k.shape(P.rect(-112, -130, 230, 8), { tint: 'card', w: 1.1 });
      for (const x of [-92, -50, 52, 96]) { k.shape(P.rect(x - 6, -118, 12, 118), { tint: 'card', tone: 'r', dark: 0.6, gap: 2, hw: 0.6, w: 1 }); k.shape(P.rect(x - 9, -122, 18, 6), { tint: 'card', w: 0.9 }); }
      k.shape(P.rect(-40, -118, 84, 24), { tint: 'crimson', w: 1.2 }); k.text('THEATRE', 2, -101, 15, { font: 'fat', color: 'straw', sx: 0.88 }); for (let i = 0; i < 10; i++) k.solid(P.circle(-37 + i * 8.8, -91, 1.9), 'straw'); for (const q of [-1, 1]) { k.shape(P.rect(q < 0 ? -34 : 6, -78, 34, 78), { tint: 'straw', w: 1.2 }); k.line(`M${q < 0 ? -17 : 23} -78V0M${q < 0 ? -34 : 6} -40H${q < 0 ? 0 : 40}`, 1); }
      k.shape(P.rect(-82, -88, 22, 42), { tint: 'card', w: 1 }); ['CALL', 'ME', 'A', 'TAXI'].forEach((t, i) => k.text(t, -71, -78 + i * 9, 7, { font: 'fat', sx: 0.8 })); k.shape(P.rect(64, -88, 22, 42), { tint: 'card', w: 1 }); ['TO', 'NIGHT', 'NO', 'CATS'].forEach((t, i) => k.text(t, 75, -78 + i * 9, 7, { font: 'fat', sx: 0.72 }));
    });
    /* number thirteen */
    k.shape('M300 100H604L632 150H272Z', { tint: 'slate', tone: 'b', gap: 2.6, hw: 0.8, w: 1.4 }); clipped(k, 'M300 100H604L632 150H272Z', () => { for (let y = 108, q = 0; y < 150; y += 8, q++) for (let x = 262 + (q % 2) * 8; x < 640; x += 16) k.line(`M${x} ${y}V${y + 4}Q${x + 8} ${y + 9} ${x + 16} ${y + 4}`, 0.7); });
    for (const x of [322, 584]) { k.shape(P.rect(x - 14, 78, 28, 30), { tint: 'sienna', tone: 'r', gap: 2, hw: 0.8, w: 1.2 }); for (const q of [-7, 7]) k.shape(P.rect(x + q - 4, 66, 8, 13), { tint: 'honey', w: 1 }); }
    k.shape(P.rect(424, 104, 56, 38), { tint: 'card', w: 1.2 }); k.shape(P.rect(429, 108, 46, 31), { tint: 'straw', w: 1 }); k.shape('M424 104L416 82H472L480 104Z', { tint: 'sky', w: 1.2 }); k.line('M452 104L444 82', 1);
    wall.brick(k, 290, 158, 324, F - 158, '#a8745c'); k.hatch(P.rect(290, 158, 324, F - 158), { tone: 'column', gap: 3.2, w: 0.7, angle: 0.25 }); k.shape(P.rect(290, 158, 324, 6), { tint: 'card', w: 0.9 }); for (const x of [290, 602]) for (let y = 164; y < F; y += 26) k.shape(P.rect(x, y, 12, y % 52 ? 13 : 20), { tint: 'card', w: 0.8 });
    const lit = (x, y, w, h, f) => { X.windowPane(k, x - w / 2, y, w, h, true, { curtain: false }); clipped(k, P.rect(x - w / 2, y, w, h), f); k.line(`M${x} ${y}V${y + h}M${x - w / 2} ${y + h / 2}H${x + w / 2}`, 1, { even: true }); };
    lit(332, 186, 46, 58, () => { lodger(k, 332, 246, 'strong'); k.line('M308 208H356', 2.4); for (const q of [310, 354]) k.shape(P.circle(q, 208, 7), { tint: 'night', w: 1 }); }); lit(430, 186, 46, 58, () => lodger(k, 428, 246, 'parrot')); X.windowPane(k, 505, 186, 46, 58, false); k.at(528, 214, () => { k.text('z', 0, 0, 12, { font: 'fat', color: 'card' }); k.text('z', 9, -9, 9, { font: 'fat', color: 'card' }); });
    lit(322, 330, 46, 60, () => lodger(k, 322, 392, 'thin')); X.windowPane(k, 520, 330, 46, 60, true, { curtain: 'wine' }); k.shape(P.rect(526, 352, 34, 16), { tint: 'card', w: 0.9 }); k.text('ROOMS', 543, 363, 8.4, { font: 'fat', sx: 0.84 });
    k.shape(P.rect(336, 256, 188, 30, 2), { tint: 'night', w: 1.3 }); k.line(P.rect(340, 260, 180, 22), 0.8, { color: 'straw' }); k.text('ROOMS TO LET', 430, 277, 16, { font: 'fat', color: 'straw', sx: 0.95 }); k.shape(P.rect(290, F - 14, 324, 14), { tint: 'pearl', tone: 'b', gap: 2, hw: 0.6, w: 1 }); for (const x of [346, 356]) { k.shape(`M${x - 4} ${F - 14}V${F - 28}Q${x - 4} ${F - 32} ${x - 2.4} ${F - 34}V${F - 38}H${x + 2.4}V${F - 34}Q${x + 4} ${F - 32} ${x + 4} ${F - 28}V${F - 14}Z`, { tint: 'card', tone: 'r', gap: 1.6, hw: 0.6, w: 1 }); k.shape(P.rect(x - 3, F - 40, 6, 3), { tint: x < 350 ? 'crimson' : 'sky', w: 0.7 }); }
  }, { haze: 0.2, air: '#dfe3e2' });
  G.SETS.rooms6 = { cloth: rooms6 };

  /* The gutter, the porch, and a front door that was open all the time. */
  A.frontDoor = (r, o) => {
    const c = r.c, g = c.createLinearGradient(0, F - 96, 0, F); g.addColorStop(0, 'rgba(255,220,130,0.0)'); g.addColorStop(1, 'rgba(255,220,130,0.38)');
    put(c, pic('front/gutter', 258, 140, 388, 26, k => { k.shape('M268 148H636V153Q632 160 626 160H278Q272 160 268 153Z', { tint: 'card', tone: 'b', gap: 1.8, hw: 0.8, w: 1.6 }); for (let x = 284; x < 626; x += 13) k.shape(P.rect(x, 154, 6, 6), { tint: 'pearl', w: 0.7 }); }), 0, 0);
    put(c, pic('front/hall', 396, 314, 68, 112, k => { k.shape(P.rect(400, 318, 60, 106), { tint: 'card', w: 1.5 }); clipped(k, P.rect(406, 324, 48, 100), () => { wall.trellis(k, 406, 324, 48, 100); dado(k, 406, F, 48, 22); k.shape('M424 324H440L436 338H428Z', { tint: 'crimson', w: 1 }); k.line('M446 424V372M446 378Q452 380 452 372', 1.6); }); k.line(P.rect(406, 324, 48, 100), 1.3); }, { card: 0 }), 0, 0);
    c.fillStyle = 'rgba(255,214,120,0.3)'; c.fillRect(406, 324, 48, 100); c.fillStyle = g; c.beginPath(); c.moveTo(406, F - 90); c.lineTo(454, F - 90); c.lineTo(500, F); c.lineTo(374, F); c.closePath(); c.fill();
    put(c, pic('front/leaf', -2, -104, 50, 106, k => { k.shape(P.rect(0, -100, 46, 100), { tint: 'crimson', tone: 'r', gap: 2.2, hw: 0.8, w: 1.4 }); for (const [y, h] of [[-92, 36], [-48, 38]]) for (const q of [6, 26]) k.line(P.rect(q, y, 14, h), 0.9); k.shape(P.circle(39, -50, 2.8), { tint: 'gamboge', w: 0.9 }); }), 406, F, { sx: 0.3 + Math.sin(r.t * 0.025) * 0.05 });
    put(c, pic('front/porch', 360, 298, 140, 128, k => { for (const x of [370, 490]) { k.shape(P.rect(x - 4, 316, 8, 108), { tint: 'card', tone: 'r', gap: 1.8, hw: 0.7, w: 1.4 }); k.shape(P.rect(x - 7, 416, 14, 8), { tint: 'pearl', w: 1.1 }); } k.shape('M366 304H494V309Q492 316 484 317H376Q368 316 366 309Z', { tint: 'card', tone: 'b', gap: 1.8, hw: 0.8, w: 1.6 }); }), 0, 0);
    put(c, pic('front/note', -21, -2, 42, 44, k => notice(k, 0, 0, 38, ['GONE', 'TO THE', 'THEATRE'], { size: 8.6 })), 472, 344, { turn: Math.sin(r.t * 0.06) * 0.05 });
  };

  /* ---- the bill ----  it comes down from the flies, over the stage, over the footlights, and into her hand */
  const POUND = 240, money = n => `${n / POUND | 0} · ${(n % POUND) / 12 | 0} · ${n % 12}`;
  function charges(d) {
    const m = d.memo.rent || {}, f = Math.max(1, m.floors || 3), ch = m.china || 0, times = n => (n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times');
    return [['Rent, thirteen years', 338 * POUND], [`Floors, ${f}`, f * POUND * 2], [ch ? `Best china, ${times(ch)}` : 'Best china, breathed on', ch ? ch * POUND * 5 : 1], ['One bed, dropped', 90], ['One cat. (There is no cat.)', 6], ['Lamps, breeding of', 60], [`Shouting at you${m.caught ? ', ' + times(m.caught) : ''}`, 12 * Math.max(1, m.caught || 1)], ['Room 4½, use of', 12], ['Tea, four cups', 8], ['Turn, after ten', 120]];
  }
  const paper = rows => pic('bill/' + rows.map(q => q.join()).join('/'), -112, 30, 224, 470, k => {
    const total = rows.reduce((a, q) => a + q[1], 0); k.shape(P.rect(-104, 34, 208, 462), { tint: 'card', w: 1.5, blots: 6 }); for (const x of [-98, 98]) k.line(`M${x} 34V496`, 0.6, { color: 'crimson', alpha: 0.6 });
    k.text('MRS PICKLES', 0, 99, 18, { font: 'fat', sx: 0.94 }); k.text('Rooms to Let', 0, 113, 13, { font: 'text' }); k.line('M-90 119H90M-90 122H90', 0.9); k.text('Mr Bolster owes:', -90, 137, 13, { font: 'text', align: 'left' });
    rows.forEach(([t, n], i) => { const y = 154 + i * 17.3; k.c.font = G.font(13.4, 'text'); k.text(t, -90, y, 13.4, { font: 'text', align: 'left', sx: Math.min(1, 122 / k.c.measureText(t).width) }); k.text(money(n), 90, y, 12.6, { font: 'text', align: 'right' }); k.line(`M-90 ${y + 4.6}H90`, 0.5, { color: 'prussian', alpha: 0.5 }); });
    k.line('M-90 322H90M-90 325H90', 1.2); k.text('TOTAL', -90, 343, 17, { font: 'fat', align: 'left', sx: 0.9 }); k.text('£' + money(total), 90, 343, 16, { font: 'fat', align: 'right', sx: 0.86 }); k.text('Kindly pay the lady', 0, 361, 13.4, { font: 'text' }); k.text('in the front row.', 0, 375, 13.4, { font: 'text' });
  }, { card: 0 });
  /* The lady in the front row, with her back to us, on her feet. */
  const SOOT = '#120c10', INKED = { x: 26, y: 400, turn: -0.09 };
  const lady = () => pic('bill/lady', -46, -34, 92, 150, k => {
    const F = q => k.solid(q, SOOT); F('M-9 8Q-9 14 -14 17Q-27 20 -28 42L-32 114H32L28 42Q27 20 14 17Q9 14 9 8Z'); for (let i = -3; i < 4; i++) F(P.circle(i * 5.4, 17 + i * i * 0.28, 4.6));
    F('M-9 14Q-8 10 -8 6Q-13 1 -12 -8Q-10 -20 0 -20Q10 -20 12 -8Q13 1 8 6Q8 10 9 14Z'); F('M-15 -14Q0 -30 15 -14V-6H-15Z');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const q = P.oval(-9 + j * 9, -22 + i * 8, 5.4, 3.6); F(q); k.line(q, 0.8, { color: 'rose', alpha: 0.7 }); }
  }, { card: 0, grain: 0 });
  const stamp = () => pic('bill/stamp', -60, -24, 120, 48, k => { k.shape(P.rect(-55, -18, 110, 36, 5), { tint: 'sienna', tone: 'b', gap: 2, hw: 0.8, w: 1.7 }); k.line('M-48 -9Q-20 -13 10 -9T48 -10M-48 2Q-10 -2 48 3M-48 10Q0 7 48 11', 0.7); k.shape(P.circle(0, 0, 11), { tint: 'honey', tone: 'round', gap: 1.6, hw: 0.8, w: 1.4 }); }, { card: 1.2 });
  const overdue = () => pic('bill/overdue', -60, -20, 120, 40, k => { k.line(P.rect(-50, -14, 100, 27, 3), 2.8, { color: 'crimson' }); k.text('OVERDUE', 0, 6, 18.6, { font: 'fat', color: 'crimson', sx: 0.92 }); }, { card: 0 });
  /* up, a good look at it, down goes the stamp, and she sits; t counts from when she starts */
  function banging(r, t, x) {
    const c = r.c, y = lerp(536, 458, t < 24 ? ease.back(t / 24) : 1 - ease.inOut((t - 78) / 20)), at = [[16, 30, 70, 0.9], [30, 74, -84, 0.3], [40, 70, -92, 0.36], [43, INKED.x, INKED.y - 458, INKED.turn], [57, INKED.x, INKED.y - 458, INKED.turn], [73, 34, 74, 0.7]];
    put(c, lady(), x, y, { sx: 1.24, sy: 1.24 }); if (t <= at[0][0] || t >= at[5][0]) return;
    let i = 0; while (t > at[i + 1][0]) i++; const [t0, x0, y0, a0] = at[i], [t1, x1, y1, a1] = at[i + 1], u = i === 2 ? (t - t0) / (t1 - t0) : ease.inOut((t - t0) / (t1 - t0)), hx = x + lerp(x0, x1, u), hy = y + lerp(y0, y1, u), big = 1 + 0.22 * clamp(i === 0 ? u : i === 1 ? 1 : i === 2 ? 1 - u : 0, 0, 1);
    put(c, stamp(), hx, hy, { turn: lerp(a0, a1, u), sx: big, sy: big });
    /* a sleeve as far as the elbow, a frill, and the rest of her arm */
    const sx = x + 24, sy = y + 42, mx = Math.max(x + 42, hx + 16), my = (sy + hy) / 2 + 12, on = q => [lerp(lerp(sx, mx, q), lerp(mx, hx + 3, q), q), lerp(lerp(sy, my, q), lerp(my, hy + 12, q), q)], len = (f, g, wide) => { c.lineWidth = wide; c.beginPath(); for (let q = 0; q <= 6; q++) c.lineTo(...on(lerp(f, g, q / 6))); c.stroke(); };
    c.save(); c.strokeStyle = c.fillStyle = SOOT; c.lineCap = c.lineJoin = 'round'; len(0, 0.5, 24); len(0.4, 1, 13); const [ex, ey] = on(0.56), [fx, fy] = on(0.62), n = Math.atan2(fy - ey, fx - ex) + Math.PI / 2; for (const q of [-13, -6.5, 0, 6.5, 13]) { c.beginPath(); c.arc(ex + Math.cos(n) * q, ey + Math.sin(n) * q, 4.8, 0, TAU); c.fill(); } c.beginPath(); c.ellipse(hx, hy + 1, 9.5 * big, 8.5 * big, 0, 0, TAU); c.fill();
    c.strokeStyle = PAL.rose; c.globalAlpha = 0.7; c.lineWidth = 0.9; for (const q of [-4, 0, 4]) { c.beginPath(); c.moveTo(hx + q, hy - 5 * big); c.lineTo(hx + q, hy + 1); c.stroke(); } c.restore();
  }
  A.bill = (r, d, low) => {
    const b = d.world.bill; if (!b) return; const c = r.c, x = 268 + Math.max(0, d.memo.regulars.indexOf('landlady')) * 106, end = lerp(52, 476, b.out), seam = S.floor, q = lerp(19, 7, b.out), t = b.up ? b.up + r.a : 0, since = t - 43, dx = since > 0 ? Math.sin(since * 1.5) * 5 * Math.exp(-since / 9) : 0;
    if (b.out > 0) {
      c.save(); c.beginPath(); if (low) c.rect(0, seam, S.W, 200); else c.rect(0, 0, S.W, seam + 1); c.clip(); c.save(); c.beginPath(); c.rect(x - 130, 30, 260, end - 30); c.clip(); c.fillStyle = 'rgba(27,20,16,0.22)'; c.fillRect(x - 98, 30, 208, end - 30); put(c, paper(charges(d)), x + dx, 0);
      if (low) { const g = c.createLinearGradient(0, seam, 0, seam + 34); g.addColorStop(0, 'rgba(255,255,250,0.95)'); g.addColorStop(1, 'rgba(255,255,250,0)'); c.fillStyle = g; c.fillRect(x + dx - 103, seam, 206, 34); }          // the footlights stop there, and the paper does not
      if (since > 0) put(c, overdue(), x + dx + INKED.x, INKED.y, { turn: INKED.turn, alpha: 0.92 }); c.restore();
      if (end > 60) { c.translate(x + dx, end); c.fillStyle = PAL.card; c.strokeStyle = PAL.ink; c.lineWidth = 1.6; c.beginPath(); if (c.roundRect) c.roundRect(-108, -q, 216, q * 2, q); else c.rect(-108, -q, 216, q * 2); c.fill(); c.stroke(); c.lineWidth = 0.9; for (const f of [-0.35, 0.3, 0.62]) { c.beginPath(); c.moveTo(-104, q * f); c.lineTo(104, q * f); c.stroke(); } }
      c.restore();
    }
    if (!low) return;
    if (t > 0) banging(r, t, x);
    /* she has brought something to do */
    if (b.knit) { const u = ease.back((b.knit + r.a) / 18); for (const s of [-1, 1]) { const a = s * (0.6 + Math.sin(r.t * 0.42 + s) * 0.13), x0 = x + s * 15, y0 = 556, l = 66 * u; c.save(); c.translate(x0, y0); c.rotate(a); c.lineCap = 'round'; for (const [w, f] of [[5, PAL.ink], [2.8, PAL.pearl]]) { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -l); c.stroke(); } c.fillStyle = PAL.crimson; c.strokeStyle = PAL.ink; c.lineWidth = 1.2; c.beginPath(); c.arc(0, -l, 4, 0, TAU); c.fill(); c.stroke(); c.restore(); } }
    for (const n of d.lines) if (n.who === 'landlady' && n.at) G.props.balloon(r, n, n.at.x, n.at.y, 0);
  };
})(globalThis.G = globalThis.G || {});
