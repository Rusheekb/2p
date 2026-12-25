/* act6.art.js: the same stage twice, thirteen years apart. A chair, a way out, and a man with a hinge in his jaw. */
(function (G) {
  'use strict';
  const { P, PAL, STAGE: S } = G, { keep, bake, put } = G.ink, { clamp, lerp, ease, TAU } = G.util, X = G.scenery, F = S.floor;
  const A = G.art6 = {}, { CHAIR, SEAT, DOOR } = G.act6;
  const SUN = { x: 470, y: 372 }, RING = 158, BULBS = 25;
  const bulbAt = i => { const a = Math.PI + (i / (BULBS - 1)) * Math.PI; return [SUN.x + Math.cos(a) * (RING + 14), SUN.y + Math.sin(a) * (RING + 14)]; };
  const DEAD = [2, 3, 7, 11, 12, 13, 18, 21, 24];

  /* ---- the big night, and what is left of it ---- */
  const night = old => () => X.cloth(old ? 'tonight' : 'bignight', (k, c) => {
    const [ray, ray2, card, red] = old ? ['shade', 'sand', 'pearl', 'rose'] : ['straw', 'honey', 'card', 'crimson'];
    k.shape(P.rect(S.x - 6, S.y - 6, S.w + 12, F - S.y + 6), { tint: ray2, w: 0 });
    for (let i = 0; i < 26; i++) { const a = Math.PI + (i / 26) * Math.PI, b = Math.PI + ((i + 1) / 26) * Math.PI, R = 620; if (i % 2) continue; if (old && i === 16) continue; k.shape(P.poly([SUN.x, SUN.y], [SUN.x + Math.cos(a) * R, SUN.y + Math.sin(a) * R], [SUN.x + Math.cos(b) * R, SUN.y + Math.sin(b) * R]), { tint: ray, tone: 'soft', gap: 3.4, hw: 0.7, w: 1 }); }
    /* the shell: a fan of scallops with a ring round it */
    k.shape(P.circle(SUN.x, SUN.y, RING + 27), { tint: red, tone: 'round', gap: 2.6, hw: 0.9, w: 1.6 }); k.shape(P.circle(SUN.x, SUN.y, RING), { tint: card, w: 1.4 });
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 9) * Math.PI, b = Math.PI + ((i + 1) / 9) * Math.PI, m = (a + b) / 2, r = RING - 4, q = r + 12; k.shape(`M${SUN.x} ${SUN.y}L${SUN.x + Math.cos(a) * r * 0.94} ${SUN.y + Math.sin(a) * r * 0.94}Q${SUN.x + Math.cos(m) * q} ${SUN.y + Math.sin(m) * q} ${SUN.x + Math.cos(b) * r * 0.94} ${SUN.y + Math.sin(b) * r * 0.94}Z`, { tint: i % 2 ? ray : card, tone: 'l', gap: 2.4, hw: 0.7, w: 1.2 }); }
    for (let i = 0; i < BULBS; i++) { const [x, y] = bulbAt(i); if (old && DEAD.includes(i)) k.shape(P.circle(x, y, 2.6), { tint: 'iron', w: 0.9 }); else k.shape(P.circle(x, y, 4.6), { tint: 'card', w: 1 }); }
    /* their names, as big as the wall would take */
    const N = 'TUCK & BOLSTER'; if (!old) { k.text(N, SUN.x + 2, 104, 47, { font: 'display', color: 'wine' }); k.text(N, SUN.x, 101, 47, { font: 'display', color: 'crimson' }); }
    else { for (const [t, x] of [['TUCK & BOL', 392], ['TER', 676]]) k.text(t, x, 102, 47, { font: 'display', color: 'crimson' }); k.at(588, 120, () => k.text('S', 0, 0, 47, { font: 'display', color: 'crimson' }), 1, 0.42); k.shape(P.circle(577, 78, 2.4), { tint: 'iron', w: 0.9 }); }
    /* a column and a curtain on the left; on the right the set simply stops */
    for (const x of old ? [178] : [178, 752]) { k.shape(P.rect(x - 15, 132, 30, F - 146), { tint: card, tone: 'column', gap: 2, hw: 0.8, angle: 0.2, w: 1.4 }); for (const q of [-7, 0, 7]) k.line(`M${x + q} 140V${F - 20}`, 0.8); k.shape(P.rect(x - 22, 120, 44, 13), { tint: ray, tone: 'b', gap: 1.6, hw: 0.8, w: 1.3 }); k.shape(P.rect(x - 21, F - 16, 42, 16), { tint: ray, tone: 'b', gap: 1.6, hw: 0.8, w: 1.3 }); }
    for (let i = 0; i < 4; i++) k.shape(`M${S.x - 6 + i * 16} 34Q${S.x + 4 + i * 16} 220 ${S.x - 4 + i * 13} ${F}H${S.x + 16 + i * 14}Q${S.x + 22 + i * 16} 220 ${S.x + 12 + i * 16} 34Z`, { tint: old ? 'plum' : 'crimson', tone: 'l', gap: 2.2, hw: 1, angle: 0.2, w: 1.3 });
    if (!old) for (const [x0, x1] of [[178, 330], [330, 610], [610, 752]]) { const m = (x0 + x1) / 2, w = x1 - x0; k.shape(`M${x0} 122Q${m} ${122 + w * 0.3} ${x1} 122Q${m} ${122 + w * 0.42} ${x0} 122Z`, { tint: 'crimson', tone: 'b', gap: 1.8, hw: 0.9, w: 1.2 }); for (const q of [-0.22, 0, 0.22]) k.shape(P.circle(m + w * q, 122 + w * (0.18 - q * q * 0.5), 5), { tint: 'straw', w: 0.9 }); }
    else { k.shape('M178 122Q250 150 262 206Q266 150 330 128Q256 132 178 122Z', { tint: 'rose', tone: 'b', gap: 1.8, hw: 0.9, w: 1.2 }); k.shape(P.poly([616, 176], [676, 170], [682, 222], [620, 228]), { tint: 'card', w: 1.2 }); for (let i = 0; i < 12; i++) k.line(`M${616 + (i % 6) * 11} ${i < 6 ? 174 : 224}v5`, 0.9); k.line('M300 300L316 330L306 352L322 380', 1.1); k.line('M700 60L688 96L700 120', 1); }
    /* the theatre's own wall, and a radiator */
    k.shape(P.rect(772, S.y - 6, 100, F - S.y + 6), { tint: old ? 'umber' : 'sienna', w: 1.6 }); for (let y = 44, q = 0; y < F; y += 10, q++) { k.line(`M772 ${y}H870`, 0.8, { even: true }); for (let x = 776 + (q % 2) * 11; x < 868; x += 22) k.line(`M${x} ${y}V${y + 10}`, 0.8, { even: true }); }
    k.shape(P.rect(764, S.y - 6, 9, F - S.y + 6), { tint: 'sand', tone: 'r', gap: 1.6, hw: 0.8, w: 1.4 });
  }, { haze: old ? 0.3 : 0.14, air: old ? '#c9c2b4' : '#fbe9bd' });
  G.SETS.bignight = {
    cloth: night(false),
    glow(r) { const c = r.c; c.save(); c.globalCompositeOperation = 'lighter'; const dim = 1 - clamp(r.d.light.dark, 0, 1); for (let i = 0; i < BULBS; i++) { const [x, y] = bulbAt(i), on = 0.35 + 0.65 * Math.max(0, Math.sin(r.t * 0.12 - i * 1.05)); halo(c, x, y, 15, '255,222,130', 0.75 * on * dim); } c.restore(); },
    front(r) { stars(r, 1); },
  };
  G.SETS.tonight = {
    cloth: night(true),
    glow(r) { const c = r.c, dim = 1 - clamp(r.d.light.dark * 1.2, 0, 1); if (dim <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < BULBS; i++) if (!DEAD.includes(i)) { const [x, y] = bulbAt(i), bad = i === 15 ? (Math.sin(r.t * 0.045) > 0.2 ? 1 : 0.15) : 1; halo(c, x, y, 12, '255,214,140', 0.34 * bad * dim); } c.restore(); },
    front(r) { stars(r, 0); },
  };
  const halo = (c, x, y, R, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); };
  A.halo = halo;
  /* paper stars on strings. There used to be nine. */
  function stars(r, all) {
    const c = r.c, at = [[214, 214], [262, 176], [318, 226], [386, 168], [556, 172], [622, 222], [676, 180], [726, 232], [444, 206]];
    c.save(); c.lineWidth = 0.8; c.strokeStyle = 'rgba(27,20,16,0.45)';
    at.forEach(([x, y], i) => { if (!all && i % 4) return; const q = x + Math.sin(r.t * 0.016 + i) * 3; c.beginPath(); c.moveTo(x, S.y); c.lineTo(q, y - 9); c.stroke(); put(c, keep('act6/star' + all, () => bake(-13, -13, 26, 26, k => k.shape(P.star(0, 0, 11, 4.8, 5, -Math.PI / 2), { tint: all ? 'straw' : 'pearl', tone: 'br', gap: 1.6, hw: 0.8, w: 1.2 }), { card: 1.4, seed: 151 })), q, y, { sx: Math.cos(r.t * 0.02 + i * 2), sy: 1 }); });
    c.restore();
  }

  /* ---- furniture ---- */
  A.chair = (r, o) => put(r.c, keep('act6/chair', () => bake(-28, -92, 56, 94, k => {
    k.shape('M-17 -34L-19 -70Q-18 -88 0 -88Q18 -88 19 -70L17 -34H12.6L14 -69Q13 -83 0 -83Q-13 -83 -14 -69L-12.6 -34Z', { tint: 'sienna', tone: 'r', gap: 1.6, hw: 0.8, w: 1.3 }); k.shape('M-8 -34L-7 -66Q0 -76 7 -66L8 -34H4.6L4 -64Q0 -69 -4 -64L-4.6 -34Z', { tint: 'sienna', w: 1 });
    for (const q of [-1, 1]) { k.shape(`M${q * 10} -30L${q * 12} 0H${q * 9}L${q * 7} -30Z`, { tint: 'umber', w: 1 }); k.shape(`M${q * 16} -31L${q * 21} 0H${q * 17}L${q * 12} -31Z`, { tint: 'sienna', tone: 'r', gap: 1.4, hw: 0.8, w: 1.2 }); }
    k.line('M-15 -15Q0 -11 15 -15', 1.6, { color: 'umber' }); k.shape(P.oval(0, -SEAT + 1, 26, 5.2), { tint: 'umber', w: 1.1 }); k.shape(P.oval(0, -SEAT - 0.6, 26, 5), { tint: 'honey', tone: 'even', gap: 1.8, hw: 0.7, w: 1.2 });
  }, { card: 1.4, seed: 152 })), o.x, o.y);
  A.faceDown = (r, x, y) => put(r.c, keep('act6/down', () => bake(-24, -11, 48, 14, k => { k.shape('M-20 0L-13 -8H19L14 0Z', { tint: 'card', w: 1.3 }); k.shape('M-15.6 -1.6L-11 -6.6H15L11.8 -1.6Z', { tint: 'wine', tone: 'even', gap: 1.6, hw: 0.7, w: 0.8 }); k.line('M-20 0V1.6H14L19 -8', 0.9); }, { seed: 153 })), x, y + 1);

  const DW = 46, DH = 92;
  A.exit = (r, o) => {
    const c = r.c, x = o.x, y = F, u = o.open, h = o.hour / 12 * TAU;
    put(c, keep('act6/doorframe/' + o.hour, () => bake(-34, -178, 68, 180, k => {
      k.shape(P.rect(-DW / 2 - 7, -DH - 7, DW + 14, DH + 7), { tint: 'sand', tone: 'br', gap: 1.8, hw: 0.8, w: 1.5 }); k.shape(P.rect(-DW / 2, -DH, DW, DH), { tint: 'ink', w: 1.2 });
      k.shape(P.rect(-25, -DH - 30, 50, 18, 2), { tint: 'bottle', w: 1.4 }); k.text('EXIT', 0, -DH - 15.6, 14, { font: 'gothic', color: 'card' });
      k.shape(P.circle(0, -DH - 55, 21), { tint: 'umber', tone: 'round', gap: 1.6, hw: 0.8, w: 1.5 }); k.shape(P.circle(0, -DH - 55, 17), { tint: 'card', w: 1.1 });
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, r0 = i % 3 ? 13.6 : 11.6; k.line(P.open([Math.sin(a) * r0, -DH - 55 - Math.cos(a) * r0], [Math.sin(a) * 15.4, -DH - 55 - Math.cos(a) * 15.4]), i % 3 ? 0.9 : 1.5, { even: true }); }
      k.line(P.open([0, -DH - 55], [Math.sin(h) * 8.8, -DH - 55 - Math.cos(h) * 8.8]), 2.6, { even: true }); k.line(`M0 ${-DH - 55}V${-DH - 68}`, 1.6, { even: true }); k.solid(P.circle(0, -DH - 55, 1.7), 'ink');
    }, { card: 0, seed: 154 })), x, y);
    /* what is on the other side: light */
    if (u > 0.01) { const w = DW * Math.min(1, u); c.save(); const g = c.createLinearGradient(0, y - DH, 0, y); g.addColorStop(0, '#fff6d8'); g.addColorStop(1, '#f5cf83'); c.fillStyle = g; c.fillRect(x - DW / 2, y - DH, w, DH); c.restore(); }
    const lw = 1 - ease.inOut(Math.min(1, u)) * 0.82; c.save(); c.translate(x + DW / 2, y); c.scale(lw, 1); put(c, keep('act6/door', () => bake(-DW - 1, -DH - 1, DW + 2, DH + 2, k => { k.shape(P.rect(-DW, -DH, DW, DH), { tint: 'sap', tone: 'r', gap: 2, hw: 0.8, w: 1.4 }); k.shape(P.rect(-DW + 7, -DH + 8, DW - 14, 30), { tint: 'emerald', w: 1 }); k.shape(P.rect(-DW + 7, -DH + 46, DW - 14, 38), { tint: 'emerald', w: 1 }); k.shape(P.rect(-DW + 4, -44, DW - 8, 4, 1), { tint: 'straw', tone: 'b', gap: 1.2, hw: 0.7, w: 1 }); }, { card: 0, seed: 155 })), 0, 0); c.restore();
  };
  A.exitGlow = (r, o) => {
    const c = r.c, x = o.x, y = F, u = Math.min(1, o.open); c.save(); c.globalCompositeOperation = 'lighter';
    if (u > 0.01) { const w = DW * u, a = 0.26 + 0.3 * u, g = c.createLinearGradient(x - DW / 2, 0, x - DW / 2 - 190, 0); g.addColorStop(0, `rgba(255,226,150,${a})`); g.addColorStop(1, 'rgba(255,214,130,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - DW / 2, y); c.lineTo(x - DW / 2 + w, y); c.lineTo(x - DW / 2 - 60, y + 26); c.lineTo(x - DW / 2 - 190 - 60 * u, y + 26); c.closePath(); c.fill(); }
    if (o.lit > 0.01) { halo(c, x, y - DH - 21, 58, '255,196,96', 0.34 * o.lit); }
    c.restore();
    if (o.lit > 0.01) { c.save(); c.globalAlpha = o.lit; c.fillStyle = '#ffe9a8'; c.font = G.font(14, 'gothic'); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('EXIT', x, y - DH - 15.6); c.restore(); }
  };

  /* ---- the Dummy: wood, paint, and his own coat ---- */
  const D = (bit, box, draw, o) => keep('act6/dummy/' + G.people.hair.key + bit, () => G.people.sharp(() => bake(box[0], box[1], box[2], box[3], draw, Object.assign({ seed: 160 }, o))));
  const skull = () => D('skull', [-26, -46, 52, 62], k => {
    k.shape('M-16 -6Q-16 -21 0 -21Q16 -21 16 -6Q16.6 4 13 10Q11 13 7.6 13.4V4.6H-7.6V13.4Q-11 13 -13 10Q-16.6 4 -16 -6Z', { tint: 'flesh', tone: 'r', dark: 0.34, gap: 2, hw: 0.7, w: 1.4 });
    for (const q of [-1, 1]) { k.shape(P.oval(q * 17, -4, 3.4, 5), { tint: 'flesh', w: 1.1 }); k.line(`M${q * 13} -13Q${q * 14.6} -8 ${q * 13.4} -1M${q * 11} 9Q${q * 12.4} 6 ${q * 13.8} 5`, 0.6, { alpha: 0.7 }); k.tint(P.circle(q * 10, 4.6, 3.7), 'crimson', { card: false, alpha: 0.8, slip: 0 }); k.shape(P.circle(q * 5.8, -6.4, 4.7), { tint: 'card', w: 1.3, wob: 0.1 }); k.line(`M${q * 10.4} -14.6Q${q * 6} -18.6 ${q * 1.8} -14.4`, 2.3, { color: G.people.hair.brow }); }
    k.shape('M0 -1Q-5 -1.6 -9.4 1.6Q-13.4 4 -14.8 3.2Q-11.6 8.2 -5 6.4Q-1.6 5.4 0 3.6Q1.6 5.4 5 6.4Q11.6 8.2 14.8 3.2Q13.4 4 9.4 1.6Q5 -1.6 0 -1Z', { tint: G.people.hair.gus, tone: 'b', gap: 1.4, hw: 0.7, w: 1.2 }); k.shape(P.circle(0, -1.6, 3.5), { tint: 'carmine', tone: 'round', gap: 1.2, hw: 0.7, w: 1.1 });
    for (const q of [-1, 1]) k.line(`M${q * 7.6} 6.6V13`, 1.3, { even: true });
    k.shape('M-12.6 -19Q-13.4 -30 -11.6 -37Q0 -40 11.6 -37Q13.4 -30 12.6 -19Z', { tint: 'teal', tone: 'column', gap: 1.8, hw: 0.9, angle: 0.25, w: 1.4 }); k.shape('M-12.8 -24Q0 -21.4 12.8 -24V-18.6Q0 -16.6 -12.8 -18.6Z', { tint: 'ink', w: 0.7, slip: 0 }); k.shape('M-21 -17.6Q0 -13.4 21 -17.6Q20 -20.6 15 -20Q0 -17.4 -15 -20Q-20 -20.6 -21 -17.6Z', { tint: 'teal', tone: 'b', gap: 1.5, hw: 0.8, w: 1.3 });
  });
  const jaw = () => D('jaw', [-10, 2, 20, 16], k => { k.shape('M-7 4H7V12Q5 16 0 16Q-5 16 -7 12Z', { tint: 'flesh', tone: 'b', dark: 0.5, gap: 1.6, hw: 0.7, w: 1.3 }); k.shape('M-5.6 4H5.6V6.6H-5.6Z', { tint: 'card', w: 0.8 }); });
  const torso = () => D('torso', [-30, -54, 60, 60], k => {
    k.shape('M-15 -47Q0 -51 15 -47Q18 -30 18 -5Q10 4 0 4Q-10 4 -18 -5Q-18 -30 -15 -47Z', { tint: 'teal', tone: 'column', gap: 2, hw: 1.05, angle: 0.25, w: 1.5 });
    k.shape('M-5 -47H5L3 -28L0 -24L-3 -28Z', { tint: 'card', w: 1 }); for (const q of [-1, 1]) k.shape(`M${q * 5} -48L${q * 0.6} -23L${q * 10} -33L${q * 12.4} -46Z`, { tint: 'prussian', tone: q > 0 ? 'r' : 'l', gap: 1.6, hw: 0.7, w: 1.1 });
    for (const q of [-1, 1]) k.shape(`M0 -44L${q * 11} -50V-38Z`, { tint: 'crimson', w: 1.1 }); k.shape(P.circle(0, -44, 2.6), { tint: 'wine', w: 1 }); for (const y of [-17, -8]) k.shape(P.circle(0, y, 2.1), { tint: 'straw', w: 0.9 });
  });
  const arm = () => D('arm', [-8, -5, 16, 48], k => { k.shape('M-5 -2Q0 -5 5 -2L5.4 27H-5.4Z', { tint: 'teal', tone: 'r', gap: 1.7, hw: 0.9, w: 1.25 }); k.shape('M-4 27H4V31H-4Z', { tint: 'card', w: 0.9 }); k.shape('M-4.4 31Q-6 37 -3.6 40.6Q0 42.6 3.6 40.6Q6 37 4.4 31Z', { tint: 'card', tone: 'r', dark: 0.5, gap: 1.4, hw: 0.7, w: 1.1 }); k.line('M-1.4 35V40M1.4 35V40', 0.8); k.solid(P.circle(0, 0, 1.4), 'umber'); });
  const leg = () => D('leg', [-8, -7, 20, 34], k => { k.shape('M-5.4 -4Q0 -6 5.4 -4L4.6 13H-4.6Z', { tint: 'prussian', tone: 'r', gap: 1.5, hw: 0.8, w: 1.15 }); k.solid(P.circle(0, 0, 1.3), 'straw'); k.shape('M-5 12.4Q0 10.4 4.6 12Q11.4 14 11.4 19H-5Z', { tint: 'umber', tone: 'b', gap: 1.4, hw: 0.8, w: 1.2 }); });
  G.costumes.DUMMY = {
    draw(c, who, p, st) {
      if (who !== 'gus') return;
      const w = p.world, m = (w && w.arm) || { jaw: 0, turn: 0 }, on = p.cx !== undefined && Math.abs(p.cx - CHAIR) < 46, up = on ? SEAT : w ? 4 : 28, talk = m.jaw, sway = Math.sin(st.t * 0.05) * 0.03, pop = p.age < 26 ? Math.sin((p.age / 26) * Math.PI) : 0;
      for (const q of [-1, 1]) put(c, leg(), q * 10.5, -up + (up < 20 ? -2 : 3), { turn: q * 0.06 + (up < 20 ? -q * 1.2 : 0) + Math.sin(st.t * 0.06 + q) * 0.05 - q * pop * 0.8 + q * talk * 0.1, sx: q < 0 ? 1 : 1 });
      put(c, arm(), -18, -up - 41, { turn: 0.2 + sway + talk * 0.16 + pop * 1.4 }); put(c, torso(), 0, -up + 1, { turn: sway * 0.6 });
      c.save(); c.translate(m.turn * p.face * 4, -up - 51 - pop * 8); c.rotate(m.turn * p.face * 0.12 + sway - talk * 0.05 + (w && !talk && !m.turn ? 0.07 : 0)); c.scale(1 - Math.abs(m.turn) * 0.1, 1);
      c.translate(0, -8); c.fillStyle = PAL.ink; c.fillRect(-6.8, 4, 13.6, 14 + talk * 4); put(c, jaw(), 0, talk * 7.4); put(c, skull(), 0, 0);
      const g = (p.glance || 0) * p.face, gx = clamp(g + m.turn * p.face * 0.3, -1, 1) * 2.5; c.fillStyle = PAL.ink; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 5.8 + gx, -6.2, 2.1, 0, TAU); c.fill(); } c.fillStyle = '#fffaf0'; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 5.8 + gx + 0.7, -7, 0.7, 0, TAU); c.fill(); }
      c.restore(); put(c, arm(), 18, -up - 41, { turn: -0.2 + sway - talk * 0.3 - pop * 1.6 });
    },
  };
  G.CARDART.DUMMY = (r, mate, c) => { c.save(); c.translate(0, 12); c.scale(0.36, 0.36); G.costumes.DUMMY.draw(c, 'gus', { id: 'gus', face: 1, age: 99 }, { t: 0 }); c.restore(); };
  /* His word. The ink is still wet. */
  G.CARDART.FLYING = (r, mate, c) => put(c, keep('act6/flying', () => bake(-20, -30, 40, 44, k => { k.text('THE', 0, -14, 9, { font: 'gothic' }); k.text('FLYING', 0, -3, 10.4, { font: 'fat', sx: 0.86 }); k.shape('M-15 1Q-4 -0.6 5 0.6Q12 -0.4 15.6 1.4Q16.6 5 15 9Q4 10.6 -4 9.6Q-12 10.6 -15.6 8.6Q-16.6 4 -15 1Z', { tint: 'ink', w: 0.8 }); k.solid('M-9 9Q-9.8 13.4 -8.4 13.4Q-7 13.4 -7.6 9ZM6 9Q5.2 12 6.4 12.4Q7.8 12 7.2 9Z', 'ink'); }, { card: 0, seed: 156 })), 0, 0);

  /* ---- drawn last: a card held up to the light, the prompt box, and two people sitting on the edge of the stage ---- */
  A.bigCard = (r, word, x, y, s, small, alpha) => {
    const c = r.c; c.save(); c.globalAlpha = alpha === undefined ? 1 : alpha; c.fillStyle = 'rgba(27,20,16,0.35)'; c.fillRect(x - 23 * s + 5, y - 33 * s + 7, 46 * s, 66 * s); G.props.cardFace(r, word, 'edie', x, y, s);
    c.fillStyle = PAL.card; c.fillRect(x - 18.6 * s, y + 13 * s, 37.2 * s, 15.6 * s); c.font = G.font(7.4 * s, 'text', 'italic'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = PAL.crimson; const o = G.props.layout(c, small, 7.4 * s, 34 * s); void o; c.font = G.font(6.6 * s, 'text', 'italic'); small.split('|').forEach((t, i, all) => c.fillText(t, x, y + (all.length > 1 ? 17.4 + i * 7 : 20.6) * s)); c.restore();
  };
  const gloveL = () => keep('act6/glove', () => bake(-16, -20, 34, 66, k => { k.shape('M-8 46V14Q-13 8 -12 0Q-13 -10 -9 -12Q-6 -13 -5.4 -6Q-5 -17 -1.6 -17.6Q1.6 -17.6 2 -7Q4 -16 7 -15Q10 -13.6 8.4 -4Q12 -9 14 -7Q15.6 -5 11 4Q9 10 8 14V46Z', { tint: 'card', tone: 'r', dark: 0.6, gap: 1.7, hw: 0.7, w: 1.4 }); k.shape('M-9 16H9V22H-9Z', { tint: 'crimson', w: 1 }); }, { seed: 87 }));
  /* Miss Cue looks for the place. It is not in the book. */
  function book(r, b) {
    const c = r.c, x = 480, up = clamp(b.t / 24, 0, 1) - (b.lost ? clamp((b.t - b.lostT - 60) / 60, 0, 1) : 0); if (up <= 0) return; const y = F + 26 + (1 - ease.out(up)) * 60;
    c.save(); c.beginPath(); c.rect(0, 0, S.W, F + 34); c.clip();
    put(c, keep('act6/book', () => bake(-56, -44, 112, 50, k => { k.shape('M-52 0V-34Q-26 -42 0 -34Q26 -42 52 -34V0Q26 -8 0 0Q-26 -8 -52 0Z', { tint: 'wine', w: 1.4 }); for (const s of [-1, 1]) { k.shape(`M0 -32Q${s * 24} -41 ${s * 48} -34V-4Q${s * 24} -11 0 -3Z`, { tint: 'card', tone: s < 0 ? 'r' : 'l', dark: 0.4, gap: 2, hw: 0.6, w: 1.2 }); for (let i = 0; i < 5; i++) k.line(`M${s * 7} ${-28 + i * 5}Q${s * 24} ${-34 + i * 5} ${s * 42} ${-29.6 + i * 5}`, 0.8, { alpha: 0.7 }); } }, { seed: 157 })), x, y);
    const u = b.lost ? 0 : (b.t % 44) / 30; if (u > 0 && u < 1) { const a = Math.cos(u * Math.PI); c.save(); c.translate(x, y - 2); c.beginPath(); c.moveTo(0, -31); c.quadraticCurveTo(a * 24, -40 - Math.sin(u * Math.PI) * 16, a * 47, -33 - Math.sin(u * Math.PI) * 20); c.lineTo(a * 47, -4 - Math.sin(u * Math.PI) * 14); c.quadraticCurveTo(a * 24, -10 - Math.sin(u * Math.PI) * 8, 0, -1); c.closePath(); c.fillStyle = PAL.card; c.fill(); c.lineWidth = 1.3; c.strokeStyle = PAL.ink; c.stroke(); c.restore(); put(c, gloveL(), x + a * 50, y - 22 - Math.sin(u * Math.PI) * 18, { turn: -0.5 * a }); }
    else put(c, gloveL(), x + 48, y - 16 + (b.lost ? 6 : Math.sin(r.t * 0.3) * 1.5), { turn: b.lost ? 0.5 : -0.4 });
    c.restore();
  }
  /* One bulb in a cage, on a stand. */
  A.ghost = (r, x, y, lit) => {
    const c = r.c; if (!lit) put(c, keep('act6/ghost', () => bake(-24, -132, 48, 134, k => {
      k.shape('M-19 0Q-18 -7 -4 -8H4Q18 -7 19 0Z', { tint: 'iron', tone: 'b', gap: 1.5, hw: 0.8, w: 1.3 }); k.shape(P.rect(-1.8, -96, 3.6, 90), { tint: 'iron', tone: 'r', gap: 1.4, hw: 0.7, w: 1 }); k.shape(P.rect(-5, -102, 10, 7, 1), { tint: 'umber', w: 1 });
      k.shape('M-3.4 -102Q-8.4 -110 -7 -116Q-5 -122 0 -122Q5 -122 7 -116Q8.4 -110 3.4 -102Z', { tint: 'straw', w: 1.1 }); k.line('M-2 -103L-3 -112L0 -109L3 -112L2 -103', 0.8);
      for (const q of [-11, 0, 11]) k.line(`M${q * 0.5} -100Q${q * 1.25} -114 0 -128`, 1); k.line('M-10 -108Q0 -105 10 -108M-9.6 -118Q0 -115 9.6 -118', 0.9);
    }, { card: 1, seed: 158 })), x, y);
    if (lit > 0) { c.save(); c.globalCompositeOperation = 'lighter'; halo(c, x, y - 113, 60, '255,236,190', 0.34 * lit); halo(c, x, y - 113, 11, '255,250,230', 0.9 * lit); c.restore(); }
  };
  A.after = (r, d) => {
    const w = d.world, c = r.c, s = w.show;
    if (s) { const u = ease.out(clamp(s.t / 20, 0, 1)) * (1 - ease.inOut(clamp((s.t - 230) / 22, 0, 1))); if (u > 0.01) A.bigCard(r, 'FLYING', lerp(32, 204, u), lerp(236, 210, u), lerp(1.06, 2.7, u), 'Don’t tell|them.', 1); s.t += 0; }
    if (w.box) book(r, w.box);
  };
  /* Two people sitting on the edge of the stage with their feet over the footlights. */
  A.edge = (r, d, dt) => { const w = d.world, c = r.c; if (!w.sat) return; for (const p of w.players) if (p.unseen && G.artW) { p.unseen = false; c.save(); c.translate(0, 31); G.artW.seated(r, p, dt); c.restore(); p.unseen = true; } };
  A.push = (r, o) => { if (o.t < 190) { const back = clamp((o.t - 122) / 60, 0, 1); put(r.c, gloveL(), o.x - 42 - back * back * 460, F - 14, { turn: 1.5, sx: 0.9, sy: 0.9 }); } };
})(globalThis.G = globalThis.G || {});
