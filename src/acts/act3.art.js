/* act3.art.js: a sea on rollers, a tin bath, velvet on a washing line, a goldfish, and Derek. */
(function (G) {
  'use strict';
  const { P, PAL, STAGE: S } = G, { keep, bake, put, outline, col } = G.ink, { clamp, lerp, ease, smooth, TAU } = G.util, X = G.scenery, K = X.SKIN;
  const F = S.floor, A = G.art3 = {};
  const pic = (name, x, y, w, h, draw, o) => keep('act3/' + name, () => bake(x, y, w, h, draw, o));
  const loop = (v, n) => ((v % n) + n) % n;

  /* ---- the sea ----
     Six strips of cut card, one behind another. Each is the same few waves for ever, and goes round on rollers. */
  const T = 192, ROWS = [
    { dy: -18, v: 0.07, h: 8, n: 6, a: '#cfe0da', b: '#9cc4cd', deep: 32 },
    { dy: -10, v: -0.11, h: 10, n: 5, a: '#97c1cd', b: '#66a0b8', deep: 34, back: 1 },
    { dy: -2, v: 0.16, h: 11, n: 4, a: '#5f9db7', b: '#357c9e', deep: 42 },
    { dy: 5, v: -0.2, h: 12, n: 4, a: '#4289aa', b: '#266c90', deep: 42, back: 1 },
    { dy: 17, v: 0.27, h: 14, n: 3, a: '#2d7195', b: '#1a577c', deep: 48 },
    { dy: 30, v: -0.34, h: 15, n: 3, a: '#1e5a7b', b: '#0f3750', deep: 180, back: 1 },
  ];
  const strip = i => {
    const q = ROWS[i]; return pic('row/' + i, -6, -q.h - 5, T + 112, q.h + 5 + q.deep, (k, c) => {
      const W = T / q.n, H = j => q.h * [1, 0.76, 0.92, 0.7, 0.96, 0.8][loop(j, q.n)], m = q.back ? d => P.flip(d, T / 2) : outline;
      const curl = (x, h) => `C${x + W * 0.88} ${-h} ${x + W * 0.95} ${-h * 0.36} ${x + W * 0.74} ${-h * 0.3}`;
      let d = `M${-2 * T} ${q.deep + 6}V0`; for (let j = -2 * q.n; j < 3 * q.n; j++) { const x = j * W, h = H(j); d += `C${x + W * 0.3} 0 ${x + W * 0.4} ${-h} ${x + W * 0.62} ${-h}${curl(x, h)}C${x + W * 0.79} 0 ${x + W * 0.9} 0 ${x + W} 0`; } d += `V${q.deep + 6}Z`;
      const g = c.createLinearGradient(0, -q.h, 0, Math.min(q.deep, 70)); g.addColorStop(0, q.a); g.addColorStop(1, q.b); k.trace(m(d)); c.fillStyle = g; c.fill();
      for (let j = -q.n; j < 2 * q.n; j++) {
        const x = j * W, h = H(j), e = loop(j, q.n) & 1;
        k.shape(m(`M${x + W * 0.33} ${-h * 0.46}C${x + W * 0.43} ${-h * 0.98} ${x + W * 0.52} ${-h} ${x + W * 0.62} ${-h}${curl(x, h)}C${x + W * 0.83} ${-h * 0.66} ${x + W * 0.7} ${-h * 0.8} ${x + W * 0.6} ${-h * 0.7}C${x + W * 0.5} ${-h * 0.6} ${x + W * 0.46} ${-h * 0.3} ${x + W * 0.33} ${-h * 0.46}Z`), { tint: 'card', w: 0.75, wob: 0 });
        for (let a = 0, y = 2.5 + e * 2; y < q.deep; a++, y += 5.6 + a * 0.5) { const z = Math.max(0.35, 1 - a * 0.07), s = (a + e) & 1; k.line(m(`M${x + W * (0.02 + s * 0.12)} ${y}Q${x + W * 0.46} ${y - h * 0.8 * z} ${x + W * (0.72 + s * 0.16)} ${y - h * 0.12}`), 1.05 * z, { wob: 0.12 }); if (a % 3 === 1) k.line(m(`M${x + W * 0.5} ${y + 2.6}H${x + W * 0.84}`), 0.9, { color: 'card', alpha: 0.6, wob: 0.1 }); }
      }
      k.line(m(d), 1.5, { wob: 0 });
    }, { card: 1.4, seed: 300 + i, grain: 0.42 });
  };
  /* Cut into slices and tilted, so that all of it goes up where the moon is. */
  function roll(r, sea, i, x0, x1) {
    const c = r.c, q = ROWS[i], s = strip(i), Z = s.S, off = (r.t + (sea.way || 0)) * q.v + Math.sin(r.t * 0.018 + i * 1.3) * 7 + (sea.way || 0) * (0.24 + i * 0.13), n = sea.amp > 0.4 ? 16 : 96;
    for (let x = x0 === undefined ? S.x - 6 : x0; x < (x1 || S.r + 6); x += n) {
      const u = loop(x + off, T), y0 = sea.at(x), y1 = sea.at(x + n), w = n + 0.7;
      c.save(); c.transform(1, (y1 - y0) / n, 0, 1, x, y0 + q.dy + Math.sin(r.t * 0.03 + i * 1.9) * 1.2); c.drawImage(s.img, (u - s.x) * Z, 0, w * Z, s.img.height, 0, s.y, w, s.h); c.restore();
    }
  }
  /* The moon on the water. */
  function glint(r, sea, dy, n) {
    if (sea.amp < 6) return; const c = r.c; c.save(); c.globalAlpha = clamp(sea.amp / 70, 0, 0.8); c.strokeStyle = '#fff3cd'; c.lineCap = 'round'; c.lineWidth = 1.7;
    for (let i = 0; i < n; i++) { const w = (17 - i * 1.4) * (0.65 + 0.35 * Math.sin(r.t * 0.09 + i * 1.7 + dy)), x = sea.mx + Math.sin(r.t * 0.045 + i * 2.1) * 6, y = sea.at(x) + dy + i * 4.6; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.stroke(); }
    c.restore();
  }
  /* Fish, on sticks. They like the moon as well. */
  const fish = n => pic('fish/' + n, -18, -11, 34, 22, k => {
    const t = ['blush', 'sap', 'rose'][n]; k.shape('M-7 0L-16 -8Q-12.6 0 -16 8Z', { tint: t, tone: 'l', gap: 1.4, hw: 0.7, w: 1 }); k.shape('M-9 0Q-3 -9.6 7 -6Q13.6 -2.6 14 1Q9 8.6 -1 7.4Q-7 6 -9 0Z', { tint: t, tone: 'b', gap: 1.5, hw: 0.8, w: 1.2 });
    k.line('M4 -5.4Q1.4 0 4.4 6', 0.9); for (const x of [-4, -1]) k.line(`M${x} -4Q${x - 2} 0 ${x} 4`, 0.7); k.shape(P.circle(8, -1.6, 2.5), { tint: 'card', w: 0.8 }); k.solid(P.circle(8.7, -2.2, 1.2), 'ink'); k.line('M10 3.4Q12 3.8 13.4 2', 0.9);
  }, { seed: 320 + n });
  function shoal(r, sea) {
    const c = r.c, m = r.world.players.find(p => p.shape === 'MOON' && !p.away);
    for (let i = 0; i < 6; i++) {
      const x = 148 + i * 131 + Math.sin(r.t * 0.011 + i * 2) * 14; if (x < sea.shore[0] + 46 || x > sea.shore[1] - 30 || Math.abs(x - 452) < 30 && sea.shore[0] > 0) continue;
      const near = m ? Math.exp(-Math.pow((x - m.cx) / 210, 2)) : 0, y = sea.at(x) - 3 - near * 17 + Math.sin(r.t * 0.034 + i * 2.2) * (m ? 4 : 9), s = m ? (m.cx < x ? -1 : 1) : i % 2 ? 1 : -1, a = m ? clamp(Math.atan2(m.cy - y, Math.abs(m.cx - x) + 30), -0.95, 0.4) * near : Math.sin(r.t * 0.034 + i * 2.2 + 1.4) * 0.3;
      c.strokeStyle = PAL.sienna; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x, y + 40); c.stroke(); put(c, fish(i % 3), x, y, { sx: s, turn: a * s });
    }
  }
  let view = null;
  A.sea = (r, sea) => { view = r; if (r.K < 0.01) mention(); roll(r, sea, 0); roll(r, sea, 1); shoal(r, sea); roll(r, sea, 2); glint(r, sea, 2, 3); };
  /* What is down there. You only see it when he pulls the water up. */
  const DEEP = {
    locker: k => { k.shape(P.rect(-19, 0, 38, 62, 2), { tint: 'slate', tone: 'br', gap: 2, hw: 0.9, w: 1.5 }); k.shape(P.rect(-15, 4, 30, 54), { tint: '#5d7f92', tone: 'r', gap: 2, hw: 0.8, w: 1.1 }); k.shape(P.rect(-14, 8.5, 28, 10), { tint: 'card', w: 0.8 }); k.text('D. JONES', 0, 15.8, 5.8, { font: 'fat', sx: 0.78 }); for (const y of [23, 27, 31]) k.line(`M-8 ${y}H8`, 1.1); k.shape(P.circle(9, 40, 1.8), { tint: 'card', w: 0.8 }); },
    boot: k => { k.shape('M-10 0H4V18Q16 20 17 28H-10Z', { tint: 'umber', tone: 'br', gap: 1.6, hw: 0.9, w: 1.4 }); k.line('M-10 28H17', 2.4); for (const y of [5, 10, 15]) k.line(`M-2 ${y}H5`, 1); k.shape('M5 20Q12 12 9 4', { card: false, w: 1.2 }); },
    anchor: k => { k.shape(P.circle(0, 4, 4.4), { tint: 'iron', w: 1.3 }); k.shape('M-2.4 8H2.4V44Q14 42 17 30L22 34Q18 50 0 53Q-18 50 -22 34L-17 30Q-14 42 -2.4 44Z', { tint: 'iron', tone: 'r', gap: 1.6, hw: 0.9, w: 1.4 }); k.shape(P.rect(-11, 13, 22, 4, 1), { tint: 'iron', w: 1.1 }); },
    octopus: k => { for (let i = 0; i < 6; i++) { const x = -15 + i * 6; k.line(`M${x * 0.6} 16Q${x * 1.6} 26 ${x * 1.2} 34Q${x * 1.1} 41 ${x * 1.7} 40`, 4.4, { color: 'wine' }); k.line(`M${x * 0.6} 16Q${x * 1.6} 26 ${x * 1.2} 34Q${x * 1.1} 41 ${x * 1.7} 40`, 2.6, { color: 'blush' }); } k.shape('M-14 18Q-18 -4 0 -5Q18 -4 14 18Q0 24 -14 18Z', { tint: 'blush', tone: 'round', gap: 1.8, hw: 0.8, w: 1.4 }); for (const x of [-5, 5]) { k.shape(P.circle(x, 8, 3.4), { tint: 'card', w: 0.9 }); k.solid(P.circle(x, 7, 1.5), 'ink'); } k.line('M-4 15Q0 17 4 15', 1); k.shape('M-8 -5H8L6 -13H-6Z', { tint: 'ink', w: 0.8 }); k.line('M-12 -5H12', 2.2); },
    teapot: k => { k.shape('M-13 6Q-15 24 0 25Q15 24 13 6Q0 0 -13 6Z', { tint: 'mist', tone: 'br', gap: 1.6, hw: 0.8, w: 1.4 }); k.shape('M12 10L23 2L25 5L13 19Z', { tint: 'mist', w: 1.2 }); k.line('M-13 9Q-24 7 -21 16Q-18 21 -12 19', 2.2); k.shape(P.oval(0, 3.6, 7, 2.6), { tint: 'mist', w: 1.1 }); k.solid(P.circle(0, -0.4, 2), 'ink'); },
    star: k => { k.shape(P.star(0, 12, 13, 5.6, 5, 0.03), { tint: 'blush', tone: 'br', gap: 1.6, hw: 0.7, w: 1.3 }); for (const x of [-3, 3]) k.solid(P.circle(x, 10, 1.1), 'ink'); k.line('M-3 14Q0 16 3 14', 0.9); },
  };
  const deep = n => pic('deep/' + n, -28, -16, 56, 82, DEEP[n], { seed: 326, card: 1.1 });
  const BELOW = { harbour: [[300, 'boot', 66], [372, 'star', 88], [452, 'locker', 62], [540, 'teapot', 70], [604, 'anchor', 84]], sea: [[180, 'anchor', 80], [360, 'boot', 62], [540, 'octopus', 66], [720, 'locker', 60], [900, 'star', 70], [1080, 'teapot', 64]] };
  A.near = (r, sea) => {
    /* arriving with the scenery, they get in behind this */
    const b = r.world.bath, ch = r.d.change; if (b && ch && ch.from !== r.world) { const q = r.c; q.save(); q.translate(b.x, b.at); q.rotate(b.tilt); put(q, tub('suds'), 0, 1); put(q, tub('front'), 0, 0); q.restore(); }
    for (const i of [3, 4, 5]) { if (i === 5) rocks(r); roll(r, sea, i); glint(r, sea, ROWS[i].dy + 3, 2); } rocks(r, true);
    const list = BELOW[r.d.set], c = r.c; if (!list || sea.amp < 12) return; c.save(); c.globalAlpha = 0.8;
    list.forEach(([x, n, dy], i) => { if (sea.way !== undefined) x = loop(x - sea.way, 1080) - 30; const y = sea.at(x) + dy; if (y < S.floor + 30 && x > S.x - 30 && x < S.r + 30) put(c, deep(n), x, y + Math.sin(r.t * 0.03 + i) * 2, { turn: Math.sin(r.t * 0.02 + i * 2) * 0.08 }); }); c.restore();
  };

  /* ---- the bath ---- */
  const tub = part => pic('bath/' + part, -44, -44, 88, 64, k => {
    if (part === 'back') {
      k.shape('M-36 -23Q-35 -30 0 -30Q35 -30 36 -23L34 -10H-34Z', { tint: '#aebbc0', tone: 't', dark: 0.9, gap: 1.7, hw: 0.9, angle: 0, w: 1.2 }); k.shape(P.rect(-38, -31, 76, 4.6, 2.3), { tint: 'card', tone: 'b', gap: 1.4, hw: 0.7, angle: 0, w: 1.2 });
      /* the taps */
      for (const [x, t] of [[-34, 'crimson'], [-25, 'prussian']]) { k.shape(P.rect(x - 1.6, -39, 3.2, 9), { tint: 'pearl', tone: 'r', gap: 1, hw: 0.7, w: 0.9 }); k.shape(P.rect(x - 4.6, -41.4, 9.2, 3, 1.4), { tint: 'pearl', w: 0.9 }); k.shape(P.circle(x, -40, 1.5), { tint: t, w: 0.6 }); }
    } else if (part === 'suds') {
      k.shape(`M-33 -14${P.scallop(-33, -21, 33, -21, 9, -4.6).replace(/^M/, 'L')}L33 -14Z`, { tint: 'card', tone: 'b', dark: 0.4, gap: 2, hw: 0.6, angle: 0, w: 1 }); for (const [x, y, q] of [[-20, -27, 2.2], [15, -28, 2.8], [21, -25, 1.8], [-9, -26, 1.6]]) k.shape(P.circle(x, y, q), { tint: 'mist', w: 0.7 });
    } else {
      for (const x of [-21, 21]) { k.shape(`M${x - 4} 4Q${x - 9} 12 ${x - 8} 16.6Q${x} 19 ${x + 8} 16.6Q${x + 9} 12 ${x + 4} 4Z`, { tint: 'pearl', tone: 'b', gap: 1.4, hw: 0.8, w: 1.2 }); for (const q of [-3, 1, 4]) k.line(`M${x + q} 12V17`, 0.8); }
      k.shape('M-35.4 -21Q-35 1 -22 7.4Q0 12.6 22 7.4Q35 1 35.4 -21Z', { tint: 'card', tone: 'br', dark: 0.8, gap: 2.1, hw: 0.95, w: 1.8 }); k.line('M-29 -12Q-28 -1 -19 3', 1.1, { color: 'pearl' });
      k.shape(P.rect(-39, -24.4, 78, 6, 3), { tint: 'card', tone: 'b', gap: 1.4, hw: 0.8, angle: 0, w: 1.4 }); k.text('PERHAPS', 1, -8.2, 8.8, { font: 'fat', color: 'prussian' });
    }
  }, { seed: 330, card: part === 'suds' ? 0.8 : 1.7 });
  const paddle = who => pic('paddle/' + who, -11, -8, 22, who === 'gus' ? 74 : 56, k => {
    if (who === 'gus') { k.shape(P.rect(-1.8, -6, 3.6, 46, 1.6), { tint: 'iron', tone: 'r', gap: 1.2, hw: 0.7, w: 1.1 }); k.shape(P.oval(0, 51, 9, 12), { tint: 'iron', tone: 'round', gap: 1.6, hw: 0.9, w: 1.4 }); k.line(P.oval(0, 51, 6, 9), 0.9); }          // a frying pan
    else { k.shape(P.rect(-1.5, -6, 3, 38, 1.5), { tint: 'sienna', tone: 'r', gap: 1.2, hw: 0.7, w: 1 }); k.shape(P.rect(-3.6, 31, 7.2, 15, 3), { tint: 'sienna', w: 1.1 }); for (let y = 33; y < 45; y += 2.2) k.line(`M3.4 ${y}L8.6 ${y + 0.8}`, 1.1); }                                                                                                                        // a back brush
  }, { seed: 333, card: 1.3 });
  const duck = () => pic('duck', -12, -18, 26, 24, k => {
    k.shape('M-9 -3Q-11.6 -9.6 -6 -8.4Q-2 -7.6 0 -8.6Q-3 -15.6 3.4 -16.2Q9.6 -16 8.8 -9.8Q8.4 -7.4 6.6 -5.8Q9 2.6 2 3.6H-5Q-9 2.6 -9 -3Z', { tint: 'straw', tone: 'b', gap: 1.4, hw: 0.8, w: 1.2 }); k.shape('M8 -11.6Q13 -11.4 12.6 -9.4Q10 -8.2 7.8 -9Z', { tint: 'carmine', w: 0.8 }); k.solid(P.circle(4.8, -12, 1.1), 'ink'); k.line('M-5 -4Q-1.6 -1 2.4 -4.4', 1);
  }, { seed: 334, card: 1.3 });
  let stroke = 0;
  /* Sitting, and going somewhere. */
  G.people.POSES.row = to => { const s = Math.sin(stroke); to.l1 = 1.35; to.l2 = 1.25; to.bob = 9; to.a1 = -0.75 + s * 0.45; to.a2 = -0.95 + s * 0.45; to.tip = s * 0.06; };
  const aboard = (c, b) => { c.translate(b.x, b.at + (b.dip > 0 ? Math.sin((b.dip / 18) * Math.PI) * 5 : 0) + (b.aground || b.perched ? 0 : Math.sin(b.t * 0.05) * 1)); c.rotate(b.tilt); };
  const rider = (r, b, dt) => { const c = r.c, p = b.rider; c.save(); c.translate(-b.x + (b.visit ? 9 : 0), -b.at - (p.id === 'edie' ? 6 : 0)); p.unseen = false; r.person(p, dt); p.unseen = true; c.restore(); };
  const dipping = (r, b) => { const p = b.rider; if (p.away || !b.stroke || r.d.change) return; const e = p.id === 'edie', f = p.face, a = Math.sin(stroke) * 0.55; put(r.c, paddle(p.id), f * (e ? 19 : 27), e ? -31 : -40, { sx: f, turn: -a * f + f * -0.25 }); };
  A.bath = (r, b) => {
    const c = r.c, sea = r.world.sea, p = b.rider, dt = clamp(r.t - (b.seenT === undefined ? r.t : b.seenT), 0, 4); b.seenT = r.t;
    b.ducks.forEach((q, i) => { const h = q.hop > 0 ? Math.sin((q.hop / 20) * Math.PI) * 22 : 0; put(c, duck(), q.x, sea.at(q.x) + 1 - h + Math.sin(r.t * 0.06 + i * 1.7) * 1.6, { turn: Math.sin(r.t * 0.05 + i) * 0.12 + (h ? 0.4 : 0) }); });
    stroke = b.stroke / 28 * TAU; c.save(); aboard(c, b); put(c, tub('back'), 0, 0); if (p && !p.away && !r.d.change) rider(r, b, dt);
    if (b.visit) { const e = r.puppet('edie'), v = { vx: 0, vy: 0, ground: true, stand: true, face: 1, pose: 'sit', mood: 'glad', bow: 0, cx: b.x - 20, y: b.at - 50, feet: b.at - 9, lookAt: { x: b.x + 40, y: b.at - 70 } }; e.update(v, dt); e.draw(c, -20, -9, v); }
    if (p) put(c, tub('suds'), 0, 1); put(c, tub('front'), 0, 0); if (p) dipping(r, b); c.restore();
  };
  /* The string goes up past her face. She is put back in front of it, down to the suds. */
  A.string = (r, b) => {
    const p = b.rider, c = r.c; if (!p || p.away || r.d.change || !p.call || p.call.state !== 'on') return;
    c.save(); aboard(c, b); c.beginPath(); c.rect(-90, -150, 180, 150 - 27); c.clip(); rider(r, b, 0); put(c, tub('suds'), 0, 1); dipping(r, b); c.restore();
  };

  /* ---- a moon, shining ---- */
  const rays = n => pic('rays/' + n, -84, -84, 168, 168, k => { for (let i = 0; i < 18; i++) k.at(0, 0, () => k.shape(i % 2 ? 'M-5 -40L0 -66L5 -40Z' : 'M-7 -40L0 -80L7 -40Z', { tint: n ? 'card' : 'straw', w: 1 }), 1, (i / 18) * TAU); }, { seed: 340 + n, card: 0.8 });
  A.halo = r => {
    for (const p of r.world.players) if (p.shape === 'MOON' && !p.away) {
      const c = r.c, q = r.pos(p), R = p.id === 'gus' ? 42 : 17, u = clamp(p.lean, 0, 1), k = R / 42, y = q.y - R; if (u < 0.04) continue;
      c.save(); const g = c.createRadialGradient(q.x, y, R * 0.8, q.x, y, R * (2 + u * 1.1)); g.addColorStop(0, `rgba(255,244,196,${0.75 * u})`); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.fillRect(q.x - R * 3.2, y - R * 3.2, R * 6.4, R * 6.4); c.restore();
      put(c, rays(1), q.x, y, { sx: k * lerp(0.55, 1.02, u), sy: k * lerp(0.55, 1.02, u), turn: -r.t * 0.006 }); put(c, rays(0), q.x, y, { sx: k * lerp(0.5, 0.92, u), sy: k * lerp(0.5, 0.92, u), turn: r.t * 0.008 });
    }
  };
  /* A string to somebody overhead goes across his face, unless he is put back in front of it. */
  A.face = (r, who) => { const p = r.world[who], call = p.mate.call; if ((p.shape === 'MOON' || p.shape === 'LAMP') && !p.away && call && call.state === 'on' && p.cy < p.mate.y) r.person(p, 0); };
  /* Room for his words: on his left if there is any, because his keys are on the right. */
  const half = p => { const n = p.world.director.lines.find(q => q.who === p.id); return n ? G.props.layout(view.c, n.text, 15.6 * view.textScale, 236).w / 2 + 12 : 0; };
  A.aside = (p, s) => {
    if (p.shape !== 'MOON' && p.y >= 140) return { x: p.cx, y: p.y - 4, up: 0, s };
    const h = half(p); s = s || (p.cx - 56 - 2 * h > S.x + 6 ? -1 : 1); return { x: p.cx + s * (54 + h), y: p.feet - (s < 0 ? 30 : 8), up: -30, s };
  };
  /* The same, for somebody under a shelf with a fish on it. */
  A.below = (p, x) => { const h = half(p) + 62, to = p.cx < x - 16 ? Math.min(p.cx, x - h) : Math.max(p.cx, x + h), clear = Math.abs(to - p.cx) < 8; return { x: to, y: p.y - (clear ? 4 : 34), up: clear ? 0 : -30 }; };
  /* Keys at his elbow: there is no room over his head. */
  A.nudge = (r, n) => {
    const p = r.world[n.who]; if (p.away) return; const c = r.c, q = r.pos(p), seat = n.who === 'edie' ? 0 : 1, R = p.shape === 'MOON' ? p.w / 2 : 26, y = q.y - (p.shape === 'MOON' ? R + 11 : 50), ks = n.key === 'LR' ? ['L', 'R'] : [n.key], side = q.x > 700 ? -1 : 1;
    const caps = ks.map(k => G.input.label(seat, k)); c.save(); c.font = G.font(16.8, 'gothic'); const wide = caps.map(l => Math.max(31, c.measureText(l).width + 19));          // somebody may have changed the keys
    c.font = G.font(16, 'text', 'italic'); const tw = n.note ? c.measureText(n.note).width + 8 : 0, w = tw + wide.reduce((a, b) => a + b), x = q.x + side * (R + 26) + (side < 0 ? -w : 0), bob = Math.sin(r.t * 0.12) * 1.6;
    c.beginPath(); if (c.roundRect) c.roundRect(x - 9, y - 17 + bob, w + 16, 34, 17); else c.rect(x - 9, y - 17 + bob, w + 16, 34); c.fillStyle = 'rgba(27,20,16,0.82)'; c.fill();
    if (n.note) { c.fillStyle = PAL.card; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(n.note, x, y + 0.5 + bob); }
    c.restore(); let at = x + tw - 1.5; caps.forEach((l, i) => { G.props.keycap(r, at + wide[i] / 2, y - 1 + bob, l, { size: 15, lit: true, down: ks.length === 1 && r.d.held && r.d.held(n.who, G.BTN[ks[i]]) }); at += wide[i]; });
  };

  /* ---- things made of card that fly about ---- */
  const drop = () => pic('drop', -4, -9, 8, 18, k => k.shape('M0 -8Q4.6 1 3.4 4.4Q0 9 -3.4 4.4Q-4.6 1 0 -8Z', { tint: 'sky', tone: 'r', gap: 1.2, hw: 0.6, w: 0.9 }), { card: 0.9, seed: 341 });
  const spray = (v, x, y, n, s) => { for (let i = 0; i < n; i++) { const a = v.rng.range(-1.1, 1.1); v.fx.push({ kind: 'spray', x: x + a * 16, y: y - 2, vx: a * 2.2 * s, vy: -v.rng.range(2.4, 5.4) * s, g: 0.24, t: 0, life: v.rng.range(26, 44), k: v.rng.range(0.6, 1.1), draw(r, f, u) { put(r.c, drop(), f.x, f.y, { turn: Math.atan2(f.vy, f.vx) - TAU / 4, sx: f.k, sy: f.k, alpha: clamp((1 - u) * 3, 0, 1) }); } }); } };
  A.seen = (v, e) => {
    switch (e.kind) {
      case 'spray': spray(v, e.x, e.y, e.n || 9, (e.n || 9) > 11 ? 1.3 : 1); break;
      case 'splash': if (e.small) spray(v, e.x, e.y, 4, 0.7); break;
      case 'rock': spray(v, e.x, e.y + 6, 9, 1); v.burst(e.x, e.y, 26, 'card'); v.jolt(3); break;
      case 'pop': v.burst(e.x, e.y - 20, 34, 'straw'); break;
      default:
    }
  };
  const gull = () => pic('gull', -16, -11, 32, 16, k => { k.shape('M-15 -4Q-8 -11 -1 -2.6Q0 -3.4 1 -2.6Q8 -11 15 -4Q8 -6.4 3 1Q0 4 -3 1Q-8 -6.4 -15 -4Z', { tint: 'card', tone: 'b', gap: 1.5, hw: 0.6, w: 1.1 }); k.line('M-15 -4Q-13 -5.6 -11 -6M15 -4Q13 -5.6 11 -6', 1.8); }, { seed: 342, card: 0.8 });
  const gulls = (r, list) => { const c = r.c; c.save(); c.strokeStyle = 'rgba(27,20,16,0.4)'; c.lineWidth = 0.6; list.forEach(([x, y, k], i) => { const gx = x + Math.sin(r.t * 0.008 + i * 2) * 26, gy = y + Math.sin(r.t * 0.021 + i * 1.7) * 6; c.beginPath(); c.moveTo(gx, S.y); c.lineTo(gx, gy - 3); c.stroke(); put(c, gull(), gx, gy, { sx: k, sy: k * (0.8 + 0.25 * Math.sin(r.t * 0.16 + i)), turn: Math.sin(r.t * 0.03 + i) * 0.1 }); }); c.restore(); };

  /* ---- what the harbour is built of ---- */
  const weed = (k, w, y, n) => { const r = k.rng; let d = `M0 ${y + 60}V${y}`; for (let i = 0; i < n; i++) { const a = (i * w) / n, b = ((i + 1) * w) / n; d += `Q${(a + b) / 2} ${y - r.range(3, 9)} ${b} ${y + r.range(-2, 3)}`; } k.shape(d + `V${y + 60}Z`, { tint: 'bottle', tone: 'even', dark: 0.7, gap: 2, hw: 0.8, angle: 0.25, w: 0.9 }); };
  K.quay = (k, w, h) => {
    const r = k.rng; k.shape(P.rect(0, 0, w, h), { tint: '#cdb691', tone: 'b', dark: 0.8, gap: 2.6, hw: 0.9, angle: 0, w: 1.5 });
    for (let y = 9, q = 0; y < h; y += 15, q++) { k.line(`M0 ${y}H${w}`, 1); for (let x = (q % 2) * 17 + 14; x < w; x += 34) k.line(`M${x} ${y}V${y + 15}`, 1); } for (let i = 0; i < w / 9; i++) { const x = r.range(3, w - 9), y = r.range(12, 50); k.line(`M${x} ${y}h${r.range(3, 8)}`, 0.7); }
    weed(k, w, 48, Math.round(w / 14)); k.shape(P.rect(-2, -1, w + 4, 9, 2), { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.8, angle: 0, w: 1.4 });
    for (let x = 24; x < w - 10; x += 72) { k.line(P.circle(x, 27, 6), 2.1); k.shape(P.circle(x, 20, 2.6), { tint: 'iron', w: 0.9 }); }
  };
  K.wall = (k, w, h) => {
    k.shape(P.rect(0, 0, w, h), { tint: '#b9b3a6', tone: 'column', gap: 2.2, hw: 1, angle: 0.25, w: 1.6 }); for (let y = 14, q = 0; y < h; y += 13, q++) { k.line(`M0 ${y}H${w}`, 1); k.line(`M${q % 2 ? 8 : 16} ${y}V${y + 13}`, 1); }
    weed(k, w, 66, 3); k.shape(`M-4 9V4Q-4 -1 2 -1H${w - 2}Q${w + 4} -1 ${w + 4} 4V9Z`, { tint: 'pearl', tone: 'b', gap: 1.5, hw: 0.8, angle: 0, w: 1.4 }); for (const [x, y] of [[6, 54], [15, 49], [10, 60], [18, 58]]) { k.shape(P.circle(x, y, 2), { tint: 'card', w: 0.7 }); k.solid(P.circle(x, y, 0.7), 'ink'); }
  };

  /* ---- 3.1: the harbour, at dusk ---- */
  const notice = (k, x, y, text, size, tint) => { const c = k.c; c.save(); c.font = G.font(size, 'fat'); const w = c.measureText(text).width + size * 1.3; c.restore(); k.shape(P.rect(x - w / 2, y - size * 0.95, w, size * 1.7, 2), { tint: tint || 'card', tone: 'br', dark: 0.35, gap: 2, hw: 0.6, w: 1.3 }); k.text(text, x, y + size * 0.26, size, { font: 'fat' }); return w; };
  const door = (k, x, y, w, h, tint, text) => { k.shape(P.rect(x, y - h, w, h), { tint, tone: 'r', gap: 1.8, hw: 0.8, w: 1.3 }); k.line(P.rect(x + 3, y - h + 12, w - 6, h - 17), 0.9); k.shape(P.rect(x + 1.6, y - h + 2, w - 3.2, 8.6), { tint: 'card', w: 0.8 }); k.text(text, x + w / 2, y - h + 8.8, 6.4, { font: 'fat', sx: Math.min(1, (w - 5) / (text.length * 5)) }); k.solid(P.circle(x + w - 4, y - h * 0.42, 1.2), 'ink'); };
  const roof = (k, x, y, w, h, tint) => { k.shape(P.poly([x - 6, y], [x + 8, y - h], [x + w - 8, y - h], [x + w + 6, y]), { tint, tone: 'b', gap: 2, hw: 0.8, angle: 0, w: 1.4 }); for (let i = 1; i < h / 6; i++) k.line(`M${x - 6 + (i * 6 * 14) / h} ${y - i * 6}H${x + w + 6 - (i * 6 * 14) / h}`, 0.7); };
  const harbour = () => X.cloth('harbour', (k, c) => {
    const Q = F - 80, r = k.rng; X.sky(k, c, [[0, '#6c7fae'], [0.34, '#b79db4'], [0.66, '#eeb59a'], [0.9, '#f9d09a'], [1, '#f6c795']], S.y - 6, F - 30);
    for (const [x, y, q] of [[132, 96, 1.6], [214, 128, 1.1], [330, 88, 1.3], [404, 116, 0.9], [566, 92, 1.4], [640, 134, 1], [742, 100, 1.5], [812, 84, 1.1]]) k.solid(P.star(x, y, q * 2.4, q * 0.8, 4), 'card', 0.85);
    X.cloud(k, 238, 214, 118, '#f7dcc8'); X.cloud(k, 520, 236, 150, '#f9e2c6'); X.cloud(k, 388, 262, 84, '#f7dcc8');
    /* a headland, and what they had left over */
    k.shape(`M220 ${F - 40}Q262 330 318 338Q352 318 398 340Q452 330 498 346Q556 336 622 352L640 ${F - 40}Z`, { tint: '#a593ab', tone: 'b', gap: 2.6, hw: 0.7, w: 1.1 }); k.at(606, 352, () => { k.shape('M-7 0L-5 -40H5L7 0Z', { tint: 'card', tone: 'r', gap: 1.6, hw: 0.7, w: 1.1 }); for (const y of [-10, -24]) k.shape(P.rect(-6, y - 5, 12, 6), { tint: 'crimson', w: 0.8 }); k.shape(P.rect(-6, -50, 12, 10), { tint: 'straw', w: 1 }); k.shape('M-8 -50H8L0 -58Z', { tint: 'crimson', w: 1 }); });
    for (const [x, h] of [[506, 70], [532, 84], [586, 62]]) { k.line(`M${x} 362V${362 - h}`, 2.2); k.line(`M${x - 13} ${362 - h * 0.72}H${x + 13}M${x - 10} ${362 - h * 0.9}H${x + 10}`, 1.4); for (const s of [-1, 1]) k.line(`M${x} ${362 - h}L${x + s * 20} 360`, 0.7); k.shape(`M${x - 24} 356H${x + 26}L${x + 18} 372H${x - 17}Z`, { tint: 'wine', tone: 'b', gap: 1.8, hw: 0.8, w: 1.2 }); }
    k.shape(P.rect(S.x - 8, F - 52, S.w + 16, 60), { tint: '#a9c6cc', tone: 'b', dark: 0.7, gap: 3, hw: 0.8, angle: 0.002, w: 1 });
    /* behind the left-hand quay */
    k.shape(P.rect(S.x - 8, Q, 126, 90), { tint: '#b9a27f', tone: 'b', gap: 2.6, hw: 0.8, angle: 0, w: 1.2 });
    k.shape(P.rect(S.x - 8, Q - 92, 104, 92), { tint: 'rose', tone: 'column', dark: 0.7, gap: 2.8, hw: 0.8, w: 1.4 }); roof(k, S.x - 8, Q - 92, 104, 34, 'sienna'); X.windowPane(k, 116, Q - 82, 18, 22, true, { curtain: 'crimson' }); X.windowPane(k, 158, Q - 82, 18, 22, false);
    X.shop(k, S.x - 2, Q - 50, 94, 50, 'NET PROFITS', 'prussian'); for (let i = 0; i < 4; i++) k.at(116 + i * 9, Q - 14, () => { k.shape('M0 -8Q3.4 0 0 7L3 11H-3L0 7Q-3.4 0 0 -8Z', { tint: 'sky', w: 0.8 }); });
    /* and the right: gentlemen this way */
    k.shape(P.rect(628, Q, 250, 90), { tint: '#b9a27f', tone: 'b', gap: 2.6, hw: 0.8, angle: 0, w: 1.2 });
    k.shape(P.rect(664, Q - 74, 84, 74), { tint: 'mist', tone: 'column', dark: 0.7, gap: 2.8, hw: 0.8, w: 1.4 }); roof(k, 664, Q - 74, 84, 22, 'slate'); door(k, 674, Q, 26, 52, 'sap', 'BUOYS'); door(k, 712, Q, 26, 52, 'blush', 'GULLS');
    k.shape(P.rect(762, Q - 118, 116, 118), { tint: 'straw', tone: 'column', dark: 0.7, gap: 2.8, hw: 0.8, w: 1.4 }); roof(k, 762, Q - 118, 116, 30, 'sienna'); for (const x of [778, 812, 846]) X.windowPane(k, x, Q - 106, 17, 26, r.chance(0.6), { curtain: 'emerald' }); X.shop(k, 766, Q - 54, 108, 54, 'SOLE TRADER', 'wine');
    /* it is not allowed */
    k.shape(P.rect(366, 296, 5, 94), { tint: 'umber', tone: 'r', gap: 1.4, hw: 0.8, w: 1.1 }); notice(k, 368, 292, 'NO BATHING', 12.5);
    /* the harbour wall, going away */
    k.shape(P.poly([452, 331], [416, 350], [416, 366], [452, 396]), { tint: '#a8a49a', tone: 'l', gap: 2, hw: 0.9, w: 1.3 }); k.line('M452 347L416 358M438 338V390M427 344V378', 0.9);
  }, { haze: 0.13, air: '#fbe6d2' });
  G.SETS.harbour = { cloth: harbour, back(r) { gulls(r, [[250, 152, 0.9], [640, 122, 1], [806, 150, 0.8]]); } };
  /* How high it is, and how high it has to be. */
  A.gauge = r => {
    put(r.c, pic('gauge', -8, -48, 112, 160, k => {
      for (const x of [6, 84]) k.shape(P.rect(x, -30, 6, 140), { tint: 'umber', tone: 'r', gap: 1.4, hw: 0.8, w: 1.1 }); k.shape(P.rect(0, -36, 98, 92, 3), { tint: 'card', tone: 'br', dark: 0.35, gap: 2.2, hw: 0.6, w: 1.7 });
      k.shape(P.rect(4, -32, 90, 28), { tint: 'sap', w: 0.9 }); k.shape(P.rect(4, -4, 90, 28), { tint: 'straw', w: 0.9 }); k.shape(P.rect(4, 24, 90, 28), { tint: 'rose', w: 0.9 }); k.text('ENOUGH', 55, -12.6, 13.4, { font: 'fat' }); k.text('NEARLY', 55, 15.4, 13.4, { font: 'fat' }); k.text('NOT YET', 55, 43.4, 13.4, { font: 'fat', sx: 0.94 });
      for (let i = 0; i < 12; i++) k.line(`M4 ${-29 + i * 7}H${i % 4 ? 9 : 13}`, 1.1, { even: true });
    }, { seed: 345 }), 480, 320);
  };
  /* The arrow is in front of the waves. While the bath goes over it gets out of the way. */
  A.float = (r, o) => {
    const y = r.world.sea.at(452), b = r.world.bath, n = o.wag = lerp(o.wag || 0, y <= 320 ? 1 : 0, 0.1), ay = clamp(y - 13, 286, 380);
    put(r.c, pic('float', -26, -11, 38, 22, k => { k.shape('M-22 -5H-6V-9.6L10 0L-6 9.6V5H-22Z', { tint: 'crimson', tone: 'b', gap: 1.4, hw: 0.8, w: 1.4 }); k.shape(P.circle(-17, 0, 6.4), { tint: 'sand', tone: 'round', gap: 1.4, hw: 0.7, w: 1.1 }); }, { seed: 346 }), 476, ay, { sx: 1 + n * 0.25 * Math.abs(Math.sin(r.t * 0.2)), sy: 1 + n * 0.25 * Math.abs(Math.sin(r.t * 0.2)), alpha: clamp((Math.abs(b.x - 469) - 42) / 14, 0, 1) });
  };

  /* ---- 3.2: nobody goes anywhere, the scenery goes past ---- */
  const sea = () => X.cloth('sea', (k, c) => {
    X.sky(k, c, [[0, '#27406b'], [0.36, '#5b6fa3'], [0.66, '#a99cc0'], [0.88, '#efc0b2'], [1, '#f7d6b0']], S.y - 6, F - 36); const r = k.rng;
    for (let i = 0; i < 46; i++) { const x = r.range(S.x, S.r), y = r.range(70, 250), q = r.range(0.7, 1.7); k.solid(P.star(x, y, q * 2.2, q * 0.7, 4), 'card', r.range(0.5, 0.95)); }
    k.shape(P.rect(S.x - 8, F - 46, S.w + 16, 60), { tint: '#8fb2c4', tone: 'b', dark: 0.7, gap: 3, hw: 0.8, angle: 0.002, w: 1 });
  }, { haze: 0.1 });
  /* things on the horizon, in the order they go by */
  const PASS = {
    isle: [-70, -64, 140, 70, k => { k.shape('M-64 4Q-50 -14 -20 -18Q6 -26 30 -14Q54 -10 64 4Z', { tint: 'sap', tone: 'b', gap: 2.2, hw: 0.8, w: 1.2 }); k.line('M-14 -18Q-8 -40 -16 -54', 3, { color: 'umber' }); for (const a of [-0.1, 0.14, 0.4, 0.6, 0.86]) k.at(-16, -54, () => k.shape('M0 0Q10 -9 22 0Q10 -3 0 0Z', { tint: 'emerald', w: 0.9 }), 1, -a * TAU); k.shape('M14 -16L20 -30L36 -26L30 -13Z', { tint: 'crimson', w: 1 }); k.line('M16 -14L30 -30M34 -12L22 -28', 1.2); }],
    berg: [-60, -90, 120, 96, k => { k.shape('M-52 4L-40 -30L-28 -26L-10 -72L4 -60L14 -80L34 -34L44 -28L54 4Z', { tint: 'mist', tone: 'br', gap: 2.2, hw: 0.8, w: 1.3 }); k.line('M-10 -72L-4 -30L-18 4M14 -80L16 -40L30 4', 0.9); k.line('M14 -80V-90', 1.4); k.shape('M14 -90L30 -86L14 -82Z', { tint: 'crimson', w: 0.8 }); k.shape('M-36 -30Q-36 -40 -28 -40Q-20 -40 -20 -30ZM-41 -30H-15V-28H-41Z', { tint: 'ink', w: 0.7 }); }],
    serpent: [-104, -86, 206, 92, k => { for (const [x, w, h] of [[-84, 34, 20], [-36, 40, 30], [20, 40, 34]]) k.shape(`M${x - w / 2} 4Q${x - w / 2 + 2} ${-h} ${x} ${-h}Q${x + w / 2 - 2} ${-h} ${x + w / 2} 4H${x + w / 2 - 12}Q${x + w / 2 - 12} ${-h + 14} ${x} ${-h + 14}Q${x - w / 2 + 12} ${-h + 14} ${x - w / 2 + 12} 4Z`, { tint: 'emerald', tone: 'b', gap: 1.9, hw: 0.8, w: 1.3 }); k.shape('M56 4Q52 -46 62 -62Q70 -76 86 -70Q100 -66 96 -56Q86 -50 76 -52Q70 -30 74 4Z', { tint: 'emerald', tone: 'r', gap: 1.9, hw: 0.8, w: 1.4 }); k.shape(P.circle(76, -64, 4), { tint: 'card', w: 0.9 }); k.solid(P.circle(77.4, -64, 1.6), 'ink'); k.line(P.circle(76, -64, 5.6), 1.1); k.line('M81 -64H92', 1.1); k.shape('M62 -72H88M66 -72Q66 -84 75 -84Q84 -84 84 -72Z', { tint: 'ink', w: 1.2 }); }],
    ship: [-54, -100, 110, 106, k => { for (const [x, h] of [[-22, 84], [8, 96], [32, 70]]) { k.line(`M${x} -8V${-h}`, 1.8); k.shape(`M${x - 13} ${-h + 10}H${x + 13}Q${x + 18} ${-h + 24} ${x + 13} ${-h + 36}H${x - 13}Q${x - 8} ${-h + 24} ${x - 13} ${-h + 10}Z`, { tint: 'card', tone: 'r', gap: 1.8, hw: 0.7, w: 1 }); k.shape(`M${x - 15} ${-h + 40}H${x + 15}Q${x + 20} ${-h + 52} ${x + 15} ${-h + 62}H${x - 15}Q${x - 10} ${-h + 52} ${x - 15} ${-h + 40}Z`, { tint: 'rose', tone: 'r', gap: 1.8, hw: 0.7, w: 1 }); } k.shape('M-46 -12H46L36 4H-36Z', { tint: 'wine', tone: 'b', gap: 1.8, hw: 0.9, w: 1.3 }); }],
    light: [-26, -96, 52, 102, k => { k.shape('M-24 4Q-16 -12 0 -12Q16 -12 24 4Z', { tint: 'slate', tone: 'b', gap: 1.8, hw: 0.8, w: 1.2 }); k.shape('M-9 -8L-6 -70H6L9 -8Z', { tint: 'card', tone: 'r', gap: 1.8, hw: 0.7, w: 1.2 }); for (const y of [-22, -44, -64]) k.shape(`M${-8.4 - y * 0.02} ${y}H${8.4 + y * 0.02}V${y - 9}H${-8 - y * 0.02}Z`, { tint: 'crimson', w: 0.9 }); k.shape(P.rect(-7, -84, 14, 13), { tint: 'straw', w: 1.1 }); k.shape('M-9 -84H9L0 -94Z', { tint: 'crimson', w: 1.1 }); }],
    whale: [-62, -70, 124, 76, k => { k.shape('M-54 4Q-50 -30 -10 -32Q30 -32 44 -4L54 -18Q58 -8 50 4Z', { tint: '#7d93a8', tone: 'b', gap: 2, hw: 0.8, w: 1.3 }); k.shape(P.circle(-34, -9, 2.6), { tint: 'card', w: 0.8 }); k.solid(P.circle(-34.6, -9.4, 1.2), 'ink'); k.line('M-52 -2Q-40 2 -30 0', 1.2); k.shape('M-14 -32Q-16 -50 -28 -54Q-34 -46 -30 -44Q-20 -46 -12 -32Q-6 -46 4 -46Q8 -48 4 -56Q-8 -54 -10 -32Z', { tint: 'sky', w: 1 }); }],
  };
  const passer = n => pic('pass/' + n, ...PASS[n], { seed: 350, card: 1, grain: 0.4 });
  const HORIZON = [[250, 'light'], [470, 'isle'], [735, 'ship'], [960, 'berg'], [1190, 'serpent'], [1440, 'whale'], [1660, 'ship'], [1840, 'isle']];
  G.SETS.sea = {
    cloth: sea,
    back(r) { const ch = r.d.change, w = r.world.way || (ch && ch.from.way) || {}, at = w.at || 0, c = r.c; for (const [x, n] of HORIZON) { const X0 = x - at * 0.3; if (X0 > S.x - 110 && X0 < S.r + 110) put(c, passer(n), X0, F - 40 + Math.sin(r.t * 0.02 + x) * 1.6, { alpha: 0.86 }); } gulls(r, [[190, 118, 0.7], [700, 100, 0.8]]); },
  };
  /* velvet, pegged out; the top of it is up in the cloud */
  K.sail = (k, w, H) => k.at(0, 14, () => { const h = H - 14, n = 4; k.c.save(); let d = `M0 0H${w}V${h - 8}`; for (let i = n; i > 0; i--) d += `Q${(i - 0.5) * w / n} ${h + 5} ${(i - 1) * w / n} ${h - 8}`; d += 'Z'; k.trace(outline(d)); k.c.clip(); K.velvet(k, w, h); k.c.restore(); k.line(d, 1.7); for (const x of [8, w / 2, w - 8]) k.shape(P.rect(x - 2.4, -5, 4.8, 12, 1.4), { tint: 'sand', tone: 'r', gap: 1.2, hw: 0.6, w: 1 }); });
  const jag = n => pic('jag/' + n, -54, -6, 108, 100, k => {
    k.shape(['M-52 90L-42 44L-34 48L-27 18L-19 22L-10 2L0 0L7 16L16 11L27 36L36 32L52 90Z', 'M-52 90L-41 36L-31 42L-22 14L-13 18L-4 0L6 3L13 18L24 14L33 44L42 42L52 90Z', 'M-52 90L-40 40L-33 26L-24 30L-13 4L-5 9L4 0L15 20L25 16L38 48L44 46L52 90Z'][n], { tint: '#747883', tone: 'br', gap: 1.9, hw: 1.15, cross: true, w: 2 });
    k.line('M-8 4L-14 34L-8 60M14 14L20 44M-28 22L-32 52', 1.2); k.shape('M-19 21L-10 1.4L0 -0.6L7 15L1 10L-4 17L-11 11Z', { tint: 'card', w: 0.9 });
  }, { seed: 360 + n });
  const SAYS = ['ROCK', '& ROLL', 'ROCK', 'A HARD PLACE', 'ROCK', 'OF AGES', 'ROCK', 'CAKE', 'ROCK', 'BOTTOM'];
  const plank = text => pic('plank/' + text, -24, -56, 136, 66, k => { const c = k.c; c.save(); c.font = G.font(12.5, 'fat'); const w = c.measureText(text).width + 16; c.restore(); k.shape(P.rect(-2, -36, 4, 44), { tint: 'umber', w: 1 }); notice(k, w / 2 - 15, -42, text, 12.5, 'sand'); }, { seed: 364 });
  /* They stand in front of all the waves but one, and the rest of them can be seen through that. */
  const rocks = (r, through) => {
    const c = r.c, w = r.world.way; if (!w) return;
    for (const q of w.rocks) {
      const x = q.x - w.at - 8; if (x < S.x - 130 || x > S.r + 60) continue; const wag = r.world.bath.aground === q ? Math.sin(r.t * 0.9) * 0.8 : 0;
      if (!through) put(c, plank(SAYS[q.n % 10]), x + 28, 396, { turn: (q.hit ? 0.34 : 0.05) + wag * 0.03 });
      put(c, jag(q.n % 3), x + wag, 370, { alpha: through ? 0.4 : 1 });
    }
  };
  const buoy = text => pic('buoy/' + text, -40, -62, 80, 84, k => { k.shape('M-22 0Q-24 14 0 16Q24 14 22 0Z', { tint: 'crimson', tone: 'b', gap: 1.8, hw: 0.8, w: 1.4 }); k.shape('M-18 0L-7 -38H7L18 0Z', { tint: 'card', tone: 'r', gap: 1.8, hw: 0.7, w: 1.4 }); k.shape('M-14 -14L-10.4 -26H10.4L14 -14Z', { tint: 'crimson', w: 1 }); notice(k, 0, -46, text, 11.5, 'straw'); }, { seed: 365 });
  const landing = () => X.skinArt({ skin: 'quay', w: 420, h: 140, seed: 1 }), ashore = () => pic('ashore', -70, -96, 140, 100, k => { for (const q of [-48, 44]) k.shape(P.rect(q, -56, 5, 56), { tint: 'umber', tone: 'r', gap: 1.4, hw: 0.8, w: 1.1 }); notice(k, 0, -60, 'CUSTOMS', 20, 'straw'); }, { seed: 366 });
  A.way = (r, w) => {
    const c = r.c, sea = r.world.sea; sea.way = w.at;
    /* a washing line right across the sea */
    c.save(); c.lineCap = 'round'; for (const [lw, s] of [[3, PAL.ink], [1.5, PAL.sand]]) { c.lineWidth = lw; c.strokeStyle = s; c.beginPath(); c.moveTo(S.x - 4, 219); c.quadraticCurveTo(480, 226 + Math.sin(r.t * 0.03), S.r + 4, 219); c.stroke(); } c.restore();
    [3, 2, 1].forEach((n, i) => { const x = 1010 + i * 1360 - w.at; if (x > S.x - 50 && x < S.r + 50) put(c, buoy('PORT ' + n), x, sea.at(x) - 2, { turn: Math.sin(r.t * 0.04 + i) * 0.09 }); });
    /* and there is the quay */
    const x = w.len + 520 - w.at; if (x < S.r + 20) { put(c, landing(), x, F - 80); put(c, ashore(), x + 96, F - 80); }
  };
  /* A cloud you can sit on. */
  A.cloud = (r, o) => {
    const c = r.c, s = pic('longcloud', S.x - 14, -9, S.w + 28, 40, k => {
      const q = k.rng; let d = `M${S.x - 10} 6`, x = S.x - 10; while (x < S.r + 10) { const w = q.range(26, 44); d += `Q${x + w / 2} ${-q.range(3, 7)} ${x + w} ${x + w > S.r + 8 ? 6 : 1}`; x += w; } d += `V14`; while (x > S.x - 10) { const w = q.range(34, 62); d += `Q${x - w / 2} ${q.range(26, 34)} ${x - w} 14`; x -= w; }
      k.shape(d + 'Z', { tint: '#eceaf3', tone: 'b', dark: 0.9, gap: 2.2, hw: 0.9, angle: 0, w: 1.4, hc: 'night' }); for (let i = 0; i < 22; i++) { const a = S.x + i * 36 + q.range(0, 14); k.line(`M${a} ${q.range(8, 14)}Q${a + 9} ${q.range(4, 8)} ${a + 20} ${q.range(9, 13)}`, 0.9, { color: 'slate' }); }
    }, { seed: 367 });
    c.save(); c.strokeStyle = 'rgba(27,20,16,0.45)'; c.lineWidth = 0.9; for (const x of [150, 370, 590, 810]) { c.beginPath(); c.moveTo(x, S.y); c.lineTo(x, 192 + o.dent * 3); c.stroke(); } c.restore();
    put(c, s, 0, 190 + o.dent * 3 + Math.sin(r.t * 0.025) * 0.8);
  };

  /* ---- 3.3: a quay, by night, and a very small harbour ---- */
  const quay = () => X.cloth('quay', (k, c) => {
    const r = k.rng; X.sky(k, c, [[0, '#1d2f55'], [0.5, '#3d5583'], [0.85, '#7f8db0'], [1, '#a7abc4']], S.y - 6, F);
    for (let i = 0; i < 34; i++) { const x = r.range(S.x, S.r), y = r.range(70, 260), q = r.range(0.7, 1.7); k.solid(P.star(x, y, q * 2.2, q * 0.7, 4), 'card', r.range(0.5, 0.95)); }
    /* masts, a long way off */
    for (const [x, h, t] of [[668, 150, 'wine'], [716, 190, 'prussian'], [762, 164, 'umber'], [822, 178, 'wine']]) { k.line(`M${x} 384V${384 - h}`, 2.4); for (const u of [0.45, 0.68, 0.88]) k.line(`M${x - 24 * (1.2 - u)} ${384 - h * u}H${x + 24 * (1.2 - u)}`, 1.6); for (const s of [-1, 1]) k.line(`M${x} ${386 - h}L${x + s * 30} 380`, 0.8); k.shape(`M${x - 34} 366H${x + 38}L${x + 28} 390H${x - 26}Z`, { tint: t, tone: 'b', gap: 1.9, hw: 0.8, w: 1.3 }); for (let i = 0; i < 4; i++) k.shape(P.circle(x - 18 + i * 13, 375, 2.2), { tint: 'straw', w: 0.7 }); }
    k.shape(P.rect(640, 386, 240, 44), { tint: '#4f7691', tone: 'b', gap: 2.6, hw: 0.8, angle: 0, w: 1 });
    /* the customs house */
    k.shape(P.rect(S.x - 8, 118, 536, F - 118), { tint: '#c9a98a', tone: 'column', dark: 0.55, gap: 3, hw: 0.8, angle: 0, w: 1.5 }); for (let y = 128, q = 0; y < F; y += 12, q++) for (let x = S.x + (q % 2) * 13; x < 622; x += 26) if (r.chance(0.3)) k.line(`M${x} ${y}H${x + 20}M${x} ${y}V${y + 11}`, 0.7);
    k.shape(P.rect(S.x - 10, 108, 542, 13), { tint: 'pearl', tone: 'b', gap: 1.6, hw: 0.8, angle: 0, w: 1.3 }); k.shape(P.poly([214, 108], [330, 62], [446, 108]), { tint: 'pearl', tone: 'b', gap: 2, hw: 0.7, w: 1.4 });
    k.shape(P.rect(196, 128, 268, 27, 2), { tint: 'prussian', tone: 'b', dark: 0.5, gap: 2, hw: 0.7, w: 1.4 }); k.text('CUSTOMS & EXCUSES', 330, 147.4, 17, { font: 'fat', color: 'card', sx: 0.93 });
    for (const x of [122, 520, 572]) { X.windowPane(k, x, 176, 32, 56, x !== 520, { curtain: 'crimson' }); k.shape(P.rect(x - 5, 168, 42, 6), { tint: 'pearl', tone: 'b', gap: 1.4, hw: 0.7, w: 1 }); }
    k.shape(P.rect(186, 300, 76, F - 300), { tint: 'bottle', tone: 'r', gap: 2, hw: 0.9, w: 1.5 }); for (const x of [192, 227]) for (const [y, h] of [[308, 48], [364, 50]]) k.line(P.rect(x, y, 29, h), 1); k.shape(P.arc(224, 300, 38, 0.5, 1)[0].pts, { tint: 'straw', w: 1.3 }); for (const a of [0.6, 0.7, 0.8, 0.9]) k.line(`M224 300L${224 + Math.cos(a * TAU) * 38} ${300 + Math.sin(a * TAU) * 38}`, 1); k.shape(P.circle(218, 366, 2.4), { tint: 'pearl', w: 0.8 });
    notice(k, 306, 316, 'ANYTHING TO', 8.6); notice(k, 306, 331, 'DECLARE?', 8.6); k.shape(P.rect(282, 342, 48, 34, 1), { tint: 'card', w: 1.1 }); k.text('YES', 306, 355, 8.4, { font: 'fat' }); k.text('NO', 306, 366, 8.4, { font: 'fat' }); k.text('IT WAS HIM', 306, 373.6, 5.8, { font: 'fat' });
    /* the last harbour master, and the one before him */
    for (const [x, t] of [[352, 'blush'], [396, 'sap']]) k.at(x, 206, () => { k.shape(P.oval(0, 0, 18, 22), { tint: 'gamboge', tone: 'br', gap: 1.6, hw: 0.8, w: 1.3 }); k.shape(P.oval(0, 0, 14, 18), { tint: 'mist', w: 1 }); k.shape('M-11 12Q-10 4 0 4Q10 4 11 12L8 16H-8Z', { tint: 'prussian', w: 0.9 }); k.shape('M-9 -2Q-4 -11 5 -8Q10 -5 10 -1Q6 6 -2 5Q-7 4 -9 -2Z', { tint: t, tone: 'b', gap: 1.4, hw: 0.7, w: 1 }); k.solid(P.circle(4.6, -3.6, 1.2), 'ink'); k.shape('M-8 -8H8L6 -13H-5Z', { tint: 'ink', w: 0.6 }); k.line('M-9 -8H11', 1.6); });
    /* luggage nobody came back for */
    k.shape(P.rect(536, F - 34, 48, 34), { tint: 'sienna', tone: 'br', gap: 2, hw: 0.9, w: 1.5 }); k.line(`M548 ${F - 34}V${F}M572 ${F - 34}V${F}`, 1.4); k.line(`M552 ${F - 35}Q560 ${F - 45} 568 ${F - 35}`, 2); k.shape(P.rect(552, F - 24, 17, 11), { tint: 'card', w: 0.8 }); k.text('NOT', 560.5, F - 18.8, 4.6, { font: 'fat' }); k.text('MINE', 560.5, F - 14.4, 4.6, { font: 'fat' });
    k.shape(P.rect(486, 122, 6, F - 122), { tint: 'iron', tone: 'r', gap: 1.4, hw: 0.8, w: 1.1 }); for (const y of [160, 250, 340]) k.shape(P.rect(483, y, 12, 5, 1), { tint: 'iron', w: 0.9 }); k.shape(`M486 ${F - 10}H492L502 ${F}H486Z`, { tint: 'iron', w: 1 });
    k.line('M262 258H282Q288 258 288 264', 2.4); k.shape('M279 264H297L294 284H282Z', { tint: 'straw', w: 1.3 }); k.shape('M276 264H300L288 254Z', { tint: 'iron', w: 1.1 }); k.line('M288 264V284', 0.9);
    /* the pier the gate runs in */
    k.shape(P.rect(616, S.y - 8, 32, F - 152 - S.y + 8), { tint: '#a9a39a', tone: 'column', gap: 2.2, hw: 1, angle: 0.25, w: 1.7 }); for (let y = 58, q = 0; y < F - 156; y += 15, q++) { k.line(`M616 ${y}H648`, 1); k.line(`M${q % 2 ? 626 : 638} ${y}V${y + 15}`, 1); } k.shape(P.rect(610, F - 160, 44, 10, 1), { tint: 'pearl', tone: 'b', gap: 1.5, hw: 0.8, angle: 0, w: 1.4 });
    k.shape(P.rect(612, F - 150, 5, 150), { tint: 'iron', w: 1 }); k.shape(P.rect(646, F - 150, 5, 150), { tint: 'iron', w: 1 });
  }, { haze: 0.1, air: '#e9e2ea' });
  const calm = { amp: 0, y: 392, at() { return 392; } };
  G.SETS.quay = { cloth: quay, back(r) { roll(r, calm, 0, 650); roll(r, calm, 1, 650); } };
  /* A gate, side on, and a very big lock. */
  A.gate = (r, o) => {
    const c = r.c, q = r.pos(o.solid), w = r.world; c.save(); c.beginPath(); c.rect(560, F - 150, 140, 160); c.clip();
    put(c, pic('gate', -3, 0, 22, 154, k => { k.shape(P.rect(0, 0, 16, 150, 1), { tint: 'iron', tone: 'column', gap: 1.6, hw: 1, angle: 0.25, w: 1.6 }); for (let y = 8; y < 148; y += 14) for (const x of [4, 12]) k.shape(P.circle(x, y, 1.6), { tint: 'pearl', w: 0.6 }); for (const y of [28, 76, 124]) k.shape(P.rect(-2, y, 20, 7, 1), { tint: 'slate', tone: 'b', gap: 1.2, hw: 0.7, w: 1.1 }); for (const x of [2, 7, 12]) k.shape(`M${x} 149L${x + 1.6} 154L${x + 3.2} 149Z`, { tint: 'pearl', w: 0.7 }); }, { seed: 370, card: 1.4 }), q.x, q.y);
    if (!w.unlocked) put(c, lock(), 610, F - 76 + (w.keyed ? 0 : Math.max(0, Math.sin(r.t * 0.02) - 0.96) * 30), { turn: Math.sin(r.t * 0.025) * 0.03 });
    c.restore();
  };
  const lock = () => pic('lock', -19, -30, 38, 58, k => { k.shape('M-11 0V-12Q-11 -27 0 -27Q11 -27 11 -12V0H6V-12Q6 -21 0 -21Q-6 -21 -6 -12V0Z', { tint: 'pearl', tone: 'r', gap: 1.4, hw: 0.8, w: 1.4 }); k.shape(P.rect(-17, -2, 34, 28, 5), { tint: 'slate', tone: 'br', gap: 1.8, hw: 1, w: 1.8 }); k.line(P.rect(-13, 2, 26, 20, 3), 0.9); k.solid(P.circle(0, 10, 3.6), 'ink'); k.solid('M-2 11H2L3.4 20H-3.4Z', 'ink'); }, { seed: 371 });
  const key = () => pic('key', -7, -7, 14, 28, k => { k.shape(P.circle(0, -1, 5.2), { tint: 'pearl', tone: 'r', gap: 1.2, hw: 0.7, w: 1.3 }); k.shape(P.circle(0, -1, 2.2), { tint: 'night', w: 0.8 }); k.shape('M-1.5 4H1.5V18H-1.5Z', { tint: 'pearl', w: 1 }); k.shape('M1.5 11H5V14H1.5ZM1.5 15.4H4.4V18H1.5Z', { tint: 'pearl', w: 0.8 }); }, { seed: 372, card: 1.1 });
  const cork = () => pic('cork', -6, -6, 12, 12, k => { k.shape('M-4.4 -4H4.4L3.4 4.4H-3.4Z', { tint: 'sand', tone: 'r', gap: 1.2, hw: 0.7, w: 1.1 }); for (const [x, y] of [[-1.4, -1], [1.6, 1.6]]) k.solid(P.circle(x, y, 0.6), 'umber'); }, { seed: 373, card: 1 });
  const carp = () => pic('goldfish', -15, -9, 28, 18, k => { k.shape('M-5 0Q-13 -9 -14 -6Q-10.4 0 -14 6Q-13 9 -5 1Z', { tint: 'blush', tone: 'l', gap: 1.3, hw: 0.6, w: 0.9 }); k.shape('M-7 0Q-3 -7.4 4 -6Q11.4 -4 11.6 0.6Q8 6.6 1 6.2Q-5 5 -7 0Z', { tint: '#ee7a3e', tone: 'b', gap: 1.3, hw: 0.7, w: 1.1 }); k.shape('M-2 -6L1 -9L5 -6Z', { tint: 'blush', w: 0.8 }); k.shape(P.circle(6.4, -1.2, 2.5), { tint: 'card', w: 0.8 }); k.line('M9.4 3Q10.6 2.6 11.4 1.6', 0.9); }, { seed: 374, card: 0.8 });
  const glass = part => pic('bowl/' + part, -32, -56, 64, 60, k => {
    if (part === 'back') { k.shape('M-14 -44Q-27 -36 -27 -21Q-27 -3 -10 0H10Q27 -3 27 -21Q27 -36 14 -44Z', { tint: '#dbeaf0', w: 0 }); return; }
    k.line('M-14 -44Q-27 -36 -27 -21Q-27 -3 -10 0H10Q27 -3 27 -21Q27 -36 14 -44', 2); k.shape(P.oval(0, -44.6, 16.4, 3.4), { card: false, w: 1.5 }); k.line('M-21 -28Q-23 -18 -18 -9', 2, { color: 'card' }); k.line('M17 -34Q21 -28 21.4 -22', 1.4, { color: 'card' });
  }, { seed: 375, card: 0 });
  A.bowl = (r, o) => {
    view = r; const c = r.c, w = r.world, x = o.x, y = o.y, wob = o.wob > 0 ? Math.sin(o.wob * 0.8) * o.wob * 0.004 : 0, Y = lerp(-35, -44, o.rise), hum = o.roll && o.rise < 1 ? Math.sin(r.t * 0.9) * 0.35 : 0;
    put(c, pic('shelf', -56, -4, 112, 54, k => { for (const q of [-22, 22]) k.shape(`M${q - 2} 6V34H${q + 2}V20Q${q + (q < 0 ? 16 : -16)} 16 ${q + (q < 0 ? 18 : -18)} 6Z`, { tint: 'umber', w: 1.1 }); k.shape(P.rect(-33, 0, 66, 7, 1), { tint: 'sand', tone: 'b', gap: 1.4, hw: 0.8, angle: 0, w: 1.4 }); k.shape(P.rect(-54, 26, 108, 17, 2), { tint: 'straw', tone: 'b', dark: 0.5, gap: 1.6, hw: 0.6, w: 1.3 }); k.text('HARBOUR MASTER', 0, 38, 9.4, { font: 'fat', sx: 0.94 }); }, { seed: 376 }), x, y);
    c.save(); c.translate(x, y); c.rotate(wob); put(c, glass('back'), 0, 0);
    c.save(); c.beginPath(); c.moveTo(-14, -44); c.quadraticCurveTo(-27, -36, -27, -21); c.quadraticCurveTo(-27, -3, -10, 0); c.lineTo(10, 0); c.quadraticCurveTo(27, -3, 27, -21); c.quadraticCurveTo(27, -36, 14, -44); c.closePath(); c.clip();
    const g = c.createLinearGradient(0, Y, 0, 0); g.addColorStop(0, '#9fd0e4'); g.addColorStop(1, '#4e93b8'); c.fillStyle = g; c.fillRect(-30, Y + hum, 60, 60);
    put(c, pic('castle', -14, -16, 26, 18, k => { k.shape('M-12 1V-9H-9V-6H-6V-9H-3V-6H0V-9H3V1Z', { tint: 'rose', tone: 'r', gap: 1.4, hw: 0.7, w: 1 }); k.solid('M-7 1V-3Q-4.5 -6 -2 -3V1Z', 'ink'); for (let i = 0; i < 9; i++) k.shape(P.circle(-11 + i * 2.6, 0.6, 1.4), { tint: i % 2 ? 'sand' : 'card', w: 0.5 }); }, { seed: 377, card: 0 }), -9, -1);
    if (!w.keyed) { c.strokeStyle = PAL.crimson; c.lineWidth = 1.2; c.beginPath(); c.moveTo(11, -12); const u = o.spill; if (u < 0.02) c.quadraticCurveTo(14 + Math.sin(r.t * 0.05) * 2, -24, 11, Y + 3); else c.lineTo(15, -45); c.stroke(); put(c, key(), 11, -15 - o.spill * 13, { turn: 0.25 + Math.sin(r.t * 0.04) * 0.06, sx: 0.72, sy: 0.72 }); }
    const s = o.look < 0 ? -1 : 1, fy = -19 + Math.sin(o.t * 0.05) * 2.4 - o.swim * 5; put(c, carp(), o.look * 9, fy, { sx: s * (0.84 + 0.05 * Math.sin(o.t * 0.24)), sy: 0.86, turn: s * (-o.swim * 0.3) }); c.fillStyle = PAL.ink; c.beginPath(); c.arc(o.look * 9 + s * 5.6, fy - 1.4 - o.swim * 2, 1.15, 0, TAU); c.fill();
    c.restore(); c.strokeStyle = PAL.card; c.lineWidth = 1.7; c.beginPath(); c.ellipse(0, Y + hum, lerp(20.6, 14.4, o.rise), 2.4, 0, 0, TAU); c.stroke();
    if (!w.keyed && o.spill < 0.02) put(c, cork(), 11, Y - 1 + hum + Math.sin(r.t * 0.06), { turn: Math.sin(r.t * 0.05) * 0.15 });
    put(c, glass('front'), 0, 0); c.restore();
  };
  /* Over it goes, and hangs where he can reach: in front of the string that holds the word. */
  A.dangle = (r, o) => {
    const c = r.c, w = r.world, x = o.x, y = o.y; if (!w.keyed && o.spill >= 0.02) { const u = ease.inOut(o.spill), T0 = o.cork, cx = lerp(x + 13, T0.x, u), cy = lerp(y - 46, T0.y + T0.pull * 14, u) - Math.sin(u * Math.PI) * 13; c.strokeStyle = PAL.crimson; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 15, y - 45); c.quadraticCurveTo(x + 15 + 24 * u, y - 48 + 18 * u, cx, cy - 4); c.stroke(); put(c, cork(), cx, cy, { sx: 1.5, sy: 1.5, turn: Math.sin(r.t * 0.08) * 0.2 }); }
  };
  /* The key, once he has it. */
  A.inHand = (r, w) => { if (!w.keyed || w.unlocked || w.gus.away) return; const h = r.live.gus.hand, p = w.gus; if (!h) return; put(r.c, key(), h.x + p.face * 2, h.y + 2, { turn: -p.face * 0.4, sx: 1.15, sy: 1.15 }); };
  /* The good close look: let down on two strings, as if at a lecture. */
  A.enlarged = (r, o, b) => {
    if (o.down <= 0 && r.K > 0.01) return; const c = r.c, x = o.x, y = lerp(-110, o.y, ease.back(o.down)), held = !r.world.keyed, rise = held ? b.rise : lerp(0.4, 1, b.rise), lv = lerp(34, -28, rise);          // out it goes again; but we do not lose the fish
    c.save(); c.strokeStyle = 'rgba(27,20,16,0.6)'; c.lineWidth = 1.1; for (const q of [-66, 66]) { c.beginPath(); c.moveTo(x + q, S.y); c.lineTo(x + q, y - 78); c.stroke(); } c.restore();
    put(c, pic('enlarged/back', -92, -84, 184, 172, k => { k.shape(P.rect(-90, -82, 180, 168, 4), { tint: 'honey', tone: 'br', gap: 2, hw: 0.9, w: 1.8 }); k.shape(P.rect(-80, -72, 160, 126), { tint: '#f1ead6', tone: 't', dark: 0.35, gap: 2.4, hw: 0.6, w: 1.3 }); k.shape(P.rect(-80, 60, 160, 19), { tint: 'card', w: 1.1 }); k.text('MUCH ENLARGED', 0, 74.4, 14, { font: 'fat', sx: 0.92 }); }, { seed: 380 }), x, y);
    c.save(); c.translate(x, y); c.beginPath(); c.rect(-79, -71, 158, 124); c.clip();
    const g = c.createLinearGradient(0, lv, 0, 54); g.addColorStop(0, '#a5d4e6'); g.addColorStop(1, '#5a9dc0'); c.fillStyle = g; c.beginPath(); c.moveTo(-79, 60); for (let q = -79; q <= 30; q += 4) c.lineTo(q, lv + Math.sin(q * 0.09 + r.t * 0.12) * 1.6 + (q > 18 ? -(q - 18) * 0.35 * rise : 0)); c.lineTo(30, 60); c.closePath(); c.fill(); c.strokeStyle = PAL.ink; c.lineWidth = 1.6; c.stroke();
    c.strokeStyle = 'rgba(27,20,16,0.55)'; c.lineWidth = 1; for (let i = 0; i < 6; i++) { const q = lv + 9 + i * 9; c.beginPath(); c.moveTo(-74 + (i % 2) * 14, q); c.quadraticCurveTo(-40, q - 3, -10 + (i % 2) * 20, q); c.stroke(); }
    const u = ease.inOut(b.spill), over = u > 0.5, kx = lerp(2, 53, u), ky = lerp(lv - 9, 100, u * u) - Math.sin(u * Math.PI) * 30;
    put(c, pic('ruler', 40, -40, 44, 100, k => { for (let i = 0; i < 5; i++) k.line(`M46 ${-28 + i * 15.5}H${i % 4 ? 54 : 62}`, 1.5, { even: true }); k.line('M46 -28V34', 1.6, { even: true }); k.text('1 INCH', 68, 14, 12, { font: 'fat', turn: -TAU / 4 }); }, { seed: 384, card: 0 }), 0, 0);
    const wall = () => put(c, pic('rim', 24, -40, 20, 100, k => k.shape('M30 58V-24Q30 -30 34 -30Q38 -30 38 -24V58Z', { tint: 'mist', tone: 'r', gap: 1.6, hw: 0.8, w: 1.7 }), { seed: 383, card: 0 }), 0, 0), line = () => { c.strokeStyle = PAL.ink; for (const [lw, s] of [[4.4, PAL.ink], [2.4, PAL.crimson]]) { c.lineWidth = lw; c.strokeStyle = s; c.beginPath(); if (over) { c.moveTo(20, 60); c.lineTo(29, -27); c.quadraticCurveTo(34, -37, 39, -28); c.lineTo(kx - 6, Math.min(60, ky - 14)); } else { c.moveTo(kx - 1, ky + 16); c.quadraticCurveTo(kx - 8, (ky + 60) / 2, kx - 2, 60); } c.stroke(); } };
    if (over) wall(); if (held) { line(); put(c, pic('bigcork', -26, -24, 52, 48, k => { k.shape('M-21 -18H21L16 20H-16Z', { tint: 'sand', tone: 'br', gap: 2, hw: 0.9, w: 1.8 }); k.shape(P.oval(0, -18, 21, 5), { tint: 'sand', w: 1.5 }); for (const [a, e] of [[-9, -4], [5, 3], [-3, 10], [11, -7]]) k.solid(P.oval(a, e, 2, 1.3), 'umber'); }, { seed: 381, card: 1.2 }), kx, ky, { turn: Math.sin(r.t * 0.07) * 0.08 + u * 1.1 }); } if (!over) wall();
    /* the harbour master, looking into it */
    const hy = lv + 40 + Math.sin(r.t * 0.04) * 2; put(c, pic('bigfish', -60, -34, 104, 70, k => { k.shape('M-60 -26Q-18 -36 8 -20Q30 -8 33 2Q26 6 24 9Q30 14 24 18Q4 32 -30 30L-60 28Z', { tint: '#ee7a3e', tone: 'b', gap: 2.4, hw: 0.9, w: 1.9 }); k.line('M-16 -27Q-28 0 -14 27', 1.8); for (let i = 0; i < 4; i++) k.line(`M${-28 - i * 9} -14Q${-34 - i * 9} -8 ${-28 - i * 9} -2M${-32 - i * 9} 4Q${-38 - i * 9} 10 ${-32 - i * 9} 16`, 1.1); k.line('M24 9Q14 9 9 6', 1.6); k.shape(P.circle(6, -8, 10), { tint: 'card', w: 1.5 }); k.tint(P.circle(-3, 10, 5), 'blush', { card: false, alpha: 0.8 }); }, { seed: 382, card: 0.9 }), -46, hy);
    c.fillStyle = PAL.ink; c.beginPath(); c.arc(-36 + rise * 2, hy - 12 + b.spill * 3, 4.8, 0, TAU); c.fill(); c.fillStyle = PAL.card; c.beginPath(); c.arc(-34 + rise * 2, hy - 14 + b.spill * 3, 1.5, 0, TAU); c.fill();
    c.restore();
  };
  /* What there is to see by, when she shines. */
  A.small = (r, b) => { const e = r.world.edie, q = []; if (e.shape === 'MOON') { const p = r.pos(e); q.push({ x: p.x, y: p.y - 17, r: 90 + e.lean * 60, tint: G.theatre.GEL.moon }); } q.push({ x: b.x, y: b.y - 20, r: 96, k: 0.9 }, { x: r.world.gus.cx, y: r.world.gus.y + 26, r: 88, k: 0.8 }); if (r.world.glass && r.world.glass.down > 0.3) q.push({ x: 752, y: 176, r: 150, k: r.world.glass.down }); return q; };

  /* ---- 3.4: night, and everybody else who tried it ---- */
  const wreck = (k, x, y, name, a, t, broke) => k.at(x, y, () => {
    k.line('M-6 -14L4 -70M4 -70L30 -18M-2 -44H20', 2); k.shape('M4 -66L24 -40L2 -34Z', { tint: 'pearl', tone: 'r', gap: 1.8, hw: 0.7, w: 1.1 });
    if (broke) { k.shape('M-50 -20L-6 -17L-12 -8L-4 -2L-10 14H-38Z', { tint: t, tone: 'b', gap: 2, hw: 0.9, w: 1.4 }); k.at(8, -6, () => k.shape('M-2 -14L46 -26L38 10L-4 14L4 4L-6 -2Z', { tint: t, tone: 'b', gap: 2, hw: 0.9, w: 1.4 }), 1, 0.22); }
    else k.shape('M-50 -20H52L40 14H-38Z', { tint: t, tone: 'b', gap: 2, hw: 0.9, w: 1.4 });
    k.shape(P.rect(-41, -15, 84, 14, 1), { tint: 'card', w: 0.9 }); k.text(name, 1, -4.4, 10, { font: 'fat', sx: Math.min(1, 78 / (name.length * 8.2)) });
  }, 1, a);
  const night = () => X.cloth('night', (k, c) => {
    const r = k.rng; X.sky(k, c, [[0, '#26375f'], [0.5, '#46608f'], [0.85, '#7d92b8'], [1, '#98a8c6']], S.y - 6, F - 36);
    for (let i = 0; i < 52; i++) { const x = r.range(S.x, S.r), y = r.range(66, 290), q = r.range(0.7, 1.9); k.solid(P.star(x, y, q * 2.2, q * 0.7, 4), 'card', r.range(0.5, 0.95)); }
    X.cloud(k, 128, 176, 130, '#c3cbe0'); X.cloud(k, 470, 132, 170, '#c3cbe0'); X.cloud(k, 684, 210, 110, '#c3cbe0');
    k.shape(P.rect(S.x - 8, F - 50, S.w + 16, 60), { tint: '#5f86a3', tone: 'b', dark: 0.7, gap: 3, hw: 0.8, angle: 0.002, w: 1 });
    wreck(k, 338, 380, 'MAYBE', -0.1, 'sienna'); wreck(k, 520, 384, 'PROBABLY', 0.16, 'wine'); wreck(k, 700, 382, 'DEFINITELY', -0.06, 'umber', true);
    /* home */
    k.shape(`M796 ${F - 34}Q806 340 832 336H880V${F - 30}Z`, { tint: 'slate', tone: 'b', gap: 2, hw: 0.9, w: 1.4 }); k.shape(P.rect(818, 262, 60, 78), { tint: 'rose', tone: 'r', gap: 2.2, hw: 0.8, w: 1.4 }); roof(k, 818, 262, 60, 24, 'sienna'); X.windowPane(k, 830, 278, 20, 24, true, { curtain: 'crimson' }); k.shape(P.rect(850, 306, 18, 34), { tint: 'sap', w: 1.2 });
  }, { haze: 0.08 });
  G.SETS.night = {
    cloth: night,
    /* somebody has left a light on */
    glow(r) { const c = r.c, u = 0.8 + 0.2 * Math.sin(r.t * 0.07), g = c.createRadialGradient(840, 290, 2, 840, 290, 54); g.addColorStop(0, `rgba(255,214,120,${0.75 * u})`); g.addColorStop(1, 'rgba(255,200,100,0)'); if (r.d.light.dark < 0.5) return; c.fillStyle = g; c.fillRect(786, 236, 108, 108); c.fillStyle = '#f8d374'; c.fillRect(831, 279, 18, 22); c.strokeStyle = PAL.ink; c.lineWidth = 1.2; c.beginPath(); c.moveTo(840, 279); c.lineTo(840, 301); c.moveTo(831, 290); c.lineTo(849, 290); c.stroke(); },
  };
  K.post = (k, w, h) => { k.shape(P.rect(0, 0, w, h, 1), { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.9, angle: 0, w: 1.6 }); for (let x = 9; x < w; x += 10) k.line(`M${x} 1V${h - 1}`, 1.1); k.shape(P.rect(-2, -1, w + 4, 4, 1), { tint: 'card', w: 1 }); };
  const peak = n => pic('peak/' + n, -38, -6, 76, 80, k => {
    k.shape(['M-34 74L-26 30L-18 34L-8 4L0 0L8 18L18 12L26 40L34 74Z', 'M-34 74L-28 36L-18 16L-10 20L0 0L10 6L16 28L26 26L34 74Z', 'M-34 74L-24 24L-14 30L-6 6L4 0L12 24L22 20L34 74Z'][n], { tint: '#747883', tone: 'br', gap: 1.9, hw: 1.1, cross: true, w: 1.9 });
    for (const x of [-7, 7]) k.shape(P.oval(x, 27, 4.6, 5.4), { tint: 'card', w: 1.1 }); k.line('M-13 20L-4 22M13 20L4 22', 2); k.line('M-6 41Q0 37 6 41', 1.6);
  }, { seed: 390 + n });
  /* Rocks. They come up, have a look, and go down again. */
  A.teeth = (r, o) => {
    const c = r.c, w = r.world, sea = w.sea;
    for (const s of w.posts || []) { const q = r.pos(s); put(c, pic('stilts', -3, 8, 54, 172, k => { for (const x of [5, 37]) { k.shape(P.rect(x, 8, 6, 168), { tint: 'umber', tone: 'r', gap: 1.5, hw: 0.9, w: 1.3 }); } k.line('M9 24L39 74M39 24L9 74M9 84L39 134M39 84L9 134', 2.2); k.shape(P.rect(1, 74, 46, 6), { tint: 'umber', tone: 'b', gap: 1.4, hw: 0.8, w: 1.1 }); }, { seed: 394, card: 1.2 }), q.x, q.y); }
    o.xs.forEach((x, i) => {
      const f = o.phase(i), y = sea.at(x), u = (f < 120 ? ease.back(clamp((f + 1) / 11, 0, 1)) : 1 - clamp((f - 120) / 12, 0, 1)) * (1 - o.down);
      if (u > 0.01) { put(c, peak(i), x + (f > 104 && f < 120 ? Math.sin(r.t * 1.1) * 0.8 : 0), y - 30 * u + (1 - u) * 34); const b = w.bath, dx = clamp((b.x - x) / 60, -1, 1); c.fillStyle = PAL.ink; for (const q of [-7, 7]) { c.beginPath(); c.arc(x + q + dx * 2.4, y - 30 * u + (1 - u) * 34 + 27, 1.9, 0, TAU); c.fill(); } }
      if (f > 204 && !o.off) for (let j = 0; j < 5; j++) { const v = loop(r.t * 0.035 + j * 0.23, 1); c.save(); c.globalAlpha = 1 - v; c.fillStyle = PAL.card; c.strokeStyle = PAL.ink; c.lineWidth = 1; c.beginPath(); c.arc(x - 16 + j * 8, y - 4 - v * 15, 2 + (j % 3), 0, TAU); c.fill(); c.stroke(); c.restore(); }
    });
  };
  /* Company. Somebody up there finds them a light. */
  A.guest = r => { const b = r.world.bath; return b.visit ? [{ x: b.x, y: b.at - 32, r: 118, k: 0.95 }] : []; };
  /* Luminous paint. Hers is the next one along; or the one before, if she has lost him. */
  A.edges = (r, w) => {
    A.face(r, 'edie');
    if (w.bed.on || r.d.light.dark < 0.4) return; const c = r.c; c.save(); c.lineCap = 'round';
    w.posts.forEach((s, i) => { const next = i === w.at + (w.behind ? -1 : 1), k = next ? 0.75 + 0.25 * Math.sin(r.t * 0.12) : 0.4; for (const [lw, a] of [[7, 0.16], [2.2, 0.9]]) { c.lineWidth = lw; c.strokeStyle = `rgba(190,236,255,${a * k})`; c.beginPath(); c.moveTo(s.x + 1, s.y + 9); c.lineTo(s.x + 1, s.y + 0.5); c.lineTo(s.x + s.w - 1, s.y + 0.5); c.lineTo(s.x + s.w - 1, s.y + 9); c.stroke(); } });
    c.restore();
  };

  /* ---- 3.5: a cardboard ship ---- */
  const deck = () => X.cloth('deck', (k, c) => {
    X.sky(k, c, [[0, '#4d5f70'], [0.4, '#8496a0'], [0.75, '#c3c8bd'], [1, '#e0d6b8']], S.y - 6, F);
    for (const [x, y, w, t] of [[70, 128, 250, '#8d9aa6'], [330, 104, 230, '#9ba7b0'], [560, 136, 300, '#8d9aa6'], [150, 190, 160, '#b4bcc0'], [500, 208, 190, '#b4bcc0'], [730, 236, 130, '#c3c8c6']]) X.cloud(k, x, y, w, t);
  }, { haze: 0.12 });
  /* where they have been trying to get to */
  const port = () => pic('port', S.x - 8, 190, S.w + 24, 236, k => {
    const B = 392; k.shape(P.rect(S.x - 10, B - 4, S.w + 24, 50), { tint: '#cdb691', tone: 'b', gap: 2.6, hw: 0.9, angle: 0, w: 1.4 });
    X.terrace(k, 312, B, 88, 3, { tint: 'rose', brick: 1, shop: 'DRY GOODS', shopTint: 'prussian', fh: 44 }); X.terrace(k, 402, B, 78, 2, { tint: 'mist', door: 'crimson', fh: 46 }); X.terrace(k, 484, B, 100, 3, { tint: 'straw', door: 'wine', fh: 43 }); X.terrace(k, 590, B, 80, 2, { tint: 'sap', door: 'prussian', fh: 48 }); X.terrace(k, 674, B, 72, 3, { tint: 'blush', brick: 1, door: 'emerald', fh: 44 }); X.terrace(k, 750, B, 104, 2, { tint: 'sand', shop: 'WET GOODS', shopTint: 'wine', fh: 47 });
    k.shape(P.rect(S.x - 8, B - 112, 206, 112), { tint: 'pearl', tone: 'column', dark: 0.6, gap: 2.6, hw: 0.8, w: 1.4 }); k.shape(P.poly([S.x - 12, B - 112], [200, B - 160], [312, B - 112]), { tint: 'pearl', tone: 'b', gap: 2, hw: 0.8, w: 1.4 }); k.shape(P.rect(158, B - 146, 124, 36, 2), { tint: 'crimson', w: 1.6 }); k.text('PORT', 220, B - 118, 27, { font: 'fat', color: 'card' });
  }, { seed: 395, card: 1.2, grain: 0.5 });
  const wash = n => pic('wash/' + n, -20, -4, 40, 56, k => {
    if (n === 0) { k.shape('M-13 0H13L17 18L11 19L9 10V50H2V28H-2V50H-9V10L-11 19L-17 18Z', { tint: 'rose', tone: 'r', gap: 1.7, hw: 0.7, w: 1.3 }); for (const y of [6, 12, 18]) k.solid(P.circle(0, y, 1.1), 'ink'); k.line('M-5 29H5', 1); }
    else if (n === 1) { k.shape('M-14 0H14V9L9 11V32H-9V11L-14 9Z', { tint: 'card', tone: 'r', gap: 1.7, hw: 0.7, w: 1.3 }); for (const y of [15, 20, 25]) k.line(`M-9 ${y}H9`, 2.6, { color: 'prussian', even: true }); }
    else if (n === 2) { for (const x of [-9, 7]) k.shape(`M${x - 4} 0H${x + 4}V15Q${x + 13} 17 ${x + 12} 23H${x - 4}Z`, { tint: 'crimson', tone: 'b', gap: 1.5, hw: 0.7, w: 1.2 }); }
    else { k.shape('M-15 0H15L13 24H3L0 12L-3 24H-13Z', { tint: 'straw', tone: 'r', gap: 1.7, hw: 0.7, w: 1.3 }); for (const [x, y] of [[-7, 8], [6, 7], [-8, 17], [8, 17]]) k.solid(P.circle(x, y, 1.6), 'crimson'); }
  }, { seed: 396 + n, card: 1.2 });
  const rigging = () => pic('rigging', S.x - 8, S.y - 6, S.w + 16, F - S.y + 8, k => {
    for (const s of [-1, 1]) for (const q of [0, 1, 2]) k.line(`M${476 + s * 5} 70L${476 + s * (74 + q * 22)} ${F - 22}`, 1.3); for (let i = 1; i < 14; i++) { const y = 92 + i * 23, u = (y - 70) / (F - 92); for (const s of [-1, 1]) k.line(`M${476 + s * (5 + 69 * u)} ${y}L${476 + s * (5 + 113 * u)} ${y}`, 1); }
    k.shape(P.rect(469, S.y - 8, 14, F - S.y + 8), { tint: 'sienna', tone: 'column', gap: 1.8, hw: 1, angle: 0.25, w: 1.6 }); for (const y of [118, 210, 330, 404]) k.shape(P.rect(466, y, 20, 6, 1), { tint: 'iron', w: 1.1 });
    k.shape(P.rect(366, 104, 220, 8, 3), { tint: 'sienna', tone: 'b', gap: 1.6, hw: 0.9, angle: 0, w: 1.4 }); let d = 'M372 110'; for (let i = 0; i < 8; i++) d += `Q${386 + i * 26} ${132 - (i % 2) * 3} ${398 + i * 26} 111`; k.shape(d + 'V104H372Z', { tint: 'card', tone: 'b', gap: 2, hw: 0.8, w: 1.4 }); for (let i = 0; i < 8; i++) k.line(`M${398 + i * 26 - 13} 102V124`, 1.6, { color: 'umber' });
    /* a rail, of rope, so that nobody thinks of standing on it */
    for (let x = S.x + 14; x < S.r; x += 46) if (x < 180 || x > 272) { k.shape(P.rect(x - 2, F - 30, 4.6, 31, 1), { tint: 'card', tone: 'r', gap: 1.3, hw: 0.7, w: 1.1 }); k.shape(P.circle(x + 0.3, F - 31, 3), { tint: 'sienna', w: 1 }); }
    for (const [a, b] of [[S.x - 6, 180], [272, S.r + 6]]) for (const y of [F - 27, F - 14]) { let e = `M${a} ${y}`; for (let x = a; x < b - 20; x += 46) e += `Q${x + 23} ${y + 7} ${Math.min(b, x + 46)} ${y}`; k.line(e, 2.6, { even: true }); k.line(e, 1.2, { color: 'sand', even: true }); }
    for (const x of [331, 652]) { k.shape(P.circle(x, F - 25, 15), { tint: 'card', tone: 'br', gap: 1.6, hw: 0.8, w: 1.5 }); for (let i = 0; i < 4; i++) k.at(x, F - 25, () => k.shape('M8 -4H15V4H8Z', { tint: 'crimson', w: 0.9 }), 1, (i + 0.5) * TAU / 4); k.shape(P.circle(x, F - 25, 7.6), { tint: '#9fb4bd', w: 1.2 }); }
    k.shape(P.rect(548, F - 37, 78, 17, 1), { tint: 'prussian', w: 1.2 }); k.text('PERHAPS', 587, F - 24.6, 10.6, { font: 'fat', color: 'card' });
    /* the gangway */
    for (const x of [184, 268]) { k.shape(P.rect(x - 4, F - 118, 8, 119, 1), { tint: 'umber', tone: 'r', gap: 1.5, hw: 0.9, w: 1.4 }); k.shape(P.circle(x, F - 121, 5.4), { tint: 'straw', tone: 'round', gap: 1.4, hw: 0.7, w: 1.2 }); } notice(k, 226, F - 112, 'GANGWAY', 12.4, 'straw');
  }, { seed: 397, card: 0.9, grain: 0.5 });
  const swell = { amp: 0, y: 398, at() { return this.y; } };
  G.SETS.deck = {
    cloth: deck,
    back(r) {
      const c = r.c, w = r.world, b = w.blow, u = ease.inOut(clamp(w.turned || 0, 0, 1)), wind = b ? b.lift : 0;
      c.save(); c.translate(0, Math.sin(r.t * 0.017) * 2.4);
      for (const [x, n] of [[250, 'light'], [560, 'ship'], [760, 'isle'], [-160, 'berg'], [-420, 'whale']]) { const X0 = x + u * 1000; if (X0 > S.x - 110 && X0 < S.r + 110) put(c, passer(n), X0, F - 38, { alpha: 0.85 }); }
      swell.y = 400; swell.way = u * 900; roll(r, swell, 0); if (u > 0.02) put(c, port(), (u - 1) * 800, 0); roll(r, swell, 1); roll(r, swell, 2); c.restore();
      if (w.port) bunting(r, c);
      put(c, rigging(), 0, 0);
      /* monday's washing: any fool can see which way it blows */
      c.save(); c.strokeStyle = PAL.ink; c.lineWidth = 1.4; for (const [x0, x1] of [[S.x - 4, 470], [482, S.r + 4]]) { c.beginPath(); c.moveTo(x0, 150); c.quadraticCurveTo((x0 + x1) / 2, 166, x1, 150); c.stroke(); } c.restore();
      [[150, 0], [214, 2], [286, 1], [352, 3], [420, 2], [540, 1], [604, 3], [668, 0], [730, 2], [796, 1]].forEach(([x, n], i) => { const v = x < 476 ? (x - S.x) / 374 : (x - 482) / 382, y = 151 + Math.sin(v * Math.PI) * 7.6, f = Math.sin(r.t * (0.05 + Math.abs(wind) * 0.42) + i * 1.3) * (0.06 + Math.abs(wind) * 0.16); put(c, wash(n), x, y, { turn: -wind * 1.12 + f }); });
      /* and what is across the gangway */
      if (!w.port) { c.save(); c.lineWidth = 2.4; c.strokeStyle = PAL.ink; c.setLineDash([4, 2.6]); c.beginPath(); c.moveTo(187, F - 50); c.quadraticCurveTo(226, F - 34, 265, F - 50); c.stroke(); c.restore(); put(c, pic('notyet', -34, -10, 68, 22, k => notice(k, 0, 0, 'NOT YET', 11, 'rose'), { seed: 398 }), 226, F - 38, { turn: Math.sin(r.t * 0.04) * 0.05 + wind * 0.2 }); }
      else put(c, gangplank(), 226, F - 30);
    },
  };
  const gangplank = () => pic('plank', -38, -4, 76, 34, k => { k.shape('M-22 0H22L36 28H-36Z', { tint: 'sand', tone: 'b', gap: 1.8, hw: 0.8, angle: 0, w: 1.5 }); for (let i = 1; i < 6; i++) k.line(`M${-22 - i * 2.4} ${i * 4.8}H${22 + i * 2.4}`, 1.3); }, { seed: 399 });
  const pennant = i => pic('flag/' + i, -8, -2, 16, 20, k => k.shape('M-7 0H7L0 17Z', { tint: ['crimson', 'card', 'prussian', 'straw', 'sap'][i], tone: 'r', gap: 1.4, hw: 0.6, w: 1 }), { seed: 400, card: 0.8 });
  const bunting = (r, c) => {
    const y = u => 206 + Math.sin(loop(u, 1) * Math.PI) * 18; c.save(); c.lineCap = 'round'; for (const [lw, s] of [[2.8, PAL.ink], [1.3, PAL.sand]]) { c.lineWidth = lw; c.strokeStyle = s; c.beginPath(); for (let i = -1; i <= 54; i++) c.lineTo(S.x + 14 + i * 15, y(i / 26)); c.stroke(); } c.restore();
    for (let i = 0; i < 26; i++) put(c, pennant(i % 5), S.x + 14 + i * 30, y(i / 13), { turn: Math.sin(r.t * 0.06 + i) * 0.14 });
  };

  /* ---- the wheel ---- */
  A.helm = (r, h) => {
    const c = r.c; put(c, pic('binnacle', -30, -70, 60, 72, k => { k.shape('M-9 -58H9L13 -6H-13Z', { tint: 'umber', tone: 'column', gap: 1.8, hw: 1, angle: 0.25, w: 1.6 }); k.shape(P.rect(-20, -7, 40, 7, 1), { tint: 'sienna', tone: 'b', gap: 1.4, hw: 0.8, w: 1.4 }); }, { seed: 410 }), h.x, h.y);
    const lit = r.d.lit.gus && r.d.lit.gus.key === 'J' ? 1 + 0.04 * Math.sin(r.t * 0.14) : 1;
    put(c, pic('wheel', -46, -46, 92, 92, k => { for (let i = 0; i < 8; i++) k.at(0, 0, () => { k.shape(P.rect(-2.4, -34, 4.8, 34, 1), { tint: 'sienna', w: 1.1 }); k.shape('M-2.6 -34H2.6L3.6 -40Q0 -46 -3.6 -40Z', { tint: 'sand', tone: 'r', gap: 1.3, hw: 0.7, w: 1.1 }); }, 1, (i / 8) * TAU); k.shape([P.circle(0, 0, 31)[0], P.circle(0, 0, 24)[0]], { card: false, w: 0 }); const ring = `M${P.circle(0, 0, 31)[0].pts.map(q => q.map(v => v.toFixed(2)).join(' ')).join('L')}Z`; k.line(ring, 9); k.line(ring, 6.4, { color: 'sienna', even: true }); k.line(P.circle(0, 0, 33), 0.9, { color: 'sand' }); k.shape(P.circle(0, 0, 8), { tint: 'straw', tone: 'round', gap: 1.4, hw: 0.8, w: 1.4 }); k.shape(P.star(0, 0, 5, 2, 5), { tint: 'crimson', w: 0.7 }); }, { seed: 411 }), h.x, h.y - 62, { turn: h.turn * 1.3, sx: lit, sy: lit });
  };

  /* ---- Derek ----
     He does the wind. He faces the middle, and winds. */
  const drum = () => pic('drum', -24, -24, 48, 48, k => { for (let i = 0; i < 12; i++) k.at(0, 0, () => k.shape(P.rect(-3.4, -22, 6.8, 5, 0.6), { tint: 'sand', w: 1 }), 1, (i / 12) * TAU); k.shape(P.circle(0, 0, 17.6), { tint: 'honey', tone: 'br', gap: 1.8, hw: 0.8, w: 1.4 }); for (let i = 0; i < 4; i++) k.at(0, 0, () => k.shape(P.rect(-1.8, -17, 3.6, 34), { tint: 'sienna', w: 0.9 }), 1, (i / 8) * TAU); k.shape(P.circle(0, 0, 4), { tint: 'iron', w: 1.1 }); }, { seed: 412, card: 1.3 });
  const boreas = () => pic('boreas', -40, -38, 78, 76, k => {
    const n = 11; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.2; if (Math.cos(a) < -0.72) continue; k.shape(P.circle(6 + Math.cos(a) * 19, Math.sin(a) * 21, 11), { tint: 'pearl', tone: 'round', gap: 1.8, hw: 0.8, w: 1.4 }); }
    k.shape('M-14 -16Q0 -24 14 -14Q22 0 14 15Q0 23 -13 16Q-19 8 -17 2Q-20 -8 -14 -16Z', { tint: 'flesh', tone: 'r', dark: 0.7, gap: 1.7, hw: 0.7, w: 1.5 });
    for (const [x, y, q] of [[2, -21, 7], [13, -16, 6.4], [-8, -19, 5.4]]) { k.shape(P.circle(x, y, q), { tint: 'pearl', tone: 'round', gap: 1.6, hw: 0.7, w: 1.2 }); k.line(P.arc(x, y, q * 0.5, 0.1, 0.8), 0.8); }
    for (const x of [-9, 3]) { k.shape(P.oval(x, -5, 3, 3.6), { tint: 'card', w: 0.9 }); k.solid(P.circle(x - 1, -4.6, 1.5), 'ink'); } k.line('M-14 -11L-5 -9M8 -11L-1 -9', 2.1); k.shape('M-6 -3Q-14 1 -8 4Q-4 4 -3 2Z', { tint: 'blush', w: 1 });
  }, { seed: 413 });
  A.derek = (r, d) => {
    const c = r.c, w = r.world, b = w.blow, f = d.face, run = d.to !== null, hop = run ? Math.abs(Math.sin(d.t * 0.36)) * 4 : 0, wind = b.on ? 1 : b.wound, x = d.x - (1 - r.a) * (run ? f * 5.2 : 0), y = d.feet;
    c.save(); c.translate(x, y); c.scale(f, 1);
    c.save(); c.globalAlpha *= 0.2; c.fillStyle = PAL.ink; c.beginPath(); c.ellipse(4, 1.5, 34, 2.8, 0, 0, TAU); c.fill(); c.restore();
    /* him */
    for (const s of [-1, 1]) { c.save(); c.translate(-9 + s * 3.4, -24 - hop); c.rotate(run ? Math.sin(d.t * 0.36) * 0.8 * s : s * -0.06); put(c, pic('derek/leg', -5, -3, 15, 29, k => { k.shape('M-4 -2H4L3.4 20H-3.4Z', { tint: 'iron', tone: 'r', gap: 1.4, hw: 0.8, w: 1.2 }); k.shape('M-3.8 19H3Q8.6 20 8.6 24H-3.8Z', { tint: 'ink', w: 0.8 }); }, { seed: 414, card: 1.2 }), 0, 0); c.restore(); }
    const lean = run ? 0.22 : Math.sin(d.turn) * 0.05 * Math.min(1, wind * 2); c.save(); c.translate(-9, -24 - hop); c.rotate(lean); put(c, pic('derek/body', -17, -58, 36, 62, k => {
      k.shape('M-11 0Q-14 -14 -10 -28Q0 -33 9 -28Q14 -14 11 0Q0 4 -11 0Z', { tint: 'card', tone: 'br', dark: 0.7, gap: 1.8, hw: 0.7, w: 1.4 }); k.line('M-6 -29Q-8 -14 -6 1M5 -29Q8 -14 6 1', 2.4, { color: 'crimson' }); k.shape('M-11 -4H11L11.4 2H-11.4Z', { tint: 'iron', w: 1.1 });
      k.shape('M-8 -40Q-9 -50 1 -50Q11 -49 10 -39Q9 -30 1 -30Q-7 -31 -8 -40Z', { tint: 'flesh', tone: 'l', dark: 0.4, gap: 1.6, hw: 0.6, w: 1.3 }); k.shape(P.oval(11, -39, 3.6, 2.8), { tint: 'blush', w: 1 }); for (const q of [3.4, 8]) k.solid(P.circle(q, -42.4, 1.2), 'ink'); k.line('M2 -34.6Q6 -33.4 9 -35', 1.2); k.shape(P.circle(-7, -39, 2.6), { tint: 'flesh', w: 0.9 }); k.line('M-8 -45L-1 -43.6', 2, { color: 'straw' }); for (const [q, z] of [[0, -33], [4, -31.8], [7, -33]]) k.line(`M${q} ${z}v1`, 0.7);
      k.shape('M-11 -46Q-11 -56 2 -56Q12 -55 12 -48L18 -46Q14 -43 -10 -45Z', { tint: 'umber', tone: 'b', gap: 1.6, hw: 0.8, w: 1.4 });
    }, { seed: 415 }), 0, 0); c.restore();
    /* it */
    c.save(); c.translate(24, -hop * 1.4); c.rotate(run ? Math.sin(d.t * 0.36 + 1) * 0.07 : 0);
    put(c, pic('machine/back', -30, -112, 62, 114, k => { k.shape(P.rect(-2.6, -84, 5, 60), { tint: 'umber', tone: 'r', gap: 1.4, hw: 0.8, w: 1.2 }); k.shape('M-22 0L-4 -34H4L22 0H15L0 -24L-15 0Z', { tint: 'sienna', tone: 'r', gap: 1.6, hw: 0.9, w: 1.5 }); k.shape(P.rect(-20, -9, 40, 5), { tint: 'sienna', w: 1.1 }); }, { seed: 416 }), 0, 0);
    put(c, drum(), 0, -34, { turn: d.turn });
    put(c, pic('machine/sash', -26, -62, 52, 56, k => { k.shape('M-24 -30Q-25 -58 0 -59Q25 -58 24 -30L19 -30Q19 -53 0 -54Q-19 -53 -19 -30Z', { tint: 'card', tone: 'r', gap: 1.5, hw: 0.7, w: 1.3 }); k.shape(P.rect(-25, -31, 7, 24), { tint: 'card', w: 1 }); k.shape(P.rect(18, -31, 7, 24), { tint: 'card', w: 1 }); }, { seed: 417, card: 1 }), 0, 0);
    /* the face on the front: see how full he is */
    const k = 1 + wind * 0.14 + (b.on ? Math.sin(r.t * 0.7) * 0.03 : 0), q = 4 + wind * 7.5; c.save(); c.translate(4, -96); c.scale(-k, k); put(c, boreas(), 0, 0); c.fillStyle = PAL.blush; c.strokeStyle = PAL.ink; c.lineWidth = 1.5; for (const [cx, cy] of [[-6, 8], [7, 7]]) { c.beginPath(); c.arc(cx, cy, q, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(cx - q * 0.3, cy - q * 0.35, q * 0.24, 0, TAU); c.fill(); c.fillStyle = PAL.blush; }
    c.fillStyle = PAL.wine; c.beginPath(); c.ellipse(-16 - wind * 3, 9, b.on ? 4.4 : 2.6, b.on ? 4.4 : 2, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
    /* round and round */
    const hx = Math.cos(d.turn) * 9, hy = -34 + Math.sin(d.turn) * 9, sx = -29, sy = -48 - hop; c.lineCap = 'round'; c.strokeStyle = PAL.ink; c.lineWidth = 4.6; c.beginPath(); c.moveTo(0, -34); c.lineTo(hx, hy); c.stroke();
    const ex = (sx + hx) / 2 - 3, ey = Math.max(sy, hy) + 9; for (const [lw, col1] of [[9.4, PAL.ink], [6.8, PAL.card]]) { c.lineWidth = lw; c.strokeStyle = col1; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(ex, ey, hx - 3, hy); c.stroke(); } c.fillStyle = PAL.flesh; c.lineWidth = 1.3; c.strokeStyle = PAL.ink; c.beginPath(); c.arc(hx, hy, 4.6, 0, TAU); c.fill(); c.stroke(); c.restore();
    if (d.puffed > 0) for (let i = 0; i < 3; i++) { const u = loop(r.t * 0.02 + i / 3, 1); put(c, drop(), -14 - u * 10 - i * 3, -74 - u * 12, { sx: 0.5, sy: 0.5, alpha: 1 - u }); }
    c.restore();
  };

  /* ---- the wind itself: curls off an old map, and whatever was not nailed down ---- */
  const curl = n => pic('curl/' + n, -72, -26, 132, 42, k => { const d = ['M-68 4Q-20 -10 22 0Q50 6 52 -10Q50 -22 38 -19Q28 -14 36 -8Q42 -6 43 -11', 'M-68 0Q-26 10 14 2Q42 -6 46 6Q44 15 35 12Q29 7 36 4', 'M-60 2Q-10 -8 48 2'][n]; k.line(d, 5.4, { color: 'ink' }); k.line(d, 3.2, { color: 'card' }); }, { seed: 420 + n, card: 0 });
  const blown = n => pic('blown/' + n, -30, -30, 60, 60, k => {
    if (n === 0) { k.shape('M-24 4Q-22 -20 0 -22Q22 -20 24 4Q18 -2 12 4Q6 -3 0 4Q-6 -3 -12 4Q-18 -2 -24 4Z', { tint: 'wine', tone: 'r', gap: 1.8, hw: 0.8, w: 1.4 }); k.line('M0 -22V22Q0 28 6 26', 2); }
    else if (n === 1) { k.shape('M-20 6Q0 12 20 6Q18 2 11 3Q12 -14 0 -14Q-12 -14 -11 3Q-18 2 -20 6Z', { tint: 'ink', tone: 'r', gap: 1.6, hw: 0.7, w: 1.4 }); k.shape('M-11 0Q0 4 11 0V4Q0 8 -11 4Z', { tint: 'crimson', w: 0.9 }); }
    else if (n === 2) { k.shape(P.poly([-22, -14], [20, -18], [22, 14], [-19, 18]), { tint: 'card', w: 1.4 }); k.text('GALE', 1, -3, 10, { font: 'fat', turn: -0.08 }); for (const y of [3, 7, 11]) k.line(`M-15 ${y}H16`, 0.9); }
    else { k.shape('M-22 -2Q-10 -12 0 -4Q12 -13 24 -4Q12 -5 6 4Q0 10 -8 4Q-14 -2 -22 -2Z', { tint: 'card', tone: 'b', gap: 1.6, hw: 0.7, w: 1.4 }); k.shape('M4 3L13 6L4 9Z', { tint: 'straw', w: 0.9 }); k.solid(P.circle(1, 2, 1.2), 'ink'); }
  }, { seed: 424 + n });
  /* A wardrobe, used as a flag. Both hands on the end of her, and the rest of him sent on after. */
  const sock = () => pic('sock', -6, -3, 12, 30, k => { k.shape('M-4.4 -2H4.4L3.8 12H-3.8Z', { tint: 'ink', w: 0.8 }); k.shape('M-3.4 11H3.4L3 26H-3Z', { tint: 'card', w: 1 }); for (const y of [14, 18, 22]) k.line(`M-3 ${y}H3`, 2, { color: 'crimson', even: true }); }, { seed: 428, card: 1 });
  function flag(r, x, y, s, u) {
    const c = r.c, M = G.people, at = M.at.gus, th = lerp(0.1, -1.76, u) + Math.sin(r.t * 0.17) * 0.07 * u, sx = lerp(16, 50, u), sy = lerp(-31, -11, u) + Math.sin(r.t * 0.23) * 1.6 * u, wave = d => Math.sin(r.t * 0.5 - d * 0.07) * Math.max(0, d) * 0.11 * u;
    const turn = (a, b) => [sx - a * Math.cos(th) - b * Math.sin(th), sy - a * Math.sin(th) + b * Math.cos(th)];                       // from his shoulders to the stage
    const arm = a => { const [ax, ay] = turn(a, 0), L = Math.hypot(ax, ay); put(c, M.part('gus', 'arm'), ax, ay, { turn: Math.atan2(ax, -ay), sx: -1, sy: L / (at.armLen - 3) }); };
    r.shadow(x + s * lerp(16, 86, u), S.floor, lerp(34, 62, u)); c.save(); c.translate(x, y); c.scale(s, 1); arm(-7);
    c.save(); c.translate(sx, sy); c.rotate(th); c.scale(-1, 1);
    for (const [q, z] of [[-6, 0], [6, 2]]) { const d = 41, k = Math.sin(r.t * 0.62 + z) * 0.42 * u; c.save(); c.translate(q + wave(d), d); c.rotate(k + wave(d + 8) * 0.03); put(c, sock(), 0, 0); put(c, M.part('gus', 'leg'), 0, 25); c.restore(); }
    const b = M.part('gus', 'body'), h = 3; for (let j = 0; j < b.h; j += h) { const v = Math.min(h, b.h - j), d = b.y + j + 47.4; c.drawImage(b.img, 0, j * b.S, b.img.width, v * b.S, b.x + wave(d), d, b.w, v + 0.7); }
    c.restore();
    const [nx, ny] = turn(0, -5), mood = u > 0.6 ? 'shout' : 'worry'; c.save(); c.translate(nx, ny + 3 * u); c.scale(-1, 1); c.rotate(Math.sin(r.t * 0.31) * 0.06 - 0.12 * u); put(c, M.head('gus', mood, false), 0, 0); M.pupils(c, 'gus', mood, [0.7, 0.7], 1, 1.6, -9.6); c.restore();
    arm(8); c.restore();
  }
  A.blow = (r, b) => {
    const c = r.c, e = r.world.edie, a = b.gale;
    if (b.flap) { const q = r.pos(e); flag(r, q.x + b.dir * 15, q.y - 17, b.dir, smooth(clamp((a - 0.5) * 2, 0, 1))); }
    if (a < 0.02) return; c.save(); c.globalAlpha = a;
    for (let i = 0; i < 13; i++) { const L = S.w + 260, v = 11 + (i % 4) * 2.4, u = loop(r.t * v + i * 211, L), x = b.dir > 0 ? S.x - 130 + u : S.r + 130 - u, y = 92 + ((i * 97) % 310) + Math.sin(r.t * 0.08 + i) * 5; put(c, curl(i % 3), x, y, { sx: b.dir * (0.8 + (i % 3) * 0.2), sy: 0.8 + (i % 2) * 0.25, alpha: 0.85 }); }
    if (b.on) { const u = b.t / b.long, n = b.gusts % 4, x = b.dir > 0 ? lerp(S.x - 60, S.r + 80, u) : lerp(S.r + 60, S.x - 80, u); put(c, blown(n), x, 210 + Math.sin(u * 9 + n) * 46, { turn: b.dir * r.t * (n === 3 ? 0.02 : 0.11), sx: n === 3 ? -b.dir : 1 }); }
    c.restore();
  };

  /* The page goes quietly through every scene before it opens, at next to no size, to see what to engrave while a card is up.
     Whatever only turns up later is mentioned here. */
  const mention = () => {
    port(); gangplank(); landing(); ashore(); duck(); drop(); sock(); for (const who of ['edie', 'gus']) paddle(who); for (const n in DEEP) deep(n); for (const n in PASS) passer(n); for (const t of SAYS) plank(t);
    for (let i = 0; i < 5; i++) { X.skinArt({ skin: 'sail', w: 72, h: 120, seed: i }); pennant(i); if (i < 4) blown(i); if (i < 3) { jag(i); curl(i); buoy('PORT ' + (i + 1)); } if (i < 2) rays(i); }
  };
})(globalThis.G = globalThis.G || {});
