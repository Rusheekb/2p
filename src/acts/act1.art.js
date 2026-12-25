/* act1.art.js: the street, the rain on strings, the passage under the carpet, and one arm of a cat. */
(function (G) {
  'use strict';
  const { P, PAL, STAGE: S } = G, { keep, bake, put } = G.ink, { clamp, lerp, ease } = G.util, X = G.scenery;
  const F = S.floor;

  /* ---- the street ---- */
  const street = () => X.cloth('street', (k, c) => {
    X.sky(k, c, [[0, '#5f8fa6'], [0.45, '#c9cfc0'], [0.8, '#f2c9a6'], [1, '#f0b48f']], S.y - 6, F);
    X.cloud(k, 150, 112, 120); X.cloud(k, 560, 92, 170); X.cloud(k, 390, 140, 90);
    for (let i = 0; i < 14; i++) { const x = 80 + i * 60 + k.rng.range(-8, 8), h = k.rng.range(120, 190); k.shape(P.poly([x, F], [x, F - h], [x + 28, F - h - 26], [x + 58, F - h], [x + 58, F]), { tint: '#a9b7bd', tone: 'r', gap: 3, hw: 0.7, w: 0.9 }); }
    X.terrace(k, 92, F, 112, 4, { tint: 'rose', brick: 1, shop: 'PIES', fh: 54 }); X.terrace(k, 206, F, 96, 3, { tint: 'mist', door: 'crimson', fh: 56 }); X.terrace(k, 304, F, 120, 4, { tint: 'sand', brick: 1, shop: 'HATS', shopTint: 'prussian', fh: 50 });
    X.terrace(k, 540, F, 104, 3, { tint: 'sap', door: 'wine', fh: 58 }); X.terrace(k, 646, F, 122, 4, { tint: 'blush', brick: 1, shop: 'CHOPS & CO', shopTint: 'wine', fh: 52 }); X.terrace(k, 770, F, 100, 3, { tint: 'straw', door: 'prussian', fh: 55 });
    k.shape(P.rect(430, F - 120, 104, 120), { tint: 'pearl', tone: 'column', gap: 2.4, hw: 0.8, w: 1.2 }); k.shape('M424 304L482 268L540 304Z', { tint: 'card', tone: 'b', gap: 2, hw: 0.7, w: 1.3 });
    for (let i = 0; i < 5; i++) k.shape(P.rect(438 + i * 20, 310, 8, 100), { tint: 'card', tone: 'r', gap: 1.6, hw: 0.7, w: 1 }); k.text('PALACE', 482, 299, 12, { font: 'fat' });
  });
  /* Rain: card drops on threads, let down by a man with a handle. */
  const drop = () => keep('act1/drop', () => bake(-4, -9, 8, 18, k => k.shape('M0 -8Q4.6 1 3.4 4.4Q0 9 -3.4 4.4Q-4.6 1 0 -8Z', { tint: 'sky', tone: 'r', gap: 1.2, hw: 0.6, w: 0.9 }), { card: 0.8, seed: 12 }));
  function rain(r, heavy) {
    const c = r.c, n = 17; c.save(); c.globalAlpha = heavy || 0.62; c.lineWidth = 0.5; c.strokeStyle = 'rgba(27,20,16,0.5)';
    for (let i = 0; i < n; i++) {
      const x = S.x + 24 + i * 45 + ((i * 37) % 17), v = 0.5 + ((i * 13) % 7) * 0.06, off = (r.t * v + i * 71) % 64; c.beginPath(); c.moveTo(x, S.y); c.lineTo(x, F - 6 - ((i * 29) % 60)); c.stroke();
      for (let y = S.y - 40 + off; y < F - 12 - ((i * 29) % 60); y += 64) put(c, drop(), x, y);
    }
    c.restore();
  }
  G.SETS.street = { cloth: street, back(r, d) { rain(r, 0.62); void d; } };

  /* ---- 1.5: a house sawn through at the carpet ---- */
  const passage = () => X.cloth('passage', (k, c) => {
    const UP = F - 72; X.sky(k, c, [[0, '#d9b98d'], [1, '#e8cfa6']], S.y - 6, F);
    /* upstairs: striped paper, a dado, pictures of nobody */
    for (let x = S.x; x < 632; x += 24) { k.shape(P.rect(x, S.y - 4, 12, UP - S.y + 4), { tint: 'rose', w: 0 }); k.line(`M${x} ${S.y}V${UP}`, 0.8, { even: true }); for (let y = 70; y < UP - 40; y += 34) k.solid(P.star(x + 18, y + (x / 24 % 2) * 17, 3.4, 1.4, 5), 'crimson', 0.6); }
    k.shape(P.rect(S.x - 6, UP - 34, 640 - S.x, 6), { tint: 'umber', tone: 'b', gap: 1.6, hw: 0.8, w: 1.1 }); k.shape(P.rect(S.x - 6, UP - 28, 640 - S.x, 28), { tint: 'sienna', w: 1 }); for (let x = S.x + 6; x < 628; x += 26) k.line(P.rect(x, UP - 24, 18, 20, 1), 0.9);
    for (const [x, y, w, h, t] of [[238, 128, 62, 80, 'sky'], [392, 150, 78, 56, 'sap'], [508, 124, 50, 66, 'straw']]) { k.shape(P.rect(x - 6, y - 6, w + 12, h + 12), { tint: 'gamboge', tone: 'br', gap: 1.8, hw: 0.8, w: 1.3 }); k.shape(P.rect(x, y, w, h), { tint: t, w: 1 }); k.line(`M${x + w / 2 - 14} ${y - 6}L${x + w / 2} ${y - 22}L${x + w / 2 + 14} ${y - 6}`, 0.9); }
    k.at(269, 172, () => { k.shape('M-18 34Q-20 6 -8 2Q-12 -18 0 -20Q12 -18 8 2Q20 6 18 34Z', { tint: 'prussian', w: 1 }); k.shape(P.circle(0, -9, 9), { tint: 'flesh', w: 1 }); k.line('M-6 -4Q0 -1 6 -4', 1.6); });
    k.line('M400 196Q420 176 438 186Q456 196 466 180', 1.2); k.at(533, 164, () => { k.shape(P.oval(0, 8, 13, 16), { tint: 'card', w: 1 }); k.shape('M-9 -6L-12 -18L-3 -9ZM9 -6L12 -18L3 -9Z', { tint: 'card', w: 1 }); k.solid(P.circle(-4, 0, 1.3), 'ink'); k.solid(P.circle(4, 0, 1.3), 'ink'); });
    /* under the floor: brick and pipes */
    k.shape(P.rect(S.x - 6, UP, 640 - S.x, F - UP), { tint: '#8d6a55', w: 1 }); for (let y = UP + 8, q = 0; y < F; y += 9, q++) { k.line(`M${S.x} ${y}H632`, 0.7, { even: true }); for (let x = S.x + (q % 2) * 10; x < 630; x += 20) k.line(`M${x} ${y - 9}V${y}`, 0.7, { even: true }); }
    /* the hall beyond */
    k.shape(P.rect(632, S.y - 6, 240, F - S.y + 6), { tint: 'mist', tone: 'r', dark: 0.5, gap: 3, hw: 0.7, w: 1.2 }); k.shape(P.rect(632, F - 60, 240, 6), { tint: 'umber', w: 1 });
    X.windowPane(k, 724, 150, 56, 84, true, { curtain: 'emerald' }); k.shape('M836 424V300H842V424Z', { tint: 'umber', w: 1 }); k.shape('M826 300H852L848 292H830Z', { tint: 'umber', w: 1 }); k.shape(P.circle(839, 284, 8), { tint: 'gamboge', w: 1.1 });
  }, { haze: 0.2 });
  const flapArt = () => keep('act1/flapdoor', () => bake(-7, -34, 14, 36, k => { k.shape('M-5 0V-29Q-5 -33 0 -33Q5 -33 5 -29V0Z', { tint: 'crimson', tone: 'r', gap: 1.5, hw: 0.8, w: 1.2 }); k.line('M-2 -27V-4', 0.8); }, { seed: 19 }));
  G.SETS.passage = {
    cloth: passage,
    front(r) { const p = r.world.edie, near = clamp(1 - Math.abs(p.cx - 200) / 40, 0, 1), c = r.c; put(c, flapArt(), 201, F, { turn: near * 1.1 * (p.vx < 0 ? 1 : -1), sx: 0.8 }); if (near > 0.7) { /* it swings */ } },
  };

  const A = G.art1 = {};
  /* a cross of old tape */
  A.tape = (r, o) => put(r.c, keep('tape/' + o.who, () => bake(-14, -7, 28, 9, k => { k.shape('M-12 -5.4L-8.6 -6.4L12 -0.6L9 0.8Z', { tint: o.who === 'gus' ? 'teal' : 'gamboge', w: 0.9 }); k.shape('M12 -5.4L8.6 -6.4L-12 -0.6L-9 0.8Z', { tint: o.who === 'gus' ? 'teal' : 'gamboge', w: 0.9 }); }, { card: 0.8, seed: 17 })), o.x, o.y);
  A.flap = (r, o) => {
    const c = r.c, u = ease.back(clamp(o.t / 14, 0, 1)), sway = Math.sin(o.t * 0.22) * 0.2 * Math.exp(-o.t * 0.03);
    for (const s of [0, 1]) { c.save(); c.translate(o.x + (s ? o.w : 0), o.y + 3); c.scale(s ? -1 : 1, 1); c.rotate(u * (Math.PI / 2 - 0.1) + sway); put(c, keep('act1/lid', () => bake(0, -3, 47, 9, k => { k.shape(P.rect(0, -3, 46, 7), { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.8, angle: 0, w: 1.3 }); k.line('M16 -2V3M31 -2V3', 0.9); }, { card: 0, seed: 18 })), 0, 0); c.restore(); }
  };
  A.paw = (r, o) => {
    const c = r.c, u = ease.out(o.out), scared = o.state === 'scared'; put(c, keep('act1/mousehole', () => bake(-16, -31, 32, 31, k => k.shape('M-13 0V-16Q-13 -29 0 -29Q13 -29 13 -16V0Z', { tint: 'ink', w: 1.6 }), { card: 0, seed: 13 })), o.x, F);
    if (o.state === 'in' && !o.out) { const b = Math.sin(r.t * 0.02) > -0.85; if (b) { c.fillStyle = '#f8d374'; for (const q of [-5, 5]) { c.beginPath(); c.ellipse(o.x + q, F - 17, 2.6, 3.4, 0, 0, 7); c.fill(); } c.fillStyle = PAL.ink; for (const q of [-5, 5]) c.fillRect(o.x + q - 0.6 + clamp((r.world.edie.cx - o.x) / 200, -1, 1) * 1.4, F - 20, 1.2, 6); } }
    if (o.out > 0.02) { c.save(); c.beginPath(); c.rect(o.x - 60, F - 60, 90, 62); c.clip(); const bat = o.state === 'out' ? Math.sin(o.t * 0.2) * 5 : 0;
      put(c, keep('act1/paw', () => bake(-34, -34, 60, 36, k => { k.shape('M22 -26Q0 -32 -14 -26Q-32 -22 -32 -9Q-31 0 -20 0Q-12 1 -10 -5Q2 -8 22 -5Z', { tint: 'honey', tone: 'b', gap: 1.8, hw: 0.9, w: 1.6 }); for (const x of [-6, 3, 12]) k.line(`M${x} -28Q${x - 4} -18 ${x + 1} -7`, 2.2); for (const x of [-27, -21]) k.line(`M${x} -1.6Q${x - 1} -6 ${x + 1} -8`, 1.1); for (const x of [-30, -24.6, -18.4]) k.shape(`M${x} -2L${x - 3} 2.4L${x + 2.4} -0.6Z`, { tint: 'card', w: 0.8 }); }, { seed: 15, card: 1.4 })), o.x + lerp(42, 6, u) + bat, F - 0.5, { turn: scared ? 0.15 : Math.sin(o.t * 0.2) * 0.05 }); c.restore(); }
  };
  A.door = (r, o) => { const c = r.c, q = r.pos(o.solid); put(c, keep('act1/door', () => bake(0, 0, 14, 118, k => { k.shape(P.rect(0, 0, 13, 118, 1), { tint: 'emerald', tone: 'r', gap: 1.8, hw: 0.9, w: 1.5 }); k.line(P.rect(3, 8, 7, 44), 0.9); k.line(P.rect(3, 62, 7, 46), 0.9); k.shape(P.circle(3.4, 58, 2), { tint: 'gamboge', w: 0.8 }); }, { seed: 16 })), q.x, q.y); };
})(globalThis.G = globalThis.G || {});
