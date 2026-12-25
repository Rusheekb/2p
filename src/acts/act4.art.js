/* act4.art.js: the restaurant. Two rooms on a turntable, five diners with opinions, and dinner. */
(function (G) {
  'use strict';
  const { P, PAL, STAGE: S } = G, { keep, bake, put, mixc } = G.ink, { clamp, lerp, ease, TAU } = G.util, X4 = G.scenery, F = S.floor;
  const A = G.art4 = {}, N = G.dining;
  const kept = (name, x, y, w, h, draw, o) => keep('act4/' + name, () => bake(x, y, w, h, draw, Object.assign({ seed: 140 + name.length * 7 }, o)));
  const words = (c, s, x, y, size, max, o) => { o = o || {}; c.save(); c.font = G.font(size, o.font || 'gothic', o.style); c.textAlign = o.align || 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = PAL[o.color] || o.color || PAL.ink; const w = c.measureText(s).width; c.translate(x, y); if (o.turn) c.rotate(o.turn); if (w > max) c.scale(max / w, 1); c.fillText(s, 0, 0); c.restore(); };
  const line = (c, pts, w, color) => { c.lineWidth = w; c.strokeStyle = PAL[color] || color; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };

  /* ---- what is on the menu: the same three pictures on the wall, in the bubbles and on the board ---- */
  const DISH = {
    SOUP(k) {
      k.shape('M-31 -22Q-31 1 -11 3H11Q31 1 31 -22Z', { tint: 'card', tone: 'br', gap: 2.1, hw: 0.9, w: 1.9 }); k.shape('M-29.4 -13.4Q0 -8 29.4 -13.4L27.4 -7Q0 -2 -27.4 -7Z', { tint: 'wine', w: 0.9 });
      k.shape('M-12 3H12L15 8H-15Z', { tint: 'card', tone: 'b', gap: 1.6, hw: 0.8, w: 1.4 }); k.shape(P.oval(0, -22, 31.4, 7.4), { tint: 'card', w: 1.6 }); k.shape(P.oval(0, -21.4, 26.6, 5), { tint: 'crimson', tone: 'l', dark: 0.6, gap: 1.8, hw: 0.8, w: 1.1 });
      for (const [x, y] of [[-11, -22], [4, -20.6], [14, -22.4]]) k.shape(P.oval(x, y, 2.6, 1.3), { tint: 'straw', w: 0.7 });
      for (const [x, s] of [[-12, 1], [1, -1], [14, 1]]) k.line(`M${x} -31Q${x - 6 * s} -36 ${x} -40Q${x + 6 * s} -44 ${x} -49`, 2.4);
    },
    CANDLE(k) {
      k.shape('M-25 3Q-25 -4 0 -4Q25 -4 25 3Q18 9 0 9Q-18 9 -25 3Z', { tint: 'slate', tone: 'b', gap: 1.6, hw: 0.9, w: 1.7 }); k.line(P.arc(28, 0, 6.4, -0.32, 0.36), 4.6, { even: true }); k.line(P.arc(28, 0, 6.4, -0.32, 0.36), 2, { color: 'pearl', even: true });
      k.shape('M-9 0V-24Q-9 -27 -6 -27H6Q9 -27 9 -24V0Q0 3 -9 0Z', { tint: 'card', tone: 'r', gap: 1.8, hw: 0.8, w: 1.7 }); k.shape('M-9 -24Q-12 -18 -9 -11Q-7 -8 -5.4 -13L-5 -22Q-3 -18 -1 -22Q2 -14 4 -21L9 -25V-27H-9Z', { tint: 'card', w: 1 });
      k.line('M0 -27V-32', 1.7); k.shape('M0 -51Q9 -40 7 -34Q5 -29 0 -29Q-5 -29 -7 -34Q-9 -40 0 -51Z', { tint: 'crimson', w: 1.5 }); k.shape('M0 -44Q5 -37 4 -33.4Q2.6 -30.6 0 -30.6Q-2.6 -30.6 -4 -33.4Q-5 -37 0 -44Z', { tint: 'straw', w: 0.7 });
      for (let i = 0; i < 7; i++) { const a = (-0.5 + (i - 3) * 0.13) * TAU; k.line(P.open([Math.cos(a) * 15, -38 + Math.sin(a) * 15], [Math.cos(a) * 21, -38 + Math.sin(a) * 21]), 1.7); }
    },
    /* nobody has asked what is in it */
    SPECIAL(k) {
      k.shape('M-34 6Q0 1 34 6Q28 11 0 11Q-28 11 -34 6Z', { tint: 'pearl', tone: 'b', gap: 1.6, hw: 0.8, w: 1.6 });
      const j = 'M-26 5Q-29 -10 -22 -22Q-20 -33 -11 -33Q-9 -40 0 -40Q9 -40 11 -33Q20 -33 22 -22Q29 -10 26 5Q0 9 -26 5Z'; k.shape(j, { tint: 'plum', tone: 'round', gap: 2, hw: 1, w: 1.9 });
      k.solid(P.oval(-12, -24, 3, 6.4, 0.5), 'rose', 0.8); k.line('M-20 -20Q0 -14 20 -20', 1); k.line('M-24 -6Q0 1 24 -6', 1);
      k.shape(P.circle(8, -10, 6.2), { tint: 'card', w: 1.3 }); k.solid(P.circle(9, -9.4, 2.7), 'ink');                                       // it is looking at you
      k.shape('M-14 -40L-9 -47L-4 -41L2 -48L6 -41L-3 -36Z', { tint: 'sap', tone: 'b', gap: 1.5, hw: 0.8, w: 1.2 }); k.shape('M-15 -8Q-10 -13 -5 -8Q-10 -4 -15 -8L-20 -12V-4Z', { tint: 'sky', w: 1.1 });
    },
  };
  const dish = (word, pale) => kept(`dish/${word}/${pale ? 1 : 0}`, -40, -54, 80, 68, (k, c) => { DISH[word](k); if (pale) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.86; c.fillStyle = PAL.shade; c.fillRect(0, 0, 9999, 9999); c.restore(); } }, { card: 0 });
  /* The picture, and how much of it is left. */
  function picture(c, word, x, y, s, left) {
    if (left === undefined || left >= 1) { put(c, dish(word), x, y, { sx: s, sy: s }); return; }
    put(c, dish(word, true), x, y, { sx: s, sy: s }); c.save(); c.beginPath(); c.rect(x - 44 * s, y + (10 - 62 * left) * s, 88 * s, 80 * s); c.clip(); put(c, dish(word), x, y, { sx: s, sy: s }); c.restore();
  }

  /* ---- the two walls, painted on both sides ----
     Everything is measured with the kitchen on the left, and put where it belongs. */
  function kitchen(k, X, from) {
    const r = k.rng, x0 = from(96, 400);
    k.shape(P.rect(x0, 34, 304, 396), { tint: 'mist', w: 0, blots: 16 });
    for (let y = 44, q = 0; y < 352; y += 17, q++) { k.line(`M${x0} ${y}H${x0 + 304}`, 0.8, { even: true, alpha: 0.55 }); for (let x = x0 + (q % 2) * 13; x < x0 + 304; x += 26) k.line(`M${x} ${y}V${y + 17}`, 0.8, { even: true, alpha: 0.55 }); }
    for (let i = 0; i < 26; i++) k.solid(P.rect(x0 + 2 + (r.range(0, 11) | 0) * 26, 45.4 + (r.range(0, 18) | 0) * 17, 23, 14.4), r.pick(['sky', 'card', 'card']), 0.34);
    for (let i = 0; i < 5; i++) { const x = r.range(x0 + 20, x0 + 280), y = r.range(90, 330); k.line(`M${x} ${y}l${r.range(-7, 7)} 6l${r.range(-6, 6)} 7`, 0.8); }
    for (let x = x0, q = 0; x < x0 + 304; x += 8, q++) k.solid(P.rect(x, 300 + (q % 2) * 8, 8, 8), 'crimson', 0.62); k.line(`M${x0} 299.6H${x0 + 304}`, 1, { even: true }); k.line(`M${x0} 316.4H${x0 + 304}`, 1, { even: true });
    /* a shelf. Everything on it is labelled, by somebody who enjoyed it. */
    const sx = from(108, 372); k.shape(P.rect(sx, 134, 264, 6), { tint: 'sienna', tone: 'b', gap: 1.5, hw: 0.8, w: 1.3 }); for (const q of [26, 238]) k.shape(`M${sx + q - 4} 140H${sx + q + 4}V146Q${sx + q} 156 ${sx + q - 4} 146Z`, { tint: 'umber', w: 1 });
    [['SALT', 'card'], ['SALT', 'card'], ['PEPPER', 'sand'], ['FLOUR', 'card'], ['FLOWER', 'mist'], ['TEA', 'sap'], ['NOT TEA', 'sienna'], ['RATS?', 'rose']].forEach(([t, tint], i) => {
      const x = sx + 6 + i * 32, h = [34, 34, 28, 36, 30, 32, 32, 28][i]; k.shape(P.rect(x, 134 - h, 24, h, 4), { tint, tone: 'r', gap: 1.8, hw: 0.8, w: 1.25 }); k.shape(P.rect(x + 2, 128 - h, 20, 7, 2), { tint: 'umber', tone: 'b', gap: 1.4, hw: 0.7, w: 1.1 });
      k.shape(P.rect(x + 1.4, 134 - h * 0.68, 21.2, 12), { tint: 'card', w: 0.8 }); k.text(t, x + 12, 134 - h * 0.68 + 9.2, 8.6, { font: 'gothic', sx: Math.min(1, 19 / (t.length * 3.5)) });
      if (t === 'FLOWER') k.at(x + 12, 126 - h, () => { k.line('M0 2Q3 -6 0 -12', 1.2, { color: 'emerald' }); k.shape(P.star(0, -15, 6, 3, 6), { tint: 'carmine', w: 0.9 }); k.solid(P.circle(0, -15, 1.8), 'straw'); });
      if (t === 'RATS?') k.line(`M${x + 20} 133Q${x + 30} 133 ${x + 29} 126Q${x + 28} 120 ${x + 34} 119`, 1.7, { color: 'blush' });
    });
    /* pans, in order of size, and the shape of one that went */
    k.line(`M${sx + 4} 151H${sx + 260}`, 2.2, { even: true, color: 'umber' });
    for (let i = 0; i < 7; i++) {
      const x = sx + 22 + i * 37, q = 7 + i * 1.5, y = 170 + i * 1.6; k.line(`M${x} 151V${y - q}`, 1.6); if (i === 3) { c_dash(k, x, y, q); continue; }
      k.shape(P.circle(x, y, q), { tint: i % 2 ? 'sienna' : 'iron', tone: 'round', gap: 1.6, hw: 0.9, w: 1.3 }); k.line(P.arc(x, y, q * 0.62, 0.45, 0.75), 1.1, { color: 'sand' });
    }
    /* the range. It has been here longer than the building */
    const rx = from(98, 374); k.shape(P.rect(rx, 352, 276, 78), { tint: 'iron', tone: 'b', gap: 2, hw: 1.1, cross: true, dark: 0.8, w: 1.6 }); k.shape(P.rect(rx - 1, 348, 278, 9, 2), { tint: 'slate', tone: 'b', gap: 1.5, hw: 0.9, w: 1.4 });
    for (let i = 0; i < 3; i++) { const x = rx + 12 + i * 90; k.shape(P.rect(x, 366, 72, 44, 5), { tint: '#3d4853', tone: 'br', gap: 1.9, hw: 1, w: 1.4 }); k.shape(P.rect(x + 14, 378, 44, 20, 3), { tint: 'sienna', tone: 't', gap: 1.6, hw: 0.8, w: 1.1 }); for (let q = 0; q < 5; q++) k.line(`M${x + 19 + q * 9} 379V397`, 1.8); k.line(`M${x + 12} 372H${x + 60}`, 3, { even: true }); k.line(`M${x + 12} 371.6H${x + 60}`, 1.2, { even: true, color: 'pearl' }); }
    k.shape(P.rect(rx + 107, 400, 62, 8.4, 1), { tint: 'pearl', w: 0.8 }); k.text('THE OLD FLAME', rx + 138, 407, 7.6, { font: 'gothic' });
    /* by the door */
    const wx = from(347, 375); k.shape(P.rect(wx - 1, 190, 30, 36, 2), { tint: 'card', w: 1.1 }); [['NOW', 200], ['WASH', 210], ['YOURS', 220.4]].forEach(([t, y]) => k.text(t, wx + 14, y, 10, { font: 'gothic', color: 'crimson' }));
    k.shape(P.rect(wx + 1, 236, 26, 5, 2), { tint: 'umber', w: 1 }); k.shape(`M${wx + 3} 240H${wx + 25}V288Q${wx + 14} 296 ${wx + 3} 288Z`, { tint: 'card', tone: 'column', gap: 1.8, hw: 0.7, w: 1.2 }); for (const y of [262, 266]) k.line(`M${wx + 3} ${y}H${wx + 25}`, 1.3, { color: 'crimson', even: true }); k.solid(P.oval(wx + 11, 277, 5, 3.6), 'sienna', 0.4);
  }
  function c_dash(k, x, y, q) { const c = k.c; c.save(); c.setLineDash([3, 2.4]); c.strokeStyle = PAL.ink; c.lineWidth = 1.1; c.beginPath(); c.arc(x, y, q, 0, TAU); c.stroke(); c.restore(); k.text('?', x, y + 4, 11, { font: 'fat' }); }

  const WIN = 846;
  function dining(k, X, from, side) {
    const x0 = from(400, 864), x1 = x0 + 464;
    k.shape(P.rect(x0, 34, 464, 310), { tint: '#e2a196', w: 0, blots: 22 });
    for (let x = x0; x < x1; x += 29) { k.solid(P.rect(x, 34, 14.5, 306), '#d48c84', 0.5); k.line(`M${x} 34V340`, 0.7, { even: true, alpha: 0.5 }); k.line(`M${x + 14.5} 34V340`, 0.7, { even: true, alpha: 0.5 }); }
    for (let x = x0 + 21.7, q = 0; x < x1; x += 29, q++) for (let y = 92 + (q % 2) * 21; y < 326; y += 42) k.at(x, y, () => { k.solid('M0 -11Q7 -4 3.6 2Q9 1 7 7Q3 9 0.8 5V11H-0.8V5Q-3 9 -7 7Q-9 1 -3.6 2Q-7 -4 0 -11Z', 'crimson', 0.42); k.solid(P.circle(0, -2, 1.5), '#e2a196'); });
    k.shape(P.rect(x0, 77, 464, 6), { tint: 'umber', tone: 'b', gap: 1.5, hw: 0.8, w: 1.1 });
    /* panelling */
    k.shape(P.rect(x0, 338, 464, 92), { tint: 'sienna', tone: 'b', dark: 0.7, gap: 2.4, hw: 0.8, w: 1.2, blots: 16 }); k.shape(P.rect(x0, 332, 464, 9), { tint: 'umber', tone: 'b', gap: 1.5, hw: 0.8, w: 1.3 });
    for (let x = x0 + 8; x < x1 - 40; x += 57.4) { k.line(P.rect(x, 350, 44, 62, 1), 1.2); k.line(P.rect(x + 4, 354, 36, 54, 1), 0.8); }
    /* three pictures nobody asked for */
    const frame = (b, w, h, tint, title, draw) => { const x = X(b), y = 121; k.line(`M${x - 16} ${y - h / 2 - 6}L${x} 80L${x + 16} ${y - h / 2 - 6}`, 1); k.shape(P.rect(x - w / 2 - 7, y - h / 2 - 7, w + 14, h + 14, 2), { tint: 'honey', tone: 'br', gap: 1.8, hw: 0.9, w: 1.5 }); k.line(P.rect(x - w / 2 - 3.4, y - h / 2 - 3.4, w + 6.8, h + 6.8), 0.9); k.shape(P.rect(x - w / 2, y - h / 2, w, h), { tint, tone: 'br', gap: 2.2, hw: 0.8, w: 1.1 }); k.at(x, y, draw); k.shape(P.rect(x - 33, y + h / 2 + 5, 66, 11, 1), { tint: 'card', w: 0.9 }); k.text(title, x, y + h / 2 + 14, 9.4, { font: 'gothic', sx: Math.min(1, 62 / (title.length * 4)) }); };
    frame(588, 50, 60, 'bottle', 'OUR FOUNDER', () => { k.shape('M-22 30Q-22 12 0 10Q22 12 22 30Z', { tint: 'ink', w: 1 }); k.shape('M-9 11L0 30L9 11Z', { tint: 'card', w: 1 }); k.shape(P.oval(0, -4, 13, 15), { tint: 'flesh', tone: 'r', gap: 1.8, hw: 0.7, w: 1.2 }); k.shape('M-13 -3Q-21 8 -13 13L-9 4ZM13 -3Q21 8 13 13L9 4Z', { tint: 'card', tone: 'b', gap: 1.4, hw: 0.7, w: 1 }); k.line('M-9 -9L-3 -7M9 -9L3 -7', 1.9); for (const x of [-5, 5]) k.solid(P.circle(x, -4.6, 1.3), 'ink'); k.line('M-5 6Q0 3 5 6', 1.4); k.line('M0 -4L2.4 1H-1', 1); k.shape('M14 28L17 8Q14 2 18 0Q22 2 19.6 8L18 28Z', { tint: 'pearl', w: 1 }); });
    frame(698, 60, 56, 'sand', 'OUR FIRST CUSTOMER', () => { k.shape('M-30 28V14H30V28Z', { tint: 'card', tone: 'b', gap: 1.8, hw: 0.7, w: 1.1 }); k.shape(P.oval(-4, -9, 11, 10.4), { tint: 'card', tone: 'r', gap: 1.7, hw: 0.7, w: 1.2 }); k.shape('M-10 -1H2L1 6H-9Z', { tint: 'card', w: 1.1 }); for (const x of [-7.4, -4, -0.6]) k.line(`M${x} 0V5.4`, 0.9); for (const x of [-8, 1]) k.solid(P.circle(x, -8.6, 2.7), 'ink'); k.solid('M-5 -4L-3.4 -1H-6Z', 'ink'); k.line('M-4 6V14M-12 10H5M-11 13H4', 1.6); k.shape('M-9 8L-4 10L-9 13ZM1 8L-4 10L1 13Z', { tint: 'crimson', w: 0.8 }); k.line('M6 12Q17 8 18 -8', 1.8); k.line('M18 -8V-15M18 -8L14 -12M18 -8L22 -12', 1.4); });
    frame(808, 58, 50, 'prussian', 'STILL LIFE, MOSTLY', () => { k.shape('M-29 12H29V25H-29Z', { tint: 'umber', w: 1 }); k.shape('M-16 13Q-14 4 0 3Q14 4 16 13Z', { tint: 'pearl', tone: 'b', gap: 1.6, hw: 0.7, w: 1.1 }); for (const [x, y, q, t] of [[-9, -1, 6.4, 'crimson'], [9, -1, 6, 'sap'], [0, -5, 6.6, 'plum']]) k.shape(P.circle(x, y, q), { tint: t, tone: 'round', gap: 1.5, hw: 0.8, w: 1.2 }); for (const x of [-2.4, 2.4]) { k.shape(P.circle(x, -6, 2), { tint: 'card', w: 0.7 }); k.solid(P.circle(x + 0.5 * side, -6, 0.9), 'ink'); } k.line('M-9 -7L-7 -11', 1.2); });
    /* gas, and a direction */
    for (const b of [534, 643, 742]) k.at(X(b), 206, () => { k.shape('M-5 26Q0 30 5 26L3 12H-3Z', { tint: 'honey', w: 1 }); k.line('M0 16Q0 8 0 4', 2.4); k.shape('M-9 4H9L12 -8Q12 -19 0 -20Q-12 -19 -12 -8Z', { tint: 'straw', tone: 'l', dark: 0.5, gap: 1.8, hw: 0.7, w: 1.4 }); k.shape('M0 1Q4 -5 0 -11Q-4 -5 0 1Z', { tint: 'card', w: 0.8 }); });
    { const x = X(795); k.line(`M${x - 24} 184V198M${x + 24} 184V198`, 1); k.shape(P.rect(x - 33, 197, 66, 27, 2), { tint: 'card', tone: 'br', dark: 0.4, gap: 2, hw: 0.6, w: 1.3 }); k.text('TABLE NINE', x, 209, 11.5, { font: 'gothic', color: 'crimson' }); k.text('AT YOUR OWN RISK', x, 219, 8.2, { font: 'gothic' }); }
    { const x = X(WIN); k.shape(P.rect(x - 15, 178, 30, 78, 1), { tint: 'umber', tone: 'r', gap: 1.6, hw: 0.8, w: 1.3 }); k.shape(P.rect(x - 11, 182, 22, 70), { tint: 'night', w: 1 }); k.solid(P.circle(x + 3, 196, 4), 'straw', 0.9); k.shape(P.rect(x - 11, 182, 22, 70), { tint: '#a9c4cb', tone: 'br', gap: 2, hw: 0.6, w: 1 }); k.line(`M${x} 182V252M${x - 11} 216H${x + 11}`, 1.6, { even: true }); k.shape(P.rect(x - 18, 254, 36, 5, 1), { tint: 'umber', w: 1 }); }
  }
  const wall = side => keep('act4/wall/' + side, () => bake(96, 34, 768, 396, (k, c) => {
    k.wob = 0.5; const X = b => (side > 0 ? b : 960 - b), from = (a, b) => Math.min(X(a), X(b)); kitchen(k, X, from); dining(k, X, from, side);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.17; c.fillStyle = '#f6eeda'; c.fillRect(0, 0, 9999, 9999); c.restore();
  }, { card: 0, seed: side > 0 ? 401 : 402, grain: 0.55 }));

  /* ---- where a thing is while the room goes round ---- */
  const spot = (q, b) => { const s = b - 480, z = s * Math.sin(q.phi), p = 1 / (1 - z / 1500); return { x: 480 + s * Math.cos(q.phi) * p, y: F + Math.max(0, z) * 0.016, k: p, z }; };
  /* The wall, in strips, so that one end comes forward and the other goes away. */
  function flats(r, q) {
    const c = r.c, co = Math.cos(q.phi), si = Math.sin(q.phi), side = co >= 0 ? 1 : -1, art = wall(side);
    if (Math.abs(co) > 0.9999) { put(c, art, 0, 0); return; }
    const n = 128, w = 768 / n, H = 396, at = s => { const p = 1 / (1 - s * side * si / 1500); return [480 + s * Math.abs(co) * p, p]; };
    for (let i = 0; i < n; i++) { const s0 = -384 + i * w, [x0, p0] = at(s0), [x1, p1] = at(s0 + w), p = (p0 + p1) / 2; if (x1 - x0 < 0.05) continue; c.drawImage(art.img, (s0 + 384 + 2) * art.S, 2 * art.S, w * art.S, H * art.S, x0, F - 390 * p, x1 - x0 + 0.6, H * p); }
    const half = 384 * Math.abs(co); c.save(); c.globalAlpha = 0.34 * (1 - Math.abs(co)); c.fillStyle = '#2a1a20'; c.fillRect(480 - half * 1.35, 30, half * 2.7, 400); c.restore();
    if (Math.abs(co) < 0.2) put(c, kept('edge', -8, 30, 16, 396, k => { k.shape(P.rect(-6, 32, 12, 392), { tint: 'sand', tone: 'r', gap: 1.6, hw: 0.8, w: 1.4 }); for (let y = 60; y < 420; y += 44) k.shape(P.rect(-7, y, 14, 7), { tint: 'honey', w: 1 }); }), 480, 0, { alpha: clamp((0.2 - Math.abs(co)) * 12, 0, 1) });
  }

  /* ---- the kitchen things ---- */
  const board = lit => kept('sign/' + (lit ? 1 : 0), -38, -52, 76, 104, k => { k.shape(P.rect(-36, -50, 72, 98, 4), { tint: 'umber', tone: 'br', gap: 1.9, hw: 0.9, w: 1.7 }); k.shape(P.rect(-31, -45, 62, 88, 2), { tint: lit ? 'straw' : 'card', w: 1.2, blots: 5 }); for (const [x, y] of [[-33.4, -47.4], [33.4, -47.4], [-33.4, 45.4], [33.4, 45.4]]) k.solid(P.circle(x, y, 1.2), 'straw'); }, { card: 1.6 });
  const STOVE = {
    SOUP: () => kept('stove/SOUP', -34, -44, 68, 46, k => { k.shape('M-24 -28H24V-4Q24 0 19 0H-19Q-24 0 -24 -4Z', { tint: 'slate', tone: 'column', gap: 1.8, hw: 1, cross: true, w: 1.6 }); for (const s of [-1, 1]) k.line(`M${s * 24} -20H${s * 30}Q${s * 33} -16 ${s * 30} -12H${s * 24}`, 2.6); k.shape(P.oval(0, -28, 25, 5), { tint: 'crimson', w: 1.5 }); k.line('M8 -28L22 -42Q26 -44 28 -40', 3.4, { even: true }); k.line('M8 -28L22 -42Q26 -44 28 -40', 1.4, { color: 'pearl', even: true }); }),
    CANDLE: () => kept('stove/CANDLE', -34, -40, 68, 42, k => { for (const [x, h] of [[-20, 24], [-12, 30], [-4, 26], [4, 31], [12, 25], [20, 29]]) { k.shape(P.rect(x - 3, -10 - h, 6, h + 4, 1), { tint: 'card', tone: 'r', gap: 1.4, hw: 0.7, w: 1.1 }); k.line(`M${x} ${-10 - h}V${-14 - h}`, 1.1); } k.shape(P.rect(-28, -17, 56, 17, 1), { tint: 'sand', tone: 'br', gap: 1.8, hw: 0.8, w: 1.5 }); k.text('CANDLES, HALF', 0, -5.4, 8.4, { font: 'gothic' }); }),
    SPECIAL: () => kept('stove/SPECIAL', -34, -40, 68, 42, k => { k.shape('M-27 -4Q-27 -32 0 -33Q27 -32 27 -4Z', { tint: 'pearl', tone: 'round', gap: 1.8, hw: 0.9, w: 1.6 }); k.line('M-19 -11Q-17 -24 -7 -28', 2.6, { color: 'card' }); k.shape(P.circle(0, -35, 3), { tint: 'pearl', w: 1.1 }); k.shape('M-31 -4H31L27 0H-27Z', { tint: 'slate', tone: 'b', gap: 1.4, hw: 0.8, w: 1.4 }); }),
  };
  const pad = () => kept('pad', -25, -6, 50, 14, k => { k.shape('M-22 6L-18 -4H18L22 6Z', { tint: 'crimson', tone: 'b', gap: 1.5, hw: 0.8, w: 1.3 }); k.line('M-18 4L-15.4 -2H15.4L18 4Z', 0.8, { color: 'card' }); for (let x = -20; x <= 20; x += 4) k.line(`M${x} 6l${x * 0.03} 2.4`, 0.9); }, { card: 0.8 });
  function station(r, q, s) {
    const c = r.c, o = spot(q, s.b), t = r.t, p = q.cook && q.world[q.cook], here = p && !q.turning && Math.abs(p.cx - o.x) < 22 && !p.shape, swing = Math.sin(t * 0.02 + s.b) * 0.012 + (s.hit ? Math.sin(s.hit * 0.7) * 0.06 * s.hit / 26 : 0) + (q.turning ? Math.sin(t * 0.3) * 0.07 : 0);
    c.save(); c.translate(o.x, o.y); c.scale(o.k, o.k); const y = -181;
    /* on the stove, and not quite still */
    { const boil = s.word === 'SOUP' ? Math.sin(t * 0.3) * 0.5 : 0, lift = s.word === 'SPECIAL' ? Math.max(0, Math.sin(t * 0.045) - 0.75) * 14 * Math.abs(Math.sin(t * 0.5)) : 0; if (lift > 0.3) { c.fillStyle = PAL.ink; c.fillRect(-24, -78 - lift, 48, lift + 1); c.fillStyle = PAL.straw; for (const e of [-5, 5]) { c.beginPath(); c.arc(e, -78 - lift * 0.45, 1.5, 0, TAU); c.fill(); } } put(c, STOVE[s.word](), 0, -76 - lift, { turn: boil * 0.01 + lift * 0.02 }); if (s.word === 'SOUP') steam(c, -6, -108, t, 3, 0.9); }
    c.strokeStyle = PAL.ink; c.lineWidth = 1.5; c.setLineDash([3, 1.6]); c.beginPath(); for (const e of [-24, 24]) { c.moveTo(e, y - 92); c.lineTo(e + swing * 40, y - 48); } c.stroke(); c.setLineDash([]);
    c.save(); c.translate(0, y - 90); c.rotate(swing); c.translate(0, 90); const flip = s.flip ? Math.abs(Math.cos(s.flip / 40 * Math.PI * 2)) : 1; c.scale(Math.max(0.06, flip), 1);
    put(c, board(p && p.card === s.word && !q.turning), 0, here ? 1.5 : 0); picture(c, s.word, 0, 7, 0.86); words(c, s.flip > 20 ? 'THE SPECIAL' : r.d.printed(s.word), 0, 37, 23, 57); c.restore();
    c.restore();
  }
  const puffy = i => kept('steam/' + i, -9, -8, 18, 16, k => k.shape(['M-6 4Q-9 0 -5 -3Q-4 -7 1 -6Q6 -7 6 -2Q9 1 6 4Q0 7 -6 4Z', 'M-7 3Q-8 -2 -3 -3Q-1 -7 3 -5Q8 -4 7 1Q7 5 2 5Q-4 6 -7 3Z'][i], { tint: 'card', tone: 'b', gap: 1.6, hw: 0.6, w: 1 }), { card: 0 });
  function steam(c, x, y, t, n, s) { for (let i = 0; i < n; i++) { const u = (t * 0.008 + i / n) % 1, z = (0.35 + u * 0.75) * s; put(c, puffy(i % 2), x + i * 7 * s + Math.sin(t * 0.03 + i * 2 + u * 4) * 4 * s, y - u * 34 * s, { sx: z, sy: z, alpha: 0.75 * (1 - u) * Math.min(1, u * 6) }); } }

  /* The door: quilted, so that the kitchen need not be listened to. */
  const jamb = () => kept('jamb', -31, -130, 62, 131, k => {
    k.shape('M-29 0V-126H29V0H22V-112H-22V0Z', { tint: 'umber', tone: 'r', gap: 1.8, hw: 1, w: 1.7 }); k.shape(P.rect(-30, -129, 60, 13, 2), { tint: 'honey', tone: 'b', gap: 1.5, hw: 0.8, w: 1.4 }); k.text('MIND THE COOK', 0, -119.2, 9.8, { font: 'gothic' });
  });
  const leaf = () => keep('act4/leaf', () => bake(0, 0, 44, 112, k => { X4.SKIN.velvet(k, 44, 112); k.shape(P.circle(22, 30, 10.6), { tint: 'honey', tone: 'br', gap: 1.4, hw: 0.8, w: 1.4 }); k.shape(P.circle(22, 30, 7), { tint: 'straw', w: 1.1 }); k.line('M18 27L23 33', 0.9); k.shape(P.rect(4, 98, 36, 11, 1), { tint: 'honey', tone: 'b', gap: 1.4, hw: 0.8, w: 1.1 }); }, { card: 0, seed: 62 }));
  const loaf = () => kept('loaf', -17, -14, 34, 15, k => { k.shape('M-15 0Q-17 -11 -7 -11.6H7Q17 -11 15 0Z', { tint: 'honey', tone: 'b', gap: 1.6, hw: 0.9, w: 1.4 }); for (const x of [-6, 0, 6]) k.line(`M${x - 2} -10Q${x} -7 ${x + 2} -4`, 1.3); });
  function door(r, q) {
    const c = r.c, o = spot(q, N.DOOR), d = q.door, s = q.side, open = ease.inOut(d.open), bump = d.bump ? Math.sin(d.bump * 0.9) * d.bump / 14 : 0;
    c.save(); c.translate(o.x, o.y); c.scale(o.k * s, o.k);
    { const g = c.createLinearGradient(0, -112, 0, 0); g.addColorStop(0, '#5a3426'); g.addColorStop(0.55, '#d98a3e'); g.addColorStop(1, '#f6cd73'); c.fillStyle = g; c.fillRect(-23, -113, 46, 113); }
    if (open > 0.05) { c.save(); c.beginPath(); c.rect(-22, -112, 44, 112); c.clip(); steam(c, -14, -8, r.t, 4, 1.3); c.restore(); }
    /* hung on the kitchen side, and pushed that way */
    const w = lerp(1, 0.16, open); c.save(); c.translate(-22, -112); c.transform(w, -0.12 * open, 0, 1, 0, 0); c.scale(1 + bump * 0.03, 1); put(c, leaf(), 0, 0); if (open > 0.02) { c.fillStyle = `rgba(27,20,16,${0.3 * open})`; c.fillRect(0, 0, 44, 112); } c.restore();
    c.scale(s, 1); put(c, jamb(), 0, 0);
    if (d.wedge === 'in') put(c, loaf(), -s * 15, 0, { turn: 0.06 });
    c.restore();
  }
  /* Two lamps over an iron plate. It is the only warm place in the building. */
  const shade = () => kept('heatlamp', -27, -24, 54, 27, k => { k.shape('M-8 -22H8L25 0Q0 4 -25 0Z', { tint: 'crimson', tone: 'column', gap: 1.8, hw: 0.9, w: 1.6 }); k.shape(P.rect(-4, -25, 8, 5), { tint: 'honey', w: 1 }); k.shape(P.oval(0, 0.6, 24, 3), { tint: 'straw', w: 1.1 }); });
  const plate = () => kept('hotplate', -38, -8, 76, 20, k => { k.shape('M-34 6L-28 -5H28L34 6Z', { tint: 'iron', tone: 'b', gap: 1.4, hw: 0.9, w: 1.6 }); k.shape('M-34 6H34V9.6H-34Z', { tint: 'ink', w: 0.9 }); for (const x of [-14.5, 14.5]) for (const z of [1, 0.62, 0.28]) k.line(P.oval(x, 0.5, 11.6 * z, 3.8 * z), 1.3, { color: 'crimson' }); });
  function hot(r, q) {
    const c = r.c, o = spot(q, N.HOT), w = q.world, on = !q.turning && w.players.some(p => Math.abs(p.cx - o.x) < 26), g0 = 0.5 + 0.5 * Math.sin(r.t * 0.07);
    c.save(); c.translate(o.x, o.y); c.scale(o.k, o.k); c.strokeStyle = PAL.ink; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -390); c.lineTo(0, -160); c.stroke();
    { const g = c.createLinearGradient(0, -140, 0, 0); g.addColorStop(0, 'rgba(255,226,150,0.62)'); g.addColorStop(1, `rgba(255,160,90,${(on ? 0.34 : 0.2) + 0.08 * g0})`); c.fillStyle = g; c.beginPath(); c.moveTo(-23, -139); c.lineTo(23, -139); c.lineTo(35, 0); c.lineTo(-35, 0); c.closePath(); c.fill(); }
    put(c, shade(), 0, -140, { turn: Math.sin(r.t * 0.025) * 0.02 + (q.turning ? Math.sin(r.t * 0.25) * 0.12 : 0) }); c.restore();
  }
  /* The menu. It is in chalk, which turns out to be as well. */
  const slate = () => kept('slate', -31, -20, 62, 118, k => { k.line('M-19 1L0 -17L19 1', 1.1); k.shape(P.circle(0, -17, 1.8), { tint: 'honey', w: 0.8 }); k.shape(P.rect(-27, 0, 54, 92, 3), { tint: 'umber', tone: 'br', gap: 1.7, hw: 0.9, w: 1.5 }); k.shape(P.rect(-22.6, 4.4, 45.2, 83.2, 1), { tint: '#39434a', tone: 'br', dark: 0.5, gap: 2.4, hw: 0.6, w: 1.1, blots: 8 }); }, { card: 1.3, seed: 604 });
  function carte(r, q) {
    const c = r.c, o = spot(q, 494), s = q.signs[2], u = s.flip ? 1 - s.flip / 40 : 1, named = r.d.memo.special, chalk = '#f3ecd9', put1 = (t, y, size) => words(c, t, 0, y, size, 39, { color: chalk });
    c.save(); c.translate(o.x, 100 + (o.y - F)); c.scale(o.k, o.k); c.rotate(q.turning ? Math.sin(r.t * 0.28) * 0.08 : Math.sin(r.t * 0.017) * 0.008); put(c, slate(), 0, 0); c.globalAlpha = 0.92;
    put1(q.tables[0].no > 1 ? 'STILL' : 'TODAY', 17, 12); line(c, [[-14, 20], [0, 20.8], [14, 19.8]], 1, chalk); put1('SOUP', 36, 15); put1('CANDLE', 51.6, 15); put1('THE SPECIAL', 66, 13);
    if (named) { const a = clamp(u * 2.4, 0, 1), b = clamp(u * 2.4 - 1.2, 0, 1); line(c, [[-20, 62.6], [lerp(-20, 20, a), lerp(62.6, 60.2, a)]], 1.8, chalk); c.beginPath(); c.rect(-22, 66, 44 * b, 20); c.clip(); put1(r.d.printed('SPECIAL'), 81.4, 15); }
    c.restore();
  }
  /* One answer to a draught. */
  const batten = () => kept('batten', -29, -7, 58, 14, k => { k.shape('M-23.6 -4L23 -4.8L24 3.8L-23 4.4Z', { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.7, w: 1.4 }); k.line('M-15 -0.8Q-9 0.4 -3 -0.6M4 1.2Q10 0.2 15 1.4', 0.7); for (const x of [-19, 19]) k.solid(P.circle(x, 0, 1.7), 'ink'); }, { card: 1.1, seed: 612 });
  function boards(r, q) {
    const c = r.c, o = spot(q, WIN); if (!q.boards) return;
    c.save(); c.translate(o.x, 217 + (o.y - F)); c.scale(o.k * (q.turning ? Math.abs(Math.cos(q.phi)) : 1), o.k);
    const shake = Math.sin(q.boards * 1.6) * 0.05 * clamp(1 - Math.abs(q.boards - 28) / 8, 0, 1);
    [-1.06, 0.98].forEach((a, i) => { const t = q.boards - i * 12, big = 1 + 0.5 * clamp(1 - t / 6, 0, 1); if (t > 0) put(c, batten(), 0, i * 4 - 2, { turn: a + shake, sx: big, sy: big }); });
    c.restore();
  }
  /* What lies on the boards: where to stand. */
  A.ground = (r, q) => {
    const c = r.c, w = q.world, g0 = 0.5 + 0.5 * Math.sin(r.t * 0.07), on = p => o => !q.turning && !p.away && Math.abs(p.cx - o.x) < 26, at = (b, f) => { const o = spot(q, b); c.save(); c.translate(o.x, o.y); c.scale(o.k, o.k); f(o); c.restore(); };
    for (const s of q.signs) at(s.b, o => put(c, pad(), 0, w.players.some(p => on(p)(o)) ? 0.8 : 0));
    for (const t of q.tables) at(t.b, () => put(c, mat(), 0, 0));
    at(N.HOT, o => {
      const here = w.players.some(p => on(p)(o)); put(c, plate(), 0, here ? 0.8 : 0); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.3 + 0.3 * g0 + (here ? 0.3 : 0); c.fillStyle = '#ff5a2a'; for (const x of [-14.5, 14.5]) { c.beginPath(); c.ellipse(x, 0.5, 11, 3.4, 0, 0, TAU); c.fill(); } c.restore();
    });
    if (q.turning) for (let i = 0; i < 26; i++) { const a = q.phi + i / 26 * TAU, z = Math.cos(a); if (z < 0.05) continue; const x = 480 + Math.sin(a) * 396; dot(c, x, F + 12 + z * 3, 2.6 * z, PAL.ink); dot(c, x, F + 11.6 + z * 3, 1.7 * z, PAL.straw); }       // brass studs, on their way round
  };
  const dot = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };

  /* ---- the room ---- */
  A.room = (r, q) => {
    if (r.K < 0.01) mention(r, q); if (q.turning) A.hand(r, q); flats(r, q);
    const list = [...q.signs.map(s => [s.b, () => station(r, q, s)]), [N.DOOR, () => door(r, q)], [N.HOT, () => hot(r, q)], [494, () => carte(r, q)], [WIN, () => boards(r, q)], ...q.tables.map(t => [t.b, () => A.table(r, q, t)])];
    if (q.turning) list.sort((a, b) => spot(q, a[0]).z - spot(q, b[0]).z);
    for (const [, f] of list) f();
  };
  /* ---- the diners ----
     Each is a body, a head, and strong views. Drawn facing left, with the chin at (0, 0).
     Eyes, brows, mouths and the arm with the spoon are done live. */
  const WHO = {
    colonel: {
      sleeve: 'wine', eyes: [-9, 1.5, -10], pop: 3.4, brow: 3.2, mouth: [-6, 1], seat: 0, chew: 'tash', lip: 0.2,
      body(k) { k.shape('M-31 62Q-34 22 -21 11Q-10 3 0 3Q12 3 22 11Q34 22 31 62Z', { tint: 'wine', tone: 'br', gap: 2.1, hw: 1, w: 1.7 }); k.shape('M-9 4L-3 40L7 4Q0 1 -9 4Z', { tint: 'card', w: 1.1 }); for (const y of [14, 22, 30]) k.solid(P.circle(-2.4 + (y - 14) * 0.02, y, 1.2), 'ink'); for (const s of [-1, 1]) { k.shape(P.oval(s * 24, 13, 8.4, 4.2, s * 0.35), { tint: 'straw', tone: 'b', gap: 1.3, hw: 0.8, w: 1.2 }); for (let i = -2; i <= 2; i++) k.line(`M${s * 24 + i * 3.2} ${16 + s * i * 0.8}v5`, 1.1); }
        [['crimson', P.circle(14, 31, 2.8)], ['sky', P.star(20.6, 31.6, 3.4, 1.6, 5)], ['card', P.rect(10.8, 38.4, 5.4, 7.4)]].forEach(([t, d], i) => { k.shape(P.rect(12.2 + i * 6 - (i === 2 ? 10.6 : 0), i === 2 ? 35 : 24.6, 3.4, 4), { tint: ['sap', 'crimson', 'sky'][i], w: 0.6 }); k.shape(d, { tint: t, w: 0.8 }); }); },
      head(k) { k.shape('M-19 -12Q-20 -40 0 -41Q20 -40 19 -12Q18 4 0 5Q-18 4 -19 -12Z', { tint: 'blush', tone: 'r', gap: 1.9, hw: 0.8, w: 1.6 }); k.shape('M18 -20Q25 -23 25 -16Q24 -9 18 -11Z', { tint: 'blush', w: 1.2 }); for (const x of [-3, 1, 5]) k.line(`M${x} -40Q${x + 4} -47 ${x + 10} -44`, 0.9); k.shape('M14 -28Q21 -30 19 -14L15 -15Z', { tint: 'card', tone: 'b', gap: 1.3, hw: 0.7, w: 0.9 }); k.solid(P.oval(-13, -9, 3.6, 2.6), 'carmine', 0.5); k.shape('M-13 -14Q-22 -11 -20 -6Q-17 -3 -11 -6Z', { tint: 'carmine', w: 1.2 }); },
      over(k) { k.shape('M-10 -7Q-24 -10 -31 1Q-27 1 -25 4Q-16 7 -8 1Q0 7 11 4Q14 1 18 1Q10 -10 -4 -7Q-7 -6 -10 -7Z', { tint: 'card', tone: 'b', gap: 1.6, hw: 0.8, w: 1.4 }); k.line('M-24 -2Q-16 -4 -10 -2M-4 -3Q4 -4 11 0', 0.8); },
      extra(c, t) { c.strokeStyle = PAL.ink; c.lineWidth = 1.5; c.beginPath(); c.arc(1.5, -15.6, 5.8, 0, TAU); c.stroke(); c.lineWidth = 0.8; c.beginPath(); c.moveTo(6, -11); c.quadraticCurveTo(12 + Math.sin(t * 0.05), 2, 8, 14); c.stroke(); },
    },
    widow: {
      sleeve: 'night', eyes: [-7.4, 1.4, -15], pop: 2.5, brow: 4.4, mouth: [-6, -4], lip: 1, small: 0.7,
      body(k) { k.shape('M-20 62Q-22 30 -14 20Q-6 14 -5 4H5Q6 14 13 20Q22 30 20 62Z', { tint: 'night', tone: 'br', gap: 1.9, hw: 1, w: 1.7 }); k.shape('M-6 2H6L7 13Q0 17 -7 13Z', { tint: 'ink', w: 1.1 }); for (let i = 0; i < 9; i++) { const a = Math.PI * (0.08 + i * 0.105); k.shape(P.circle(Math.cos(a) * 11.6, 15 + Math.sin(a) * 13, 1.9), { tint: 'card', w: 0.7 }); } k.shape(P.oval(0, 29.4, 3.6, 4.4), { tint: 'pearl', w: 0.9 }); k.solid(P.circle(0, 28.4, 1.3), 'ink'); k.line('M-3 33Q0 30 3 33', 1); },
      head(k) { k.shape('M8 -30Q19 -28 15 -10Q12 2 6 1Z', { tint: 'slate', tone: 'r', gap: 1.4, hw: 0.8, w: 1.2 }); k.shape('M-11 -16Q-12 -33 0 -34Q12 -33 11 -16Q9 -2 -1 3Q-9 -1 -11 -16Z', { tint: 'card', tone: 'r', gap: 1.8, hw: 0.6, w: 1.4 }); k.shape('M-10 -17L-17 -8Q-15 -6 -9 -8Z', { tint: 'card', w: 1.2 }); k.solid(P.oval(3, -8, 2.6, 2), 'carmine', 0.35); },
      over(k) { k.shape('M-13 -27Q0 -33 13 -28L11 -33Q9 -40 0 -40Q-9 -40 -11 -33Z', { tint: 'ink', w: 1.2 }); k.shape('M4 -37Q10 -58 26 -57Q36 -55 34 -45Q28 -51 22 -47Q14 -44 11 -34Z', { tint: 'plum', tone: 'b', gap: 1.6, hw: 0.9, w: 1.3 }); for (const [x, y] of [[16, -50], [22, -52], [28, -52]]) k.line(`M${x} ${y}q-1 4 -4 6`, 0.8); },
      thin(k) { const c = k.c; c.save(); c.globalAlpha = 0.62; c.strokeStyle = PAL.ink; c.lineWidth = 0.55; c.beginPath(); for (let i = 0; i <= 8; i++) { c.moveTo(-13 + i * 3.2, -29); c.lineTo(-19 + i * 4.2, -7); c.moveTo(13 - i * 3.2, -29); c.lineTo(16 - i * 4.2, -7); } c.moveTo(-20, -7); c.quadraticCurveTo(-1, -3, 17, -7); c.stroke(); c.restore(); },
    },
    poet: {
      sleeve: 'emerald', eyes: [-7.6, 2.6, -13], pop: 2.7, brow: 3, mouth: [-6, -3], lip: 0.9, small: 0.8, droop: 0.42,
      body(k) { k.shape('M-22 62Q-25 28 -15 16Q-7 9 -4 5H5Q8 9 15 15Q25 26 23 62Z', { tint: 'emerald', tone: 'br', gap: 2, hw: 1, w: 1.7 }); k.shape('M-7 6L-1 32L7 5Z', { tint: 'card', w: 1 }); k.shape('M-1 10Q-15 0 -18 10Q-18 20 -2 13ZM1 10Q15 0 18 10Q18 20 2 13Z', { tint: 'rose', tone: 'b', gap: 1.6, hw: 0.8, w: 1.3 }); k.shape('M-3 14L-9 31L-3 28L0 15ZM1 14L7 33L10 27L4 13Z', { tint: 'rose', w: 1.1 }); k.shape(P.circle(0, 11.6, 3.2), { tint: 'carmine', w: 1 }); k.at(14, 27, () => { k.line('M0 0Q2 6 0 12', 1.1, { color: 'emerald' }); k.shape(P.circle(0, -1, 3.4), { tint: 'crimson', w: 0.9 }); k.line('M-1.6 -1Q0 -3 1.6 -1Q0 1 -0.6 -0.6', 0.6); }); },
      head(k) { k.shape('M5 -32Q24 -34 22 -12Q24 2 15 6Q18 -4 11 -6Z', { tint: 'umber', tone: 'b', gap: 1.6, hw: 0.8, w: 1.3 }); k.shape('M-12 -14Q-13 -33 1 -34Q14 -33 13 -14Q11 1 0 4Q-10 1 -12 -14Z', { tint: 'flesh', tone: 'r', gap: 1.8, hw: 0.7, w: 1.4 }); k.shape('M-11 -14Q-18 -9 -15 -7Q-13 -5.6 -9 -7.4Z', { tint: 'flesh', w: 1.1 }); k.shape('M12 -17Q17 -19 16.6 -13Q16 -8 12 -10Z', { tint: 'flesh', w: 1 }); },
      over(k) { k.shape('M-15 -18Q-26 -20 -23 -32Q-17 -48 4 -45Q26 -42 23 -20Q16 -30 6 -31Q-2 -20 -15 -18Z', { tint: 'umber', tone: 'b', gap: 1.8, hw: 0.9, w: 1.5 }); k.line('M-19 -28Q-10 -34 2 -36M-14 -22Q-4 -26 4 -34M10 -38Q18 -34 20 -27', 0.9); k.line('M13 -20L27 -31', 2.6, { even: true }); k.line('M13 -20L27 -31', 1.2, { color: 'straw', even: true }); },
    },
    aunt: {
      sleeve: 'plum', eyes: [-7, 5, -17], pop: 2.4, brow: 3.6, mouth: [-3, -5], lip: 1, small: 0.75,
      body(k) { k.shape('M-35 62Q-39 26 -26 15Q-12 6 0 6Q14 6 27 15Q39 26 35 62Z', { tint: 'plum', tone: 'br', gap: 2.1, hw: 1, w: 1.8 }); k.shape('M-14 8Q0 30 15 8Q0 14 -14 8Z', { tint: 'flesh', w: 1.1 }); for (let i = 0; i <= 10; i++) { const u = i / 10, x = lerp(-31, 31, u), y = 12 + Math.sin(u * Math.PI) * 20; k.shape(P.star(x, y, 8, 5.4, 9, i * 0.13), { tint: 'rose', tone: 'b', gap: 1.6, hw: 0.7, w: 1.1 }); } },
      head(k) { k.shape('M-22 -8Q-19 11 0 12Q20 11 21 -8Z', { tint: 'flesh', tone: 'b', gap: 1.8, hw: 0.7, w: 1.4 }); k.shape('M-17 -18Q-18 -36 0 -37Q18 -36 18 -18Q18 0 0 2Q-17 0 -17 -18Z', { tint: 'flesh', tone: 'r', gap: 1.9, hw: 0.7, w: 1.5 }); k.shape('M-8 -15Q-14 -11 -10 -9Q-7 -8 -5 -10Z', { tint: 'flesh', w: 1 }); for (const x of [-12, 10]) k.solid(P.oval(x, -9, 3.6, 2.8), 'carmine', 0.5); k.solid(P.circle(7.4, -4.4, 0.9), 'ink'); k.line('M-9 5Q0 8 10 4', 0.9); k.shape(P.circle(18, -10, 2.4), { tint: 'pearl', w: 0.9 }); },
      over(k) { k.shape('M-33 -29Q0 -42 34 -29Q30 -22 0 -31Q-30 -22 -33 -29Z', { tint: 'sap', tone: 'b', gap: 1.6, hw: 0.9, w: 1.5 }); k.shape('M-18 -33Q-17 -47 0 -47Q17 -47 18 -33Q0 -38 -18 -33Z', { tint: 'sap', tone: 'r', gap: 1.6, hw: 0.9, w: 1.4 }); k.shape('M-18 -33Q0 -39 18 -33L18 -37Q0 -43 -18 -37Z', { tint: 'crimson', w: 1 });
        for (const [x, y, t] of [[-13, -46, 'crimson'], [-6, -50, 'plum'], [15, -45, 'crimson']]) k.shape(P.circle(x, y, 4.6), { tint: t, tone: 'round', gap: 1.4, hw: 0.8, w: 1.1 });
        k.shape('M-2 -48Q-3 -60 8 -61Q12 -66 16 -61L21 -59L16 -57Q17 -48 8 -47Z', { tint: 'sky', tone: 'b', gap: 1.5, hw: 0.8, w: 1.3 }); k.line('M0 -52Q6 -50 9 -55', 1); k.solid(P.circle(13.4, -60, 1.1), 'ink'); },
    },
    trumpet: {
      sleeve: 'umber', eyes: [-6.4, 2.8, -10], pop: 2.6, brow: 3, mouth: [-5, 0], lip: 0.9, small: 0.7, low: 15,
      body(k) { k.shape('M-20 62Q-23 28 -14 18Q-6 11 -4 6H5Q7 11 14 17Q23 26 21 62Z', { tint: 'umber', tone: 'br', gap: 2, hw: 1, w: 1.7 }); k.shape('M-13 12Q0 22 14 11L11 44Q0 52 -11 44Z', { tint: 'card', tone: 'b', gap: 1.8, hw: 0.7, w: 1.3 }); k.solid(P.oval(3, 32, 4.6, 3.2), 'crimson', 0.55); k.solid(P.oval(-4, 38, 2.4, 1.8), 'sap', 0.8); },
      head(k) { k.shape('M-14 -12Q-15 -33 1 -34Q17 -33 16 -12Q14 3 1 5Q-12 3 -14 -12Z', { tint: 'flesh', tone: 'r', gap: 1.8, hw: 0.7, w: 1.4 }); k.shape('M-11 -11Q-22 -10 -21 -3Q-17 1 -9 -3Z', { tint: 'blush', w: 1.2 }); k.shape('M14 -19Q26 -23 24 -11Q21 -3 14 -7Z', { tint: 'flesh', w: 1.2 }); k.line('M17 -16Q21 -17 20 -11', 0.9); for (const [x, y] of [[13, -22], [17, -27], [11, -28]]) k.shape(P.star(x, y, 7, 3.6, 8, x * 0.03), { tint: 'card', w: 1 }); k.shape(P.star(-13, -25, 6, 3, 8), { tint: 'card', w: 1 }); k.line('M-6 -28Q2 -31 9 -27M-5 -24Q2 -27 8 -23', 0.8); },
      over(k) { k.shape('M-13 -3Q-6 -6 3 -3Q9 2 5 6Q0 2 -5 3Q-11 7 -14 2Z', { tint: 'card', tone: 'b', gap: 1.4, hw: 0.7, w: 1.1 }); },
    },
  };
  const PIECE = { body: [-44, 0, 88, 66], head: [-36, -70, 78, 88], over: [-38, -72, 84, 84], thin: [-24, -34, 46, 34] };
  const bit = (who, part) => kept(`who/${who}/${part}`, ...PIECE[part], k => WHO[who][part](k), { card: { over: 1.1, thin: 0 }[part] === undefined ? 1.6 : { over: 1.1, thin: 0 }[part], seed: 500 + who.length * 3 });

  /* What somebody at a table looks like at the moment. `look` is where, from -1 to 1 each way. */
  A.diner = (r, who, x, y, o) => {
    const c = r.c, D = WHO[who], t = r.t + (o.seed || 0), m = o.mood, chew = m === 'eat' ? Math.sin(t * 0.55) : 0, breathe = Math.sin(t * 0.045) * 0.5, shake = m === 'huff' ? Math.sin(t * 0.9) * 0.9 : 0, laugh = m === 'laugh' || m === 'glad' ? Math.abs(Math.sin(t * (m === 'laugh' ? 0.42 : 0.12))) : 0, s = o.flip || 1, low = D.low || 0;
    c.save(); c.translate(x, y + low + (o.bob || 0)); c.scale(s * (o.k || 1), o.k || 1); put(c, bit(who, 'body'), 0, breathe * 0.4, { sy: 1.13 });
    const L = o.look || [0, 0], turn = (o.tip || 0) + shake * 0.03 + (m === 'glad' ? Math.sin(t * 0.1) * 0.05 : 0) - laugh * 0.05, hx = shake + L[0] * 1.6, hy = breathe - laugh * 2 + (m === 'eat' ? Math.abs(chew) * 1 : 0) + (m === 'whee' ? -2 : 0);
    c.save(); c.translate(hx, 2 + hy); c.rotate(turn); put(c, bit(who, 'head'), 0, 0);
    /* eyes */
    const [e0, e1, ey] = D.eyes, shut = m === 'glad' || m === 'laugh' || (t % 190) < 6, wide = m === 'alarm' || m === 'whee' ? 1.3 : 1, half = Math.max(D.droop || 0, m === 'huff' ? 0.36 : m === 'bored' ? 0.5 : 0);
    c.lineCap = 'round'; c.strokeStyle = PAL.ink;
    for (const ex of [e0, e1]) {
      const p = D.pop * wide; if (shut) { c.lineWidth = 1.5; c.beginPath(); c.arc(ex, ey + 1, p * 0.9, Math.PI * (m ? 1.1 : 0.1), Math.PI * (m ? 1.9 : 0.9)); c.stroke(); continue; }
      c.fillStyle = PAL.card; c.beginPath(); c.ellipse(ex, ey, p, p * 1.16, 0, 0, TAU); c.fill(); c.save(); c.clip(); dot(c, ex + L[0] * p * 0.5, ey + L[1] * p * 0.6, p * 0.52, PAL.ink); if (half) { c.fillStyle = PAL.flesh; c.fillRect(ex - p, ey - p * 1.3, p * 2, p * 2.4 * half); c.fillStyle = PAL.ink; c.fillRect(ex - p, ey - p * 1.3 + p * 2.4 * half, p * 2, 1); } c.restore(); c.lineWidth = 1.1; c.beginPath(); c.ellipse(ex, ey, p, p * 1.16, 0, 0, TAU); c.stroke();
    }
    { const up = m === 'alarm' || m === 'whee' ? 3.4 : m === 'glad' || m === 'laugh' ? 2 : m === 'huff' ? -1.4 : 0, sl = m === 'huff' ? 2.2 : m === 'alarm' ? -1.4 : who === 'poet' ? -1.6 : 0.3; c.lineWidth = who === 'colonel' ? 3 : 1.8; if (who === 'colonel') c.strokeStyle = '#8d8478'; for (const [ex, q] of [[e0, 1], [e1, -1]]) { const by = ey - D.pop * 1.2 - D.brow * 0.7 - up; c.beginPath(); c.moveTo(ex - 3.4, by - sl * q); c.quadraticCurveTo(ex, by - 1.4, ex + 3.4, by + sl * q); c.stroke(); } c.strokeStyle = PAL.ink; }
    /* and what they think of it */
    if (D.lip) {
      const [mx, my] = D.mouth, k = D.small || 1; c.lineWidth = 1.5; c.beginPath();
      if (o.talk || m === 'alarm' || m === 'whee') { const open = o.talk ? 1.2 + Math.abs(Math.sin(t * 0.33)) * 3 : 3; c.ellipse(mx, my, 3.6 * k, open * k, 0, 0, TAU); c.fillStyle = PAL.wine; c.fill(); c.stroke(); }
      else if (m === 'eat') { c.ellipse(mx, my, (3.6 - Math.abs(chew)) * k, 0.8 + Math.abs(chew) * 0.8, 0, 0, TAU); c.stroke(); dot(c, mx + 6, my - 3 + chew * 0.4, 2.4, 'rgba(228,86,106,0.35)'); }
      else { const b = m === 'glad' || m === 'laugh' ? 3.6 : m === 'huff' ? -3 : -1; c.moveTo(mx - 4.4 * k, my - b * 0.35); c.quadraticCurveTo(mx, my + b, mx + 4.4 * k, my - b * 0.35); c.stroke(); }
    }
    put(c, bit(who, 'over'), 0, 0, D.chew === 'tash' ? { turn: chew * 0.07 + (o.talk ? Math.sin(t * 0.36) * 0.06 : 0), sy: 1 + (m === 'glad' ? 0.08 : 0) } : undefined);
    if (D.thin) put(c, bit(who, 'thin'), 0, 0); if (D.extra) D.extra(c, t);
    if (who === 'trumpet') { put(c, kept('horn', -4, -13, 40, 26, k => { k.shape('M0 -2Q14 -3 24 -10Q31 -14 31 -10V10Q31 14 24 10Q14 3 0 2Z', { tint: 'pearl', tone: 'b', gap: 1.5, hw: 0.9, w: 1.5 }); k.shape(P.oval(31, 0, 3.4, 11.4), { tint: 'ink', w: 1.2 }); k.line('M10 -2.6V2.6', 1); }, { seed: 522 }), 20, -12, { turn: lerp(-0.6, 0.5, (o.hark === undefined ? 0 : o.hark) * 0.5 + 0.5) + Math.sin(t * 0.03) * 0.04, sx: (o.hark || 0) * 1 > 0.2 ? 1 : 1 }); }
    c.restore(); c.restore();
  };
  /* An arm, in two pieces with a pin in the elbow. */
  const reach = (c, sx, sy, hx, hy, tint, w, up) => {
    const L = Math.max(17, Math.hypot(hx - sx, hy - sy) * 0.56), d = Math.min(L * 1.98, Math.hypot(hx - sx, hy - sy)), a = Math.atan2(hy - sy, hx - sx), q = Math.acos(clamp(d / 2 / L, -1, 1)) * (up || 1), ex = sx + Math.cos(a + q) * L, ey = sy + Math.sin(a + q) * L;
    c.lineCap = 'round'; c.lineJoin = 'round'; for (const [lw, col] of [[w + 4.4, PAL.card], [w + 2.4, PAL.ink], [w, PAL[tint]]]) line(c, [[sx, sy], [ex, ey], [hx, hy]], lw, col); dot(c, ex, ey, 1, PAL.ink);
    dot(c, hx, hy, w * 0.62 + 1.2, PAL.ink); dot(c, hx, hy, w * 0.62, PAL.flesh); return { ex, ey };
  };

  /* ---- the tables ---- */
  const clothArt = i => kept('cloth/' + i, -52, -60, 104, 64, k => {
    let d = 'M-46 -50L-49 -6'; for (let q = 0; q < 7; q++) d += `Q${-42 + q * 14} 6 ${-35 + q * 14} -4`; d += 'L46 -50Z';
    k.shape(d, { tint: 'card', tone: 'b', dark: 0.5, gap: 2.4, hw: 0.7, w: 1.6 }); for (const [x, y] of [[-36, 3], [-22, -4], [-8, 1], [7, -5], [21, 2], [36, -3]]) k.line(`M${x * 0.94} -44Q${x} -26 ${x * 1.04} ${y - 6}`, 1); k.line('M-48 -13Q0 -7 48 -13', 1.6, { color: 'crimson', even: true }); k.line('M-48.6 -9.6Q0 -3.6 48.6 -9.6', 0.8, { color: 'crimson', even: true });
    k.shape(P.oval(0, -50, 47, 5.6), { tint: 'card', w: 1.5 }); if (i === 2) { k.line('M-30 -34q4 -4 6 0t6 0t6 0t5 -2M-28 -28q4 -3 6 0t6 -1t4 0M-29 -22q3 -3 5 0t5 0t6 -1t5 0', 0.9); k.line('M-31 -29H-10', 1.2); }
  }, { card: 1.6, seed: 540 + i });
  /* somewhere to stand, laid for a giant */
  const mat = () => kept('mat', -52, -8, 104, 20, k => {
    k.shape('M-34 8L-28 -4H28L34 8Z', { tint: 'sap', tone: 'b', gap: 1.6, hw: 0.8, w: 1.5 }); k.line('M-29 6L-24.4 -2H24.4L29 6Z', 1, { color: 'card' });
    k.shape('M-42 9L-40.4 0H-37.4L-38.6 9Z', { tint: 'pearl', w: 1 }); k.shape('M-43 0Q-43.4 -4 -42.4 -6H-41L-41.4 -2H-39.8L-39.6 -6H-38.4L-38.6 -2H-37L-36.6 -6H-35.2Q-35 -2 -36 0Z', { tint: 'pearl', w: 1 });
    k.shape('M39 9L37.8 1H41L43 9Z', { tint: 'umber', w: 1 }); k.shape('M37.4 1Q34 -4 36 -7Q40.6 -4 41 1Z', { tint: 'pearl', w: 1 });
  }, { card: 1, seed: 551 });
  const stand = no => kept('no/' + no, -9, -24, 18, 26, k => { k.line('M0 0V-9', 1.8, { even: true }); k.shape('M-5 0H5L3 -3H-3Z', { tint: 'honey', w: 0.9 }); k.shape(P.circle(0, -15, 7.4), { tint: 'card', w: 1.3 }); k.text(String(no), 0, -11, 12, { font: 'fat' }); }, { card: 1, seed: 560 });
  const PROP = {
    colonel: k => { k.shape('M-13 0Q-14 -5 -10 -6H10Q14 -5 13 0Z', { tint: 'sienna', tone: 'b', gap: 1.4, hw: 0.8, w: 1.2 }); for (let x = -9; x < 10; x += 4) k.line(`M${x} -5.4L${x + 2} -0.6`, 0.8); },
    widow: k => { k.shape('M-6 0H6L4.6 -3Q10 -8 9 -15H-9Q-10 -8 -4.6 -3Z', { tint: 'bottle', tone: 'column', gap: 1.4, hw: 0.9, w: 1.3 }); k.shape('M-10 -15H10L6 -19H-6Z', { tint: 'bottle', w: 1.1 }); k.shape(P.circle(0, -20.6, 2), { tint: 'honey', w: 0.8 }); k.shape('M-8 -14Q0 -9 8 -14L5.4 -5L0 -3L-5.4 -5Z', { tint: 'card', w: 0.9 }); k.text('ARTHUR', 0, -7.4, 4.2, { font: 'gothic' }); },
    poet: k => { k.shape('M-5 0H5L4 -8H-4Z', { tint: 'prussian', tone: 'r', gap: 1.3, hw: 0.8, w: 1.1 }); k.shape('M-3 -8H3V-10.4H-3Z', { tint: 'ink', w: 0.8 }); k.solid(P.oval(9, -0.4, 4, 1.4), 'prussian'); },
    aunt: k => { k.shape('M-7 0Q-8 -10 0 -11Q8 -10 7 0Z', { tint: 'rose', tone: 'round', gap: 1.4, hw: 0.7, w: 1.1 }); k.line('M7 -6Q13 -6 12 -10M-7 -4Q-12 -5 -11 -10', 1.6); k.shape(P.circle(0, -12.6, 1.6), { tint: 'honey', w: 0.7 }); },
    trumpet: k => { for (let i = 0; i < 4; i++) k.shape(P.oval(i % 2 ? 0.6 : -0.4, -2 - i * 2.6, 8 - i * 0.6, 1.8), { tint: i % 2 ? 'card' : 'sand', w: 0.9 }); },
  };
  const tableProp = who => kept('prop/' + who, -16, -24, 32, 26, k => PROP[who](k), { card: 1.1, seed: 570 + who.length });

  A.table = (r, q, t) => {
    if (t.who === 'nobody') { nobody(r, q, t); return; }
    const c = r.c, o = spot(q, t.b), D = WHO[t.who], w = q.world, going = !!q.turning, s = going ? clamp(Math.cos(q.phi) * 3.2, -1, 1) : q.side, want = !!t.want, tick = r.t + t.seed;
    const g = q.gust.on && q.gust.t > q.gust.warn - 12 ? Math.max(0, 1 - Math.abs(q.gust.b - t.b - 10) / 62) : 0;
    c.save(); c.translate(o.x, o.y); c.scale(o.k, o.k);
    /* who is worth looking at: whoever is talking, whatever is coming, or the door */
    const near = w.players.reduce((a, p) => { const d2 = Math.abs(p.cx - o.x) - (p.shape ? 300 : 0); return d2 < a[0] ? [d2, p] : a; }, [1e9, null])[1], at = q.look ? w[q.look] : t.eating || (near && near.shape) ? near : null, tx = at ? at.cx : q.X(N.DOOR), ty = at ? at.y : 340;
    const look = [clamp((tx - o.x - 24 * q.side) * q.side / 70, -1, 1), clamp((ty - 300) / 70, -0.6, 1)], mood = going ? 'whee' : t.huff > 0 ? 'huff' : t.eating ? 'eat' : t.glad > 0 ? 'glad' : g > 0.3 ? 'alarm' : want && t.want.t > 60 * 13 ? 'bored' : '', talk = q.talking === t.i;
    const bx = N.BESIDE * s, hx = bx, hy = -N.CHIN - t.rise, hark = q.look && at ? clamp((at.cx - o.x) * q.side / 90, -1, 1) : -0.2;
    A.chair(c, bx, 0);
    A.diner(r, t.who, hx, hy, { seed: t.seed, mood, look, talk, flip: s, tip: going ? -0.16 * Math.sin(q.phi * 2) + Math.sin(tick * 0.3) * 0.04 : g * 0.12 * 1, hark });
    /* the cloth, which knows about the draught before anybody */
    c.save(); c.translate(8 * s, 0); c.transform(1, 0, g * 0.34 * q.side, 1, g * 0.34 * q.side * 0, 0); put(c, clothArt(t.i), 0, 0, { sy: 1 - g * 0.05 }); c.restore();
    const wob = (going ? Math.sin(tick * 0.5) * 1.2 : 0) + (t.huff > 60 ? Math.sin(tick * 1.2) * 1.6 : 0);
    put(c, stand(t.no), -14 * s, -47 + Math.abs(wob)); put(c, tableProp(t.who), -33 * s, -49 + Math.abs(wob) * 0.6); if (t.bread) put(c, loafEaten(Math.min(3, (q.t - t.bread) / 70 | 0)), -35 * s, -53);
    /* knife and fork, held up, for as long as it takes; and then a spoon */
    const y0 = hy + 30 + (D.low || 0) * 0.6;
    if (t.eating && t.guest) {
      const u = (t.ate % 36) / 36, dip = u < 0.35 ? ease.inOut(u / 0.35) : u < 0.55 ? 1 : ease.inOut(1 - (u - 0.55) / 0.45), x0 = hx - 12 * s, mx = hx - 9 * s, my = hy + 3 + (D.low || 0), P1 = t.guest, dx = (P1.cx - o.x) - 0, dy = P1.y - F + 5;
      const X1 = lerp(mx, clamp(dx + 6 * s, -20, 26), dip), Y1 = lerp(my, Math.max(dy - 6, -76), dip); line(c, [[X1, Y1], [X1 - 11 * s, Y1 + 4 + dip * 6]], 3.4, 'ink'); line(c, [[X1, Y1], [X1 - 11 * s, Y1 + 4 + dip * 6]], 1.6, 'pearl'); dot(c, X1 - 12 * s, Y1 + 5 + dip * 6, 3.4, PAL.ink); dot(c, X1 - 12 * s, Y1 + 5 + dip * 6, 2.2, t.dish === 'SOUP' && dip < 0.9 ? PAL.crimson : PAL.pearl); reach(c, x0, y0, X1, Y1, D.sleeve, 7, s);
    } else if (!going) {
      const tap = mood === 'bored' ? Math.max(0, Math.sin(tick * 0.4)) * 4 : want ? Math.abs(Math.sin(tick * 0.16)) * 5 : 0, up = want ? 1 : 0;
      for (const e of [-1, 1]) { const X1 = hx + e * 25, Y1 = -58 - up * (e > 0 ? tap : 5 - tap); if (want && mood !== 'bored') { line(c, [[X1, Y1 + 3], [X1, Y1 - 20]], 3.2, 'ink'); line(c, [[X1, Y1 + 3], [X1, Y1 - 20]], 1.5, 'pearl'); if (e * s < 0) for (const z of [-2.6, 0, 2.6]) line(c, [[X1 + z, Y1 - 17], [X1 + z, Y1 - 25]], 1.4, 'ink'); else { c.fillStyle = PAL.pearl; c.strokeStyle = PAL.ink; c.lineWidth = 1; c.beginPath(); c.moveTo(X1 - 1.6, Y1 - 14); c.lineTo(X1 - 1.6, Y1 - 29); c.quadraticCurveTo(X1 + 4, Y1 - 25, X1 + 2, Y1 - 14); c.closePath(); c.fill(); c.stroke(); } } reach(c, hx + e * 15, y0, X1, Y1, D.sleeve, 7, e); }
    } else for (const e of [-1, 1]) { const X1 = hx + e * (8 + Math.sin(tick * 0.2 + e) * 2), Y1 = hy - 33 + (D.low || 0); reach(c, hx + e * 20, y0, X1, Y1, D.sleeve, 7, e); }          // hats are held on to
    if (want && t.want.t > 60 * 12) { c.save(); c.globalAlpha = clamp((t.want.t - 720) / 300, 0, 0.9); put(c, web(), (hx + 26 * s), hy + 24, { sx: s }); c.restore(); }
    c.restore();
  };
  const web = () => kept('web', -4, -26, 34, 60, (k, c) => { c.strokeStyle = 'rgba(253,249,239,0.95)'; c.lineWidth = 1.1; c.beginPath(); for (const [x, y] of [[26, -18], [28, 2], [22, 20], [6, 30]]) { c.moveTo(-2, -4); c.lineTo(x, y); } for (const q of [0.35, 0.62, 0.9]) { c.moveTo(-2 + 28 * q, -4 - 14 * q); c.quadraticCurveTo(22 * q, 0, -2 + 30 * q, -4 + 6 * q); c.quadraticCurveTo(18 * q, 6 * q, -2 + 24 * q, -4 + 24 * q); c.quadraticCurveTo(8 * q, 16 * q, -2 + 8 * q, -4 + 34 * q); } c.stroke(); k.solid(P.circle(16, 9, 2.3), 'ink'); }, { card: 0 });
  const loafEaten = n => kept('loaf/' + n, -17, -14, 34, 15, k => { if (n > 2) { for (const [x, y] of [[-6, -1], [-1, 0], [4, -1.4], [8, 0]]) k.solid(P.circle(x, y, 1.1), 'honey'); return; } const w = [15, 9, 2][n]; k.shape(`M-15 0Q-17 -11 -7 -11.6H${w - 8}Q${w} -11 ${w - 3} -7Q${w - 7} -5 ${w - 3} -3L${w} 0Z`, { tint: 'honey', tone: 'b', gap: 1.6, hw: 0.9, w: 1.3 }); }, { card: 1 });
  A.chair = (c, x, y, tall) => put(c, kept('chair/' + (tall || 0), -26, -112 - (tall || 0), 52, 114 + (tall || 0), k => { const h = 104 + (tall || 0); k.shape(`M-20 0L-18 ${-h + 8}Q0 ${-h - 8} 18 ${-h + 8}L20 0H15L14 -44H-14L-15 0Z`, { tint: 'umber', tone: 'r', gap: 1.8, hw: 0.9, w: 1.5 }); k.shape(P.oval(0, -h + 34, 11, 21), { tint: 'wine', tone: 'round', gap: 1.8, hw: 0.8, w: 1.2 }); }, { card: 1.2, seed: 580 }), x, y);

  /* Table six is laid for two. One of the chairs has had cushions put on it. Nobody has sat there for some time. */
  function nobody(r, q, t) {
    const c = r.c, o = spot(q, t.b), s = q.turning ? clamp(Math.cos(q.phi) * 3.2, -1, 1) : q.side; c.save(); c.translate(o.x, o.y); c.scale(o.k, o.k);
    put(c, kept('chair/his', -24, -146, 48, 148, k => { k.shape('M-17 0L-19 -136Q-19 -142 -14 -142Q0 -146 14 -142Q19 -142 19 -136L17 0H12L13 -44H-13L-12 0Z', { tint: 'umber', tone: 'r', gap: 1.8, hw: 0.9, w: 1.6 }); k.shape('M-13 -56L-14 -132Q0 -138 14 -132L13 -56Z', { tint: 'wine', tone: 'round', gap: 1.8, hw: 0.8, w: 1.2 }); for (const y of [-116, -96, -76]) k.solid(P.circle(0, y, 1.6), 'honey'); }, { card: 1.3 }), 35 * s, 0, { sx: s });
    put(c, kept('chair/hers', -22, -100, 44, 102, k => { k.shape('M-14 0L-16 -88Q0 -98 16 -88L14 0H10L11 -44H-11L-10 0Z', { tint: 'umber', tone: 'r', gap: 1.8, hw: 0.9, w: 1.5 }); k.shape('M-11 -54L-12 -84Q0 -91 12 -84L11 -54Z', { tint: 'wine', tone: 'round', gap: 1.7, hw: 0.8, w: 1.1 }); k.shape(P.rect(-14, -58, 28, 7, 3), { tint: 'sap', tone: 'b', gap: 1.3, hw: 0.7, w: 1.1 }); k.shape(P.rect(-13, -65, 26, 7, 3), { tint: 'rose', tone: 'b', gap: 1.3, hw: 0.7, w: 1.1 }); }, { card: 1.3 }), -18 * s, 0, { sx: s });
    c.save(); c.translate(8 * s, 0); put(c, clothArt(4), 0, 0); c.restore();
    /* a string from one chair to the other, and a card on it */
    line(c, [[-18 * s, -91], [24 * s, -133], [35 * s, -141]], 1.5, 'ink'); put(c, kept('reserved', -29, -4, 58, 24, k => { k.line('M-16 0L0 -3L16 0', 1); k.shape(P.rect(-27, 0, 54, 17, 1), { tint: 'card', tone: 'b', dark: 0.5, gap: 1.8, hw: 0.6, w: 1.4 }); k.text('RESERVED', 0, 13.4, 14, { font: 'gothic', color: 'crimson' }); }, { card: 1.2 }), 24 * s, -133, { turn: Math.sin(r.t * 0.021) * 0.03 });
    for (const x of [-24, 40]) put(c, kept('swan', -9, -17, 18, 18, k => { k.shape('M-7 0Q-9 -7 -2 -7Q4 -6 4 -11Q4 -16 0 -15L-3 -13Q1 -19 6 -14Q9 -8 6 0Z', { tint: 'card', tone: 'b', gap: 1.5, hw: 0.7, w: 1.1 }); k.line('M-6 -2Q-1 -5 4 -3', 0.8); }, { card: 1 }), x * s, -48, { sx: x < 0 ? s : -s, sy: 1 });
    put(c, stand(t.no), 27 * s, -47); candle(c, 6 * s, -49, r.t, t.lit); c.restore();
  }
  /* When the gas goes down there is still the cooker, and whatever somebody has lit. */
  A.roomLight = (r, q) => {
    const o = [], l = r.d.light; if (l.dark < 0.02 || r.d.gag || r.d.marksAt) return null; for (const s of q.signs) o.push({ x: q.X(s.b), y: 246, r: 62, k: 0.62 }); o.push({ x: q.X(N.HOT), y: 356, r: 92, k: 0.8, tint: 'rgba(255,150,80,A)' }, { x: q.X(N.DOOR), y: 372, r: 64, k: 0.6 });
    for (const t of q.tables) if (t.who === 'nobody') o.push({ x: q.X(t.b + 8), y: 318, r: t.lit ? 150 : 96, k: t.lit ? 1 : 0.7, tint: t.lit ? 'rgba(255,190,96,A)' : undefined }); for (const t of q.tables) if (t.want) o.push({ x: q.X(t.b + 8), y: 127, r: 76, k: 0.95 }); return o;
  };
  function candle(c, x, y, t, lit) { put(c, kept('stub', -8, -20, 16, 22, k => { k.shape('M-6 1Q0 -2 6 1Q0 4 -6 1Z', { tint: 'honey', w: 0.9 }); k.shape('M-3 0V-13H3V0Z', { tint: 'card', tone: 'r', gap: 1.3, hw: 0.7, w: 1.1 }); k.line('M0 -13V-16.4', 1.1); }, { card: 0.9 }), x, y); if (lit) flame(c, x, y - 16, 0.55, t, 0); }
  /* A flame, leaning if it has to. */
  function flame(c, x, y, s, t, lean) {
    c.save(); c.translate(x, y); c.scale(s, s * (1 + Math.sin(t * 0.31) * 0.05)); c.transform(1, 0, lean * -0.9, 1, 0, 0); c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, -9, 1, 0, -9, 26); g.addColorStop(0, 'rgba(255,206,110,0.55)'); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.fillRect(-28, -36, 56, 54); c.restore();
    put(c, kept('flame', -11, -30, 22, 32, k => { k.shape('M0 -28Q11 -12 8 -5Q5 1 0 1Q-5 1 -8 -5Q-11 -12 0 -28Z', { tint: 'crimson', tone: 't', dark: 0.3, gap: 1.6, hw: 0.7, w: 1.5 }); k.shape('M0 -19Q6 -9 5 -4.6Q3 0 0 0Q-3 0 -5 -4.6Q-6 -9 0 -19Z', { tint: 'straw', w: 0.8 }); k.solid('M0 -9Q2.6 -5 0 -1Q-2.6 -5 0 -9Z', 'card'); }, { card: 1 }), 0, 0, { sx: 1 + Math.sin(t * 0.47) * 0.06 }); c.restore();
  }
  A.flame = flame;

  /* ---- what they want ----
     A picture of it, the name of it, and how much of it is left to come. */
  const bubble = () => kept('bubble', -50, -46, 100, 92, k => { k.shape('M-46 -30Q-48 -42 -36 -42H36Q48 -42 46 -30V30Q48 42 36 42H-36Q-48 42 -46 30Z', { tint: 'card', tone: 'br', dark: 0.35, gap: 2.2, hw: 0.6, w: 2.2 }); k.line('M-42 -29Q-43 -38 -34 -38H34Q43 -38 42 -29V29Q43 38 34 38H-34Q-43 38 -42 29Z', 0.8, { even: true }); }, { card: 2, seed: 590 });
  const bead = i => kept('bead/' + i, -8, -8, 16, 16, k => k.shape(P.oval(0, 0, [6.4, 4.6, 3.2][i], [5.4, 4, 2.8][i]), { tint: 'card', w: 1.5 }), { card: 1, seed: 595 });
  function wants(r, q, t) {
    const c = r.c, x = q.X(t.b + 8), hx = q.X(t.b + (t.who === 'nobody' ? 10 : N.BESIDE)), T = t.want ? t.want.t : 99, up = t.want ? ease.back(clamp(T / 16, 0, 1)) : 1 - clamp((100 - t.glad) / 10, 0, 1), y = 127; if (up <= 0.01) return;
    const nag = t.want && T > 60 * 9 ? Math.sin(r.t * 0.35) * 0.02 * (Math.sin(r.t * 0.02) > 0.4 ? 1 : 0) : 0, eating = t.want && t.eating;
    if (t.want) for (let i = 0; i < 3; i++) put(c, bead(i), lerp(x, hx, 0.3 + i * 0.3), [181, 196, 208][i] + Math.sin(r.t * 0.05 + i) * 1.2, { sx: up, sy: up });
    c.save(); c.translate(x + (t.huff > 40 ? Math.sin(r.t * 1.3) * 3 * (t.huff - 40) / 40 : 0), y + Math.sin(r.t * 0.04 + t.seed) * 1.2); c.rotate(nag); c.scale(up * (eating ? 1.03 : 1), up); put(c, bubble(), 0, 0);
    const word = t.want ? t.want.word : t.dish; if (word) { picture(c, word, 0, word === 'CANDLE' ? 10 : 6, 0.88, t.want ? 1 - t.ate / q.need : 0); words(c, r.d.printed(word), 0, 37.6, 24, 82); }
    if (t.want && T > 60 * 12) { c.globalAlpha = clamp((T - 720) / 300, 0, 0.8); put(c, web(), 48, -40, { sx: -1 }); }
    c.restore();
  }
  /* Whose turn, and where. A hand with a cuff, because arrows are for archers. */
  const finger = who => kept('finger/' + who, -13, -48, 26, 50, k => { k.shape('M-10 -46H10L9 -31H-9Z', { tint: G.props.SHADE[who], tone: 'b', gap: 1.5, hw: 0.9, w: 1.6 }); k.shape('M-8 -31H8V-27H-8Z', { tint: 'card', w: 1.1 }); k.shape('M-7.4 -27H7.4Q9.6 -18 7 -13.4Q4.6 -11 2.8 -13V-2Q2.4 1 0 1Q-2.4 1 -2.8 -2V-14Q-8.6 -14 -7.4 -27Z', { tint: 'flesh', tone: 'r', gap: 1.5, hw: 0.7, w: 1.5 }); k.line('M2.8 -13V-20M6 -14Q4 -17 4.6 -20', 0.9); }, { card: 1.6, seed: 600 });
  const TABLE1 = N.TABLES[0];
  A.above = (r, q) => {
    const c = r.c; if (q.turning) { A.hat(r, q); A.bell(r, q); return; }
    if (q.door.wedgeT > 0) { const u = 1 - (q.door.wedgeT - r.a) / 40; put(c, loaf(), lerp(q.X(N.DOOR) - 15 * q.side, q.X(TABLE1 - 35), u), lerp(F, F - 53, u) - Math.sin(u * Math.PI) * 92, { turn: u * TAU * 1 }); }
    A.wind(r, q); for (const t of q.tables) if (t.want || t.glad > 0) wants(r, q, t);
    for (const w of ['edie', 'gus']) { const p = q.point[w]; if (p) put(c, finger(w), p.x, p.y - 5 - Math.abs(Math.sin(r.t * 0.085)) * 9); }
    A.hat(r, q); A.bell(r, q);
  };

  /* ---- the draught: the window goes, and then it comes along at the height of a tablecloth ---- */
  A.wind = (r, q) => {
    const g = q.gust, c = r.c; if (!g.on || q.turning) return; const s = q.side, x0 = q.X(WIN), t = r.t, u = ease.out(clamp(g.t / 9, 0, 1)) * (g.b < 500 ? clamp((g.b - 408) / 92, 0, 1) : 1), flap = Math.sin(t * 0.5) * 3;
    c.save(); c.translate(x0, 0); c.scale(s, 1); c.fillStyle = PAL.night; c.fillRect(-11, 182, 22, 70); c.fillStyle = PAL.straw; c.beginPath(); c.arc(4, 197, 4, 0, TAU); c.fill();
    for (const e of [-1, 1]) { c.save(); c.translate(e * 12, 182); c.scale(1 - 0.75 * u + Math.sin(t * 0.8 + e) * 0.04 * u, 1); c.fillStyle = '#a9c4cb'; c.strokeStyle = PAL.ink; c.lineWidth = 1.4; c.fillRect(e < 0 ? 0 : -11, 0, 11, 70); c.strokeRect(e < 0 ? 0 : -11, 0, 11, 70); c.restore(); }
    const len = 44 * u; c.beginPath(); c.moveTo(6, 180); c.bezierCurveTo(-6 - len * 0.4, 184 + flap, -len, 180 - flap, -14 - len, 196 + flap); c.lineTo(-10 - len * 0.9, 214 - flap); c.bezierCurveTo(-len * 0.7, 226 + flap, -8, 214, 8, 250); c.closePath(); c.fillStyle = PAL.card; c.fill(); c.lineWidth = 1.5; c.strokeStyle = PAL.ink; c.stroke(); c.lineWidth = 0.8; c.beginPath(); c.moveTo(4, 194); c.bezierCurveTo(-10, 200, -len * 0.7, 194 + flap, -10 - len * 0.9, 204); c.stroke(); c.restore();
    if (g.t < g.warn - 10) return;
    c.save(); c.translate(q.X(g.b), 0); c.scale(-s, 1); c.lineCap = 'round'; c.lineJoin = 'round';                     // it leads with the curl
    for (let i = 0; i < 4; i++) {
      const x = -i * 21 + Math.sin(t * 0.2 + i) * 4, y = 414 - i * 17 + Math.sin(t * 0.16 + i * 2) * 3, L = 62 - i * 5; c.globalAlpha = clamp((g.b - 404) / 40, 0, 1) * (0.95 - i * 0.12);
      for (const [w, col] of [[6.4, PAL.card], [3.6, PAL.sky], [1.3, PAL.ink]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x - L, y + 5); c.bezierCurveTo(x - L * 0.6, y - 8, x - L * 0.3, y + 8, x, y - 1); c.bezierCurveTo(x + 13, y - 9, x + 6, y - 20, x - 2, y - 14); c.bezierCurveTo(x - 6, y - 10, x - 1, y - 7, x + 2, y - 10); c.stroke(); }
    }
    c.restore();
  };

  /* ---- who is cook ----
     It is the hat that makes the cook. It does not mind who. */
  const toque = () => kept('toque', -22, -34, 44, 36, k => { k.shape('M-11 -9Q-22 -12 -19 -22Q-17 -31 -7 -28Q-2 -36 6 -29Q17 -32 19 -22Q21 -12 11 -9Z', { tint: 'card', tone: 'b', gap: 1.8, hw: 0.8, w: 1.7 }); k.line('M-7 -11Q-10 -17 -8 -23M0 -11V-22M7 -11Q10 -16 8 -22', 0.9); k.shape('M-11 -11Q0 -8 11 -11L10.4 0Q0 2.4 -10.4 0Z', { tint: 'card', tone: 'r', gap: 1.6, hw: 0.7, w: 1.5 }); }, { seed: 610, card: 1.6 });
  const crown = (r, id) => {
    const p = r.world[id], at = G.people.at[id], j = r.puppet(id).j, o = r.pos(p), e = id === 'edie', hip = e ? at.hip : -2, nx = e ? 0.6 : 0; let x = 0.5, y = e ? -20.6 : -29.6;
    const spin = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    [x, y] = spin(x, y, j.nod); x += nx; y += at.neck - hip; [x, y] = spin(x, y, j.tip); return { x: o.x + x * p.face, y: o.y + y + hip + j.bob, a: (j.nod + j.tip) * p.face, k: e ? 0.82 : 1, f: p.face };
  };
  A.hat = (r, q) => {
    const c = r.c, h = q.hat, len = h.slow ? 74 : 44, u = clamp(h.t / len, 0, 1), to = q.cook && !r.world[q.cook].shape && !r.world[q.cook].guise ? crown(r, q.cook) : null, from = h.from === 'up' ? { x: to ? to.x : 480, y: 20, a: 0, k: 1, f: 1 } : h.from && !r.world[h.from].guise ? crown(r, h.from) : null;
    if (h.t < 60 + len && from && u < 1) { const g = to || { x: 480, y: 10, a: 0, k: 1, f: 1 }, z = h.from === 'up' ? ease.bounce ? ease.bounce(u) : u : ease.inOut(u); put(c, toque(), lerp(from.x, g.x, z), lerp(from.y, g.y, z) - (h.from === 'up' ? 0 : Math.sin(u * Math.PI) * 74), { turn: h.from === 'up' ? Math.sin(u * 9) * 0.2 * (1 - u) : u * TAU * (g.x > from.x ? 1 : -1), sx: lerp(from.k, g.k, z), sy: lerp(from.k, g.k, z) }); }
    else if (to) { const land = h.t < len + 14 ? Math.sin((h.t - len) / 14 * Math.PI) * 0.16 : 0, hop = h.hop > 0 ? Math.abs(Math.sin(h.hop / 11 * Math.PI)) * h.hop * 0.75 : 0; put(c, toque(), to.x, to.y - hop, { turn: to.a, sx: to.k * (1 + land), sy: to.k * (1 - land) }); }
    /* and the other one gets the napkin */
    const m = q.cook && r.world[q.cook].mate; if (!m || m.shape || m.guise || m.away || q.turning) return; const o = r.pos(m), hand = r.puppet(m.id).hand({ cx: o.x, feet: o.y, face: m.face }), k = m.id === 'edie' ? 0.62 : 1;
    put(c, kept('napkin', -8, -3, 16, 26, k2 => { k2.shape('M-6 -1Q0 -3 6 -1L7 19Q3 16 0 20Q-4 17 -7 20Z', { tint: 'card', tone: 'r', gap: 1.6, hw: 0.7, w: 1.3 }); k2.line('M-6.4 13Q0 11 6.6 13', 1.4, { color: 'crimson' }); }, { seed: 611, card: 1.1 }), hand.x - m.face * 3 * k, hand.y - 13 * k, { sx: k, sy: k, turn: clamp(-m.vx * 0.06, -0.3, 0.3) });
  };

  /* ---- the bell ---- */
  A.bell = (r, q) => {
    const h = q.hand; if (!h.how) return; const c = r.c, t = h.t + r.a, hush = h.how === 'hush', y = hush ? lerp(-70, 128, ease.inOut(clamp(t / 34, 0, 1))) - 200 * ease.inOut(clamp((t - 112) / 36, 0, 1)) : lerp(-70, 128, ease.back(clamp(t / 13, 0, 1))) - 200 * ease.in(clamp((t - 50) / 14, 0, 1));
    const a = hush ? -0.62 * ease.inOut(clamp((t - 38) / 14, 0, 1)) * (1 - ease.inOut(clamp((t - 84) / 24, 0, 1))) : t > 13 && t < 50 ? Math.sin((t - 13) * 0.46) * 0.62 : 0;
    c.save(); c.translate(480, y); c.strokeStyle = PAL.ink; c.save(); c.rotate(a);
    put(c, kept('bell', -26, -4, 52, 62, k => { k.shape('M-3.4 -2H3.4V14H-3.4Z', { tint: 'umber', w: 1.3 }); k.shape(P.oval(0, 51, 5, 5), { tint: 'iron', w: 1.3 }); k.shape('M-6 13H6Q8 30 15 40Q21 45 22 49H-22Q-21 45 -15 40Q-8 30 -6 13Z', { tint: 'honey', tone: 'column', gap: 1.8, hw: 1, w: 1.9 }); k.line('M-14 40Q0 44 14 40', 1.2); k.line('M-5 20Q-8 32 -11 37', 2.2, { color: 'card' }); }, { seed: 620 }), 0, 0);
    put(c, kept('bellhand', -20, -74, 40, 86, k => { k.shape('M-13 -72H13L15 -26H-15Z', { tint: 'ink', tone: 'r', gap: 1.8, hw: 1, w: 1.6 }); k.shape('M-16 -30H16L15 -17H-15Z', { tint: 'card', tone: 'b', gap: 1.5, hw: 0.7, w: 1.5 }); k.shape(P.circle(9, -23.6, 2.2), { tint: 'crimson', w: 0.9 }); k.shape('M-11 -17H11Q15 -8 10 0Q12 8 4 9H-6Q-13 8 -11 0Q-15 -8 -11 -17Z', { tint: 'flesh', tone: 'r', gap: 1.7, hw: 0.7, w: 1.6 }); k.line('M-10 -4Q-2 -7 4 -3M-10 2Q-2 0 3 3', 1.1); }, { seed: 621 }), 0, 0);
    c.restore(); if (!hush && t > 15 && t < 50) { c.lineWidth = 2.2; c.lineCap = 'round'; for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { const b = 0.35 + i * 0.32, z = 40 + ((t * 1.4 + i * 5) % 12); c.beginPath(); c.moveTo(e * Math.cos(b) * z, 30 + Math.sin(b) * z * 0.8); c.lineTo(e * Math.cos(b) * (z + 9), 30 + Math.sin(b) * (z + 9) * 0.8); c.stroke(); } } c.restore();
  };

  /* ---- round the back ----
     There is a man. He has other things on. */
  const EXTRAS = {
    sandwich: k => { k.shape('M-9 3L-8 -4Q0 -8 9 -3L8 4Z', { tint: 'sand', tone: 'b', gap: 1.4, hw: 0.7, w: 1.2 }); k.line('M-9 0Q0 -3 9 0.6', 1.6, { color: 'sap' }); k.line('M-9 1.6Q0 -1 9 2', 1.1, { color: 'crimson' }); },
    tea: k => { k.shape('M-6 -7H6L5 3Q0 5 -5 3Z', { tint: 'card', tone: 'r', gap: 1.4, hw: 0.7, w: 1.2 }); k.line(P.arc(6.4, -2.4, 3, -0.25, 0.25), 1.6); k.shape(P.oval(0, 5, 9, 2), { tint: 'card', w: 1.1 }); k.line('M-2 -10Q-4 -13 -2 -16M2 -10Q4 -13 2 -16', 1.1); },
    paper: k => { k.shape('M-13 -15L0 -13L13 -15V9L0 11L-13 9Z', { tint: 'shade', tone: 'r', gap: 1.8, hw: 0.6, w: 1.2 }); k.line('M0 -13V11', 0.9); k.text('SOUP', -6.6, -6, 5.6, { font: 'fat' }); for (let i = 0; i < 5; i++) { k.line(`M-11 ${-3 + i * 2.6}H-2.4`, 0.6); k.line(`M2.4 ${-10 + i * 3.4}H11`, 0.6); } },
    cat: k => { k.shape('M-9 6Q-12 -6 0 -7Q11 -6 9 6Q0 9 -9 6Z', { tint: 'iron', tone: 'b', gap: 1.5, hw: 0.8, w: 1.3 }); k.shape('M-8 -5L-8 -15L-3 -11H3L8 -15V-5Q0 1 -8 -5Z', { tint: 'iron', w: 1.3 }); for (const x of [-3, 3]) k.solid(P.oval(x, -7, 1.5, 1.9), 'straw'); k.line('M9 4Q17 2 14 -8', 3); },
    mop: k => { k.line('M0 34V-30', 2.6, { even: true, color: 'umber' }); k.shape('M-6 -28Q-12 -40 -8 -46Q0 -52 8 -46Q12 -38 6 -28Q0 -32 -6 -28Z', { tint: 'card', tone: 'b', gap: 1.6, hw: 0.8, w: 1.2 }); k.line('M-4 -30V-44M0 -31V-47M4 -30V-44', 0.8); },
    nap: k => { k.text('Z', 0, 0, 12, { font: 'fat' }); k.text('z', 9, -9, 9, { font: 'fat' }); },
  };
  const DOING = ['sandwich', 'tea', 'paper', 'cat', 'mop', 'nap'];
  A.hand = (r, q) => {
    const c = r.c, t = r.t, a = q.phi * 3 * 1, what = DOING[(q.peek - 1) % DOING.length], x = 196, nap = what === 'nap', mop = what === 'mop', cx = x + 50, cy = F - 62, hx = cx + Math.cos(a) * 22, hy = cy + Math.sin(a) * 22, step = mop ? Math.sin(t * 0.14) * 7 : 0, bob = nap ? 6 : mop ? Math.abs(Math.sin(t * 0.14)) * -3 : Math.sin(a) * 1.6;
    put(c, kept('winch', -34, -70, 68, 72, k => { k.shape('M-22 0L-6 -62H6L22 0H14L0 -48L-14 0Z', { tint: 'umber', tone: 'r', gap: 1.8, hw: 0.9, w: 1.6 }); k.line('M-14 -20H14', 3, { even: true }); }, { seed: 630 }), cx, F);
    put(c, kept('wheel', -30, -30, 60, 60, k => { k.line(P.circle(0, 0, 25), 5, { even: true }); k.line(P.circle(0, 0, 25), 2.4, { even: true, color: 'slate' }); for (let i = 0; i < 4; i++) k.line(P.open([0, 0], [Math.cos(i * TAU / 4) * 24, Math.sin(i * TAU / 4) * 24]), 3, { even: true }); k.shape(P.circle(0, 0, 5), { tint: 'honey', w: 1.3 }); }, { seed: 631 }), cx, cy, { turn: a });
    c.save(); c.translate(x + step, F);
    put(c, kept('crew', -26, -74, 52, 76, k => { k.shape('M-12 0V-34H12V0H3L0 -24L-3 0Z', { tint: 'slate', tone: 'r', gap: 1.9, hw: 0.9, w: 1.5 }); k.shape('M-17 1Q-17 -5 -10 -5H-2V1ZM2 1V-5H10Q17 -5 17 1Z', { tint: 'umber', w: 1.1 }); k.shape('M-14 -32Q-17 -66 -6 -70H7Q17 -66 14 -32Z', { tint: 'card', tone: 'r', gap: 1.9, hw: 0.8, w: 1.5 }); for (const s2 of [-7, 7]) k.line(`M${s2} -69V-33`, 3.4, { even: true, color: 'crimson' }); }, { seed: 632 }), 0, bob * 0.3);
    c.save(); c.translate(1, -70 + bob); c.rotate(nap ? 0.42 : Math.sin(a) * 0.04); put(c, kept('crewhead', -20, -36, 42, 40, k => { k.shape('M-11 -11Q-12 -26 0 -27Q13 -26 12 -11Q11 2 0 3Q-10 2 -11 -11Z', { tint: 'flesh', tone: 'l', gap: 1.8, hw: 0.7, w: 1.4 }); k.shape('M10 -12Q18 -11 16 -6Q13 -4 9 -6Z', { tint: 'blush', w: 1.1 }); k.shape('M-14 -19Q-13 -32 1 -32Q14 -31 13 -20L20 -17Q17 -14 8 -17Q-4 -19 -14 -19Z', { tint: 'sap', tone: 'b', gap: 1.5, hw: 0.8, w: 1.4 }); k.line('M-2 -1Q4 1 8 -1', 1.3); }, { seed: 633 }), 0, 0); c.lineCap = 'round'; c.strokeStyle = PAL.ink; c.lineWidth = 1.5; if (nap || (t % 120) < 6) { c.beginPath(); c.arc(5, -10, 2.4, 0.1, Math.PI - 0.1); c.stroke(); } else dot(c, 6, -11, 1.8, PAL.ink); c.restore();
    c.restore(); reach(c, x + 8 + step, F - 60 + bob, hx, hy, 'card', 7, 1); dot(c, hx, hy, 3, PAL.umber);
    const lift = what === 'sandwich' || what === 'tea' ? 0.5 + 0.5 * Math.sin(t * 0.09) : 0, ox = x + step + (what === 'paper' ? -20 : what === 'cat' ? -20 : mop ? -22 : lerp(-24, 4, lift)), oy = F + (what === 'paper' ? -58 : what === 'cat' ? -46 : mop ? -40 : lerp(-44, -72, lift));
    if (!nap) { reach(c, x - 9 + step, F - 60 + bob, ox + (mop ? 2 : 0), oy + 3, 'card', 7, -1); put(c, kept('extra/' + what, -20, -54, 40, 92, EXTRAS[what], { seed: 640 + what.length, card: 1 }), ox, oy, { turn: mop ? Math.sin(t * 0.14) * 0.16 : 0 }); }
    else for (let i = 0; i < 2; i++) { const u = (t * 0.012 + i * 0.5) % 1; put(c, kept('extra/nap', -20, -54, 40, 92, EXTRAS.nap, { seed: 644, card: 1 }), x + 14 + u * 16, F - 104 - u * 40, { alpha: 1 - u, sx: 0.6 + u * 0.7, sy: 0.6 + u * 0.7 }); }
  };
  /* What the far ends of the disc are for. They come past in front, too close, once. */
  A.passing = (r, q) => {
    if (!q.turning) return; const c = r.c;
    for (const b of [84, 876]) { const o = spot(q, b); if (o.z <= 0) continue; put(c, b > 480 ? kept('palm', -58, -190, 116, 192, k => { k.shape('M-20 0L-25 -44H25L20 0Z', { tint: 'sienna', tone: 'column', gap: 2, hw: 1, w: 1.9 }); k.shape('M-28 -44H28V-54H-28Z', { tint: 'sienna', tone: 'b', gap: 1.6, hw: 0.9, w: 1.6 }); k.line('M0 -54Q-5 -90 1 -124', 8, { even: true }); k.line('M0 -54Q-5 -90 1 -124', 4.6, { even: true, color: 'umber' }); for (const [x, y, f] of [[-54, -112, -160], [-44, -152, -182], [-10, -184, -178], [40, -160, -186], [55, -118, -166], [30, -100, -140], [-28, -98, -138]]) { const mx = x * 0.5, my = f; k.shape(`M1 -124Q${mx} ${my} ${x} ${y}Q${mx + 3} ${my + 22} 1 -118Z`, { tint: 'bottle', tone: 'b', gap: 1.8, hw: 0.9, w: 1.6 }); k.line(`M1 -122Q${mx} ${my + 9} ${x * 0.94} ${y - 1}`, 0.9, { color: 'sap' }); } }, { seed: 650 }) : kept('hatstand', -48, -190, 96, 192, k => { k.line('M0 0V-176', 7, { even: true }); k.line('M0 0V-176', 4, { even: true, color: 'umber' }); k.line('M-24 0Q-4 -8 0 -24M24 0Q4 -8 0 -24', 4, { even: true }); k.shape('M4 -150Q34 -150 34 -118L38 -52Q20 -44 2 -52Z', { tint: 'iron', tone: 'r', gap: 2, hw: 1, w: 1.7 }); k.shape('M-4 -146Q-32 -146 -32 -116L-34 -70Q-18 -62 -4 -70Z', { tint: 'wine', tone: 'l', gap: 2, hw: 1, w: 1.7 }); k.shape('M-40 -152Q-28 -162 -14 -152Q-14 -168 -27 -169Q-40 -168 -40 -152Z', { tint: 'night', w: 1.5 }); k.shape('M14 -156H42V-151H14ZM19 -156V-178H37V-156Z', { tint: 'ink', w: 1.4 }); k.shape(P.circle(0, -180, 6), { tint: 'honey', w: 1.3 }); }, { seed: 651 }), o.x, F + 10, { sx: o.k, sy: o.k, turn: Math.sin(r.t * 0.2) * 0.02 }); }
  };

  /* Behind the restaurant there is a wall, and it is not decorated. */
  /* Both walls are papered before anybody sits down, or the stage stops for breath halfway round. */
  G.SETS.restaurant = { cloth: () => wall(1) && wall(-1) && X4.cloth('behind', (k, c) => {
    k.shape(P.rect(86, 30, 788, 400), { tint: '#8a5a48', tone: 'b', dark: 0.5, gap: 3, hw: 0.8, w: 0, blots: 30 }); for (let y = 40, q = 0; y < 430; y += 13, q++) { k.line(`M88 ${y}H872`, 0.9, { even: true, alpha: 0.7 }); for (let x = 88 + (q % 2) * 14; x < 872; x += 28) k.line(`M${x} ${y}V${y + 13}`, 0.9, { even: true, alpha: 0.7 }); }
    { const g = c.createLinearGradient(0, 40, 0, 424); g.addColorStop(0, 'rgba(20,12,16,0.62)'); g.addColorStop(1, 'rgba(20,12,16,0.18)'); c.fillStyle = g; c.fillRect(80, 30, 800, 400); }
    for (const [x, y] of [[326, 250], [352, 214], [640, 262], [668, 196]]) { k.line(`M${x} 34V${y}`, 2.6, { even: true, color: 'sand' }); k.shape(`M${x - 5} ${y}H${x + 5}L${x + 12} ${y + 14}Q${x + 14} ${y + 40} ${x} ${y + 42}Q${x - 14} ${y + 40} ${x - 12} ${y + 14}Z`, { tint: 'sand', tone: 'round', gap: 1.9, hw: 0.9, w: 1.5 }); }
    const note = (x, y, w, h, lines, tint) => { k.shape(P.rect(x - w / 2, y, w, h, 2), { tint: 'card', tone: 'br', dark: 0.4, gap: 2.2, hw: 0.6, w: 1.4 }); lines.forEach((t, i) => k.text(t, x, y + 17 + i * 17, 16, { font: 'gothic', color: i ? 'ink' : tint || 'crimson' })); };
    note(196, 250, 104, 58, ['THIS WAY ROUND', 'NOT TOO FAST', 'NOT TOO CROSS']); note(752, 212, 112, 42, ['SILENCE', 'SOUP IN PROGRESS']);
    /* yesterday's */
    for (const [x, y] of [[712, 424], [760, 424], [736, 380]]) { k.shape(`M${x - 21} ${y}Q${x - 27} ${y - 22} ${x - 21} ${y - 44}H${x + 21}Q${x + 27} ${y - 22} ${x + 21} ${y}Z`, { tint: 'umber', tone: 'column', gap: 1.9, hw: 1, w: 1.7 }); for (const q of [9, 35]) k.line(`M${x - 24} ${y - q}Q${x} ${y - q + 3} ${x + 24} ${y - q}`, 2.4, { even: true, color: 'iron' }); k.text('SOUP', x, y - 18, 13, { font: 'fat', color: 'sand' }); } k.text('MON', 712, 401, 8, { font: 'gothic', color: 'sand' });
    k.at(818, 424, () => { k.shape('M-13 0Q-18 -20 -6 -24Q8 -24 11 -8L12 0Z', { tint: 'ink', w: 1.4 }); k.shape('M-14 -20L-16 -36L-9 -31H-2L5 -36L3 -20Q-5 -14 -14 -20Z', { tint: 'ink', w: 1.3 }); for (const x of [-9, -2]) k.solid(P.oval(x, -25, 1.9, 2.4), 'straw'); k.line('M11 -3Q24 -4 20 -18', 3.4); });
  }, { haze: 0.1 }) };

  /* The page goes quietly through every scene before it opens, at next to no size, to see which pictures will be wanted,
     and engraves them while a card is up. So whatever only turns up later is mentioned now. */
  const DISHES = ['SOUP', 'CANDLE', 'SPECIAL'];
  function mention(r, q) {
    const was = { turning: q.turning, phi: q.phi, peek: q.peek, hand: q.hand }; q.turning = 1;
    for (q.peek = 1; q.peek <= DOING.length; q.peek++) A.hand(r, q); for (q.phi of [1.2, 1.5, 4.4]) { flats(r, q); A.passing(r, q); }
    q.hand = { how: 'ring', t: 20 }; A.bell(r, q); Object.assign(q, was);
    toque(); bubble(); web(); flake(); blob(); batten(); board(true); for (const i of [0, 1, 2]) { bead(i); loafEaten(i); } for (const who of ['gus', 'edie']) { finger(who); frost(who); }
    for (const word of DISHES) { for (const pale of [0, 0.5]) picture(r.c, word, 0, 0, 1, pale); for (const who of ['gus', 'edie']) G.portrait(r.c, word, who, 0, 0, 1, 0); }
  }

  /* ---- Table Nine ----
     The same room, from the front, by night, and a good deal nearer than anybody would like. */
  G.SETS.nine = { pit: false, cloth: () => X4.cloth('nine', (k, c) => {
    k.shape(P.rect(86, 30, 788, 410), { tint: '#8c4a50', w: 0, blots: 26 }); for (let x = 88; x < 872; x += 56) { k.solid(P.rect(x, 30, 28, 370), '#7b3c45', 0.6); k.line(`M${x} 30V400M${x + 28} 30V400`, 0.9, { even: true, alpha: 0.5 }); } k.shape(P.rect(86, 398, 788, 42), { tint: '#4a2a2c', tone: 't', gap: 2.6, hw: 0.9, w: 1.6 });
    for (let x = 130, q = 0; x < 872; x += 56, q++) for (let y = 110 + (q % 2) * 40; y < 350; y += 80) k.at(x, y, () => { k.solid('M0 -22Q14 -8 7 4Q18 2 14 14Q6 18 1.6 10V22H-1.6V10Q-6 18 -14 14Q-18 2 -7 4Q-14 -8 0 -22Z', '#a8545a', 0.8); k.solid(P.circle(0, -4, 3), '#7b3c45'); });
    /* a window, for the worst of reasons */
    k.shape(P.rect(104, 100, 84, 164, 1), { tint: 'umber', tone: 'r', gap: 1.8, hw: 0.9, w: 1.7 }); k.shape(P.rect(112, 108, 68, 148), { tint: 'night', tone: 't', gap: 2.4, hw: 0.8, w: 1.3 }); k.shape(P.circle(158, 138, 11), { tint: 'card', w: 1 }); k.solid(P.circle(153, 135, 9.4), 'night'); for (const [x, y] of [[126, 130], [134, 158], [166, 168], [122, 184]]) k.solid(P.star(x, y, 2.6, 1, 4), 'card'); k.shape('M112 256V226L124 214L136 226V236L150 222L166 236V230H180V256Z', { tint: 'ink', w: 1 }); k.shape(P.rect(98, 264, 96, 8, 1), { tint: 'umber', w: 1.4 });
    /* she had it done from life. It took one sitting. */
    k.line('M786 118L812 84L838 118', 1.2); k.shape(P.rect(772, 114, 80, 104, 2), { tint: 'honey', tone: 'br', gap: 1.9, hw: 1, w: 1.8 }); k.line(P.rect(777, 119, 70, 94), 1); k.shape(P.rect(781, 123, 62, 86), { tint: 'bottle', tone: 'br', gap: 2, hw: 0.8, w: 1.2 });
    k.at(812, 196, () => { k.shape('M-27 13Q-26 -8 -8 -12H8Q26 -8 27 13Z', { tint: 'ink', w: 1.2 }); k.shape('M-22 -10Q-34 -46 0 -50Q34 -46 22 -10Z', { tint: 'pearl', tone: 'b', gap: 1.6, hw: 0.6, w: 1.1 }); k.shape(P.oval(0, -26, 12, 17), { tint: 'card', w: 1.3 }); k.shape('M-11 -40L-15 -60L-5 -49L0 -66L5 -49L15 -60L11 -40Q0 -45 -11 -40Z', { tint: 'crimson', w: 1.2 }); for (const x of [-5, 5]) { k.solid(P.circle(x, -27, 1.6), 'ink'); k.line(`M${x - 3.6} -29H${x + 3.6}`, 1.4); } k.line('M0 -26L-2.4 -19H0.6', 0.9); k.line('M-4 -13H4', 1.3); });
    k.shape(P.rect(766, 226, 92, 30, 1), { tint: 'card', w: 1.1 }); k.text('TABLE NINE', 812, 239, 13, { font: 'gothic' }); k.text('ON A GOOD DAY', 812, 251, 9.6, { font: 'gothic', color: 'crimson' });
    /* an alcove, which goes with the hat */
    k.shape('M322 400V120Q330 52 480 48Q630 52 638 120V400Z', { tint: '#3b2136', tone: 't', gap: 2.6, hw: 1, w: 1.8 });
    for (const e of [-1, 1]) { const X = x => 480 + e * x; k.shape(`M${X(6)} 40Q${X(20)} 108 ${X(96)} 156Q${X(140)} 190 ${X(118)} 262Q${X(110)} 330 ${X(126)} 410H${X(176)}V40Z`, { tint: 'wine', tone: e > 0 ? 'r' : 'l', gap: 2.2, hw: 1.1, w: 1.9 }); for (const q of [0.3, 0.55, 0.8]) k.line(`M${X(20 + q * 130)} 46Q${X(60 + q * 100)} 130 ${X(120 + q * 40)} 196Q${X(132 + q * 30)} 280 ${X(128 + q * 44)} 366`, 1.3); k.shape(`M${X(104)} 238Q${X(136)} 226 ${X(172)} 236L${X(172)} 250Q${X(136)} 242 ${X(106)} 254Z`, { tint: 'honey', tone: 'b', gap: 1.5, hw: 0.9, w: 1.4 }); k.shape(`M${X(108)} 250L${X(100)} 288H${X(118)}L${X(114)} 250Z`, { tint: 'honey', tone: 'column', gap: 1.4, hw: 0.9, w: 1.3 }); }
  }, { haze: 0.1 }) };

  const LADY = {
    ruff(k) { let d = 'M-34 -92'; const n = 17; for (let i = 0; i <= n; i++) { const a = Math.PI * (0.93 + 1.14 * i / n), r0 = i % 2 ? 74 : 90; d += `L${(Math.cos(a) * r0).toFixed(1)} ${(-128 + Math.sin(a) * r0 * 0.94).toFixed(1)}`; } d += 'L34 -92Z'; k.shape(d, { tint: 'pearl', tone: 'round', gap: 2.2, hw: 0.8, w: 2 }); for (let i = 0; i <= n; i++) { const a = Math.PI * (0.93 + 1.14 * i / n); k.line(P.open([Math.cos(a) * 36, -128 + Math.sin(a) * 34], [Math.cos(a) * (i % 2 ? 70 : 85), -128 + Math.sin(a) * (i % 2 ? 66 : 80)]), 1); } },
    body(k) {
      k.shape('M-122 12Q-128 -62 -72 -86Q-34 -98 -24 -112H24Q34 -98 72 -86Q128 -62 122 12Z', { tint: 'night', tone: 'br', gap: 2.4, hw: 1.3, cross: true, w: 2.4 }); for (const e of [-1, 1]) { k.shape(`M${e * 60} -90Q${e * 104} -92 ${e * 118} -52Q${e * 96} -40 ${e * 72} -52Q${e * 58} -70 ${e * 60} -90Z`, { tint: 'plum', tone: 'b', gap: 2, hw: 1.1, w: 2 }); k.line(`M${e * 72} -86Q${e * 82} -68 ${e * 80} -52M${e * 88} -86Q${e * 100} -68 ${e * 98} -50`, 1.2); }
      k.shape('M-26 -104Q-30 -60 0 -40Q30 -60 26 -104Q0 -84 -26 -104Z', { tint: 'card', tone: 'b', gap: 1.9, hw: 0.7, w: 1.6 }); for (const y of [-84, -72, -60]) k.line(`M${-20 + (y + 84) * 0.4} ${y}Q0 ${y + 9} ${20 - (y + 84) * 0.4} ${y}`, 1.1); k.shape(P.oval(0, -86, 9, 11), { tint: 'crimson', tone: 'round', gap: 1.5, hw: 0.9, w: 1.6 }); k.line(P.oval(0, -86, 12.6, 14.6), 1.6); for (let i = 0; i < 7; i++) k.solid(P.circle(0, -34 + i * 7.4, 2), 'slate');
    },
    head(k) {
      k.shape('M-32 -150Q-46 -190 -20 -198Q0 -206 20 -198Q46 -190 32 -150Z', { tint: 'iron', tone: 'b', gap: 1.9, hw: 1, w: 1.8 }); for (const e of [-1, 1]) k.line(`M${e * 12} -198Q${e * 34} -188 ${e * 34} -160`, 1.2);
      k.shape('M-28 -158Q-30 -196 0 -197Q30 -196 28 -158Q26 -122 9 -110Q0 -105 -9 -110Q-26 -122 -28 -158Z', { tint: 'card', tone: 'r', dark: 0.7, gap: 2.1, hw: 0.7, w: 2.1 }); for (const e of [-1, 1]) { k.solid(P.oval(e * 17, -138, 6.4, 4.4), 'carmine', 0.4); k.line(`M${e * 20} -132Q${e * 17} -122 ${e * 10} -118`, 1); k.shape(P.oval(e * 31, -142, 3, 5.4), { tint: 'card', w: 1.1 }); k.shape(`M${e * 31} -136L${e * 27.6} -124H${e * 34.4}Z`, { tint: 'crimson', w: 1 }); }
      k.line('M-2 -160Q-9 -146 -7 -138Q-3 -135 3 -138', 1.7); k.solid(P.circle(12, -127, 1.5), 'ink');
    },
    hat(k) { k.shape('M-24 -186L-37 -222L-12 -204L0 -232L12 -204L37 -222L24 -186Q0 -196 -24 -186Z', { tint: 'crimson', tone: 'br', gap: 1.8, hw: 1, w: 2.1 }); for (const [x, y] of [[-37, -223], [0, -233], [37, -223]]) k.shape(P.circle(x, y, 4), { tint: 'pearl', tone: 'round', gap: 1.2, hw: 0.8, w: 1.4 }); k.shape('M-25 -186Q0 -197 25 -186L24 -178Q0 -189 -24 -178Z', { tint: 'ink', w: 1.2 }); for (const x of [-15, -5, 5, 15]) k.shape(P.circle(x, -184.5 - (225 - x * x) * 0.017, 2), { tint: 'straw', w: 0.8 }); },
    chair(k) { k.shape('M-88 20V-150Q-92 -214 -52 -206Q-30 -228 0 -230Q30 -228 52 -206Q92 -214 88 -150V20Z', { tint: 'umber', tone: 'br', gap: 2.2, hw: 1.2, w: 2.3 }); k.shape('M-70 20V-146Q-72 -190 -44 -186Q-24 -204 0 -206Q24 -204 44 -186Q72 -190 70 -146V20Z', { tint: 'wine', tone: 'round', gap: 2.2, hw: 1.1, w: 1.8 }); for (let y = -160; y < 0; y += 34) for (let x = -44 + ((y / 34) % 2 ? 0 : 15); x < 56; x += 30) k.shape(P.circle(x, y, 2.4), { tint: 'honey', w: 1 }); },
  };
  const LBOX = { ruff: [-94, -222, 188, 136], body: [-130, -116, 260, 132], head: [-46, -206, 92, 104], hat: [-44, -240, 88, 66], chair: [-94, -236, 188, 260] };
  const lady = part => kept('lady/' + part, ...LBOX[part], k => LADY[part](k), { seed: 800 + part.length, card: part === 'chair' ? 2 : 1.8 });
  const PEEK = [['colonel', 134, 0], ['widow', 846, 1], ['trumpet', 286, 2], ['poet', 672, 3], ['aunt', 794, 4]];

  A.nine = (r, q) => {
    if (r.K < 0.01) { const fly = q.fly, ready = q.ready; q.fly = { t: 10, sat: false, off: 0 }; flyer(r, q); q.fly = fly; q.ready = 1; helps(r, q); q.ready = ready; tally(true); rose(0); rose(1); G.portrait(r.c, 'SOUP', 'gus', 0, 0, 1, 0); G.portrait(r.c, 'CANDLE', 'edie', 0, 0, 1, 0); }
    const c = r.c, t = r.t, T = N.TOP, g = q.gale, blow = g ? clamp((g.t - 8) / 30, 0, 0.55) + (g.t > N.WARN ? 0.45 : 0) - clamp((g.t - N.WARN - N.BLOW) / 20, 0, 1) : 0;
    if (blow > 0.01 && g.dir > 0) gale(c, t, blow);
    const sneeze = g && g.dir < 0 ? (g.t < N.WARN ? 26 * ease.inOut(g.t / N.WARN) : Math.max(-14, 26 - (g.t - N.WARN) * 9) * clamp(1 - (g.t - N.WARN - 20) / 20, 0, 1)) : 0;
    /* the others, over the edge of the table, not breathing */
    for (const [who, x, i] of PEEK) { const jump = q.state === 'glad' || (q.state === 'gone' && q.t < 0) ? Math.abs(Math.sin(t * 0.17 + i)) * 12 : who === 'aunt' ? sneeze : 0, duck = q.state === 'glare' ? 16 : 0, at = q.fly && !q.fly.off ? { cx: q.spot ? q.spot.x : 480, y: 240 } : q.state === 'eat' && q.on ? { cx: 470, y: 250 } : { cx: 480, y: 190 }; A.diner(r, who, x, T - 34 + duck - jump, { k: 0.8, seed: i * 53, flip: x < 480 ? -1 : 1, look: [clamp((at.cx - x) * (x < 480 ? -1 : 1) / 160, -1, 1), clamp((at.y - T + 40) / 90, -1, 0.6)], mood: q.state === 'glad' ? 'glad' : q.still > 40 && q.state === 'eat' && q.n ? 'alarm' : q.state === 'think' ? 'alarm' : '', tip: blow * 0.14, hark: x < 480 ? -1 : 1 }); }
    put(c, lady('chair'), 480, T); if (q.sink < 1) { her(r, q, g ? blow * g.dir : 0); if (!inFront(q)) helps(r, q); } if (q.sink > 0.4) { const u = clamp((q.sink - 0.4) / 0.6, 0, 1); put(c, kept('crumple', -26, -18, 52, 20, k => { k.shape('M-24 0Q-20 -12 -8 -9Q-2 -17 6 -10Q18 -14 23 0Z', { tint: 'card', tone: 'b', gap: 1.7, hw: 0.8, w: 1.5 }); k.line('M-14 -3Q-6 -9 0 -3M4 -2Q10 -8 16 -3', 1); }), 480, T - 8, { alpha: u }); }

    /* the table, which is the stage */
    put(c, kept('table9', 88, T - 20, 784, 128, k => {
      k.shape(`M80 ${T - 14}H880V${T + 13}H80Z`, { tint: 'card', tone: 't', dark: 0.4, gap: 2.4, hw: 0.7, w: 1.7 }); let d = `M80 ${T + 12}H880V${T + 96}`; for (let i = 0; i < 20; i++) d += `Q${860 - i * 40} ${T + 114} ${840 - i * 40} ${T + 94}`; d += 'Z'; k.shape(d, { tint: 'card', tone: 'b', dark: 0.55, gap: 2.6, hw: 0.8, w: 2 });
      for (let i = 0; i < 20; i++) k.line(`M${100 + i * 40} ${T + 16}Q${106 + i * 40} ${T + 50} ${100 + i * 40} ${T + 92}`, 1.2); k.line(`M80 ${T + 74}H880`, 2.6, { even: true, color: 'crimson' }); k.line(`M80 ${T + 80}H880`, 1.1, { even: true, color: 'crimson' });
      for (const e of [-1, 1]) for (const z of [0, 26]) k.shape(P.star(480 + e * (208 + z), T + 47, 8, 3.6, 8), { tint: 'crimson', w: 0.9 });
    }, { card: 1 }), 0, 0);
    for (let i = 0; i < N.SPOONS; i++) { const done = i < q.n, now = i === q.n && q.state === 'eat', x = 480 + (i - 3.5) * 40, pop = done && i === q.n - 1 && q.sip < 14 && q.state === 'eat' ? 1 + 0.4 * Math.sin(q.sip / 14 * Math.PI) : 1; put(c, tally(done), x, T + 47 - (now && q.on ? Math.abs(Math.sin(t * 0.12)) * 2.4 : 0), { sx: pop, sy: pop }); }
    /* what is on it already */
    put(c, kept('fork9', 262, T - 12, 96, 20, k => { k.shape(`M356 ${T}L300 ${T - 1.6}Q296 ${T - 6} 286 ${T - 6}H264V${T - 3.4}H282V${T - 1.6}H264V${T + 1.4}H282V${T + 3}H264V${T + 6}H286Q296 ${T + 6} 300 ${T + 2.4}L356 ${T + 3.6}Q359 ${T + 1.6} 356 ${T}Z`, { tint: 'pearl', tone: 'b', gap: 1.4, hw: 0.8, w: 1.4 }); }, { card: 1 }), 0, 0);
    put(c, kept('knife9', 596, T - 12, 116, 20, k => { k.shape(`M598 ${T - 2}H646V${T + 4}H598Q594 ${T + 1} 598 ${T - 2}Z`, { tint: 'umber', tone: 'b', gap: 1.3, hw: 0.9, w: 1.4 }); k.shape(`M646 ${T - 4}H690Q706 ${T - 3} 710 ${T + 4}Q690 ${T + 6} 646 ${T + 4}Z`, { tint: 'pearl', tone: 'b', gap: 1.5, hw: 0.8, w: 1.4 }); }, { card: 1 }), 0, 0);
    put(c, mill(), 218, T + 5, { turn: q.bump1 ? Math.sin(q.bump1) * 0.02 : 0 }); put(c, bottle(), 738, T + 5);
    put(c, kept('stand9', 142, T - 72, 44, 78, k => { k.shape(`M150 ${T + 3}H178L172 ${T - 6}H156Z`, { tint: 'honey', tone: 'b', gap: 1.4, hw: 0.9, w: 1.4 }); k.line(`M164 ${T - 6}V${T - 30}`, 4.4, { even: true }); k.shape(P.circle(164, T - 48, 20), { tint: 'card', tone: 'br', dark: 0.4, gap: 2, hw: 0.7, w: 2 }); k.text('9', 164, T - 37, 32, { font: 'fat' }); }), 0, 0);
  };
  const tally = done => kept('tally/' + (done ? 1 : 0), -8, -20, 16, 40, k => { k.shape('M0 -17Q6.4 -16 6.4 -8Q6 -1 1.6 1V14Q1.6 17 0 17Q-1.6 17 -1.6 14V1Q-6 -1 -6.4 -8Q-6.4 -16 0 -17Z', { tint: done ? 'crimson' : 'card', tone: done ? 'r' : undefined, gap: 1.5, hw: 0.8, w: done ? 1.7 : 1.3 }); if (done) k.line('M-3 -12Q-4 -8 -2 -5', 1.4, { color: 'card' }); }, { card: 0 });
  const mill = () => kept('mill', -28, -176, 56, 180, k => { k.shape('M-22 0V-10Q-14 -16 -13 -30Q-12 -52 -18 -66Q-20 -78 -12 -86Q-8 -96 -13 -106Q-20 -122 -14 -136H14Q20 -122 13 -106Q8 -96 12 -86Q20 -78 18 -66Q12 -52 13 -30Q14 -16 22 -10V0Z', { tint: 'umber', tone: 'column', gap: 2.1, hw: 1.2, w: 2.1 }); k.shape('M-16 -137H16V-143H-16Z', { tint: 'honey', w: 1.3 }); k.shape('M-15 -144Q-17 -162 0 -164Q17 -162 15 -144Z', { tint: 'umber', tone: 'round', gap: 1.8, hw: 1, w: 1.8 }); k.shape(P.circle(0, -168, 4.4), { tint: 'honey', w: 1.3 }); k.text('P', 0, -40, 22, { font: 'fat', color: 'sand' }); });
  const bottle = () => kept('bottle9', -28, -194, 56, 198, k => { k.shape('M-22 0V-104Q-22 -122 -9 -130V-172H9V-130Q22 -122 22 -104V0Z', { tint: 'bottle', tone: 'column', gap: 2, hw: 1.2, w: 2.2 }); k.shape('M-11 -172H11V-181H-11Z', { tint: 'bottle', w: 1.5 }); k.shape('M-7 -181H7V-190H-7Z', { tint: 'sand', tone: 'b', gap: 1.3, hw: 0.8, w: 1.3 }); k.shape(P.rect(-19, -92, 38, 58, 1), { tint: 'card', tone: 'br', dark: 0.4, gap: 2, hw: 0.6, w: 1.4 }); k.text('VIN', 0, -73, 17, { font: 'fat' }); k.text('OR SO', 0, -58, 13, { font: 'gothic', color: 'crimson' }); k.text('1911', 0, -42, 14, { font: 'gothic' }); k.line('M-15 -100Q-15 -112 -8 -118', 2.6, { color: 'sap' }); });

  function gale(c, t, u) {
    const flap = Math.sin(t * 0.4) * 5 * u; c.save(); c.fillStyle = PAL.night; c.fillRect(112, 108, 68, 148); c.fillStyle = PAL.card; c.beginPath(); c.arc(158, 138, 11, 0, TAU); c.fill(); c.fillStyle = PAL.night; c.beginPath(); c.arc(153, 135, 9.4, 0, TAU); c.fill();
    for (const e of [0, 1]) { c.save(); c.translate(e ? 180 : 112, 108); c.scale((e ? -1 : 1) * (1 - 0.72 * u), 1); c.strokeStyle = PAL.ink; c.lineWidth = 2; c.fillStyle = 'rgba(169,196,203,0.6)'; c.fillRect(0, 0, 34, 148); c.strokeRect(0, 0, 34, 148); c.beginPath(); c.moveTo(0, 74); c.lineTo(34, 74); c.stroke(); c.restore(); }
    const L = 92 * u; c.beginPath(); c.moveTo(108, 102); c.bezierCurveTo(130 + L * 0.4, 112 + flap, 140 + L * 0.7, 96 - flap, 146 + L, 122 + flap); c.lineTo(136 + L * 0.9, 156 - flap); c.bezierCurveTo(124 + L * 0.6, 176 + flap, 122, 168, 106, 244); c.closePath(); c.fillStyle = PAL.rose; c.fill(); c.lineWidth = 2; c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(110, 124); c.bezierCurveTo(140, 134, 130 + L * 0.7, 120 + flap, 140 + L * 0.94, 136); c.stroke(); c.restore();
  }
  /* The lady. */
  function her(r, q, blow) {
    const c = r.c, w = q.world, t = r.t, E = w.edie, U = w.gus, down = ease.in(clamp(q.sink || 0, 0, 1)) * 250, eat = q.state === 'eat', u = q.sip / N.SIP, mouthful = eat && u > 0.56 && u < 0.76, chew = (eat && (u > 0.78 || (u < 0.3 && q.n))) || (q.state === 'think' && q.glass) ? Math.sin(t * 0.32) : 0, breathe = Math.sin(t * 0.03) * 0.8, glad = q.state === 'glad';
    c.save(); c.translate(480, N.TOP + down); put(c, lady('ruff'), 0, breathe * 0.5, { turn: blow * 0.02 }); put(c, lady('body'), 0, 0, { sy: 1 + breathe * 0.004 });
    c.save(); c.translate(0, breathe + (q.state === 'glare' ? 0 : chew * 0.7)); c.rotate((eat ? Math.sin(t * 0.02) * 0.01 : 0) + (glad ? Math.sin(t * 0.06) * 0.02 : 0)); put(c, lady('head'), 0, 0); c.lineCap = 'round'; c.strokeStyle = PAL.ink;
    /* she looks at whoever has let go */
    const f = q.fly && q.spot && !q.fly.off ? q.spot : eat && !q.on && q.n + q.sip > 0 ? (q.soup ? { x: E.cx, y: E.y } : { x: U.cx, y: U.y }) : eat && q.spot ? q.spot : { x: 480 + Math.sin(t * 0.013) * 90, y: 330 }, lx = clamp((f.x - 480) / 110, -1, 1), ly = clamp((f.y - 196) / 110, -0.5, 1), cross = eat && !q.on && q.n > 0, lid = q.glass > 0.5 ? 0 : glad ? 0.3 : cross ? 0.5 : 0.42;
    for (const e of [-1, 1]) {
      const x = e * 12.4, y = -157; c.fillStyle = PAL.card; c.beginPath(); c.ellipse(x, y, 7, 6.4, 0, 0, TAU); c.fill(); c.save(); c.clip(); dot(c, x + lx * 3.4, y + ly * 2.6, 3.1, PAL.ink); c.fillStyle = '#cfc4d6'; c.fillRect(x - 8, y - 8, 16, 14 * lid); c.fillStyle = PAL.ink; c.fillRect(x - 8, y - 8 + 14 * lid, 16, 1.6); c.restore(); c.lineWidth = 1.8; c.beginPath(); c.ellipse(x, y, 7, 6.4, 0, 0, TAU); c.stroke(); for (const z of [0.2, 0.6]) { c.beginPath(); c.moveTo(x + e * (6 + z), y - 2 - z * 4); c.lineTo(x + e * (10 + z), y - 5 - z * 5); c.stroke(); }
      c.lineWidth = 2.6; c.beginPath(); const by = -170 - (glad ? 4 : q.state === 'think' ? 3 : 0), tilt = cross ? 4 : q.state === 'glare' ? 2.4 : glad ? -1 : 0.6; c.moveTo(x - e * 7, by + tilt); c.quadraticCurveTo(x, by - 3.6, x + e * 9, by - tilt * 0.4); c.stroke();
    }
    c.lineWidth = 2; c.beginPath(); if (mouthful) { c.ellipse(0, -122, 7, 4.6, 0, 0, TAU); c.fillStyle = PAL.wine; c.fill(); c.stroke(); } else if (q.talk) { c.ellipse(0, -122, 5, 1 + Math.abs(Math.sin(t * 0.3)) * 3.6, 0, 0, TAU); c.fillStyle = PAL.wine; c.fill(); c.stroke(); } else { const b = glad ? 1 : 0; c.moveTo(-7, -122 + chew * 0.6 + b); c.quadraticCurveTo(0, -122 - chew * 1.4 + (cross ? -2.4 : 0) + b * 2, 7 + b * 2, -122 + chew * 0.6 - b * 2.6); c.stroke(); if (glad) { c.beginPath(); c.arc(11, -125, 2.4, -0.4, 1.2); c.stroke(); } }
    put(c, lady('hat'), 0, 0, { turn: blow * 0.05 });
    if (glad) { const y = -148 + ((t * 0.5) % 34); dot(c, 13, y, 3, PAL.ink); dot(c, 13, y, 2, PAL.sky); }                             // one, and it is counted
    c.restore();
    /* opera glasses: she likes to see what she is not going to enjoy */
    const g = q.glassUp, gx = lerp(104, 0, g), gy = lerp(34, -157, g); c.save(); c.translate(gx, gy); c.rotate(lerp(0.5, 0, g));
    c.lineWidth = 5; c.strokeStyle = PAL.ink; c.beginPath(); c.moveTo(17, 4); c.lineTo(38, 44); c.stroke(); c.lineWidth = 2.4; c.strokeStyle = PAL.honey; c.beginPath(); c.moveTo(17, 4); c.lineTo(38, 44); c.stroke();
    put(c, kept('glasses', -32, -19, 64, 38, k => { for (const e of [-1, 1]) { k.shape(P.circle(e * 14, 0, 14.6), { tint: 'honey', tone: 'round', gap: 1.6, hw: 1, w: 2 }); k.shape(P.circle(e * 14, 0, 10.8), { tint: 'mist', w: 1.5 }); } k.shape('M-4 -5H4V5H-4Z', { tint: 'honey', w: 1.3 }); }), 0, 0);
    if (g > 0.6) for (const e of [-1, 1]) { c.save(); c.beginPath(); c.arc(e * 14, 0, 10, 0, TAU); c.clip(); dot(c, e * 14, 0, 11, PAL.card); dot(c, e * 14 + Math.sin(t * 0.05) * 4, 1.6 + Math.cos(t * 0.041) * 2, 5.4, PAL.ink); dot(c, e * 14 + Math.sin(t * 0.05) * 4 - 1.6, 0, 1.5, PAL.card); c.fillStyle = '#cfc4d6'; c.fillRect(e * 14 - 11, -12, 22, 6); c.fillStyle = PAL.ink; c.fillRect(e * 14 - 11, -6, 22, 1.6); c.restore(); }
    c.restore(); arm(c, 94, -60, gx + lerp(24, 38, g), gy + lerp(30, 44, g), lerp(-0.75, 1, ease.inOut(g)), 62);          // the elbow is kept well out: people have been crowding her
    c.restore();
  }
  const arm = (c, sx, sy, hx, hy, up, long) => { const d = Math.hypot(hx - sx, hy - sy), L = Math.max(long || 34, d * 0.56), a = Math.atan2(hy - sy, hx - sx), q = Math.acos(clamp(d / 2 / L, -1, 1)) * up, ex = sx + Math.cos(a + q) * L, ey = sy + Math.sin(a + q) * L; c.lineCap = 'round'; c.lineJoin = 'round'; for (const [lw, col] of [[25, 'card'], [21.4, 'ink'], [17, 'plum']]) line(c, [[sx, sy], [ex, ey]], lw, col); for (const [lw, col] of [[21, 'card'], [17.6, 'ink'], [13.4, 'card']]) line(c, [[ex, ey], [hx, hy]], lw, col); dot(c, hx, hy, 9.6, PAL.ink); dot(c, hx, hy, 7.8, PAL.card); c.lineWidth = 1.2; c.strokeStyle = PAL.ink; for (const z of [-3, 0.4, 3.6]) { c.beginPath(); c.moveTo(hx + z - 1, hy + 1.6); c.lineTo(hx + z, hy + 6.6); c.stroke(); } };

  /* Where the spoon has got to: 0 in the soup, 1 at her lips. Until there is soup it is held up, like a sceptre. */
  const dipper = (q, U, t) => {
    const u = q.sip / N.SIP, to = u < 0.12 ? 0 : u < 0.56 ? ease.inOut((u - 0.12) / 0.44) : u < 0.78 ? 1 : 1 - ease.inOut((u - 0.78) / 0.22), k = ease.inOut(q.ready), sx = clamp(U.cx, 262, 452) + 9;
    const sy = lerp(N.TOP - 112, U.shape === 'SOUP' ? U.y - 1 : N.TOP - 51, q.dip) + (u < 0.12 && q.on ? Math.sin(u / 0.12 * Math.PI) * 9 : 0), x = lerp(sx, 478, to), y = lerp(sy, N.TOP - 119, to) - Math.sin(to * Math.PI) * 14, tap = q.state === 'glare' || q.state === 'eat' ? Math.abs(Math.sin(t * 0.1)) * 3.4 : 0;
    return { x: lerp(311, x, k), y: lerp(N.TOP - 104 - tap, y, k) - Math.sin(k * Math.PI) * 16, a: lerp(1.25, lerp(-1.18, -2.86, to), k), up: lerp(-1, lerp(1, -1, clamp((to - 0.3) / 0.4, 0, 1)), k), to, k, full: u > 0.08 && u < 0.62 };
  };
  /* Her arm goes over him once he is dinner, and behind him until then. And behind anybody sitting on the lid. */
  const inFront = q => q.soup && q.sink <= 0 && q.world.edie.ground !== q.world.gus;
  function helps(r, q) {
    const c = r.c, t = r.t, U = q.world.gus, p = dipper(q, U, t), wait = q.state === 'eat' && !q.on && p.k > 0.9, x = p.x + (wait ? Math.sin(t * 1.1) * 1.1 : 0), y = p.y, hx = x + Math.cos(p.a) * 50, hy = y + Math.sin(p.a) * 50; q.spot = { x, y };
    c.save(); c.translate(0, ease.in(clamp(q.sink || 0, 0, 1)) * 250); c.lineCap = 'round';
    line(c, [[x, y], [hx, hy]], 7.6, 'card'); line(c, [[x, y], [hx, hy]], 5, 'ink'); line(c, [[x, y], [hx, hy]], 2.2, 'pearl');
    c.save(); c.translate(x, y);
    if (p.k < 0.5) { c.rotate(p.a - Math.PI / 2); put(c, kept('spoonface', -12, -18, 24, 32, k => { k.shape(P.oval(0, -2, 8.4, 12), { tint: 'pearl', tone: 'br', gap: 1.5, hw: 0.8, w: 1.7 }); k.shape(P.oval(0, -3, 5.6, 8.6), { tint: 'mist', tone: 'l', gap: 1.6, hw: 0.6, w: 0.8 }); }), 0, 0); }
    else {
      put(c, kept('ladle', -15, -8, 30, 16, k => { k.shape('M-13 -3Q-12 6 0 6.4Q12 6 13 -3Z', { tint: 'pearl', tone: 'b', gap: 1.4, hw: 0.9, w: 1.7 }); k.shape(P.oval(0, -3, 12.8, 3), { tint: 'slate', w: 1.2 }); }), 0, 0);
      if (p.full) { c.fillStyle = PAL.crimson; c.strokeStyle = PAL.ink; c.lineWidth = 1.1; c.beginPath(); c.ellipse(0, -3.4, 10.6, 2.8, 0, 0, TAU); c.fill(); c.stroke(); dot(c, 3, -4, 1.4, PAL.straw); }
    }
    c.restore();
    if (wait && p.full && t % 46 < 26) { const z = (t % 46) / 26; dot(c, x + 4, y + 6 + z * z * 50, 2.6, PAL.ink); dot(c, x + 4, y + 6 + z * z * 50, 1.7, PAL.crimson); }
    arm(c, 480 - 92, N.TOP - 58, hx, hy, p.up); c.restore();
  }
  A.spoon = (r, q) => {
    if (inFront(q)) helps(r, q);
    if (q.fly) flyer(r, q);
  };
  A.nineGlow = (r, q) => {
    const c = r.c, t = r.t;
    const g = q.gale; if (g && g.t > N.WARN - 14) { const v = clamp((g.t - N.WARN + 14) / 14, 0, 1) - clamp((g.t - N.WARN - N.BLOW + 4) / 14, 0, 1); c.save(); if (g.dir < 0) { c.translate(960, 0); c.scale(-1, 1); } for (let i = 0; i < 9; i++) { const y1 = 206 + (i * 47) % 128, xx = 60 + ((t * 11 + i * 149) % 860); swirl(c, xx, y1, 84 + (i % 3) * 20, v * 0.95, t + i * 9); } c.restore(); }
  };
  function swirl(c, x, y, L, alpha, t) { if (alpha <= 0) return; c.save(); c.globalAlpha = alpha; c.lineCap = 'round'; c.lineJoin = 'round'; const w1 = Math.sin(t * 0.16) * 4; for (const [w, col] of [[7, PAL.card], [4, PAL.sky], [1.4, PAL.ink]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x - L, y + 4 + w1); c.bezierCurveTo(x - L * 0.6, y - 10, x - L * 0.3, y + 9, x, y - 1); c.bezierCurveTo(x + 14, y - 10, x + 6, y - 22, x - 2, y - 15); c.bezierCurveTo(x - 7, y - 11, x - 1, y - 7, x + 2, y - 11); c.stroke(); } c.restore(); }
  /* It has brought its own napkin. */
  function flyer(r, q) {
    const c = r.c, f = q.fly, t = r.t, s = q.spot || { x: 480, y: 240 }; let x = s.x, y = s.y - 9, a = 0; if (f.off) { const u = f.off + r.a; x += u * 4.6; y -= u * 3.4 - u * u * 0.012; a = u * 0.3; } else if (!f.sat) { const u = clamp((f.t + r.a) / 50, 0, 1), z = 1 - ease.out(u); x += Math.cos(u * 11) * 150 * z + z * 90; y += Math.sin(u * 11) * 60 * z - z * 60; a = Math.sin(t * 0.4) * 0.2; }
    if (!f.off) { c.strokeStyle = 'rgba(253,249,239,0.55)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 6, 40); c.stroke(); }
    c.save(); c.translate(x, y); c.rotate(a); for (const e of [-1, 1]) put(c, kept('wing', -3, -9, 26, 14, k => k.shape('M0 0Q6 -9 18 -7Q23 -3 17 2Q8 4 0 0Z', { tint: 'mist', tone: 'b', gap: 1.5, hw: 0.6, w: 1.2 }), { card: 1 }), 0, -8, { sx: e, turn: e * (f.sat ? -0.5 + Math.sin(t * 0.1) * 0.1 : -0.3 + Math.sin(t * 1.4) * 0.7) });
    put(c, kept('fly', -14, -22, 28, 26, k => { for (const e of [-1, 1]) k.line(`M${e * 5} -4L${e * 10} -1L${e * 9} 3M${e * 6} -8L${e * 12} -7L${e * 12} -2`, 1.3); k.shape(P.oval(0, -7, 7.6, 7), { tint: 'iron', tone: 'round', gap: 1.4, hw: 0.9, w: 1.5 }); k.shape(P.oval(0, -14, 8, 6), { tint: 'iron', tone: 'b', gap: 1.3, hw: 0.9, w: 1.4 }); for (const e of [-1, 1]) { k.shape(P.circle(e * 4.6, -15.4, 4), { tint: 'card', w: 1.1 }); k.solid(P.circle(e * 4, -14.6, 1.7), 'ink'); } k.shape('M-6 -10Q0 -7 6 -10L3 -1H-3Z', { tint: 'card', w: 1 }); }, { card: 1.2 }), 0, 0); c.restore();
    if (f.sat) { c.strokeStyle = PAL.ink; c.lineWidth = 1.8; c.lineCap = 'round'; for (const e of [-1, 1]) { c.beginPath(); c.moveTo(x + e * 14, y - 26); c.lineTo(x + e * 19, y - 32); c.stroke(); } }
  }
  /* She is lit by what she ordered, or by not very much. */
  A.nineLight = (r, q) => {
    const E = q.world.edie, on = q.litUp, waver = 0.03 * Math.sin(r.t * 0.4) + 0.02 * Math.sin(r.t * 0.93), o = [{ x: 480, y: 206, r: 96 + 60 * on, k: 0.62 + 0.38 * on, tint: 'rgba(255,214,140,A)' }]; for (const p of q.world.players) { const e = r.pos(p); o.push({ x: e.x, y: e.y - 40, r: 74, k: 0.42 * (1 - on) }); } if (on > 0.02) { const e = r.pos(E); o.push({ x: e.x - 20, y: e.y - 70, r: 410, k: on * (0.84 + waver) }, { x: e.x - 70, y: e.y - 60, r: 230, k: on * (0.6 + waver) }, { x: e.x, y: e.y - 60, r: 300, k: on * 0.42, tint: 'rgba(255,168,72,A)' }); } o.push({ x: 480, y: N.TOP + 48, r: 190, k: 0.5 }); return o;
  };

  /* ---- dinner ----
     Both sizes. A bare one, for a card, is full, hot and standing still. */
  const DYE = G.DYE, big = who => who === 'gus', wear = (word, who, part, box, draw, o) => keep(`costume/${word}/${who}/${part}`, () => bake(box[0], box[1], box[2], box[3], (k, c) => draw(k, DYE[who], c), Object.assign({ seed: 700 + word.length * 5 + (big(who) ? 1 : 0) }, o)));
  const PALE = { gus: '#5fb5ad', edie: '#fbcf6b' };
  const crumbs = (k, list) => { for (const [x, y, t] of list) k.shape(P.oval(x, y, 2.6, 1.7), { tint: t, w: 0.8 }); };

  /* The tureen has a lid, and opinions, and both of them rattle. */
  G.costumes.SOUP = {
    draw(c, who, p, st) {
      const k = p.plate || { full: 1, hot: true }, t = st.t, g = big(who), v = Math.abs(p.vx); if (!k.hot) c.translate(Math.sin(t * 1.9) * 0.9, 0); const left = clamp(k.full * (1 - 0.95 * (k.done ? 1 : k.ate || 0)), 0, 1), heap = clamp((left - 0.42) / 0.58, 0, 1), slosh = Math.sin(t * 0.34) * Math.min(1, v / 1.7) * 0.09 - (p.vx * p.face) * 0.035, act = p.act > 0 ? p.act / 20 : 0, puff = k.hot && left > 0.05;
      if (g) {
        put(c, wear('SOUP', who, 'ears', [-40, -36, 80, 26], (k2, d) => { for (const e of [-1, 1]) { k2.line(`M${e * 30} -28Q${e * 40} -30 ${e * 36} -19Q${e * 34} -13 ${e * 28} -15`, 5.4, { even: true }); k2.line(`M${e * 30} -28Q${e * 40} -30 ${e * 36} -19Q${e * 34} -13 ${e * 28} -15`, 2.6, { even: true, color: d.trim }); } }), 0, 0);
        put(c, wear('SOUP', who, 'back', [-35, -40, 70, 14], (k2, d) => k2.shape(P.oval(0, -33, 32.4, 4.6), { tint: d.deep, w: 1.5 })), 0, 0);
        c.save(); c.translate(0, -33 + (1 - heap) * 7); c.rotate(slosh); if (left > 0.02) put(c, wear('SOUP', who, 'soup', [-33, -14, 66, 20], k2 => { k2.shape('M-30 2Q-29 -8 -15 -10Q0 -13 15 -10Q29 -8 30 2Q0 8 -30 2Z', { tint: 'crimson', tone: 'b', gap: 1.7, hw: 0.8, w: 1.5 }); crumbs(k2, [[-17, -6, 'straw'], [5, -8, 'straw'], [20, -5, 'sap'], [-5, -7.4, 'sap']]); }, { card: 0 }), 0, 0); c.restore();
        put(c, wear('SOUP', who, 'body', [-38, -38, 76, 40], (k2, d) => {
          k2.shape('M-14 -6H14L20 0H-20Z', { tint: d.deep, tone: 'b', gap: 1.4, hw: 0.9, w: 1.5 }); k2.shape('M-33 -33Q-37 -8 -13 -4.6H13Q37 -8 33 -33Q0 -27 -33 -33Z', { tint: d.main, tone: 'round', gap: 2, hw: 1.1, w: 2 });
          k2.line('M-33.4 -28.4Q0 -21.4 33.4 -28.4', 3.2, { even: true, color: d.trim }); k2.line('M-33.6 -26Q0 -19 33.6 -26', 1, { even: true }); for (const x of [-25, 25]) { k2.shape(P.circle(x, -15.6, 3.6), { tint: d.trim, w: 0.9 }); k2.solid(P.circle(x, -15.6, 1.2), 'crimson'); for (const e of [-1, 1]) k2.shape(P.oval(x + e * 5.6, -13.4, 3.2, 1.6, e * 0.5), { tint: 'sap', w: 0.7 }); }
          k2.shape(P.circle(0, -16, 12.2), { tint: d.deep, w: 1.4 });
        }, { card: 1.2 }), 0, 0);
        if (k.slop && k.full < 0.86) put(c, wear('SOUP', who, 'runs', [-34, -34, 68, 32], k2 => { for (const [x, h, w] of [[-29, 17, 4], [-20, 11, 3], [18, 9, 3], [29, 20, 4.4]]) k2.shape(`M${x - w} -30H${x + w}Q${x + w * 0.7} ${-30 + h * 0.6} ${x + w * 0.8} ${-30 + h}Q${x} ${-30 + h + 5} ${x - w * 0.8} ${-30 + h}Q${x - w * 0.7} ${-30 + h * 0.6} ${x - w} -30Z`, { tint: 'crimson', w: 1 }); }, { card: 0 }), 0, 0, { alpha: clamp((0.92 - k.full) * 5, 0, 1), sy: clamp(0.5 + (1 - k.full), 0, 1.05) });
        const lift = 2 + heap * 9 + (puff ? Math.max(0, Math.sin(t * 0.5) * Math.sin(t * 0.083)) * 2.4 : 0) + act * 13, tip = slosh * 1.5 + (puff ? Math.sin(t * 0.61) * 0.03 : 0) + act * Math.sin(p.act * 1.2) * 0.1;
        c.save(); c.translate(0, -34 - lift); c.rotate(tip); put(c, wear('SOUP', who, 'lid', [-38, -26, 76, 32], (k2, d) => { k2.shape('M-33 1Q-29 -11 0 -12Q29 -11 33 1Q0 6 -33 1Z', { tint: d.main, tone: 'br', gap: 2, hw: 1, w: 1.8 }); k2.line('M-32 -1.4Q0 3.6 32 -1.4', 2.2, { even: true, color: d.trim }); k2.line('M-19 -6.6Q-9 -9.6 2 -9.6', 1.8, { color: 'card' }); k2.shape('M-4 -11H4L3 -14.6H-3Z', { tint: d.deep, w: 1 }); k2.shape(P.circle(0, -17.4, 4), { tint: d.trim, tone: 'round', gap: 1.3, hw: 0.8, w: 1.3 }); }, { card: 1.2 }), 0, 0); c.restore();
        G.peep(c, who, 0, -16.2, 0.95, st);
        if (puff && !act) { steam(c, -24, -40 - lift, t, 2, 0.85); steam(c, 22, -40 - lift, t + 40, 2, 0.75); } if (act && k.hot) for (const e of [-1, 1]) jet(c, e * 30, -36 - heap * 5, e, act, t); if (!k.hot) put(c, frost(who), 0, -41 - heap * 7);
      } else {
        put(c, wear('SOUP', who, 'back', [-20, -27, 40, 10], (k2, d) => { k2.shape(P.oval(0, -22, 17.4, 3.8), { tint: d.deep, w: 1.2 }); }, { card: 1 }), 0, 0);
        c.save(); c.translate(0, -22.4 + (1 - heap) * 6); c.rotate(slosh * 1.1); if (left > 0.02) put(c, wear('SOUP', who, 'soup', [-18, -8, 36, 13], k2 => { k2.shape('M-15.8 1Q-14 -6.4 0 -7.4Q14 -6.4 15.8 1Q0 5.4 -15.8 1Z', { tint: 'crimson', tone: 'b', gap: 1.4, hw: 0.7, w: 1.2 }); crumbs(k2, [[-7, -3.4, 'straw'], [5, -4, 'sap']]); }, { card: 0 }), 0, 0); c.restore();
        put(c, wear('SOUP', who, 'body', [-21, -26, 42, 27], (k2, d) => { k2.shape(P.oval(0, -1.8, 19, 2.4), { tint: 'card', tone: 'b', gap: 1.2, hw: 0.7, w: 1.2 }); k2.shape('M-17.6 -22Q-18 -4 -7 -3H7Q18 -4 17.6 -22Q0 -17 -17.6 -22Z', { tint: d.main, tone: 'round', gap: 1.7, hw: 0.9, w: 1.6 }); k2.line('M-17.6 -18.8Q0 -13.8 17.6 -18.8', 1.5, { even: true, color: d.trim }); }, { card: 1.1 }), 0, 0);
        if (k.slop && k.full < 0.86) put(c, wear('SOUP', who, 'runs', [-18, -22, 36, 20], k2 => { for (const [x, h, w] of [[-14, 9, 2.4], [13.4, 11, 2.6], [8, 5, 1.8]]) k2.shape(`M${x - w} -20H${x + w}V${-20 + h}Q${x} ${-16 + h} ${x - w} ${-20 + h}Z`, { tint: 'crimson', w: 0.8 }); }, { card: 0 }), 0, 0, { alpha: clamp((0.92 - k.full) * 5, 0, 1) });
        if (puff && !act) steam(c, -4, -26, t, 3, 0.62); if (act && k.hot) for (const e of [-1, 1]) jet(c, e * 14, -23, e, act * 0.6, t); if (!k.hot) put(c, frost(who), 0, -22);
        G.peep(c, who, 0, -10.6, 0.68, st);
      }
    },
  };
  /* Cold is something you can see. */
  const frost = who => { const g = big(who); return wear('SOUP', who, 'frost', g ? [-40, -20, 80, 44] : [-22, -12, 44, 26], k => k.at(0, 0, () => {
    k.shape('M-36 -1Q-38 -10 -27 -10Q-22 -17 -12 -13Q-3 -19 6 -13Q15 -17 22 -11Q36 -13 36 -1L32 1L30 15L26 2L21 1L18 10L14 2L4 1L1 17L-3 1L-12 2L-15 9L-18 2L-25 1L-28 19L-32 1Z', { tint: 'mist', tone: 'b', dark: 0.6, gap: 1.8, hw: 0.7, w: 1.6 });
    for (const [x, y] of [[-20, -6], [4, -8], [24, -5]]) k.line(P.open([x - 3, y], [x + 3, y]), 1.2, { color: 'sky' });
  }, g ? 1 : 0.56), { card: g ? 1.6 : 1.2 }); };
  /* Steam, on purpose. */
  function jet(c, x, y, e, u, t) { for (let i = 0; i < 4; i++) { const q = (1 - u) * 26 + i * 8 * (0.5 + u); put(c, puffy(i % 2), x + e * q, y - 6 - q * 0.62 + Math.sin(t + i) * 1.4, { sx: (0.7 + i * 0.22) * (0.5 + u * 0.6), sy: (0.7 + i * 0.22) * (0.5 + u * 0.6), alpha: clamp(u * 1.8, 0, 1) }); } }

  /* The great candle is the kind one buys once. */
  G.costumes.CANDLE = {
    draw(c, who, p, st) {
      const k = p.plate || { hot: true }, t = st.t, g = big(who), S = g ? 0.87 : 0.57, blown = k.gust > 0 ? k.gust / 34 : 0, act = p.act > 0 ? p.act / 20 : 0, body = clamp(-p.vx * 0.03 + (p.world && p.world.laid ? p.lean * 0.3 : 0), -0.34, 0.34) * p.face, lean = ((p.world && p.world.laid ? p.lean * 0.5 : -p.vx * 0.34) + (p.blown || 0) - (p.world && p.world.room ? blown * p.world.room.side * 0.9 : 0)) * p.face;
      put(c, wear('CANDLE', who, 'dish', g ? [-32, -12, 68, 14] : [-20, -8, 42, 9], (k2, d) => k2.at(0, 0, () => { k2.line(P.arc(28, -5, 6.4, -0.34, 0.34), 5.4, { even: true }); k2.line(P.arc(28, -5, 6.4, -0.34, 0.34), 2.4, { even: true, color: d.trim }); k2.shape('M-29 -9Q-24 0 -13 0H13Q24 0 29 -9Q0 -3 -29 -9Z', { tint: d.deep, tone: 'b', gap: 1.5, hw: 0.9, w: 1.7 }); k2.shape(P.oval(0, -8.4, 28, 3.4), { tint: d.trim, w: 1.3 }); }, S), { card: g ? 2 : 1.4 }), 0, 0);
      c.save(); c.translate(0, -7 * S); c.rotate(body);
      put(c, wear('CANDLE', who, 'wax', g ? [-22, -54, 44, 58] : [-14, -34, 28, 36], (k2, d) => k2.at(0, 0, () => {
        k2.shape('M-16 0V-46Q-16 -50 -12 -49Q-6 -52 0 -49Q7 -52 12 -49Q16 -50 16 -46V0Q0 5 -16 0Z', { tint: d.main, tone: 'column', gap: 2, hw: 1.1, w: 1.9 });
        k2.shape('M-16 -45Q-20 -36 -18 -26Q-15 -20 -12.6 -27L-12 -38Q-9 -32 -7 -39Q-3 -44 0 -40Q3 -34 6 -40Q9 -36 9.6 -22Q11 -12 14.6 -20Q18 -34 16 -46Q8 -52 0 -48Q-9 -52 -16 -45Z', { tint: PALE[who], tone: 'b', gap: 1.8, hw: 0.7, w: 1.3 }); k2.line('M0 -48V-55', 2, { even: true });
        k2.shape(P.oval(0, -21, 11.6, 12), { tint: d.deep, w: 1.2 });
      }, S), { card: g ? 2 : 1.4 }), 0, 0);
      G.peep(c, who, 0, -21 * S, g ? 0.86 : 0.6, st);
      if (k.hot) A.flame(c, 0, -52 * S, (g ? 0.86 : 0.68) * (1 + act * 0.5 * Math.abs(Math.sin(p.act * 0.9))), t, clamp(lean, -1.35, 1.35)); else smoke(c, 0, -56 * S, t, g ? 1 : 0.7);
      c.restore();
    },
  };
  function smoke(c, x, y, t, s) { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; for (const [w, col] of [[4.6, 'rgba(253,249,239,0.8)'], [1.6, PAL.ink]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); for (let i = 0; i <= 12; i++) { const yy = -i * 2.4, xx = Math.sin(i * 0.6 - t * 0.12) * i * 0.42; if (i) c.lineTo(xx, yy); else c.moveTo(xx, yy); } c.stroke(); } c.restore(); }

  /* The Special. It was like that when they found it. */
  G.costumes.SPECIAL = {
    draw(c, who, p, st) {
      const k = p.plate || { hot: true }, t = st.t, g = big(who), S = g ? 1 : 0.56, act = p.act > 0 ? p.act / 20 : 0; if (!k.hot) c.translate(Math.sin(t * 1.9) * 0.9, 0); const amp = 0.018 + Math.min(0.1, Math.abs(p.vx) * 0.026) + act * 0.16, skew = Math.sin(t * 0.42) * amp - p.vx * p.face * 0.05, squash = 1 + Math.sin(t * 0.42 + 1.2) * amp * 0.5, left = 1 - 0.8 * (k.done ? 1 : k.ate || 0);
      put(c, wear('SPECIAL', who, 'plate', g ? [-40, -9, 80, 11] : [-22, -6, 44, 7], (k2, d) => k2.at(0, 0, () => { k2.shape('M-37 -6Q-30 0 -16 0H16Q30 0 37 -6Q0 -10 -37 -6Z', { tint: 'card', tone: 'b', gap: 1.5, hw: 0.8, w: 1.6 }); k2.line('M-30 -4.6Q0 -1 30 -4.6', 1.4, { color: d.trim === 'crimson' ? 'crimson' : 'teal' }); }, g ? 1 : 0.56), { card: g ? 2 : 1.4 }), 0, 0);
      c.save(); c.translate(0, -5 * S); c.transform(1, 0, -skew * 1.6, squash * (0.45 + 0.55 * left), 0, 0);
      put(c, wear('SPECIAL', who, 'jelly', g ? [-36, -56, 72, 58] : [-21, -33, 42, 34], (k2, d) => k2.at(0, 0, () => {
        k2.shape('M-31 1Q-34 -14 -27 -25Q-27 -36 -17 -37Q-14 -47 0 -47Q14 -47 17 -37Q27 -36 27 -25Q34 -14 31 1Q0 6 -31 1Z', { tint: d.main, tone: 'round', gap: 2.1, hw: 1, w: 2 });
        k2.line('M-25 -26Q0 -19 25 -26M-15 -37Q0 -33 15 -37M-30 -9Q0 -2 30 -9', 1.1); k2.solid(P.oval(-19, -29, 2.8, 5.4, 0.5), PALE[who], 0.95); k2.solid(P.oval(-9, -42, 4, 1.9, -0.3), PALE[who], 0.95);
        k2.shape('M-29 -13Q-23 -19 -17 -13Q-23 -7 -29 -13L-34 -17V-9Z', { tint: 'sky', w: 1.1 }); k2.solid(P.circle(-20, -14, 1), 'ink');                                                                // a fish
        k2.shape('M18 -20Q25 -24 27 -17Q26 -11 19 -12Q15 -15 18 -20Z', { tint: 'card', w: 1.2 }); for (const x of [19.6, 22, 24.4]) k2.line(`M${x} -20V-12`, 0.8);                                                // somebody's teeth
        k2.shape(P.oval(0, -18, 12.6, 12.6), { tint: d.deep, w: 1.3 }); k2.shape('M-8 -46L-4 -54L0 -48L6 -55L9 -46L1 -43Z', { tint: 'sap', tone: 'b', gap: 1.4, hw: 0.8, w: 1.3 }); k2.shape(P.circle(0, -47, 4), { tint: 'crimson', tone: 'round', gap: 1.2, hw: 0.8, w: 1.2 });
      }, g ? 1 : 0.56), { card: g ? 2 : 1.4 }), 0, 0);
      if (!k.hot) put(c, frost(who), 0, -38 * S, { sx: 0.74 });
      G.peep(c, who, 0, -18 * S, g ? 0.98 : 0.62, st);
      if (g) { dot(c, 11, -36, 4.4, PAL.card); c.lineWidth = 1.1; c.strokeStyle = PAL.ink; c.beginPath(); c.arc(11, -36, 4.4, 0, TAU); c.stroke(); dot(c, 11 + Math.sin(t * 0.03) * 1.8, -36 + Math.cos(t * 0.047) * 1.4, 1.9, PAL.ink); }                // and that is looking at you
      c.restore();
    },
  };

  /* ---- what is left on the floor ---- */
  const flake = () => kept('flake', -8, -8, 16, 16, k => { for (let i = 0; i < 3; i++) { const q = i / 6 * TAU, x = Math.cos(q) * 6, y = Math.sin(q) * 6; k.line(P.open([-x, -y], [x, y]), 2, { even: true, color: 'prussian' }); } }, { card: 1.4 });
  const blob = () => kept('blob', -12, -5, 24, 10, k => k.shape('M-10 1Q-9 -3 -2 -2.6Q3 -4 8 -1.6Q12 1 5 2.4Q-4 4 -10 1Z', { tint: 'crimson', w: 1 }), { card: 0 });
  const rose = pot => kept('rose/' + (pot ? 1 : 0), -28, -28, 48, 40, k => {
    if (pot) { k.line('M0 -8V-14', 4, { even: true }); k.line('M0 -8V-14', 1.9, { even: true, color: 'sap' }); k.shape('M1 -9Q8 -9 10 -15Q3 -15 1 -9Z', { tint: 'sap', w: 0.9 }); k.shape('M-7 -9H7L5 5H-5Z', { tint: 'sienna', tone: 'r', gap: 1.4, hw: 0.8, w: 1.3 }); k.shape('M-8.4 -9H8.4V-12.4H-8.4Z', { tint: 'sienna', w: 1.1 }); }
    else { k.line('M-18 6L-19 2.6M-11 6.4L-10.4 10', 1.4); k.line('M-25 5Q-10 8 3 1', 4, { even: true }); k.line('M-24.4 5Q-10 7.8 3 1', 1.9, { even: true, color: 'sap' }); k.shape('M-15 5Q-17 -4 -8 -4Q-6 2 -15 5Z', { tint: 'sap', tone: 'b', gap: 1.4, hw: 0.7, w: 1 }); k.line('M-14 4L-9 -2.6', 0.7); k.shape('M-9 6.4Q-4 13 1 8Q-2 4 -9 6.4Z', { tint: 'sap', w: 1 }); }
    k.at(pot ? 0 : 8, pot ? -19 : -2, () => {
      k.shape('M-9 2Q-12 -4 -6 -7Q-4 -11 1 -9Q8 -11 9.6 -4.6Q13 0 9 4.6Q7 10 0 8.4Q-7 9 -9 2Z', { tint: 'crimson', tone: 'b', gap: 1.5, hw: 0.8, w: 1.5 });
      k.line('M-9 1.6Q-5 6 0 8.2M9.6 -4Q8 4 0 8.2M-6 -7Q-7 -2 -4.6 1M1 -9Q6 -7 5.6 -2', 1.1);
      k.shape('M-4.6 0Q-6 -5.6 0 -6Q6 -5.6 5.4 0Q4 4 0 4Q-4 4 -4.6 0Z', { tint: 'carmine', w: 1.1 }); k.line('M-2.6 0Q-2.4 -3.6 0.8 -3.4Q3.6 -2.4 2 0.4Q-0.2 2 -0.8 -0.4', 1);
    });
  }, { card: 1.4 });
  A.seen = (v, e) => {
    const w = v.d.world, p = e.who && w[e.who], q = w.room; if (!w) return;
    switch (e.kind) {
      case 'slop': for (let i = 0; i < 3; i++) v.note('drop', { x: e.x + v.rng.range(-5, 5), y: p.y + 6, vx: -Math.sign(p.vx) * v.rng.range(0.2, 1.4), vy: -v.rng.range(1, 2.6), g: 0.24, floor: F + v.rng.range(1, 9), a: 0, spin: 0, life: 150, r: v.rng.range(1.8, 3.4), draw(r, f, u) { const down = f.y >= f.floor - 0.5; r.c.save(); r.c.globalAlpha = clamp((1 - u) * 4, 0, 1); if (down) put(r.c, blob(), f.x, f.floor, { sx: f.r / 4, sy: f.r / 4 }); else { dot(r.c, f.x, f.y, f.r + 1, PAL.ink); dot(r.c, f.x, f.y, f.r, PAL.crimson); } r.c.restore(); } }); break;
      case 'snuff': v.puff(p.cx, p.y - 4, 4, 0.8); break;
      case 'sizzle': v.puff(p.cx - 16, F, 3, 0.9); v.puff(p.cx + 16, F, 3, 0.9); break;
      case 'tepid': for (let i = 0; i < 5; i++) v.note('flake', { x: p.cx + (i - 2) * p.w * 0.24, y: p.y - 6 - (i % 2) * 8, vx: v.rng.range(-0.3, 0.3), vy: 0.35, a: v.rng.range(0, 6), spin: 0.03, life: 70, draw(r, f, u) { put(r.c, flake(), f.x, f.y, { turn: f.a, alpha: 1 - u, sx: 0.9, sy: 0.9 }); } }); break;
      case 'returned': v.jolt(2); v.puff(e.x, F, 5, 1); break;
      case 'served': for (let i = 0; i < 6; i++) v.note('star', { x: e.x + (i - 2.5) * 12, y: 262, vx: (i - 2.5) * 0.5, vy: -v.rng.range(1.4, 2.8), g: 0.09, a: v.rng.range(0, 6), spin: 0.08, life: 46, draw(r, f, u) { put(r.c, kept('spark', -8, -8, 16, 16, k => k.shape(P.star(0, 0, 7, 3, 5), { tint: 'straw', w: 1.2 }), { card: 1 }), f.x, f.y, { turn: f.a, alpha: clamp((1 - u) * 3, 0, 1) }); } }); break;
      case 'flop': v.puff(e.x, F, 4, 0.8); break;
      case 'pickup': if (q) { const s = q.signs.find(o => o.word === e.word), x0 = q.X(s.b), left = e.who === 'edie'; v.note('slip', { x: x0, y: 236, life: 26, draw(r, f, u) { const k = ease.in(u); put(r.c, kept('slip', -17, -24, 34, 48, k2 => k2.shape(P.rect(-14, -21, 28, 42, 2), { tint: 'card', w: 1.4 }), { card: 1 }), lerp(x0, left ? 84 : 876, k), 236 - Math.sin(u * Math.PI) * 34, { turn: k * (left ? -0.9 : 0.9), sx: 1 - k * 0.3, sy: 1 - k * 0.3 }); picture(r.c, e.word, lerp(x0, left ? 84 : 876, k), 246 - Math.sin(u * Math.PI) * 34, 0.36 * (1 - k * 0.3)); } }); } break;
      case 'boing': if (p && q) v.puff(p.cx - Math.sign(p.vx) * p.w * 0.5, p.cy, 5, 1); break;
      case 'spoon': v.burst(480 + (e.n - 4.5) * 40, N.TOP + 47, 16, 'straw'); break;
      case 'gust': v.jolt(1.5); break;
      /* one of them still has the pot on */
      case 'adored': for (let i = 0; i < 13; i++) { const to = 206 + i * 46 + v.rng.range(-14, 14), up = v.rng.range(9.6, 11.6); v.note('rose', { x: to + v.rng.range(-70, 70), y: 470 + i % 4 * 26, to, vy: -up, vx: 0, g: 0.26, floor: N.TOP + 3 + (i * 7) % 10, a: v.rng.range(0, 6), spin: v.rng.range(-0.14, 0.14), life: 330, pot: i === 7, draw(r, f, u) { if (!f.vx && f.vy < 0) f.vx = (f.to - f.x) / 70; const down = Math.abs(f.vy) < 0.4 && f.y > f.floor - 1; put(r.c, rose(f.pot), f.x, f.y, { turn: down ? 0 : f.a, sx: 1.3, sy: 1.3, alpha: clamp((1 - u) * 8, 0, 1) }); } }); } break;
      default:
    }
  };

  /* Some of this goes out on hire to act 7. */
  Object.assign(A, { lady, her, reach });
})(globalThis.G = globalThis.G || {});
