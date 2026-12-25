/* theatre.js: the building. Gold arch, red curtain, boards, footlights, and the House,
   who came to laugh and are sitting between you and the band. */
(function (G) {
  'use strict';
  const { P, PAL, STAGE: S } = G;
  const { bake, keep, put, mk, paper } = G.ink;
  const { clamp, lerp, approach, Rng, TAU, ease } = G.util;

  /* ---- the arch: one picture with a hole in the middle ---- */
  function column(k, x) {
    k.shape(P.rect(x - 20, 92, 40, 336), { tint: 'crimson', tone: 'column', gap: 2.6, hw: 1.1, angle: 0.25, w: 1.4 });
    for (const dx of [-11, -3.6, 3.8, 11.2]) k.line(`M${x + dx} 104V418`, 1.4, { color: 'wine' });
    /* a ribbon of leaves wound round it */
    for (let i = 0; i < 9; i++) { const y = 122 + i * 34; k.shape(`M${x - 20} ${y + 10}Q${x} ${y + 5} ${x + 20} ${y - 9}V${y - 1}Q${x} ${y + 14} ${x - 20} ${y + 18}Z`, { tint: 'gamboge', tone: 'b', gap: 1.8, hw: 0.8, w: 1 }); for (const q of [-11, 0, 11]) k.shape(P.oval(x + q, y + 5 - q * 0.45, 4.4, 2.3, -0.5), { tint: 'emerald', w: 0.75 }); }
    for (const [y, h, w] of [[428, 9, 52], [437, 15, 58]]) k.shape(P.rect(x - w / 2, y, w, h, 2), { tint: 'gamboge', tone: 'b', gap: 1.8, hw: 0.9, w: 1.3 });
    k.shape(P.rect(x - 25, 84, 50, 9, 2), { tint: 'gamboge', tone: 'b', gap: 1.8, hw: 0.9, w: 1.3 });
    k.shape(`M${x - 23} 84Q${x - 34} 78 ${x - 27} 66Q${x - 18} 62 ${x - 17} 70Q${x} 58 ${x + 17} 70Q${x + 18} 62 ${x + 27} 66Q${x + 34} 78 ${x + 23} 84Z`, { tint: 'gamboge', tone: 'round', gap: 1.8, hw: 0.9, w: 1.3 });
    for (const s of [-1, 1]) k.line(P.arc(x + s * 23, 73, 4.4, 0, 1.4), 1);
  }
  function mask(k, x, y, s, sad) {
    k.at(x, y, () => {
      k.shape('M-14 -13Q0 -19 14 -13Q17 4 0 17Q-17 4 -14 -13Z', { tint: 'straw', tone: 'br', gap: 1.8, hw: 0.8, w: 1.4 });
      for (const q of [-6, 6]) k.shape(sad ? `M${q - 4} -4Q${q} ${q < 0 ? -9 : -7} ${q + 4} ${q < 0 ? -6 : -5}Q${q} -1 ${q - 4} -4Z` : `M${q - 4} -4Q${q} -10 ${q + 4} -4Q${q} -6 ${q - 4} -4Z`, { tint: 'ink', w: 0.8 });
      k.shape(sad ? 'M-7 8Q0 -1 7 8Q0 4 -7 8Z' : 'M-8 2Q0 14 8 2Q0 6 -8 2Z', { tint: 'ink', w: 0.8 });
    }, s);
  }
  const arch = () => keep('theatre/arch', () => bake(0, 0, S.W, S.H, (k, c) => {
    k.wob = 0.45;
    /* the wall of the house, dark so the stage shines */
    k.shape(P.rect(-4, -4, S.W + 8, S.H + 8), { tint: 'wine', w: 0, blots: 26 });
    for (let x = 6; x < S.W; x += 23) for (let y = 8 + ((x / 23 | 0) % 2) * 12; y < S.H; y += 24) k.at(x, y, () => { k.solid('M0 -6Q5 -1 0 6Q-5 -1 0 -6Z', 'crimson', 0.55); k.solid(P.circle(0, 0, 1.2), 'honey', 0.6); });
    k.hatch(P.rect(-4, -4, S.W + 8, S.H + 8), { tone: () => 0.5, gap: 4.4, w: 1, angle: 0.125, alpha: 0.5 });
    /* gold mouldings, thick to thin */
    for (const [m, t, tint] of [[27, 9, 'honey'], [18, 11, 'gamboge'], [7, 8, 'honey']]) {
      const x0 = S.x - m, y0 = S.y - m, x1 = S.r + m, y1 = S.floor + 34;
      k.shape(P.rect(x0, y0, t, y1 - y0), { tint, tone: 'column', gap: 2, hw: 1, angle: 0.25, w: 1.2, blots: 5 }); k.shape(P.rect(x1 - t, y0, t, y1 - y0), { tint, tone: 'column', gap: 2, hw: 1, angle: 0.25, w: 1.2, blots: 5 });
      k.shape(P.rect(x0, y0, x1 - x0, t), { tint, tone: 'b', gap: 2, hw: 1, angle: 0, w: 1.2, blots: 5 });
    }
    for (let y = 70; y < 440; y += 15) for (const x of [S.x - 12.6, S.r + 12.6]) k.shape(P.circle(x, y, 2.6), { tint: 'straw', w: 0.8, wob: 0.1 });
    for (let x = 116; x < 850; x += 15) if (Math.abs(x - 480) > 118) k.shape(P.circle(x, S.y - 12.6, 2.6), { tint: 'straw', w: 0.8, wob: 0.1 });
    column(k, 32); column(k, S.W - 32);
    mask(k, 32, 36, 1.3, false); mask(k, S.W - 32, 36, 1.3, true);
    /* the name board */
    k.shape('M372 3H588Q596 17 604 19Q596 24 590 41Q480 50 370 41Q364 24 356 19Q364 17 372 3Z', { tint: 'gamboge', tone: 'b', gap: 2, hw: 0.9, w: 1.6 });
    k.shape('M380 8H580Q586 18 592 20Q586 25 582 36.4Q480 44 378 36.4Q374 25 368 20Q374 18 380 8Z', { tint: 'card', w: 1.2 });
    /* and cut the hole the show happens in */
    c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fillRect(S.x, S.y, S.w, S.floor + 30 - S.y); c.restore();
  }, { card: 0, seed: 7, grain: 0.5 }));

  /* ---- curtains ---- */
  const fold = (w, h, seed, fringe) => (k, c) => {
    const n = Math.round(w / 21), g = w / n; void c;
    k.shape(P.rect(0, 0, w, h), { tint: 'crimson', w: 0, blots: 10 });
    for (let i = 0; i < n; i++) {
      const x = i * g, b = P.rect(x, 0, g, h);
      k.hatch(b, { tone: (px) => { const u = (px - x) / g; return clamp(u < 0.3 ? 0.95 - u * 3 : (u - 0.52) * 2, 0, 1); }, gap: 2.1, w: 1.25, angle: 0.25, alpha: 0.8 });
      k.line(`M${x} 0V${h}`, 1.7);
    }
    if (fringe) { k.shape(P.rect(0, h - 15, w, 7), { tint: 'gamboge', tone: 'b', gap: 1.6, hw: 0.8, w: 1.1 }); for (let x = 3; x < w; x += 5.2) k.line(`M${x} ${h - 8}V${h - 1}`, 1.9, { color: 'honey' }); }
  };
  const half = () => keep('theatre/curtain', () => bake(0, 0, S.w / 2 + 26, S.floor - S.y + 30, fold(S.w / 2 + 26, S.floor - S.y + 30, 5, true), { card: 0, seed: 5 }));
  const pelmet = () => keep('theatre/pelmet', () => bake(S.x - 4, S.y - 4, S.w + 8, 46, k => {
    const n = 9, w = (S.w + 8) / n;
    for (let i = 0; i < n; i++) {
      const x = S.x - 4 + i * w; k.shape(`M${x} ${S.y - 4}H${x + w}V${S.y + 14}Q${x + w / 2} ${S.y + 50} ${x} ${S.y + 14}Z`, { tint: 'crimson', tone: 'b', gap: 2.4, hw: 1, angle: 0.02, w: 1.4 });
      for (let j = 1; j < 5; j++) { const u = j / 5; k.line(`M${x + w * u} ${S.y - 4}Q${x + w * (u * 0.8 + 0.1)} ${S.y + 14} ${x + w / 2 + (u - 0.5) * w * 0.5} ${S.y + 28}`, 1, { color: 'wine' }); }
      k.line(`M${x} ${S.y + 13}Q${x + w / 2} ${S.y + 49} ${x + w} ${S.y + 13}`, 3.4, { color: 'honey', even: true }); k.line(`M${x} ${S.y + 13}Q${x + w / 2} ${S.y + 49} ${x + w} ${S.y + 13}`, 1, { even: true });
    }
    for (let i = 0; i <= n; i++) { const x = S.x - 4 + i * w; k.shape(`M${x - 3} ${S.y - 4}H${x + 3}V${S.y + 16}H${x - 3}Z`, { tint: 'gamboge', w: 0.9 }); k.shape(`M${x - 4} ${S.y + 16}H${x + 4}L${x + 2.6} ${S.y + 30}H${x - 2.6}Z`, { tint: 'gamboge', tone: 'column', gap: 1.4, hw: 0.8, angle: 0.25, w: 1 }); }
  }, { card: 0, seed: 9 }));

  /* open: 0 shut, 1 fully drawn back */
  function curtain(c, open, t) {
    if (open >= 0.999) return;
    const h = half(), W = S.w / 2 + 26, o = ease.inOut(open), k = lerp(1, 0.1, o), sway = Math.sin(t * 0.03) * 1.2 * (1 - o);
    c.save(); c.beginPath(); c.rect(S.x, S.y, S.w, S.floor + 30 - S.y); c.clip();
    c.drawImage(h.img, S.x - 6 + h.x, S.y + h.y, (W * k + sway) * (h.w / W), h.h);
    c.save(); c.translate(S.r + 6, S.y); c.scale(-1, 1); c.drawImage(h.img, h.x, h.y, (W * k - sway) * (h.w / W), h.h); c.restore();
    c.restore();
  }

  /* ---- boards and footlights ---- */
  const lip = () => keep('theatre/lip', () => bake(S.x, S.floor, S.w, 32, k => {
    k.shape(P.rect(S.x - 3, S.floor + 16, S.w + 6, 18), { tint: 'umber', tone: 'b', gap: 2, hw: 1, angle: 0, w: 1.2, blots: 8 });
    for (let x = S.x + 14; x < S.r; x += 32) k.shape(P.rect(x, S.floor + 20, 22, 8, 1), { tint: 'gamboge', tone: 'b', gap: 1.5, hw: 0.7, w: 0.9 });
  }, { card: 0, seed: 14 }));
  const shell = () => keep('theatre/shell', () => bake(-12, -11, 24, 14, k => {
    k.shape('M-10.6 1.6Q-11.6 -9 0 -9.6Q11.6 -9 10.6 1.6Z', { tint: 'gamboge', tone: 'b', dark: 0.9, gap: 1.4, hw: 0.8, w: 1.2 });
    for (const a of [-7, -3.6, 0, 3.6, 7]) k.line(`M${a * 0.45} 1Q${a} -4 ${a * 1.06} -8.2`, 0.8);
  }, { card: 0, seed: 15 }));
  function footlights(c, level) {
    for (let i = 0; i < 11; i++) {
      const x = S.x + 40 + i * ((S.w - 80) / 10), y = S.floor + 27;
      if (level > 0.02) { const g = c.createRadialGradient(x, y - 6, 0, x, y - 10, 46); g.addColorStop(0, `rgba(255,238,190,${0.62 * level})`); g.addColorStop(0.35, `rgba(255,214,130,${0.2 * level})`); g.addColorStop(1, 'rgba(255,200,110,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - 46, y - 56, 92, 60); c.restore(); }
      put(c, shell(), x, y + 4);
    }
  }

  /* ---- the House ---- */
  const HAIR = ['bald', 'bun', 'bob', 'cap', 'topper', 'curls', 'bowler', 'plume', 'flat', 'scarf', 'pony', 'tuft'];
  function headShape(k, kind) {
    const D = '#120c10', F = d => k.solid(d, D);
    F('M-22 44Q-22 16 -9 13.6Q-8 10 -8 6Q-13 1 -12 -8Q-10 -20 0 -20Q10 -20 12 -8Q13 1 8 6Q8 10 9 13.6Q22 16 22 44Z');
    switch (kind) {
      case 'bun': F(P.circle(0, -22, 7)); F(P.oval(0, -10, 13.4, 11)); break;
      case 'bob': F('M-15 6Q-17 -22 0 -23Q17 -22 15 6Q12 10 9 6V-6H-9V6Q-12 10 -15 6Z'); break;
      case 'cap': F('M-14 -8Q-13 -24 2 -23Q14 -21 14 -9L22 -7Q18 -3 -14 -5Z'); break;
      case 'topper': F('M-20 -14H20V-10H-20Z'); F('M-12 -44H12L11 -12H-11Z'); break;
      case 'curls': for (const [x, y] of [[-11, -14], [-4, -20], [5, -20], [12, -13], [-14, -5], [14, -4], [-13, 3], [13, 4]]) F(P.circle(x, y, 6)); break;
      case 'bowler': F('M-18 -11Q0 -6 18 -11Q18 -14 12 -13Q12 -27 0 -27Q-12 -27 -12 -13Q-18 -14 -18 -11Z'); break;
      case 'plume': F('M-14 -9Q-12 -24 0 -23Q13 -23 14 -9Z'); F('M4 -20Q14 -48 30 -40Q18 -36 20 -28Q12 -30 10 -18Z'); break;
      case 'flat': F('M-13 -7Q-15 -22 0 -21Q16 -22 13 -7Z'); break;
      case 'scarf': F('M-13 8Q-18 -22 0 -23Q18 -22 13 8Q20 14 14 18H-14Q-20 14 -13 8Z'); F('M10 -16L20 -24L18 -12Z'); break;
      case 'pony': F(P.oval(0, -10, 13, 11)); F('M10 -16Q26 -22 24 2Q20 -8 11 -8Z'); break;
      case 'tuft': F('M-3 -18Q-6 -30 0 -32Q-2 -26 3 -27Q1 -23 5 -18Z'); break;
      /* the regulars, one won over in every act */
      case 'hatman': F('M-24 -13H24V-9H-24Z'); F('M-14 -66H14L12 -11H-12Z'); break;
      case 'landlady': for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) F(P.oval(-9 + j * 9, -22 + i * 8, 5.4, 3.6)); F('M-15 -14Q0 -30 15 -14V-6H-15Z'); break;
      case 'mother': F('M-12 -8Q-14 -22 0 -22Q14 -22 12 -8Z'); F('M-26 -34Q0 -64 26 -34Q18 -38 13 -34Q7 -39 0 -34Q-7 -39 -13 -34Q-18 -38 -26 -34Z'); F('M-1 -36H1V-16H-1Z'); break;
      case 'nine': F('M-9 -18L-14 -34L-4 -24L0 -38L4 -24L14 -34L9 -18Z'); break;
      case 'teacher': F('M-16 -20H16V-16H-16Z'); F('M0 -34L20 -20L0 -12L-20 -20Z'); F('M17 -20H19V-6H17Z'); break;
      default:
    }
  }
  const pate = kind => keep('house/' + kind, () => bake(-32, -70, 64, 116, k => headShape(k, kind), { card: 0, grain: 0, seed: 3 }));

  class House {
    constructor(seed) {
      const r = new Rng(seed || 8); this.t = 0; this.energy = 0; this.lean = 0; this.seats = []; this.regulars = []; this.empty = 0; this.claps = 0; this.cough = 0; this.gone = []; this.here = {}; this.hat = 0;
      for (let row = 0; row < 2; row++) { const n = row ? 17 : 16; for (let i = 0; i < n; i++) this.seats.push({ x: (i + (row ? 0.5 : 0.85)) * (S.W / (n + (row ? 0 : 0.7))) + r.range(-7, 7), row, kind: r.pick(HAIR), s: r.range(0.88, 1.06) * (row ? 1.12 : 0.95), ph: r.range(0, TAU), sp: r.range(0.8, 1.25), here: 1, d: r.range(0, 1), hop: 0 }); }
      /* the Tall Hat, at the back, before he moves up to the front */
      this.tall = this.seats.filter(s => !s.row).reduce((a, s) => (Math.abs(s.x - 716) < Math.abs(a.x - 716) ? s : a)); this.tall.x = 716; this.tall.kind = 'hatman'; this.tall.s = 1; this.tall.d = 2;
    }
    /* size: 0.2 a chuckle, 1 a roar */
    laugh(size) { this.energy = Math.max(this.energy, size); for (const s of this.seats) s.hop = Math.max(s.hop, size * (0.5 + 0.5 * Math.abs(Math.sin(s.ph * 9)))); }
    clap(size) { this.claps = Math.max(this.claps, size); }
    welcome(kind) { if (!this.regulars.includes(kind)) this.regulars.push(kind); }
    step(dt) {
      this.t += dt; this.energy *= Math.pow(0.978, dt); this.claps *= Math.pow(0.985, dt);
      for (const s of this.seats) { s.hop *= Math.pow(0.975, dt); const gone = s === this.tall ? this.regulars.includes('hatman') || this.empty > 2 : s.d < this.empty || (this.regulars.some((k, i) => Math.abs(s.x - 268 - i * 106) < 24)); s.here = approach(s.here, gone ? 0 : 1, 0.018 * dt); }
      for (const k of this.regulars) this.here[k] = approach(this.here[k] === undefined ? 1 : this.here[k], this.gone.includes(k) ? 0 : 1, 0.014 * dt);
    }
    draw(c, lit) {
      const base = S.H - 6; c.save();
      const one = (kind, x, y, s, ph, sp, hop, here) => {
        if (here <= 0.01) return;
        const e = this.energy * 0.5 + hop, w = Math.sin(this.t * 0.34 * sp + ph), up = Math.abs(w) * e * 9 + (this.claps > 0.05 ? Math.abs(Math.sin(this.t * 0.4 * sp + ph)) * this.claps * 3 : 0);
        put(c, pate(kind), x + (1 - here) * 40 * (ph > 3 ? 1 : -1), y - up + (1 - here) * 60 - this.lean * 7, { sx: s, sy: s, turn: w * e * 0.12 + Math.sin(this.t * 0.012 + ph) * 0.02 });
      };
      for (const row of [0, 1]) {
        for (const s of this.seats) if (s.row === row) one(s.kind, s.x, base - (row ? 0 : 27), s.s, s.ph, s.sp, s.hop, s.here);
        if (!row) { c.fillStyle = 'rgba(18,8,14,0.35)'; c.fillRect(0, S.H - 80, S.W, 80); }
      }
      this.regulars.forEach((kind, i) => one(kind, 268 + i * 106, base + 2, 1.24, i * 1.7, 1, this.energy * 0.5, this.here[kind] === undefined ? 1 : this.here[kind]));
      /* a hat, on a seat */
      if (this.hat) put(c, keep('house/hat', () => bake(-32, -62, 64, 66, k => { k.solid('M-26 -4Q0 2 26 -4V0Q0 6 -26 0Z', '#120c10'); k.solid('M-15 -58H15L13 -3H-13Z', '#120c10'); }, { card: 0, grain: 0, seed: 3 })), 268 + Math.max(0, this.regulars.indexOf('hatman')) * 106, base - 6, { sx: 1.16, sy: 1.16, turn: -0.05 });
      /* the footlights catch the edges of their heads */
      if (lit > 0) { const g = c.createLinearGradient(0, S.H - 92, 0, S.H - 30); g.addColorStop(0, `rgba(255,205,120,${0.16 * lit})`); g.addColorStop(1, 'rgba(255,205,120,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, S.H - 92, S.W, 66); }
      c.restore();
    }
  }

  /* ---- light ----
     Darkness is a sheet laid over the stage with holes cut where the lamps are.
     pools: [{ x, y, r, k, tint, cone: { a, half, reach } }] */
  let sheet = null;
  function dark(c, amount, pools, tone) {
    if (amount <= 0.01) return;
    const q = 0.5, W = Math.ceil(S.w * q), H = Math.ceil((S.floor + 30 - S.y) * q);
    if (!sheet) sheet = mk(W, H);
    const d = sheet.getContext('2d'); d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H);
    d.fillStyle = tone || '#0c1626'; d.globalAlpha = amount; d.fillRect(0, 0, W, H); d.globalAlpha = 1;
    d.setTransform(q, 0, 0, q, -S.x * q, -S.y * q); d.globalCompositeOperation = 'destination-out';
    for (const p of pools) {
      const k = p.k === undefined ? 1 : p.k; if (k <= 0) continue;
      if (p.r) { const g = d.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(0.55, `rgba(0,0,0,${k * 0.82})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.beginPath(); d.arc(p.x, p.y, p.r, 0, TAU); d.fill(); }
      if (p.cone) { const n = p.cone; for (const [h, a] of [[n.half * 1.12, 0.35], [n.half, 0.45], [n.half * 0.82, 0.6]]) { const g = d.createRadialGradient(p.x, p.y, 0, p.x, p.y, n.reach); g.addColorStop(0, `rgba(0,0,0,${a * k})`); g.addColorStop(0.75, `rgba(0,0,0,${a * k * 0.85})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.beginPath(); d.moveTo(p.x, p.y); d.arc(p.x, p.y, n.reach, TAU / 4 - n.a - h, TAU / 4 - n.a + h); d.closePath(); d.fill(); } }
    }
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 1;
    c.drawImage(sheet, S.x, S.y, S.w, S.floor + 30 - S.y); c.restore();
    /* and the colour of the lamps themselves */
    c.save(); c.beginPath(); c.rect(S.x, S.y, S.w, S.floor + 30 - S.y); c.clip(); c.globalCompositeOperation = 'lighter';
    for (const p of pools) if (p.tint) { const k = (p.k === undefined ? 1 : p.k) * amount, R = p.cone ? p.cone.reach : p.r, g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, R); g.addColorStop(0, p.tint.replace('A', (0.34 * k).toFixed(3))); g.addColorStop(1, p.tint.replace('A', '0')); c.fillStyle = g; c.beginPath(); if (p.cone) { c.moveTo(p.x, p.y); c.arc(p.x, p.y, R, TAU / 4 - p.cone.a - p.cone.half, TAU / 4 - p.cone.a + p.cone.half); c.closePath(); } else c.arc(p.x, p.y, R, 0, TAU); c.fill(); }
    c.restore();
  }
  const GEL = { edie: 'rgba(255,176,60,A)', gus: 'rgba(60,196,190,A)', lamp: 'rgba(255,214,130,A)', white: 'rgba(255,248,230,A)', moon: 'rgba(210,226,255,A)' };

  G.theatre = { arch, curtain, pelmet, lip, footlights, House, dark, GEL, mask, shell };
})(globalThis.G = globalThis.G || {});
