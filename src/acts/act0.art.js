/* act0.art.js: the two telephones, their lamps, and the wire between them. */
(function (G) {
  'use strict';
  const { P, PAL } = G, { keep, bake, put } = G.ink, { clamp, lerp, ease } = G.util;
  const A = G.art0 = {}, TINT = { edie: 'gamboge', gus: 'teal' }, WARM = { edie: '255,184,66', gus: '64,196,190' };

  const base = who => keep('phone/base/' + who, () => bake(-50, -54, 100, 60, k => {
    k.shape('M-38 0Q-47 -2 -45 -11L-29 -37Q-26 -43 -19 -43H19Q26 -43 29 -37L45 -11Q47 -2 38 0Z', { tint: TINT[who], tone: 'br', gap: 1.8, hw: 1, w: 1.8 });
    for (const q of [-1, 1]) k.shape(`M${q * 13} -43L${q * 15} -52L${q * 21} -52L${q * 23} -43Z`, { tint: TINT[who], tone: 'b', gap: 1.5, hw: 0.8, w: 1.4 });
    k.shape(P.circle(0, -20, 16.5), { tint: 'card', w: 1.5 }); k.shape(P.circle(0, -20, 6), { tint: 'straw', w: 1 });
    for (let i = 0; i < 10; i++) { const a = -0.4 + i * 0.52; k.shape(P.circle(Math.cos(a) * 11.4, -20 + Math.sin(a) * 11.4, 2.3), { tint: 'shade', w: 0.8, wob: 0.1 }); }
    k.line('M12 -7L17 -5', 1.4);
  }, { card: 1.5, seed: 101 }));
  const receiver = who => keep('phone/receiver/' + who, () => bake(-54, -24, 108, 30, k => k.shape('M-50 -2Q-55 -17 -43 -20H-30Q-24 -19 -22 -13Q0 -20 22 -13Q24 -19 30 -20H43Q55 -17 50 -2Q40 4 28 0Q26 -7 19 -7.4Q0 -13 -19 -7.4Q-26 -7 -28 0Q-40 4 -50 -2Z', { tint: TINT[who], tone: 'b', gap: 1.8, hw: 1, w: 1.8 }), { card: 1.5, seed: 102 }));
  const table = () => keep('phone/table', () => bake(-112, -4, 224, 150, k => {
    k.shape('M-9 10Q-6 60 -10 104Q-30 116 -46 134H-34Q-14 122 0 122Q14 122 34 134H46Q30 116 10 104Q6 60 9 10Z', { tint: 'umber', tone: 'column', gap: 2, hw: 0.9, w: 1.5 });
    k.shape('M-106 0H106Q104 8 94 12H-94Q-104 8 -106 0Z', { tint: 'sienna', tone: 'b', gap: 1.8, hw: 0.9, w: 1.5 });
    for (let i = -5; i <= 5; i++) k.shape(`M${i * 15 - 7.5} 3Q${i * 15} 20 ${i * 15 + 7.5} 3Z`, { tint: 'card', w: 0.9 });
  }, { card: 1.2, seed: 103 }));
  const lamp = who => keep('phone/lamp/' + who, () => bake(-36, -112, 72, 116, k => {
    k.shape('M-15 0Q-17 -8 -6 -11Q-3 -14 -3.4 -26Q-9 -34 -3 -42L-2.4 -62H2.4L3 -42Q9 -34 3.4 -26Q3 -14 6 -11Q17 -8 15 0Z', { tint: 'honey', tone: 'column', gap: 1.6, hw: 0.8, w: 1.4 });
    k.shape('M-15 -106H15L32 -60Q0 -54 -32 -60Z', { tint: TINT[who], tone: 'column', gap: 2, hw: 0.8, angle: 0.25, w: 1.6 });
    for (const x of [-9, -3, 3, 9]) k.line(`M${x} -105L${x * 2.1} -58`, 0.8);
    for (let i = -5; i <= 5; i++) k.line(`M${i * 5.6} ${-58 + Math.abs(i) * -0.35}V${-52 + Math.abs(i) * -0.35}`, 1.6, { color: 'straw' });
  }, { card: 1.5, seed: 104 }));
  /* a patch of papered wall, as much as one lamp can show */
  const wall = who => keep('phone/wall/' + who, () => bake(-190, -190, 380, 380, (k, c) => {
    k.shape(P.rect(-190, -190, 380, 380), { tint: who === 'edie' ? 'honey' : 'prussian', w: 0, blots: 10 });
    for (let x = -186; x < 190; x += 26) { k.line(`M${x} -190V190`, 1, { even: true, alpha: 0.6 }); k.line(`M${x + 4} -190V190`, 0.6, { even: true, alpha: 0.5 }); for (let y = -180; y < 190; y += 34) k.at(x + 15, y + ((x + 186) / 26 % 2) * 17, () => { k.solid(P.star(0, 0, 5, 2, 6), who === 'edie' ? 'straw' : 'teal', 0.8); k.solid('M-1 5Q-6 10 -1 14Q4 10 -1 5Z', who === 'edie' ? 'gamboge' : 'sky', 0.5); }); }
    c.save(); c.globalCompositeOperation = 'destination-in'; const g = c.createRadialGradient(0, 0, 10, 0, 0, 188); g.addColorStop(0, 'rgba(0,0,0,0.95)'); g.addColorStop(0.45, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-190, -190, 380, 380); c.restore();
  }, { card: 0, seed: 105, grain: 0.4 }));

  A.receiver = (r, who, x, y, turn) => put(r.c, receiver(who), x, y, { turn });
  /* One telephone corner. up: 0 on the hook, 1 lifted. lit: 0 to 1. shake: ringing. ear: where the receiver goes, if somebody is holding it. */
  A.corner = (r, who, x, y, o) => {
    const c = r.c, s = who === 'edie' ? 1 : -1, lx = x - s * 74, lit = o.lit * (0.965 + 0.035 * Math.sin(r.t * 0.31 + x)), a = lerp(o.dim === undefined ? 0.3 : o.dim, 1, clamp(o.lit * 1.2, 0, 1));
    if (o.wall !== false && lit > 0.01) put(c, wall(who), lx, y - 74, { alpha: lit });
    if (lit > 0.01) { const g = c.createRadialGradient(lx, y - 78, 4, lx, y - 78, 170); g.addColorStop(0, `rgba(${WARM[who]},${0.42 * lit})`); g.addColorStop(1, `rgba(${WARM[who]},0)`); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(lx - 170, y - 250, 340, 340); c.restore(); }
    c.save(); c.globalAlpha = a;
    if (o.table !== false) put(c, table(), x - s * 30, y);
    put(c, lamp(who), lx, y + 1);
    const q = o.shake ? Math.sin(r.t * 2.6) * 0.035 * o.shake : 0; put(c, base(who), x, y + 1, { turn: q * 0.5 });
    const u = ease.back(clamp(o.up, 0, 1)), to = o.ear || { x: x + s * 26, y: y - 93, turn: s * -0.62 }, rx = lerp(x, to.x, u) + q * 60, ry = lerp(y - 45, to.y, u) - Math.abs(q) * 90, a1 = to.turn * u + q;
    if (u > 0.05) { const hx = rx - s * 40 * Math.cos(a1), hy = ry - s * 40 * Math.sin(a1) - 2; c.lineWidth = 2.4; c.strokeStyle = PAL.ink; c.beginPath(); c.moveTo(x - s * 40, y - 8); for (let i = 1; i <= 26; i++) { const t = i / 26; c.lineTo(lerp(x - s * 40, hx, t) + Math.sin(i * 1.9) * 3.4, lerp(y - 8, hy, t) + Math.sin(t * Math.PI) * 14 + Math.cos(i * 1.9) * 2.6); } c.stroke(); }
    if (!o.held) A.receiver(r, who, rx, ry, a1);
    c.restore();
  };
  /* The line between them, and a point on it: u is 0 at `who`'s end and 1 in the middle. */
  A.along = (who, u) => { const s = who === 'edie' ? 1 : -1, q = G.PHONES[who], x0 = q.x + s * 34, y0 = q.y + 2, x1 = q.x + s * 104, y1 = 458, x2 = 480, y2 = 458, v = 1 - u; return { x: v * v * x0 + 2 * v * u * x1 + u * u * x2, y: v * v * y0 + 2 * v * u * y1 + u * u * y2 }; };
  A.wire = (r, alpha) => { const c = r.c; c.save(); c.globalAlpha = alpha; c.strokeStyle = PAL.sand; c.lineWidth = 1.5; for (const who of ['edie', 'gus']) { c.beginPath(); for (let i = 0; i <= 30; i++) { const p = A.along(who, i / 30); if (i) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); } c.stroke(); } c.restore(); };
  A.spark = (r, who, x, y, k) => { const c = r.c, g = c.createRadialGradient(x, y, 0, x, y, 26 * k); g.addColorStop(0, `rgba(255,250,232,${k})`); g.addColorStop(0.25, `rgba(${WARM[who]},${0.8 * k})`); g.addColorStop(1, `rgba(${WARM[who]},0)`); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - 30, y - 30, 60, 60); c.restore(); };

  const title = () => keep('act0/title', () => bake(80, 34, 800, 84, k => { k.text('CALL ME A TAXI', 483, 100, 62, { font: 'display', color: 'crimson' }); k.text('CALL ME A TAXI', 480, 97, 62, { font: 'display', color: 'card' }); }, { card: 0, grain: 0.2, seed: 106 }));
  A.masthead = (r, a, sub) => { const c = r.c; c.save(); c.globalAlpha = a; put(c, title(), 0, 0); c.font = G.font(21, 'text', 'italic'); c.textAlign = 'center'; c.fillStyle = PAL.straw; c.fillText(sub, 480, 136); c.restore(); };

  A.title = (r, d) => {
    const c = r.c, s = d.title; if (!s) return; const blink = 0.5 + 0.5 * Math.sin(s.t * 0.09);
    A.wire(r, 0.42);
    for (const who of ['edie', 'gus']) A.corner(r, who, G.PHONES[who].x, G.PHONES[who].y, { up: s.up[who], lit: s.up[who] });
    A.masthead(r, 1, 'A comedy for two people');
    if (s.ask > 0) { c.save(); c.globalAlpha = s.ask; c.textAlign = 'center'; c.fillStyle = PAL.card; c.font = G.font(27, 'fat'); c.fillText('WHICH OF YOU', 480, 262); c.fillText('IS THE FUNNY ONE?', 480, 296); c.restore(); }
    for (const who of ['edie', 'gus']) if (s.ask > 0) { const seat = who === 'edie' ? 0 : 1, q = G.PHONES[who], on = s.up[who] > 0; c.save(); c.globalAlpha = s.ask * (on ? 0.45 : 1); G.props.keycap(r, q.x, 424, G.input.label(seat, 'C'), { size: 17, lit: !on, down: d.held(who, G.BTN.C) }); c.font = G.font(17, 'text', 'italic'); c.textAlign = 'center'; c.fillStyle = PAL.shade; c.fillText(seat ? 'the other one' : 'one of you', q.x, 463); c.restore(); }
    if (s.cross >= 0 && s.cross < 1) for (const who of ['edie', 'gus']) { const p = A.along(who, s.cross); A.spark(r, who, p.x, p.y, 1); }
    if (s.cross >= 1 && !s.line && !s.pick) A.spark(r, 'edie', 480, 458, 0.4 + 0.3 * blink);
    if (s.line) { const o = G.props.layout(c, s.line, 25, 310); c.save(); c.globalAlpha = clamp(s.lineT / 14, 0, 1); G.props.setText(c, o, 480, 286 - o.h / 2, 'card'); c.restore(); }
    if (s.pick) {
      c.save(); c.textAlign = 'center';
      ['GO ON', 'FROM THE TOP'].forEach((t, i) => { const x = 480 + (i ? 82 : -82), on = s.pick.at === i, w = 154, h = 74, y = 280; c.globalAlpha = on ? 1 : 0.5; c.fillStyle = on ? PAL.card : PAL.shade; c.fillRect(x - w / 2, y - h / 2, w, h); c.lineWidth = on ? 3 : 1.4; c.strokeStyle = on ? PAL.gamboge : PAL.ink; c.strokeRect(x - w / 2, y - h / 2, w, h); c.fillStyle = PAL.ink; c.font = G.font(i ? 14.5 : 19, 'fat'); c.fillText(t, x, y - 4); c.font = G.font(14.5, 'text', 'italic'); G.props.fitText(c, i ? 'Forget everything.' : s.pick.from, x, y + 19, 14.5, 'text', w - 14, 'ink', 'italic'); });
      c.globalAlpha = 1; G.props.keycap(r, 376, 342, G.input.label(0, 'L'), { size: 13 }); G.props.keycap(r, 584, 342, G.input.label(0, 'R'), { size: 13 }); G.props.keycap(r, 480, 342, G.input.label(0, 'C'), { size: 14, lit: true }); c.restore();
    }
    c.save(); c.font = G.font(17.5, 'text', 'italic'); c.textAlign = 'center'; c.fillStyle = PAL.sand; c.globalAlpha = 0.9; c.fillText('If you are one person, go and get another.', 480, 512); c.restore();
  };
})(globalThis.G = globalThis.G || {});
