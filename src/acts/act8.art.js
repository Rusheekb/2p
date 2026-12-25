/* act8.art.js: a wet street, two rooms with a town between them, a poster, and the last bill. */
(function (G) {
  'use strict';
  const { P, PAL, STAGE: S } = G, { keep, bake, put, mk, col } = G.ink, { clamp, lerp, ease, TAU } = G.util, X = G.scenery, F = S.floor;
  const A = G.art8 = {}, WHO = ['edie', 'gus'], fine = () => ({ card: 0, grain: 0.5, scale: Math.min(3, G.ink.scale * 1.4) });
  const glow = (c, x, y, r0, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r0); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r0, y - r0, r0 * 2, r0 * 2); c.restore(); };
  /* points along a circle, for the shapes that need part of one */
  const bow = (x, y, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * (i / n); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  /* Night, laid over a picture, with holes in it where there is a light. */
  const nightfall = (c, x, y, w, h, tint, pools) => {
    const m = mk(w, h), q = m.getContext('2d'); q.fillStyle = tint; q.fillRect(0, 0, w, h); q.translate(-x, -y);
    for (const [px, py, r, t, sy] of pools) { q.save(); q.translate(px, py); q.scale(1, sy || 1); const g = q.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, t); g.addColorStop(0.35, t); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.globalAlpha = 0.96; q.fillRect(-r, -r, r * 2, r * 2); q.restore(); }
    c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(m, x, y, w, h); c.restore();
  };

  /* ---- 8.1: the street ----
     Fifteen hundred of it, painted in two halves by the same hand. */
  const CAB = 822, LAMP = 330, WARM = '#fff0cc', BASE = F - 8;
  const paint = (k, c) => {
    const r = k.rng, g = c.createLinearGradient(0, 0, 0, F); g.addColorStop(0, '#6d6486'); g.addColorStop(0.55, '#a08a98'); g.addColorStop(1, '#d6ab94'); c.fillStyle = g; c.fillRect(-10, -10, 1520, F + 20);
    for (let i = 0; i < 46; i++) k.solid(P.star(r.range(0, 1120), r.range(8, 190), r.range(1.2, 2.6), 0.8, 4), 'card', 0.85);
    k.shape(P.circle(604, 92, 26), { tint: 'card', w: 1.1 }); for (const [a, b, q] of [[-9, -6, 5], [8, 7, 6.5], [6, -11, 3]]) k.shape(P.circle(604 + a, 92 + b, q), { tint: 'shade', w: 0.6 });
    /* roofs, a long way off */
    { let d = `M-10 ${F}V300`; for (let x = -10; x < 1130; x += 46) d += `L${x + 8} ${288 + (x * 7 % 23)}L${x + 23} ${266 + (x * 11 % 27)}L${x + 38} ${288 + (x * 5 % 19)}`; k.shape(d + `L1140 ${F}Z`, { tint: 'plum', tone: 'b', gap: 3, hw: 0.7, angle: 0, w: 1 }); }
    /* the backs and fronts of things, from her end to the stage door */
    X.terrace(k, 24, BASE, 142, 3, { fh: 58, tint: 'sand', trim: 'card', bays: 2, lit: 0.4, door: 'crimson', brick: 1 });
    k.shape(P.rect(166, BASE - 74, 240, 74), { tint: 'sienna', tone: 'b', gap: 3, hw: 0.7, w: 1.2 }); for (let y = BASE - 66, q = 0; y < BASE; y += 9, q++) { k.line(`M166 ${y}H406`, 0.7, { alpha: 0.7 }); for (let x = 166 + (q % 2) * 10; x < 406; x += 20) k.line(`M${x} ${y}V${y + 9}`, 0.7, { alpha: 0.7 }); } k.shape(P.rect(162, BASE - 80, 248, 8), { tint: 'card', tone: 'b', gap: 1.5, hw: 0.7, w: 1 });
    for (const [x, y, q] of [[222, 288, 40], [262, 268, 48], [300, 292, 36], [372, 296, 30]]) k.shape(P.scallop ? P.circle(x, y, q) : P.circle(x, y, q), { tint: 'bottle', tone: 'b', gap: 2.6, hw: 1, w: 1.2 }); k.shape(P.rect(162, BASE - 80, 248, 8), { tint: 'card', tone: 'b', gap: 1.5, hw: 0.7, w: 1 });
    X.terrace(k, 406, BASE, 150, 3, { fh: 60, tint: 'rose', trim: 'card', bays: 2, lit: 0.5, door: 'prussian' });
    X.terrace(k, 562, BASE, 126, 4, { fh: 56, tint: 'honey', trim: 'shade', bays: 2, lit: 0.3, door: 'wine', brick: 1 });
    X.terrace(k, 694, BASE, 92, 3, { fh: 62, tint: 'sky', trim: 'card', bays: 1, lit: 0.9, door: 'umber' });
    X.terrace(k, 792, BASE, 164, 3, { fh: 66, tint: 'straw', trim: 'crimson', bays: 2, lit: 0.35, shop: 'CHIPS', shopTint: 'crimson' });
    X.terrace(k, 962, BASE, 134, 4, { fh: 58, tint: 'sienna', trim: 'card', bays: 2, lit: 0.3, door: 'emerald', brick: 1 });
    /* the back of the theatre */
    k.shape(P.rect(1128, -8, 400, BASE + 8), { tint: '#a8694c', w: 1.6, blots: 18 }); for (let y = 0, q = 0; y < BASE; y += 13, q++) { k.line(`M1128 ${y}H1510`, 0.8, { even: true, alpha: 0.75 }); for (let x = 1128 + (q % 2) * 15; x < 1510; x += 30) k.line(`M${x} ${y}V${y + 13}`, 0.8, { even: true, alpha: 0.75 }); }
    for (let i = 0; i < 34; i++) k.solid(P.rect(1128 + (r.range(0, 12) | 0) * 30, (r.range(0, 31) | 0) * 13 + 1, 28, 11), r.pick(['wine', 'umber', 'sienna']), 0.3);
    k.shape(P.rect(1140, 40, 8, BASE - 40), { tint: 'iron', tone: 'r', gap: 1.4, hw: 0.7, w: 1.1 }); for (const y of [90, 200, 310]) k.shape(P.rect(1137, y, 14, 6), { tint: 'iron', w: 0.9 });
    k.text('GRAND', 1320, 64, 46, { font: 'display', color: 'card' }); k.text('THEATRE', 1320, 104, 36, { font: 'display', color: 'card' }); k.solid(P.rect(1206, 28, 228, 84), '#a8694c', 0.42);
    for (const x of [1236, 1300]) { k.shape(P.rect(x, 150, 40, 54), { tint: 'prussian', tone: 'br', gap: 2, hw: 0.8, w: 1.4 }); for (let i = 1; i < 5; i++) k.line(`M${x + i * 8} 150V204`, 1.6, { even: true }); k.shape(P.rect(x - 4, 204, 48, 6), { tint: 'shade', w: 1 }); }
    /* the stage door */
    k.shape(P.rect(1366, BASE - 118, 62, 118), { tint: 'umber', w: 1.6 }); k.shape(P.rect(1373, BASE - 111, 48, 111), { tint: 'straw', w: 1.2 }); k.shape(`M1421 ${BASE - 111}L1452 ${BASE - 102}V${BASE + 4}L1421 ${BASE}Z`, { tint: 'emerald', tone: 'r', gap: 1.8, hw: 0.8, w: 1.5 }); k.solid(P.circle(1427, BASE - 52, 2.2), 'gamboge');
    k.line(`M1380 ${BASE - 92}H1414M1380 ${BASE - 78}H1404`, 1, { alpha: 0.5 }); k.shape(P.rect(1358, BASE, 78, 7), { tint: 'shade', tone: 'b', gap: 1.4, hw: 0.7, w: 1.1 });
    k.shape(P.rect(1352, BASE - 154, 92, 24, 3), { tint: 'card', w: 1.5 }); k.text('STAGE DOOR', 1398, BASE - 137, 14, { font: 'gothic', color: 'crimson' });
    k.shape('M1448 296Q1448 282 1462 282H1470V290H1464Q1458 290 1458 298Z', { tint: 'iron', w: 1.1 }); k.shape('M1440 296H1466L1470 308H1436Z', { tint: 'bottle', w: 1.2 });
    for (const [x, h] of [[1158, 40], [1184, 34]]) { k.shape(P.rect(x, BASE - h, 24, h, 2), { tint: 'pearl', tone: 'column', gap: 1.7, hw: 0.8, w: 1.3 }); k.shape(P.oval(x + 12, BASE - h, 14, 4.4), { tint: 'pearl', tone: 'b', gap: 1.4, hw: 0.7, w: 1.2 }); for (const y of [12, 22]) k.line(`M${x} ${BASE - h + y}H${x + 24}`, 0.9); }
    /* a telephone box, which nobody mentions */
    k.shape(P.rect(196, BASE - 112, 50, 112), { tint: 'crimson', tone: 'r', gap: 2, hw: 0.8, w: 1.6 }); k.shape(`M192 ${BASE - 112}Q194 ${BASE - 124} 221 ${BASE - 126}Q248 ${BASE - 124} 250 ${BASE - 112}Z`, { tint: 'crimson', tone: 'b', gap: 1.7, hw: 0.8, w: 1.5 });
    k.shape(P.rect(200, BASE - 109, 42, 10), { tint: 'card', w: 0.9 }); k.text('TELEPHONE', 221, BASE - 101.6, 7.6, { font: 'gothic' }); for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) k.shape(P.rect(203 + i * 12.4, BASE - 94 + j * 13.4, 10.6, 11.4), { tint: 'straw', w: 0.7 });
    /* pavement, kerb, and the road */
    k.shape(P.rect(-6, BASE, 1520, 26), { tint: 'slate', tone: 'b', dark: 0.4, gap: 2.6, hw: 0.7, w: 1.4 }); for (let x = 10; x < 1510; x += 52) k.line(`M${x} ${BASE}L${x - 9} ${BASE + 26}`, 0.9);
    k.shape(P.rect(-6, BASE + 26, 1520, 9), { tint: 'pearl', tone: 'b', gap: 1.5, hw: 0.7, w: 1.2 }); for (let x = 40; x < 1510; x += 88) k.line(`M${x} ${BASE + 26}V${BASE + 35}`, 0.9);
    k.shape(P.rect(-6, BASE + 35, 1520, 100), { tint: 'iron', w: 1.2, blots: 24 });
    for (let y = BASE + 42, q = 0, h = 9; y < 545; q++) { for (let x = -20 + (q % 2) * h * 1.3; x < 1510; x += h * 2.6) k.line(`M${x} ${y + h * 0.7}Q${x + h * 1.2} ${y - h * 0.36} ${x + h * 2.4} ${y + h * 0.7}`, 0.9, { alpha: 0.6 }); y += h * 0.82; h *= 1.09; }
    /* what the wet road makes of the lights */
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const [x, w, rgb, a] of [[LAMP, 54, '255,206,122', 0.62], [1397, 60, '255,214,140', 0.6], [862, 96, '255,200,120', 0.42], [221, 44, '255,196,130', 0.36], [740, 24, '255,210,150', 0.24], [604, 40, '214,224,240', 0.2]]) for (let y = BASE + 37; y < 545; y += 6) { const u = (y - BASE - 37) / 100, ww = w * (0.5 + 0.5 * Math.abs(Math.sin(y * 0.41 + x))) * (1 + u * 0.4); c.fillStyle = `rgba(${rgb},${(a * (1 - u * 0.75)).toFixed(3)})`; c.beginPath(); c.ellipse(x + Math.sin(y * 0.7 + x) * 5, y, ww / 2, 2.1, 0, 0, TAU); c.fill(); }
    c.restore();
  };
  const POOLS = [[LAMP, 330, 260, WARM, 0.95], [1397, 330, 230, WARM, 0.95], [862, 372, 150, '#ffe7c0', 0.7], [221, 366, 96, '#ffe0c0', 1], [604, 92, 150, '#e6e4f4', 1], [740, 300, 70, '#e8d4c4', 1]];
  const street = i => keep('act8/street/' + i, () => bake(i * 750, 0, 750, 540, (k, c) => { paint(k, c); nightfall(c, i * 750 - 4, -4, 758, 548, '#5a5272', POOLS); }, Object.assign(fine(), { seed: 301 })));
  const post = () => keep('act8/post', () => bake(-32, -226, 64, 232, k => {
    k.shape('M-4 -8L-3 -176H3L4 -8Z', { tint: 'bottle', tone: 'column', gap: 1.6, hw: 0.8, w: 1.5 }); k.shape('M-9 0V-9Q-6 -16 -5 -30H5Q6 -16 9 -9V0Z', { tint: 'bottle', tone: 'r', gap: 1.6, hw: 0.8, w: 1.4 }); for (const y of [-60, -118, -170]) k.shape(P.rect(-5.4, y, 10.8, 5, 1.5), { tint: 'bottle', w: 1.1 }); k.line('M-15 -164H15', 2.4); k.solid(P.circle(-15, -164, 2.4), 'bottle'); k.solid(P.circle(15, -164, 2.4), 'bottle');
    k.shape('M-8 -177H8L15 -206H-15Z', { tint: 'card', w: 1.5 }); k.line('M-4 -178L-7 -205M4 -178L7 -205', 0.9); k.shape('M-18 -205H18L7 -217H-7Z', { tint: 'bottle', tone: 'b', gap: 1.5, hw: 0.8, w: 1.4 }); k.shape(P.circle(0, -220, 3.4), { tint: 'gamboge', w: 1.1 });
  }, { card: 0, seed: 302 }));
  /* His cab. The other one is a card. */
  const cab = () => keep('act8/cab', () => bake(-92, -100, 184, 104, k => {
    k.shape('M-84 -16V-52Q-84 -58 -78 -60L-66 -86Q-63 -92 -54 -92H12Q20 -92 23 -86L34 -58L70 -53Q84 -50 85 -38V-16Z', { tint: 'teal', tone: 'br', gap: 2.4, hw: 1, w: 2 });
    k.shape('M-59 -84Q-57 -86 -52 -86H-24V-60H-68Z', { tint: 'straw', w: 1.3 }); k.shape('M-18 -86H10Q14 -86 16 -82L26 -60H-18Z', { tint: 'straw', w: 1.3 });
    k.shape('M-84 -44H85V-37H-84Z', { tint: 'card', w: 1 }); for (let i = 0; i < 34; i++) k.solid(P.rect(-84 + i * 5, i % 2 ? -44 : -40.5, 5, 3.5), 'ink');
    k.line('M-21 -88V-18M-68 -60V-18M30 -58V-18', 1.2); k.line('M-32 -52H-25M18 -52H25', 2.2); k.shape(P.rect(-34, -101, 40, 12, 3), { tint: 'gamboge', w: 1.4 }); k.text('TAXI', -14, -91.6, 9.4, { font: 'fat' });
    for (const q of [-47, 47]) k.shape(P.poly(...bow(q, -13, 19.6, Math.PI, TAU, 12)), { tint: 'ink', w: 1 }); k.shape(P.rect(-90, -20, 180, 6, 3), { tint: 'pearl', tone: 'b', gap: 1.4, hw: 0.7, w: 1.2 }); k.shape(P.circle(82, -34, 5.4), { tint: 'card', w: 1.4 }); k.shape(P.rect(-88, -36, 5, 9), { tint: 'crimson', w: 1 });
  }, { card: 0, seed: 303 }));
  const wheel = () => keep('act8/wheel', () => bake(-18, -18, 36, 36, k => { k.shape(P.circle(0, 0, 15.6), { tint: 'iron', tone: 'round', gap: 1.8, hw: 0.9, w: 1.8 }); k.shape(P.circle(0, 0, 8.6), { tint: 'pearl', w: 1.2 }); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; k.line(`M0 0L${Math.cos(a) * 8} ${Math.sin(a) * 8}`, 1); } k.solid(P.circle(0, 0, 2.6), 'ink'); }, { card: 0, seed: 304 }));
  const taxi = (r, d) => {
    const c = r.c, s = d.way, x = CAB + 520 * ease.in(s.cab), hum = Math.sin(r.t * 1.1) * 0.35, y = F - 3; if (x > 1100 && s.cab > 0.5) return;
    c.save(); c.globalAlpha = 0.34; c.fillStyle = PAL.ink; c.beginPath(); c.ellipse(x, y + 1, 92, 6, 0, 0, TAU); c.fill(); c.restore();
    put(c, cab(), x, y + hum); if (s.gone.gus) { c.save(); c.beginPath(); c.rect(x - 17, y - 86, 42, 26.5); c.clip(); G.people.portrait(c, 'gus', 'plain', x - 1, y - 55 + hum, 1, [0.7, 0], true); c.restore(); }
    for (const q of [-47, 47]) put(c, wheel(), x + q, y - 13, { turn: (x - CAB) / 15.6 });
    /* the meter, which has been running since act one */
    { const on = r.t % 60 < 30; c.fillStyle = PAL.ink; c.fillRect(x + 14, y - 69 + hum, 8, 7); c.fillStyle = on ? PAL.crimson : PAL.wine; c.fillRect(x + 15.2, y - 67.8 + hum, 5.6, 4.6); }
    if (s.lamps) { const g = c.createLinearGradient(x + 84, 0, x + 330, 0); g.addColorStop(0, 'rgba(255,240,196,0.62)'); g.addColorStop(1, 'rgba(255,240,196,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.moveTo(x + 84, y - 38); c.lineTo(x + 330, y - 76); c.lineTo(x + 330, y + 40); c.lineTo(x + 84, y - 28); c.fill(); c.restore(); glow(c, x - 86, y - 31, 20, '255,60,50', 0.7); }
  };
  A.puddle = (r, o) => {
    const c = r.c, y = F + 3, w = o.w / 2; c.save(); c.beginPath(); c.ellipse(o.x, y, w, 6.4, 0, 0, TAU); c.fillStyle = '#8b90ac'; c.globalAlpha = 0.9; c.fill(); c.clip(); c.globalAlpha = 1;
    const g = c.createLinearGradient(o.x - w, 0, o.x + w, 0); g.addColorStop(0, 'rgba(255,214,140,0.05)'); g.addColorStop(0.4, 'rgba(255,232,190,0.7)'); g.addColorStop(1, 'rgba(255,214,140,0.05)'); c.fillStyle = g; c.fillRect(o.x - w, y - 8, o.w, 16); c.lineWidth = 1.1; c.strokeStyle = PAL.card;
    for (const n of o.rings) if (n.t > 0) { c.globalAlpha = 0.9 * (1 - n.t / 50); c.beginPath(); c.ellipse(n.x, y, 4 + n.t * 0.9 * n.k, (4 + n.t * 0.9 * n.k) * 0.24, 0, 0, TAU); c.stroke(); } c.restore();
    c.save(); c.strokeStyle = PAL.ink; c.lineWidth = 0.9; c.globalAlpha = 0.6; c.beginPath(); c.ellipse(o.x, y, w, 6.4, 0, 0, TAU); c.stroke(); c.restore();
  };
  A.street = (r, d, dt) => {
    const c = r.c, w = d.world, s = d.way, E = w.edie, U = w.gus; for (const i of [0, 1]) put(c, street(i), 0, 0);
    if (G.artW) G.artW.poster(r, 1226, 316, 0.72, { word: d.memo.word });
    put(c, post(), LAMP, F - 1); taxi(r, d); r.items(w, 'back'); r.people(w, dt);
    /* the ticket: in her hand, across to him, and then a corner of it in his top pocket */
    if (s.ticket > 0) {
      const a = r.pos(E), b = r.pos(U), hand = r.pup.edie.hand({ cx: a.x, feet: a.y, face: E.face }), pocket = { x: b.x + U.face * 7, y: b.y - 33 }, u = clamp(s.ticket - 1, 0, 1), k = ease.inOut(u);
      if (u < 1) { const pic = keep('act8/ticket', () => bake(-34, -16, 68, 32, k2 => { k2.shape(P.rect(-32, -14, 64, 28, 2), { tint: 'honey', w: 1.3 }); k2.text('SINGLE. ONE WAY.', 0, -2, 10, { font: 'gothic' }); k2.text('11.00', 0, 10, 12, { font: 'fat', color: 'wine' }); }, { card: 1, seed: 133, scale: Math.min(3, G.ink.scale * 1.4) })); put(c, pic, lerp(hand.x + E.face * 7, pocket.x, k), lerp(hand.y - 2, pocket.y, k) - Math.sin(u * Math.PI) * 12, { turn: E.face * lerp(-0.2, -1.4, k), sx: 0.42, sy: 0.42 }); }
      else if (!U.away) { c.save(); c.translate(pocket.x, pocket.y); c.rotate(-0.16 * U.face); c.fillStyle = PAL.honey; c.strokeStyle = PAL.ink; c.lineWidth = 0.8; c.fillRect(-4, -6, 8, 6.4); c.strokeRect(-4, -6, 8, 6.4); c.restore(); }
    }
    if (s.hat > 0) { const a = r.pos(U), b = r.pos(E), u = ease.inOut(s.hat); put(c, G.people.hat('gus'), lerp(a.x, b.x, u), lerp(a.y - 76, b.y - 41, u) - Math.sin(u * Math.PI) * 22, { turn: Math.sin(u * Math.PI) * -0.5 }); }
    r.effects();
    const f = 0.97 + 0.03 * Math.sin(r.t * 0.23); glow(c, LAMP, F - 193, 120, '255,206,120', 0.62 * f); { const g = c.createLinearGradient(0, F - 190, 0, F + 10); g.addColorStop(0, `rgba(255,220,140,${0.3 * f})`); g.addColorStop(1, 'rgba(255,220,140,0.03)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.moveTo(LAMP - 10, F - 188); c.lineTo(LAMP + 10, F - 188); c.lineTo(LAMP + 112, F + 8); c.lineTo(LAMP - 112, F + 8); c.fill(); c.restore(); }
    glow(c, 1397, F - 66, 110, '255,214,130', 0.34); glow(c, 862, F - 34, 88, '255,204,120', 0.26); glow(c, 221, F - 60, 60, '255,206,140', 0.26);
  };
  /* Rain, on the glass, and the edges of the dark. */
  const HASH = new G.util.Rng(808), DROP = Array.from({ length: 160 }, () => [HASH.next(), HASH.next(), HASH.next(), HASH.next()]);
  A.rain = (r, d) => {
    const c = r.c, a = d.way.rain; if (d.way.open < 1) { c.save(); c.globalAlpha = 1 - ease.inOut(d.way.open); c.fillStyle = '#0d0a0c'; c.fillRect(0, 0, 960, 540); c.restore(); } { const g = c.createRadialGradient(480, 280, 300, 480, 290, 620); g.addColorStop(0, 'rgba(16,10,22,0)'); g.addColorStop(1, 'rgba(16,10,22,0.62)'); c.fillStyle = g; c.fillRect(0, 0, 960, 540); } if (a < 0.01) return;
    c.save(); c.lineCap = 'round'; for (let j = 0; j < 2; j++) { c.strokeStyle = j ? 'rgba(236,240,246,0.5)' : 'rgba(214,220,236,0.3)'; c.lineWidth = j ? 1.3 : 0.9; c.beginPath(); for (let i = 0, n = (r.calm ? 34 : j ? 60 : 100) * a; i < n; i++) { const D = DROP[j * 100 + i], v = (j ? 15 : 10.5) + D[2] * 4, q = D[0] * 640 + r.t * v, y = q % 640 - 60, x = (D[1] * 1040 + Math.floor(q / 640) * 397 * (0.6 + D[3])) % 1040 - 20 - y * 0.07; c.moveTo(x, y); c.lineTo(x - 1.6, y + (j ? 22 : 15)); } c.stroke(); }
    c.strokeStyle = 'rgba(236,240,246,0.5)'; c.lineWidth = 1; for (let i = 0; i < 26 * a; i++) { const D = DROP[i], q = D[0] * 22 + r.t, u = (q % 22) / 22, n = Math.floor(q / 22), x = (D[1] * 960 + n * 311.7 * (0.5 + D[2])) % 960, y = 446 + (D[3] * 88 + n * 37.7) % 88; c.globalAlpha = 1 - u; c.beginPath(); c.ellipse(x, y, 2 + u * 8, (2 + u * 8) * 0.3, 0, 0, TAU); c.stroke(); } c.restore();
  };

  /* ---- 8.2 and 8.3: two rooms ---- */
  const TOWN = [[366, 330, 40], [404, 300, 34], [436, 338, 26], [504, 288, 44], [546, 326, 34], [578, 346, 26]], SPOTS = [[376, 346], [390, 368], [376, 390], [412, 318], [425, 342], [412, 366], [425, 392], [443, 356], [451, 382], [512, 344], [532, 368], [512, 392], [554, 344], [566, 370], [586, 366]], PICKLES = { x: 520, y: 312 }, CLOCK = { x: 480, y: 246 }, STARS = [[414, 200], [556, 178], [592, 248]];
  const town = day => keep('act8/town/' + (day ? 'day' : 'night'), () => bake(330, 130, 300, 322, (k, c) => {
    const g = c.createLinearGradient(0, 130, 0, 440); if (day) { g.addColorStop(0, '#8cc0cf'); g.addColorStop(1, '#f2dcb4'); } else { g.addColorStop(0, '#3a3450'); g.addColorStop(1, '#8f7482'); } c.fillStyle = g; c.fillRect(326, 126, 310, 330);
    k.shape('M326 460V410Q400 372 480 366Q566 372 640 414V460Z', { tint: day ? 'sap' : 'plum', tone: 'b', gap: 2.6, hw: 0.8, angle: 0, w: 1.1 });
    /* the clock tower */
    k.shape(P.rect(456, 214, 48, 200), { tint: 'sand', tone: 'r', dark: 0.6, gap: 2, hw: 0.8, w: 1.5 }); k.shape('M450 216H510L480 158Z', { tint: 'teal', tone: 'r', gap: 1.8, hw: 0.8, w: 1.5 }); k.line('M480 158V146', 1.4); k.shape(P.circle(480, 146, 2.6), { tint: 'gamboge', w: 0.9 }); k.shape(P.rect(452, 212, 56, 6), { tint: 'card', w: 1.1 }); k.shape(P.rect(452, 278, 56, 5), { tint: 'card', w: 1.1 }); for (const y of [300, 330]) k.shape(P.rect(475, y, 10, 17, 4), { tint: 'prussian', w: 1 });
    TOWN.forEach(([x, y, w], i) => { const t = ['rose', 'honey', 'sky', 'straw', 'sienna', 'sand'][i]; k.shape(P.rect(x, y, w, 440 - y), { tint: t, tone: 'r', gap: 2.2, hw: 0.7, w: 1.3 }); k.shape(`M${x - 3} ${y + 1}L${x + w / 2} ${y - w * 0.46}L${x + w + 3} ${y + 1}Z`, { tint: i % 2 ? 'wine' : 'sienna', tone: 'b', gap: 1.7, hw: 0.8, w: 1.3 }); k.shape(P.rect(x + w * 0.7, y - w * 0.5, 5, 13), { tint: 'sienna', w: 0.9 }); });
    for (const [x, y] of SPOTS) k.shape(P.rect(x - 4, y - 5.4, 8, 11), { tint: 'prussian', w: 0.9 }); k.shape(P.rect(PICKLES.x - 7, PICKLES.y - 8, 14, 17), { tint: 'prussian', w: 1.1 });
    k.shape('M326 462V424H640V462Z', { tint: day ? 'slate' : 'iron', w: 1 }); k.line('M326 426H640', 1.2);
    if (!day) nightfall(c, 326, 126, 310, 330, '#5b5478', [[480, 246, 70, '#fff0cc', 1]]);
    c.save(); c.globalCompositeOperation = 'destination-in'; c.translate(480, 306); c.scale(1, 1.08); const m = c.createRadialGradient(0, 0, 60, 0, 0, 148); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.7, 'rgba(0,0,0,0.86)'); m.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = m; c.fillRect(-160, -190, 320, 380); c.restore();
  }, { card: 0, seed: 311, grain: 0.4, scale: Math.min(3, G.ink.scale * 1.4) }));
  const lit = (c, x, y, w, h, a) => { if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = '#ffe39a'; c.fillRect(x - w / 2, y - h / 2, w, h); c.strokeStyle = PAL.ink; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, y - h / 2); c.lineTo(x, y + h / 2); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.stroke(); c.restore(); glow(c, x, y, w * 1.9, '255,206,110', 0.4 * a); };
  const middle = (r, d) => {
    const c = r.c, s = d.tele, night = 1 - s.day, up = clamp(s.town / G.act8.LAMPS, 0, 1), dim = 0.12 + 0.88 * Math.max(up, s.face * 0.5) * (s.stars ? 1 : 0.4);
    c.save(); c.globalAlpha = dim; put(c, town(0), 0, 0); if (s.day > 0.01) { c.globalAlpha = s.day * 0.92; put(c, town(1), 0, 0); } c.restore();
    if (s.day > 0.02) { const u = (s.clock - G.act8.HOUR) / 1440, x = lerp(372, 588, u), y = 238 - 66 * Math.sin(Math.PI * u); c.save(); c.globalAlpha = s.day; put(c, keep('act8/sun', () => bake(-20, -20, 40, 40, k => { k.shape(P.star(0, 0, 18, 12.4, 14), { tint: 'gamboge', w: 1.2 }); k.shape(P.circle(0, 0, 10.6), { tint: 'straw', w: 1.1 }); }, { card: 0, seed: 312 })), x, y, { turn: r.t * 0.01 }); c.restore(); }
    STARS.forEach(([x, y], i) => { const on = i < s.stars ? night : 0; if (on > 0) { put(c, keep('act8/star', () => bake(-12, -12, 24, 24, k => k.shape(P.star(0, 0, 9.6, 3.6, 5), { tint: 'straw', w: 1.1 }), { card: 0, seed: 313 })), x, y, { alpha: on, sx: 0.9, sy: 0.9, turn: Math.sin(r.t * 0.03 + i * 2) * 0.16 }); glow(c, x, y, 24, '255,226,150', on * (0.3 + 0.1 * Math.sin(r.t * 0.09 + i * 2.2))); } });
    SPOTS.forEach(([x, y], i) => { if (((i * 7) % SPOTS.length) < s.town) lit(c, x, y, 8, 11, night); }); lit(c, PICKLES.x, PICKLES.y, 14, 17, Math.max(s.third, 0)); if (s.third > 0.4) { c.save(); c.globalAlpha = s.third; c.fillStyle = PAL.umber; c.beginPath(); c.arc(PICKLES.x, PICKLES.y + 1.4, 3.3, 0, TAU); c.arc(PICKLES.x, PICKLES.y - 3.4, 1.9, 0, TAU); c.fill(); c.fillRect(PICKLES.x - 4.6, PICKLES.y + 4, 9.2, 4.4); c.restore(); }
    /* the clock: every minute of it */
    { const { x, y } = CLOCK, m = s.clock, a = 0.25 + 0.75 * s.face; c.save(); c.globalAlpha = a; c.fillStyle = s.face ? '#fff2c8' : PAL.slate; c.strokeStyle = PAL.ink; c.lineWidth = 1.7; c.beginPath(); c.arc(x, y, 20, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 1.1; for (let i = 0; i < 12; i++) { const q = (i / 12) * TAU, n = i % 3 ? 16.4 : 14.4; c.beginPath(); c.moveTo(x + Math.cos(q) * n, y + Math.sin(q) * n); c.lineTo(x + Math.cos(q) * 18, y + Math.sin(q) * 18); c.stroke(); }
      c.lineCap = 'round'; for (const [turn, len, w] of [[m / 720, 9.6, 2.8], [m / 60, 15, 1.7]]) { const q = turn * TAU - Math.PI / 2; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(q) * len, y + Math.sin(q) * len); c.stroke(); } c.restore(); if (s.face) glow(c, x, y, 58, '255,232,170', 0.24 * night); }
  };

  const ZOOM = 2.75, FEET = 500;
  const at = (p, h) => ({ x: p.cx + (h.x - p.cx) * ZOOM, y: FEET + (h.y - p.feet) * ZOOM });
  const receiver = (r, who, p, s) => {
    const u = ease.inOut(clamp(s.up[who], 0, 1)), q = G.PHONES[who], h = at(p, r.pup[who].hand({ cx: p.cx, feet: p.feet, face: p.face })), shake = s.ring[who] ? Math.sin(r.t * 2.6) * 0.05 * s.ring[who] : 0;
    return { x: lerp(q.x, h.x + p.face * 3, u) + shake * 60, y: lerp(q.y - 45, h.y + 17, u) - Math.abs(shake) * 90, turn: p.face * 1.32 * u + shake, k: lerp(1, 0.62, u) };
  };
  A.windows = (r, d, dt) => {
    const c = r.c, w = d.world, s = d.tele; if (!s) return; const j = r.shake || 0; c.save(); if (j) c.translate(Math.sin(r.t * 2.1) * j * 0.6, Math.cos(r.t * 2.7) * j * 0.6);
    const town_ = s.town / G.act8.LAMPS; middle(r, d); G.art0.wire(r, 0.42 * (0.3 + 0.7 * town_)); if (d.tour) A.tour(r, d);
    for (const who of WHO) {
      const p = w[who], q = G.PHONES[who], on = clamp(s.lit[who], 0, 1), h = receiver(r, who, p, s), end = who === 'edie' ? 1 : -1;
      G.art0.corner(r, who, q.x, q.y, { up: s.up[who] > 0.02 ? 1 : 0, lit: on, dim: 0.5 + 0.2 * town_, shake: s.ring[who], held: true, ear: { x: h.x + end * 40 * (1 - h.k) * Math.cos(h.turn), y: h.y + end * 40 * (1 - h.k) * Math.sin(h.turn), turn: h.turn } });
      G.people.close(2.5, () => { c.save(); c.translate(p.cx, FEET); c.scale(ZOOM, ZOOM); c.translate(-p.cx, -p.feet); r.person(p, dt); c.restore(); });
      c.save(); c.translate(h.x, h.y); c.scale(h.k, h.k); G.art0.receiver(r, who, 0, 0, h.turn); c.restore();
      /* the dark, on that side of the picture */
      const a = (1 - on) * lerp(0.95, 0.5, town_), x0 = who === 'edie' ? 0 : 960, g = c.createLinearGradient(x0, 0, who === 'edie' ? 440 : 520, 0); g.addColorStop(0, `rgba(13,10,16,${a})`); g.addColorStop(lerp(0.97, 0.72, town_), `rgba(13,10,16,${a})`); g.addColorStop(1, 'rgba(13,10,16,0)'); c.fillStyle = g; c.fillRect(who === 'edie' ? 0 : 520, 0, 440, 540);
    }
    if (s.light) {
      const { by, at: u, back } = s.light, to = by === 'edie' ? 'gus' : 'edie', go = (who, v) => { const p = v <= 1 ? G.art0.along(who, v) : G.art0.along(who === 'edie' ? 'gus' : 'edie', 2 - v); G.art0.spark(r, who, p.x, p.y, 1); };
      for (let i = 5; i > 0; i--) { const v = u - i * 0.03; if (v > 0) { const p = v <= 1 ? G.art0.along(by, v) : G.art0.along(to, 2 - v); G.art0.spark(r, by, p.x, p.y, 0.32 - i * 0.05); } } go(by, u); if (back > 0) go(to, back);
    }
    if (s.card > 0) cards(r, d); c.restore();
  };

  /* ---- the poster, and the two dials on it ---- */
  const SHADE = { edie: 'honey', gus: 'teal' }, W = 208, H = 280, PY = 208;
  const paper = () => keep('act8/tour', () => bake(-W / 2 - 4, -H / 2 - 4, W + 8, H + 8, k => {
    k.shape(P.rect(-W / 2, -H / 2, W, H), { tint: 'card', w: 1.8, blots: 6 }); k.line(P.rect(-W / 2 + 6, -H / 2 + 6, W - 12, H - 12), 1.4, { even: true }); k.line(P.rect(-W / 2 + 9.5, -H / 2 + 9.5, W - 19, H - 19), 0.7, { even: true });
    for (const [q, t] of [[-36, 'gamboge'], [36, 'teal']]) k.shape(P.oval(q, -92, 27, 31), { tint: t, tone: 'round', gap: 1.9, hw: 0.7, w: 1.5 }); k.text('&', 0, -84, 24, { font: 'fat', color: 'crimson' });
    k.text('TUCK &', 0, -34, 27, { font: 'display' }); k.text('BOLSTER', 0, -10, 25, { font: 'display', sx: 0.98 });
  }, { card: 0, seed: 321, grain: 0.5, scale: Math.min(3, G.ink.scale * 1.4) }));
  A.tour = (r, d) => {
    const c = r.c, q = d.tour, x = 480; if (q.roll <= 0) return; const len = H * ease.out(q.roll), top = PY - H / 2;
    c.save(); c.beginPath(); c.rect(x - W / 2 - 6, top - 6, W + 12, len + 6); c.clip(); c.translate(x, PY); put(c, paper(), 0, 0);
    for (const [who, hx, to] of [['edie', -37, 0.5], ['gus', 34, -0.5]]) G.people.portrait(c, who, 'glad', hx, -76, 1.25, [to, 0.1]);
    const n = q.towns, one = n === 1;
    if (n === null) {
      for (const who of WHO) {
        const cx = who === 'edie' ? -48 : 48, v = q.show[who], i = Math.floor(v), f = v - i, cy = 35; c.save(); c.beginPath(); c.rect(cx - 41, cy - 26, 82, 52); c.fillStyle = PAL.shade; c.fill(); c.save(); c.clip();
        for (const [m, dy] of [[i, f], [i + 1, f - 1], [i - 1, f + 1]]) if (m >= 0 && m <= 40) G.props.word(c, String(m), cx, cy + 15 + dy * 50, 43, 76, SHADE[who]);
        const g = c.createLinearGradient(0, cy - 26, 0, cy + 26); g.addColorStop(0, 'rgba(27,20,16,0.55)'); g.addColorStop(0.28, 'rgba(27,20,16,0)'); g.addColorStop(0.72, 'rgba(27,20,16,0)'); g.addColorStop(1, 'rgba(27,20,16,0.55)'); c.fillStyle = g; c.fillRect(cx - 41, cy - 26, 82, 52); c.restore(); c.lineWidth = 2.2; c.strokeStyle = q.held[who] ? PAL[SHADE[who]] : PAL.ink; c.strokeRect(cx - 41, cy - 26, 82, 52); c.restore();
      }
      G.props.word(c, 'TOWNS', 0, 90, 25, 180, 'shade');
    } else {
      const u = ease.inOut(clamp(q.ink * 1.6, 0, 1)), press = q.ink > 0.6 ? 1 + 0.12 * (1 - (q.ink - 0.6) / 0.4) : 1;
      if (u < 1) for (const who of WHO) G.props.word(c, String(n), (who === 'edie' ? -48 : 48) * (1 - u), 50, 43, 76, SHADE[who]);
      else { c.save(); c.scale(press, press); if (n) { G.props.word(c, String(n), 0, 56, 60, 170, 'crimson'); G.props.word(c, one ? 'TOWN' : 'TOWNS', 0, 90, 25, 180); } else { G.props.word(c, 'AT HOME.', 0, 44, 33, 180, 'crimson'); G.props.word(c, 'WEDNESDAYS', 0, 78, 23, 180); } c.restore(); }
    }
    if (q.taxi) { c.save(); c.translate(0, 116); c.rotate(-0.035); G.props.word(c, 'BY TAXI', 0, 9, 30, 180, 'crimson'); c.restore(); }
    c.restore();
    if (q.roll < 1) put(c, keep('act8/roll', () => bake(-W / 2 - 6, -9, W + 12, 18, k => { k.shape(P.rect(-W / 2 - 3, -7, W + 6, 14, 3), { tint: 'shade', tone: 'b', gap: 1.7, hw: 0.8, w: 1.5 }); }, { card: 0, seed: 322 })), x, top + len);
  };

  /* ---- one card each, and it is the same card ---- */
  const moon = () => keep('act8/moon', () => bake(-20, -30, 40, 44, k => { k.shape(P.rect(-20, -30, 40, 44), { tint: 'plum', tone: 'b', gap: 2, hw: 0.8, w: 0 }); k.shape(P.poly(...bow(-3, -9, 14.6, 0.953, TAU - 0.953, 24), ...bow(5.4, -9, 11.9, TAU - 1.566, 1.566, 18)), { tint: 'straw', tone: 'b', gap: 1.6, hw: 0.7, w: 1.3 }); k.line('M-13.4 -11Q-11.6 -9.4 -9.8 -11', 1.1); k.line('M-13 -4.6Q-10.6 -1.6 -7.4 -3.4', 1.1); for (const [x, y, q] of [[13, -21, 3.4], [11, -8, 2.4], [15, 4, 2.8]]) k.shape(P.star(x, y, q, q * 0.4, 5), { tint: 'card', w: 0.6 }); }, { card: 0, seed: 323, scale: Math.min(3, G.ink.scale * 1.6) }));
  G.CARDART = G.CARDART || {}; G.CARDART['A NIGHT'] = (r, mate, c) => put(c, moon(), 0, 0);
  const CARD = { edie: { x: 408, y: 404 }, gus: { x: 552, y: 404 } };
  const cards = (r, d) => {
    const c = r.c, s = d.tele, up = ease.back(clamp(s.card, 0, 1)), off = clamp(s.lit.edie + s.lit.gus, 0, 1);
    for (const who of WHO) { const q = CARD[who]; c.save(); c.globalAlpha = off; G.props.cardFace(r, 'A NIGHT', who, q.x, lerp(640, q.y, up), 1.72); c.restore(); }
    const tag = (x, y, size, color, a) => { c.save(); c.globalAlpha = a; c.font = G.font(size, 'fat'); c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = size * 0.24; c.strokeStyle = PAL.ink; c.strokeText('A NIGHT', x, y); c.fillStyle = col(color); c.fillText('A NIGHT', x, y); c.restore(); };
    const j = ease.inOut(s.join), fade = clamp(s.stars / 3, 0, 1);
    for (const who of WHO) { const k = s.word[who]; if (k <= 0 || j >= 1) continue; const q = CARD[who], u = ease.out(k), end = who === 'edie' ? -1 : 1; tag(lerp(lerp(q.x, 480 + end * 104, u), 480, j), lerp(q.y + 32, 140, u) - Math.sin(u * Math.PI) * 10, lerp(15, 25, u) + j * 11, who === 'edie' ? 'gamboge' : 'teal', clamp(k * 6, 0, 1)); }
    if (j >= 1) { glow(c, 480, 128, 150, '255,226,150', 0.32 * fade); tag(480, 140, 36, 'card', fade); }
  };

  /* ---- in front: the captions, and a glove ---- */
  const finger = () => keep('act8/finger', () => bake(-20, -62, 40, 116, k => {
    k.shape('M-9 50V14Q-15 9 -14 -2Q-13.6 -10 -7.6 -11L-6.4 -50Q-5.8 -56.4 -1 -56.4Q4 -56.4 4 -50L3.6 -13Q9 -15 11 -9Q15 -10 15.4 -3Q15 8 9.6 14V50Z', { tint: 'card', tone: 'r', dark: 0.6, gap: 1.7, hw: 0.7, w: 1.5 }); k.line('M3.6 -12Q3.4 -4 -2 -2M10.6 -9Q10.8 -2 6 1M-13.6 -1Q-6 -6 -3 2', 1.1); k.shape('M-10 16H10.6V23H-10Z', { tint: 'crimson', w: 1.1 }); k.shape(P.circle(0, 19.5, 1.5), { tint: 'straw', w: 0.6 });
  }, { card: 1.5, seed: 331, scale: Math.min(3, G.ink.scale * 1.4) }));
  A.front = (r, d) => {
    const c = r.c, s = d.tele; if (!s) return;
    if (s.capA > 0.01) { const o = G.props.layout(c, s.say, 27, 640); c.save(); c.globalAlpha = s.capA; G.props.setText(c, o, 480, 92 - o.h / 2, 'card'); c.restore(); }
    if (s.glove) {
      const t = s.glove.t, side = s.glove.at === 'edie' ? -1 : 1, up = Math.min(ease.back(clamp(t / 18, 0, 1)), 1 - ease.in(clamp((t - 250) / 18, 0, 1))), over = ease.inOut(clamp((t - 34) / 16, 0, 1)) - ease.inOut(clamp((t - 128) / 18, 0, 1)), poke = over > 0.9 ? Math.max(0, Math.sin(t * 0.22)) * 9 : 0, hush = clamp((t - 150) / 14, 0, 1) * clamp((248 - t) / 10, 0, 1);
      c.save(); c.translate(480 + side * over * 26, 566 - up * 92); c.rotate(side * over * 1.18); put(c, finger(), 0, 18 - poke, { sx: 1.25, sy: 1.25 }); c.restore();
      if (hush > 0) { c.save(); c.globalAlpha = hush; c.font = G.font(22, 'text', 'italic'); c.fillStyle = PAL.card; c.textAlign = 'left'; c.fillText('Shh.', 506, 440); c.restore(); }
    }
  };

  /* ---- 8.4: the bill ----
     It hangs high enough for the two of them to stand in front of it. */
  const line = (c, l, w, y, a, b) => {
    c.font = G.font(14.6, 'gothic'); c.textAlign = 'left'; c.fillStyle = PAL.crimson; const right = l + w, wa = c.measureText(a).width; c.fillText(a, l, y);
    c.font = G.font(17, 'text'); let wb = c.measureText(b).width; const k = Math.min(1, (w - wa - 24) / wb); wb *= k; c.save(); c.translate(right, y); c.scale(k, 1); c.textAlign = 'right'; c.fillStyle = PAL.ink; c.fillText(b, 0, 0); c.restore();
    c.fillStyle = PAL.sand; for (let x = l + wa + 9; x < right - wb - 7; x += 6.4) { c.beginPath(); c.arc(x, y - 3.4, 0.95, 0, TAU); c.fill(); }
  };
  const small = (c, y, text, size, color, font, style) => G.props.fitText(c, text, 480, y, size, font || 'text', 510, color || 'ink', style);
  const NAME = { hatman: 'a man still thinking', landlady: 'Mrs Pickles', mother: 'somebody’s mother', nine: 'Table Nine', teacher: 'the music teacher' };
  const list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  A.pages = d => {
    const m = d.memo, w = d.world.stats, say = n => (n < 41 ? G.act8.spell(n).toLowerCase() : String(n)), times = n => (n ? G.times(n) : 'not once'), rang = m.rang || 'edie', name = who => (who === 'edie' ? d.names.gus || 'EDIE' : d.names.edie || 'GUS'), looked = m.looked === 'both' ? 'both of you' : m.looked ? name(m.looked) : 'nobody. It was raining';
    const towns = m.towns === undefined || m.towns === null ? 'still to be settled' : m.towns ? `${say(m.towns)}, by taxi` : 'at home, Wednesdays';
    return [
      { rows: [['THE FUNNY ONE', 'Edie Tuck'], ['THE FUNNY ONE', 'Gus Bolster'], ['WITH THE FLYING', m.word || 'Something'], ['HOUSE RULE', `${name(rang)} ${/^YOU$/i.test(name(rang)) ? 'RING' : 'RINGS'}.`]], front: m.regulars && m.regulars.length ? list(m.regulars.map(k => NAME[k] || k)) + '.' : 'nobody in particular, but they stayed to the end.' },
      { rows: [['GUS DROPPED EDIE', times(w.falls.edie)], ['EDIE DROPPED GUS', times(w.falls.gus)], ['SOMEBODY BOWED OVER IT', times(w.covers.edie + w.covers.gus)], ['BOTH SPOKE AT ONCE', times(w.beeps)], ['PERFECT PAUSES', w.gags ? `${say(w.perfect || 0)} of ${say(w.gags)}` : 'none needed'], ['WORDS HELD UP', say(w.calls.edie + w.calls.gus)], ['NIGHTS IT TOOK', say(m.nights || 1)], ['TOWNS', towns], ['LOOKED BACK FIRST', looked], ['LONGEST WORD HELD', `${say(Math.max(2, Math.round((w.longest || 0) / 60)))} seconds`]] },
    ];
  };
  A.bill = (r, d, dt) => {
    const c = r.c, w = d.world, s = d.last; if (!s) return; const wide = 576, h = 306, y0 = 70 - (1 - ease.inOut(s.drop)) * (h + 60), at_ = y => y0 + y;
    c.save(); c.beginPath(); c.rect(S.x, S.y + 26, S.w, S.floor + 10 - S.y); c.clip();
    if (s.drop > 0) {
      const g = A.pages(d)[s.page]; G.props.page(r, 480, y0 + h / 2, wide, h); c.textBaseline = 'alphabetic';
      if (!s.page) {
        small(c, at_(38), 'THIS WAS', 15, 'crimson', 'gothic'); G.props.fitText(c, 'CALL ME A TAXI', 480, at_(74), 35, 'display', 500, 'ink'); G.props.diamonds(c, 480, at_(92), 5, 15);
        g.rows.forEach((n, i) => line(c, 284, 392, at_(120 + i * 23.5), n[0], n[1])); small(c, at_(220), 'IN THE FRONT ROW', 14.6, 'crimson', 'gothic'); const o = G.props.layout(c, g.front, 16.5, 500); G.props.setText(c, o, 480, at_(225), 'ink');
        small(c, at_(282), 'Booked by MISS CUE, who has found her place.', 17.5, 'ink', 'text', 'italic');
      } else {
        G.props.fitText(c, 'THE NUMBERS', 480, at_(48), 26, 'display', 390, 'ink'); G.props.diamonds(c, 480, at_(64), 5, 15); g.rows.forEach((n, i) => line(c, i < 5 ? 218 : 490, 252, at_(93 + (i % 5) * 24), n[0], n[1]));
        G.props.rule(c, 480, at_(211), 500, 1.6); small(c, at_(236), 'If two people are cut off, which of them should ring back? David Lewis asked it in CONVENTION, in 1969.', 15, 'ink', 'text', 'italic'); small(c, at_(257), 'Set in Vast Shadow, Ultra, IM Fell English and League Gothic.', 15, 'ink', 'text', 'italic'); small(c, at_(278), 'The words, the pictures, the music and the program were made by an AI.', 15, 'ink', 'text', 'italic');
      }
    }
    c.restore();
    for (const p of w.players) { p.unseen = false; r.person(p, dt); p.unseen = true; }
  };

  /* ---- 8.5: a long way off ---- */
  A.late = (r, d) => {
    const c = r.c, s = d.late; if (!s || !s.on) return; const x = 716, y = 316;
    c.save(); c.globalAlpha = 0.5; c.fillStyle = '#1d1620'; c.beginPath(); c.moveTo(640, 352); c.lineTo(640, 322); c.lineTo(660, 306); c.lineTo(680, 322); c.lineTo(698, 322); c.lineTo(698, 306); c.lineTo(716, 290); c.lineTo(734, 306); c.lineTo(734, 330); c.lineTo(752, 330); c.lineTo(768, 316); c.lineTo(786, 330); c.lineTo(786, 352); c.fill(); c.restore();
    lit(c, x, y, 9, 12, 1); glow(c, x, y, 60, '255,196,100', 0.24);
  };
})(globalThis.G = globalThis.G || {});
