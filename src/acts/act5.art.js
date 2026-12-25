/* act5.art.js: a school hall, a painted Bethlehem, eleven yards of sacking, and the two of them at seven. */
(function (G) {
  'use strict';
  const { P, PAL, STAGE: S } = G, { keep, bake, put } = G.ink, { clamp, lerp, ease, approach, TAU } = G.util, X = G.scenery, F = S.floor;
  const sharp = G.people.sharp, A = G.art5 = {};
  const other = id => (id === 'edie' ? 'gus' : 'edie');

  /* ---- faces, aged seven ----
     Drawn round the middle, about ten units across the cheek. The pupils go in live. */
  const EYE = { edie: [[-2.4, -0.6, 2.8, 3.5], [5.4, -0.8, 2.4, 3.2]], gus: [[-2.1, -0.8, 2.6, 3.1], [5, -1, 2.2, 2.8]] };
  const BROW = { plain: [0, 0], glad: [-0.9, 0.3], laugh: [-1.3, 0], shout: [-1.3, -0.7], worry: [-0.9, 1.7], sad: [-0.3, 1.9], shut: [0.6, 0], smug: [-0.2, -1.2] };
  function features(k, who, mood) {
    const e = who === 'edie', x = 2.4, y = e ? 5.6 : 6.4;
    for (const [ex, ey, rx, ry] of EYE[who]) {
      if (mood === 'shut') k.line(`M${ex - rx} ${ey + 0.8}Q${ex} ${ey + 2.6} ${ex + rx} ${ey + 0.8}`, 1);
      else if (mood === 'laugh') k.line(`M${ex - rx} ${ey + 1.4}Q${ex} ${ey - 2.6} ${ex + rx} ${ey + 1.4}`, 1.3);
      else k.shape(P.oval(ex, ey, rx, ry), { w: 0.8, wob: 0.1 });
    }
    const [up, tilt] = BROW[mood] || BROW.plain;
    EYE[who].forEach(([ex, ey, rx, ry], i) => { const s = i ? -1 : 1, by = ey - ry - 1.5 + up; k.line(`M${ex - rx * 0.9} ${by + s * tilt * 0.6 + 0.5}Q${ex} ${by - 0.9} ${ex + rx * 0.9} ${by - s * tilt * 0.6 + 0.5}`, e ? 1 : 1.25, { color: e ? 'sienna' : 'umber' }); });
    if (e) { k.line('M3.2 1.6Q5.2 2.9 3.2 3.4', 0.9); for (const [fx, fy] of [[-5.8, 2.7], [-4.3, 3.7], [-6.6, 4.4], [7.6, 2.4], [8.6, 3.6]]) k.solid(P.circle(fx, fy, 0.42), 'sienna', 0.9); }
    else { k.shape(P.oval(3.7, 2.3, 2, 1.6), { tint: 'blush', w: 0.85, wob: 0.1 }); if (mood !== 'laugh' && mood !== 'shout') k.solid('M-0.9 4.7Q1 3.9 3 4.4Q5.2 3.8 7 4.5Q7.5 5.9 6 5.7Q5.3 7.4 4.3 5.7Q2.6 6.6 1.2 5.7Q-1.2 6.4 -0.9 4.7Z', '#fffefa'); }        // milk. The other kind comes later
    switch (mood) {
      case 'glad': k.shape(`M${x - 4} ${y - 0.3}Q${x} ${y + 1.2} ${x + 4.2} ${y - 0.8}Q${x + 2.8} ${y + 3} ${x - 0.2} ${y + 2.9}Q${x - 3} ${y + 2.4} ${x - 4} ${y - 0.3}Z`, { tint: 'card', w: 0.85 }); k.solid(P.rect(x + 0.1, y + 0.7, 1.7, 1.7), 'wine'); break;                  // one missing
      case 'laugh': k.shape(`M${x - 4.8} ${y - 1.5}Q${x} ${y - 0.4} ${x + 4.8} ${y - 1.9}Q${x + 3.6} ${y + 4} ${x - 0.3} ${y + 3.8}Q${x - 3.9} ${y + 3.2} ${x - 4.8} ${y - 1.5}Z`, { tint: 'wine', w: 0.95 }); k.solid(`M${x - 3.8} ${y - 1.1}Q${x} ${y - 0.2} ${x + 3.8} ${y - 1.4}L${x + 3.4} ${y + 0.3}Q${x} ${y + 1} ${x - 3.4} ${y + 0.4}Z`, 'card'); k.solid(P.rect(x + 0.2, y - 0.9, 1.7, 1.7), 'wine'); k.solid(P.oval(x - 0.2, y + 2.8, 2.1, 0.9), 'carmine'); break;
      case 'shout': k.shape(P.oval(x + 0.4, y + 0.9, 2.9, 3), { tint: 'wine', w: 0.95 }); k.solid(P.oval(x + 0.3, y + 2.6, 1.7, 0.9), 'carmine'); break;
      case 'worry': k.line(`M${x - 2.8} ${y + 1.4}Q${x - 1.2} ${y - 0.3} ${x} ${y + 1}Q${x + 1.4} ${y + 2.2} ${x + 2.8} ${y + 0.7}`, 1); break;
      case 'sad': k.line(`M${x - 2.8} ${y + 2}Q${x} ${y - 0.9} ${x + 2.8} ${y + 1.7}`, 1.05); break;
      case 'smug': k.line(`M${x - 2.6} ${y + 0.9}Q${x + 1.2} ${y + 2.3} ${x + 3.8} ${y - 0.7}`, 1.1); break;
      default: k.line(`M${x - 2.2} ${y + 0.8}Q${x + 0.4} ${y + 1.9} ${x + 2.6} ${y + 0.4}`, 1);
    }
  }
  const FACE = {
    edie(k, mood) {
      k.shape('M-10 -2.6Q-10.2 -10.4 0 -10.6Q10 -10.4 10.4 -1.8Q10.4 5.6 5.6 8.9Q2 11 -2 9.8Q-9.4 6.8 -10 -2.6Z', { tint: 'flesh', tone: 'l', dark: 0.22, gap: 1.8, hw: 0.55, w: 1.1 });
      k.tint(P.circle(-5.2, 3.8, 2.7), 'blush', { card: false, alpha: 0.6, slip: 0 }); k.tint(P.circle(8, 3.4, 1.9), 'blush', { card: false, alpha: 0.55, slip: 0 }); features(k, 'edie', mood);
    },
    gus(k, mood) {
      k.shape('M-9 -2.6Q-9.2 -9.6 0 -9.8Q9.2 -9.6 9.6 -1.8Q9.8 5.4 5.2 8.8Q1.6 10.8 -2.2 9.4Q-8.8 6.2 -9 -2.6Z', { tint: 'flesh', tone: 'l', dark: 0.22, gap: 1.8, hw: 0.55, w: 1.1 });
      k.tint(P.circle(-4.8, 3.6, 2.7), 'blush', { card: false, alpha: 0.75, slip: 0 }); k.tint(P.circle(7.8, 3.2, 1.8), 'blush', { card: false, alpha: 0.7, slip: 0 }); features(k, 'gus', mood);
    },
  };
  const face = (who, mood) => keep(`kid/face/${who}/${mood}`, () => sharp(() => bake(-13, -14, 27, 28, k => FACE[who](k, mood), { card: 0, seed: who === 'edie' ? 3 : 4, grain: 0.2 })));
  function pupils(c, who, mood, look, s, x, y) {
    if (mood === 'shut' || mood === 'laugh') return; const r = who === 'edie' ? 1.5 : 1.4;
    for (const [ex, ey, rx, ry] of EYE[who]) { const px = x + (ex + clamp(look[0], -1, 1) * (rx - r * 0.85)) * s, py = y + (ey + clamp(look[1], -1, 1) * (ry - r)) * s; c.fillStyle = PAL.ink; c.beginPath(); c.arc(px, py, r * s, 0, TAU); c.fill(); c.fillStyle = PAL.card; c.beginPath(); c.arc(px + 0.5 * s, py - 0.5 * s, 0.45 * s, 0, TAU); c.fill(); }
  }
  /* A face in a hole. Whoever is seven gets their own face back; anybody older gets the usual one. */
  const bare = (c, who, x, y, s, st) => { put(c, face(who, st.mood), x, y, { sx: s, sy: s }); pupils(c, who, st.mood, st.look, s, x, y); };
  const peep = (c, who, x, y, s, st, p) => (p.world && !p.world.young ? G.peep : bare)(c, who, x, y, s, st);
  /* Her hair, for a costume that has none of its own. */
  const locks = at => keep('kid/locks/' + at, () => sharp(() => bake(-23, -15, 46, 32, k => {
    if (at === 'front') { k.shape('M-11.8 1.2Q-13 -12.4 -0.6 -12.8Q11 -12.6 11 -1.2Q8.6 -5.6 3.4 -8.2Q1 -5.2 -4 -4.4Q-9.4 -3.6 -11.8 1.2Z', { tint: 'sienna', tone: 't', dark: 0.5, gap: 1.4, hw: 0.7, angle: 0.24, w: 1.1 }); k.line('M3.4 -8.2Q1.6 -10.8 0.4 -12.6', 0.9); k.line('M-3.4 -11.4Q-7 -8.4 -8.8 -3.8', 0.7); return; }
    for (const q of [-1, 1]) {
      for (const [x, y, w] of [[18.4, 9.2, 2.2], [16, 6.6, 2.9], [12.8, 3.6, 3.4]]) k.shape(P.circle(q * x, y, w), { tint: 'sienna', tone: 'round', gap: 1.3, hw: 0.7, w: 0.95 });
      k.shape(`M${q * 17.6} 8.4L${q * 21.6} 6.4L${q * 21} 10.6ZM${q * 17.6} 8.4L${q * 15.2} 12L${q * 19} 12.6Z`, { tint: 'crimson', w: 0.8 });
    }
    k.shape('M-12 2.2Q-14 -11.8 -1.4 -12.8Q11.4 -12.4 11 1.2Q11 6.2 8 8.6H-9.6Q-12 6.2 -12 2.2Z', { tint: 'sienna', tone: 'b', dark: 0.8, gap: 1.5, hw: 0.7, w: 1.1 });
  }, { card: 0, seed: 11, grain: 0.2 })));

  /* ---- the rest of them ---- */
  const HEAD = {
    edie(k, mood) {
      k.shape('M-11 -8Q-13 -22 -0.4 -23Q12.4 -22.6 12 -9Q12 -4 9 -1.6H-8.6Q-11 -4 -11 -8Z', { tint: 'sienna', tone: 'b', dark: 0.8, gap: 1.5, hw: 0.7, w: 1.1 });
      k.at(1, -10.2, () => FACE.edie(k, mood));
      k.shape('M-10.8 -9Q-12 -22.6 0.4 -23Q12 -22.8 12 -11.4Q9.6 -15.8 4.4 -18.4Q2 -15.4 -3 -14.6Q-8.4 -13.8 -10.8 -9Z', { tint: 'sienna', tone: 't', dark: 0.5, gap: 1.4, hw: 0.7, angle: 0.24, w: 1.1 });
      k.line('M4.4 -18.4Q2.6 -21 1.4 -22.8', 0.9); k.line('M-2.4 -21.6Q-6 -18.6 -7.8 -14', 0.7); k.line('M7 -21Q10 -17.6 11 -14', 0.7);
      k.shape('M-10.4 -17.4Q-6 -25.4 1.4 -25.2Q8.6 -25 11.6 -18.4L10.2 -16.8Q6.8 -22 1 -22.2Q-5 -22.2 -8.8 -15.8Z', { tint: 'gamboge', tone: 'b', gap: 1.3, hw: 0.7, w: 1 });
      k.shape('M-6.8 -22.6L-13.4 -26.4Q-14.4 -21.6 -11.6 -18.4Z', { tint: 'gamboge', tone: 'l', gap: 1.3, hw: 0.7, w: 1 }); k.shape('M-6.8 -22.6L-5.8 -29.6Q-1.8 -28.6 -1.2 -24.4Z', { tint: 'gamboge', tone: 'r', gap: 1.3, hw: 0.7, w: 1 }); k.shape(P.circle(-6.6, -22.8, 1.9), { tint: 'honey', w: 0.8 });
    },
    gus(k, mood) {
      k.shape('M9.4 -13.6Q16.6 -16.4 16.2 -9.6Q15.2 -4.6 9.2 -6.4Z', { tint: 'flesh', w: 1.05 }); k.line('M11 -11.6Q14.2 -12.6 13.8 -9.2', 0.75);
      k.shape(P.circle(0.4, -11, 9.6), { tint: 'umber', w: 1 });
      k.at(0.8, -9.4, () => FACE.gus(k, mood));
      k.shape('M-7.6 -13.4Q-15.8 -17.6 -15.6 -9.4Q-14.4 -3 -7.4 -5.4Z', { tint: 'flesh', tone: 'l', dark: 0.4, gap: 1.4, hw: 0.5, w: 1.1 }); k.line('M-9.4 -11.6Q-13.2 -13 -12.6 -8.6Q-12 -6.6 -9.8 -7.4', 0.85);
      k.shape('M-9 -10.4Q-10 -18.4 -2 -19.4L10 -18Q10.6 -14.8 9.6 -12.4Q7.4 -15.4 3.6 -15Q0.6 -13 -3 -14.4Q-6.8 -14.6 -9 -10.4Z', { tint: 'umber', tone: 'b', gap: 1.2, hw: 0.7, w: 0.95 });
      k.shape('M-9.6 -15.6Q-9.6 -24.6 0.6 -25Q10.8 -24.8 10.8 -16.8Q0.6 -19.4 -9.6 -15.6Z', { tint: 'teal', tone: 'column', gap: 1.5, hw: 0.8, angle: 0.25, w: 1.15 }); k.line('M0.6 -25Q-1.6 -21 -1.4 -17.8M0.6 -25Q5 -21.6 5.6 -18', 0.75); k.solid(P.circle(0.6, -25.4, 1.3), 'prussian');
      k.shape('M5.4 -18.4Q14.4 -19.2 17.4 -15.2Q12.4 -14 9 -15.2Z', { tint: 'prussian', w: 1 }); k.shape('M1 -22.4H5L4.6 -19.6L3 -18.4L1.4 -19.6Z', { tint: 'straw', w: 0.6 });
    },
  };
  const head = (who, mood) => keep(`kid/head/${who}/${mood}`, () => sharp(() => bake(-18, -31, 37, 33, k => HEAD[who](k, mood), { card: 1.6, seed: who === 'edie' ? 11 : 12 })));
  const PART = {
    'edie/body': () => bake(-14, -39, 28, 30, k => {
      k.shape('M-5.8 -35.4Q0 -37.8 6.2 -35.4Q8 -30 7.8 -25.4L12.8 -13.6Q0 -9.4 -12.4 -13.6L-7.8 -25.4Q-8 -30 -5.8 -35.4Z', { tint: 'gamboge', tone: 'l', dark: 0.9, gap: 1.6, hw: 0.8, angle: 0.02, w: 1.25 });
      for (const [a, b] of [[-5, -8], [-1.6, -2.8], [2, 3], [5.2, 8.2]]) k.line(`M${a} -24L${b} -12.6`, 0.85); k.shape('M-8 -26.4Q0 -24.6 8 -26.4L8.2 -23.4Q0 -21.6 -8.4 -23.4Z', { tint: 'honey', w: 0.9 });
      k.shape('M-5 -36.2L2 -31L8 -36L5 -37.8H-2.4Z', { tint: 'card', w: 0.9 }); k.shape('M2.2 -32.6L-2.6 -35.2Q-3.4 -32.4 -2.2 -30Z', { tint: 'crimson', w: 0.8 }); k.shape('M2.2 -32.6L7 -35.2Q7.8 -32.4 6.8 -30Z', { tint: 'crimson', w: 0.8 }); k.solid(P.circle(2.2, -32.6, 1.2), 'wine');
      k.shape('M4.6 -21.4L9 -21L9.6 -16.4L5.2 -16.8Z', { tint: 'honey', w: 0.75 }); k.line('M6 -21.2L5.2 -25.4M6 -24L8.4 -26.6', 1.2, { color: 'umber' });                                                    // a pocket, and what is in it
    }, { seed: 21, card: 1.6 }),
    'edie/arm': () => bake(-5, -5, 10, 24, k => { k.shape('M-1.8 3H1.8L1.6 13.4H-1.6Z', { tint: 'flesh', w: 0.95 }); k.shape('M-2.4 12.6Q-3.2 15.6 -1.8 17Q0.2 18 2 16.8Q3 15.2 2 12.6Z', { tint: 'flesh', w: 0.95 }); k.shape('M-3.2 -2Q0 -4.6 3.4 -2Q5 2.6 3 6H-3Q-4.8 2.6 -3.2 -2Z', { tint: 'card', tone: 'r', dark: 0.6, gap: 1.4, hw: 0.6, w: 1.05 }); k.line('M-2.6 5H2.6', 0.7); }, { seed: 22, card: 1.5 }),
    'edie/leg': () => bake(-6, -4, 14, 22, k => { k.shape('M-2.4 -2H2.4L2 6H-2Z', { tint: 'flesh', w: 0.95 }); k.shape('M-1.6 1.2L1.6 2.6L1 4L-2 2.6Z', { tint: 'rose', w: 0.6 }); k.shape('M-2.5 5H2.5L2.3 12.8H-2.3Z', { tint: 'card', tone: 'r', dark: 0.5, gap: 1.3, hw: 0.5, w: 0.95 }); k.line('M-2.3 6.8H2.3', 0.6); k.shape('M-3.2 12H2.4Q6.6 12.4 6.6 15H-3.2Z', { tint: 'ink', w: 0.7, slip: 0 }); k.line('M-1 12.4L2.4 11', 1.1); }, { seed: 23, card: 1.5 }),
    'edie/plait': () => bake(-6, -3, 12, 28, k => {
      for (let i = 0; i < 4; i++) {
        const y = 1.8 + i * 3.8, r = 3.5 - i * 0.28;
        k.shape(`M${-r} ${y - 1.6}Q0 ${y - 3.6} ${r} ${y - 1.6}Q${r + 0.4} ${y + 1.4} 0 ${y + 2.8}Q${-r - 0.4} ${y + 1.4} ${-r} ${y - 1.6}Z`, { tint: 'sienna', tone: 'r', gap: 1.2, hw: 0.7, w: 0.95 }); k.line(`M${-r * 0.5} ${y - 1.6}L0 ${y + 1.6}L${r * 0.5} ${y - 1.6}`, 0.6);
      }
      k.shape('M-2 16.6Q-3.2 21 0 23.6Q3.2 21 2 16.6Z', { tint: 'sienna', w: 0.95 }); k.shape('M0 16L-4.8 13.6Q-5.6 17 -3.8 19Z', { tint: 'crimson', w: 0.8 }); k.shape('M0 16L4.8 13.6Q5.6 17 3.8 19Z', { tint: 'crimson', w: 0.8 }); k.solid(P.circle(0, 16, 1.2), 'wine');
    }, { seed: 24, card: 1.4 }),
    'gus/body': () => bake(-13, -24, 27, 22, k => {
      k.shape('M-6.4 -20.8Q0.4 -23 7.2 -20.8Q10.8 -14.4 11.6 -6.4Q0 -2.6 -11.4 -6.4Q-10.6 -14.4 -6.4 -20.8Z', { tint: 'teal', tone: 'column', gap: 1.7, hw: 0.9, angle: 0.25, w: 1.25 });
      for (const x of [-5, 0.4, 5.8]) for (let y = -16; y < -8; y += 3.6) k.line(`M${x - 1.4} ${y}Q${x} ${y + 2} ${x + 1.4} ${y}Q${x} ${y + 4} ${x - 1.4} ${y + 3.6}`, 0.55);
      k.shape('M-11 -9Q0 -5.4 11.2 -9L11.8 -5.6Q0 -1.8 -11.6 -5.6Z', { tint: 'prussian', w: 1 }); for (let x = -9; x < 11; x += 2.7) k.line(`M${x} ${-7.6 + (100 - x * x) * 0.016}V${-5.2 + (100 - x * x) * 0.02}`, 0.6);
      k.shape('M-3.6 -22.2L1.6 -15.4L6 -22Z', { tint: 'card', w: 0.9 }); k.shape('M0.6 -20.4L3 -20.2L3.4 -14L1.4 -12.6L-0.4 -14.6Z', { tint: 'crimson', w: 0.8 });
    }, { seed: 31, card: 1.6 }),
    /* sleeves for somebody a good deal bigger */
    'gus/arm': () => bake(-6, -5, 12, 27, k => { k.shape('M-3.4 -2Q0 -4.8 3.8 -2Q4.8 6 4.2 12H-3.6Q-4.6 6 -3.4 -2Z', { tint: 'teal', tone: 'r', gap: 1.5, hw: 0.8, w: 1.1 }); k.shape('M-4 10.6H4.6L5 15.6Q4 19.8 1 19.4Q-3 20.4 -4.4 16.6Z', { tint: 'prussian', w: 1 }); for (const x of [-2, 0.4, 2.8]) k.line(`M${x} 11.4V18`, 0.6); }, { seed: 32, card: 1.5 }),
    'gus/leg': () => bake(-6, -5, 15, 17, k => { k.shape('M-2.4 -3H2.4V3H-2.4Z', { tint: 'flesh', w: 0.9 }); k.shape('M-3 2.4Q0 0.8 3.2 2.4L3 5.4H-2.8Z', { tint: 'pearl', tone: 'r', gap: 1.1, hw: 0.6, w: 0.9 }); k.shape('M-3.8 4.6Q0 3.4 3.4 4.4Q8.6 5.6 8.6 9H-3.8Z', { tint: 'umber', tone: 'b', gap: 1.3, hw: 0.8, w: 1.05 }); k.line('M1.6 4.6L3 6.4', 0.7); }, { seed: 33, card: 1.5 }),
    'gus/leg2': () => bake(-6, -5, 15, 17, k => { k.shape('M-2.4 -3H2.4V6H-2.4Z', { tint: 'flesh', w: 0.9 }); k.shape('M-3.6 3.6Q0 5.4 3.8 3.6L3.4 6H-3.2Z', { tint: 'pearl', w: 0.9 }); k.shape('M-3.8 4.8Q0 3.8 3.4 4.6Q8.6 5.6 8.6 9H-3.8Z', { tint: 'umber', tone: 'b', gap: 1.3, hw: 0.8, w: 1.05 }); k.line('M1.6 4.6L3 6.4', 0.7); }, { seed: 34, card: 1.5 }),
  };
  const part = n => keep('kid/' + n, () => sharp(PART[n]));
  const BUILD = {
    edie: { hip: -15, neck: [0.6, -34.6], tilt: -0.07, arm1: [-5.4, -32.8], arm2: [7, -32.4], legs: [-3.4, 3.4], reach: 16 },
    gus: { hip: -9, neck: [0.6, -19.4], tilt: 0, arm1: [-6.8, -18], arm2: [8.4, -17], legs: [-4, 4], reach: 18 },
  };
  /* Same two people, same joints, shorter legs. */
  class Kid extends G.people.Puppet {
    constructor(who) { super(who); this.gait = who === 'edie' ? 0.1 : 0.125; this.swing = 0; this.drag = 0; }
    update(p, dt, view) {
      const who = this.who; this.who = 'edie'; super.update(p, dt, view); this.who = who;                  // neither of them waddles yet
      const pull = clamp(-p.vx * p.face * 0.16 + (p.ground ? 0 : (p.vy || 0) * 0.08), -1.1, 1.1); this.drag = (this.drag + (pull - this.swing) * 0.12 * dt) * Math.pow(0.84, dt); this.swing += this.drag * dt;
    }
    draw(c, x, y, p) {
      const who = this.who, e = who === 'edie', j = this.j, b = BUILD[who], mood = this.mood(p), flat = p.flat > 0 ? (p.flat > 8 ? 1 : p.flat / 8) : 0;
      c.save(); c.translate(x, y); c.scale(p.face * (1 + 0.75 * flat), 1 - 0.84 * flat); if (p.squash) c.scale(1 + p.squash * 0.5, 1 - p.squash);
      /* a deep bow in somebody else's jumper: the sleeve goes along the floor, not through it */
      const room = -(b.hip + b.arm2[0] * Math.sin(j.tip) + (b.arm2[1] - b.hip) * Math.cos(j.tip)) / (b.reach - 1), a2 = j.tip > 0.25 && room < 1 ? Math.min(j.a2, -Math.acos(Math.max(0, room)) - j.tip) : j.a2;
      put(c, part(who + (e ? '/leg' : '/leg2')), b.legs[0], b.hip, { turn: -j.l2 }); put(c, part(who + '/leg'), b.legs[1], b.hip, { turn: -j.l1 });
      c.translate(0, b.hip + j.bob); c.rotate(j.tip); c.translate(0, -b.hip);
      put(c, part(who + '/arm'), b.arm1[0], b.arm1[1], { turn: j.a1 }); put(c, part(who + '/body'), 0, 0);
      put(c, part(who + '/arm'), b.arm2[0], b.arm2[1], { turn: a2, sx: e ? 1 : 0.84, sy: 1 + 0.5 * clamp((-1.9 - j.a2) / 0.6, 0, 1) });          // under the chin, and out of the way of what the face is doing. Right up, it stretches
      c.save(); c.translate(b.neck[0], b.neck[1]); c.rotate(j.nod + b.tilt);
      if (e) { put(c, part('edie/plait'), -9.6, -8, { turn: 0.32 + this.swing }); put(c, part('edie/plait'), 10, -7.4, { turn: -0.24 + this.swing * 0.8, sx: 0.9, sy: 0.92 }); }
      put(c, head(who, mood), 0, 0); pupils(c, who, mood, this.look, 1, e ? 1 : 0.8, e ? -10.2 : -9.4); c.restore(); c.restore();
    }
    hand(p) { const b = BUILD[this.who], a = this.j.a2; return { x: p.cx + p.face * (b.arm2[0] - Math.sin(a) * b.reach), y: p.feet + b.arm2[1] + Math.cos(a) * b.reach }; }
  }
  G.DRESS.school = who => new Kid(who);
  /* Their own faces, for anybody else who has a hole to put one in. */
  G.DRESS.school.peep = (c, who, x, y, s, st) => { const her = who === 'edie', o = { sx: s, sy: s }; if (her) put(c, locks('back'), x, y, o); bare(c, who, x, y, s, st); if (her) put(c, locks('front'), x, y, o); };
  /* Me, Miss. Me. Me. */
  G.people.POSES.me = (to, q) => { const h = Math.abs(Math.sin(q.t * 0.24 + (q.who === 'gus' ? 1.3 : 0))); to.a2 = -2.6 + Math.sin(q.t * 0.5) * 0.14; to.a1 = 0.5; to.bob = -h * 5; to.l1 = -0.12 * h; to.l2 = 0.12 * h; to.nod = -0.16; };

  /* ---- star, sheep ---- */
  const C = G.costumes, DYE = G.DYE;
  const spark = (c, x, y, r, a) => { c.save(); c.translate(x, y); c.rotate(a || 0); c.fillStyle = PAL.card; c.strokeStyle = PAL.ink; c.lineWidth = 0.7; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.26 : r, t = (i / 8) * TAU; c[i ? 'lineTo' : 'moveTo'](Math.cos(t) * q, Math.sin(t) * q); } c.closePath(); c.stroke(); c.fill(); c.restore(); };
  const starArt = who => keep('costume/STAR/' + who, () => sharp(() => bake(-25, -45, 50, 46, k => k.at(0, -19.6, () => {
    const d = DYE[who], pts = P.star(0, 0, 23, 11.6, 5)[0].pts, n = pts.length;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], deep = i % 2 === 1; k.shape(P.poly([0, 0], a, b), { tint: deep ? d.deep : who === 'edie' ? 'gamboge' : 'teal', tone: deep ? 'even' : null, gap: 1.5, hw: 0.55, angle: 0.1 * i, w: 0.6 }); }
    k.line(P.star(0, 0, 23, 11.6, 5), 1.7);
    for (let i = 0; i < n; i += 2) { const [x, y] = pts[i]; k.shape(P.circle(x * 0.8, y * 0.8, 1.5), { tint: 'card', w: 0.6 }); }
    k.shape(P.star(0, 0.4, 12.4, 11, 14), { tint: 'straw', w: 0.9 });
  }), { card: 1.8, seed: 51 })));
  C.STAR = {
    draw(c, who, p, st) {
      const s = p.w / 38, sway = Math.sin(st.t * 0.05) * 0.05 + clamp((p.vx || 0) * p.face * -0.07, -0.22, 0.22) - (p.lean || 0) * p.face * 0.7, pop = p.act > 0 ? Math.sin(p.act / 24 * Math.PI) : 0;
      if (p.world && !st.again) { c.strokeStyle = 'rgba(27,20,16,0.75)'; c.lineWidth = 0.9; for (const x of [-7, 7]) { c.beginPath(); c.moveTo(x * s * 0.4, -30 * s); c.lineTo(x * 1.4, -620); c.stroke(); } }
      c.save(); c.translate(0, -p.h / 2 - 0.6 * s); c.rotate(sway); c.scale(s * (1 + pop * 0.16), s * (1 + pop * 0.16)); put(c, starArt(who), 0, 19.6); peep(c, who, 0, 0.6, 0.9, st, p); c.restore();
      if (!p.world) return;
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU - TAU / 4, u = (st.t * 0.011 + i * 0.37) % 1, k = Math.sin(u * Math.PI) * (0.55 + pop * 0.9); if (k > 0.15) spark(c, Math.cos(a) * (27 + pop * 9) * s, -p.h / 2 + Math.sin(a) * (27 + pop * 9) * s, 4.6 * k * s, u * 1.2); }
    },
  };
  /* Cotton wool and flour paste. All sizes: everything goes by p.w and p.h. */
  const WOOL = [[-13, -15.6, 5.2], [-10, -21, 5.4], [-3, -23.2, 5.8], [4, -21.6, 5.4], [-12, -11.6, 4.8], [-5, -10.4, 5.2], [3, -10.6, 5], [-4.4, -16.4, 8.2], [4.4, -15.4, 6]];
  const thin = sx => 1.1 / Math.max(1, Math.sqrt(sx));
  const woolly = (name, who, sx, sy, box, draw) => keep(`costume/SHEEP/${who}/${name}/${sx.toFixed(2)}/${sy.toFixed(2)}`, () => sharp(() => bake(box[0] * sx, box[1] * sy, box[2] * sx, box[3] * sy, (k, c) => { c.scale(sx, sy); draw(k, thin(sx), DYE[who]); }, { card: 1.5, seed: 52 + name.length })));
  const fleece = (who, sx, sy) => woolly('body', who, sx, sy, [-22, -32, 44, 30], (k, w) => {
    for (const [x, y, r] of WOOL) k.shape(P.circle(x, y, r), { tint: 'pearl', w: w * 1.5 });
    for (const [x, y, r] of WOOL) { k.shape(P.circle(x, y, r - 0.6), { tint: 'card', w: 0 }); k.hatch(P.circle(x, y, r - 0.6), { tone: 'br', gap: 1.6, w: 0.5, alpha: 0.6 }); k.line(P.arc(x + 0.4, y, r * 0.55, 0.1, 0.85), w * 0.75); }
  });
  const hood = (who, sx, sy) => woolly('hood', who, sx, sy, [-14, -18, 29, 32], (k, w, d) => {
    for (const s of [-1, 1]) k.shape(`M${s * 6.6} -4Q${s * 13} -7 ${s * 12.6} -0.8Q${s * 10.6} 2.4 ${s * 6.6} 0Z`, { tint: s < 0 ? 'pearl' : 'rose', w });
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - 0.3; k.shape(P.circle(0.4 + Math.cos(a) * 7.6, Math.sin(a) * 7.4, 3), { tint: 'card', tone: 'br', dark: 0.7, gap: 1.4, hw: 0.45, w }); }
    k.shape(P.circle(0.4, 0, 8), { tint: 'card', w: 0 }); k.shape('M-6.4 8Q1 12.4 9 7.6L9.6 10.2Q1 15.2 -7 10.8Z', { tint: d.main, w });
    if (who === 'gus') { k.shape('M-6.4 -8Q-6 -14.6 0.8 -14.8Q7.6 -14.6 8 -8.6Q0.8 -10.6 -6.4 -8Z', { tint: d.main, tone: 'column', gap: 1.3, hw: 0.6, angle: 0.25, w }); k.shape('M4.6 -9.6Q11 -10.2 13 -7.4Q9.6 -6.6 6.8 -7.4Z', { tint: d.deep, w: w * 0.9 }); }
    else { k.shape('M0 -9L-6.4 -13.4Q-7 -8.8 -5.4 -6.6Z', { tint: d.main, w }); k.shape('M0 -9L6.4 -13.4Q7 -8.8 5.4 -6.6Z', { tint: d.main, w }); k.shape(P.circle(0, -9, 1.7), { tint: d.deep, w }); }
  });
  const hoof = (sx, sy) => woolly('leg', 'any', sx, sy, [-3, -3, 7, 13], k => { k.shape('M-1.8 -2H1.8L1.6 7H-1.6Z', { tint: 'iron', tone: 'r', gap: 1, hw: 0.6, w: 0.8 }); k.shape('M-2.2 6.4H2.8V9H-2.2Z', { tint: 'ink', w: 0.6, slip: 0 }); });
  const tuft = (sx, sy) => woolly('tail', 'any', sx, sy, [-7, -4, 9, 9], (k, w) => { for (const [x, y, r] of [[-1, 0, 2.6], [-3, 1.6, 2.8]]) k.shape(P.circle(x, y, r), { tint: 'card', tone: 'br', gap: 1.3, hw: 0.5, w }); });
  C.SHEEP = {
    draw(c, who, p, st) {
      const sx = p.w / 36, sy = p.h / 28, air = !p.ground, walk = (p.x || 0) * 0.17 / sx, go = clamp(Math.abs(p.vx || 0) / 1.6, 0, 1), shy = p.shy > 0 ? 1 : 0, shake = shy ? Math.sin(st.t * 1.6) * 0.7 : 0;
      const bob = air ? 0 : Math.abs(Math.sin(walk)) * 2.2 * go * sy, tip = air ? clamp((p.vy || 0) * 0.045, -0.3, 0.34) : -shy * 0.12, fs = Math.min(sx, sy);
      for (const [x, ph] of [[-10, 0], [-5.4, Math.PI], [4.4, Math.PI * 0.6], [8.6, Math.PI * 1.6]]) put(c, hoof(sx, sy), x * sx, -9 * sy - bob * 0.4, { turn: air ? (x > 0 ? -0.9 : 0.9) : Math.sin(walk + ph) * 0.65 * go });
      c.save(); c.translate(shake * sx, -bob - 12 * sy); c.rotate(tip); c.translate(0, 12 * sy);
      put(c, tuft(sx, sy), -16.6 * sx, -16.6 * sy, { turn: Math.sin(st.t * 0.3) * (st.mood === 'glad' ? 0.5 : 0.12) }); put(c, fleece(who, sx, sy), 0, 0);
      const nod = shy ? 1.6 : Math.sin(st.t * 0.07) * 0.5, x = (10.4 - shy * 1.8) * sx, y = (-17.4 + nod) * sy; put(c, hood(who, sx, sy), x, y); peep(c, who, x + 0.4 * sx, y + 0.3 * sy, 0.8 * fs, shy && st.mood === 'plain' ? Object.assign({}, st, { mood: 'worry' }) : st, p);
      c.fillStyle = PAL.gamboge; c.strokeStyle = PAL.ink; c.lineWidth = 0.9; c.beginPath(); c.arc(x + 2 * sx, y + 13.4 * sy, 1.9 * fs, 0, TAU); c.fill(); c.stroke(); c.restore();
      if (shy) { c.strokeStyle = PAL.ink; c.lineWidth = 1.2; c.lineCap = 'round'; for (const [q, y1] of [[-7, -32], [0, -36], [23, -32]]) { c.beginPath(); c.moveTo(q * sx, y1 * sy); c.lineTo((q + (q > 10 ? 2.6 : -1.6)) * sx, (y1 - 4) * sy); c.stroke(); } }
    },
  };

  /* ---- half a camel ----
     Each half stands round its own middle. The open side is where the other one goes. */
  const FACEY = { edie: -46, gus: -36 };
  const HALF = {
    FRONT: 'M-30 -60Q-17 -63 -12 -72Q-5 -87 6 -86Q16 -84 18.6 -70Q20 -61 28 -59Q33 -44 27 -31Q14 -24 0 -25.6Q-16 -24 -30 -28Z',
    BACK: 'M30 -60Q17 -63 12 -72Q6 -86 -5 -85Q-16 -83 -19 -69Q-27 -60 -28.6 -46Q-28.6 -33 -22 -28Q-6 -23.6 8 -25.6L30 -28Z',
  };
  /* sacking: a coarse weave, darker underneath */
  const sack = (k, d) => { k.tint(d, 'sand', { blots: 10 }); for (const a of [0.004, 0.254]) k.hatch(d, { tone: () => 0.5, angle: a, gap: 2.9, w: 0.5, alpha: 0.3, color: 'umber' }); k.hatch(d, { tone: 'b', dark: 0.75, gap: 2, w: 0.9, angle: 0.14, alpha: 0.75 }); k.line(d, 1.6); };
  const rug = (k, who, f) => {
    const x = f ? 4 : -4, d = DYE[who], o = `M${x - 15} -69Q${x - 11} -89 ${x} -89.4Q${x + 11} -89 ${x + 15} -69L${x + 17} -57Q${x} -50 ${x - 17} -57Z`;
    for (let i = -5; i <= 5; i++) k.line(`M${x + i * 3.1} ${-56 + (25 - i * i) * 0.14}V${-49.6 + (25 - i * i) * 0.14}`, 1.5, { color: d.deep, even: true });
    k.shape(o, { tint: d.main, tone: 'column', gap: 2, hw: 0.8, angle: 0.25, w: 1.4 });
    k.shape(`M${x - 14} -73Q${x} -66.6 ${x + 14} -73L${x + 15} -68.6Q${x} -62 ${x - 15} -68.6Z`, { tint: 'card', w: 0.9 }); k.shape(`M${x - 16} -63.4Q${x} -56.4 ${x + 16} -63.4L${x + 17} -57Q${x} -50 ${x - 17} -57Z`, { tint: 'crimson', tone: 'b', gap: 1.5, hw: 0.6, w: 1 });
    for (let i = -3; i <= 3; i++) { k.shape(P.poly([x + i * 4.2 - 1.7, -69 + (9 - i * i) * 0.24], [x + i * 4.2, -71 + (9 - i * i) * 0.24], [x + i * 4.2 + 1.7, -69 + (9 - i * i) * 0.24], [x + i * 4.2, -67 + (9 - i * i) * 0.24]), { tint: 'crimson', w: 0.5 }); k.solid(P.circle(x + i * 4.8, -58.6 + (9 - i * i) * 0.3, 1.2), 'straw'); }
    k.shape(P.circle(x, -89.6, 2.6), { tint: 'crimson', w: 1 });
  };
  const halfArt = (word, who) => keep(`camel/${word}/${who}`, () => sharp(() => bake(-34, -93, 70, 72, k => {
    const f = word === 'FRONT', s = f ? 1 : -1; sack(k, HALF[word]);
    /* it was sent with potatoes in */
    k.shape(f ? 'M12 -52L24 -50L22 -38L11 -40Z' : 'M-22 -44L-11 -46L-10 -34L-20 -32Z', { tint: f ? 'rose' : 'sap', tone: 'br', gap: 1.7, hw: 0.6, w: 0.9 }); for (const [x, y] of f ? [[12, -49], [11.6, -45], [23.4, -47], [22.6, -42], [15, -51.4], [19, -50.6], [14, -39.4], [18, -38.6]] : [[-22, -41], [-21, -36], [-10.6, -43], [-10, -38], [-18, -44.8], [-14, -45.6], [-17, -32.6], [-13, -33.6]]) k.line(`M${x - 1.4} ${y - 0.8}L${x + 1.4} ${y + 0.8}`, 1);
    for (const y of [-54, -44, -34]) k.line(`M${-s * 26} ${y}h${s * 5}`, 1.5);
    rug(k, who, f);
    const y = FACEY[who]; k.shape(P.circle(-2 * s, y, 12.2), { tint: 'honey', w: 1.2 }); k.shape(P.circle(-2 * s, y, 10.4), { tint: 'umber', w: 0.9 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; k.line(P.open([-2 * s + Math.cos(a) * 11, y + Math.sin(a) * 11], [-2 * s + Math.cos(a) * 13.8, y + Math.sin(a) * 13.8]), 0.9); }
  }, { card: 1.8, seed: word === 'FRONT' ? 61 : 62 })));
  const legArt = who => keep('camel/leg/' + who, () => sharp(() => bake(-9, -5, 19, 36, k => { k.shape('M-5.4 -3H5.4L4.2 9Q6 12.4 4.4 16L3.8 22H-3.8L-4.4 16Q-6 12.4 -4.2 9Z', { tint: 'sand', tone: 'r', gap: 1.7, hw: 0.8, w: 1.25 }); k.line('M-3.6 11Q0 13.4 3.8 11', 0.9); k.shape('M-4.4 19.6H4.6V22.6H-4.4Z', { tint: DYE[who].main, w: 0.9 }); k.shape('M-5 22H5L7.6 29H-6.4Z', { tint: 'umber', tone: 'b', gap: 1.4, hw: 0.8, w: 1.2 }); k.line('M1 23.4V29', 1); }, { card: 1.6, seed: 63 })));
  /* Papier mâché on a broom handle. It has seen better schools. */
  const neckArt = () => keep('camel/neck', () => sharp(() => bake(-14, -58, 70, 74, k => {
    k.shape('M-10 9Q-8 -9 4 -20Q8.6 -27 8 -38L21 -37Q21.6 -25 15 -14Q8 -3 9.6 12Z', { tint: 'sand', tone: 'l', gap: 1.9, hw: 0.8, w: 1.5 }); for (let i = 0; i < 5; i++) k.line(`M${-5 + i * 3.4} ${2 - i * 7.4}Q${-1 + i * 3} ${4 - i * 7.6} ${3 + i * 2.6} ${1 - i * 7.4}`, 0.8);
    k.shape('M8 -46Q4 -53 9 -57Q14 -55 14 -48Z', { tint: 'sand', tone: 'r', gap: 1.3, hw: 0.7, w: 1.1 }); k.shape('M17 -49Q17 -57 22 -57Q25 -53 22.6 -48Z', { tint: 'rose', w: 1.1 });
    k.shape('M6 -37Q5 -50 17 -51Q26 -51.6 31 -46Q44 -44 48 -38.6Q50 -33 44 -31.4Q34 -30 25 -30.6Q12 -28 6 -37Z', { tint: 'sand', tone: 'b', dark: 0.7, gap: 1.8, hw: 0.8, angle: 0.02, w: 1.5 });
    k.shape('M11 -50Q12 -57 17 -55Q18 -60 22 -55.6Q26 -56 24.6 -50Q18 -47 11 -50Z', { tint: 'umber', tone: 'b', gap: 1.3, hw: 0.8, w: 1.05 });
    k.line('M41 -40.6Q44 -41.6 45 -39.2', 1.5); k.shape('M21.6 -47.6Q26 -49.6 30.4 -46Q30 -40.6 25.6 -40.6Q21.4 -42 21.6 -47.6Z', { tint: 'card', w: 1 }); k.shape('M21 -47.8Q26 -50.4 31 -46.2L30 -44Q26 -46 21.4 -44.8Z', { tint: 'honey', w: 0.9 }); k.solid(P.circle(27.4, -43.2, 1.8), 'ink'); for (const x of [28.6, 31, 33]) k.line(`M${x - 1} -46.4L${x + 1.6} -49.4`, 0.9);
    k.shape('M7.6 -40L24 -37.6L23.6 -34.8L7 -37Z', { tint: 'crimson', w: 0.9 }); k.shape('M30 -45.4L33 -45L31.6 -30.8L28.6 -30.8Z', { tint: 'crimson', w: 0.9 }); k.shape(P.circle(30.6, -33.6, 2.2), { tint: 'gamboge', w: 0.8 });
    for (const [x, y] of [[-3.6, -4], [2.8, -12.6]]) { k.shape(P.circle(x + 12, y + 4, 2), { tint: 'gamboge', w: 0.8 }); }
  }, { card: 1.8, seed: 64 })));
  const jawArt = () => keep('camel/jaw', () => sharp(() => bake(-3, -5, 26, 14, k => { k.shape('M0 -1L20 -2.4Q23 0.6 18 4.4Q8 7.4 -0.6 3.6Z', { tint: 'sand', tone: 'b', gap: 1.5, hw: 0.7, w: 1.25 }); for (let i = 0; i < 3; i++) k.shape(P.rect(9 + i * 3.6, -4.4 + (i === 1 ? 0.6 : 0), 3.4, 4, 0.8), { tint: 'card', w: 0.7 }); }, { card: 1.4, seed: 65 })));
  /* The top of somebody's frankincense. */
  const biteArt = () => keep('camel/bite', () => sharp(() => bake(-11, -12, 22, 18, k => { k.shape('M-7.4 -6H7.4V0.6L5 -2L2.6 2.4L0.2 -1.6L-2.4 2.8L-4.8 -0.8L-7.4 2Z', { tint: 'mist', tone: 'r', gap: 1.3, hw: 0.7, w: 1.05 }); k.shape('M-8.6 -10H8.6V-5.4H-8.6Z', { tint: 'crimson', tone: 'b', gap: 1.3, hw: 0.6, w: 1.05 }); }, { card: 1.3, seed: 72 })));
  const tailArt = () => keep('camel/tail', () => bake(-9, -3, 14, 34, k => { k.line('M0 0Q-5 9 -3 20', 4.4, { even: true }); k.line('M0 0Q-5 9 -3 20', 2.4, { even: true, color: 'honey' }); for (let i = 0; i < 6; i++) k.line(`M${-1.4 - Math.sin(i / 5 * 2.6) * 2.4} ${2 + i * 3}l-1.8 1.4`, 0.8); k.shape('M-5 18Q-8 25 -5 29L-3.4 26L-2 30L-0.6 25.6L1 27Q1.6 22 -0.8 18Z', { tint: 'umber', tone: 'b', gap: 1.2, hw: 0.8, w: 1 }); }, { card: 1.3, seed: 66 }));

  /* One half, drawn round its own middle. a: how its legs are, -1 gathered to 1 stretched. */
  function halfOf(c, word, who, p, st, o) {
    const f = word === 'FRONT', s = f ? 1 : -1, a = o.leg || 0, sit = o.sit || 0;
    for (const [x, q] of [[-10, -1], [11, 1]]) put(c, legArt(who), x, -28 + sit * 12, { turn: -(a * 0.55 * (f ? 1 : -1) + q * (0.16 * (1 + a)) + sit * q * 1.25), sy: 1 - sit * 0.12 });
    c.save(); c.translate(0, sit * 20);
    if (!f) put(c, tailArt(), -27, -56, { turn: 0.25 + (o.wag || 0) });
    if (f) { c.save(); c.translate(20 + (o.lunge || 0) * 16, -53 + (o.lunge || 0) * 14); c.rotate((o.nod || 0) + (o.lunge || 0) * 0.55); if (o.mouth) put(c, biteArt(), 33 + o.mouth * 18, -25.6, { turn: 0.3, sx: 0.5 + o.mouth * 0.85, sy: 0.5 + o.mouth * 0.85 }); put(c, jawArt(), 24, -30, { turn: 0.06 + (o.jaw || 0) }); put(c, neckArt(), 0, 0); c.restore(); }
    put(c, halfArt(word, who), 0, 0); peep(c, who, -2 * s, FACEY[who], 0.86, st, p); c.restore();
  }
  for (const word of ['FRONT', 'BACK']) C[word] = { draw(c, who, p, st) { const t = st.t, live = !!p.world; halfOf(c, word, who, p, st, { nod: live ? Math.sin(t * 0.06) * 0.06 : 0, jaw: live ? Math.max(0, Math.sin(t * 0.11)) * 0.22 : 0, wag: live ? Math.sin(t * 0.09) * 0.3 : 0 }); } };

  /* On the cards: whoever is standing beside you, at the age they are now. */
  const onCard = (word, y, k) => { G.CARDART[word] = (r, mate, c) => { const n = G.WORDS[word][mate], s = Math.min(k, 34 / n.w, 36 / n.h); c.save(); c.translate(0, y); c.scale(s, s); C[word].draw(c, mate, { id: mate, face: 1, w: n.w, h: n.h, x: 0, vx: 0, act: 0, lean: 0, ground: true, age: 99, world: r.world && !r.world.young ? r.world : null }, { mood: 'plain', look: [0.3, 0], t: 0, roll: 0 }); c.restore(); }; };
  onCard('STAR', 9, 1); onCard('SHEEP', 7, 1); onCard('FRONT', 11, 0.36); onCard('BACK', 10, 0.42);
  /* ---- everybody else ----
     Small plain faces, eight units across the cheek, turned a little to the right. */
  function phiz(k, mood, o) {
    o = o || {}; const q = o.turn === undefined ? 2 : o.turn;
    if (o.head !== false) { k.shape(P.oval(0, 0, 7.8, 8.4), { tint: 'flesh', tone: 'l', dark: 0.25, gap: 1.6, hw: 0.5, w: 1.05 }); for (const x of [-3.6, 5.8]) k.tint(P.circle(x, 2.8, 1.9), 'blush', { card: false, alpha: 0.6, slip: 0 }); }
    for (const x of [q - 2.8, q + 2.8]) {
      if (mood === 'shut') k.line(`M${x - 1.6} -0.8Q${x} 0.6 ${x + 1.6} -0.8`, 0.9); else if (mood === 'laugh') k.line(`M${x - 1.7} -0.4Q${x} -2.8 ${x + 1.7} -0.4`, 1.05);
      else if (mood === 'wide' || mood === 'shout') { k.shape(P.circle(x, -1.2, 2), { w: 0.7, wob: 0.08 }); k.solid(P.circle(x + 0.3, -1, 0.9), 'ink'); } else k.solid(P.circle(x, -1, 1.15), 'ink');
      k.line(mood === 'cross' ? `M${x - 1.8} ${x < q ? -4.4 : -3.2}L${x + 1.8} ${x < q ? -3.2 : -4.4}` : `M${x - 1.6} ${mood === 'wide' || mood === 'shout' || mood === 'laugh' ? -4.9 : -3.7}h3.2`, 0.8);
    }
    k.line(`M${q + 0.6} 0.6Q${q + 2.4} 1.8 ${q + 0.6} 2.2`, 0.8); const y = 5;
    if (mood === 'laugh') { k.shape(`M${q - 3.4} ${y - 1}Q${q} ${y - 0.2} ${q + 3.4} ${y - 1}Q${q + 2.4} ${y + 2.8} ${q} ${y + 2.7}Q${q - 2.6} ${y + 2.6} ${q - 3.4} ${y - 1}Z`, { tint: 'wine', w: 0.8 }); } else if (mood === 'shout') k.shape(P.oval(q, y + 0.6, 2.1, 2.3), { tint: 'wine', w: 0.8 }); else if (mood === 'wide') k.shape(P.oval(q, y + 0.4, 1.1, 1.3), { tint: 'wine', w: 0.7 });
    else k.line(mood === 'glad' ? `M${q - 2.6} ${y - 0.4}Q${q} ${y + 2} ${q + 2.6} ${y - 0.6}` : mood === 'cross' ? `M${q - 2.2} ${y + 1.2}Q${q} ${y - 0.4} ${q + 2.2} ${y + 1.2}` : `M${q - 1.8} ${y + 0.3}H${q + 1.8}`, 0.95);
  }
  /* What somebody looks like while they are speaking. */
  const talks = (r, who) => { const n = r.d && r.d.lines.find(q => q.who === who); return n && n.t < n.life - 24 ? n : null; };

  /* Miss Pringle. Gown, mortarboard, ruler; chalk on all three. */
  const MISS = {
    body: k => {
      k.shape('M-9 -70Q-19 -44 -17.6 -5L-8 -4L-6 -64Z', { tint: 'iron', tone: 'l', gap: 1.8, hw: 0.8, w: 1.2 });
      for (const x of [-3.4, 4.4]) k.shape(`M${x - 2} -5H${x + 2}V-1.4Q${x + 6} -1 ${x + 6} 0H${x - 2}Z`, { tint: 'ink', w: 0.6, slip: 0 });
      k.shape('M-6.6 -46Q0 -48 7 -46L11 -5Q0 -2 -10.6 -5Z', { tint: 'slate', tone: 'column', dark: 0.7, gap: 2, hw: 0.8, angle: 0.25, w: 1.25 }); for (let y = -40; y < -6; y += 6) k.line(`M${-7 - (y + 46) * 0.09} ${y}Q0 ${y + 2} ${7 + (y + 46) * 0.1} ${y}`, 0.7, { color: 'crimson' });
      k.shape('M-6.6 -68Q0 -72 7 -68L8 -45Q0 -42.6 -7.4 -45Z', { tint: 'card', tone: 'l', dark: 0.5, gap: 1.8, hw: 0.6, w: 1.15 }); for (const y of [-61, -56, -51]) k.solid(P.circle(2.4, y, 0.8), 'ink'); k.shape('M-2 -71.4H5L4.4 -66H-1.4Z', { tint: 'card', w: 0.9 }); k.shape(P.oval(2, -65.6, 2.4, 1.9), { tint: 'crimson', w: 0.8 });
      k.shape('M5.4 -69Q15 -48 14.6 -5L8.8 -4.4L6.4 -44Z', { tint: 'iron', tone: 'r', gap: 1.8, hw: 0.8, w: 1.2 });
    },
    head: (k, mood, wild) => {
      k.shape(P.circle(-8, -8, 5), { tint: 'pearl', tone: 'round', gap: 1.3, hw: 0.6, w: 1 }); k.line(P.arc(-8, -8, 2.4, 0, 0.8), 0.7); if (wild) for (const [a, b] of [[-14, -14], [-15.6, -7], [-13, 0]]) k.line(`M-9 -8Q${a + 2} ${b + 3} ${a} ${b}`, 1.1);
      k.at(0.6, -8, () => { k.shape('M-6.6 -4Q-6.6 -9.4 1 -9.2Q7.6 -9 7.4 -2Q7.4 5 3.6 8.4Q0.6 10 -2.4 8Q-6.8 4 -6.6 -4Z', { tint: 'flesh', tone: 'l', dark: 0.3, gap: 1.6, hw: 0.5, w: 1.1 }); });
      k.shape('M-7.6 -8Q-7 -18.6 1.6 -18.4Q8.6 -18 8.6 -11Q4 -14.4 -1.4 -13.4Q-5.4 -12.4 -7.6 -8Z', { tint: 'pearl', tone: 't', gap: 1.4, hw: 0.6, w: 1.05 });
      const q = 2.8; for (const x of [q - 2.4, q + 3.4]) { k.shape(P.circle(x, -8.4, 2.5), { tint: 'mist', w: 0.95 }); if (mood === 'glad') k.line(`M${x - 1.3} -8Q${x} -9.8 ${x + 1.3} -8`, 0.9); else k.solid(P.circle(x + 0.7, -8.2, 0.9), 'ink'); k.line(mood === 'glad' ? `M${x - 1.6} -12Q${x} -13 ${x + 1.6} -12` : `M${x - 1.8} ${x < q ? -12.4 : -11}L${x + 1.8} ${x < q ? -11.2 : -12.6}`, 0.9); } k.line('M2.8 -8.6H3.8', 0.9);
      k.shape('M5.6 -7Q10.6 -5 8.4 -3.4Q6.4 -3 5.4 -4Z', { tint: 'blush', w: 0.85 });
      if (mood === 'shout') k.shape(P.oval(4.2, 0.6, 2.2, 2.6), { tint: 'wine', w: 0.9 }); else if (mood === 'glad') k.line('M1.6 -0.8Q4 1.4 6.4 -1.2', 1.05); else k.line('M2.6 0Q4.4 -1 6 0', 1);
      k.at(0.6, -17.4, () => { k.shape('M-7.6 -2H8V2.4Q0 0 -7.6 2.4Z', { tint: 'iron', w: 0.95 }); k.shape('M-14.4 -4.4L0.8 -8.8L15.4 -4.4L0.6 0Z', { tint: 'iron', tone: 'b', gap: 1.4, hw: 0.7, w: 1.1 }); k.line('M0.6 -4.4L-11 -3.4V3.4', 1, { color: 'crimson' }); k.shape('M-12.4 2.6H-9.6L-9 7.6H-13Z', { tint: 'crimson', w: 0.7 }); }, 1, wild ? -0.2 : 0.03);
    },
    arm: k => { k.shape('M-3 -2Q0 -4.4 3.4 -2L4.2 12Q0 14.6 -4.2 12Z', { tint: 'iron', tone: 'r', gap: 1.5, hw: 0.7, w: 1.1 }); k.shape('M-1.8 11.4H1.8L1.6 19H-1.6Z', { tint: 'card', w: 0.85 }); k.shape(P.oval(0, 21, 2.4, 2.8), { tint: 'flesh', w: 0.95 }); },
    ruler: k => { k.shape(P.rect(-1.8, -27, 3.6, 31), { tint: 'sand', w: 0.95 }); for (let i = 0; i < 9; i++) k.line(`M-1.8 ${-25 + i * 3}h${i % 3 ? 1.4 : 2.4}`, 0.55); },
  };
  const pic = (n, b, f, sd) => keep('miss/' + n, () => sharp(() => bake(b[0], b[1], b[2], b[3], f, { card: 1.6, seed: sd }))), missHead = (mood, wild) => pic(`head/${mood}/${wild ? 1 : 0}`, [-20, -31, 40, 36], k => MISS.head(k, mood, wild), 73);
  A.teacher = (r, o) => {
    const c = r.c, say = talks(r, 'teacher'), mood = say ? (say.mood === 'glad' ? 'glad' : Math.floor(r.t / 7) % 3 ? 'shout' : 'plain') : o.mood === 'glad' ? 'glad' : 'plain', wild = !!o.puffed, move = Math.abs(o.vx || 0) > 0.1 || o.run;
    const to = o.pose === 'stern' || (say && say.mood === 'shout') ? -2.35 + Math.sin(r.t * 0.5) * (say ? 0.16 : 0) : o.pose === 'dark' ? -1.35 + Math.sin(r.t * 0.06) * 0.25 : move ? -1.1 + Math.sin(r.t * 0.4) * 0.5 : -0.42 + Math.sin(r.t * 0.03) * 0.03;
    o.arm = o.arm === undefined ? to : o.arm + (to - o.arm) * 0.22; const bob = move ? -Math.abs(Math.sin(r.t * 0.26)) * 2.4 : Math.sin(r.t * 0.04) * 0.4, x = o.x, y = o.feet === undefined ? o.y : o.feet;
    c.save(); c.translate(x, y); c.scale(o.face || 1, 1); if (o.tilt) c.rotate(o.tilt);
    put(c, pic('arm', [-6, -6, 12, 32], MISS.arm, 72), -4, -65 + bob * 0.6, { turn: 0.24 }); put(c, pic('body', [-21, -74, 38, 76], MISS.body, 71), 0, 0);
    put(c, missHead(mood, wild), 0.6, -70 + bob, { turn: say && mood === 'shout' ? -0.05 : 0.02 });
    c.save(); c.translate(6, -65 + bob * 0.6); c.rotate(o.arm); put(c, pic('ruler', [-3, -29, 6, 35], MISS.ruler, 74), 0, 22, { turn: 2.6 }); put(c, pic('arm', [-6, -6, 12, 32], MISS.arm, 72), 0, 0); c.restore(); c.restore();
  };

  /* Three kings of somewhere. Dressing gowns by their mothers, beards by the chemist. */
  const ROBE = ['crimson', 'emerald', 'rose'], SASH = ['straw', 'crimson', 'emerald'], HAIR3 = ['umber', 'honey', 'ink'];
  const king = {
    body: (n, k) => {
      k.shape('M-8 -29Q0 -32.6 8 -29L11.4 -5.4Q0 -2 -11.4 -5.4Z', { tint: ROBE[n], tone: 'column', gap: 1.8, hw: 0.8, angle: 0.25, w: 1.2 }); if (n === 2) for (const x of [-6, -1.4, 3.4, 7]) k.line(`M${x * 0.8} -30L${x * 1.24} -5`, 1.5, { color: 'carmine', even: true });
      k.shape('M-3 -31L1.4 -16L5 -31Z', { tint: 'card', w: 0.85 }); k.shape('M-9.4 -19.6Q0 -16.6 9.6 -19.6L10 -16.4Q0 -13.4 -9.8 -16.4Z', { tint: SASH[n], w: 0.9 }); k.line('M3 -15Q3.6 -11 2.4 -8M4.6 -15Q6 -11.6 5.6 -9', 1.4, { color: SASH[n] });
      k.shape('M-10.8 -9Q0 -5.4 10.8 -9L11.4 -5.4Q0 -2 -11.4 -5.4Z', { tint: 'card', w: 0.9 }); for (let i = -3; i <= 3; i++) k.solid(P.circle(i * 3, -5.8 + (9 - i * i) * 0.14, 0.7), 'ink');
    },
    head: (n, k, mood) => { k.shape('M-8 -9Q-9 -17 0 -17.4Q9 -17 8.6 -9L7 -5H-7Z', { tint: HAIR3[n], w: 1 }); k.at(0, -8, () => phiz(k, mood)); k.line('M-7.4 -11L-3 -4.6', 0.6); k.shape('M-3.6 -3.6Q-0.6 -5.6 2 -4Q5 -5.6 8 -3.6Q9.6 3 5.6 7.6Q3 11 1.4 11.4Q-1 9.6 -2.6 7Q-5.6 2.4 -3.6 -3.6Z', { tint: 'card', tone: 'b', dark: 0.7, gap: 1.5, hw: 0.6, w: 1.05 }); if (mood === 'shout') k.shape(P.oval(2, -1.4, 2.2, 2.2), { tint: 'wine', w: 0.8 }); else k.line('M0.4 -1.8Q2 -1 3.8 -1.8', 0.8); },
    crown: (n, k) => { k.shape('M-8.6 0L-10 -10.4L-5 -5L0 -12.6L5 -5L10 -10.4L8.6 0Q0 2.4 -8.6 0Z', { tint: 'straw', tone: 'r', gap: 1.4, hw: 0.6, w: 1.1 }); for (const [x, t] of [[-5, 'crimson'], [0, 'emerald'], [5, 'crimson']]) k.shape(P.circle(x, -2.4, 1.4), { tint: t, w: 0.6 }); },
    arm: (n, k) => { k.shape('M-2.6 -2Q0 -4 3 -2L4 9Q0 11.4 -3.8 9Z', { tint: ROBE[n], tone: 'r', gap: 1.4, hw: 0.7, w: 1 }); k.shape(P.circle(0, 11.4, 2.3), { tint: 'flesh', w: 0.9 }); },
    foot: (n, k) => { k.shape('M-2.6 -4H2V-1.6Q6.4 -1 6.4 1.4H-2.6Z', { tint: 'sienna', tone: 'b', gap: 1.2, hw: 0.6, w: 0.95 }); k.shape(P.circle(4.4, -1, 1.2), { tint: 'crimson', w: 0.6 }); },
    gift: (n, k, bitten) => {
      if (n === 1) { k.shape('M-5 6V-4Q-5 -7 -2 -7.6V-11H2V-7.6Q5 -7 5 -4V6Z', { tint: 'sap', tone: 'r', gap: 1.4, hw: 0.7, w: 1.05 }); k.shape('M-2.6 -13.6H2.6V-10.6H-2.6Z', { tint: 'umber', w: 0.8 }); k.shape('M-4.4 -3H4.4V3H-4.4Z', { tint: 'card', w: 0.6 }); k.text('MYRRH', 0, 1.4, 3.4, { font: 'fat', sx: 0.62 }); return; }
      if (n === 2) { k.shape(bitten ? 'M-7 7V-5L-4.6 -3.6L-3 -7L-0.4 -3L1.6 -6.4L3.6 -2L6 -3.6L7 7Z' : 'M-7 7V-6H7V7Z', { tint: 'mist', tone: 'r', gap: 1.4, hw: 0.7, w: 1.05 }); if (!bitten) k.shape('M-8 -9.6H8V-5.6H-8Z', { tint: 'crimson', w: 0.95 }); k.shape('M-6.4 -1.4H6.4V4H-6.4Z', { tint: 'card', w: 0.6 }); k.text('FRANKINCENSE', 0, 2.6, 3.2, { font: 'fat', sx: 0.44 }); return; }
      k.shape(P.rect(-8, -7, 16, 13, 1), { tint: 'gamboge', tone: 'br', gap: 1.5, hw: 0.7, w: 1.05 }); k.shape(P.rect(-9, -9, 18, 4, 1), { tint: 'straw', w: 0.95 }); k.text('GOLD', 0, 3.4, 5.4, { font: 'fat', sx: 0.82 });
    },
  };
  const kpic = (n, bit, b, f, sd) => keep(`king/${n}/${bit}`, () => sharp(() => bake(b[0], b[1], b[2], b[3], k => f(n, k), { card: 1.5, seed: sd + n })));
  /* o: face, run 0-1, dive 0-1, offer 0-1, gift to carry, whether it has been eaten */
  function drawKing(c, n, x, y, t, o) {
    const run = o.run || 0, dive = o.dive || 0, bob = run ? Math.abs(Math.sin(t * 0.42)) * 4 * run : Math.sin(t * 0.045 + n * 2) * 0.5, mood = o.mood || 'plain', reach = o.offer || 0, up = clamp(run + dive, 0, 1);
    c.save(); c.translate(x, y - bob - Math.sin(Math.min(1, dive) * Math.PI) * 26); c.scale(o.face || 1, 1); if (dive) { c.translate(0, -14 * Math.min(1, dive)); c.rotate(ease.out(dive) * 1.5); c.translate(0, 14 * Math.min(1, dive)); } else if (run) c.rotate(0.14 * run);
    for (const [q, ph] of [[-4, 0], [4, Math.PI]]) put(c, kpic(n, 'foot', [-4, -6, 12, 9], king.foot, 90), q + (run ? Math.cos(t * 0.6 + ph) * 7 * run : 0), -1.4 - (run ? Math.max(0, Math.sin(t * 0.6 + ph)) * 7 * run : 0), { turn: dive ? 0.6 : 0 });
    put(c, kpic(n, 'arm', [-6, -6, 12, 22], king.arm, 91), -7, -27, { turn: dive ? -2.8 : lerp(-0.5 - reach * 0.7, -2.6 + Math.sin(t * 0.5) * 0.4, run) });
    put(c, kpic(n, 'body', [-14, -36, 28, 36], king.body, 92), 0, 0);
    c.save(); c.translate(0.6, -29.6); c.rotate(dive ? -0.9 : (o.nod || 0)); put(c, kpic(n, 'head/' + mood, [-12, -20, 24, 34], (m, k) => king.head(m, k, mood), 93), 0, 0); put(c, kpic(n, 'crown', [-12, -15, 24, 19], king.crown, 94), 0.4, -14.6 - (o.hat || 0) * 16 - bob * 0.8 * run, { turn: (o.hat || 0) * 0.8 + (n - 1) * 0.06 }); c.restore();
    const ax = 7, ay = -26, a = dive ? -2.6 : lerp(-0.72 - reach * 0.75, -2.7 + Math.sin(t * 0.5 + 1) * 0.3, up), hx = ax - Math.sin(a) * 12, hy = ay + Math.cos(a) * 12;
    if (o.gift !== null) put(c, kpic(o.gift === undefined ? n : o.gift, o.bitten ? 'bitten' : 'gift', [-11, -16, 22, 25], (m, k) => king.gift(m, k, o.bitten), 95), hx + 3, hy - 3, { turn: run ? Math.sin(t * 0.5) * 0.3 : 0 });
    put(c, kpic(n, 'arm', [-6, -6, 12, 22], king.arm, 91), ax, ay, { turn: a }); c.restore();
  }
  A.king = (r, o) => { const say = talks(r, 'king'); drawKing(r.c, o.n, o.x, o.feet, r.t, { face: o.face, run: o.vx ? 0.5 : 0, offer: ease.inOut(o.offer), gift: o.want || o.offer > 0.05 ? 0 : o.n, mood: say ? 'shout' : o.offer > 0.4 ? 'glad' : 'plain', nod: Math.sin(r.t * 0.03 + o.n) * 0.04 }); };

  /* ---- 5.1: a painted Bethlehem ---- */
  const HAY = '#dcc583';
  function crepe(k, x0, y0, x1, y1, sag, tint) {                       // one twisted streamer
    const n = Math.max(6, Math.round(Math.abs(x1 - x0) / 9)), at = u => [lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag];
    for (let i = 0; i < n; i++) { const [a, b] = at(i / n), [e, f] = at((i + 1) / n), w = i % 2 ? 2.2 : 5.4, v = i % 2 ? 5.4 : 2.2; k.shape(P.poly([a, b - w], [e, f - v], [e, f + v], [a, b + w]), { tint: i % 2 ? tint[1] : tint[0], w: 0.7 }); }
  }
  function wallBars(k, x, w, y0, y1) { for (const q of [x, x + w - 5]) k.shape(P.rect(q, y0, 5, y1 - y0), { tint: 'honey', tone: 'r', gap: 1.6, hw: 0.7, w: 1 }); for (let y = y0 + 8; y < y1 - 6; y += 13) k.shape(P.rect(x + 2, y, w - 4, 3.6, 1.6), { tint: 'sand', tone: 'b', gap: 1.2, hw: 0.6, w: 0.9 }); }
  function hut(k, x, y, w, h, tint, o) {
    o = o || {}; const lean = o.lean || 0; k.shape(P.poly([x, y], [x + lean, y - h], [x + w + lean, y - h - (o.slope || 0)], [x + w, y]), { tint, tone: 'r', dark: 0.7, gap: 2.4, hw: 0.7, w: 1.1 });
    if (o.dome) k.shape(`M${x + w * 0.16 + lean} ${y - h}Q${x + w * 0.2 + lean} ${y - h - w * 0.62} ${x + w * 0.5 + lean} ${y - h - w * 0.62}Q${x + w * 0.8 + lean} ${y - h - w * 0.62} ${x + w * 0.84 + lean} ${y - h}Z`, { tint: o.dome, tone: 'r', gap: 2, hw: 0.7, w: 1.1 });
    for (const [q, v, s] of o.win || []) k.shape(P.rect(x + w * q, y - h * v, 7 * (s || 1), 9 * (s || 1)), { tint: k.rng.chance(0.6) ? 'straw' : 'night', w: 0.9 });
    if (o.door) k.shape(`M${x + w * o.door} ${y}V${y - 17}Q${x + w * o.door + 5} ${y - 23} ${x + w * o.door + 10} ${y - 17}V${y}Z`, { tint: 'umber', w: 0.95 });
  }
  function palm(k, x, y, h, bend) {
    k.shape(`M${x - 3.4} ${y}Q${x - 2 + bend} ${y - h * 0.5} ${x - 1.6 + bend} ${y - h}H${x + 2 + bend}Q${x + 3 + bend} ${y - h * 0.5} ${x + 4} ${y}Z`, { tint: 'sienna', tone: 'r', gap: 1.6, hw: 0.7, w: 1.1 }); for (let i = 1; i < h / 8; i++) k.line(`M${x - 3 + bend * i * 8 / h} ${y - i * 8}l6 -1.4`, 0.8);
    for (const [a, b] of [[-26, 4], [-21, -13], [-7, -21], [9, -21], [23, -12], [27, 5]]) k.shape(`M${x + bend} ${y - h}Q${x + bend + a * 0.5} ${y - h + b * 0.5 - 11} ${x + bend + a} ${y - h + b}Q${x + bend + a * 0.45} ${y - h + b * 0.4 + 1} ${x + bend} ${y - h}Z`, { tint: 'emerald', tone: 'b', gap: 1.5, hw: 0.7, w: 0.95 });
    for (const q of [-3.4, 1, 4.4]) k.shape(P.circle(x + bend + q, y - h + 2.6, 2.3), { tint: 'umber', w: 0.7 });
  }
  const bethlehem = () => X.cloth('bethlehem', (k, c, rng) => {
    /* the hall, at the edges: cream above, green below, and something to climb */
    k.shape(P.rect(84, 30, 792, F - 30), { tint: '#ece2c6', w: 0 }); k.shape(P.rect(84, F - 92, 792, 92), { tint: '#a9b98a', tone: 'b', gap: 3, hw: 0.6, angle: 0, w: 0 }); k.shape(P.rect(84, F - 96, 792, 5), { tint: 'umber', w: 0.9 });
    wallBars(k, 100, 46, 96, F - 4); wallBars(k, 826, 40, 96, F - 4);
    /* one sheet, double, painted by Class 2 */
    const edge = `M158 88Q300 82 480 86Q660 82 814 88Q818 250 813 ${F}H159Q154 250 158 88Z`;
    k.solid(P.shift(edge, 4, 4), 'ink', 0.25); k.shape(edge, { tint: 'card', w: 0 }); c.save(); k.trace(G.ink.outline(edge)); c.clip();
    const g = c.createLinearGradient(0, 84, 0, F - 60); for (const [t, v] of [[0, '#2f6285'], [0.55, '#6d9fb4'], [1, '#c8d3bd']]) g.addColorStop(t, v); c.fillStyle = g; c.fillRect(150, 80, 670, F - 80);
    for (let i = 0; i < 74; i++) { const x = rng.range(158, 810), y = rng.range(88, 330), l = rng.range(24, 74); c.save(); c.globalAlpha = 0.13; c.strokeStyle = i % 2 ? '#ffffff' : '#12384f'; c.lineWidth = rng.range(3, 8); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + rng.range(-5, 5), x + l, y + rng.range(-4, 4)); c.stroke(); c.restore(); }        // big brushes
    k.hatch(P.rect(150, 80, 670, 250), { tone: (x, y) => 0.6 - 0.5 * ((y - 80) / 250), gap: 3.8, w: 0.7, angle: 0.003, alpha: 0.4, color: 'night' });
    for (const [x, y, q, n] of [[196, 120, 9, 5], [268, 156, 6, 6], [352, 124, 8, 5], [404, 178, 5, 5], [532, 132, 9, 6], [606, 170, 6, 5], [560, 208, 5, 7], [736, 150, 7, 5], [234, 214, 6, 5], [664, 222, 5, 5]]) k.shape(P.star(x, y, q, q * rng.range(0.36, 0.52), n, rng.range(-0.06, 0.06)), { tint: 'straw', w: 0.95 });
    /* a moon, and the sun somebody was told to paint out */
    k.shape('M676 112Q700 118 702 142Q700 166 674 170Q690 156 690 140Q690 124 676 112Z', { tint: 'card', tone: 'r', gap: 1.8, hw: 0.7, w: 1.2 }); k.solid(P.circle(694, 136, 1.4), 'ink'); k.line('M690 150Q695 152 699 147', 0.9);
    k.at(458, 158, () => { k.shape(P.circle(0, 0, 17), { tint: 'gamboge', w: 0 }); for (let i = 0; i < 11; i++) k.line(P.open([Math.cos(i / 11 * TAU) * 20, Math.sin(i / 11 * TAU) * 20], [Math.cos(i / 11 * TAU) * 27, Math.sin(i / 11 * TAU) * 27]), 2.4, { color: 'gamboge' }); k.line('M-6 4Q0 10 7 3', 1.2); k.solid(P.circle(-5, -4, 1.6), 'ink'); k.solid(P.circle(5, -4, 1.6), 'ink'); });
    c.save(); c.globalAlpha = 0.62; c.strokeStyle = '#4f86a2'; c.lineCap = 'round'; c.lineWidth = 9; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(426 + (i % 2) * 5, 130 + i * 7); c.lineTo(488 + (i % 3) * 5, 126 + i * 7.4); c.stroke(); } c.restore();
    /* hills, houses, and what a seven-year-old knows about the Holy Land */
    k.shape(`M150 ${F}V330Q230 288 320 322Q420 352 520 312Q640 280 720 322Q780 338 820 316V${F}Z`, { tint: '#d8cf9a', tone: 'b', gap: 3, hw: 0.7, w: 1.1 }); k.shape(`M150 ${F}V372Q260 350 392 374Q560 396 700 366Q770 356 820 368V${F}Z`, { tint: '#c3bd80', tone: 'b', gap: 2.8, hw: 0.7, w: 1.1 });
    hut(k, 174, 372, 40, 52, 'card', { win: [[0.18, 0.7], [0.6, 0.72], [0.2, 0.36]], door: 0.56, dome: 'rose' }); hut(k, 214, 376, 34, 38, 'rose', { win: [[0.3, 0.66], [0.62, 0.3]], lean: 2 }); hut(k, 246, 378, 44, 66, 'card', { win: [[0.16, 0.8], [0.6, 0.8], [0.16, 0.5], [0.6, 0.48]], door: 0.4, slope: 5 });
    palm(k, 366, 386, 72, 6);
    hut(k, 500, 384, 36, 46, 'sand', { win: [[0.2, 0.7], [0.58, 0.7]], door: 0.36, dome: 'card' }); hut(k, 534, 386, 46, 32, 'card', { win: [[0.16, 0.62], [0.5, 0.62], [0.8, 0.6, 0.8]], lean: -2 });
    /* the number eleven */
    k.at(640, 378, () => { k.shape(P.rect(-26, -40, 52, 36, 3), { tint: 'crimson', tone: 'b', gap: 1.9, hw: 0.7, w: 1.2 }); for (const y of [-35, -20]) for (let i = 0; i < 4; i++) k.shape(P.rect(-22 + i * 11.4, y, 8.6, 8), { tint: 'straw', w: 0.8 }); k.shape(P.rect(-13, -26.4, 26, 5.6), { tint: 'card', w: 0.7 }); k.text('BETHLEHEM', 0, -22.2, 4.4, { font: 'fat', sx: 0.76 }); for (const x of [-15, 15]) k.shape(P.circle(x, -3, 5), { tint: 'iron', w: 1.1 }); });
    k.at(396, 356, () => { k.shape(P.rect(-2, -26, 4, 50), { tint: 'umber', w: 1 }); k.shape('M-30 -38H22L31 -30L22 -22H-30Z', { tint: 'card', tone: 'b', gap: 2, hw: 0.5, w: 1.2 }); k.text('BETHLEHAM', -3, -26.4, 9, { font: 'fat', sx: 0.78 }); });       // it was a wet playtime
    c.restore(); k.line(edge, 1.7); for (let x = 176; x < 810; x += 58) { k.shape(P.rect(x - 2.4, 80, 4.8, 12, 1), { tint: 'sand', w: 0.8 }); }
    /* crêpe paper, for best */
    for (const [a, b] of [[100, 292], [292, 480], [480, 668], [668, 862]]) { crepe(k, a, 82, b, 82, 34, ['crimson', 'carmine']); crepe(k, a, 80, b, 80, 19, ['emerald', 'sap']); }
    for (const x of [100, 292, 480, 668, 862]) { k.shape(P.star(x, 82, 10, 6.6, 9), { tint: 'card', w: 1 }); k.shape(P.circle(x, 82, 3.6), { tint: 'crimson', w: 0.7 }); }
  }, { haze: 0.24 });
  /* stars of silver paper, on cotton. They turn as the big one goes by */
  const foil = i => keep('act5/foil/' + (i % 3), () => bake(-10, -10, 20, 20, k => { k.shape(P.star(0, 0, 9, 4, [5, 6, 5][i % 3]), { tint: ['pearl', 'straw', 'mist'][i % 3], tone: 'br', gap: 1.4, hw: 0.6, w: 1 }); }, { card: 1.1, seed: 100 + i % 3 }));
  const HUNG = [[186, 146], [252, 190], [382, 160], [512, 176], [548, 136], [648, 186], [712, 136], [790, 178]];
  const strung = (r, list) => { const c = r.c, e = r.world.edie, near = e && e.shape === 'STAR' ? e : null; list.forEach(([x, y], i) => { const q = near ? clamp(1 - Math.hypot(near.cx - x, near.cy - y) / 130, 0, 1) : 0, a = Math.sin(r.t * 0.021 + i * 1.9) * 0.05 + (near ? near.vx * q * 0.05 : 0), px = x + Math.sin(a) * (y - 60), py = y; c.strokeStyle = 'rgba(27,20,16,0.55)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x, 60); c.lineTo(px, py - 7); c.stroke(); put(c, foil(i), px, py, { sx: Math.cos(r.t * (0.017 + q * 0.09) + i * 2), turn: a * 2 }); }); };
  const piano = () => keep('act5/piano', () => bake(-42, -76, 84, 78, k => {
    k.shape(P.rect(-38, -70, 76, 66, 2), { tint: 'sienna', tone: 'br', gap: 2.2, hw: 0.9, w: 1.5 }); k.shape(P.rect(-41, -74, 82, 5, 1), { tint: 'umber', w: 1.1 }); k.shape(P.rect(-32, -64, 64, 22, 1), { tint: 'umber', w: 0.9 }); k.line('M-20 -60Q-26 -53 -20 -46M20 -60Q26 -53 20 -46M-8 -53Q0 -60 8 -53Q0 -46 -8 -53', 0.9, { color: 'sand' });
    k.shape(P.rect(-40, -38, 80, 8), { tint: 'umber', w: 1.1 }); k.shape(P.rect(-34, -36.6, 68, 4.6), { tint: 'card', w: 0.8 }); for (let x = -31; x < 34; x += 3.4) k.line(`M${x} -36.4V-32.4`, 0.5); for (let x = -29; x < 33; x += 3.4) if ((x + 29) / 3.4 % 7 !== 2) k.solid(P.rect(x, -36.4, 1.8, 2.6), 'ink');
    k.shape(P.rect(-38, -30, 5, 28), { tint: 'umber', w: 1 }); k.shape(P.rect(33, -30, 5, 28), { tint: 'umber', w: 1 }); for (const x of [-4, 4]) k.shape(P.oval(x, -4, 2.6, 1.6), { tint: 'gamboge', w: 0.7 });
    k.shape('M-13 -59L-1 -60V-42L-13 -43Z', { tint: 'card', w: 0.9 }); k.shape('M13 -59L1 -60V-42L13 -43Z', { tint: 'card', w: 0.9 }); for (let y = -56; y < -44; y += 3) k.line(`M-11 ${y}H-3M3 ${y}H11`, 0.5);
    k.shape('M18 -74V-80Q24 -84 30 -80V-74Z', { tint: 'crimson', w: 0.9 }); k.line('M24 -82L20 -90M24 -82L25 -92M24 -82L30 -89', 1.1, { color: 'emerald' });
  }, { seed: 101, card: 1.4 }));
  const NOTE = (r, o) => put(r.c, piano(), 132, F - 3);
  G.SETS.nativity = { cloth: bethlehem, back(r) { strung(r, HUNG); NOTE(r); } };

  /* two bales, tied with something red */
  const baleArt = (i, w, h) => keep(`act5/bale/${i}/${w}x${h}`, () => bake(-5, -5, w + 10, h + 7, k => {
    const q = k.rng; for (let i = 0; i < 26; i++) { const side = i % 4, x = side === 0 ? q.range(-1, 1) : side === 1 ? w + q.range(-1, 1) : q.range(2, w - 2), y = side < 2 ? q.range(3, h - 2) : 0, dx = side === 0 ? -1 : side === 1 ? 1 : q.range(-0.7, 0.7), dy = side < 2 ? q.range(-0.6, 0.6) : -1; k.line(P.open([x, y], [x + dx * q.range(2, 5), y + dy * q.range(2, 5)]), 0.9, { color: 'honey' }); }
    k.shape(P.rect(0, 0, w, h, 4), { tint: HAY, tone: 'br', gap: 2.4, hw: 0.9, w: 1.5 }); for (let i = 0; i < w * h / 26; i++) { const x = q.range(3, w - 9), y = q.range(3, h - 3), l = q.range(3, 9); k.line(`M${x} ${y}l${l} ${q.range(-2.2, 2.2)}`, 0.7, { color: i % 3 ? 'honey' : 'umber', alpha: 0.75 }); }
    for (const x of [w * 0.27, w * 0.73]) { k.line(`M${x} 0.6Q${x + 1.4} ${h / 2} ${x} ${h - 0.6}`, 2, { color: 'crimson', even: true }); k.line(`M${x - 1.4} 1Q${x} ${h / 2} ${x - 1.4} ${h - 1}`, 0.6); }
  }, { card: 1.5, seed: 105 + i }));
  A.bales = (r, o) => {
    const c = r.c, h = 45, g = clamp(o.give, -0.6, 0.9) * 5, y = F - (o.up || 0);
    if (o.up) { c.strokeStyle = 'rgba(27,20,16,0.7)'; c.lineWidth = 1; for (const q of [8, 40]) { c.beginPath(); c.moveTo(o.x + q, S.y - 6); c.lineTo(o.x + q, y - 90); c.stroke(); } }
    put(c, baleArt(o.n * 2, 48, h), o.x, y - h + g * 0.4, { sy: 1 - g * 0.4 / h }); put(c, baleArt(o.n * 2 + 1, 48, h), o.x + Math.sin(o.t * 0.9) * g * 0.12, y - h * 2 + g, { sy: 1 - g * 0.6 / h });
  };

  /* THE INN. It ought to stand on the ground. There was only the one rope. */
  const innArt = lit => keep('act5/inn/' + (lit ? 1 : 0), () => bake(-27, -222, 54, 226, k => {
    const win = (x, y, w, h) => { k.shape(P.rect(x, y, w, h), { tint: 'straw', w: 1 }); k.line(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}`, 0.8, { even: true }); };
    if (!lit) {
      k.shape('M-24 0V-184L0 -218L24 -184V0Z', { tint: '#c9a27a', tone: 'r', dark: 0.8, gap: 2.4, hw: 0.9, w: 1.7 }); for (let y = -176; y < -4; y += 9) for (let x = -22 + ((y / 9 | 0) % 2) * 6; x < 18; x += 13) if (k.rng.chance(0.4)) k.line(P.rect(x, y, 9, 5, 1), 0.6);
      for (const s of [-1, 1]) k.shape(`M0 -221L${s * 27} -183L${s * 27} -177L0 -213Z`, { tint: 'sienna', tone: 'b', gap: 1.5, hw: 0.7, w: 1.1 });
      k.shape(P.rect(-22, -4, 44, 4.6), { tint: 'sand', w: 0.9 }); for (let x = -20; x < 21; x += 3) k.line(`M${x} -3.4V0`, 0.6);
    }
    for (const y of [-160, -118]) for (const x of [-18, 5]) win(x, y, 13, 18);
    if (!lit) for (const y of [-160, -118]) for (const x of [-22.4, 0.6]) { k.shape(P.rect(x, y - 1, 4, 20), { tint: 'emerald', w: 0.7 }); k.shape(P.rect(x + 17.6, y - 1, 4, 20), { tint: 'emerald', w: 0.7 }); }
    k.shape(P.rect(-21, -191, 42, 21, 2), { tint: 'card', w: 1.2 }); k.text('INN', 0, -174.4, 17, { font: 'fat', sx: 1.02 });
    k.shape(P.rect(-22, -88, 44, 42, 2), { tint: 'card', w: 1.4 }); k.line(P.rect(-19.6, -85.6, 39.2, 37.2, 1), 0.9, { color: 'crimson' }); k.text('NO', 0, -69.6, 15.6, { font: 'fat', color: 'crimson' }); k.text('ROOM', 0, -53, 15.6, { font: 'fat', color: 'crimson', sx: 0.64 });
    if (!lit) { k.shape('M-9 -4V-30Q-9 -39 0 -39Q9 -39 9 -30V-4Z', { tint: 'umber', tone: 'r', gap: 1.5, hw: 0.7, w: 1.2 }); k.line('M0 -38V-5', 0.9); k.solid(P.circle(3.4, -19, 1.3), 'gamboge'); }
  }, { card: lit ? 0 : 1.8, seed: 110 }));
  const keeper = m => keep('act5/keeper/' + m, () => sharp(() => bake(-9, -13, 18, 20, k => { k.shape('M-7.4 -3Q-8 -12 0 -12Q8 -12 7.4 -3Z', { tint: 'card', w: 1 }); k.shape(P.circle(6, -11, 2), { tint: 'card', w: 0.8 }); k.at(0, 0, () => phiz(k, m, { turn: 0 }), 0.8); }, { card: 1, seed: 112 })));
  const swung = (c, o, f) => { c.save(); c.translate(o.x + o.w / 2, 0); c.translate(0, S.y - (o.up || 0)); c.rotate(-(o.a || 0)); c.translate(0, o.foot - S.y); f(); c.restore(); };
  A.inn = (r, o) => {
    const c = r.c; swung(c, o, () => {
      c.strokeStyle = PAL.ink; c.lineWidth = 2.2; for (const x of [-15, 15]) { c.beginPath(); c.moveTo(x, -190); c.lineTo(x * 0.9, -600); c.stroke(); } put(c, innArt(false), 0, 0);
      const u = clamp(o.knock > 60 ? (90 - o.knock) / 14 : o.knock / 20, 0, 1); if (u > 0.02) { c.save(); c.beginPath(); c.rect(5, -118, 13, 18); c.clip(); put(c, keeper('cross'), 11.6 + Math.sin(o.knock * 0.42) * 2.4, -105 + (1 - u) * 18); c.restore(); }
    });
  };
  A.innGlow = (r, o) => { const l = r.d.light.dark; if (l > 0.2) swung(r.c, o, () => { put(r.c, innArt(true), 0, 0, { alpha: clamp(l, 0, 1) * 0.72 }); }); };

  /* where the light falls, so that nobody has to guess */
  A.pool = r => {
    const w = r.world, e = w.edie, u = w.gus, c = r.c, l = r.d.light.dark, q = r.pos(e), z = r.pos(u), up = e.shape === 'STAR', a = up ? e.lean * 1.02 : 0, H = z.y - q.y + e.h; if (up) lightfall(r, w, c, l, q, e, a);
    /* the two of them again, on top of the glare and of the string */
    const again = (p, x, y) => G.costume(c, p, x, y, { mood: r.moodOf(p, r.puppet(p.id)), look: r.live[p.id].look, t: r.t, roll: 0, tilt: 0, age: p.age, again: true });
    if (up) again(e, q.x, q.y); const k = l < 0.02 || w.holy ? 1 : up ? clamp((H * Math.tan(0.4) + 6 - Math.abs(z.x - q.x - H * Math.tan(a))) / 34, 0, 1) : 0; if (u.shape === 'SHEEP' && (u.mate.call || w.holy) && k > 0.02) { c.save(); c.globalAlpha = k; again(u, z.x, z.y); c.restore(); }
    /* and what she calls him: his own string goes right across it */
    const call = e.call; if (call && call.state !== 'fly' && u.shape === 'SHEEP') { const y = z.y - u.h - 3; G.props.string(r, 'edie', z.x, y, z.x, y, call.word, { fly: 1, taut: 1, fray: clamp(call.quiet / G.TIMES.QUIET, 0, 1), text: r.d.printed ? r.d.printed(call.word) : call.word }); }
    if (w.dark && !e.shape) { c.save(); c.globalAlpha = 0.8; r.person(e, 0); c.restore(); }             // on foot, and not to be mislaid
  };
  A.herLight = r => { const w = r.world, q = r.pos(w.edie); return w.dark && !w.edie.shape ? { x: q.x, y: q.y - 30, r: 62, k: 0.6, tint: G.theatre.GEL.edie } : null; };
  const lightfall = (r, w, c, l, q, e, a) => {
    if (l < 0.2 || !w.beams) return; const y0 = q.y - e.h + 12, H = F - y0, far = Math.sqrt(Math.max(0, e.as.reach * e.as.reach - H * H)), edge = s => q.x + clamp(H * Math.tan(a + s * 0.4), -far, far), x0 = edge(-1), x1 = edge(1);
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, y0, 0, F); g.addColorStop(0, `rgba(255,236,170,${0.22 * l})`); g.addColorStop(1, `rgba(255,226,140,${0.1 * l})`); c.fillStyle = g; c.beginPath(); c.moveTo(q.x - 6, y0); c.lineTo(q.x + 6, y0); c.lineTo(x1, F); c.lineTo(x0, F); c.closePath(); c.fill();
    c.fillStyle = `rgba(255,232,160,${0.3 * l})`; c.beginPath(); c.ellipse((x0 + x1) / 2, F + 3, (x1 - x0) / 2, 5, 0, 0, TAU); c.fill();
    for (let i = 0; i < 12; i++) { const u = (r.t * (0.0016 + (i % 4) * 0.0004) + i * 0.137) % 1, y = lerp(F - 6, y0 + 40, u), k = (y - y0) / H, x = q.x + ((x0 + x1) / 2 - q.x) * k + Math.sin(i * 2.4 + r.t * 0.011) * (x1 - x0) * 0.43 * k; c.fillStyle = `rgba(255,244,200,${0.55 * Math.sin(u * Math.PI) * l})`; c.beginPath(); c.arc(x, y, 1.1 + (i % 3) * 0.3, 0, TAU); c.fill(); } c.restore();
  };

  /* the stable, and who is in it */
  const stable = () => keep('act5/stable', () => bake(-72, -128, 144, 130, k => {
    k.shape('M-58 0V-92H58V0Z', { tint: '#a98a66', tone: 'round', dark: 0.9, gap: 2.4, hw: 0.9, w: 1.1 }); for (let x = -46; x < 58; x += 13) k.line(`M${x} -92V0`, 0.9);
    /* two of the audience */
    k.at(-33, -50, () => {
      k.shape('M-9 28Q-13 4 -8 -8Q0 -14 8 -8Q13 4 9 28Z', { tint: 'sienna', tone: 'r', gap: 1.7, hw: 0.7, w: 1.1 }); k.shape('M-9 -8Q-20 -16 -21 -6Q-14 -1 -8 -3Z', { tint: 'sienna', w: 0.95 }); k.shape('M9 -8Q20 -16 21 -6Q14 -1 8 -3Z', { tint: 'sienna', w: 0.95 });
      k.shape('M-8 -11Q-15 -19 -9 -22Q-8 -16 -4 -13ZM8 -11Q15 -19 9 -22Q8 -16 4 -13Z', { tint: 'card', w: 0.8 }); k.shape(P.oval(0, 12, 8.4, 6.4), { tint: 'blush', w: 1 });
      for (const x of [-3, 3]) { k.solid(P.circle(x, 11, 1.2), 'ink'); k.shape(P.circle(x * 1.4, -1, 2.3), { w: 0.8 }); k.solid(P.circle(x * 1.4 + 0.6, -0.6, 1.1), 'ink'); }
    });
    k.at(34, -48, () => { k.shape('M-7 26Q-10 2 -6 -9Q0 -14 6 -9Q10 2 7 26Z', { tint: 'slate', tone: 'r', gap: 1.7, hw: 0.7, w: 1.1 }); for (const s of [-1, 1]) k.shape(`M${s * 3} -10Q${s * 3} -28 ${s * 9} -30Q${s * 13} -20 ${s * 7} -8Z`, { tint: 'slate', tone: 'r', gap: 1.4, hw: 0.6, w: 1 }); k.shape(P.oval(0, 13, 6.6, 7), { tint: 'pearl', w: 1 }); k.line('M-3 17Q0 18.6 3 17', 0.9); for (const x of [-1.8, 1.8]) k.solid(P.circle(x, 11, 0.9), 'ink'); for (const x of [-3.4, 3.4]) { k.shape(P.circle(x, 0, 2.1), { w: 0.8 }); k.solid(P.circle(x - 0.5, 0.4, 1), 'ink'); } });
    k.shape(P.rect(-58, -26, 116, 5), { tint: 'umber', tone: 'b', gap: 1.4, hw: 0.7, w: 1 });
    for (const x of [-62, 56]) k.shape(P.rect(x, -98, 7, 98), { tint: 'umber', tone: 'r', gap: 1.6, hw: 0.8, w: 1.2 });
    k.shape('M-70 -92L0 -124L70 -92L66 -84L0 -112L-66 -84Z', { tint: HAY, tone: 'b', gap: 1.8, hw: 0.8, w: 1.3 }); for (let i = -13; i <= 13; i++) { const y = -122 + Math.abs(i) * 2.36; k.line(`M${i * 5} ${y + 2}l${i < 0 ? -2.6 : 2.6} 8`, 0.8, { color: 'honey' }); }
  }, { card: 1.2, seed: 120, grain: 0.5 }));
  const manger = () => keep('act5/manger', () => bake(-27, -38, 54, 40, k => {
    for (const s of [-1, 1]) { k.line(`M${s * 18} 0L${s * -2} -21`, 4.6, { even: true }); k.line(`M${s * 18} 0L${s * -2} -21`, 2.4, { even: true, color: 'honey' }); }
    for (let i = 0; i < 26; i++) { const x = k.rng.range(-20, 20); k.line(`M${x} -20Q${x + k.rng.range(-5, 5)} -28 ${x * 1.15 + k.rng.range(-3, 3)} ${k.rng.range(-34, -26)}`, 1.1, { color: i % 3 ? 'honey' : 'umber' }); }
    k.shape(P.oval(-8, -28, 5, 5), { tint: 'flesh', w: 1 }); k.solid(P.circle(-9, -28.4, 0.7), 'ink'); k.solid(P.circle(-5.8, -28.6, 0.7), 'ink'); k.line('M-9 -26Q-7.4 -24.8 -6 -26.2', 0.8); k.shape('M-4 -31Q8 -34 16 -26L15 -20H-4Z', { tint: 'card', tone: 'b', gap: 1.6, hw: 0.6, w: 1.05 });
    k.shape('M-24 -23L-17 -11H17L24 -23Z', { tint: 'sand', tone: 'b', gap: 1.8, hw: 0.8, w: 1.4 }); k.line('M-20 -17H20', 0.9);
  }, { card: 1.5, seed: 121 }));
  /* Somebody has left a candle in it. It is a long way off, and it is where they are going. */
  A.cribLight = (r, o) => { const u = ease.inOut(o.lit || 0); return r.d.light.dark > 0.02 ? { x: o.x - 20 * u, y: o.y - lerp(30, 58, u), r: lerp(54, 168, u), k: lerp(0.5 + Math.sin(r.t * 0.13) * 0.03 + Math.sin(r.t * 0.31) * 0.02, 0.95, u), tint: G.theatre.GEL.lamp } : null; };
  A.crib = (r, o) => { const c = r.c; put(c, stable(), o.x + 6, o.y); put(c, manger(), o.x, o.y, { turn: 0 }); if (r.world.holy) { const u = 0.5 + 0.5 * Math.sin(r.t * 0.08); for (let i = 0; i < 3; i++) spark(c, o.x + [-20, 4, 22][i], o.y - 44 - (i % 2) * 8, 3 + u * 2, i); } };
  const WHO = {
    mary: k => { for (const x of [-3, 4]) k.shape(`M${x - 2} -4H${x + 2}V-1Q${x + 5} 0 ${x + 5} 1H${x - 2}Z`, { tint: 'ink', w: 0.6, slip: 0 }); k.shape('M-6.6 -25Q0 -28 6.6 -25L10 -4Q0 -1 -10 -4Z', { tint: 'sky', tone: 'column', gap: 1.8, hw: 0.7, angle: 0.25, w: 1.15 }); k.shape('M-9.6 -34Q-10 -45 0 -45Q10 -45 9.6 -34L11 -18Q7 -15.6 6.4 -26Q0 -22.6 -6.4 -26Q-7 -15.6 -11 -18Z', { tint: 'card', tone: 'l', dark: 0.6, gap: 1.7, hw: 0.6, w: 1.1 }); },
    joseph: k => {
      for (const x of [-4, 3.4]) k.shape(`M${x - 2} -4H${x + 2}V-1Q${x + 5} 0 ${x + 5} 1H${x - 2}Z`, { tint: 'umber', w: 0.7 });
      k.shape('M-7 -29Q0 -32 7 -29L11 -4Q0 -1 -11 -4Z', { tint: 'sienna', w: 1.15 }); for (const x of [-6, -2, 2, 6]) k.line(`M${x * 0.8} -29L${x * 1.3} -4`, 2.6, { color: 'sand', even: true }); k.line('M-7 -29Q0 -32 7 -29L11 -4Q0 -1 -11 -4Z', 1.15);
      k.shape('M-10 -38Q-10 -50 0 -50Q10 -50 10 -38L11 -23L6 -26L5 -40H-6L-7 -26L-11 -23Z', { tint: 'card', w: 1.1 }); for (const y of [-45, -41]) k.line(`M-9.4 ${y}H9.6`, 1.2, { color: 'crimson' });
      k.line('M-9 -30H-6M7 -30H10.4', 1.2, { color: 'crimson' }); k.shape('M-9.6 -43.4H9.8V-40H-9.6Z', { tint: 'umber', w: 0.8 });
    },
  };
  const whoArt = n => keep('act5/who/' + n, () => sharp(() => bake(-15, -53, 30, 56, WHO[n], { card: 1.5, seed: 122 }))), whoFace = (n, m) => keep(`act5/who/${n}/${m}`, () => sharp(() => bake(-10, -10, 20, 24, k => { k.at(0, 0, () => phiz(k, m, { turn: 0 }), 0.86); if (n === 'joseph') { k.shape('M-6 1.4Q0 5 6 1.4Q8 8 0 14Q-8 8 -6 1.4Z', { tint: 'umber', tone: 'b', gap: 1.3, hw: 0.7, w: 0.95 }); if (m === 'shut' || m === 'wide') k.shape(P.oval(0, 4.8, 1.6, m === 'wide' ? 2 : 1), { tint: 'wine', w: 0.6 }); } }, { card: 0.8, seed: 123 })));
  /* Mary is taking it seriously. Joseph has had a long morning. */
  A.child = (r, o) => {
    const c = r.c, w = r.world, m = o.kind === 'mary', gag = r.d.gag && r.d.gag.state !== 'wait', holy = w.holy, stare = gag || o.stare, dozing = !m && !holy && !stare && !o.mood, nod = dozing ? Math.max(0, Math.sin(r.t * 0.02)) : 0, f = m ? 1 : -1, bob = Math.sin(r.t * 0.04 + o.x) * 0.4;
    const mood = o.mood ? o.mood : stare ? 'wide' : holy ? 'glad' : dozing ? (nod > 0.25 ? 'shut' : 'plain') : Math.sin(r.t * 0.013) > 0.93 ? 'shut' : 'plain';
    c.save(); c.translate(o.x, o.y); c.scale(f, 1); c.rotate(nod * 0.1); put(c, whoArt(o.kind), 0, 0, { sy: 1 + bob * 0.006 }); put(c, whoFace(o.kind, mood), 0, (m ? -34 : -36) + nod * 2.4 + bob, { turn: nod * 0.3 }); c.restore();
  };
  /* ---- 5.2: where the coats go ---- */
  function coat(k, x, y, h, tint, o) {
    o = o || {}; k.shape(P.circle(x, y - 1, 2.6), { tint: 'umber', w: 0.9 });
    k.shape(`M${x - 4} ${y + 2}Q${x} ${y - 1} ${x + 4} ${y + 2}Q${x + 11} ${y + 7} ${x + 12.4} ${y + 18}L${x + 13.4} ${y + h}Q${x} ${y + h + 4} ${x - 13.4} ${y + h}L${x - 12.4} ${y + 18}Q${x - 11} ${y + 7} ${x - 4} ${y + 2}Z`, { tint, tone: 'column', gap: 2.2, hw: 0.8, angle: 0.25, w: 1.15 });
    k.line(`M${x} ${y + 6}L${x + 0.6} ${y + h}`, 0.9); for (const s of [-1, 1]) k.line(`M${x + s * 8.4} ${y + 16}L${x + s * 9.4} ${y + h * 0.66}`, 0.9); for (let i = 0; i < 3; i++) k.solid(P.circle(x + 2.8, y + 16 + i * 10, 1), 'ink');
    if (o.scarf) k.shape(`M${x - 5} ${y + 3}Q${x} ${y + 9} ${x + 5} ${y + 3}L${x + 7} ${y + 8}L${x + 4} ${y + 34}H${x - 1}L${x + 1} ${y + 10}Q${x - 3} ${y + 11} ${x - 7} ${y + 7}Z`, { tint: o.scarf, tone: 'r', gap: 1.4, hw: 0.6, w: 0.95 });
    if (o.hat) k.shape(`M${x - 10} ${y - 1}Q${x - 9} ${y - 11} ${x} ${y - 11.4}Q${x + 9} ${y - 11} ${x + 10} ${y - 1}Q${x} ${y - 4} ${x - 10} ${y - 1}Z`, { tint: o.hat, tone: 'b', gap: 1.5, hw: 0.6, w: 1.05 });
    if (o.bag) { k.line(`M${x - 6} ${y + 1}L${x - 3} ${y + h * 0.5}`, 1.8); k.shape(P.rect(x - 14, y + h * 0.5, 20, 15, 2), { tint: 'sienna', tone: 'b', gap: 1.5, hw: 0.7, w: 1.1 }); k.line(`M${x - 14} ${y + h * 0.5 + 7}Q${x - 4} ${y + h * 0.5 + 11} ${x + 6} ${y + h * 0.5 + 7}`, 0.9); }
  }
  const notice = (k, x, y, lines, o) => { o = o || {}; const w = o.w || 58, h = 9 + lines.length * 10; k.at(x, y, () => { k.shape(P.rect(-w / 2, 0, w, h), { tint: o.tint || 'card', w: 1 }); lines.forEach((t, i) => k.text(t, 0, 11 + i * 10, i || o.even ? 8 : 9, { font: i || o.even ? 'text' : 'fat', sx: Math.min(1, (w - 8) / (t.length * (i || o.even ? 3.9 : 7.3))) })); for (const q of [-1, 1]) k.solid(P.circle(q * (w / 2 - 3), 3, 1.2), 'crimson'); }, 1, o.turn || 0); };
  const clock = (k, x, y, R) => { k.shape(P.circle(x, y, R), { tint: 'umber', w: 1.4 }); k.shape(P.circle(x, y, R * 0.82), { tint: 'card', w: 0.9 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.line(P.open([x + Math.cos(a) * R * 0.64, y + Math.sin(a) * R * 0.64], [x + Math.cos(a) * R * 0.76, y + Math.sin(a) * R * 0.76]), 1.1); } k.line(P.open([x, y], [x + R * 0.34, y - R * 0.3]), 1.9); k.line(P.open([x, y], [x + R * 0.02, y - R * 0.66]), 1.3); };
  const snowy = (k, x, y, w, h) => {
    k.shape(P.rect(x - 4, y - 4, w + 8, h + 8), { tint: 'card', tone: 'r', dark: 0.5, gap: 2, hw: 0.6, w: 1.2 }); k.shape(P.rect(x, y, w, h), { tint: '#8fb2c4', w: 0.9 }); k.shape(`M${x} ${y + h * 0.7}Q${x + w * 0.4} ${y + h * 0.56} ${x + w} ${y + h * 0.72}V${y + h}H${x}Z`, { tint: 'card', w: 0.8 }); k.line(`M${x + w * 0.7} ${y + h * 0.7}V${y + h * 0.3}M${x + w * 0.7} ${y + h * 0.46}l-9 -9M${x + w * 0.7} ${y + h * 0.4}l8 -9`, 1.5, { color: 'umber' });
    for (let i = 0; i < w * h / 170; i++) k.solid(P.circle(k.rng.range(x + 2, x + w - 2), k.rng.range(y + 2, y + h - 3), k.rng.range(0.7, 1.5)), 'card'); for (const q of [1 / 3, 2 / 3]) k.line(`M${x + w * q} ${y}V${y + h}`, 1.7, { even: true, color: 'card' }); k.line(`M${x} ${y + h * 0.42}H${x + w}`, 1.7, { even: true, color: 'card' }); k.shape(P.rect(x - 7, y + h + 4, w + 14, 5), { tint: 'card', tone: 'b', gap: 1.4, hw: 0.6, w: 1 });
  };
  const pegs = () => X.cloth('pegs', (k, c, rng) => {
    k.shape(P.rect(84, 30, 792, F - 30), { tint: '#efe4c8', w: 0, blots: 26 }); k.hatch(P.rect(84, 30, 792, 260), { tone: (x, y) => 0.42 - 0.34 * ((y - 30) / 260), gap: 4, w: 0.6, angle: 0.12, alpha: 0.35 });
    k.shape(P.rect(84, 292, 792, F - 292), { tint: '#b8a98c', w: 0 }); for (let y = 300, q = 0; y < F; y += 13, q++) { k.line(`M84 ${y}H876`, 0.7, { even: true, alpha: 0.7 }); for (let x = 90 + (q % 2) * 15; x < 876; x += 30) k.line(`M${x} ${y}v13`, 0.7, { even: true, alpha: 0.7 }); } k.shape(P.rect(84, 288, 792, 6), { tint: 'umber', tone: 'b', gap: 1.5, hw: 0.7, w: 1 });
    for (const x of [206, 352, 498]) snowy(k, x, 88, 96, 62);
    clock(k, 646, 132, 21);
    /* pegs, one each, and whose is whose */
    k.shape(P.rect(184, 196, 512, 11, 2), { tint: 'sienna', tone: 'b', gap: 1.5, hw: 0.7, w: 1.2 }); const TINTS = ['mist', 'rose', 'pearl', 'sap', 'sand', 'blush', 'slate', 'mist', 'pearl', 'rose', 'sand', 'sap', 'pearl'];
    const MARKS = [
      () => k.shape('M-4.4 3Q0 -6 4.4 3Z', { tint: 'crimson', w: 0.7 }), () => k.shape(P.star(0, 0, 4.8, 2, 5), { tint: 'straw', w: 0.6 }),
      () => { k.shape(P.oval(-1, 0.4, 4.4, 2.8), { tint: 'sky', w: 0.7 }); k.shape('M3 0.4l3.4 -2.6v5.2Z', { tint: 'sky', w: 0.6 }); },
      () => { k.shape(P.circle(0, 0.6, 3.6), { tint: 'carmine', w: 0.7 }); k.line('M0 -3Q1 -5.4 3 -5.4', 0.8); }, () => { k.line('M0 5V-1', 1); k.shape(P.circle(0, -1.6, 3), { tint: 'rose', w: 0.7 }); },
      () => k.shape('M-5 2H5L3 4.4H-3ZM-0.6 2V-4.6L4 1Z', { tint: 'card', w: 0.7 }), () => k.shape('M-4 4V-1L0 -5L4 -1V4Z', { tint: 'honey', w: 0.7 }),
    ];
    TINTS.forEach((t, i) => {
      const x = 204 + i * 39; k.shape(P.rect(x - 9, 178, 18, 14, 1), { tint: 'card', w: 0.8 }); k.at(x, 185, MARKS[i % 7]);
      if (i === 6) { k.shape(P.circle(x, 207, 2.6), { tint: 'umber', w: 0.9 }); return; }                                                    // a camel has gone from here
      coat(k, x, 208, [58, 70, 52, 64, 76, 50, 0, 62, 88, 56, 66, 72, 54][i], t, { scarf: [null, 'crimson', null, 'card', null, null, null, 'emerald', null, 'card', null, 'crimson', null][i], hat: [null, null, 'crimson', null, 'sienna', null, null, null, 'card', null, 'emerald', null, 'rose'][i], bag: [1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1][i] }); });
    /* a bench, and what lives under it */
    for (const x of [196, 336, 476, 616, 684]) k.shape(P.rect(x, 372, 7, F - 372), { tint: 'umber', tone: 'r', gap: 1.5, hw: 0.7, w: 1 }); k.shape(P.rect(186, 364, 516, 9, 1), { tint: 'sienna', tone: 'b', gap: 1.6, hw: 0.8, w: 1.25 });
    for (let i = 0; i < 15; i++) { const x = 212 + i * 32 + rng.range(-5, 5); if (Math.abs(x - 340) < 9 || Math.abs(x - 480) < 9 || Math.abs(x - 620) < 9) continue; if (i % 4 === 1) for (const q of [0, 9]) k.shape(`M${x + q - 3.6} ${F - 5}V${F - 27}H${x + q + 3.6}V${F - 11}Q${x + q + 9} ${F - 10} ${x + q + 9} ${F - 5}Z`, { tint: 'iron', tone: 'r', gap: 1.3, hw: 0.7, w: 0.95 }); else for (const q of [0, 8]) k.shape(`M${x + q - 4} ${F - 5}V${F - 11}Q${x + q} ${F - 13} ${x + q + 2} ${F - 10}Q${x + q + 8} ${F - 9} ${x + q + 8} ${F - 5}Z`, { tint: i % 3 ? 'ink' : 'sienna', w: 0.8 }); }
    k.at(404, 364, () => { k.shape('M-14 0Q-17 -13 -9 -14.6L-10 -19Q0 -23 10 -19L9 -14.6Q17 -13 14 0Z', { tint: 'crimson', tone: 'r', gap: 1.6, hw: 0.7, w: 1.1 }); k.line('M-9 -15Q0 -11.6 9 -15', 1.2); k.text('7', 0, -3.6, 9, { font: 'fat', color: 'card' }); });
    /* the notices nobody reads */
    notice(k, 144, 150, ['NO RUNNING', 'in the corridor', 'or anywhere'], { w: 66, turn: -0.02 }); notice(k, 143, 206, ['LOST', 'one shepherd', 'answers to Brian'], { w: 64, tint: 'straw', turn: 0.03 }); notice(k, 822, 246, ['WASH', 'behind them'], { w: 52, turn: 0.02 });
    k.at(822, 316, () => { k.shape('M-22 0H22L17 21Q0 29 -17 21Z', { tint: 'card', tone: 'b', gap: 1.8, hw: 0.7, w: 1.3 }); for (const s of [-1, 1]) k.line(`M${s * 8} 0V-9H${s * 8 - s * 6}V-5`, 2.4); k.shape(P.rect(-26, -30, 52, 12), { tint: 'mist', w: 0.9 }); k.line('M4 26V46', 2.2); });
    k.shape(P.rect(696, 112, 148, 19, 1), { tint: 'straw', w: 1 }); k.text('WHEN I GROW UP', 770, 126.4, 13.5, { font: 'fat', sx: 0.9 });
    const painted = (x, y, a, name, will, f) => k.at(x, y, () => { k.shape(P.rect(-22.5, -28, 45, 70), { tint: 'card', w: 1.1 }); f(); k.text(name, 0, 26.6, 9, { font: 'text' }); k.text(will, 0, 36.6, 9, { font: 'text' }); k.solid(P.circle(0, -25, 1.4), 'crimson'); }, 1, a);
    painted(718, 168, -0.04, 'E. Tuck', 'a star', () => { k.shape(P.star(0, -4, 17, 8, 5), { tint: 'gamboge', w: 1.6 }); for (const q of [-3, 3]) k.solid(P.circle(q, -5.6, 1.4), 'ink'); k.line('M-4 -1Q0 3.4 4 -1', 1.3); k.line('M-18 15Q-14 10 -10 15M-5 16Q0 11 5 16M10 15Q14 10 18 15', 1.8, { color: 'umber' }); });
    painted(770, 171, 0.03, 'A. Bolster', 'a bus', () => { k.shape('M-17 -17H15V6H-17Z', { tint: 'crimson', w: 1.6 }); for (const y of [-14, -5]) for (const x of [-13.6, -4.6, 4.4]) k.shape(P.rect(x, y, 6.6, 6), { tint: 'straw', w: 0.9 }); for (const x of [-10, 8]) k.shape(P.circle(x, 8, 4.2), { tint: 'ink', w: 1 }); k.line('M-20 13Q0 11 20 14', 1.6, { color: 'umber' }); });
    painted(821, 167, -0.02, 'Brian', 'a shepherd', () => { k.line('M-19 13Q-5 5 20 12', 3, { color: 'emerald' }); for (const [x, y] of [[-12, 3], [2, 0], [13, 5]]) { k.shape(P.oval(x, y, 5.2, 3.8), { tint: 'pearl', w: 1.2 }); k.line(`M${x - 2.6} ${y + 3.6}v4M${x + 2.6} ${y + 3.6}v4`, 1.1); k.solid(P.circle(x + 5, y - 1, 1.8), 'ink'); } k.shape(P.circle(12, -16, 4.4), { tint: 'straw', w: 1 }); });
    crepe(k, 96, 80, 480, 80, 26, ['crimson', 'carmine']); crepe(k, 480, 80, 866, 80, 26, ['emerald', 'sap']); k.shape(P.star(480, 82, 10, 6.6, 9), { tint: 'card', w: 1 }); k.shape(P.circle(480, 82, 3.6), { tint: 'crimson', w: 0.7 });
  }, { haze: 0.3 });
  /* the basket it came in */
  const hamper = () => keep('act5/hamper', () => bake(-40, -66, 80, 68, k => {
    k.shape('M-36 -34L-31 -62H31L36 -34Z', { tint: 'honey', tone: 't', gap: 1.8, hw: 0.8, w: 1.4 }); for (let y = -58; y < -36; y += 6) k.line(`M${-32 - (y + 62) * 0.16} ${y}H${32 + (y + 62) * 0.16}`, 0.8);
    k.shape('M-30 -34Q-20 -46 -8 -36Q4 -48 14 -36Q24 -42 31 -33Z', { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.7, w: 1.1 });
    k.shape('M-36 -34H36L33 -2H-33Z', { tint: 'sand', tone: 'br', gap: 2, hw: 0.8, w: 1.5 }); for (let y = -28, q = 0; y < -4; y += 5.6, q++) for (let x = -31 + (q % 2) * 5; x < 30; x += 10) k.line(`M${x} ${y}q5 3.6 10 0`, 0.95);
    k.shape(P.rect(-24, -25, 48, 16, 1), { tint: 'card', w: 1.1 }); k.text('CAMEL', 0, -14.4, 10, { font: 'fat', sx: 0.92 }); k.line('M-19 -11.4H19', 0.7);
  }, { seed: 130, card: 1.4 }));
  G.SETS.pegs = { cloth: pegs, back(r) { put(r.c, hamper(), 302, F - 1); } };
  /* swing doors. There is a great deal of light on the other side */
  A.door = (r, o) => {
    const c = r.c, x = o.x, y = o.y, u = ease.inOut(o.open || 0), sway = o.open > 0.98 ? Math.sin(r.t * 0.12) * 0.02 : 0;
    put(c, keep('act5/doorway', () => bake(-46, -168, 92, 170, k => { k.shape(P.rect(-43, -134, 86, 134), { tint: 'umber', tone: 'r', gap: 1.8, hw: 0.8, w: 1.4 }); k.shape(P.rect(-36, -127, 72, 127), { tint: 'straw', w: 1 }); k.shape(P.rect(-34, -164, 68, 25, 2), { tint: 'card', w: 1.3 }); k.text('HALL', 0, -145, 17, { font: 'fat' }); k.line('M-22 -139V-134M22 -139V-134', 1.2); }, { seed: 131, card: 1.2 })), x, y);
    if (u > 0.02) { c.save(); c.beginPath(); c.rect(x - 36, y - 127, 72, 127); c.clip(); const g = c.createRadialGradient(x, y - 60, 6, x, y - 60, 84); g.addColorStop(0, '#fff6d6'); g.addColorStop(1, '#f3cf7c'); c.fillStyle = g; c.fillRect(x - 36, y - 127, 72, 127); for (let i = 0; i < 6; i++) { const q = x - 32 + i * 13, h = 26 + (i * 17) % 11; c.fillStyle = 'rgba(90,60,40,0.42)'; c.beginPath(); c.arc(q, y - h - 22 + Math.sin(r.t * 0.09 + i) * 0.8, 6.4, 0, TAU); c.fill(); c.fillRect(q - 8, y - h - 14, 16, h); } c.restore(); }
    const leaf = keep('act5/leaf', () => bake(0, -127, 37, 128, k => { k.shape(P.rect(0, -127, 36, 127, 1), { tint: 'emerald', tone: 'r', dark: 0.8, gap: 2, hw: 0.8, w: 1.5 }); k.shape(P.circle(18, -92, 10.6), { tint: 'sand', w: 1.2 }); k.shape(P.circle(18, -92, 8), { tint: 'mist', tone: 'br', gap: 1.6, hw: 0.6, w: 1 }); k.shape(P.rect(24, -72, 7, 20, 1), { tint: 'gamboge', w: 0.9 }); k.shape(P.rect(4, -13, 28, 10), { tint: 'sand', tone: 'b', gap: 1.4, hw: 0.6, w: 0.9 }); }, { seed: 132, card: 1 }));
    for (const q of [0, 1]) { c.save(); c.translate(x + (q ? 36 : -36), y); c.transform(q ? -(1 - u * 0.8 + sway) : 1 - u * 0.8 + sway, (q ? 1 : 1) * u * 0.06, 0, 1, 0, 0); put(c, leaf, 0, 0); c.restore(); }
  };

  /* ---- all of it, once it is done up ---- */
  const HUMP = 4, REACH = 32;
  const strap = (c, d, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(d); };
  function midriff(c, b, f, turn, o) {                                 // whatever is between them, however far that is. b and f: where each half has got to
    const co = Math.cos(turn), si = Math.sin(turn), at = (q, x, y) => [q.x + x * co - y * si, q.y + x * si + y * co], t0 = at(b, 23, -61), t1 = at(f, -23, -61), b0 = at(b, 23, -26.5), b1 = at(f, -23, -26.5), L = Math.hypot(t1[0] - t0[0], t1[1] - t0[1]), long = Math.max(0, L - 22), sag = Math.min(20, long * 0.1) + 1, pinch = Math.min(10, long * 0.05), N = 16;
    /* leaves each half the way that half is facing */
    const run = (p, q, u, k) => { const h = Math.max(6, (q[0] - p[0]) * 0.42), v = 1 - u, A = v * v * v, B = 3 * v * v * u, C1 = 3 * v * u * u, D = u * u * u; return [A * p[0] + B * (p[0] + co * h) + C1 * (q[0] - co * h) + D * q[0], A * p[1] + B * (p[1] + si * h) + C1 * (q[1] - si * h) + D * q[1] + 4 * u * v * k]; };
    const top = u => run(t0, t1, u, sag), bot = u => run(b0, b1, u, sag - pinch), up = new Path2D(), dn = new Path2D(), all = new Path2D(); for (let i = 0; i <= N; i++) { const p = top(i / N), q = bot(i / N), m = i ? 'lineTo' : 'moveTo'; up[m](p[0], p[1]); dn[m](q[0], q[1]); all[m](p[0], p[1]); } for (let i = N; i >= 0; i--) all.lineTo(...bot(i / N)); all.closePath();
    c.save(); c.lineJoin = c.lineCap = 'round'; strap(c, up, 5.4, PAL.card); strap(c, dn, 5.4, PAL.card); c.fillStyle = PAL.sand; c.fill(all); c.save(); c.clip(all);
    c.strokeStyle = 'rgba(109,67,40,0.3)'; c.lineWidth = 0.55; for (let v = 1; v < 12; v++) { c.beginPath(); for (let i = 0; i <= N; i++) { const p = top(i / N), q = bot(i / N); c[i ? 'lineTo' : 'moveTo'](lerp(p[0], q[0], v / 12), lerp(p[1], q[1], v / 12)); } c.stroke(); } for (let i = 1; i < 9; i++) { const p = top(i / 9), q = bot(i / 9); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
    c.strokeStyle = PAL.ink; for (let i = 0; i < 16; i++) { const u = (i + 0.5) / 16, p = top(u), q = bot(u), n = 0.45 + ((i * 7) % 5) * 0.09; c.globalAlpha = 0.6; c.lineWidth = 0.9; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(lerp(p[0], q[0], n) + L * 0.012, lerp(p[1], q[1], n)); c.stroke(); }
    if (long > 24) {                                                    // it was sent with potatoes in. You would never know, normally
      const word = 'POTATOES', n = word.length; c.font = G.font(17, 'fat'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = PAL.umber; c.globalAlpha = clamp((long - 24) / 40, 0, 0.8);
      for (let i = 0; i < n; i++) { const u = 0.1 + 0.8 * (i + 0.5) / n, p = top(u), q = bot(u), p2 = top(u + 0.03), q2 = bot(u + 0.03), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; c.save(); c.translate(x, y); c.rotate(Math.atan2((p2[1] + q2[1]) / 2 - y, (p2[0] + q2[0]) / 2 - x)); c.scale(L * 0.8 / n / 13.5, 1); c.fillText(word[i], 0, 1); c.restore(); }
    }
    c.globalAlpha = 1; c.restore(); strap(c, up, 1.7, PAL.ink); strap(c, dn, 2.2, PAL.ink);
    /* the seam */
    const p = top(0.5), q = bot(0.5), n = o.buttons === undefined ? 3 : o.buttons; c.lineWidth = 1.1; c.strokeStyle = PAL.ink; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo((p[0] + q[0]) / 2 + 1.4 + (3 - n) * 2, (p[1] + q[1]) / 2, q[0], q[1]); c.stroke();
    for (let i = 0; i < n; i++) put(c, keep('camel/button', () => bake(-4, -4, 8, 8, k => { k.shape(P.circle(0, 0, 3.4), { tint: 'crimson', tone: 'br', gap: 1.1, hw: 0.6, w: 0.95 }); for (const x of [-1, 1]) k.solid(P.circle(x, 0, 0.6), 'ink'); }, { card: 0.7, seed: 67 })), lerp(p[0], q[0], 0.2 + i * 0.3) + 0.4, lerp(p[1], q[1], 0.2 + i * 0.3), long > 20 ? { sx: 1 + long * 0.002 } : undefined);
    c.restore();
  }
  const stand = (r, o) => o.x - (o.slid || 0) * (1 - r.a);
  const sinking = o => (o.sit > 0 ? ease.out(clamp((41 - o.sit) / 6, 0, 1)) * clamp(o.sit / 9, 0, 1) : 0);
  const spot = (o, id) => { const h = o.part(id), f = h === o.f, s = f ? 1 : -1; return { x: s * REACH + h.at + h.push + h.drag, y: h.y - h.over, f, h }; };
  A.camel = (r, o) => {
    const c = r.c, w = r.world, fr = w[o.front], bk = fr.mate, f = spot(o, o.front), b = spot(o, bk.id), sit = sinking(o), sx = Math.cos(Math.PI * o.turn), t = r.t, gone = o.apart ? clamp((o.t - o.apart) / 30, 0, 1) : 0, stretch = -o.b.drag, high = o.f.over > 8 || o.b.over > 8;
    const slope = clamp(Math.atan2(f.y - b.y, f.x - b.x), -0.6, 0.6), mood = id => { const h = o.part(id); return sit > 0.3 ? (id === o.front ? 'worry' : 'shut') : gone ? 'worry' : stretch > 22 ? (h === o.b ? 'shout' : 'worry') : high ? 'laugh' : o.gear > 0.55 ? 'laugh' : o.gear > 0.25 ? 'glad' : 'plain'; };
    prints(r, o); c.save(); c.translate(stand(r, o), F); if (o.turn > 0 || sx < 0) c.scale(Math.abs(sx) < 0.03 ? 0.03 : sx, 1);
    for (const q of [f, b]) { const k = clamp(1 + q.y / 90, 0.35, 1); c.globalAlpha = 0.2 * k; c.fillStyle = PAL.ink; c.beginPath(); c.ellipse(q.x, 2, 30 * k + 4, 3.4 * k, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
    const wind = r.calm ? 0 : clamp((o.gear - 0.3) / 0.5, 0, 1) * clamp(o.go / 5, 0, 1) * (gone ? 0 : 1); if (wind > 0.05) for (let i = 0; i < 5; i++) { const q = (t * (0.031 + i % 3 * 0.006) + i * 0.37) % 1, L = (70 + i * 31 % 60) * (0.5 + wind * 0.7); streak(c, b.x - 34 - L - q * 46 - (i % 2) * 14, b.y * 0.6 - 90 + i * 19 + Math.sin(t * 0.07 + i) * 3, L, 3.4 - (i % 3) * 0.6, wind * Math.sin(q * Math.PI), Math.sin(t * 0.09 + i * 2) * 7); }
    const st = id => ({ mood: r.live && w[id].mood === 'laugh' ? 'laugh' : mood(id), look: id === o.front ? [stretch > 22 ? -1 : 0.7, stretch > 22 ? 0.2 : 0] : [0.8, stretch > 22 ? -0.4 : 0], t, roll: 0 });
    const ate = o.chew > 0 ? 150 - o.chew : 999, mouth = ate < 126 ? 1 - Math.floor(ate / 42) / 3 : 0, gulp = mouth ? clamp((ate % 42 - 28) / 14, 0, 1) : 0;          // down in three
    const legs = h => (o.sit > 0 || (h.leg < -0.99 && o.v < 0.4 && !h.kick) ? 0 : h.leg);
    c.save(); c.translate(b.x - gone * 6, b.y); c.rotate(slope * 0.45 - gone * 0.24); halfOf(c, 'BACK', bk.id, bk, st(bk.id), { leg: legs(o.b), sit, wag: Math.sin(t * (0.1 + o.gear * 0.3)) * (0.25 + o.gear * 0.4) - o.gear * 0.7 + Math.sin(t * 0.5) * clamp(1 - (o.t - (o.wagged || -99)) / 50, 0, 1) }); c.restore();
    c.save(); c.translate(f.x + gone * 6, f.y); c.rotate(slope * 0.45 + gone * 0.24); halfOf(c, 'FRONT', o.front, fr, st(o.front), { leg: legs(o.f), sit, lunge: Math.max(o.lunge, o.fancy * 0.3), mouth, nod: 0.05 + o.gear * 0.16 - slope * 0.7 + Math.sin(t * 0.05) * 0.03 - sit * 0.3 - (gulp > 0 ? Math.sin(gulp * Math.PI) * 0.3 : 0), jaw: mouth ? 0.36 + Math.abs(Math.sin(t * 0.3)) * 0.12 - gulp * 0.2 : o.chew > 0 ? 0.12 + Math.abs(Math.sin(t * 0.22)) * 0.34 : o.fancy > 0.05 ? o.fancy * 0.62 : high || o.gear > 0.7 ? 0.2 + Math.sin(t * 0.3) * 0.08 : 0 }); c.restore();
    if (!gone) midriff(c, { x: b.x, y: b.y + sit * 20 }, { x: f.x, y: f.y + sit * 20 }, slope * 0.45, o);
    if (o.chew > 0) for (let i = 0; i < 5; i++) { const u = ((150 - o.chew) * 0.03 + i * 0.21) % 1; c.fillStyle = i % 2 ? PAL.straw : PAL.sap; c.beginPath(); c.arc(f.x + 62 + i * 3 - u * 12, f.y - 82 + u * u * 60, 1.5, 0, TAU); c.fill(); }
    if (sit > 0.2) for (let i = 0; i < 3; i++) { const a = t * 0.09 + i * 2.1; spark(c, f.x + 40 + Math.cos(a) * 20, f.y - 96 + Math.sin(a) * 6 + sit * 20, 4.4 * sit, a); }
    c.restore();
  };

  /* A paper star goes from hump to hump. Where it comes down, that is whose turn it is. */
  const badge = who => keep('act5/badge/' + who, () => bake(-22, -22, 44, 44, k => { k.shape(P.star(0, 0, 20.5, 14, 9), { tint: who === 'jump' ? 'crimson' : DYE[who].main, tone: 'br', dark: 0.6, gap: 1.8, hw: 0.7, w: 1.5 }); k.shape(P.circle(0, 0, 12.6), { tint: 'card', w: 0.9 }); }, { card: 1.6, seed: 140 }));
  A.camelOver = (r, o) => {
    if (!o.star || !o.keys) return; const c = r.c, who = o.turnOf, sit = sinking(o), age = o.t + r.a - o.turnAt, over = id => { const q = spot(o, id); return { x: stand(r, o) + q.x + (q.f ? HUMP : -HUMP) + (q.f ? -4 : 0), y: F + q.y - 114 + sit * 20 }; };
    const u = clamp(age / 10, 0, 1), B = over(who), A0 = over(other(who)), wait = Math.max(0, age - 10), x = lerp(A0.x, B.x, ease.out(u)), y = Math.max(96, lerp(A0.y, B.y, u) - Math.sin(u * Math.PI) * 30 - Math.abs(Math.sin(wait * 0.13)) * 6 * (wait > 0 ? 1 : 0)), jump = o.key === 'J', seat = who === 'edie' ? 0 : 1, k = jump ? 1.12 + Math.sin(r.t * 0.3) * 0.05 : 1;
    if (u >= 1 && wait < 9) { c.save(); c.globalAlpha = 1 - wait / 9; c.strokeStyle = PAL[DYE[who].main]; c.lineWidth = 3; c.beginPath(); c.ellipse(B.x, B.y + 21, 10 + wait * 2.4, 4 + wait * 0.6, 0, 0, TAU); c.stroke(); c.restore(); }
    c.save(); if (sit > 0.1) c.globalAlpha = 0.45; put(c, badge(jump ? 'jump' : who), x, y, { turn: Math.sin(r.t * 0.06) * 0.08 + (1 - u) * 1.2, sx: k, sy: k * (u >= 1 && wait < 6 ? 0.82 + wait * 0.03 : 1) }); c.restore();
    G.props.keycap(r, x, y - 0.6, G.input.label(seat, jump ? 'J' : 'R'), { size: 14.5, lit: u >= 1 && !sit, alpha: sit > 0.1 ? 0.5 : 1, down: o.part(who).kick > 4 });
    const both = o.sit > 0 && o.why === 'together', says = both ? 'TAKE TURNS' : jump ? 'JUMP' : o.names ? (who === o.front ? 'FRONT' : 'BACK') : null;
    if (says) { c.save(); c.translate(both ? o.x : x, y - 32); c.rotate(-0.06); c.font = G.font(15.5, 'fat'); const w = c.measureText(says).width + 14; c.fillStyle = PAL[both ? 'card' : jump ? 'crimson' : DYE[who].main]; c.strokeStyle = PAL.ink; c.lineWidth = 1.3; c.beginPath(); c.rect(-w / 2, -10, w, 20); c.fill(); c.stroke(); c.fillStyle = both ? PAL.crimson : jump || who === 'gus' ? PAL.card : PAL.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(says, 0, 1); c.restore(); }
  };
  /* ---- 5.3: the hall, going by ----
     A wall, the mothers and fathers, and the floor, each at its own pace. Nothing small may repeat: at a gallop it would shimmer. */
  const BASE = 404, TOP = F - 42, mod = (i, n) => ((i % n) + n) % n;
  const trip = r => { const c = r.world.camel; return c.dist - (c.gone ? 0 : c.go * (1 - r.a)); };
  const belt = (off, w, f) => { for (let i = Math.floor(off / w) - 1, x; (x = S.x + i * w - off) < S.r + 40; i++) f(i, x); };
  const hall = () => X.cloth('schoolhall', k => {
    k.shape(P.rect(84, 30, 792, 268), { tint: '#ece2c6', w: 0, blots: 0 }); k.hatch(P.rect(84, 30, 792, 250), { tone: (x, y) => 0.5 - 0.44 * ((y - 30) / 250), gap: 4, w: 0.6, angle: 0.002, alpha: 0.35 });
    k.shape(P.rect(84, 296, 792, 164), { tint: '#a9b98a', w: 0, blots: 0 }); k.hatch(P.rect(84, 298, 792, 110), { tone: 'b', gap: 3.2, w: 0.6, angle: 0.002, alpha: 0.5 }); k.shape(P.rect(84, 291, 792, 6), { tint: 'umber', w: 0.9 });
  }, { haze: 0.16 });
  const framed = (k, x, y, w, h, turn, f) => k.at(x, y, () => { k.shape(P.rect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, 1), { tint: 'gamboge', tone: 'br', gap: 1.7, hw: 0.7, w: 1.3 }); k.shape(P.rect(-w / 2, -h / 2, w, h), { tint: 'umber', w: 0.9 }); f(); }, 1, turn || 0);
  const radiator = (k, x, y, n) => { for (let i = 0; i < n; i++) k.shape(P.rect(x + i * 9, y, 7.6, 38, 3), { tint: 'card', tone: 'r', dark: 0.6, gap: 1.5, hw: 0.6, w: 1 }); k.line(`M${x - 6} ${y + 32}H${x + n * 9 + 4}`, 2.6, { even: true }); };
  const camelBy = (k, x, y, turn, d, name, col) => k.at(x, y, () => { k.shape(P.rect(-32, -26, 64, 52), { tint: 'card', w: 1.1 }); k.line(d, 3.2, { color: col || 'honey' }); k.line('M-28 14H28', 1.6, { color: 'gamboge', alpha: 0.6 }); k.text(name, 0, 22.6, 7, { font: 'text' }); k.solid(P.circle(0, -23, 1.4), 'crimson'); }, 1, turn);
  const WALL = [
    k => { snowy(k, 28, 98, 112, 132); snowy(k, 196, 98, 112, 132); radiator(k, 44, 248, 9); radiator(k, 212, 248, 9); },
    k => {
      k.shape(P.rect(24, 101, 158, 184, 3), { tint: 'umber', tone: 'br', gap: 2.4, hw: 0.9, w: 1.6 }); k.line(P.rect(31, 108, 144, 170, 1), 1, { color: 'gamboge' }); k.text('HEAD BOYS', 103, 128, 15, { font: 'fat', color: 'straw' });
      ['1905   A. PRATT', '1906   B. PRATT', '1907   C. PRATT', '1908   nobody', '1909   D. PRATT', '1910   E. PRATT', '1911   PRATT, F.'].forEach((t, i) => k.text(t, 45, 148 + i * 18.6, 12.5, { font: 'text', color: 'sand', align: 'left' }));
      framed(k, 258, 166, 78, 96, 0.02, () => {
        k.shape('M-30 48Q-28 14 0 12Q28 14 30 48Z', { tint: 'iron', w: 1 }); k.shape('M-6 14L0 26L6 14Z', { tint: 'card', w: 0.8 }); k.shape(P.oval(0, -6, 15, 19), { tint: 'flesh', tone: 'l', dark: 0.5, gap: 1.8, hw: 0.6, w: 1.1 });
        for (const s of [-1, 1]) {
          k.shape(`M${s * 14} -10Q${s * 24} 2 ${s * 17} 16Q${s * 9} 14 ${s * 10} 4Z`, { tint: 'pearl', tone: 'b', gap: 1.4, hw: 0.6, w: 1 });
          k.shape(P.circle(s * 5.4, -8, 2.8), { w: 0.8 }); k.solid(P.circle(s * 5.4 + 1, -7, 1.3), 'ink'); k.line(`M${s * 2} -12.6L${s * 9} -15`, 1.6);
        }
        k.line('M0 -5Q4 1 0 2M-5 7Q0 4 5 7', 1.1);
      });
      k.shape(P.rect(226, 224, 64, 13), { tint: 'straw', w: 0.8 }); k.text('OUR FOUNDER', 258, 234, 9.5, { font: 'fat', sx: 0.72 });
    },
    k => {
      wallBars(k, 18, 118, 92, 288); for (const x of [176, 226, 276]) { k.line(`M${x} 78Q${x + 2} 180 ${x - 1} 272`, 5, { even: true }); k.line(`M${x} 78Q${x + 2} 180 ${x - 1} 272`, 3, { even: true, color: 'sand' }); for (let y = 86; y < 268; y += 7) k.line(`M${x - 2} ${y}l4 3`, 0.6); k.shape(P.oval(x - 1, 274, 5, 6), { tint: 'sienna', w: 1 }); }
      /* he has been up there since Thursday */
      k.at(226, 138, () => {
        for (const s of [-1, 1]) k.shape(`M${s * 5} 8Q${s * 14} -4 ${s * 9} -17Q${s * 6} -25 0 -25L${s * -1} -21Q${s * 4} -20 ${s * 6} -14Q${s * 8} -4 ${s * 2} 4Z`, { tint: 'flesh', w: 1 });
        k.shape('M-8 7Q0 4 8 7L8 22H-8Z', { tint: 'crimson', tone: 'r', gap: 1.6, hw: 0.6, w: 1.1 }); k.text('7', 0, 19, 11, { font: 'fat', color: 'card' }); for (const s of [-1, 1]) k.shape(`M${s * 7} 27Q${s * 15} 38 ${s * 2} 47L${s * -1} 43Q${s * 6} 37 ${s * 1} 29Z`, { tint: 'flesh', w: 1 }); k.shape('M-8.6 21H8.6L9 30Q4 32 0 28Q-4 32 -9 30Z', { tint: 'ink', w: 0.9 }); for (const s of [-1, 1]) k.shape(P.oval(s * -1.8, 46, 5, 3), { tint: 'umber', w: 0.8 });
        k.shape('M-9 -4Q-10 -15 0 -15.6Q10 -15 9 -4Z', { tint: 'umber', w: 1 }); k.at(0, -3, () => phiz(k, 'wide', { turn: 0 })); k.shape('M-8 -5Q-8 -13 0 -13.4Q8 -13 8 -5Q3 -10 -2 -8Q-5 -8 -8 -5Z', { tint: 'umber', w: 0.9 });
      });
      notice(k, 96, 232, ['ROPES', 'up is easy'], { w: 58, turn: -0.03 });
    },
    k => {
      k.shape(P.rect(36, 101, 258, 21, 1), { tint: 'straw', w: 1 }); k.text('THE CAMEL, by CLASS 2', 165, 117, 14.5, { font: 'fat', sx: 0.94 });
      camelBy(k, 66, 160, -0.04, 'M-18 13V0Q-10 -17 0 0L8 0L12 -14H20M8 0V13', 'Joan'); camelBy(k, 140, 158, 0.03, 'M-24 13V0Q-20 -14 -15 0Q-10 -14 -5 0Q0 -14 5 0V13M5 0L14 -13H22', 'Brian'); camelBy(k, 214, 162, -0.02, 'M-6 13V2Q-10 -14 0 -16Q10 -14 6 2V13M0 -2V8', 'A. Bolster', 'umber'); camelBy(k, 286, 159, 0.05, 'M-14 14V-4H8V14M8 -4L10 -14M-14 -4L-22 -10', 'a dog');
      snowy(k, 60, 210, 84, 56); clock(k, 222, 240, 25);
    },
    k => {
      k.shape(P.rect(30, 100, 176, 24, 1), { tint: 'card', w: 1.2 }); k.text('SCHOOL DINNERS', 118, 118, 16, { font: 'fat', sx: 0.86 }); k.shape(P.rect(34, 126, 168, 122, 2), { tint: 'umber', tone: 'r', gap: 2, hw: 0.8, w: 1.5 }); k.shape(P.rect(42, 134, 152, 106), { tint: 'slate', tone: 't', gap: 2.4, hw: 0.8, w: 1 });
      k.at(112, 198, () => { k.shape('M-26 42Q-26 6 0 4Q26 6 26 42Z', { tint: 'card', tone: 'r', dark: 0.5, gap: 2, hw: 0.6, w: 1.2 }); k.at(0, -8, () => phiz(k, 'cross', { turn: 2 }), 1.6); k.shape('M-15 -17Q-17 -31 0 -32Q17 -31 15 -17Q0 -23 -15 -17Z', { tint: 'card', tone: 'b', gap: 1.6, hw: 0.6, w: 1.1 }); k.line('M26 30L46 -12', 3.2); k.shape('M40 -18Q52 -22 54 -12Q46 -4 40 -10Z', { tint: 'pearl', w: 1.1 }); });
      k.shape(P.rect(26, 240, 184, 11, 1), { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.7, w: 1.2 }); k.shape('M52 240L48 222H88L84 240Z', { tint: 'pearl', tone: 'r', gap: 1.6, hw: 0.7, w: 1.1 }); for (const x of [58, 68, 78]) k.line(`M${x} 219Q${x + 5} 213 ${x} 206`, 1.1, { color: 'pearl' });
      k.at(262, 168, () => { k.shape(P.rect(-40, -44, 80, 92, 2), { tint: 'iron', w: 1.5 }); ['MON  turnip', 'TUE  turnip', 'WED  mash', '(turnip)', 'THU  half day'].forEach((t, i) => k.text(t, -34, -25 + i * 16.5, 11.4, { font: 'text', color: 'card', align: 'left' })); });
    },
    k => {
      snowy(k, 24, 98, 112, 132); radiator(k, 40, 248, 9); k.shape(P.rect(168, 101, 140, 94, 2), { tint: 'sienna', tone: 'r', gap: 2.2, hw: 0.8, w: 1.5 }); k.shape(P.rect(174, 107, 128, 82), { tint: '#b98f5e', w: 0.8 });
      notice(k, 206, 113, ['CHESS CLUB', 'is off. Bring', 'the queen back'], { w: 58, turn: -0.04 }); notice(k, 270, 117, ['FOUND', 'one glove', 'one tooth'], { w: 50, tint: 'straw', turn: 0.03 }); k.shape(P.poly([190, 158], [232, 156], [233, 182], [192, 183]), { tint: 'rose', w: 0.9 }); k.text('CHOIR', 212, 174, 10, { font: 'fat' });
      for (const [x, t] of [[196, 'FIRE'], [240, 'FIRE'], [284, 'SWEETS']]) { k.line(`M${x - 12} 224Q${x} 204 ${x + 12} 224`, 1.6); k.shape(`M${x - 14} 224H${x + 14}L${x + 10} 254Q${x} 258 ${x - 10} 254Z`, { tint: 'crimson', tone: 'r', gap: 1.7, hw: 0.8, w: 1.2 }); k.text(t, x, 243, 9, { font: 'fat', color: 'card', sx: t.length > 4 ? 0.6 : 0.9 }); }
    },
  ];
  const wall = i => keep('act5/wall/' + i, () => bake(0, 74, 330, 220, WALL[i], { card: 0, seed: 200 + i, grain: 0.5 }));

  /* The mothers and fathers, on the small chairs. */
  const SITS = [
    { coat: 'iron', legs: 'ink', hair: 'umber', hat: 'bowler', tash: 'umber' }, { coat: 'plum', legs: 'plum', hair: 'sienna', hat: 'feather', skirt: 1 }, { coat: 'sand', legs: 'umber', hair: 'honey', camera: 1 },
    { coat: 'rose', legs: 'rose', hair: 'pearl', bun: 1, specs: 1, skirt: 1, knit: 1 }, { coat: 'slate', legs: 'iron', hair: 'ink', hat: 'cap', doze: 1 }, { coat: 'sap', legs: 'sap', hair: 'umber', bun: 1, skirt: 1, baby: 1 },
    { coat: 'sienna', legs: 'umber', hair: 'pearl', bald: 1, tash: 'pearl' }, { coat: 'mist', legs: 'mist', hair: 'honey', hat: 'cloche', skirt: 1 }, { coat: 'umber', legs: 'iron', hair: 'umber', hat: 'trilby', specs: 1 },
  ];
  const sitter = n => keep('act5/sit/' + n, () => bake(-19, -74, 38, 77, k => {
    const q = SITS[n]; for (const x of [-13, 13]) k.line(`M${x} -40V0`, 2.6, { even: true }); 
    for (const s of [-1, 1]) { if (!q.skirt) k.shape(`M${s * 5 - 3.4} -22H${s * 5 + 3.4}L${s * 5 + 2.4} -3H${s * 5 - 2.4}Z`, { tint: q.legs, w: 1 }); else k.line(`M${s * 3} -14V-3`, 3); k.shape(P.oval(s * (q.skirt ? 3.6 : 5.4), -1.8, 4, 2.2), { tint: 'ink', w: 0.6, slip: 0 }); }
    if (q.skirt) k.shape('M-11 -26H11L13 -9Q0 -6 -13 -9Z', { tint: q.coat, tone: 'b', gap: 1.7, hw: 0.7, w: 1.1 }); else k.shape('M-11 -27H11L11.6 -18Q0 -15 -11.6 -18Z', { tint: q.legs, w: 1 });
    k.shape('M-6.6 -47Q0 -50 6.6 -47Q13 -45 14 -36L12.6 -23Q0 -19 -12.6 -23L-14 -36Q-13 -45 -6.6 -47Z', { tint: q.coat, tone: 'column', dark: 0.8, gap: 1.8, hw: 0.7, angle: 0.25, w: 1.2 }); k.shape('M-4.4 -47.6L0 -39L4.4 -47.6Z', { tint: q.skirt ? 'card' : 'pearl', w: 0.8 }); if (!q.skirt) k.line('M0 -45V-40', 2, { color: 'crimson' });
    for (const s of [-1, 1]) k.shape(P.circle(s * 3.4, -24.4, 2.6), { tint: 'flesh', w: 0.8 });
    if (q.bun) k.shape(P.circle(0, -67, 4), { tint: q.hair, w: 0.9 }); if (!q.bald) k.shape('M-9 -52Q-10.4 -65 0 -65.6Q10.4 -65 9 -52Q0 -56 -9 -52Z', { tint: q.hair, tone: 't', gap: 1.5, hw: 0.6, w: 1.05 });
    k.shape(P.oval(0, -55.4, 7.9, 8.6), { tint: 'flesh', tone: 'l', dark: 0.25, gap: 1.6, hw: 0.5, w: 1.05 }); for (const x of [-4.6, 4.6]) k.tint(P.circle(x, -52, 1.9), 'blush', { card: false, alpha: 0.55, slip: 0 });
    if (q.bald) for (const s of [-1, 1]) k.shape(P.oval(s * 8, -55, 2, 3.6), { tint: q.hair, w: 0.8 }); else k.shape('M-8 -56Q-8 -65 0 -65Q8 -65 8 -56Q4 -61.4 -1 -61Q-6 -60.4 -8 -56Z', { tint: q.hair, w: 0.9 });
    if (q.knit) { k.shape('M-5 -30H6L8 -17Q0 -14 -7 -17Z', { tint: 'crimson', tone: 'b', gap: 1.4, hw: 0.6, w: 0.95 }); k.line('M-9 -33L3 -26M9 -33L-3 -26', 1.2); }
    if (q.baby) { k.shape('M-9 -29Q-10 -38 -2 -38Q8 -37 9 -28Q4 -20 -5 -22Z', { tint: 'card', tone: 'b', gap: 1.6, hw: 0.6, w: 1 }); k.shape(P.circle(-3.4, -33, 3.8), { tint: 'flesh', w: 0.8 }); k.solid(P.circle(-4.4, -33.4, 0.6), 'ink'); k.solid(P.circle(-2, -33.4, 0.6), 'ink'); }
    if (q.camera) { k.shape(P.rect(-6, -40, 12, 11, 1), { tint: 'ink', w: 0.9 }); k.shape(P.circle(0, -34.4, 3.4), { tint: 'mist', w: 0.9 }); }
  }, { card: 0.9, seed: 220 + n, grain: 0.4 }));
  const titfer = n => keep('act5/hat/' + n, () => bake(-15, -18, 32, 22, k => ({
    bowler: () => { k.shape('M-8.4 0Q-9 -11 0 -11.4Q9 -11 8.4 0Z', { tint: 'iron', tone: 'l', gap: 1.4, hw: 0.7, w: 1 }); k.shape('M-13 -1.4Q0 2 13 -1.4Q12 2.4 0 2.6Q-12 2.4 -13 -1.4Z', { tint: 'iron', w: 0.9 }); },
    feather: () => { k.shape('M4 -6Q14 -18 15 -8Q10 -2 5 -3Z', { tint: 'rose', tone: 'r', gap: 1.2, hw: 0.6, w: 0.9 }); k.shape('M-8 0Q-8 -9 0 -9Q8 -9 8 0Z', { tint: 'plum', w: 1 }); k.shape('M-12 -1Q0 2.4 12 -1Q10 2.6 0 2.6Q-10 2.6 -12 -1Z', { tint: 'plum', w: 0.9 }); },
    cap: () => { k.shape('M-9 0Q-10 -8 0 -8.6Q10 -8 10 -1Z', { tint: 'sand', tone: 'b', gap: 1.4, hw: 0.7, w: 1 }); k.shape('M2 -2Q12 -2 13 2Q8 2.6 2 1Z', { tint: 'sand', w: 0.9 }); },
    cloche: () => { k.shape('M-10 3Q-11 -11 0 -11.4Q11 -11 10 3Q0 -2 -10 3Z', { tint: 'slate', tone: 'r', gap: 1.4, hw: 0.7, w: 1 }); k.shape(P.circle(6, -2, 2.4), { tint: 'crimson', w: 0.7 }); },
    trilby: () => { k.shape('M-8 0L-6.4 -10Q0 -7.6 6.4 -10L8 0Z', { tint: 'umber', tone: 'r', gap: 1.4, hw: 0.7, w: 1 }); k.shape('M-13 0Q0 -2 13 0Q8 3 0 2.6Q-8 3 -13 0Z', { tint: 'umber', w: 0.9 }); k.line('M-7.6 -2.6H7.6', 1.6); },
  })[n](), { card: 0.9, seed: 230 }));
  function gawp(c, lx, ly, mood, q) {                                  // drawn live: they have to look where they are looking
    const tx = lx * 2.5; c.strokeStyle = c.fillStyle = PAL.ink; c.lineWidth = 0.85; c.lineCap = 'round';
    for (const s of [-1, 1]) {
      const x = tx + s * 3, y = -0.6;
      if (mood === 'shut' || mood === 'laugh') { const h = mood === 'shut' ? 1.5 : -2; c.beginPath(); c.moveTo(x - 1.7, y); c.quadraticCurveTo(x, y + h, x + 1.7, y); c.stroke(); }
      else { const R = mood === 'wide' ? 2.5 : 1.8; c.fillStyle = PAL.card; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.stroke(); c.fillStyle = PAL.ink; c.beginPath(); c.arc(x + lx * (R - 1), y + ly * (R - 1), 1, 0, TAU); c.fill(); }
      const b = y - (mood === 'wide' ? 4.8 : 3.4); c.beginPath(); c.moveTo(x - 1.9, b); c.lineTo(x + 1.9, b); c.stroke();
      if (q.specs) { c.beginPath(); c.arc(x, y, 3.1, 0, TAU); c.stroke(); }
    }
    if (q.tash) { c.fillStyle = PAL[q.tash]; c.beginPath(); c.moveTo(tx - 4.6, 3.6); c.quadraticCurveTo(tx, 0.6, tx + 4.6, 3.6); c.quadraticCurveTo(tx, 3.6, tx - 4.6, 3.6); c.fill(); c.stroke(); }
    c.beginPath(); if (mood === 'wide') { c.ellipse(tx, 5, 1.5, 1.9, 0, 0, TAU); c.fillStyle = PAL.wine; c.fill(); } else if (mood === 'laugh') { c.moveTo(tx - 2.8, 3.8); c.quadraticCurveTo(tx, 8.4, tx + 2.8, 3.8); c.closePath(); c.fillStyle = PAL.wine; c.fill(); } else { c.moveTo(tx - 1.8, 4.8); c.quadraticCurveTo(tx, mood === 'glad' ? 6.8 : 4.8, tx + 1.8, 4.8); } c.stroke();
  }
  /* Anybody a good way off is only looking this way or that way. */
  const gaze = (n, side, mood) => keep(`act5/gaze/${n}/${side}/${mood}`, () => bake(-11, -9, 22, 20, (k, c) => { const q = SITS[n]; gawp(c, q.knit ? 0 : side, q.knit ? 1 : 0.15, mood, q); }, { card: 0, seed: 1, grain: 0 }));
  function crowd(r, D) {
    const c = r.c, w = r.world, o = w.camel, fast = clamp(o.go / 8, 0, 1), t = r.t;
    for (const [row, k, gap, y, s] of [[1, 0.6, 45, 377, 0.88], [0, 0.7, 50, BASE, 1]]) belt(D * k + row * 23, gap, (i, x0) => {
      const n = mod(i * 4 + row * 5, SITS.length), q = SITS[n], x = x0 + gap / 2, rel = x - o.x, near = clamp(1 - Math.abs(rel) / 180, 0, 1), jump = near * fast, past = rel < -20, lx = clamp(-rel / 110, -1, 1);
      const mood = q.knit ? 'plain' : q.doze && !(past && fast > 0.2) ? 'shut' : jump > 0.35 ? 'wide' : near > 0.4 ? 'glad' : 'plain', nod = q.doze && mood === 'shut' ? Math.sin(t * 0.03) * 0.8 + 1.4 : 0, up = jump * Math.abs(Math.sin(t * 0.3 + i)) * 4;
      c.save(); c.translate(x, y - up); c.scale(s, s); c.rotate((past ? 0.2 : -0.07) * jump); put(c, sitter(n), 0, 0);
      if (Math.abs(rel) > 110 && (mood === 'plain' || mood === 'shut')) put(c, gaze(n, rel > 0 ? -1 : 1, mood), 0, -55.4 + nod); else { c.save(); c.translate(0, -55.4 + nod); gawp(c, q.knit ? 0 : lx, q.knit ? 1 : 0.15, mood, q); c.restore(); }
      if (q.hat) { const fly = past ? Math.sin(clamp((-rel - 10) / 210, 0, 1) * Math.PI) * fast : 0; put(c, titfer(q.hat), fly * 20, -61 + nod - fly * 34, { turn: fly * 2.4 }); }
      if (q.camera && !r.calm) { const u = clamp(1 - Math.abs(rel - 40) / 26, 0, 1); if (u > 0) { c.globalAlpha = u * 0.9; c.fillStyle = '#fff8df'; c.beginPath(); c.arc(13, -50, 5 + u * 9, 0, TAU); c.fill(); c.globalAlpha = 1; } }
      c.restore();
    });
    c.fillStyle = 'rgba(240,229,200,0.27)'; c.fillRect(S.x - 10, S.y, S.w + 20, BASE - S.y); const g = c.createLinearGradient(0, BASE - 26, 0, BASE + 2); g.addColorStop(0, 'rgba(27,20,16,0)'); g.addColorStop(1, 'rgba(27,20,16,0.42)'); c.fillStyle = g; c.fillRect(S.x - 10, BASE - 26, S.w + 20, 28);
  }
  /* Boards, and a strip of matting down the middle for best. */
  const strip = () => keep('act5/strip', () => bake(-1, BASE - 5, 722, 62, k => {
    k.shape(P.rect(-40, BASE - 4, 800, 80), { tint: '#c69b62', w: 0, blots: 0, slip: 0 }); k.hatch(P.rect(-40, BASE - 4, 800, 60), { tone: 'even', gap: 5, w: 0.7, angle: 0.0005, alpha: 0.7 }); k.line(`M-30 ${BASE - 3.4}H752`, 1.6, { even: true }); for (const x of [40, 131, 246, 402, 533, 640]) k.line(`M${x} ${BASE - 3}V${BASE + 4}M${x + 60} ${BASE + 44}V${BASE + 54}`, 1.1);
    k.shape(P.rect(-40, BASE + 3, 800, 42), { tint: '#7f6047', w: 0, blots: 0, slip: 0 }); const q = k.rng; for (let i = 0; i < 380; i++) { const x = q.range(0, 690), y = q.range(BASE + 7, BASE + 41), l = q.range(6, 34); k.line(`M${x} ${y}h${Math.min(l, 719 - x)}`, 0.7, { color: i % 3 ? 'ink' : 'sand', alpha: 0.4 }); }
    for (const y of [BASE + 5.4, BASE + 42.4]) k.line(`M-30 ${y}H752`, 1.7, { even: true, color: 'crimson' }); for (const y of [BASE + 2.8, BASE + 45]) k.line(`M-30 ${y}H752`, 1.4, { even: true });
    /* what turns up on a floor */
    k.at(520, BASE + 26, () => { k.shape(P.poly([-8, -3], [6, -5], [9, 3], [-6, 5]), { tint: 'card', w: 0.9 }); k.line('M-4 -1L5 -2M-3 2L6 0.6', 0.6); }); k.at(120, BASE + 50, () => { k.shape(P.circle(0, 0, 2.6), { tint: 'umber', w: 0.8 }); }); k.at(640, BASE + 12, () => { k.shape('M-6 0L-10 -3V3ZM6 0L10 -3V3Z', { tint: 'rose', w: 0.7 }); k.shape(P.oval(0, 0, 6, 3), { tint: 'rose', w: 0.8 }); });
  }, { card: 0, seed: 240, grain: 0.4 }));
  /* one line of an engraver's wind: thick in the middle and nothing at the ends */
  const streak = (c, x, y, L, w, a, bend) => { const lens = q => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L * 0.4, y - q + bend, x + L, y); c.quadraticCurveTo(x + L * 0.4, y + q + bend, x, y); c.closePath(); c.fill(); }; c.save(); c.globalAlpha *= a; c.fillStyle = PAL.card; lens(w + 2.4); c.fillStyle = PAL.ink; lens(w * 0.62); c.restore(); };
  A.hall = r => {
    const c = r.c, D = trip(r), o = r.world.camel; if (c.canvas.width < 9) everything(r);
    belt(D * 0.35 + 60, 330, (i, x) => put(c, wall(mod(i, WALL.length)), x, 0));
    crowd(r, D);
    /* the wind of it: over the heads, not across the faces */
    const g = r.calm ? 0 : clamp((o.gear - 0.35) / 0.5, 0, 1) * clamp(o.go / 6, 0, 1); if (g > 0.04) for (let i = 0; i < 9; i++) { const k = 1.5 + (i * 7 % 5) * 0.21, x = S.r + 120 - mod(D * k + i * 311, S.w + 420); streak(c, x, 116 + i * 53 % 168, (120 + i * 37 % 110) * (0.4 + g * 0.6), 2.2 + (i % 3) * 0.7, g * 0.8, 0); }
    belt(D, 720, (i, x) => put(c, strip(), x, 0));
  };
  /* A garland, near enough to brush your hat. */
  const garland = () => keep('act5/garland', () => bake(-3, 58, 346, 52, k => {
    for (const [d, t, u] of [['M0 70Q170 112 340 70V79Q170 123 0 79Z', 'crimson', 'r'], ['M0 66Q170 86 340 66V73.4Q170 95 0 73.4Z', 'emerald', 'b']]) k.shape(d, { tint: t, tone: u, gap: 1.8, hw: 0.8, w: 1.2 });
    k.shape(P.star(0, 75, 11, 7.4, 9), { tint: 'card', w: 1 }); k.shape(P.star(340, 75, 11, 7.4, 9), { tint: 'card', w: 1 });
  }, { card: 1.4, seed: 241 }));
  /* A laugh that size shakes things loose from the ceiling. What would land on somebody's face comes down on the far stage instead. */
  const FLURRY = Array.from({ length: 28 }, (_, i) => { const x = S.x + 28 + (i * 281 % 716), far = !(i % 3) || Math.abs(x - 399) < 40 || Math.abs(x - 561) < 40; return { x, far, at: 64 + (i * 37 % 96), v: 1.15 + (i * 7 % 5) * 0.17, to: far ? TOP - 3 - (i % 4) : F + (i * 5 % 13) }; });
  const flurry = (r, since, far) => { const c = r.c; FLURRY.forEach((q, i) => { const n = since - q.at; if (n < 0 || q.far !== far) return; const y = 52 + n * q.v, down = y >= q.to, x = q.x + Math.sin((down ? (q.to - 52) / q.v : n) * 0.035 + i) * 20; if (!down) { put(c, foil(i), x, y, { sx: 1.15 * Math.cos(n * 0.07 + i), sy: 1.15, turn: Math.sin(n * 0.04 + i) * 0.6 }); return; } c.save(); c.translate(x, q.to); c.scale(1.15, 0.4); put(c, foil(i), 0, 0, { turn: i }); c.restore(); }); };
  A.rush = r => {
    const c = r.c, H = r.world.hall, end = r.world.crib ? r.pos(r.world.crib).x - 648 : 1e9;
    belt(trip(r) * 1.35 + 40, 340, (i, x) => {
      if (x + 340 > end) return; put(c, garland(), x, 0); c.save(); c.translate(x + 170, 95); c.rotate(Math.sin(r.t * 0.05 + i) * 0.1 - clamp(r.world.camel.go / 20, 0, 0.5));
      c.strokeStyle = 'rgba(27,20,16,0.7)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 26); c.stroke(); put(c, foil(mod(i, 3)), 0, 34, { sx: 1.3 * Math.cos(r.t * 0.03 + i), sy: 1.3 }); c.restore();
    });
    if (H.laugh) flurry(r, r.world.tick + r.a - H.laugh, false);
  };

  /* A hoof, and whose. */
  const hoofprint = who => keep('act5/print/' + who, () => bake(-11, -7, 22, 14, k => { for (const s of [-1, 1]) k.shape(`M-6 ${s * 0.9}Q-7.4 ${s * 4.4} -1 ${s * 4.8}Q6 ${s * 4.4} 8.4 ${s * 1.1}Q2 ${s * 1.8} -6 ${s * 0.9}Z`, { tint: DYE[who].main, w: 0.95 }); }, { card: 1.2, seed: 150 }));
  function prints(r, o) {
    const c = r.c, D = trip(r); for (const m of o.marks) {
      const x = stand(r, o) + m.x - D, age = o.t - m.t, y = m.who === o.front ? F + 2.5 : F + 10.5, k = 1 + Math.max(0, 1 - age / 9) * 0.7; if (x < S.x - 14) continue;
      put(c, hoofprint(m.who), x, y, { sx: k, sy: k, alpha: clamp(1.7 - age / 200, 0, 1) }); if (age < 18) { c.save(); c.globalAlpha = 1 - age / 18; c.strokeStyle = PAL[DYE[m.who].main]; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, 9 + age * 1.1, 4 + age * 0.4, 0, 0, TAU); c.stroke(); c.restore(); }
    }
  }

  /* It starts here. */
  A.post = (r, o) => {
    const q = r.pos(o);
    put(r.c, keep('act5/post', () => bake(-54, -122, 116, 124, k => {
      k.shape(P.rect(-4, -112, 8, 112), { tint: 'umber', tone: 'r', gap: 1.5, hw: 0.8, w: 1.3 }); k.shape('M-50 -106H38L56 -90L38 -74H-50Z', { tint: 'card', tone: 'b', dark: 0.4, gap: 2.2, hw: 0.5, w: 1.6 }); k.text('BETHLEHEM', -1, -84.4, 15.5, { font: 'fat', sx: 0.74 });
      k.shape(P.rect(-41, -66, 82, 19), { tint: 'straw', w: 1.2 }); k.text('mind the chairs', 0, -52.6, 11.5, { font: 'text' }); k.shape('M-16 0L-11 -9H11L16 0Z', { tint: 'crimson', tone: 'r', gap: 1.6, hw: 0.8, w: 1.2 });
    }, { seed: 242 })), q.x, q.y);
  };

  /* a bale, in the way */
  const straws = (c, u, n, seed) => { c.save(); c.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = -Math.PI * (0.12 + 0.76 * ((i * 0.618 + seed) % 1)), v = 3.4 + (i * 7 % 5) * 1.1, s = u * 40, x = Math.cos(a) * v * s, y = Math.min(0, -14 + Math.sin(a) * v * s + 0.11 * s * s), t = i + s * 0.2 * (y < 0 ? 1 : 0); for (const [w, col] of [[3, PAL.ink], [1.6, i % 3 ? PAL.straw : PAL.honey]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x - Math.cos(t) * 5, y - Math.sin(t) * 5); c.lineTo(x + Math.cos(t) * 5, y + Math.sin(t) * 5); c.stroke(); } } c.restore(); };
  A.hurdle = (r, o) => {
    const c = r.c, q = r.pos(o), cam = r.world.camel; if (q.x > S.r + 60) return; c.save(); c.translate(q.x, q.y);
    if (o.burst) { put(c, keep('act5/heap', () => bake(-36, -20, 72, 23, k => { k.shape('M-33 1Q-30 -8 -18 -9Q-10 -18 2 -14Q16 -18 21 -8Q32 -7 33 1Z', { tint: HAY, tone: 'b', gap: 1.9, hw: 0.8, w: 1.3 }); for (let i = 0; i < 40; i++) { const x = k.rng.range(-28, 24), y = k.rng.range(-11, 0); k.line(`M${x} ${y}l${k.rng.range(4, 9)} ${k.rng.range(-4, 3)}`, 0.8, { color: i % 3 ? 'honey' : 'umber' }); } k.line('M-20 -4Q-8 -12 4 -3Q12 3 22 -6', 1.8, { color: 'crimson' }); }, { card: 1.4, seed: 108 })), 0, 0); straws(c, clamp((o.t + r.a) / 60, 0, 1), 18, 0.3); }
    else { const hit = o.met ? Math.max(0, 1 - (cam.t - o.met) / 26) : 0, on = cam.hurdle === o && cam.near(o) && !o.b; if (on) { c.save(); c.globalAlpha = 0.45 + 0.35 * Math.sin(r.t * 0.2); c.strokeStyle = PAL.crimson; c.lineWidth = 3; c.setLineDash([7, 5]); c.beginPath(); c.moveTo(-30, -6); c.quadraticCurveTo(-24, -76, 0, -78); c.quadraticCurveTo(24, -76, 30, -6); c.stroke(); c.restore(); } c.rotate(Math.sin(hit * 9) * hit * 0.1); put(c, baleArt(5, 44, 40), -22, -40); }
    c.restore();
  };

  /* Three kings, going the wrong way about it. */
  A.runner = (r, o) => {
    const c = r.c, q = r.pos(o), s = o.state, u = o.lift || 0, t = r.t + o.n * 11; if (q.x > S.r + 50) return;
    if (s === 'stroll') { drawKing(c, o.n, q.x, q.y, t, { face: 1, run: 0.28, mood: 'plain' }); return; }
    if (s === 'run') { drawKing(c, o.n, q.x, q.y, t, { face: 1, run: 1, mood: 'shout', hat: 0.25 + 0.25 * Math.abs(Math.sin(t * 0.4)) }); return; }
    if (s === 'dive') { const y = q.y - ease.out(u) * 26; drawKing(c, o.n, q.x + u * 30, y, t, { face: 1, dive: Math.max(0.02, u), mood: 'shout', hat: u * 1.2 }); return; }
    if (s === 'chase') { drawKing(c, 2, q.x, q.y, t, { face: 1, run: 1, bitten: true, mood: talks(r, 'king') ? 'shout' : 'wide', hat: 0.2 + 0.2 * Math.abs(Math.sin(t * 0.4)) }); return; }
    const k = Math.min(1, o.s / 30), cross = o.s > 26; drawKing(c, 2, q.x, q.y - Math.abs(Math.sin(o.s * 0.3)) * (cross ? 4 : 0), t, { face: -1, run: cross ? 0.55 : 0, gift: null, mood: cross ? 'shout' : 'wide', hat: Math.sin(k * Math.PI) * 0.8 });
    put(c, kpic(2, 'bitten', [-11, -16, 22, 25], (m, kk) => king.gift(m, kk, true), 95), q.x - 15, q.y - 32 - (cross ? Math.abs(Math.sin(o.s * 0.3)) * 6 : 0), { turn: -0.2, sx: 1.25, sy: 1.25 });
  };
  /* Walk, Edith. */
  A.passer = (r, o) => {
    const q = r.pos(o), cam = r.world.camel, d = q.x - cam.x, blown = d < 90, u = clamp((90 - d) / 170, 0, 1), was = o.x; o.x = q.x; o.feet = undefined;
    o.face = blown && u < 1 ? (Math.floor(u * 7) % 2 ? 1 : -1) : blown ? 1 : -1; o.pose = blown ? 'dark' : 'stern'; o.puffed = blown; o.run = !blown && cam.go > 1; o.tilt = blown ? Math.sin(u * Math.PI) * 0.16 : -0.05; A.teacher(r, o); o.x = was;
  };

  /* ---- the stage at the far end ---- */
  const HAIRS = ['umber', 'honey', 'sienna', 'ink'];
  const angelBody = n => keep('act5/angel/' + n, () => sharp(() => bake(-22, -44, 44, 46, k => {
    for (const s of [-1, 1]) k.shape(`M${s * 5} -32Q${s * 20} -42 ${s * 21} -26Q${s * 19} -14 ${s * 6} -16Z`, { tint: 'pearl', tone: s < 0 ? 'l' : 'r', gap: 1.5, hw: 0.6, w: 1 }); for (const x of [-3.4, 3.4]) k.shape(P.oval(x, -1.2, 3.4, 2), { tint: n ? 'ink' : 'sienna', w: 0.7 });
    k.shape('M-6 -33Q0 -36 6 -33Q10 -18 11 -3.4Q0 0 -11 -3.4Q-10 -18 -6 -33Z', { tint: 'card', tone: 'column', dark: 0.7, gap: 1.8, hw: 0.6, angle: 0.25, w: 1.15 }); k.line('M-7 -26Q0 -23 7 -26', 1.6, { color: n ? 'crimson' : 'straw' });
    if (n === 0) { k.shape('M-8 -24L0 -21.4L8 -24V-13.4L0 -11L-8 -13.4Z', { tint: 'crimson', w: 0.95 }); k.line('M0 -21.4V-11', 0.8); for (const s of [-1, 1]) k.shape(P.circle(s * 8, -18, 2.3), { tint: 'flesh', w: 0.8 }); }
    if (n === 1) { k.shape('M-1.6 -24H1.6V-13H-1.6Z', { tint: 'straw', w: 0.8 }); k.shape('M0 -31Q3 -27 0 -24.6Q-3 -27 0 -31Z', { tint: 'gamboge', w: 0.7 }); for (const s of [-1, 1]) k.shape(P.circle(s * 2.6, -16, 2.4), { tint: 'flesh', w: 0.8 }); }
    if (n === 2) { k.shape(P.rect(-14, -15, 28, 13, 1), { tint: 'crimson', tone: 'br', gap: 1.5, hw: 0.7, w: 1.1 }); k.shape(P.rect(-13, -18.4, 26, 4.4), { tint: 'card', w: 0.8 }); for (let x = -10; x < 12; x += 3.4) k.line(`M${x} -18.4V-14`, 0.6); }
  }, { card: 1.2, seed: 250 + n })));
  const angelHead = (n, m) => keep(`act5/angel/${n}/${m}`, () => sharp(() => bake(-13, -22, 26, 34, k => {
    k.line('M0 -9V-17', 0.9); k.line(P.oval(0, -17.6, 8.6, 2.6), 3.2, { even: true }); k.line(P.oval(0, -17.6, 8.6, 2.6), 1.7, { even: true, color: 'straw' });
    if (n === 2) for (const s of [-1, 1]) k.shape(`M${s * 7} 0Q${s * 12.6} 4 ${s * 10} 11Q${s * 6} 8 ${s * 6} 2Z`, { tint: HAIRS[n], w: 0.9 }); k.shape(n === 0 ? 'M-9.6 5Q-11 -10.6 0 -11Q11 -10.6 9.6 5Z' : 'M-8.8 -1Q-9.6 -10.4 0 -10.8Q9.6 -10.4 8.8 -1Z', { tint: HAIRS[n], w: 1 });
    phiz(k, m, { turn: 0 }); k.shape(n === 1 ? 'M-7.6 -3Q-8 -9.6 0 -9.8Q8 -9.6 7.6 -3Q5 -7.4 1 -6Q-3 -8 -7.6 -3Z' : 'M-7.8 -2.4Q-8.4 -9.8 0 -10Q8.4 -9.8 7.8 -2.4Q4 -6 0 -5.8Q-4 -6 -7.8 -2.4Z', { tint: HAIRS[n], tone: 't', gap: 1.3, hw: 0.6, w: 0.9 }); if (n === 1) k.line('M1 -9.6Q3 -13 6 -12', 1.4, { color: 'honey' });
  }, { card: 1, seed: 254 })));
  const RANKS = []; for (let i = 0; i < 6; i++) RANKS.push({ x: -431 + i * 62, y: -15, s: 0.93, n: (i * 3 + 1) % 4, i: i + 0.5 }); for (let i = 0; i < 5; i++) RANKS.push({ x: -400 + i * 62, y: 0, s: 1, n: (i * 3) % 4, i });
  const LETTERS = 'MERRY CHRISMAS';
  const proscenium = () => keep('act5/stage', () => bake(-644, 72, 780, F - 70, (k, c) => {
    /* the front of it */
    k.shape(P.rect(-642, TOP, 776, F - TOP - 3), { tint: 'sienna', tone: 'b', gap: 2.4, hw: 0.9, w: 1.4 }); for (let x = -626; x < 130; x += 21) k.line(`M${x} ${TOP + 6}V${F - 4}`, 0.9); k.shape(P.rect(-642, TOP - 4, 776, 9, 1), { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.7, w: 1.4 });
    for (let i = 0; i < 3; i++) k.shape(P.rect(-92 + i * 4, TOP + 10 + i * 10, 62 - i * 8 + i * 8, 12), { tint: 'honey', tone: 'b', gap: 1.6, hw: 0.7, w: 1.2 });
    /* curtains, borrowed */
    for (const [x, s] of [[-642, 1], [134, -1]]) { k.shape(`M${x} 74H${x + s * 66}Q${x + s * 52} 190 ${x + s * 30} 262Q${x + s * 50} 320 ${x + s * 46} ${TOP}H${x}Z`, { tint: 'bottle', tone: 'column', gap: 2.3, hw: 0.9, angle: 0.25, w: 1.5 }); for (const q of [14, 26, 38, 50]) k.line(`M${x + s * q} 76Q${x + s * q * 0.9} 190 ${x + s * q * 0.56} 260`, 1); k.shape(P.rect(Math.min(x, x + s * 36), 256, 36, 9, 3), { tint: 'gamboge', w: 1.1 }); for (const q of [12, 26, 38]) k.line(`M${x + s * q * 0.6} 268Q${x + s * q} 320 ${x + s * q} ${TOP - 2}`, 1); }
    /* there was a T. It turned up afterwards */
    k.line('M-576 94Q-255 114 72 94', 1.5); for (let i = 0; i < LETTERS.length; i++) { if (LETTERS[i] === ' ') continue; const x = -473 + i * 33.5, y = 106 + Math.sin((x + 576) / 648 * Math.PI) * 9; k.at(x, y, () => { k.shape(P.rect(-13, -12, 26, 27), { tint: ['crimson', 'emerald', 'rose', 'straw'][i % 4], w: 1.1 }); k.text(LETTERS[i], 0, 9.4, 22, { font: 'fat', color: i % 4 === 3 ? 'ink' : 'card' }); }, 1, k.rng.range(-0.13, 0.13)); }
    k.at(-155, 143, () => { k.shape(P.rect(-10, -10, 20, 21), { tint: 'card', w: 1.1 }); k.text('T', 0, 7.4, 17, { font: 'fat', color: 'crimson' }); k.line('M0 -10L4 -17', 1); }, 1, 0.42);
    /* lamps, late of the jam */
    for (let x = -560; x < 60; x += 62) { if (x > -110 && x < -20) continue; k.shape(P.rect(x - 5, TOP - 15, 10, 12, 2), { tint: 'mist', tone: 'r', gap: 1.4, hw: 0.5, w: 1 }); k.shape(`M${x} ${TOP - 13}Q${x + 3} ${TOP - 9} ${x} ${TOP - 6}Q${x - 3} ${TOP - 9} ${x} ${TOP - 13}Z`, { tint: 'gamboge', w: 0.6 }); }
    void c;
  }, { card: 0, seed: 256, grain: 0.5 }));
  const bigStar = () => keep('act5/bigstar', () => bake(-30, -30, 60, 60, k => { k.shape(P.star(0, 0, 27, 12, 8), { tint: 'straw', tone: 'br', gap: 1.8, hw: 0.7, w: 1.5 }); k.shape(P.star(0, 0, 13, 6, 8, 0.2), { tint: 'card', w: 0.9 }); }, { card: 1.6, seed: 257 }));
  A.stable = (r, o) => {
    const c = r.c, X0 = r.pos(o).x, w = r.world, H = w.hall, cam = w.camel, t = r.t; if (X0 - 650 > S.r) return; const shock = cam.apart || H.hush, since = H.laugh ? w.tick + r.a - H.laugh : -1;
    c.save(); c.beginPath(); c.rect(X0 - 640, S.y, 770, F - S.y); c.clip(); c.fillStyle = '#6d9fb4'; c.fillRect(X0 - 640, S.y, 770, TOP - S.y); put(c, bethlehem(), X0 - 741, TOP - F); c.restore();
    const mood = (i, x, sing) => { const late = Math.max(0, x + 60) * -0.02 + Math.max(0, -60 - x) * 0.17; if (since >= 0 && since > late) return since - late > 150 && Math.sin(t * 0.02 + i * 2) > 0.2 && !H.warm ? 'glad' : 'laugh'; if (shock) return Math.sin(t * 0.031 + i * 2.3) > 0.975 ? 'shut' : 'wide'; return sing; };
    put(c, stable(), X0 + 4, TOP - 2);
    const star = Math.sin(t * 0.03) * 0.05; c.strokeStyle = 'rgba(27,20,16,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, 40); c.lineTo(X0 + star * 60, 200); c.stroke(); put(c, bigStar(), X0 + star * 60, 222, { turn: star * 2 });
    /* the band: a recorder and a toy piano. That was the whole of it */
    for (const a of [{ x: -500, n: 3, b: 2, i: 7 }, { x: -466, n: 2, b: 3, i: 8 }]) {
      const m = mood(a.i, a.x, a.b === 2 ? 'glad' : 'plain'), play = !shock && since < 0, hop = m === 'laugh' ? Math.abs(Math.sin(t * 0.3 + a.i)) * 3 : play ? Math.abs(Math.sin(t * 0.12 + a.i)) * 1.4 : 0, x = X0 + a.x, y = TOP - 1 - (a.b === 2 ? 0 : 3);
      c.save(); c.translate(x, y - hop); put(c, angelHead(a.n, m), 0, -39, { turn: play ? Math.sin(t * 0.12) * 0.08 : 0 }); put(c, angelBody(a.b === 2 ? 2 : 4), 0, 0); c.lineCap = 'round';
      if (a.b === 2) for (const s of [-1, 1]) { const q = play ? Math.max(0, Math.sin(t * 0.4 + s)) * 4 : 0; c.fillStyle = PAL.flesh; c.strokeStyle = PAL.ink; c.lineWidth = 0.9; c.beginPath(); c.arc(s * 6 + (play ? Math.sin(t * 0.17 + s) * 2 : 0), -20 - q, 2.6, 0, TAU); c.fill(); c.stroke(); }
      else { const d = shock || since >= 0; c.save(); c.translate(0, -34); c.rotate(d ? 0.9 : 0.22 + Math.sin(t * 0.12) * 0.05); for (const [q, s] of [[5, PAL.ink], [3, PAL.sienna]]) { c.strokeStyle = s; c.lineWidth = q; c.beginPath(); c.moveTo(0, d ? 5 : 0); c.lineTo(0, 21); c.stroke(); } c.restore(); }
      c.restore();
    }
    const beat = Math.floor(t / 17); for (const a of RANKS) {
      const m = mood(a.i, a.x, (beat + (a.y ? 1 : 0)) % 2 ? 'shout' : 'plain'), laugh = m === 'laugh', hop = laugh ? Math.abs(Math.sin(t * 0.29 + a.i * 1.9)) * 4 : 0, sway = shock || laugh ? 0 : Math.sin(t * 0.06) * 0.06;
      c.save(); c.translate(X0 + a.x, TOP - 2 + a.y - hop); c.scale(a.s, a.s); c.rotate(sway + (laugh ? Math.sin(t * 0.2 + a.i) * 0.07 : 0)); put(c, angelBody(a.y ? 1 : 0), 0, 0); put(c, angelHead(a.n, m), 0, -40, { turn: laugh ? Math.sin(t * 0.25 + a.i) * 0.16 : shock ? clamp((480 - X0 - a.x) / 900, -0.12, 0.12) : 0 }); c.restore();
    }
    put(c, manger(), X0, TOP - 1); for (const [k, x] of [['mary', -40], ['joseph', 42]]) A.child(r, { x: X0 + x, y: TOP - 2, kind: k, mood: mood(k === 'mary' ? 3 : 9, x, null) });
    if (since >= 0) flurry(r, since, true); put(c, proscenium(), X0, 0);
    if (H.dim > 0.01) { c.save(); c.globalAlpha = H.dim * 0.56; c.fillStyle = '#12143a'; c.fillRect(S.x - 10, S.y, S.w + 20, F - S.y - 3); c.restore(); }          // nobody is looking at them just now
  };

  /* ---- what is left of a camel ---- */
  const puddle = who => keep('camel/puddle/' + who, () => sharp(() => bake(-40, -24, 80, 27, k => { sack(k, 'M-37 1Q-40 -10 -26 -13Q-14 -22 2 -17Q18 -22 27 -13Q40 -9 37 1Z'); k.line('M-24 -10Q-12 -3 2 -9Q14 -14 24 -6M-16 -1Q-4 -8 10 -2', 1.1); }, { card: 1.7, seed: 68 })));
  const heapRug = who => keep('camel/heaprug/' + who, () => sharp(() => bake(-22, -26, 44, 30, k => { const d = DYE[who]; k.shape('M-19 1Q-17 -19 -2 -23Q14 -20 19 1Q0 5 -19 1Z', { tint: d.main, tone: 'column', gap: 2, hw: 0.8, angle: 0.25, w: 1.4 }); k.shape('M-18.6 -4Q0 1.4 18.6 -4L19 1Q0 5 -19 1Z', { tint: 'crimson', w: 1 }); k.shape('M-15.6 -11Q0 -5.6 15.4 -11L17 -7Q0 -1.6 -17.4 -7Z', { tint: 'card', w: 0.9 }); k.shape(P.circle(-2, -23, 2.4), { tint: 'crimson', w: 0.9 }); }, { card: 1.6, seed: 69 })));
  const cuff = () => keep('camel/cuff', () => sharp(() => bake(-25, -13, 50, 17, k => { sack(k, 'M-22 2Q-25 -7 -12 -8Q0 -11 13 -8Q25 -7 22 2Q0 5 -22 2Z'); k.line('M-14 -4Q-2 1 12 -5', 1); }, { card: 1.4, seed: 70 })));
  A.husks = (r, o) => {
    const c = r.c, bk = other(o.front), settle = Math.exp(-o.t * 0.12) * Math.cos(o.t * 0.7) * 0.16; prints(r, r.world.camel);
    put(c, puddle(o.front), o.fx + 14, F, { sy: 1 + settle }); put(c, neckArt(), o.fx + 40, F - 11, { turn: 0.84 + settle }); put(c, jawArt(), o.fx + 40 + 39.6, F - 11 - 1.4, { turn: 1.16 + settle }); put(c, heapRug(o.front), o.fx + 30, F + 1, { turn: 0.12, sy: 1 + settle * 2 });
    put(c, puddle(bk), o.bx - 14, F, { sx: -1, sy: 1 + settle }); put(c, tailArt(), o.bx - 46, F - 10, { turn: 1.25 }); put(c, heapRug(bk), o.bx - 32, F + 1, { turn: -0.14, sy: 1 + settle * 2 });
  };
  A.husksOver = (r, o) => { for (const x of [o.fx, o.bx]) put(r.c, cuff(), x, F + 1); };
  /* One button. It is in no hurry. */
  A.loose = (r, o) => {
    const c = r.c, down = o.fall || 0, sy = down < 1 ? 1 - ease.in(down) * 0.68 + (down > 0 ? Math.abs(Math.sin(down * 14)) * 0.12 * (1 - down) : 0) : 0.32; c.save(); c.globalAlpha = 0.3; c.fillStyle = PAL.ink; c.beginPath(); c.ellipse(o.x, o.y + 1, 7, 2, 0, 0, TAU); c.fill(); c.restore();
    c.save(); c.translate(o.x, o.y - 6.6 * sy); c.scale(1, sy); c.rotate(o.roll || 0); put(c, keep('camel/loose', () => bake(-8, -8, 16, 16, k => { k.shape(P.circle(0, 0, 6.8), { tint: 'crimson', tone: 'br', gap: 1.4, hw: 0.7, w: 1.3 }); k.line(P.circle(0, 0, 4.7), 0.8); for (const [x, y] of [[-1.6, -1.6], [1.6, 1.6], [1.6, -1.6], [-1.6, 1.6]]) k.solid(P.circle(x, y, 0.9), 'ink'); }, { card: 1.2, seed: 71 })), 0, 0); c.restore();
  };
  G.SETS.hall = { cloth: hall };

  /* Before an act the page draws every scene once, on a canvas the size of a stamp, to find out what it will need, and
     makes the pictures one at a time while the card is up. A gallop cannot stop for paint, so this is the rest of the list. */
  const MOODS = ['plain', 'glad', 'laugh', 'shout', 'worry', 'sad', 'shut', 'smug'], LOOKS = ['plain', 'glad', 'laugh', 'shout', 'wide', 'shut'];
  function everything(r) {
    const c = r.c, at = o => Object.assign({ x: 400, y: F, dx: 0, dy: 0, t: 0 }, o);
    for (const who of ['edie', 'gus']) { for (const m of MOODS) { head(who, m); face(who, m); } for (const f of [starArt, legArt, puddle, heapRug, hoofprint, badge]) f(who); fleece(who, 1, 1); hood(who, 1, 1); halfArt('FRONT', who); halfArt('BACK', who); }
    for (const n in PART) part(n); hoof(1, 1); tuft(1, 1); neckArt(); jawArt(); biteArt(); tailArt(); cuff(); badge('jump'); for (let i = 0; i < 3; i++) foil(i);
    WALL.forEach((f, i) => wall(i)); SITS.forEach((q, i) => { sitter(i); if (q.hat) titfer(q.hat); for (const side of [-1, 1]) { gaze(i, side, 'plain'); if (q.doze) gaze(i, side, 'shut'); } }); strip(); garland(); innArt(true); keeper('cross'); stable(); manger(); proscenium(); bigStar(); midriff(c, { x: 0, y: 0 }, { x: 40, y: 0 }, 0, {});
    for (let n = 0; n < 5; n++) { angelBody(n); if (n < 4) for (const m of LOOKS) angelHead(n, m); } for (const m of LOOKS) { whoFace('mary', m); whoFace('joseph', m); }
    for (const m of ['plain', 'shout', 'glad']) for (const w of [false, true]) missHead(m, w); for (let n = 0; n < 3; n++) for (const m of LOOKS) drawKing(c, n, 0, 0, 0, { mood: m });
    A.hurdle(r, at({ burst: true })); A.hurdle(r, at({})); A.runner(r, at({ n: 2, state: 'bitten', s: 1 })); A.loose(r, at({}));
  }

  /* ---- odds and ends the scenes ask for ---- */
  /* Somebody in a tall hat is about to say something. */
  A.tall = (r, k) => { if (k <= 0.01) return; const c = r.c, g = c.createRadialGradient(716, 470, 6, 716, 470, 84); g.addColorStop(0, `rgba(255,214,140,${0.5 * k})`); g.addColorStop(1, 'rgba(255,214,140,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(620, 440, 190, 100); c.restore(); };
  /* Miss Cue holds her cards up in front of the boards. In this act that is where the feet are, and the next bale,
     so here she stands in the stalls and holds them underneath. */
  A.stoop = v => { v.cueWas = v.cueUp; v.cueUp = 0; };
  A.cue = (v, d) => {
    const u = v.cueUp = v.cueWas || 0; if (u <= 0.01) return;
    const c = v.c, h = G.props.layout(c, v.cueText, 15.6 * v.textScale, 330).h + 22, low = Math.min(h - 3, 101), cut = F + 27 + low;
    c.save(); c.translate(0, (1 - ease.back(u)) * 124); c.fillStyle = PAL.ink; c.fillRect(470, cut, 20, 160); c.fillStyle = PAL.crimson; c.fillRect(469, cut, 22, 5);
    c.translate(0, low); v.cueUp = 1; v.missCue(d); c.restore(); v.cueUp = u;
  };
  /* The keys that turn a card over, under the card. */
  A.turning = (r, s) => {
    const c = r.c; for (const [i, id, x] of [[0, 'edie', 32], [1, 'gus', S.W - 32]]) {
      const lit = s.tell && !s.did[id], y = 342; c.save(); c.fillStyle = 'rgba(27,20,16,0.82)'; c.beginPath(); c.roundRect(x - 31, y - 16, 62, 48, 9); c.fill(); c.strokeStyle = PAL.gamboge; c.lineWidth = 1.1; c.stroke();
      ['L', 'R'].forEach((k, q) => G.props.keycap(r, x + (q ? 13.6 : -13.6), y - 1, G.input.label(i, k), { size: 13, lit, down: r.d.held && r.d.held(id, G.BTN[k]) })); c.font = G.font(15.5, 'text', 'italic'); c.fillStyle = PAL.card; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('turn it', x, y + 22); c.restore();
    }
  };
})(globalThis.G = globalThis.G || {});
