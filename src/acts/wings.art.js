/* wings.art.js: the backs of the scenery. Ropes, a fire bucket, a poster, a telephone nobody has dusted. */
(function (G) {
  'use strict';
  const { P, PAL, STAGE: S } = G, { keep, bake, put } = G.ink, { clamp, lerp, ease } = G.util, F = S.floor;
  const A = G.artW = {};

  const cloth = () => keep('wings/cloth', () => bake(0, 0, 960, 540, (k, c) => {
    k.wob = 0.5; const r = k.rng;
    k.shape(P.rect(-4, -4, 968, F + 8), { tint: '#8a5f4c', w: 0, blots: 26 });
    for (let y = 0, q = 0; y < F; y += 13, q++) { k.line(`M0 ${y}H960`, 0.9, { even: true, alpha: 0.7 }); for (let x = (q % 2) * 15; x < 960; x += 30) k.line(`M${x} ${y}V${y + 13}`, 0.9, { even: true, alpha: 0.7 }); }
    for (let i = 0; i < 90; i++) k.solid(P.rect(r.range(0, 950) | 0, (r.range(0, 32) | 0) * 13 + 1, 28, 11), r.pick(['sienna', 'umber', 'wine']), 0.28);
    k.shape(P.rect(-4, F - 26, 968, 26), { tint: 'umber', tone: 'b', gap: 2, hw: 0.8, w: 1.3 }); k.line(`M0 ${F - 19}H960`, 0.9);
    /* the boards, running away from us */
    k.shape(P.rect(-4, F, 968, 120), { tint: 'sand', w: 1.6, blots: 14 });
    for (let i = -9; i <= 9; i++) k.line(`M${480 + i * 58} ${F}L${480 + i * 104} 544`, 1.2); for (let i = 0; i < 26; i++) { const y = r.range(F + 6, 532), x = r.range(10, 930); k.line(`M${x} ${y}H${x + r.range(10, 40)}`, 0.7, { alpha: 0.7 }); }
    /* pipes, and a rail with ropes made off on it */
    for (const [y, w] of [[58, 7], [72, 4]]) { k.shape(P.rect(-4, y, 968, w), { tint: 'iron', tone: 'b', gap: 1.4, hw: 0.7, w: 1.1 }); }
    k.shape(P.rect(706, 300, 116, 9), { tint: 'sienna', tone: 'b', gap: 1.6, hw: 0.8, w: 1.3 }); for (let i = 0; i < 6; i++) { const x = 716 + i * 19; k.line(`M${x} -4V302`, 2.6, { color: 'sand', even: true }); k.line(`M${x - 1.6} -4V302M${x + 1.6} -4V302`, 0.6, { even: true }); k.shape(P.rect(x - 2, 294, 4, 20, 1), { tint: 'honey', w: 0.9 }); k.line(`M${x - 5} 300Q${x - 8} ${330 + (i % 3) * 8} ${x} ${344 + (i % 3) * 8}Q${x + 8} ${330 + (i % 3) * 8} ${x + 5} 300`, 2, { color: 'sand' }); }
    /* a ladder */
    for (const x of [262, 290]) k.shape(P.rect(x, 96, 4, F - 96), { tint: 'honey', w: 1 }); for (let y = 112; y < F - 8; y += 22) k.shape(P.rect(262, y, 32, 4), { tint: 'honey', w: 0.9 });
    /* a bucket, for fires */
    k.shape(P.rect(536, 186, 78, 5), { tint: 'umber', w: 1 }); k.line('M560 191V206', 1.4); k.shape('M543 206H577L572 238H548Z', { tint: 'crimson', tone: 'r', gap: 1.6, hw: 0.9, w: 1.4 }); k.text('FIRE', 560, 226, 10, { font: 'fat', color: 'card' }); k.line('M543 206Q560 186 577 206', 1.2);
    /* the telephone nobody has dusted */
    k.shape(P.rect(618, 212, 46, 62, 3), { tint: 'umber', tone: 'r', gap: 1.8, hw: 0.8, w: 1.4 }); k.shape(P.circle(641, 236, 11), { tint: 'slate', w: 1.1 }); k.shape(P.circle(641, 236, 4), { tint: 'shade', w: 0.8 }); for (const q of [-9, 9]) k.shape(P.circle(641 + q, 218, 4.4), { tint: 'gamboge', tone: 'round', gap: 1.2, hw: 0.6, w: 0.9 }); k.shape('M612 226Q604 224 606 240L608 262Q610 268 616 262L614 240Z', { tint: 'ink', w: 1 }); k.line('M612 266Q604 300 630 274', 1.2);
    for (const [a, b] of [[664, 212], [678, 226], [672, 240]]) k.line(`M664 212L${a} ${b}`, 0.5, { alpha: 0.6, color: 'card' }); k.line('M668 214Q672 220 666 226M672 217Q677 226 667 233', 0.5, { alpha: 0.6, color: 'card' });
    /* the way on */
    k.shape(P.rect(872, 70, 100, F - 70), { tint: 'straw', w: 1.6 }); k.shape(P.rect(866, 62, 110, 12), { tint: 'umber', w: 1.3 }); k.shape(P.rect(864, 66, 11, F - 66), { tint: 'umber', tone: 'r', gap: 1.6, hw: 0.8, w: 1.4 });
    for (let i = 0; i < 4; i++) k.shape(`M${908 + i * 16} 70Q${900 + i * 16} 240 ${906 + i * 16} ${F}H${924 + i * 16}V70Z`, { tint: 'crimson', tone: 'l', gap: 2, hw: 1, angle: 0.25, w: 1.3 });
    k.shape(P.rect(800, 118, 60, 24, 2), { tint: 'card', w: 1.2 }); k.text('SILENCE', 830, 134, 9.6, { font: 'fat', color: 'crimson' });
    /* the light of one bulb */
    c.save(); c.globalCompositeOperation = 'multiply'; const g = c.createRadialGradient(480, 150, 60, 480, 260, 620); g.addColorStop(0, '#fff6de'); g.addColorStop(0.35, '#e6d2b0'); g.addColorStop(0.72, '#8f7a76'); g.addColorStop(1, '#4a4250'); c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    const h = c.createLinearGradient(0, F, 0, 540); h.addColorStop(0, 'rgba(255,255,255,0)'); h.addColorStop(1, 'rgba(60,44,50,0.75)'); c.fillStyle = h; c.fillRect(0, F, 960, 120); c.restore();
  }, { card: 0, seed: 121, grain: 0.5, scale: Math.min(3, G.ink.scale * 1.4) }));

  /* The back of the scenery they have just come off. */
  const flat = name => keep('wings/flat/' + name, () => bake(-6, 56, 262, 372, (k, c) => {
    k.shape(P.rect(0, 64, 232, F - 64), { tint: 'shade', tone: 'l', dark: 0.5, gap: 2.6, hw: 0.7, w: 1.5, blots: 14 });
    for (const [x, y, w, h] of [[0, 64, 11, F - 64], [221, 64, 11, F - 64], [0, 64, 232, 11], [0, 236, 232, 9], [0, F - 14, 232, 11]]) k.shape(P.rect(x, y, w, h), { tint: 'sand', tone: 'b', gap: 1.7, hw: 0.8, w: 1.2 });
    k.shape('M11 236L20 245L221 75H208Z', { tint: 'sand', tone: 'b', gap: 1.7, hw: 0.8, w: 1.1 });
    k.text(name, 118, 318, name.length > 5 ? 38 : 50, { font: 'fat', color: 'slate', sx: 0.9 }); k.text('THIS SIDE BACK', 118, 344, 15, { font: 'gothic', color: 'crimson' }); k.shape('M228 200L254 424H244L222 220Z', { tint: 'honey', w: 1.1 });
    c.save(); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 0, 250, 0); g.addColorStop(0, 'rgba(40,28,44,0.62)'); g.addColorStop(1, 'rgba(60,40,30,0.12)'); c.fillStyle = g; c.fillRect(-10, 40, 300, 420); c.restore();
  }, { card: 0, seed: 122 }));

  /* TUCK & BOLSTER, with something painted out. */
  A.poster = (r, x, y, s, o) => {
    o = o || {}; const c = r.c; c.save(); c.translate(x, y); c.scale(s || 1, s || 1);
    put(c, keep('wings/poster/' + (o.fresh ? 1 : 0), () => bake(-66, -96, 132, 192, k => {
      k.shape(P.rect(-62, -92, 124, 184), { tint: o.fresh ? 'card' : 'straw', w: 1.6, blots: o.fresh ? 4 : 20 }); k.line(P.rect(-57, -87, 114, 174), 1.4, { even: true });
      k.text('TONIGHT', 0, -72, 11, { font: 'gothic', color: 'crimson' });
      for (const [q, t] of [[-28, 'gamboge'], [28, 'teal']]) { k.shape(P.oval(q, -38, 22, 27), { tint: t, tone: 'round', gap: 1.8, hw: 0.7, w: 1.4 }); }
      k.text('TUCK &', 0, 9, 18, { font: 'display' }); k.text('BOLSTER', 0, 27, 16.5, { font: 'display', sx: 0.96 }); k.text('with', 0, 40, 11.5, { font: 'text', color: 'crimson' }); k.text('THE FLYING', 0, 54, 12.5, { font: 'fat' });
      if (!o.fresh) { k.solid('M-62 92V60Q-54 76 -58 92ZM62 -92V-70Q50 -84 40 -92Z', 'umber', 0.25); }
    }, { card: 0, seed: 123, grain: 0.6 })), 0, 0);
    put(c, G.people.head('edie', 'glad'), -29, -24, { sx: 1.05, sy: 1.05 }); put(c, G.people.head('gus', 'glad'), 26, -22, { sx: 1.05, sy: 1.05 });
    if (o.word) G.props.word(c, o.word, 0, 80, 16, 98); else put(c, keep('wings/paint', () => bake(-50, 64, 100, 26, k => { k.shape('M-44 68Q-20 65 10 67Q34 65 45 69Q47 76 44 84Q20 87 -8 85Q-34 87 -45 83Q-47 76 -44 68Z', { tint: 'ink', w: 1 }); k.solid('M-30 84Q-31 90 -29 90Q-27 90 -28 84ZM12 84Q11 88 13 89Q15 88 14 84Z', 'ink'); }, { card: 0, seed: 124 })), 0, 0);
    c.restore();
  };
  /* What is on, and in what order. Act six has been underlined by somebody. */
  A.bill = (r, x, y) => { const c = r.c; put(c, keep('wings/bill', () => bake(-44, -74, 88, 148, k => {
    k.shape(P.rect(-41, -71, 82, 142), { tint: 'card', w: 1.5, blots: 10 }); k.text('RUNNING ORDER', 0, -56, 11, { font: 'gothic', color: 'crimson' }); k.line('M-34 -51H34', 1, { even: true });
    ['1 Call Me a Taxi', '2 Rooms to Let', '3 The Good Ship', '4 Soup of the Day', '5 The Back Half', '6 The Dummy', '7', '8 Eleven O’Clock'].forEach((t, i) => k.text(t, -34, -37 + i * 14, 9.6, { font: 'text', align: 'left' })); k.line('M-34 35Q-6 32 26 35.4', 1.5, { color: 'crimson' });
  }, { card: 1, seed: 125 })), x, y); };
  const SEAT = 26;                    // how high the bench is
  const bench = () => keep('wings/bench', () => bake(-94, -SEAT - 8, 188, SEAT + 14, k => { for (const x of [-76, 68]) k.shape(P.rect(x, -SEAT + 7, 9, SEAT - 5), { tint: 'umber', tone: 'r', gap: 1.5, hw: 0.8, w: 1.2 }); k.shape(P.rect(-90, -SEAT, 180, 9, 2), { tint: 'sienna', tone: 'b', gap: 1.7, hw: 0.8, w: 1.4 }); k.line(`M-86 ${-SEAT + 5}H86`, 0.7); }, { card: 1, seed: 126 }));
  /* Sitting down. Hers do not reach the floor. */
  const shin = who => keep('wings/shin/' + who, () => G.people.sharp(() => who === 'gus'
    ? bake(-8, -3, 24, 34, k => { k.shape('M-5.4 -1H5.4L4.8 18H-4.8Z', { tint: 'prussian', tone: 'r', gap: 1.5, hw: 0.8, w: 1.1 }); k.shape('M-5.4 17Q0 15 4.4 16.6Q12 18.4 12 23H-5.4Z', { tint: 'umber', tone: 'b', gap: 1.4, hw: 0.8, w: 1.1 }); }, { seed: 136 })
    : bake(-6, -3, 16, 24, k => { k.shape('M-3 -1H3L2.8 10H-2.8Z', { tint: 'card', w: 1.05 }); for (const x of [-1.6, 0.4, 2]) k.line(`M${x} 0V9.6`, 0.8); k.shape('M-3 9H2.6Q6.6 9.8 6.6 12.4H-3Z', { tint: 'ink', w: 0.7, slip: 0 }); }, { seed: 137 })));
  const DROP = { edie: -7, gus: 17 };
  A.seated = (r, p, dt) => {
    const c = r.c, q = r.pos(p), down = DROP[p.id], y = q.y - SEAT; p.sunk = down;
    c.save(); c.beginPath(); c.rect(q.x - 60, y - 140, 120, 140 + 1.5); c.clip(); c.translate(0, down); r.person(p, dt); c.restore();
    for (const [i, x] of (p.id === 'gus' ? [[0, -9], [1, 7]] : [[0, -4], [1, 4]])) { const kick = p.id === 'edie' ? Math.sin(r.t * 0.07 + i * 2.6) * 0.32 : 0; put(c, shin(p.id), q.x + x * p.face + (p.id === 'gus' ? p.face * 3 : p.face * 2), y + 5, { sx: p.face, sy: 1, turn: -kick * p.face }); }
  };
  const bulb = () => keep('wings/bulb', () => bake(-20, -20, 40, 38, k => { k.shape('M-17 -2Q-15 -17 0 -17Q15 -17 17 -2Z', { tint: 'bottle', tone: 'b', gap: 1.6, hw: 0.8, w: 1.4 }); k.shape(P.circle(0, 3, 6.6), { tint: 'straw', w: 1 }); }, { card: 0, seed: 127 }));
  const collar = () => keep('wings/collar', () => bake(-14, -14, 28, 20, k => k.shape('M-11 2L-9 -11L-1 -4L1 -4L9 -11L11 2L4 4H-4Z', { tint: 'prussian', tone: 'b', gap: 1.3, hw: 0.7, w: 1.1 }), { card: 1, seed: 128 }));

  A.draw = (r, d, dt) => {
    const c = r.c, w = d.world, def = d.def, sway = Math.sin(r.t * 0.012) * 0.03;
    put(c, cloth(), 0, 0); put(c, flat(def.flat || 'STREET'), 0, 0);
    A.poster(r, 392, 264, 0.98); A.bill(r, 586, 338 - 18);
    /* light coming in from the stage */
    { const g = c.createLinearGradient(960, 0, 620, 0), a = 0.34 + 0.02 * Math.sin(r.t * 0.05); g.addColorStop(0, `rgba(255,214,130,${a})`); g.addColorStop(1, 'rgba(255,214,130,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.moveTo(960, 60); c.lineTo(870, 70); c.lineTo(620, 540); c.lineTo(960, 540); c.fill(); c.restore(); }
    c.save(); c.translate(480, 0); c.rotate(sway); c.strokeStyle = PAL.ink; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -10); c.lineTo(0, 104); c.stroke(); put(c, bulb(), 0, 118); { const g = c.createRadialGradient(0, 122, 4, 0, 122, 120); g.addColorStop(0, 'rgba(255,236,180,0.75)'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(-120, 0, 240, 250); } c.restore();
    if (def.bench) { put(c, bench(), 482, F); A.things(r, d); }
    r.tape(d); r.items(w, 'mid');
    if (d.tea && d.tea.sit) for (const p of w.players) A.seated(r, p, dt); else { for (const p of w.players) p.sunk = 0; r.people(w, dt); }
    if (d.collar) { const q = r.pos(w.gus); put(c, collar(), q.x + w.gus.face * 2, q.y - 50); }
    r.effects();
    if (d.exit) { const x = 836 + Math.abs(Math.sin(r.t * 0.08)) * 12; put(c, keep('wings/arrow', () => bake(-24, -14, 48, 28, k => k.shape('M-20 -5H4V-12L21 0L4 12V5H-20Z', { tint: 'gamboge', tone: 'b', gap: 1.6, hw: 0.8, w: 1.5 }), { card: 1.4, seed: 129 })), x, 300, { alpha: clamp(d.exit / 20, 0, 1) }); }
    if (def.bench) A.over(r, d);
  };
  /* The edges of the dark. */
  A.glass = r => { const c = r.c, g = c.createRadialGradient(480, 250, 330, 480, 280, 640); g.addColorStop(0, 'rgba(18,10,16,0)'); g.addColorStop(1, 'rgba(18,10,16,0.55)'); c.fillStyle = g; c.fillRect(0, 0, 960, 540); };

  /* ---- the interval ---- */
  const roll = () => keep('wings/roll', () => bake(-10, -16, 20, 32, k => { k.shape(P.rect(-7, -13, 14, 26, 3), { tint: 'card', tone: 'column', gap: 1.5, hw: 0.7, w: 1.2 }); k.line(P.arc(0, -10, 3, 0, 1), 0.8); }, { card: 0.8, seed: 131 }));
  A.things = (r, d) => {
    const c = r.c, s = d.tea; if (!s) return;
    if (s.roll > 0) { const x0 = 566, len = 214 * ease.out(s.roll), y = F + 28; c.save(); c.beginPath(); c.rect(x0, y - 20, len, 44); c.clip(); put(c, keep('wings/tour', () => bake(0, -20, 220, 42, k => { k.shape(P.rect(0, -17, 218, 36), { tint: 'card', w: 1.4 }); k.text('TUCK & BOLSTER', 106, -2, 15, { font: 'display' }); k.text('FORTY TOWNS', 106, 13, 12, { font: 'fat', color: 'crimson' }); }, { card: 1, seed: 132 })), x0, y); c.restore(); put(c, roll(), x0 + len, y + 1, { turn: s.roll * 9 }); }
    if (s.ticket > 0) { const u = s.ticket, x = lerp(430, 372, u) + Math.sin(u * 9) * 12, y = lerp(F - 70, F + 26, ease.in(u)); put(c, keep('wings/ticket', () => bake(-34, -16, 68, 32, k => { k.shape(P.rect(-32, -14, 64, 28, 2), { tint: 'honey', w: 1.3 }); k.text('SINGLE. ONE WAY.', 0, -2, 10, { font: 'gothic' }); k.text('11.00', 0, 10, 12, { font: 'fat', color: 'wine' }); }, { card: 1, seed: 133 })), x, y, { turn: (1 - u) * 2 + 0.08 }); }
  };
  A.over = (r, d) => {
    const c = r.c, s = d.tea; if (!s) return;
    if (s.lamp) { const a = 0.55 + 0.45 * Math.sin(r.t * 0.1), g = c.createRadialGradient(660, 219, 0, 660, 219, 26); g.addColorStop(0, `rgba(255,226,150,${a})`); g.addColorStop(0.2, `rgba(255,170,60,${0.7 * a})`); g.addColorStop(1, 'rgba(255,150,40,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(630, 190, 60, 60); c.restore(); }
    for (const p of d.world.players) if (s.bubble[p.id] > 0) { const u = s.bubble[p.id], q = r.pos(p), x = q.x + p.face * 14 * u, y = q.y - p.h + (p.sunk || 0) - 22 - 8 * u; c.save(); c.globalAlpha = u; c.fillStyle = PAL.card; c.strokeStyle = PAL.ink; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, 21, 13, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = PAL.ink; for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(x + i * 8, y + 1, 2.3, 0, 7); c.fill(); } c.restore(); }
  };
  A.waiting = (r, d) => {
    const c = r.c, s = d.tea; if (!s || !s.waiting) return;
    c.save(); c.globalAlpha = clamp(s.waitT / 24, 0, 1); c.font = G.font(27, 'text', 'italic'); c.textAlign = 'center'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = 'rgba(20,12,16,0.75)'; c.strokeText('Two calls waiting.', 480, 502); c.fillStyle = PAL.card; c.fillText('Two calls waiting.', 480, 502); c.restore();
  };
  const bread = () => keep('wings/bread', () => bake(-122, -76, 244, 152, k => {
    k.shape('M-112 -44Q-120 -70 -88 -70H88Q120 -70 112 -44Q108 -34 108 -20V52Q108 66 94 66H-94Q-108 66 -108 52V-20Q-108 -34 -112 -44Z', { tint: 'honey', tone: 'br', gap: 2, hw: 0.8, w: 2 });
    k.shape('M-102 -44Q-108 -61 -86 -61H86Q108 -61 102 -44Q98 -34 98 -20V48Q98 57 90 57H-90Q-98 57 -98 48V-20Q-98 -34 -102 -44Z', { tint: 'card', w: 1 }); const r = k.rng; for (let i = 0; i < 60; i++) k.shape(P.oval(r.range(-88, 88), r.range(-50, 48), r.range(1, 3), r.range(0.8, 2)), { tint: 'shade', w: 0.5 });
  }, { card: 1.4, seed: 134 }));
  /* A sandwich, seen from above, by two people who are both looking at it. */
  G.SHEETS.sandwich = (r, s) => {
    const c = r.c, x = 480, y = 232, S2 = s.tea; G.props.page(r, x, y, 500, 300);
    const who = s.by === 'edie' ? 'ONE CUTS.' : 'THE OTHER ONE CHOOSES.'; G.props.fitText(c, who, x, y - 106, 26, 'display', 420, s.by === 'edie' ? 'honey' : 'teal');
    const cut = x - 108 + 216 * S2.cut, apart = s.stage === 'cut' ? 0 : ease.out(clamp(s.t / 14, 0, 1)) * 13, gone = s.stage === 'eat' ? ease.in(clamp(s.t / 30, 0, 1)) : 0;
    for (const side of [0, 1]) { c.save(); const mine = s.pick === side, up = s.stage === 'choose' && mine ? 7 + Math.sin(r.t * 0.12) * 2 : 0; c.translate((side ? 1 : -1) * (apart + gone * 260), -up); c.beginPath(); if (side) c.rect(cut, y - 90, 400, 190); else c.rect(cut - 400, y - 90, 400, 190); c.clip(); put(c, bread(), x, y - 8, { sx: 0.96, sy: 0.96 }); c.restore();
      if (s.stage === 'choose' && mine) { c.save(); c.strokeStyle = PAL.teal; c.lineWidth = 3; const a = side ? cut + apart : x - 116 - apart, b = side ? x + 116 + apart : cut - apart; c.strokeRect(a - 3, y - 84 - up, b - a + 6, 148); c.restore(); } }
    if (s.stage === 'cut') { c.save(); c.setLineDash([5, 4]); c.strokeStyle = PAL.crimson; c.lineWidth = 1.6; c.beginPath(); c.moveTo(cut, y - 82); c.lineTo(cut, y + 62); c.stroke(); c.restore();
      put(c, keep('wings/knife', () => bake(-9, -84, 18, 88, k => { k.shape('M-5 -30L-4 -76Q0 -84 4 -76L5 -30Z', { tint: 'pearl', tone: 'r', gap: 1.4, hw: 0.7, w: 1.2 }); k.shape(P.rect(-6, -30, 12, 32, 3), { tint: 'umber', tone: 'r', gap: 1.4, hw: 0.8, w: 1.3 }); for (const q of [-22, -8]) k.solid(P.circle(0, q, 1.5), 'gamboge'); }, { card: 1.2, seed: 135 })), cut, y - 22 + Math.sin(r.t * 0.1) * 2, { turn: Math.PI });
    }
    const seat = s.by === 'edie' ? 0 : 1; if (s.stage !== 'eat') { G.props.keycap(r, x - 78, y + 104, G.input.label(seat, 'L'), { size: 14, down: d(r, s.by, 'L') }); G.props.keycap(r, x - 42, y + 104, G.input.label(seat, 'R'), { size: 14, down: d(r, s.by, 'R') }); G.props.keycap(r, x + 48, y + 104, G.input.label(seat, 'C'), { size: 15, lit: true }); }
  };
  const d = (r, who, b) => r.d.held(who, G.BTN[b]);
})(globalThis.G = globalThis.G || {});
