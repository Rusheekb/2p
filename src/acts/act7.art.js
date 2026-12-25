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
    const c = r.c, o = this, w = r.world, L = slots(c); if (o.fade) o.thin = clamp((o.thin || 0) + 0.02 * r.dt, 0, 1); const alpha = 1 - (o.thin || 0); if (alpha <= 0) return;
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
    for (const x of o.lost) { const m = mouth(x.who), t = x.t + r.a, u = clamp(t / 9, 0, 1); c.save(); c.font = G.font(17, 'fat'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 4.5; c.strokeStyle = PAL.ink; if (t < 9) { const X = lerp(m.x, HERE.x, u), Y = lerp(m.y, HERE.y, u); c.strokeText(x.word, X, Y); c.fillStyle = PAL.card; c.fillText(x.word, X, Y); } else { const v = t - 9; c.globalAlpha = alpha * clamp(1 - v / 28, 0, 1); [...x.word].forEach((l, i) => { const k = (i - x.word.length / 2) * 1.1 + (x.who === 'edie' ? -1.6 : 1.6); c.save(); c.translate(HERE.x + k * v, HERE.y + 20 - 2.2 * v + 0.16 * v * v); c.rotate(k * v * 0.06); c.strokeText(l, 0, 0); c.fillStyle = PAL.card; c.fillText(l, 0, 0); c.restore(); }); } c.restore(); }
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

  /* ==== the ride ====
     A moving panorama: long strips of painted cloth, wound from one roller to the other by somebody with strong arms. */
  const { FLOOR, HOLE, GUT, KERB, SHORE, CLOUD, TOP: DINE, HATCH, SEATS, BELL, BALES } = G.act7, WALL = 740;
  const gone = (r, axis) => { const p = r.world.pan; return p ? p[axis || 'x'] - (p[axis === 'y' ? 'dy' : 'dx'] || 0) * (1 - r.a) : 0; };
  const strip = (name, w, y, h, draw, o) => () => keep('strip/' + name, () => bake(0, y, w, h, (k, c) => { k.wob = 0.5; draw(k, c); }, Object.assign({ card: 0, seed: 200 + name.length, grain: 0.5 }, o)));
  const wind = (r, art, w, k, o) => { for (let x = S.x - (((gone(r) * k) % w) + w) % w; x < S.r + 4; x += w) put(r.c, art(), x, 0, o); };
  const rollers = r => {
    const c = r.c, art = keep('act7/roller', () => bake(-11, S.y - 6, 22, F - S.y + 12, k => { k.shape(P.rect(-9, S.y - 4, 18, F - S.y + 8), { tint: 'sand', tone: 'column', gap: 1.6, hw: 0.9, angle: 0.25, w: 1.4 }); for (const y of [S.y + 34, F - 60]) k.shape(P.rect(-10.4, y, 20.8, 7, 2), { tint: 'gamboge', tone: 'b', gap: 1.3, hw: 0.7, w: 1.1 }); }, { card: 0, seed: 201 }));
    for (const [x, q] of [[S.x + 9, 0], [S.r - 9, 2]]) { put(c, art, x, 0); c.save(); c.strokeStyle = 'rgba(27,20,16,0.55)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { const a = gone(r) / 11 + q + i * TAU / 4; if (Math.cos(a) < 0.1) continue; const u = x + Math.sin(a) * -8; c.beginPath(); c.moveTo(u, S.y); c.lineTo(u, F); c.stroke(); } c.restore(); }
  };

  /* ---- 1. the rooftops, with the sun going down on them ---- */
  const rays = (name, a, b, haze) => () => X.cloth(name, (k, c) => {
    for (let i = 0; i < 40; i++) { const t0 = i / 40 * TAU, t1 = (i + 1) / 40 * TAU; k.solid(P.poly([600, 400], [600 + Math.cos(t0) * 1100, 400 + Math.sin(t0) * 1100], [600 + Math.cos(t1) * 1100, 400 + Math.sin(t1) * 1100]), i % 2 ? a : b); }
    k.hatch(P.rect(S.x - 8, S.y - 8, S.w + 16, 260), { tone: (x, y) => 0.62 - 0.6 * (y - S.y) / 250, gap: 3.6, w: 0.75, angle: 0.004, alpha: 0.45, color: 'night' }); void c;
  }, { haze });
  const day = rays('roofs/day', '#a6d2da', '#f4ecd6', 0.06), dusk = rays('roofs/dusk', '#6f93a8', '#f4b98f', 0.04);
  const sun = () => keep('act7/sun', () => bake(-70, -70, 140, 140, k => {
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; k.at(0, 0, () => k.shape(P.poly([44, -6], [i % 2 ? 60 : 67, 0], [44, 6]), { tint: 'gamboge', w: 1.2 }), 1, a); }
    k.shape(P.circle(0, 0, 47), { tint: 'straw', tone: 'round', dark: 0.7, gap: 2.6, hw: 0.9, w: 1.8 });
    k.line('M-24 -5Q-16 2 -8 -5M8 -5Q16 2 24 -5', 2.2); for (const q of [-1, 1]) { k.solid(P.oval(q * 25, 11, 8, 5), 'blush', 0.7); k.line(`M${q * 23} -17Q${q * 16} -21 ${q * 9} -17`, 1.5); } k.shape('M-3 -2Q-8 12 -2 13Q3 14 5 11', { tint: null, card: false, w: 1.6 }); k.shape(P.oval(0, 24, 6, 7.4), { tint: 'wine', w: 1.3 });
  }, { seed: 202 }));
  const skyline = strip('skyline', 1100, 180, 300, k => {
    for (let i = 0; i < 17; i++) { const x = i * 65 - 4, h = 96 + ((i * 53) % 71), y = 455 - h; k.shape(P.poly([x, 470], [x, y], [x + 34, y - 24], [x + 69, y], [x + 69, 470]), { tint: ['#8fa5b5', '#a7a2b4', '#b8a6a6'][i % 3], tone: 'r', gap: 3, hw: 0.7, w: 1 }); k.shape(P.rect(x + 46, y - 28, 11, 26), { tint: '#8c7f86', w: 0.9 }); for (let q = 0; q < 2; q++) if ((i * 7 + q * 5) % 3) k.shape(P.rect(x + 14 + q * 26, y + 18, 10, 14), { tint: 'straw', w: 0.8 }); }
    k.shape('M300 470V292L316 214L332 292V470Z', { tint: '#8fa5b5', tone: 'r', gap: 2.6, hw: 0.8, w: 1.2 }); k.line('M316 214V196M309 203H323', 1.6); k.shape(P.circle(316, 312, 9), { tint: 'card', w: 1.1 }); k.line('M316 312V305M316 312L321 314', 1.2);
    k.shape(P.rect(740, 268, 104, 200), { tint: '#a7a2b4', tone: 'column', gap: 2.6, hw: 0.8, w: 1.2 }); for (let i = 0; i < 6; i++) k.line(`M${740 + i * 20.8} 256V470`, 1.2); k.line('M738 256H846M738 330H846', 1.6);
  });
  const PUFFY = [[150, 118, 130], [430, 92, 96], [690, 128, 150]];
  G.SETS.roofs = {
    cloth: day,
    back(r) {
      const p = r.world.pan, u = p && p.w ? clamp(gone(r) / p.w, 0, 1) : 0, c = r.c; if (u > 0) put(c, dusk(), 0, 0, { alpha: ease.inOut(u) }); put(c, sun(), 600, lerp(206, 372, u), { turn: Math.sin(r.t * 0.01) * 0.04 });
      PUFFY.forEach(([x, y, w], i) => { const q = ((x - gone(r) * (0.07 + i * 0.03) - S.x + 200) % 1000 + 1000) % 1000 + S.x - 200; put(c, keep('act7/cloud' + i, () => bake(-4, -w * 0.36, w + 8, w * 0.36 + 8, k => X.cloud(k, 0, 0, w, 'card'), { card: 0, seed: 203 + i })), q, y); });
      wind(r, skyline, 1100, 0.32); rollers(r);
    },
    pit: false,
  };
  const COAT = ['rose', 'sap', 'straw', 'mist', 'blush'], CURTAIN = ['emerald', 'crimson', 'prussian', 'gamboge', 'teal'];
  X.SKIN.house7 = (k, w, h, n) => {
    k.shape(P.rect(0, 26, w, h - 26), { tint: COAT[n % 5], tone: 'b', dark: 0.5, gap: 3, hw: 0.8, angle: 0, w: 1.4, blots: 9 });
    for (let y = 44; y < h; y += 7) for (let x = ((y / 7) | 0) % 2 * 7; x < w - 10; x += 14) if (k.rng.chance(0.2)) k.line(`M${x} ${y}h9`, 0.7);
    k.shape(P.rect(-3, 5, w + 6, 25), { tint: 'slate', tone: 'b', gap: 2, hw: 0.8, w: 1.2 }); for (let q = 0; q < 3; q++) for (let x = (q % 2) * 7; x < w; x += 14) k.line(`M${x} ${7 + q * 7.6}Q${x + 7} ${16 + q * 7.6} ${x + 14} ${7 + q * 7.6}`, 0.8);
    k.shape(P.rect(-5, 29, w + 10, 5), { tint: 'umber', tone: 'b', gap: 1.4, hw: 0.7, w: 1.1 }); k.shape(P.rect(-5, 0, w + 10, 7), { tint: 'card', tone: 'b', gap: 1.6, hw: 0.7, w: 1.5 });
    const m = Math.max(1, Math.round(w / 82)); for (let i = 0; i < m; i++) X.windowPane(k, (i + 0.5) * w / m - 11, 45, 22, 32, (i + n) % 3 !== 1, { curtain: CURTAIN[(i + n) % 5] });
    k.line(`M${w - 9} 34V${h}`, 3);
  };
  const smoke = (r, x, y, n) => { const c = r.c; for (let i = 0; i < 3; i++) { const u = ((r.t * 0.006 + i / 3 + n * 0.37) % 1), s = 0.4 + u * 1.1; put(c, keep('fx/puff', () => bake(-11, -9, 22, 18, k => k.shape('M-8 5Q-12 0 -7 -3Q-6 -8 0 -7Q6 -9 8 -3Q12 1 8 5Q0 8 -8 5Z', { tint: 'card', tone: 'b', gap: 1.8, hw: 0.7, w: 1.1 }), { card: 0, seed: 80 })), x + Math.sin(u * 5 + n) * 6 + u * 14, y - u * 46, { sx: s, sy: s, alpha: 0.85 * (1 - u) }); } };
  const stack = (k, x, w, h) => { k.shape(P.rect(x, -h, w, h + 2), { tint: 'sienna', tone: 'r', gap: 2, hw: 0.8, w: 1.3 }); for (let y = -h + 9; y < 0; y += 8) k.line(`M${x} ${y}H${x + w}`, 0.7, { even: true }); k.shape(P.rect(x - 3, -h - 2, w + 6, 6), { tint: 'card', tone: 'b', gap: 1.4, hw: 0.7, w: 1.1 }); };
  const THING = {
    gable(r, o) { put(r.c, keep(`act7/gable${o.w}${o.half}`, () => bake(-4, -o.h - 4, o.w + 8, o.h + 8, k => { const d = o.half ? P.poly([0, 0], [o.w, -o.h], [o.w, 0]) : P.poly([0, 0], [o.w / 2, -o.h], [o.w, 0]); k.shape(d, { tint: 'slate', tone: 'b', gap: 2.2, hw: 0.8, w: 1.5 }); const slope = o.h / (o.half ? o.w : o.w / 2), top = x => (o.half || x < o.w / 2 ? x : o.w - x) * slope; for (let y = 8; y < o.h; y += 8) for (let x = ((y / 8) | 0) % 2 * 7; x < o.w - 6; x += 14) if (top(x + 2) > y + 3 && top(x + 12) > y + 3) k.line(`M${x} ${-y - 1}Q${x + 7} ${-y + 7} ${x + 14} ${-y - 1}`, 0.8); if (o.half) k.line(P.open([0, -1], [o.w, -o.h - 1]), 3.4); else k.line(P.open([0, -1], [o.w / 2, -o.h - 1], [o.w, -1]), 3.4); }, { card: 1.2, seed: 206 })), o.x, o.y); },
    pots(r, o) { put(r.c, keep('act7/pots', () => bake(-30, -78, 60, 80, k => { stack(k, -25, 50, 44); for (const x of [-15, 0, 15]) k.shape(P.poly([x - 5, -46], [x - 4, -64], [x + 4, -64], [x + 5, -46]), { tint: 'honey', tone: 'r', gap: 1.5, hw: 0.7, w: 1.1 }); }, { seed: 207 })), o.x, o.y); smoke(r, o.x - 15, o.y - 68, 1); smoke(r, o.x + 15, o.y - 68, 2); },
    /* a sweep, who has seen most things but not this */
    sweep(r, o) {
      const c = r.c, d = o.x - r.pos(r.world.gus).x; o.up = approach(o.up || 0, d < 250 && d > -220 ? 1 : 0.12, 0.045 * r.dt); const y = o.y - 40 + (1 - ease.out(o.up)) * 44;
      c.save(); c.beginPath(); c.rect(o.x - 50, o.y - 190, 100, 146); c.clip();
      put(c, keep('act7/sweep', () => bake(-24, -88, 48, 92, k => { k.line('M13 0V-66', 2.4); for (let i = 0; i < 13; i++) { const a = -i / 12 * Math.PI; k.line(P.open([13, -68], [13 + Math.cos(a) * 12, -68 + Math.sin(a) * 12]), 1.5); } k.shape('M-13 4V-22Q-12 -30 0 -30Q12 -30 13 -22V4Z', { tint: 'iron', tone: 'r', gap: 1.7, hw: 0.9, w: 1.4 }); k.shape(P.circle(0, -40, 11), { tint: 'flesh', tone: 'round', gap: 1.6, hw: 0.8, w: 1.4 }); k.solid(P.oval(5, -35, 4, 3), 'ink', 0.35); k.solid(P.oval(-6, -42, 2.6, 3), 'ink', 0.3); for (const q of [-4, 4]) k.solid(P.circle(q, -42, 1.7), 'ink'); k.shape(P.oval(0, -35, 2.6, 3.4), { tint: 'wine', w: 0.9 }); k.shape('M-12 -46Q-12 -56 0 -56Q12 -56 12 -46Q0 -50 -12 -46Z', { tint: 'umber', tone: 'r', gap: 1.5, hw: 0.8, w: 1.3 }); k.shape(P.circle(13, -16, 4), { tint: 'flesh', w: 1.1 }); }, { seed: 208 })), o.x, y, { sx: d > 0 ? -1 : 1 }); c.restore();
      put(c, keep('act7/stack', () => bake(-24, -50, 48, 52, k => stack(k, -19, 38, 44), { seed: 209 })), o.x, o.y);
    },
    /* a marmalade cat, minding its own business */
    cat(r, o) {
      const c = r.c, d = o.x - r.pos(r.world.gus).x, fright = d < 130 && d > -260; o.hop = fright ? (o.hop || 0) + r.dt : 0; const y = o.y - (o.hop && o.hop < 26 ? Math.sin(o.hop / 26 * Math.PI) * 34 : 0);
      put(c, keep('act7/cat' + fright, () => bake(-34, -56, 68, 58, k => {
        const m = { tint: 'honey', tone: 'r', gap: 1.8, hw: 0.9, w: 1.5 };
        if (fright) { k.shape('M20 -20Q34 -34 26 -52Q22 -54 20 -48Q24 -36 14 -26Z', m); k.shape('M-20 0V-14Q-20 -40 0 -40Q20 -40 20 -14V0H13V-13Q0 -22 -12 -13V0Z', m); for (let i = 0; i < 7; i++) k.line(`M${-14 + i * 5} ${-36 - Math.sin(i / 6 * 3.1) * 4}l${-2 + i * 0.7} -7`, 1.5); k.shape(P.circle(-19, -27, 10), m); }
        else { k.shape('M8 0Q24 0 26 -10Q28 -20 22 -22Q20 -10 6 -8Z', m); k.shape('M-13 0Q-16 -28 -2 -32Q14 -28 13 0Z', m); k.shape(P.circle(-3, -37, 10), m); }
        const x = fright ? -19 : -3, q = fright ? -27 : -37; k.shape(`M${x - 9} ${q - 5}L${x - 8} ${q - 16}L${x - 1} ${q - 9}ZM${x + 9} ${q - 5}L${x + 8} ${q - 16}L${x + 1} ${q - 9}Z`, m); for (const e of [-4, 4]) { k.shape(P.oval(x + e, q - 1, 2.6, fright ? 3.6 : 2.2), { tint: 'card', w: 0.9 }); k.solid(P.oval(x + e, q - 1, 0.8, fright ? 2.8 : 1.8), 'ink'); } k.line(`M${x - 2} ${q + 4}Q${x} ${q + 6} ${x + 2} ${q + 4}`, 1); for (const e of [-6, 0, 6]) k.line(`M${(fright ? 0 : 4) + e} ${fright ? -36 : -22}l3 8`, 1.7);
      }, { seed: 210 })), o.x, y);
    },
    /* a weathercock, which had no idea */
    cock(r, o) {
      const c = r.c, near = Math.abs(o.x - r.pos(r.world.gus).x) < 170; o.v = approach(o.v || 0, near ? 0.5 : 0.02, (near ? 0.05 : 0.006) * r.dt); o.a = (o.a || 0) + o.v * r.dt;
      put(c, keep('act7/cockpole', () => bake(-20, -66, 40, 68, k => { k.shape('M-16 0L-3 -26H3L16 0Z', { tint: 'slate', tone: 'r', gap: 1.8, hw: 0.8, w: 1.3 }); k.line('M0 -24V-64', 2.6); k.text('N', -14, -36, 9, { font: 'fat' }); k.text('S', 14, -36, 9, { font: 'fat' }); k.line('M-10 -42H10', 1.6); }, { seed: 211 })), o.x, o.y);
      put(c, keep('act7/cock', () => bake(-28, -34, 56, 38, k => { k.shape('M-24 0H24V-3H-24Z', { tint: 'gamboge', w: 1 }); k.shape('M18 -7L28 -1.5L18 4Z', { tint: 'gamboge', w: 1.1 }); k.shape('M-16 -4Q-26 -14 -22 -28Q-12 -26 -10 -16Q0 -14 4 -20Q4 -28 11 -29L18 -24L12 -21Q14 -6 2 -4Z', { tint: 'gamboge', tone: 'b', gap: 1.6, hw: 0.8, w: 1.4 }); k.shape('M6 -29Q8 -35 11 -30Q14 -34 14 -28Z', { tint: 'crimson', w: 1 }); k.solid(P.circle(11, -25.6, 1.1), 'ink'); }, { seed: 212 })), o.x, o.y - 62, { sx: Math.cos(o.a) });
    },
    /* a hole in the back of a chimney breast, for no reason that was ever minuted */
    mouth(r, o) {
      const c = r.c; c.save(); c.translate(o.x, o.y); const g = c.createLinearGradient(-8, 0, 56, 0); g.addColorStop(0, 'rgba(23,16,13,0)'); g.addColorStop(1, '#17100d'); c.fillStyle = g; c.fillRect(-8, -112, 64, 112); c.restore();
    },
    breast(r, o) {
      const c = r.c, h = o.y - S.y + 8;
      put(c, keep('act7/mouth', () => bake(-20, -h, 190, h + 70, k => { k.shape(`M40 0Q34 -104 -12 -122V${-h}H170V66H40Z`, { tint: 'sienna', tone: 'l', dark: 0.7, gap: 2.4, hw: 0.8, w: 1.5 }); for (let y = -h + 9, q = 0; y < 60; y += 9, q++) for (let x = (q % 2) * 10 - 10; x < 168; x += 20) { const edge = y > -122 ? lerp(-12, 40, clamp((y + 122) / 90, 0, 1)) : -12; if (x > edge + 12) { k.line(`M${x} ${y}h17`, 0.7); k.line(`M${x} ${y - 9}v9`, 0.6); } } k.shape('M40 0Q34 -104 -12 -122L-8 -134Q48 -116 54 0Z', { tint: 'pearl', tone: 'r', gap: 1.8, hw: 0.8, w: 1.4 }); k.shape(P.rect(52, -176, 100, 34, 2), { tint: 'card', w: 1.5 }); k.text('TUNNEL', 102, -152, 19, { font: 'fat', sx: 0.86 }); }, { seed: 213 })), o.x, o.y);
    },
  };
  A.roofThing = (r, o) => { if (o.x > S.x - 260 && o.x < S.r + 60) THING[o.kind](r, o); };
  /* Washing. The one that matters hangs lower than the rest. */
  const DRY = [
    k => { k.shape('M-19 2H19V20Q14 24 16 44H4L0 24L-4 44H-16Q-14 24 -19 20Z', { tint: 'rose', tone: 'r', gap: 1.8, hw: 0.8, w: 1.4 }); k.line('M-19 9H19', 1); for (const y of [13, 19]) k.solid(P.circle(0, y, 1.3), 'ink'); },
    k => { k.shape('M-18 2H18L20 26Q12 36 3 30L0 24L-3 30Q-12 36 -20 26Z', { tint: 'card', tone: 'b', gap: 1.8, hw: 0.7, w: 1.4 }); k.shape(P.scallop(-20, 27, -3, 31, 4, 2), { tint: 'card', w: 1 }); k.shape(P.scallop(3, 31, 20, 27, 4, 2), { tint: 'card', w: 1 }); k.line('M-17 7H17', 1); },
    k => { k.shape('M-20 2Q0 5 20 2V42Q14 45 8 42Q0 39 -8 43Q-14 45 -20 41Z', { tint: 'mist', tone: 'r', gap: 2, hw: 0.7, w: 1.4 }); k.shape(P.rect(4, 24, 11, 11), { tint: 'crimson', w: 1 }); k.line('M4 24l11 11M15 24l-11 11', 0.8); },
    k => { k.shape('M-20 6L-9 2H9L20 6L17 17L11 14V42H-11V14L-17 17Z', { tint: 'straw', tone: 'r', gap: 1.8, hw: 0.8, w: 1.4 }); for (const y of [12, 20, 28, 36]) k.solid(P.circle(0, y, 1.2), 'ink'); },
  ];
  A.wash = (r, o) => {
    if (o.x < S.x - 90 || o.x > S.r + 90) return; const c = r.c, blow = Math.sin(r.t * 0.07 + o.kind) * 0.05;
    put(c, keep('act7/line', () => bake(-76, -114, 152, 116, k => { for (const q of [-1, 1]) { k.line(`M${q * 70} 0V-110`, 3.2); k.line(`M${q * 70 - 8} -104H${q * 70 + 8}`, 2.4); } k.line('M-70 -108Q0 -100 70 -108', 1.2); for (const [x, t] of [[-46, 'crimson'], [-34, 'crimson'], [40, 'teal'], [52, 'teal']]) k.shape(`M${x - 4} -106H${x + 4}V-92Q${x + 11} -90 ${x + 9} -86H${x - 4}Z`, { tint: t, tone: 'r', gap: 1.4, hw: 0.7, w: 1.1 }); }, { card: 1.2, seed: 214 })), o.x, o.y);
    if (!o.off) put(c, keep('act7/dry' + o.kind, () => bake(-23, -2, 46, 50, k => { DRY[o.kind % 4](k); for (const q of [-12, 12]) k.shape(P.rect(q - 1.4, -2, 2.8, 8), { tint: 'sand', w: 0.8 }); }, { seed: 215 + o.kind })), o.x, o.y - 105, { turn: blow });
  };
  A.wrapped = (r, o) => {
    const e = r.world.edie, t = o.off + r.a; if (t > 96 || e.away || e.shape) return; const c = r.c, q = r.pos(e), out = clamp((t - 78) / 18, 0, 1); c.save(); c.globalAlpha = 1 - out;
    put(c, keep('act7/wrap' + o.kind, () => bake(-20, -60, 40, 62, k => { k.shape('M-15 -4Q-18 -40 -10 -52Q0 -60 10 -52Q18 -40 15 -4Q9 -9 5 -4Q0 -9 -5 -4Q-10 -9 -15 -4Z', { tint: ['rose', 'card', 'mist', 'straw'][o.kind % 4], tone: 'r', gap: 1.9, hw: 0.8, w: 1.5 }); k.line('M-7 -44Q-10 -26 -8 -8M6 -46Q10 -24 7 -8', 1); }, { seed: 219 })), q.x + out * 26, q.y - out * 40, { turn: out * 1.4 + Math.sin(t * 0.5) * 0.08 }); c.restore();
  };

  /* ---- 2. the tunnel ---- */
  const bricks = strip('tunnel', 960, S.y - 4, F - S.y + 40, k => {
    k.shape(P.rect(-4, S.y - 6, 970, F - S.y + 48), { tint: '#9a6f56', w: 0, blots: 30 });
    for (let y = S.y + 4, q = 0; y < F + 30; y += 10, q++) { k.line(`M-2 ${y}H964`, 0.7, { even: true }); for (let x = (q % 2) * 12; x < 964; x += 24) k.line(`M${x} ${y - 10}V${y}`, 0.6, { even: true }); }
    for (const x of [0, 480]) { k.shape(P.rect(x + 6, S.y - 6, 26, F - S.y + 44), { tint: 'sienna', tone: 'r', gap: 2, hw: 1, w: 1.5 }); k.shape(P.rect(x, F - 34, 38, 70), { tint: 'pearl', tone: 'r', gap: 2, hw: 0.9, w: 1.4 }); }
    k.line('M-2 96H964', 5); k.line('M-2 96H964', 2.4, { color: 'pearl', even: true }); k.line('M-2 112H964', 3.4); for (let x = 90; x < 960; x += 160) k.shape(P.rect(x, 90, 8, 28), { tint: 'iron', w: 1.1 });
    /* things nobody has ever read, because it was dark */
    k.shape(P.rect(96, 178, 128, 46), { tint: 'card', w: 1.6 }); k.text('NO TAXIS', 160, 208, 21, { font: 'gothic', track: 1 });
    k.shape(P.rect(300, 150, 118, 148), { tint: 'straw', tone: 'br', dark: 0.5, gap: 2.4, hw: 0.6, w: 1.4 }); k.text('MISSING', 359, 180, 20, { font: 'fat', sx: 0.86 }); k.shape(P.rect(326, 190, 66, 58), { tint: 'card', w: 1.1 }); k.shape('M352 246V214Q352 206 358 206Q366 206 366 214V246Z', { tint: 'honey', tone: 'r', gap: 1.6, hw: 0.8, w: 1.2 }); for (const y of [216, 226, 236]) k.line(`M354 ${y}l10 3`, 1.4); k.text('ONE CAT', 359, 268, 15, { font: 'gothic' }); k.text('may answer to an arm', 359, 285, 11, { font: 'text' });
    k.shape(P.rect(560, 330, 132, 34), { tint: 'crimson', w: 1.5 }); k.text('MIND YOUR HEAD', 626, 353, 17, { font: 'gothic', color: 'card' });
    k.shape(P.poly([740, 200], [842, 200], [866, 222], [842, 244], [740, 244]), { tint: 'emerald', w: 1.5 }); k.text('THE SEA', 796, 229, 21, { font: 'gothic', color: 'card' });
  });
  G.SETS.tunnel = { cloth: () => X.cloth('tunnel', k => k.solid(P.rect(S.x - 8, S.y - 8, S.w + 16, 460), 'umber'), { haze: 0 }), back(r) { wind(r, bricks, 960, 1); }, pit: false };
  X.SKIN.setts = (k, w, h) => {
    k.shape(P.rect(0, 0, w, h), { tint: 'iron', w: 0 }); for (let q = 0; q < 4; q++) for (let x = (q % 2) * -9; x < w; x += 18) { const l = Math.max(0, x + 0.8), m = Math.min(w, x + 17.2); if (m - l > 3) k.shape(P.rect(l, 1 + q * 9.4, m - l, 8.6, 3), { tint: k.rng.chance(0.4) ? 'pearl' : 'slate', tone: 'b', gap: 1.8, hw: 0.7, w: 0.9, blots: 2 }); }
    k.line(`M0 0.6H${w}`, 2.2, { even: true });
  };
  A.paw = (r, o) => {
    if (o.x < S.x - 80 || o.x > S.r + 80) return; const c = r.c, u = ease.out(clamp(o.out, 0, 1)), scared = o.state === 'scared';
    put(c, keep('act7/cathole', () => bake(-34, -92, 68, 92, k => { k.shape('M-30 0V-54Q-30 -90 0 -90Q30 -90 30 -54V0Z', { tint: 'pearl', tone: 'r', gap: 2, hw: 0.8, w: 1.6 }); k.shape('M-23 0V-52Q-23 -82 0 -82Q23 -82 23 -52V0Z', { tint: 'ink', w: 1.2 }); }, { card: 0, seed: 220 })), o.x + 30, F);
    if (u < 0.02) return; c.save(); c.beginPath(); c.rect(o.x - 80, F - 96, 134, 98); c.clip(); const bat = o.state === 'out' ? Math.sin(o.t * 0.16) * 8 : 0;
    put(c, keep('act7/paw', () => bake(-62, -64, 116, 66, k => { k.shape('M50 -50Q2 -64 -26 -50Q-58 -42 -58 -17Q-56 0 -38 0Q-22 2 -18 -10Q4 -16 50 -8Z', { tint: 'honey', tone: 'b', gap: 2.4, hw: 1.1, w: 2 }); for (const x of [-12, 6, 24]) k.line(`M${x} -54Q${x - 8} -34 ${x + 2} -13`, 3.6); for (const x of [-48, -38]) k.line(`M${x} -3Q${x - 2} -11 ${x + 2} -16`, 1.7); for (const x of [-54, -44, -33]) k.shape(`M${x} -3.6L${x - 5} 4L${x + 5} -1Z`, { tint: 'card', w: 1.1 }); }, { seed: 221, card: 2 })), o.x + lerp(76, 14, u) + bat, F - 0.5, { turn: scared ? 0.2 : Math.sin(o.t * 0.16) * 0.06 }); c.restore();
  };

  /* ---- 3 and 4. a boarding house with the front off ---- */
  const TOP = 116, LOFT = 304, PAPER = [null, 'mist', 'rose', 'sap', 'straw', null];
  const paper = (k, i, y) => { const t = PAPER[i]; k.shape(P.rect(50, y - TOP, WALL - 50, TOP), { tint: t, w: 0, blots: 16 }); for (let x = 60; x < WALL; x += 22) { if (i % 2) k.line(`M${x} ${y - TOP}V${y - 26}`, 0.9, { even: true, alpha: 0.5 }); else for (let q = 0; q < 4; q++) k.solid(P.star(x + (q % 2) * 11, y - TOP + 14 + q * 20, 3.2, 1.3, 5), ['', '', 'crimson', '', 'honey'][i] || 'teal', 0.6); } k.shape(P.rect(50, y - 24, WALL - 50, 5), { tint: 'umber', tone: 'b', gap: 1.4, hw: 0.7, w: 1 }); k.shape(P.rect(50, y - 19, WALL - 50, 19), { tint: 'sienna', w: 0.9 }); };
  const DOORX = i => (i > 1 ? 676 : 420), hang = (k, x, y, w, h, t) => { k.shape(P.rect(x, y, w, h), { tint: 'gamboge', tone: 'br', gap: 1.6, hw: 0.7, w: 1.2 }); k.shape(P.rect(x + 4, y + 4, w - 8, h - 8), { tint: t, w: 0.9 }); };
  const ROOM = [
    k => { /* the attic */
      k.shape(P.rect(50, -LOFT, WALL - 50, LOFT), { tint: '#c9a27a', tone: 't', dark: 0.8, gap: 3, hw: 0.8, w: 0 }); for (let y = -LOFT + 16; y < -TOP; y += 17) k.line(`M50 ${y}H${WALL}`, 0.8, { alpha: 0.7 });
      for (let x = 70; x < WALL; x += 96) k.shape(P.poly([x, 0], [x, -LOFT], [x + 11, -LOFT], [x + 11, 0]), { tint: 'umber', tone: 'r', gap: 1.8, hw: 0.9, w: 1.3 }); for (const y of [-TOP - 8, -TOP - 104]) k.shape(P.rect(50, y, WALL - 50, 10), { tint: 'umber', tone: 'b', gap: 1.6, hw: 0.8, w: 1.3 });
      k.shape('M196 -300L206 -262L190 -230L214 -204L208 -178L240 -190L262 -172L282 -196L312 -188L304 -220L326 -244L308 -268L322 -300Z', { tint: '#6f93a8', tone: 't', dark: 0.6, gap: 2.4, hw: 0.7, w: 2 }); for (const [x, y] of [[232, -262], [276, -232], [258, -206]]) k.shape(P.star(x, y, 5, 1.8, 5), { tint: 'card', w: 0.8 }); k.line('M240 -190L246 -166M282 -196L290 -176M208 -178L200 -160', 1.6);
      k.shape(P.rect(560, -58, 86, 58), { tint: 'iron', tone: 'br', gap: 2, hw: 1, w: 1.5 }); k.text('TANK', 603, -24, 16, { font: 'gothic', color: 'card' }); k.shape(P.rect(364, -38, 60, 38), { tint: 'honey', tone: 'br', gap: 2, hw: 0.9, w: 1.4 }); k.line('M364 -26H424M394 -38V0', 1.1); k.shape('M660 0L668 -70Q672 -84 680 -84Q688 -84 692 -70L700 0Z', { tint: 'card', tone: 'r', gap: 1.8, hw: 0.7, w: 1.4 });
    },
    k => { /* somebody is in the bath */
      paper(k, 1, 0); k.shape('M560 -34Q560 -4 586 -4H664Q690 -4 692 -42H686Q684 -34 678 -34Z', { tint: 'card', tone: 'b', gap: 1.8, hw: 0.8, w: 1.6 }); for (const x of [582, 668]) k.shape(P.circle(x, -3, 4), { tint: 'gamboge', w: 1 }); k.shape(P.circle(640, -48, 12), { tint: 'flesh', tone: 'round', gap: 1.6, hw: 0.7, w: 1.4 }); k.shape('M627 -50Q628 -64 640 -64Q652 -64 653 -50Q640 -56 627 -50Z', { tint: 'carmine', w: 1.2 }); for (const q of [-4, 4]) k.solid(P.circle(640 + q, -48, 1.5), 'ink'); k.shape(P.oval(640, -41, 2.4, 3), { tint: 'wine', w: 0.8 }); k.shape(P.scallop(566, -34, 680, -34, 9, 3), { tint: 'card', w: 1.1 });
      hang(k, 100, -98, 46, 36, 'sky'); k.shape(P.rect(352, -86, 40, 3), { tint: 'umber', w: 1 }); k.shape('M356 -84H388V-46H356Z', { tint: 'crimson', tone: 'r', gap: 1.8, hw: 0.8, w: 1.2 }); k.shape('M470 0V-40H510V0Z', { tint: 'card', tone: 'r', gap: 1.8, hw: 0.7, w: 1.4 }); k.shape(P.oval(490, -42, 24, 5), { tint: 'card', w: 1.4 }); k.line('M490 -100V-70M482 -70H498', 1.6);
    },
    k => { /* somebody is trying to sleep */
      paper(k, 2, 0); k.shape(P.rect(120, -52, 8, 52), { tint: 'umber', w: 1.2 }); k.shape(P.rect(300, -40, 8, 40), { tint: 'umber', w: 1.2 }); k.shape('M128 -30H300V-14H128Z', { tint: 'card', tone: 'b', gap: 1.8, hw: 0.8, w: 1.4 }); k.shape('M168 -34Q230 -46 298 -32V-16H168Z', { tint: 'teal', tone: 'b', gap: 2, hw: 0.9, w: 1.5 }); for (let x = 184; x < 296; x += 22) k.line(`M${x} -38V-17`, 0.9); k.shape(P.oval(148, -35, 17, 7), { tint: 'card', w: 1.2 }); k.shape(P.circle(152, -43, 11), { tint: 'flesh', tone: 'round', gap: 1.6, hw: 0.7, w: 1.4 }); k.shape('M141 -46Q144 -58 156 -55Q172 -58 178 -44Q166 -50 162 -46Q152 -51 141 -46Z', { tint: 'crimson', w: 1.2 }); k.shape(P.circle(179, -42, 3.6), { tint: 'card', w: 0.9 }); k.line('M146 -42q3 2 5 0M155 -42q3 2 5 0', 1.3);
      hang(k, 210, -100, 58, 40, 'straw'); k.shape(P.rect(366, -96, 74, 96), { tint: 'umber', tone: 'r', gap: 2, hw: 0.9, w: 1.6 }); k.line('M403 -92V-4M372 -90H398V-6H372ZM408 -90H434V-6H408Z', 1); k.shape(P.circle(399, -48, 2), { tint: 'gamboge', w: 0.7 }); k.shape(P.circle(407, -48, 2), { tint: 'gamboge', w: 0.7 });
    },
    k => { /* the good room */
      paper(k, 3, 0); k.shape(P.rect(110, -64, 104, 64), { tint: 'umber', tone: 'r', gap: 2, hw: 0.9, w: 1.6 }); k.shape(P.rect(104, -36, 116, 9), { tint: 'card', w: 1.2 }); for (let x = 110; x < 218; x += 7) k.line(`M${x} -36V-28`, 1); k.shape(P.rect(134, -86, 30, 20), { tint: 'card', w: 1 }); k.shape('M276 0L282 -26H306L312 0Z', { tint: 'teal', tone: 'r', gap: 1.7, hw: 0.8, w: 1.4 }); for (const [a, b] of [[-26, -66], [-14, -80], [0, -86], [14, -80], [27, -62]]) k.shape(`M294 -26Q${294 + a * 0.4} ${b * 0.7} ${294 + a} ${b}Q${294 + a * 0.9} ${b * 0.5} 298 -26Z`, { tint: 'emerald', w: 1.1 });
      hang(k, 356, -102, 44, 54, 'blush'); hang(k, 420, -96, 34, 40, 'sky'); k.shape('M452 0V-30Q452 -46 468 -46Q484 -46 484 -30', { tint: null, card: false, w: 0 }); k.shape(P.rect(60, -88, 30, 88), { tint: 'umber', tone: 'r', gap: 2, hw: 0.9, w: 1.5 }); k.shape(P.circle(75, -70, 10), { tint: 'card', w: 1.2 }); k.line('M75 -70V-77M75 -70L80 -68', 1.1); k.shape(P.circle(75, -30, 6), { tint: 'gamboge', w: 1 }); k.line('M75 -52V-34', 1.2);
    },
    k => { /* tomorrow's breakfast, begun */
      paper(k, 4, 0); k.shape(P.rect(96, -62, 128, 62), { tint: 'iron', tone: 'br', gap: 2, hw: 1, w: 1.7 }); for (const x of [106, 166]) k.shape(P.rect(x, -46, 48, 34, 2), { tint: 'slate', w: 1.2 }); k.shape('M126 -62V-90H140V-62Z', { tint: 'iron', w: 1.3 }); k.shape('M160 -66H204V-84H160Z', { tint: 'pearl', tone: 'r', gap: 1.6, hw: 0.8, w: 1.4 }); k.line('M204 -78Q214 -78 214 -70', 2.4); k.shape(P.rect(290, -100, 132, 100), { tint: 'sand', tone: 'r', gap: 2.2, hw: 0.8, w: 1.5 }); for (const y of [-74, -48]) { k.shape(P.rect(294, y, 124, 4), { tint: 'umber', w: 0.9 }); for (let x = 306; x < 412; x += 21) k.shape(P.circle(x, y - 10, 9), { tint: 'card', w: 1.1 }); } k.line('M356 -40V-4', 1.1); k.shape(P.rect(66, -96, 20, 30), { tint: 'card', w: 1 }); k.text('25', 76, -76, 12, { font: 'gothic' });
    },
    k => { /* the cellar, and what runs it */
      k.shape(P.rect(50, -TOP, WALL - 50, TOP), { tint: '#8d6a55', w: 0, blots: 14 }); for (let y = -TOP + 8, q = 0; y < 0; y += 9, q++) { k.line(`M50 ${y}H${WALL}`, 0.7, { even: true }); for (let x = 50 + (q % 2) * 11; x < WALL; x += 22) k.line(`M${x} ${y - 9}V${y}`, 0.6, { even: true }); }
      for (const [x, t] of [[84, 'umber'], [128, 'sienna']]) { k.shape(`M${x - 18} 0Q${x - 25} -26 ${x - 18} -50H${x + 18}Q${x + 25} -26 ${x + 18} 0Z`, { tint: t, tone: 'column', gap: 1.8, hw: 0.9, angle: 0.25, w: 1.5 }); k.line(`M${x - 22} -14H${x + 22}M${x - 22} -36H${x + 22}`, 2); }
      k.shape('M640 0L652 -30Q668 -44 690 -30L716 0Z', { tint: 'ink', tone: 't', w: 1.4 }); k.line('M664 -14l6 -5M680 -20l6 4M694 -10l5 -4M672 -28l5 2', 1.4, { color: 'pearl' });
    },
  ];
  const storey = i => keep('act7/room' + i, () => bake(50, i ? -TOP : -LOFT, WALL - 50 + 8, i ? TOP : LOFT, k => { ROOM[i](k); k.shape(P.rect(WALL - 6, i ? -TOP : -LOFT, 12, i ? TOP : LOFT), { tint: 'umber', tone: 'r', gap: 1.6, hw: 0.8, w: 1.3 }); }, { card: 0, seed: 230 + i, grain: 0.5 }));
  const well = () => keep('act7/well', () => bake(WALL + 6, 0, 124, 128, k => { k.shape(P.rect(WALL + 6, 0, 124, 128), { tint: '#6f5a50', w: 0 }); for (let y = 8, q = 0; y <= 128; y += 10, q++) { k.line(`M${WALL + 6} ${y}H${WALL + 130}`, 0.7, { even: true }); for (let x = WALL + 6 + (q % 2) * 12; x < WALL + 130; x += 24) k.line(`M${x} ${y - 10}V${y}`, 0.6, { even: true }); } for (const x of [WALL + 9, WALL + 118]) k.shape(P.rect(x, 0, 5, 128), { tint: 'iron', w: 1 }); }, { card: 0, seed: 236 }));
  G.SETS.house7 = { cloth: () => X.cloth('house7', k => k.solid(P.rect(S.x - 8, S.y - 8, S.w + 16, 460), 'umber'), { haze: 0 }), pit: false };
  X.SKIN.joist = (k, w, h) => { k.shape(P.rect(0, 0, w, 4.4), { tint: 'sand', tone: 'b', gap: 1.4, hw: 0.7, w: 1.2 }); k.shape(P.rect(0, 4, w, h - 4), { tint: 'umber', w: 1 }); for (let x = 8; x < w - 6; x += 26) k.shape(P.rect(x, 4, 8, h - 4), { tint: 'sienna', w: 0.9 }); };
  X.SKIN.cellar = (k, w, h) => { k.shape(P.rect(0, 0, w, h), { tint: 'slate', w: 1.3 }); for (let x = 0; x < w; x += 44) k.shape(P.rect(x + 1, 1, 42, 13), { tint: 'pearl', tone: 'b', gap: 1.8, hw: 0.8, w: 1.1 }); };
  A.rooms = (r, o) => {
    const c = r.c, w = r.world, gy = gone(r, 'y'), t = r.t;
    for (let y = -(((gy) % 128) + 128) % 128 + S.y - 128; y < F + 34; y += 128) put(c, well(), 0, y);
    FLOOR.forEach((q, i) => {
      const y = q - gy; if (y < S.y - 14 || y - TOP > F + 40) return; put(c, storey(i), 0, y); if (i < 5) shut(r, y, w.lift.loose, i);
      if (i && i < 5) {                                              // a door, and what comes out of it
        const x = DOORX(i), t0 = r.d.tick - (o.teaAt || 0) + r.a, open = o.tea === i ? clamp(Math.min(t0, 130 - t0) / 14, 0, 1) : 0;
        put(c, keep('act7/doorway', () => bake(-24, -84, 48, 86, k => { k.shape(P.rect(-21, -82, 42, 82), { tint: 'card', w: 1.3 }); k.shape(P.rect(-17, -78, 34, 78), { tint: 'ink', w: 1 }); }, { card: 0, seed: 237 })), x, y);
        if (open < 0.95) put(c, keep('act7/leaf', () => bake(-2, -80, 38, 82, k => { k.shape(P.rect(0, -78, 34, 78), { tint: 'emerald', tone: 'r', gap: 1.8, hw: 0.8, w: 1.4 }); k.line(P.rect(6, -70, 22, 26), 0.9); k.line(P.rect(6, -36, 22, 28), 0.9); k.shape(P.circle(28, -40, 2), { tint: 'gamboge', w: 0.8 }); }, { card: 0, seed: 238 })), x - 17, y, { sx: lerp(1, 0.12, open) });
        if (open > 0.3) { const out = ease.back(clamp((open - 0.3) / 0.7, 0, 1)), s = i > 1 ? -1 : 1; put(c, keep('act7/tea', () => bake(-10, -26, 74, 46, k => { k.shape('M-8 -6H30Q36 -8 40 -4V6Q34 8 28 6H-8Z', { tint: 'plum', tone: 'b', gap: 1.6, hw: 0.8, w: 1.4 }); k.shape('M36 -7H43V8H36Z', { tint: 'card', w: 1 }); k.shape(P.circle(47, 1, 5.4), { tint: 'flesh', w: 1.2 }); k.shape(P.oval(50, -5, 13, 3), { tint: 'card', w: 1.2 }); k.shape('M42 -18H58Q58 -7 50 -7Q42 -7 42 -18Z', { tint: 'card', tone: 'r', gap: 1.4, hw: 0.7, w: 1.3 }); k.line('M58 -16Q64 -14 57 -10', 1.6); }, { seed: 239 })), x + s * lerp(-20, 6, out), y - 44, { sx: s }); smoke2(c, x + s * (6 + 50 * 1), y - 66, t); }
      }
      if (i === 5) boiler(r, 330, y, o.hot);
    });
    /* hot air, going up through somebody else's evening */
    if (o.hot) { c.save(); c.lineCap = 'round'; for (let i = 1; i < 6; i++) { const x = (HOLE[i - 1][0] + HOLE[i - 1][1]) / 2, y = FLOOR[i] - gy; for (let q = 0; q < 5; q++) { const u = ((t * 0.012 + q / 5) % 1), yy = y - 6 - u * 116, xx = x - 44 + q * 22; c.globalAlpha = 0.6 * Math.sin(u * Math.PI); c.strokeStyle = PAL.card; c.lineWidth = 3; c.beginPath(); c.moveTo(xx, yy); c.bezierCurveTo(xx + 9, yy - 8, xx - 9, yy - 16, xx, yy - 26); c.stroke(); } } c.restore(); }
    void w;
  };
  /* A gate on every floor, and what it says there. When the house jumps, the gates go up and the notices hang by a corner. */
  const shut = (r, y, loose, i) => {
    const c = r.c, u = clamp((loose - i * 2) / 12, 0, 1), up = ease.back(u), swing = loose ? 0.95 * u + Math.sin(loose * 0.16) * 0.5 * Math.exp(-loose * 0.02) * u : 0;
    put(c, keep('act7/notice', () => bake(-8, -8, 86, 44, k => { k.shape(P.rect(-5, -5, 78, 33, 2), { tint: 'card', tone: 'b', gap: 1.8, hw: 0.7, w: 1.3 }); k.text('OUT OF', 34, 9.6, 12.5, { font: 'gothic', color: 'crimson' }); k.text('ORDER', 34, 23, 12.5, { font: 'gothic', color: 'crimson' }); k.shape(P.circle(0, 0, 1.9), { tint: 'gamboge', w: 0.7 }); }, { card: 1, seed: 244 })), 768, y - 84, { turn: swing });          // it hangs from the nail
   
    c.save(); c.translate(WALL + 5, y - TOP + 12); c.scale(1, lerp(1, 0.16, up)); put(c, keep('act7/gate', () => bake(-9, -2, 18, TOP - 10, k => {
      const h = TOP - 14; for (const x of [-6, 6]) k.line(`M${x} 0V${h}`, 2, { even: true, color: 'umber' }); for (let q = 0; q < h - 8; q += 14) k.line(`M-6 ${q}L6 ${q + 14}M6 ${q}L-6 ${q + 14}`, 1.5, { even: true, color: 'gamboge' });
    }, { card: 1, seed: 243 })), 0, 0); c.restore();
  };
  const smoke2 = (c, x, y, t) => { c.save(); c.strokeStyle = PAL.card; c.lineWidth = 1.6; c.lineCap = 'round'; for (const q of [-3, 3]) { const s = Math.sin(t * 0.1 + q); c.globalAlpha = 0.7; c.beginPath(); c.moveTo(x + q, y); c.quadraticCurveTo(x + q + 4 * s, y - 7, x + q, y - 13); c.stroke(); } c.restore(); };
  const boiler = (r, x, y, hot) => { const c = r.c, b = hot ? Math.sin(r.t * 0.6) * 1.4 : 0; put(c, keep('act7/boiler', () => bake(-54, -112, 108, 114, k => { k.shape('M-10 -84V-112H10V-84Z', { tint: 'iron', tone: 'r', gap: 1.7, hw: 0.9, w: 1.4 }); k.shape('M-44 -6V-58Q-44 -88 0 -88Q44 -88 44 -58V-6Z', { tint: 'sienna', tone: 'column', gap: 2.2, hw: 1, angle: 0.25, w: 1.8 }); k.line('M-44 -58H44M-44 -20H44', 1.6); for (let i = -4; i <= 4; i++) k.shape(P.circle(i * 10, -58, 1.8), { tint: 'pearl', w: 0.7 }); for (const q of [-36, 28]) k.shape(P.rect(q, -7, 9, 8), { tint: 'iron', w: 1.1 }); k.shape(P.circle(24, -72, 8), { tint: 'card', w: 1.2 }); k.line('M24 -72L29 -77', 1.4); k.shape(P.rect(-20, -48, 34, 24, 3), { tint: 'gamboge', w: 1.5 }); k.shape('M-14 -26Q-16 -36 -9 -38Q-8 -44 -2 -44Q0 -38 5 -40Q9 -34 7 -26Z', { tint: 'crimson', w: 1 }); }, { seed: 240 })), x, y, { sx: 1 + b * 0.012, sy: 1 - b * 0.012 }); if (hot) { smoke(r, x - 34, y - 70, 3); smoke(r, x + 34, y - 70, 5); } };
  A.lift = (r, o) => {
    const c = r.c, q = r.pos(o.solid), x = q.x + 50, y = q.y, tug = o.up ? Math.sin(r.t * 0.35) * 3 : 0;
    c.save(); c.strokeStyle = PAL.ink; c.lineWidth = 3.6; c.beginPath(); c.moveTo(x + 30 + tug * 0.3, S.y); c.lineTo(x + 30, F + 34); c.stroke(); c.strokeStyle = PAL.sand; c.lineWidth = 2.2; c.stroke(); c.strokeStyle = PAL.umber; c.lineWidth = 0.9; for (let i = -1; i < 44; i++) { const yy = S.y + i * 9 - (((o.pull * 1.3) % 9) + 9) % 9; c.beginPath(); c.moveTo(x + 28.6, yy); c.lineTo(x + 31.6, yy + 3.4); c.stroke(); } c.restore();
    put(c, keep('act7/liftback', () => bake(-52, -106, 104, 118, k => { k.line('M-46 0V-96M46 0V-96', 3); k.shape(P.rect(-50, -104, 100, 9), { tint: 'gamboge', tone: 'b', gap: 1.6, hw: 0.8, w: 1.4 }); for (let i = 0; i < 6; i++) k.line(`M${-46 + i * 15.3} -95L${-30.6 + i * 15.3} -70M${-30.6 + i * 15.3} -95L${-46 + i * 15.3} -70`, 1); k.shape(P.rect(-50, 0, 100, 10), { tint: 'gamboge', tone: 'b', gap: 1.6, hw: 0.8, w: 1.5 }); k.text('ONE PERSON', 0, 7.8, 8.4, { font: 'gothic' }); }, { card: 1.4, seed: 241 })), x, y, { turn: o.heavy ? Math.sin(r.t * 0.9) * 0.012 : 0 });
  };

  /* ---- 5. the same sea, going past ---- */
  const scenery = (name, x, y, w, h, draw, o) => () => keep('act7/' + name, () => bake(x, y, w, h, draw, Object.assign({ seed: 250 + name.length }, o)));
  const cloud7 = scenery('cloud7', 30, CLOUD - 12, SHORE[1] + 66, 54, k => {
    const q = k.rng, end = SHORE[1] + 84; let x = 40, d = `M40 ${CLOUD + 8}`; while (x < end) { const w = q.range(28, 48); d += `Q${x + w / 2} ${CLOUD - q.range(3, 8)} ${x + w} ${CLOUD + 1}`; x += w; }
    d += `Q${x + 12} ${CLOUD + 6} ${x} ${CLOUD + 14}`; while (x > 44) { const w = q.range(36, 66); d += `Q${x - w / 2} ${CLOUD + q.range(26, 38)} ${x - w} ${CLOUD + 14}`; x -= w; }
    k.shape(d + 'Z', { tint: '#eceaf3', tone: 'b', dark: 0.9, gap: 2.2, hw: 0.9, angle: 0, w: 1.5, hc: 'night' }); for (let a = 56; a < end - 20; a += q.range(26, 44)) k.line(`M${a} ${CLOUD + q.range(9, 15)}Q${a + 9} ${CLOUD + q.range(4, 8)} ${a + 20} ${CLOUD + q.range(9, 13)}`, 0.9, { color: 'slate' });
  });
  A.cloud = (r, s) => {
    const c = r.c, x0 = -gone(r); s.dent = approach(s.dent || 0, r.world.gus.ground === s ? 1 : 0, 0.12 * r.dt); const y = s.dent * 3 + Math.sin(r.t * 0.025) * 0.8;
    c.save(); c.strokeStyle = 'rgba(27,20,16,0.45)'; c.lineWidth = 0.9; for (let x = 120; x < SHORE[1] + 80; x += 210) { const q = x + x0; if (q < S.x || q > S.r) continue; c.beginPath(); c.moveTo(q, S.y); c.lineTo(q, CLOUD + 2 + y); c.stroke(); } c.restore();
    put(c, cloud7(), x0, y);
  };
  const deep = t => keep('act7/buoy/' + t, () => bake(-52, -68, 104, 88, k => {
    k.shape('M-22 0Q-24 14 0 16Q24 14 22 0Z', { tint: 'crimson', tone: 'b', gap: 1.8, hw: 0.8, w: 1.4 }); k.shape('M-18 0L-7 -34H7L18 0Z', { tint: 'card', tone: 'r', gap: 1.8, hw: 0.7, w: 1.4 }); k.shape('M-14 -12L-10.6 -23H10.6L14 -12Z', { tint: 'crimson', w: 1 });
    k.shape(P.rect(-48, -62, 96, 27, 2), { tint: 'card', w: 1.6 }); k.line(P.rect(-45, -59, 90, 21, 1), 0.8); k.text(t, 0, -42.6, 17, { font: 'gothic', color: 'prussian' });
  }, { seed: 256 }));
  A.deepEnd = r => { const c = r.c, sea = r.world.sea; [['DEEP END', 800], ['DEEPER END', 1300]].forEach(([t, x0], i) => { const x = x0 - gone(r); if (x > S.x - 60 && x < S.r + 60) put(c, deep(t), x, sea.at(x) - 2, { turn: Math.sin(r.t * 0.04 + i * 2) * 0.09 }); }); };
  /* All he has is what the bus company left him. */
  const raft = scenery('raft', -58, -132, 132, 148, k => {
    k.line('M-41 0V-128', 5, { even: true }); k.line('M-41 0V-128', 2.4, { color: 'pearl', even: true });
    k.shape(P.rect(-55, -128, 30, 32, 2), { tint: 'crimson', w: 1.5 }); k.text('BUS', -40, -114.6, 11.4, { font: 'gothic', color: 'card' }); k.text('STOP', -40, -102.6, 11.4, { font: 'gothic', color: 'card' });
    k.shape(P.rect(-56, -92, 32, 25, 1), { tint: 'card', w: 1.3 }); k.text('LAST', -40, -82, 9.6, { font: 'gothic' }); k.text('GONE', -40, -72, 9.6, { font: 'gothic', color: 'crimson' });
    for (let i = 0; i < 7; i++) k.shape(P.rect(-52 + i * 17.4, -6 + (i % 2) * 0.8, 16.6, 13, 5), { tint: i % 3 ? 'sienna' : 'umber', tone: 'b', gap: 1.6, hw: 0.8, w: 1.3 }); k.line('M-50 -1Q8 2 68 -1', 2.2, { color: 'sand' });
    k.shape(P.rect(-30, -24, 23, 18, 2), { tint: 'honey', tone: 'br', gap: 1.6, hw: 0.8, w: 1.2 }); k.line('M-24 -24Q-24 -29 -18.5 -29Q-13 -29 -13 -24', 1.6); k.line('M-30 -15H-7', 1);          // and his sandwiches
  });
  A.derek = (r, o) => {
    if (o.out < 0.01) return; const c = r.c, x = S.x + lerp(-92, 78, ease.out(o.out)), y = r.world.sea.at(x) - 3 + Math.sin(r.t * 0.05) * 1.6;
    G.art3.blow(r, o); c.save(); c.translate(x, y); c.rotate(Math.sin(r.t * 0.04 + 1) * 0.022 - o.gale * 0.03); put(c, raft(), 0, 0); G.art3.derek(r, { x: 6, feet: -5, face: 1, to: null, turn: o.turn, t: o.age, puffed: 0 }); c.restore();
  };
  A.rollers = r => rollers(r);

  /* ---- 6. two more sets, joined at the hatch ---- */
  const flock = 'M0 -15Q9 -6 5 3Q12 1 9 9Q4 12 1 7V15H-1V7Q-4 12 -9 9Q-12 1 -5 3Q-9 -6 0 -15Z';
  const frame = (k, x, y, w, h, t) => { k.line(`M${x + 8} ${y}L${x + w / 2} ${y - 16}L${x + w - 8} ${y}`, 0.9); k.shape(P.rect(x, y, w, h, 1), { tint: 'honey', tone: 'br', gap: 1.7, hw: 0.8, w: 1.4 }); k.shape(P.rect(x + 6, y + 6, w - 12, h - 12), { tint: t, tone: 'br', dark: 0.4, gap: 2, hw: 0.6, w: 1 }); };
  const both7 = scenery('both7', 36, S.y - 6, 1730, F - S.y + 10, (k, c) => {
    /* the good wallpaper */
    k.shape(P.rect(30, S.y - 10, HATCH - 22, F - S.y + 18), { tint: '#96505a', w: 0, blots: 26 }); for (let x = 66, q = 0; x < HATCH; x += 40, q++) for (let y = 66 + (q % 2) * 25; y < F - 90; y += 50) k.at(x, y, () => k.solid(flock, '#b06a70', 0.85));
    k.shape(P.rect(30, S.y + 40, HATCH - 24, 6), { tint: 'honey', tone: 'b', gap: 1.4, hw: 0.8, w: 1.2 }); k.shape(P.rect(30, F - 84, HATCH - 24, 90), { tint: 'umber', tone: 'b', dark: 0.7, gap: 2.2, hw: 0.8, w: 1.5 }); k.shape(P.rect(30, F - 88, HATCH - 24, 7), { tint: 'honey', w: 1.2 }); for (let x = 48; x < HATCH - 40; x += 62) k.line(P.rect(x, F - 72, 48, 62), 1);
    frame(k, 96, 108, 76, 92, 'bottle'); k.at(134, 158, () => { k.shape('M-22 34Q-20 14 0 12Q20 14 22 34Z', { tint: 'ink', w: 1 }); k.shape('M-13 -4Q-14 -22 0 -22Q14 -22 13 -4Q12 12 0 14Q-12 12 -13 -4Z', { tint: 'blush', w: 1.2 }); k.shape('M-17 4Q-8 -3 0 2Q8 -3 17 4Q8 11 0 6Q-8 11 -17 4Z', { tint: 'card', w: 1.1 }); for (const x of [-5, 5]) k.solid(P.circle(x, -7, 1.6), 'ink'); }); k.shape(P.rect(98, 204, 72, 14, 1), { tint: 'card', w: 1 }); k.text('THE MANAGEMENT', 134, 214.4, 8.4, { font: 'gothic' });
    frame(k, 372, 112, 98, 62, 'sky'); k.at(421, 143, () => { k.shape('M-26 0Q-10 -17 16 -8Q24 -4 26 2Q14 15 -8 11Q-20 8 -26 0Z', { tint: 'pearl', tone: 'b', gap: 1.6, hw: 0.7, w: 1.3 }); k.shape('M-24 0L-38 -10V11Z', { tint: 'pearl', w: 1.2 }); k.solid(P.circle(15, -2, 2), 'ink'); k.line('M7 -9Q2 0 7 9', 1); }); k.shape(P.rect(394, 178, 54, 13, 1), { tint: 'card', w: 1 }); k.text('OFF', 421, 188, 9.6, { font: 'gothic', color: 'crimson' });
    k.shape(P.rect(548, 98, 104, 108, 2), { tint: 'sand', w: 1.6 }); k.shape(P.rect(555, 105, 90, 94), { tint: 'iron', tone: 'br', gap: 2.4, hw: 0.6, w: 1.1 }); k.text('TODAY', 600, 125, 15, { font: 'gothic', color: 'card' }); k.text('Soup', 600, 146, 19, { font: 'text', color: 'card' }); k.text('TOMORROW', 600, 166, 13, { font: 'gothic', color: 'card' }); k.text('Soup', 600, 188, 19, { font: 'text', color: 'card' });
    k.shape(P.rect(706, 104, 104, 46, 2), { tint: 'card', w: 1.7 }); k.line(P.rect(710, 108, 96, 38, 1), 0.9, { color: 'crimson' }); k.text('DISHES', 752, 126, 18, { font: 'fat', sx: 0.9 }); k.text('ONLY', 752, 142, 14, { font: 'gothic' }); k.shape('M786 122H794V116L804 127L794 138V132H786Z', { tint: 'crimson', w: 1 });
    for (const x of [286, 506, 690]) { k.shape(`M${x - 5} 176H${x + 5}V152H${x - 5}Z`, { tint: 'gamboge', w: 1.1 }); k.line(`M${x} 158Q${x + 14} 156 ${x + 13} 142`, 2.2); k.shape(`M${x + 5} 141Q${x + 2} 124 ${x + 13} 118Q${x + 24} 124 ${x + 21} 141Z`, { tint: 'straw', tone: 'b', dark: 0.3, gap: 1.8, hw: 0.6, w: 1.2 }); }
    /* and a stable */
    const X0 = HATCH + 20, X1 = 1770; k.shape(P.rect(X0, S.y - 10, X1 - X0, F - S.y + 18), { tint: '#a97e57', w: 0, blots: 30 }); for (let x = X0 + 6; x < X1; x += 29) { k.line(`M${x} ${S.y - 6}V${F + 4}`, 1.1, { even: true }); for (let i = 0; i < 4; i++) { const y = k.rng.range(S.y + 10, F - 20); k.line(`M${x + 6} ${y}q7 ${k.rng.range(-5, 5)} 15 0`, 0.7, { alpha: 0.7 }); } }
    for (const x of [1120, 1420]) k.shape(P.rect(x, S.y - 10, 20, F - S.y + 18), { tint: 'umber', tone: 'r', gap: 1.9, hw: 0.9, w: 1.6 }); k.shape(P.rect(X0, 92, X1 - X0, 17), { tint: 'umber', tone: 'b', gap: 1.9, hw: 0.9, w: 1.6 }); for (const x of [1120, 1420]) for (const s2 of [-1, 1]) k.shape(P.poly([x + 10 + s2 * 10, 150], [x + 10 + s2 * 52, 108], [x + 10 + s2 * 64, 108], [x + 10 + s2 * 10, 164]), { tint: 'umber', w: 1.3 });
    for (let i = 0; i < 90; i++) { const x = k.rng.range(X0 + 6, 1410), y = 92 + k.rng.range(-3, 2); k.line(`M${x} ${y}q${k.rng.range(-8, 8)} ${k.rng.range(6, 16)} ${k.rng.range(-12, 12)} ${k.rng.range(16, 34)}`, 1.1, { color: i % 3 ? 'honey' : 'gamboge' }); }
    /* the rack, and what is in it */
    k.shape(P.rect(886, 172, 150, 30, 2), { tint: 'card', w: 1.7 }); k.text('STABLE DIET', 961, 194, 20, { font: 'gothic' }); for (let i = 0; i < 110; i++) { const x = k.rng.range(890, 1032); k.line(`M${x} 268q${k.rng.range(-8, 8)} -26 ${k.rng.range(-14, 14)} ${k.rng.range(-52, -34)}`, 1.3, { color: ['honey', 'gamboge', 'sand'][i % 3] }); }
    k.shape(P.rect(882, 262, 158, 8), { tint: 'umber', w: 1.3 }); for (let x = 888; x < 1040; x += 15) k.line(`M${x} 228V264`, 2.4); k.line('M882 230H1040', 2.6);
    /* two who live here. They have seen a nativity from the back. */
    for (const [x, t, ox] of [[1180, 'sienna', 1], [1366, 'slate', 0]]) {
      k.shape(P.rect(x - 46, 210, 92, 214), { tint: 'ink', w: 1.2 });
      k.at(x, 282, () => { const m = { tint: t, tone: 'r', gap: 1.9, hw: 0.9, w: 1.6 }; if (ox) { k.shape('M-20 -24Q-42 -26 -42 -46Q-34 -36 -16 -36Z', { tint: 'card', tone: 'b', gap: 1.5, hw: 0.7, w: 1.3 }); k.shape('M20 -24Q42 -26 42 -46Q34 -36 16 -36Z', { tint: 'card', tone: 'b', gap: 1.5, hw: 0.7, w: 1.3 }); } for (const e of [-1, 1]) k.shape(ox ? `M${e * 18} -20Q${e * 38} -22 ${e * 38} -10Q${e * 28} -6 ${e * 18} -10Z` : `M${e * 8} -30Q${e * 14} -70 ${e * 24} -64Q${e * 28} -44 ${e * 18} -26Z`, m); k.shape('M-22 -24Q-20 -40 0 -40Q20 -40 22 -24L17 18Q16 38 0 38Q-16 38 -17 18Z', m); k.shape('M-18 14Q0 6 18 14Q20 40 0 40Q-20 40 -18 14Z', { tint: 'card', tone: 'b', gap: 1.7, hw: 0.7, w: 1.4 }); for (const e of [-1, 1]) { k.solid(P.oval(e * 7, 24, 2.4, 3.2), 'ink'); k.shape(P.oval(e * 11, -12, 4.6, 5.2), { tint: 'card', w: 1.1 }); k.solid(P.circle(e * 11 - 1.6, -11, 2.3), 'ink'); k.line(`M${e * 6} -18Q${e * 12} -${ox ? 20 : 23} ${e * 17} -16`, 1.6); } k.line('M-7 33Q2 37 9 32', 1.4); });
      k.shape(P.rect(x - 48, 316, 96, 110), { tint: 'sand', tone: 'r', gap: 2.2, hw: 0.8, w: 1.6 }); k.line(`M${x - 44} 320L${x + 44} 420M${x + 44} 320L${x - 44} 420`, 2.4); k.shape(P.rect(x - 50, 312, 100, 9), { tint: 'umber', w: 1.4 });
    }
    k.line('M1270 109V148', 1.1); k.shape(P.star(1270, 168, 26, 10, 5), { tint: 'gamboge', tone: 'br', gap: 1.7, hw: 0.8, w: 1.7 }); k.line('M1270 109V143', 1);
    /* the way out */
    k.shape(P.rect(1508, 152, 190, 280), { tint: '#2f6078', tone: 't', dark: 0.5, gap: 2.6, hw: 0.7, w: 2 }); for (const [x, y, q] of [[1536, 184, 4], [1590, 170, 3], [1650, 192, 4.4], [1616, 222, 3], [1562, 234, 3.4], [1674, 240, 3]]) k.shape(P.star(x, y, q, 1.4, 5, x), { tint: 'card', w: 0.7 });
    k.shape(P.rect(1510, 330, 186, 100), { tint: '#8c7f86', w: 1 }); for (let x = 1510; x < 1690; x += 62) { k.shape(P.poly([x, 330], [x, 292], [x + 31, 270], [x + 62, 292], [x + 62, 330]), { tint: ['#a7a2b4', '#b8a6a6', '#8fa5b5'][(x / 62 | 0) % 3], tone: 'r', gap: 2.4, hw: 0.7, w: 1.1 }); k.shape(P.rect(x + 24, 298, 14, 18), { tint: 'straw', w: 0.9 }); }
    k.shape(P.rect(1470, 148, 40, 282), { tint: 'sand', tone: 'r', gap: 2, hw: 0.9, w: 1.7 }); k.line('M1474 152L1506 288M1506 152L1474 288M1474 292L1506 426', 2); k.shape(P.rect(1698, 148, 40, 282), { tint: 'sand', tone: 'r', gap: 2, hw: 0.9, w: 1.7 }); k.line('M1702 152L1734 288M1734 152L1702 288M1734 292L1702 426', 2);
    k.line('M1556 108V118M1650 108V118', 1.4); k.shape(P.rect(1540, 116, 126, 30, 2), { tint: 'card', w: 1.7 }); k.text('THIS WAY OUT', 1603, 137, 17, { font: 'gothic' }); void c;
  }, { card: 0, grain: 0.5 });
  G.SETS.rest7 = { cloth: () => X.cloth('house7', k => k.solid(P.rect(S.x - 8, S.y - 8, S.w + 16, 460), 'umber'), { haze: 0 }), back(r) { put(r.c, both7(), -gone(r), 0); }, pit: false };
  X.SKIN.tiles = (k, w, h) => { k.shape(P.rect(0, 0, w, h), { tint: 'card', w: 1.4 }); for (let q = 0; q < 2; q++) for (let x = q * 24; x < w; x += 48) k.shape(P.poly([x + 2 - q * 3, q * 15 + 1], [Math.min(w, x + 26 - q * 3), q * 15 + 1], [Math.min(w, x + 24 - q * 3 - 1), q * 15 + 15], [x - q * 3 - 1, q * 15 + 15]), { tint: 'iron', tone: 'b', gap: 1.8, hw: 0.7, w: 0.7, blots: 2 }); k.line(`M0 0.6H${w}`, 2, { even: true }); };
  X.SKIN.straw = (k, w, h) => { k.shape(P.rect(0, 0, w, h), { tint: 'sand', tone: 'b', gap: 2.4, hw: 0.7, w: 1.5 }); for (let i = 0; i < w / 3; i++) { const x = k.rng.range(0, w - 12), y = k.rng.range(-3, 26); k.line(`M${x} ${y}l${k.rng.range(6, 15)} ${k.rng.range(-4, 4)}`, 1.1, { color: ['honey', 'umber', 'gamboge'][i % 3] }); } };

  /* One long table, and four people and Table Nine, who have waited all evening. */
  const cloth7 = scenery('longtable', 254, DINE - 12, 668, 80, k => {
    let d = `M264 ${DINE + 3}H912L914 ${F - 12}`; for (let i = 0; i < 18; i++) d += `Q${896 - i * 36} ${F + 2} ${878 - i * 36} ${F - 11}`; d += 'Z'; k.shape(d, { tint: 'card', tone: 'b', dark: 0.55, gap: 2.5, hw: 0.8, w: 1.8 });
    for (let i = 0; i < 18; i++) k.line(`M${282 + i * 36} ${DINE + 8}Q${287 + i * 36} ${DINE + 26} ${282 + i * 36} ${F - 14}`, 1.1); k.line(`M264 ${F - 24}H914`, 2.2, { even: true, color: 'crimson' }); k.line(`M264 ${F - 19}H914`, 0.9, { even: true, color: 'crimson' });
    k.shape(`M260 ${DINE - 5}H912Q918 ${DINE - 1} 912 ${DINE + 5}H262Q256 ${DINE} 260 ${DINE - 5}Z`, { tint: 'card', tone: 'b', dark: 0.3, gap: 2, hw: 0.6, w: 1.6 });
  }, { card: 1.4 });
  const dish7 = full => keep('act7/dish' + full, () => bake(-20, -16, 40, 20, k => { k.shape('M-16 -9Q-14 2 -6 2H6Q14 2 16 -9Z', { tint: 'mist', tone: 'b', gap: 1.4, hw: 0.8, w: 1.4 }); k.shape(P.oval(0, -9, 16, 3.6), { tint: full ? 'crimson' : 'card', w: 1.3 }); if (full) k.solid(P.oval(-4, -9.6, 5, 1), '#f0988c'); }, { card: 1.1, seed: 262 }));
  const SLEEVE = { colonel: 'wine', widow: 'night', poet: 'emerald', aunt: 'plum' };
  /* A spoon, held up like a candle, and then not. */
  function spoon7(c, x, y, a, full) { c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round'; for (const [w, t] of [[4.2, PAL.ink], [2, PAL.pearl]]) { c.lineWidth = w; c.strokeStyle = t; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -17); c.stroke(); } c.fillStyle = full ? PAL.crimson : PAL.pearl; c.strokeStyle = PAL.ink; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, -21, 4, 5.6, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  A.table = (r, T) => {
    const c = r.c, w = r.world, e = r.pos(w.edie), dx = gone(r), D = G.art4;
    c.save(); c.translate(-dx, 0); const ex = e.x + dx, soup = w.edie.shape === 'SOUP';
    for (const q of T.bowls) {
      if (q.x - dx < S.x - 110 || q.x - dx > S.r + 110) continue; const age = q.at ? T.t - q.at + r.a : -1, near = clamp(1 - Math.abs(ex - q.x) / 170, 0, 1), i = SEATS.findIndex(s => s[0] === q.who);
      if (q.who === 'nine') {
        const k = 0.6, eat = age > 70, say = r.d.lines.some(l => l.who === 'nine'); if (!D.her) continue; c.save(); c.translate(q.x - 480 * k, DINE - G.dining.TOP * k); c.scale(k, k); put(c, D.lady('chair'), 480, G.dining.TOP);
        D.her(r, { world: w, sink: 0, state: say ? 'think' : age >= 0 ? 'eat' : 'eat', on: true, n: 1, sip: eat ? (T.t * 0.9) % G.dining.SIP : 0, glassUp: say || age >= 0 ? clamp(1 - age / 14, 0, 1) : 1, glass: 0, talk: say ? 1 : 0, soup: true, fly: null, spot: { x: 480 + clamp((ex - q.x) / k, -160, 160), y: 330 } }, 0); c.restore(); continue;
      }
      D.chair(c, q.x, F); q.turn = approach(q.turn === undefined ? 1 : q.turn, ex > q.x + 14 ? -1 : 1, 0.16 * r.dt); const s = Math.abs(q.turn) < 0.2 ? (q.turn < 0 ? -0.2 : 0.2) : q.turn;
      D.diner(r, q.who, q.x, F - 114, { seed: i * 61, flip: s, look: [clamp((ex - q.x) / 60 * -Math.sign(s) * -1, -1, 1), near > 0.2 ? 0.8 : 0.2], mood: age < 0 ? (soup && near > 0.1 ? 'glad' : 'bored') : age < 46 ? 'glad' : 'eat' });
    }
    put(c, cloth7(), 0, 0);
    for (const q of T.bowls) {
      if (q.x - dx < S.x - 60 || q.x - dx > S.r + 60) continue; const age = q.at ? T.t - q.at + r.a : -1, i = SEATS.findIndex(s => s[0] === q.who); put(c, dish7(q.at ? 1 : 0), q.x + (q.who === 'nine' ? -20 : 0), DINE + 1 - (age >= 0 && age < 12 ? Math.sin(age / 12 * Math.PI) * 7 : 0)); if (q.who === 'nine' || !D.reach) continue;
      const y0 = F - 84, rap = age < 0 ? Math.max(0, Math.sin(r.t * 0.22 + i * 2)) * 4 : 0;
      D.reach(c, q.x - 21, y0, q.x - 27, DINE - 6 - (age < 0 ? 4 - rap : 0), SLEEVE[q.who], 7, 1);
      if (age < 40) { const h = DINE - 8 - rap; spoon7(c, q.x + 28, h, 0.06, false); D.reach(c, q.x + 21, y0, q.x + 28, h, SLEEVE[q.who], 7, -1); }
      else { const u = (age % 44) / 44, up = u < 0.5 ? ease.inOut(u * 2) : ease.inOut(2 - u * 2), hx = lerp(q.x + 21, q.x + 17, up), hy = lerp(DINE - 16, F - 104, up); spoon7(c, hx, hy, lerp(-2.4, -1.35, up), u < 0.5); D.reach(c, q.x + 21, y0, hx, hy, SLEEVE[q.who], 7, -1); }
    }
    /* the bell at the far end */
    const g = T.rung ? Math.max(0, 1 - (T.t - T.rung) / 40) : 0; put(c, keep('act7/bell', () => bake(-13, -17, 26, 19, k => { k.shape('M-10 -2Q-10 -12 0 -12Q10 -12 10 -2Z', { tint: 'gamboge', tone: 'br', gap: 1.4, hw: 0.8, w: 1.3 }); k.shape(P.rect(-12, -3, 24, 4, 1.4), { tint: 'umber', w: 1 }); k.shape(P.circle(0, -13.4, 2), { tint: 'pearl', w: 0.9 }); }, { card: 1.2, seed: 263 })), BELL, DINE - 4, { turn: Math.sin(r.t * 1.4) * 0.2 * g });
    c.restore();
  };
  /* What is between them: a wall, cut through, and the bottom half of a door. */
  const wall7 = scenery('hatchwall', HATCH - 8, S.y - 8, 40, F - 98 - S.y + 14, k => {
    k.shape(P.rect(HATCH, S.y - 14, 24, F - 98 - S.y + 14), { tint: 'sienna', tone: 'r', gap: 2, hw: 0.8, w: 1.6 }); for (let y = S.y + 4, q = 0; y < F - 104; y += 9, q++) { k.line(`M${HATCH} ${y}h24`, 0.9, { even: true }); k.line(`M${HATCH + (q % 2 ? 8 : 16)} ${y}v9`, 0.8, { even: true }); }
    for (let y = 0; y < 4; y++) k.shape(P.rect(HATCH - 3, F - 132 + y * 8, 30, 7.4, 1), { tint: 'pearl', tone: 'b', gap: 1.3, hw: 0.7, w: 1 }); k.shape(P.rect(HATCH - 5, F - 101, 34, 5, 1.6), { tint: 'umber', w: 1.2 });
  }, { card: 1.2 });
  const flap7 = scenery('flap', -4, -62, 32, 66, k => { k.shape(P.rect(0, -58, 24, 58), { tint: 'emerald', tone: 'r', gap: 1.9, hw: 0.8, w: 1.6 }); k.line('M4 -54L20 -30M20 -54L4 -30M4 -27L20 -4M20 -27L4 -4', 1.6); k.shape(P.rect(-1, -60, 26, 5), { tint: 'umber', w: 1.1 }); k.shape(P.circle(18, -34, 2), { tint: 'gamboge', w: 0.8 }); }, { card: 1.2 });
  A.hatch = (r, T) => { const c = r.c, x = -gone(r); if (HATCH + x < S.x - 60 || HATCH + x > S.r + 60) return; put(c, wall7(), x, 0); const u = ease.out(T.open); if (u < 1) put(c, flap7(), HATCH + x + u * 24, F, { sx: Math.max(0.12, 1 - u) }); else put(c, flap7(), HATCH + x + 24, F, { sx: 0.12 }); };
  /* Counting has not been working. */
  const abed = shut => scenery('abed' + (shut ? 1 : 0), -8, -52, 118, 56, k => {
    k.line('M104 -4Q112 -34 98 -40Q86 -42 88 -32', 3.4); k.line('M104 -4Q112 -34 98 -40Q86 -42 88 -32', 1.5, { color: 'sand' }); for (let i = 0; i < 24; i++) { const x = k.rng.range(-4, 26); k.line(`M${x} -2l${k.rng.range(-6, 6)} ${k.rng.range(-14, -5)}`, 1.2, { color: i % 2 ? 'honey' : 'gamboge' }); }
    for (const [x, h] of [[88, -21], [94, -18]]) k.shape(`M${x - 5} -3V${h}Q${x - 4} ${h - 6} ${x + 1} ${h - 5}Q${x + 5} ${h - 2} ${x + 5} -3Z`, { tint: 'flesh', w: 1.2 });
    k.shape('M24 -2Q22 -26 40 -29Q66 -33 86 -18L89 -2Z', { tint: 'teal', tone: 'b', gap: 1.9, hw: 0.8, w: 1.6 }); for (const x of [38, 50, 62, 74]) k.line(`M${x} -28.6Q${x + 3} -16 ${x + 1} -3`, 2.6, { color: 'card' });
    k.at(16, -17, () => { k.shape('M-17 -4Q-18 -18 0 -18Q17 -18 16 -4L20 12Q10 16 9 4H-9Q-10 16 -20 12Z', { tint: 'card', tone: 'b', gap: 1.6, hw: 0.7, w: 1.4 }); k.line('M-17 -7H16', 3, { color: 'crimson' }); for (const x of [-19, 18]) k.line(`M${x} 6v4`, 1.6, { color: 'crimson' }); k.shape('M-10 0Q-11 -5 0 -5Q11 -5 10 0Q10 11 0 12Q-10 11 -10 0Z', { tint: 'flesh', tone: 'b', dark: 0.4, gap: 1.6, hw: 0.6, w: 1.3 }); k.shape(P.oval(0, 5, 2.8, 2.2), { tint: 'blush', w: 0.9 });
      for (const x of [-4.4, 4.4]) { if (shut) k.line(`M${x - 2.8} 1Q${x} 3.6 ${x + 2.8} 1`, 1.4); else { k.shape(P.circle(x, 0.4, 3.1), { tint: 'card', w: 1 }); k.solid(P.circle(x, -0.4, 1.4), 'ink'); k.line(`M${x - 3} 4.4Q${x} 5.8 ${x + 3} 4.4`, 0.8); } } k.line(shut ? 'M-3 8.4Q0 10.6 3 8.4' : 'M-3 9H3', 1.2); });
  }, { card: 1.5 })();
  A.sleeper = (r, o) => {
    const c = r.c, x = BALES - gone(r); if (x < S.x - 130 || x > S.r + 30) return; const on = r.world.gus.ground === r.world.bales; o.sag = approach(o.sag || 0, on ? 1 : 0, 0.2 * r.dt); for (const i of [0, 1]) G.art5.bales(r, { n: i, x: x + i * 48, give: o.sag * 0.3, t: 0 });
    put(c, abed(!!o.one), x - 6, F - 89 + o.sag * 5, { sy: 1 - o.sag * 0.3 }); if (o.one) { const t = r.d.tick - o.one; for (let i = 0; i < 3; i++) { const u = ((t * 0.012 + i / 3) % 1); if (t * 0.012 < i / 3) continue; c.save(); c.globalAlpha = Math.sin(u * Math.PI); c.font = G.font(12 + u * 12, 'fat'); c.fillStyle = PAL.card; c.strokeStyle = PAL.ink; c.lineWidth = 3; c.lineJoin = 'round'; c.textAlign = 'center'; const zx = x + 34 + u * 26 + Math.sin(u * 7) * 5, zy = F - 128 - u * 54; c.strokeText('Z', zx, zy); c.fillText('Z', zx, zy); c.restore(); } }
  };
  A.served = (v, e) => { G.art4.seen(v, e); if (e.kind === 'ladled') { v.burst(e.x, DINE - 10, 22, 'crimson'); v.puff(e.x, DINE - 18, 3, 0.7); } };

  /* ---- 7. the street, at night this time ---- */
  const night = () => X.cloth('street7', (k, c) => { X.sky(k, c, [[0, '#23506b'], [0.5, '#3f7f92'], [0.82, '#c9a07f'], [1, '#e6b183']], S.y - 6, F); for (let i = 0; i < 46; i++) { const x = k.rng.range(S.x, S.r), y = k.rng.range(S.y + 30, 230); k.shape(P.star(x, y, k.rng.range(2, 4.6), 1.3, 5, k.rng.next()), { tint: 'card', w: 0.7 }); } }, { haze: 0.05 });
  const row = strip('row', 1240, 150, 320, k => {
    X.terrace(k, 0, F, 150, 4, { tint: 'rose', brick: 1, shop: 'PIES', fh: 58, lit: 0.8 }); X.terrace(k, 154, F, 128, 3, { tint: 'mist', door: 'crimson', fh: 60, lit: 0.7 }); X.terrace(k, 286, F, 160, 4, { tint: 'sand', brick: 1, shop: 'HATS', shopTint: 'prussian', fh: 54, lit: 0.8 });
    X.terrace(k, 450, F, 136, 3, { tint: 'sap', door: 'wine', fh: 62, lit: 0.8 }); X.terrace(k, 590, F, 158, 4, { tint: 'blush', brick: 1, shop: 'CHOPS & CO', shopTint: 'wine', fh: 56, lit: 0.7 }); X.terrace(k, 752, F, 140, 3, { tint: 'straw', door: 'prussian', fh: 58, lit: 0.9 }); X.terrace(k, 896, F, 158, 4, { tint: 'mist', brick: 1, shop: 'BUNS', shopTint: 'sienna', fh: 55, lit: 0.7 }); X.terrace(k, 1058, F, 180, 3, { tint: 'rose', door: 'emerald', fh: 60, bays: 3, lit: 0.8 });
  });
  G.SETS.street7 = { cloth: night, back(r) { wind(r, row, 1240, 0.5); rollers(r); } };
  A.jump = (r, o) => {
    if (o.x < S.x - 300) return; const c = r.c;
    put(c, keep('act7/jump', () => bake(-4, -106, 254, 108, k => { for (const [x, h] of [[74, 26], [150, 58], [222, 88]]) { k.line(`M${x} 0V${-h}M${x - 13} 0L${x} ${-h * 0.7}M${x + 13} 0L${x} ${-h * 0.7}`, 3); } k.shape(P.poly([0, 0], [240, -100], [246, -91], [14, 2]), { tint: 'sand', tone: 'b', gap: 1.7, hw: 0.8, w: 1.6 }); for (let x = 20; x < 240; x += 24) k.line(`M${x} ${-x * 0.4167 + 1}l3 8`, 1.1); k.line('M0 -1L240 -101', 2.4); }, { card: 1.4, seed: 242 })), o.x, o.y);
    put(c, keep('act7/holesign', () => bake(-46, -74, 92, 76, k => { k.line('M-26 0V-34M26 0V-34', 3); k.shape(P.rect(-42, -70, 84, 40, 2), { tint: 'card', w: 1.7 }); k.text('HOLE', 0, -50, 19, { font: 'fat' }); k.text('(now wider)', 0, -36, 13, { font: 'text' }); for (const x of [-34, 34]) k.shape(P.circle(x, -74 + 4, 4), { tint: 'crimson', w: 1.1 }); }, { seed: 243 })), o.x - 60, o.y);
  };

  /* ---- 8. the last kerb ---- */
  X.SKIN.kerb = (k, w, h) => { k.shape(P.rect(0, 0, w, h), { tint: 'pearl', tone: 'l', dark: 0.5, gap: 2.4, hw: 0.8, w: 1.6 }); k.shape(P.rect(0, 0, w, 11), { tint: 'card', tone: 'b', gap: 1.6, hw: 0.7, w: 1.4 }); for (let x = 64; x < w; x += 64) k.line(`M${x} 0V11`, 1.1); for (let y = 28; y < h; y += 17) k.line(`M0 ${y}H${w}`, 0.9); for (let y = 11, q = 0; y < h; y += 17, q++) for (let x = 22 + (q % 2) * 24; x < w; x += 48) k.line(`M${x} ${y}V${y + 17}`, 0.8); };
  const MIDX = (GUT[0] + GUT[1]) / 2;
  A.kerb = (r, o) => {
    const c = r.c, q = r.pos(o.solid), y = q.y + 4;
    /* a lamp on the pavement, and the way in round the back */
    put(c, keep('act7/backdoor', () => bake(-52, -190, 250, 192, k => { k.shape(P.rect(0, -150, 190, 150), { tint: 'sienna', tone: 'r', dark: 0.6, gap: 2.4, hw: 0.8, w: 1.6 }); for (let yy = -141, n = 0; yy < 0; yy += 9, n++) for (let x = 3 + (n % 2) * 11; x < 170; x += 22) if (k.rng.chance(0.5)) k.line(`M${x} ${yy}h17`, 0.7); k.shape(P.rect(-6, -160, 202, 12), { tint: 'card', tone: 'b', gap: 1.6, hw: 0.7, w: 1.4 }); k.shape(P.rect(96, -92, 50, 92), { tint: 'card', w: 1.4 }); k.shape(P.rect(101, -87, 40, 87), { tint: 'emerald', tone: 'r', gap: 1.9, hw: 0.9, w: 1.5 }); k.shape(P.circle(134, -44, 2.2), { tint: 'gamboge', w: 0.8 }); k.shape(P.rect(82, -122, 78, 20, 2), { tint: 'card', w: 1.3 }); k.text('STAGE DOOR', 121, -107, 13, { font: 'gothic' }); k.shape(P.rect(22, -118, 44, 62), { tint: 'straw', w: 1.2 }); k.text('TONIGHT', 44, -100, 11, { font: 'gothic' }); k.text('THE', 44, -84, 9, { font: 'gothic' }); k.text('BIG', 44, -73, 12, { font: 'fat' }); k.text('FINISH', 44, -61, 10, { font: 'fat', sx: 0.86 }); }, { seed: 244 })), 636, KERB);
    put(c, keep('act7/cabback', () => bake(-66, -100, 132, 100, k => { k.shape('M-58 -2V-46Q-58 -54 -50 -56L-40 -88Q-38 -94 -30 -94H26Q33 -94 37 -88L50 -56Q58 -54 58 -46V-2Z', { tint: 'sand', tone: 'even', dark: 0.7, gap: 2.4, hw: 0.7, w: 1.6 }); k.shape('M-42 -58L-33 -84H29L42 -58Z', { tint: 'mist', w: 1.2 }); }, { seed: 245 })), MIDX, y);
  };
  /* A very small sea, for a very small gutter. */
  A.gutter = (r, o) => {
    const c = r.c, q = r.pos(o.solid), y = q.y + 4, deep = o.lift, lvl = y + lerp(20, -5, clamp(deep * 4, 0, 1));
    put(c, keep('act7/cabfront', () => bake(-70, -64, 140, 66, k => {
      k.shape('M-62 -8V-42Q-62 -52 -52 -52H-26Q-22 -52 -20 -46L-16 -34H22L28 -46Q30 -52 36 -52H52Q62 -51 62 -40V-8Z', { tint: 'teal', tone: 'b', dark: 0.7, gap: 2.4, hw: 1, w: 1.8 }); k.shape('M-62 -28H62V-21H-62Z', { tint: 'card', w: 1.1 }); for (let i = 0; i < 20; i++) k.solid(P.rect(-62 + i * 6.2, i % 2 ? -28 : -24.4, 6.2, 3.5), 'ink'); k.text('TAXI', 0, -11.4, 11, { font: 'fat', color: 'card' }); k.shape(P.circle(60, -34, 5), { tint: 'straw', w: 1.2 }); k.line('M-52 -52V-60M-50 -58l-6 4', 1.4);
    }, { seed: 246 })), MIDX, y);
    for (const x of [-38, 38]) put(c, keep('act7/cabwheel', () => bake(-15, -15, 30, 30, k => { k.shape(P.circle(0, 0, 13), { tint: 'iron', tone: 'round', gap: 1.8, hw: 0.9, w: 1.7 }); k.shape(P.circle(0, 0, 7.4), { tint: 'straw', w: 1.2 }); k.line('M-7 0H7M0 -7V7', 1); }, { seed: 247 })), MIDX + x, y - 10, { turn: deep * 0.5 });
    c.save(); c.beginPath(); c.rect(GUT[0], KERB - 20, GUT[1] - GUT[0], 140); c.clip();
    if (deep > 0.01) for (let i = 0; i < 2; i++) { const s = keep('act7/wave' + i, () => bake(0, -6, 208, 62, k => { let d = 'M0 0'; for (let x = 0; x < 208; x += 26) d += `Q${x + 13} -9 ${x + 26} 0`; k.shape(d + 'V60H0Z', { tint: i ? 'teal' : 'sky', tone: 'b', gap: 2.2, hw: 0.8, w: 1.4 }); for (let x = 8; x < 200; x += 26) k.line(`M${x} 9q6 -4 12 0M${x + 9} 20q6 -4 12 0`, 1); }, { card: 1, seed: 248 + i })); const off = ((r.t * (i ? 0.32 : -0.24)) % 26 + 26) % 26; put(c, s, GUT[0] - 40 + off, lvl + i * 7 + Math.sin(r.t * 0.06 + i) * 1.4, { alpha: i ? 0.92 : 1 }); }
    c.restore();
  };
})(globalThis.G = globalThis.G || {});
