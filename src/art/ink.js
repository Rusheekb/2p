/* ink.js: a small engraver and hand-tinter.
   Everything on the stage is drawn the way toy theatres were printed: black lines that swell
   on the shadow side, hatching for shade, a wash of colour that never quite meets the line,
   and a white edge where the scissors went. Pictures are drawn once and kept. */
(function (G) {
  'use strict';
  const { clamp, lerp, TAU, Rng } = G.util;

  const PAL = {
    ink: '#1b1410', card: '#fdf9ef', shade: '#e8dfcc',
    crimson: '#c4212f', carmine: '#e4566a', rose: '#f3b1aa', wine: '#7d1526',
    gamboge: '#f3a71c', straw: '#f8d374', honey: '#d98512',
    emerald: '#1f8b57', sap: '#97bb4e', bottle: '#12553c',
    prussian: '#175272', sky: '#96c7d3', teal: '#0d8482', mist: '#cfe4e4', night: '#1d3346',
    sienna: '#ac5a2c', umber: '#6d4328', sand: '#e5c08c', flesh: '#f5c6a4', blush: '#ea8f78',
    slate: '#7e858a', iron: '#4a5560', pearl: '#dcdfe0', plum: '#6d3a5b',
  };

  /* ---- noise ---- */
  const N = 1024, table = new Float32Array(N + 1);
  { const r = new Rng(4242); for (let i = 0; i < N; i++) table[i] = r.next(); table[N] = table[0]; }
  const noise = t => { t = ((t % N) + N) % N; const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return table[i] + (table[i + 1] - table[i]) * u; };

  /* ---- outlines ----
     An outline is a list of runs, each { pts: [[x, y], ...], closed }.
     It may be written as an SVG path string (M L H V Q C Z, large letters absolute). */
  const parsed = new Map();
  function outline(d) {
    if (typeof d !== 'string') return Array.isArray(d) && d.length && Array.isArray(d[0]) ? [{ pts: d, closed: true }] : d;
    if (parsed.has(d)) return parsed.get(d);
    const tok = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
    const runs = []; let run = null, x = 0, y = 0, sx = 0, sy = 0, i = 0, cmd = '';
    const num = () => parseFloat(tok[i++]);
    const curve = (f, len) => { const n = Math.max(3, Math.ceil(len / 2.6)); for (let k = 1; k <= n; k++) run.pts.push(f(k / n)); };
    while (i < tok.length) {
      if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
      const rel = cmd === cmd.toLowerCase(), ox = rel ? x : 0, oy = rel ? y : 0;
      switch (cmd.toUpperCase()) {
        case 'M': x = ox + num(); y = oy + num(); run = { pts: [[x, y]], closed: false }; runs.push(run); sx = x; sy = y; cmd = rel ? 'l' : 'L'; break;
        case 'L': x = ox + num(); y = oy + num(); run.pts.push([x, y]); break;
        case 'H': x = ox + num(); run.pts.push([x, y]); break;
        case 'V': y = oy + num(); run.pts.push([x, y]); break;
        case 'Q': { const a = ox + num(), b = oy + num(), c = ox + num(), e = oy + num(), x0 = x, y0 = y; curve(t => { const u = 1 - t; return [u * u * x0 + 2 * u * t * a + t * t * c, u * u * y0 + 2 * u * t * b + t * t * e]; }, Math.hypot(a - x0, b - y0) + Math.hypot(c - a, e - b)); x = c; y = e; break; }
        case 'C': { const a = ox + num(), b = oy + num(), c = ox + num(), e = oy + num(), f = ox + num(), g = oy + num(), x0 = x, y0 = y; curve(t => { const u = 1 - t; return [u * u * u * x0 + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * f, u * u * u * y0 + 3 * u * u * t * b + 3 * u * t * t * e + t * t * t * g]; }, Math.hypot(a - x0, b - y0) + Math.hypot(c - a, e - b) + Math.hypot(f - c, g - e)); x = f; y = g; break; }
        case 'Z': if (run) run.closed = true; x = sx; y = sy; break;
        default: i++;
      }
    }
    if (parsed.size > 4000) parsed.clear();
    parsed.set(d, runs);
    return runs;
  }

  /* Ready-made outlines. */
  const P = {
    circle: (x, y, r) => P.oval(x, y, r, r),
    oval(x, y, rx, ry, rot) {
      const n = Math.max(10, Math.ceil((rx + ry) * 1.5)), pts = [], c = Math.cos(rot || 0), s = Math.sin(rot || 0);
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU, px = Math.cos(a) * rx, py = Math.sin(a) * ry; pts.push([x + px * c - py * s, y + px * s + py * c]); }
      return [{ pts, closed: true }];
    },
    rect(x, y, w, h, r) {
      if (!r) return [{ pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], closed: true }];
      r = Math.min(r, w / 2, h / 2);
      return outline(`M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`);
    },
    poly: (...pts) => [{ pts, closed: true }],
    open: (...pts) => [{ pts, closed: false }],
    /* an arc, angles in turns, nought is to the right */
    arc(x, y, r, a, b, ry) { const n = Math.max(6, Math.ceil(Math.abs(b - a) * r * 2.4)), pts = []; for (let i = 0; i <= n; i++) { const t = lerp(a, b, i / n) * TAU; pts.push([x + Math.cos(t) * r, y + Math.sin(t) * (ry || r)]); } return [{ pts, closed: false }]; },
    star(x, y, r, inner, n, rot) { const pts = []; for (let i = 0; i < n * 2; i++) { const a = ((i / (n * 2)) + (rot || 0)) * TAU - TAU / 4, q = i % 2 ? inner : r; pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } return [{ pts, closed: true }]; },
    /* a scalloped edge along a line, for clouds, frills and curtains */
    scallop(x0, y0, x1, y1, n, depth) { let d = `M${x0} ${y0}`; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, mx = lerp(x0, x1, (a + b) / 2), my = lerp(y0, y1, (a + b) / 2), dx = (x1 - x0) / n, dy = (y1 - y0) / n, L = Math.hypot(dx, dy) || 1; d += `Q${mx - (dy / L) * depth * 2} ${my + (dx / L) * depth * 2} ${lerp(x0, x1, b)} ${lerp(y0, y1, b)}`; } return d; },
    shift: (d, dx, dy, k, kk) => outline(d).map(r => ({ closed: r.closed, pts: r.pts.map(([x, y]) => [x * (k || 1) + dx, y * (kk || k || 1) + dy]) })),
    flip: (d, ax) => outline(d).map(r => ({ closed: r.closed, pts: r.pts.map(([x, y]) => [2 * (ax || 0) - x, y]) })),
    turn: (d, a, ox, oy) => { const c = Math.cos(a), s = Math.sin(a); return outline(d).map(r => ({ closed: r.closed, pts: r.pts.map(([x, y]) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]) })); },
  };

  function box(runs) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const r of runs) for (const [x, y] of r.pts) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; } return { x: a, y: b, w: c - a, h: d - b, cx: (a + c) / 2, cy: (b + d) / 2 }; }
  function area(pts) { let s = 0; for (let i = 0, n = pts.length; i < n; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n]; s += x0 * y1 - x1 * y0; } return s / 2; }
  function resample(pts, step, closed) {
    const src = closed ? pts.concat([pts[0]]) : pts, out = [src[0]];
    for (let i = 1; i < src.length; i++) {
      const [x0, y0] = src[i - 1], [x1, y1] = src[i], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / step));
      if (L < 0.05) continue;
      for (let k = 1; k <= n; k++) out.push([lerp(x0, x1, k / n), lerp(y0, y1, k / n)]);
    }
    return out;
  }
  function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function mixc(a, b, t) { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], t))).join(',')})`; }
  const col = c => PAL[c] || c;

  /* How dark each spot of a shape should be, 0 to 1. */
  const TONES = {
    r: b => (x) => clamp((x - b.cx) / (b.w / 2 || 1) * 0.95, 0, 1),
    l: b => (x) => clamp((b.cx - x) / (b.w / 2 || 1) * 0.95, 0, 1),
    b: b => (x, y) => clamp((y - b.cy) / (b.h / 2 || 1) * 0.95, 0, 1),
    t: b => (x, y) => clamp((b.cy - y) / (b.h / 2 || 1) * 0.95, 0, 1),
    br: b => (x, y) => clamp(((x - b.cx) / (b.w || 1) + (y - b.cy) / (b.h || 1)) * 1.15 + 0.12, 0, 1),
    round: b => (x, y) => clamp((Math.hypot((x - b.cx) / (b.w / 2 || 1) + 0.36, (y - b.cy) / (b.h / 2 || 1) + 0.4) - 0.62) * 1.25, 0, 1),
    column: b => (x) => { const u = (x - b.x) / (b.w || 1); return clamp(u < 0.22 ? (0.22 - u) * 2 : (u - 0.42) * 1.75, 0, 1); },
    even: () => () => 0.55,
    soft: () => () => 0.32,
  };

  class Ink {
    constructor(ctx, seed) { this.c = ctx; this.rng = new Rng((seed || 1) * 7919); this.wob = 0.32; this.q = 40; }
    trace(runs) { const c = this.c; c.beginPath(); for (const r of runs) { r.pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (r.closed) c.closePath(); } }

    /* The black line. Closed shapes swell on the side away from the light; open strokes taper. */
    line(d, w, o) {
      o = o || {}; w = w === undefined ? 1.3 : w;
      const c = this.c, runs = outline(d), wob = o.wob === undefined ? this.wob : o.wob;
      c.save(); c.strokeStyle = col(o.color || 'ink'); c.lineCap = 'round'; if (o.alpha) c.globalAlpha *= o.alpha;
      for (const r of runs) {
        if (r.pts.length < 2) continue;
        const p = resample(r.pts, o.step || 2, r.closed), n = p.length, off = this.rng.range(0, 900), sg = r.closed ? Math.sign(area(r.pts)) || 1 : 0;
        const q = p.map(([x, y], i) => { const e = r.closed ? Math.min(1, Math.min(i, n - 1 - i) / 4) : 1; return [x + (noise(off + i * 0.21) - 0.5) * 2 * wob * e, y + (noise(off + 77 + i * 0.21) - 0.5) * 2 * wob * e]; });
        for (let i = 0; i < n - 1; i++) {
          const [x0, y0] = q[i], [x1, y1] = q[i + 1]; let k;
          if (sg) { const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = ((y1 - y0) / L) * sg, ny = (-(x1 - x0) / L) * sg; k = 0.7 + 0.8 * Math.max(0, nx * 0.55 + ny * 0.8); }
          else if (o.even) k = 1;
          else k = 0.42 + 0.68 * Math.pow(Math.sin(Math.PI * clamp((i + 0.6) / (n - 0.4), 0, 1)), 0.6);
          c.lineWidth = Math.max(0.2, w * k * (0.86 + 0.28 * noise(off + 300 + i * 0.13)));
          c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
        }
      }
      c.restore(); return this;
    }

    /* A wash of colour, a touch out of register, pooling darker at its edges. */
    tint(d, color, o) {
      o = o || {};
      const c = this.c, runs = outline(d), b = box(runs), base = col(color);
      c.save();
      if (o.card !== false) { this.trace(runs); c.fillStyle = PAL.card; c.fill(); }
      this.trace(runs); c.clip();
      const slip = o.slip === undefined ? 0.7 : o.slip;
      c.translate(slip, slip * 0.8);
      this.trace(runs); c.globalAlpha = o.alpha === undefined ? 0.96 : o.alpha; c.fillStyle = base; c.fill();
      const dark = mixc(base, '#1b1410', 0.4), light = mixc(base, '#ffffff', 0.55), n = clamp(Math.round((b.w * b.h) / 420), 2, o.blots || 12);
      for (let i = 0; i < n; i++) {
        const x = b.x + this.rng.next() * b.w, y = b.y + this.rng.next() * b.h, r = Math.max(6, Math.min(b.w, b.h) * this.rng.range(0.3, 0.75));
        const g = c.createRadialGradient(x, y, 0, x, y, r), on = i % 2 ? dark : light;
        g.addColorStop(0, on); g.addColorStop(1, on.replace('rgb', 'rgba').replace(')', ',0)'));
        c.globalAlpha = i % 2 ? 0.1 : 0.16; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
      }
      c.globalAlpha = 0.26; c.strokeStyle = dark; c.lineWidth = Math.min(3, Math.max(1, Math.min(b.w, b.h) * 0.07)); this.trace(runs); c.stroke();
      c.restore(); return this;
    }

    /* Engraver's shading: parallel lines that thicken where it is darker. */
    hatch(d, o) {
      o = Object.assign({ tone: 'br', angle: 0.13, gap: 2.4, w: 1.15, color: 'ink', alpha: 0.88 }, o);
      const c = this.c, runs = outline(d), b = box(runs), T = typeof o.tone === 'function' ? o.tone : (TONES[o.tone] || TONES.br)(b);
      const k = o.dark === undefined ? 1 : o.dark;
      c.save(); this.trace(runs); c.clip(); c.strokeStyle = col(o.color); c.globalAlpha *= o.alpha; c.lineCap = 'round';
      const passes = o.cross ? [[o.angle, 0], [o.angle + 0.22, 0.45]] : [[o.angle, 0]];
      for (const [turn, from] of passes) {
        const a = turn * TAU, ux = Math.cos(a), uy = Math.sin(a), R = Math.hypot(b.w, b.h) / 2 + 2, step = Math.max(1.6, Math.min(4, R / 14));
        for (let s = -R; s <= R; s += o.gap * (0.88 + this.rng.next() * 0.24)) {
          const off = this.rng.range(0, 900); let px = null, py = null;
          for (let t = -R; t <= R; t += step) {
            const x = b.cx - uy * s + ux * t + (noise(off + t * 0.1) - 0.5) * 0.7, y = b.cy + ux * s + uy * t + (noise(off + 50 + t * 0.1) - 0.5) * 0.7;
            const v = (T(x, y) * k - from) / (1 - from);
            if (px !== null && v > 0.07) { c.lineWidth = Math.max(0.18, o.w * Math.min(1, v) * (0.85 + 0.3 * noise(off + t * 0.3))); c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke(); }
            px = x; py = y;
          }
        }
      }
      c.restore(); return this;
    }

    /* Wash, shade and line together. */
    shape(d, o) {
      o = o || {};
      if (o.tint !== undefined && o.tint !== null) this.tint(d, o.tint, o); else if (o.card !== false) { this.trace(outline(d)); this.c.fillStyle = PAL.card; this.c.fill(); }
      if (o.tone) this.hatch(d, { tone: o.tone, angle: o.angle === undefined ? 0.13 : o.angle, gap: o.gap || 2.3, w: o.hw || 1, dark: o.dark, cross: o.cross, color: o.hc || 'ink', alpha: o.ha || 0.85 });
      if (o.w !== 0) this.line(d, o.w, { color: o.line, wob: o.wob });
      return this;
    }
    solid(d, color, alpha) { const c = this.c; c.save(); if (alpha !== undefined) c.globalAlpha *= alpha; this.trace(outline(d)); c.fillStyle = col(color); c.fill(); c.restore(); return this; }
    dots(d, o) {
      o = Object.assign({ gap: 3, r: 0.6, tone: 'br', color: 'ink' }, o);
      const c = this.c, runs = outline(d), b = box(runs), T = typeof o.tone === 'function' ? o.tone : (TONES[o.tone] || TONES.br)(b);
      c.save(); this.trace(runs); c.clip(); c.fillStyle = col(o.color); let row = 0;
      for (let y = b.y; y < b.y + b.h; y += o.gap * 0.86, row++) for (let x = b.x + (row % 2) * o.gap / 2; x < b.x + b.w; x += o.gap) { const v = T(x, y); if (v > 0.05) { c.beginPath(); c.arc(x + this.rng.range(-0.3, 0.3), y + this.rng.range(-0.3, 0.3), o.r * Math.sqrt(v), 0, TAU); c.fill(); } }
      c.restore(); return this;
    }
    text(s, x, y, size, o) {
      o = Object.assign({ font: 'display', color: 'ink', align: 'center', base: 'alphabetic' }, o);
      const c = this.c; c.save(); c.font = G.font(size, o.font); c.textAlign = o.align; c.textBaseline = o.base; c.translate(x, y); if (o.turn) c.rotate(o.turn); if (o.sx) c.scale(o.sx, 1);
      if (o.track && 'letterSpacing' in c) c.letterSpacing = o.track + 'px';
      if (o.stroke) { c.lineJoin = 'round'; c.strokeStyle = col(o.stroke); c.lineWidth = o.sw || 2; c.strokeText(s, 0, 0); }
      if (o.drop) { c.fillStyle = col(o.drop); c.fillText(s, size * 0.05, size * 0.06); }
      c.fillStyle = col(o.color); c.fillText(s, 0, 0); c.restore(); return this;
    }
    at(x, y, f, k, turn) { const c = this.c; c.save(); c.translate(x, y); if (turn) c.rotate(turn); if (k) c.scale(k, k); f(this); c.restore(); return this; }
  }

  /* ---- keeping pictures ---- */
  const mk = (w, h) => { if (typeof OffscreenCanvas !== 'undefined' && !globalThis.document) return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* Paper grain, laid over anything flat. */
  let grain = null;
  function paper() {
    if (grain) return grain;
    const S = 256; grain = mk(S, S); const c = grain.getContext('2d'), im = c.createImageData(S, S), r = new Rng(99);
    for (let i = 0; i < S * S; i++) { const v = 246 + (r.next() - 0.5) * 18 | 0; im.data[i * 4] = v; im.data[i * 4 + 1] = v - 2; im.data[i * 4 + 2] = v - 7; im.data[i * 4 + 3] = 255; }
    c.putImageData(im, 0, 0);
    c.globalAlpha = 0.1; for (let i = 0; i < 170; i++) { c.strokeStyle = r.chance(0.5) ? '#7a6a50' : '#ffffff'; c.lineWidth = 0.6; const x = r.range(0, S), y = r.range(0, S), a = r.range(0, TAU), l = r.range(4, 15); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 2, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    return grain;
  }

  /* Draw once onto its own canvas. x, y, w, h is the area drawn, in world units, round the origin.
     card: width of the white cut edge. */
  let scale = 2;
  function bake(x, y, w, h, draw, o) {
    o = Object.assign({ card: 1.8, seed: 1, grain: 0.35 }, o);
    const m = (o.card || 0) + 2, S = o.scale || scale, W = Math.ceil((w + m * 2) * S), H = Math.ceil((h + m * 2) * S);
    const a = mk(W, H), c = a.getContext('2d');
    c.setTransform(S, 0, 0, S, (m - x) * S, (m - y) * S);
    draw(new Ink(c, o.seed), c);
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (o.grain) { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 1; const g = mk(W, H), gc = g.getContext('2d'); gc.fillStyle = gc.createPattern(paper(), 'repeat'); gc.fillRect(0, 0, W, H); c.globalCompositeOperation = 'multiply'; c.globalAlpha = o.grain; const mask = mk(W, H), mc = mask.getContext('2d'); mc.drawImage(a, 0, 0); mc.globalCompositeOperation = 'source-in'; mc.drawImage(g, 0, 0); c.drawImage(mask, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
    let img = a;
    if (o.card) {
      const sil = mk(W, H), sc = sil.getContext('2d'); sc.drawImage(a, 0, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = PAL.card; sc.fillRect(0, 0, W, H);
      const dk = mk(W, H), dc = dk.getContext('2d'); dc.drawImage(a, 0, 0); dc.globalCompositeOperation = 'source-in'; dc.fillStyle = '#6b5a45'; dc.fillRect(0, 0, W, H);
      img = mk(W, H); const ic = img.getContext('2d'), R = o.card * S;
      for (let i = 0; i < 20; i++) { const t = (i / 20) * TAU; ic.drawImage(dk, Math.cos(t) * (R + S * 0.35) + S * 0.2, Math.sin(t) * (R + S * 0.35) + S * 0.3); }
      for (let i = 0; i < 20; i++) { const t = (i / 20) * TAU; ic.drawImage(sil, Math.cos(t) * R, Math.sin(t) * R); }
      ic.drawImage(a, 0, 0);
    }
    return { img, x: x - m, y: y - m, w: W / S, h: H / S, S };
  }
  /* Put a kept picture down with its origin at (x, y). */
  function put(c, s, x, y, o) {
    if (!s) return;
    if (!o) { c.drawImage(s.img, x + s.x, y + s.y, s.w, s.h); return; }
    c.save(); c.translate(x, y); if (o.turn) c.rotate(o.turn); if (o.sx !== undefined || o.sy !== undefined) c.scale(o.sx === undefined ? 1 : o.sx, o.sy === undefined ? 1 : o.sy); if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
    c.drawImage(s.img, s.x, s.y, s.w, s.h); c.restore();
  }

  /* Pictures are kept by name and drawn the first time they are wanted. At each new act, whatever nobody has
     looked at since the act before last is let go: the whole evening at once is more than a tablet will hold. */
  let shelf = new Map(), list = null, blank = null, act = 0;
  function keep(name, make) {
    const have = shelf.get(name); if (have) { have.act = act; return have.s; }
    if (list) { if (!list.has(name)) list.set(name, make); return blank || (blank = { img: mk(1, 1), x: 0, y: 0, w: 1, h: 1, S: 1 }); }   // only making a list of what will be needed
    const s = make(); shelf.set(name, { s, act }); return s;
  }
  function tidy() { act++; for (const [name, o] of shelf) if (o.act < act - 1) shelf.delete(name); }
  /* Run some drawing code without drawing, and return the pictures it would have needed. */
  function wanted(f) { list = new Map(); try { f(); } catch (e) { /* it needed a real picture: it will be made when it is wanted */ } const l = [...list]; list = null; return l; }

  const FONTS = { display: '"Vast Shadow", "Rockwell Extra Bold", Rockwell, serif', fat: '"Ultra", "Rockwell Extra Bold", serif', text: '"IM Fell English", "Iowan Old Style", Georgia, serif', gothic: '"League Gothic", "Arial Narrow", Impact, sans-serif' };
  G.font = (size, which, style) => `${style ? style + ' ' : ''}${size}px ${FONTS[which || 'text']}`;

  G.PAL = PAL; G.P = P;
  G.ink = { Ink, bake, put, keep, noise, outline, box, mixc, col, paper, mk, wanted, tidy, names: () => [...shelf.keys()], clear() { shelf = new Map(); }, get scale() { return scale; }, set scale(v) { scale = v; } };
})(globalThis.G = globalThis.G || {});
