/* act7.art.js: an empty theatre in ink and card, a bridge made of what they never said, and the paint coming off a word. */
(function (G) {
  'use strict';
  const { P, PAL, STAGE: S } = G, { keep, bake, put } = G.ink, { clamp, lerp, ease, approach, TAU } = G.util, X = G.scenery, F = S.floor;
  const A = G.art7 = {}, { TALK, LINE } = G.act7;

  /* ---- the back wall, which nobody has ever paid to see ---- */
  function wall(k, y0) {
    k.shape(P.rect(S.x - 6, S.y - 6, S.w + 12, y0 - S.y + 6), { tint: 'pearl', w: 0 });
    for (let y = S.y + 6, q = 0; y < y0; y += 11, q++) { k.line(`M${S.x} ${y}H${S.r}`, 0.55, { alpha: 0.5, even: true }); for (let x = S.x + (q % 2) * 13; x < S.r; x += 26) if (k.rng.next() < 0.62) k.line(`M${x} ${y - 11}V${y}`, 0.55, { alpha: 0.55, even: true }); if (k.rng.next() < 0.9) for (let i = 0; i < 3; i++) { const x = S.x + Math.floor(k.rng.range(0, 29)) * 26 + (q % 2) * 13; k.shape(P.rect(x + 1, y - 10, 24, 9), { tint: 'shade', tone: 'even', gap: 2, hw: 0.6, w: 0.7 }); } }
    /* a window too high to see out of */
    k.shape(P.rect(498, 74, 74, 86), { tint: 'card', w: 1.6 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) k.shape(P.rect(503 + i * 22.4, 79 + j * 26.4, 19, 23), { tint: 'slate', tone: 'even', gap: 1.8, hw: 0.9, cross: j === 2, w: 0.9 }); k.shape(P.circle(544, 98, 7), { tint: 'card', w: 0.9 }); k.shape(P.rect(492, 160, 86, 7), { tint: 'card', tone: 'b', gap: 1.5, hw: 0.7, w: 1.2 });
    /* ropes, made off to a rail, with sandbags */
    for (let i = 0; i < 9; i++) { const x = 116 + i * 12.6; k.line(`M${x} ${S.y}V${y0 - 178}`, 1.5); k.line(`M${x - 3} ${y0 - 170}Q${x - 6} ${y0 - 150 - (i % 3) * 5} ${x} ${y0 - 138 - (i % 3) * 5}Q${x + 6} ${y0 - 150 - (i % 3) * 5} ${x + 2} ${y0 - 170}`, 1.2); }
    k.shape(P.rect(106, y0 - 180, 122, 9), { tint: 'umber', tone: 'b', gap: 1.5, hw: 0.8, w: 1.3 });
    for (const [x, y] of [[141, 120], [166, 92], [204, 138]]) k.shape(`M${x - 9} ${y}Q${x - 12} ${y + 24} ${x - 7} ${y + 27}H${x + 7}Q${x + 12} ${y + 24} ${x + 9} ${y}L${x + 3} ${y - 6}H${x - 3}Z`, { tint: 'sand', tone: 'r', gap: 1.7, hw: 0.9, w: 1.3 });
    /* a ladder to nowhere in particular, and a radiator */
    k.line(`M404 ${y0}L436 86M432 ${y0}L464 86`, 3.2); for (let i = 1; i < 15; i++) { const y = lerp(y0, 86, i / 15), x = lerp(404, 436, i / 15); k.line(`M${x} ${y}H${x + 28}`, 2); }
    for (let i = 0; i < 9; i++) k.shape(P.rect(536 + i * 9.4, y0 - 54, 8, 46, 3), { tint: 'pearl', tone: 'r', gap: 1.4, hw: 0.8, w: 1.1 }); k.line(`M530 ${y0 - 48}H524V${y0}M622 ${y0 - 14}H632V${y0}`, 2);
    k.shape(P.rect(300, 176, 76, 25), { tint: 'card', w: 1.5 }); k.text('SILENCE', 338, 194, 15, { font: 'gothic' });
    /* everything they have used tonight, leaning */
    k.at(790, y0, () => { k.shape(P.poly([-26, 0], [-18, -146], [48, -146], [48, 0]), { tint: 'sand', tone: 'l', gap: 2.4, hw: 0.8, w: 1.4 }); k.shape(P.poly([-15, -10], [-9, -136], [37, -136], [37, -10]), { tint: 'card', w: 1.1 }); k.line('M-13 -72H37M-12 -12L37 -134', 1.6); k.text('ACT ONE', 13, -112, 12, { font: 'gothic' }); });
    k.at(836, y0 - 40, () => { k.shape('M6 -44A42 42 0 1 0 6 40A34 34 0 1 1 6 -44Z', { tint: 'card', tone: 'r', gap: 1.8, hw: 0.8, w: 1.5 }); });
    k.at(706, y0, () => { k.shape('M-52 0Q-54 -28 -44 -30H44Q54 -28 52 0Z', { tint: 'card', tone: 'b', gap: 1.9, hw: 0.8, w: 1.5 }); k.shape(P.rect(-50, -34, 100, 6, 3), { tint: 'card', w: 1.3 }); k.line('M-34 0L-40 8M34 0L40 8', 2.4); });
  }
  const bare = () => X.cloth('bare', k => { wall(k, F); }, { haze: 0.1, air: '#c9c2b4' });
  /* The same wall from the front stalls: the stage is a shelf across the picture, and between it and us is the pit. */
  const EDGE = F - 28;
  const pitCloth = () => X.cloth('pit', k => {
    wall(k, EDGE); k.shape(P.rect(S.x - 6, EDGE - 5, S.w + 12, 8), { tint: 'card', tone: 'b', gap: 1.5, hw: 0.7, w: 1.4 }); k.shape(P.rect(S.x - 6, EDGE + 3, S.w + 12, 60), { tint: 'umber', tone: 'b', gap: 1.8, hw: 1, w: 1.2 });
    for (let x = S.x + 12; x < S.r; x += 30) k.line(`M${x} ${EDGE + 3}V${F}`, 0.9);
  }, { haze: 0.1, air: '#c9c2b4' });
  /* What an orchestra leaves behind when it goes home. */
  const band = () => keep('act7/band', () => bake(170, F - 74, 620, 112, (k, c) => {
    const g = c.createLinearGradient(0, F - 40, 0, F + 30); g.addColorStop(0, 'rgba(23,16,13,0)'); g.addColorStop(0.6, 'rgba(23,16,13,0.85)'); g.addColorStop(1, '#17100d'); c.fillStyle = g; c.fillRect(170, F - 40, 620, 90);
    const stand = (x, y, t) => { k.line(`M${x} ${y}V${F + 30}`, 2); k.shape(P.poly([x - 17, y - 16], [x + 15, y - 20], [x + 17, y - 2], [x - 15, y + 2]), { tint: 'iron', w: 1.2 }); k.shape(P.poly([x - 13, y - 18], [x + 9, y - 21], [x + 11, y - 5], [x - 11, y - 1]), { tint: 'card', tone: t ? 'r' : null, gap: 1.8, hw: 0.6, w: 1 }); for (let i = 0; i < 3; i++) k.line(`M${x - 9} ${y - 14 + i * 4}L${x + 7} ${y - 16.4 + i * 4}`, 0.7); };
    stand(214, F - 6, 1); stand(262, F + 2); stand(430, F - 4, 1); stand(516, F + 3); stand(604, F - 5); stand(738, F, 1);
    /* the top of a double bass, asleep */
    k.line(`M331 ${F + 30}L322 ${F - 40}`, 8.6); k.line(`M331 ${F + 30}L322 ${F - 40}`, 5.6, { color: 'umber', even: true }); k.shape(P.circle(319, F - 47, 8.4), { tint: 'umber', tone: 'round', gap: 1.4, hw: 0.8, w: 1.4 }); k.line(P.circle(319, F - 47, 4), 1); for (const [q, y] of [[-1, -34], [1, -30], [-1, -25], [1, -21]]) k.line(`M${323 + (y + 40) * 0.13} ${F + y}h${q * 11}`, 2.4);
    /* a kettledrum, and a harp under a sheet */
    k.shape(`M356 ${F - 8}H412Q412 ${F + 30} 384 ${F + 34}Q356 ${F + 30} 356 ${F - 8}Z`, { tint: 'sienna', tone: 'r', gap: 1.8, hw: 1, w: 1.5 }); k.shape(P.oval(384, F - 8, 28, 5.6), { tint: 'card', w: 1.4 });
    k.shape(`M646 ${F + 34}Q650 ${F - 30} 662 ${F - 58}Q678 ${F - 70} 698 ${F - 48}Q714 ${F - 18} 712 ${F + 34}Z`, { tint: 'card', tone: 'r', gap: 2, hw: 0.8, w: 1.5 }); k.line(`M664 ${F - 52}Q660 ${F - 10} 666 ${F + 30}M682 ${F - 60}Q684 ${F - 10} 680 ${F + 30}M697 ${F - 44}Q698 ${F} 700 ${F + 30}`, 1);
    k.shape(P.rect(556, F + 2, 34, 30, 2), { tint: 'iron', tone: 'r', gap: 1.6, hw: 0.8, w: 1.3 }); k.shape(P.oval(573, F - 1, 12, 3), { tint: 'straw', w: 1 });
  }, { card: 0, seed: 171 }));
  const motes = r => { const c = r.c, l = r.world.lamp; if (!l) return; c.save(); c.fillStyle = 'rgba(255,248,226,0.5)'; for (let i = 0; i < 26; i++) { const a = i * 2.4, d = 30 + ((i * 47) % 150), x = l.x + Math.cos(a + r.t * 0.0016) * d * 1.3, y = l.y - 113 + Math.sin(a * 1.3 + r.t * 0.0021) * d; if (y > F || y < S.y) continue; c.globalAlpha = 0.5 * (1 - d / 190); c.beginPath(); c.arc(x, y, 0.9, 0, TAU); c.fill(); } c.restore(); };
  G.SETS.bare = { cloth: bare, glow: motes };
  G.SETS.pit = { cloth: pitCloth, back(r) { put(r.c, band(), 0, 0); }, glow: motes };

  /* ---- 7.1 ---- */
  A.iron = (r, o) => {
    const c = r.c, q = r.pos(o.solid);
    put(c, keep('act7/ironwall', () => bake(-16, S.y - 10, 32, F - 116 - S.y + 12, k => { k.shape(P.rect(-9, S.y - 8, 18, F - 116 - S.y + 8), { tint: 'iron', tone: 'r', gap: 1.7, hw: 0.9, w: 1.5 }); for (let y = S.y + 8; y < F - 122; y += 17) for (const x of [-5, 5]) k.shape(P.circle(x, y, 1.6), { tint: 'pearl', w: 0.7 }); k.shape(P.rect(-14, F - 126, 28, 10), { tint: 'slate', w: 1.3 }); }, { card: 1, seed: 172 })), 250, 0);
    c.save(); c.beginPath(); c.rect(232, F - 117, 36, 130); c.clip();
put(c, keep('act7/irondoor', () => bake(-13, -2, 26, 120, (k, x) => { k.shape(P.rect(-10, 0, 20, 116), { tint: 'pearl', tone: 'r', dark: 0.7, gap: 1.8, hw: 0.8, w: 1.7 }); for (let y = 12; y < 92; y += 20) for (const q of [-5, 5]) k.shape(P.circle(q, y, 1.7), { tint: 'slate', w: 0.8 }); k.shape(P.rect(-4, 44, 8, 18, 2), { tint: 'iron', w: 1.1 }); x.save(); x.beginPath(); x.rect(-9.4, 98, 18.8, 17.4); x.clip(); x.fillStyle = PAL.ink; for (let i = -2; i < 4; i++) { x.beginPath(); x.moveTo(-10 + i * 10, 116); x.lineTo(-4 + i * 10, 97); x.lineTo(1 + i * 10, 97); x.lineTo(-5 + i * 10, 116); x.closePath(); x.fill(); } x.restore(); k.line('M-10 98H10', 1.1); }, { card: 1, seed: 173 })), 250, q.y); c.restore();
  };
  A.cleat = (r, o) => {
    const c = r.c, x = o.x + o.w / 2, y = o.y + o.h / 2, on = o.done, u = o.throwT / 20;
    put(c, keep('act7/cleat' + on, () => bake(-18, -24, 36, 58, k => { k.shape(P.rect(-10, -18, 20, 36, 2), { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.7, w: 1.3 }); if (on) { k.line('M2 -30Q-1 -18 0 -10', 2.4); for (const q of [-6, -2, 2]) k.shape(P.oval(0, q, 7, 2.6, q * 0.06), { tint: 'card', w: 1.1 }); k.line('M4 4Q8 14 3 26', 2); } k.shape('M-13 -8Q0 -4 13 -8L12 -4Q0 1 -12 -4ZM-13 7Q0 3 13 7L12 11Q0 7 -12 11Z', { tint: 'iron', w: 1.2 }); }, { seed: 174 })), x, y, { turn: Math.sin(u * 14) * 0.14 * u });
  };
  A.hook = (r, o) => {
    const c = r.c, x = o.x + o.w / 2, y = o.y + o.h / 2;
    put(c, keep('act7/hook' + o.done, () => bake(-20, -26, 40, 54, k => { k.shape(P.rect(-10, -16, 20, 32, 2), { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.7, w: 1.3 }); if (!o.done) { k.line('M-7 -26Q-6 -12 0 -6', 2.4); k.shape(P.oval(0, 0, 8, 5), { tint: null, w: 2 }); k.line('M4 4Q9 14 4 24', 2); } k.shape('M-3 -10H3V4Q3 9 -2 9Q-7 9 -7 4H-3.6Q-3.6 6 -1.6 6Q0 6 0 3Z', { tint: 'iron', w: 1.2 }); }, { seed: 175 })), x, y);
  };
  /* A piece of scenery seen from the back, where the carpentry is. */
  const LONG = Math.hypot(290, 250);
  A.flat = (r, o) => {
    const c = r.c, u = o.t ? clamp((o.t + r.a) / 46, 0, 1) : 0, down = Math.atan2(250, -290), a = lerp(-Math.PI / 2, down - TAU, u < 1 ? u * u * u : 1) + (o.down ? 0 : Math.sin(r.t * 0.02) * 0.006);
    c.save(); c.translate(o.x, o.y); c.rotate(a); c.scale(1, -1);
    put(c, keep('act7/flat', () => bake(-2, -4, LONG + 6, 26, k => { k.shape(P.rect(0, 0, LONG, 15), { tint: 'sand', tone: 'b', gap: 1.8, hw: 0.8, angle: 0, w: 1.5 }); k.shape(P.rect(0, 0, LONG, 4.6), { tint: 'card', w: 1.1 }); for (let x = 30; x < LONG; x += 48) k.shape(P.rect(x, 0, 5, 17), { tint: 'umber', w: 1 }); }, { card: 1.6, seed: 176 })), 0, 0); c.restore();
    c.save(); c.translate(o.x, o.y); c.rotate(a + Math.PI); c.font = G.font(9.6, 'gothic'); c.fillStyle = PAL.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; if (o.down) c.fillText('STREET.  THIS WAY UP.', -LONG / 2, 10); c.restore();
  };
  /* A word that has gone off. */
  A.dud = (r, o) => {
    const c = r.c; c.save(); c.translate(o.x, o.y); c.rotate(o.turn); const pop = clamp(o.t / 6, 0.2, 1); c.scale(pop, pop); c.font = G.font(14, 'fat'); const w = c.measureText(o.word).width + 20;
    c.fillStyle = PAL.card; c.strokeStyle = PAL.ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-w / 2 - 7, 0); c.lineTo(-w / 2, -9); c.lineTo(w / 2, -9); c.lineTo(w / 2, 9); c.lineTo(-w / 2, 9); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = 0.9; c.beginPath(); c.moveTo(w * 0.12, -9); c.lineTo(w * 0.05, -3); c.lineTo(w * 0.13, 1); c.lineTo(w * 0.08, 5); c.stroke(); c.beginPath(); c.arc(-w / 2, 0, 1.6, 0, TAU); c.stroke();
    c.fillStyle = PAL.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.word, 2, 1);
    if (o.rest || o.held) { c.lineWidth = 1; for (let i = 0; i < 3; i++) { const q = r.t * 0.06 + i * 2.1, x = -10 + i * 10; c.globalAlpha = 0.35 + 0.2 * Math.sin(q); c.beginPath(); c.moveTo(x, -12); c.quadraticCurveTo(x + 4 * Math.sin(q), -17, x, -21); c.quadraticCurveTo(x - 4 * Math.sin(q), -25, x + 1, -29); c.stroke(); } }
    c.restore();
  };
  /* The sort of note that is pasted into a programme when somebody has made a mistake. */
  A.slip = (r, s) => {
    if (!s) return; const t = r.d.tick - s.from + r.a, u = ease.out(clamp((t - 30) / 40, 0, 1)), out = clamp((t - 300) / 40, 0, 1); if (t < 30 || out >= 1) return; const c = r.c;
    c.save(); c.globalAlpha = 1 - out; c.translate(480 + Math.sin(t * 0.09) * 20 * (1 - u), lerp(30, 236, u)); c.rotate(-0.02 + Math.sin(t * 0.08) * 0.16 * (1 - u)); c.fillStyle = 'rgba(27,20,16,0.35)'; c.fillRect(-139, -18, 284, 44); c.fillStyle = PAL.card; c.fillRect(-142, -22, 284, 44); c.lineWidth = 1.4; c.strokeStyle = PAL.ink; c.strokeRect(-142, -22, 284, 44);
    c.fillStyle = PAL.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = G.font(17.6, 'text', 'italic'); c.fillText('This item is not on the programme.', 0, 1); c.restore();
  };

  /* ---- 7.2: planks with writing on ---- */
  const TALL = 33;
  const plank = i => keep('act7/plank' + i, () => { const T = TALK[i], w = T.w; return bake(-3, -TALL - 4, w + 6, TALL + 32, k => {
    k.shape(P.rect(0, 5, w, 22), { tint: 'umber', tone: 'b', gap: 1.8, hw: 0.9, w: 1.3 }); k.shape(P.rect(0, 0, w, 7), { tint: 'sand', tone: 'b', gap: 1.5, hw: 0.7, w: 1.4 });
    k.shape(P.rect(1.4, -TALL, w - 2.8, TALL), { tint: 'card', w: 1.5 }); k.line(`M3 -3H${w - 3}`, 0.7, { alpha: 0.6 });
    if (w > 120) { k.text(T.paint[0], w * 0.25, -9.6, 21, { font: 'text' }); k.text(T.paint[1], w * 0.68, -9.6, 21, { font: 'text' }); } else T.paint.forEach((t, q) => k.text(t, w / 2, -23 + q * 9.4, 9.6, { font: 'text', sx: t.length > 20 ? 0.9 : 1 }));
  }, { card: 1.2, seed: 180 + i }); });
  const bit = (c, i, len, x, y, turn) => { if (len < 1) return; c.save(); c.translate(x, y); if (turn) c.rotate(turn); c.beginPath(); c.rect(-4, -TALL - 6, len + (len >= TALK[i].w ? 8 : 4), TALL + 40); c.clip(); put(c, plank(i), 0, 0); if (len < TALK[i].w) { c.fillStyle = PAL.ink; c.fillRect(len - 0.7, -TALL, 1.6, TALL + 27); } c.restore(); };
  A.bridge = (r, o) => {
    const c = r.c; for (let i = 0; i < o.n; i++) bit(c, i, TALK[i].w, TALK[i].x, F);
    if (o.cur) { const q = o.cur, shake = q.snap ? Math.sin(r.t * 1.9) * Math.min(2.4, q.snap * 0.12) : 0; bit(c, o.n, q.len, TALK[o.n].x, F + shake, q.snap ? 0.01 * Math.min(6, q.snap * 0.3) : 0); if (q.on) { const x = TALK[o.n].x + q.len; c.save(); c.strokeStyle = PAL.card; c.lineWidth = 1.6; for (let i = -1; i <= 1; i++) { c.globalAlpha = 0.5 + 0.4 * Math.sin(r.t * 0.5 + i); c.beginPath(); c.moveTo(x + 5, F - 14 + i * 9); c.lineTo(x + 12 + Math.abs(i) * -2, F - 14 + i * 12); c.stroke(); } c.restore(); } }
    for (const b of o.bits) bit(c, b.n, b.len, b.x, b.y, b.turn);
  };

  /* ---- 7.3: two telegrams and the noise in between ---- */
  const SIZE = 22, HERE = { x: 658, y: 262 }, ROW = { edie: 132, gus: 178 };
  const slots = c => { c.font = G.font(SIZE, 'fat'); const w = LINE.map(t => c.measureText(t).width), all = w.reduce((a, b) => a + b, 0) + 13 * (LINE.length - 1); let x = 480 - all / 2; return { all, at: w.map(n => { const q = x + n / 2; x += n + 13; return q; }), w }; };
  A.tone = () => {};
  G.act7.Tone.prototype.glow = function (r) {
    const c = r.c, o = this, w = r.world, L = slots(c); if (o.fade) o.gone = clamp((o.gone || 0) + 0.02, 0, 1); const alpha = 1 - (o.gone || 0); if (alpha <= 0) { o.gone = 1; return; }
    if (!o.live) return; c.save(); c.globalAlpha = alpha;
    const mouth = who => { const q = r.pos(w[who]); return { x: q.x + w[who].face * 10, y: q.y - w[who].h * 0.74 }; };
    /* the line between them */
    if (!o.ended) { const a = mouth('edie'), b = mouth('gus'); c.setLineDash([1.5, 5]); c.lineCap = 'round'; c.lineWidth = 2; c.strokeStyle = 'rgba(247,240,225,0.75)'; c.beginPath(); c.moveTo(a.x, a.y - 14); c.quadraticCurveTo(a.x - 4, HERE.y + 10, HERE.x, HERE.y); c.quadraticCurveTo(b.x + 4, HERE.y + 10, b.x, b.y - 14); c.stroke(); c.setLineDash([]); }
    for (const who of ['edie', 'gus']) {
      const n = o.said[who], y = ROW[who]; if (!n) continue; const a = clamp((o.age + r.a - o.at[who][n - 1]) / 10, 0, 1), x0 = 480 - L.all / 2 - 14, end = i => (i < 0 ? x0 : L.at[i] + L.w[i] / 2 + 14), x1 = lerp(end(n - 2), end(n - 1), ease.out(a));
      c.fillStyle = 'rgba(27,20,16,0.4)'; c.fillRect(x0 + 3, y - 14, x1 - x0, 34); c.fillStyle = PAL.card; c.beginPath(); c.moveTo(x0, y - 17); c.lineTo(x1, y - 17); c.lineTo(x1 - 4, y - 8); c.lineTo(x1 + 1, y); c.lineTo(x1 - 4, y + 9); c.lineTo(x1, y + 17); c.lineTo(x0, y + 17); c.closePath(); c.fill(); c.lineWidth = 1.4; c.strokeStyle = PAL.ink; c.stroke(); c.fillStyle = PAL[G.props.SHADE[who]]; c.fillRect(x0 + 1, y - 16, 5, 32);
      const m = mouth(who); LINE.slice(0, n).forEach((t, i) => { const u = i === n - 1 ? ease.inOut(a) : 1, x = lerp(m.x, L.at[i], u), q = lerp(m.y, y, u) - Math.sin(u * Math.PI) * 30; c.font = G.font(SIZE * lerp(0.6, 1, u), 'fat'); c.textAlign = 'center'; c.textBaseline = 'middle'; if (u < 1) { c.lineWidth = 5; c.strokeStyle = PAL.card; c.strokeText(t, x, q); } c.fillStyle = PAL.ink; c.fillText(t, x, q + 1.4); });
    }
    /* a word that met the noise */
    for (const x of o.lost) { const m = mouth(x.who), t = x.t + r.a, u = clamp(t / 9, 0, 1); c.save(); c.font = G.font(17, 'fat'); c.textAlign = 'center'; c.textBaseline = 'middle'; if (t < 9) { c.fillStyle = PAL.card; c.fillText(x.word, lerp(m.x, HERE.x, u), lerp(m.y, HERE.y, u)); } else { const v = t - 9; c.globalAlpha = alpha * clamp(1 - v / 28, 0, 1); [...x.word].forEach((l, i) => { const k = (i - x.word.length / 2) * 1.1 + (x.who === 'edie' ? -1.6 : 1.6); c.save(); c.translate(HERE.x + k * v, HERE.y + 20 - 2.2 * v + 0.16 * v * v); c.rotate(k * v * 0.06); c.fillStyle = PAL.card; c.fillText(l, 0, 0); c.restore(); }); } c.restore(); }
    if (o.on) { const t = o.t + r.a, k = t < 6 ? ease.back(t / 6) : t > 31 ? 1 - (t - 31) / 6 : 1 + Math.sin(t * 0.9) * 0.02; if (k > 0) G.props.beep(r, HERE.x, HERE.y, Math.max(0.01, k * 1.24), Math.sin(o.turn * 2.4) * 0.07); }
    c.restore();
  };

  /* ---- 7.4: the paint comes off ---- */
  const blot = (c, x, y, w, h, from) => { c.save(); c.beginPath(); c.rect(x - w / 2 + w * from - 1, y - h, w * (1 - from) + 6, h * 3); c.clip(); c.fillStyle = PAL.ink; c.beginPath(); c.moveTo(x - w / 2 - 2, y - h / 2); for (let i = 1; i <= 6; i++) c.lineTo(x - w / 2 + (w + 4) * i / 6 - 2, y - h / 2 + (i % 2 ? -1 : 0.8)); for (let i = 6; i >= 0; i--) c.lineTo(x - w / 2 + (w + 4) * i / 6 - 2, y + h / 2 + (i % 2 ? 1 : -0.6)); c.closePath(); c.fill(); c.restore(); };
  function flying(r, c) {
    const m = (r.d && r.d.memo) || {}, it = m.word || 'PUDDING', u = m.told ? 1 : m.peel || 0;
    c.fillStyle = PAL.ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = G.font(9, 'gothic'); c.fillText('THE', 0, -17); G.props.word(c, 'FLYING', 0, -6, 10.4, 34); if (u > 0) G.props.word(c, it, 0, 6, 10.4, 34); if (u < 1) blot(c, 0, 2.4, 33, 11, u);
  }
  G.CARDART.FLYING = (r, mate, c) => flying(r, c);
  A.tellCard = (r, s) => {
    if (!s) return; const c = r.c, u = ease.back(clamp(s.t / 18, 0, 1)), out = s.out ? clamp((r.d.tick % 1e9 - (s.at = s.at || r.d.tick)) / 40, 0, 1) : 0; if (out >= 1) return;
    const k = 2.9, x = lerp(32, 330, u), y = lerp(236, 206, u) - out * 260; c.save(); c.translate(x, y); c.rotate(out * -0.3 + Math.sin(r.t * 0.03) * 0.012); c.scale(k * lerp(0.4, 1, u), k * lerp(0.4, 1, u));
    c.fillStyle = 'rgba(27,20,16,0.4)'; c.fillRect(-21, -30, 46, 66); c.fillStyle = PAL.card; c.strokeStyle = PAL.ink; c.lineWidth = 0.7; c.beginPath(); c.rect(-23, -33, 46, 66); c.fill(); c.stroke(); c.lineWidth = 0.35; c.strokeRect(-20.4, -30.4, 40.8, 60.8);
    flying(r, c); c.font = G.font(7.6, 'text', 'italic'); c.fillStyle = PAL.crimson; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('Tell them.', 0, 22); c.restore();
  };
  /* Whatever it is, it is under a dust sheet. */
  G.costumes.FLYING = {
    draw(c, who, p, st) {
      if (who !== 'gus') return; const b = Math.sin(st.t * 0.14) * 0.03, u = ease.back(clamp((p.age || 99) / 12, 0, 1));
      c.save(); c.scale(1 + b, u * (1 - b));
      put(c, keep('act7/sheet', () => bake(-50, -112, 100, 114, k => {
        for (const q of [-1, 1]) k.shape(`M${q * 5} -6H${q * 18}Q${q * 24} -5 ${q * 24} 0H${q * 5}Z`, { tint: 'umber', w: 1.3 });
        k.shape('M-42 -6Q-46 -40 -38 -62Q-34 -84 -18 -88L-15 -106Q0 -111 15 -106L18 -88Q34 -84 38 -62Q46 -40 42 -6Q36 -11 31 -5Q24 -11 17 -5Q9 -11 1 -5Q-7 -11 -15 -5Q-23 -11 -30 -5Q-37 -11 -42 -6Z', { tint: 'card', tone: 'r', dark: 0.7, gap: 2.2, hw: 0.9, w: 1.8 });
        k.line('M-16 -88Q-26 -50 -24 -14M16 -88Q28 -52 25 -13M-4 -84Q-8 -48 -6 -13M8 -80Q12 -46 9 -14M-18 -88Q0 -82 18 -88', 1.1); k.line('M-9 -74Q0 -70 9 -74', 0.9);
      }, { seed: 190 })), 0, 0); c.restore();
    },
  };
})(globalThis.G = globalThis.G || {});
