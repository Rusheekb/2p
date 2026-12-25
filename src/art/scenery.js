/* scenery.js: brushes for painted cloths, and a skin for everything you can stand on. */
(function (G) {
  'use strict';
  const { P, PAL, STAGE: S } = G;
  const { bake, keep, put, mixc, col } = G.ink;
  const { clamp, lerp, Rng, TAU } = G.util;

  /* A cloth is painted a little paler and thinner than the actors, so they always stand out. */
  function cloth(name, draw, o) {
    o = o || {};
    return keep('cloth/' + name, () => bake(S.x - 6, S.y - 6, S.w + 12, S.floor - S.y + 40, (k, c) => {
      k.wob = 0.5; draw(k, c, new Rng(G.util.hash(name)));
      if (o.haze !== 0) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = o.haze === undefined ? 0.2 : o.haze; c.fillStyle = o.air || '#f6eeda'; c.fillRect(0, 0, 9999, 9999); c.restore(); }
    }, { card: 0, seed: G.util.hash(name) % 997, grain: 0.55 }));
  }
  /* bands of colour, brushed sideways */
  function sky(k, c, stops, y0, y1) {
    const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([t, v]) => g.addColorStop(t, col(v))); c.fillStyle = g; c.fillRect(S.x - 10, y0, S.w + 20, y1 - y0);
    k.hatch(P.rect(S.x - 10, y0, S.w + 20, y1 - y0), { tone: (x, y) => 0.55 - 0.45 * ((y - y0) / (y1 - y0)), gap: 3.8, w: 0.7, angle: 0.003, alpha: 0.42, color: 'night' });
  }
  function cloud(k, x, y, w, tint) {
    const n = Math.max(3, Math.round(w / 22)); let d = `M${x} ${y}`; const r = k.rng;
    for (let i = 0; i < n; i++) { const a = x + (i / n) * w, b = x + ((i + 1) / n) * w, h = w * 0.2 * (0.6 + Math.sin(((i + 0.5) / n) * Math.PI) * 1.1) * r.range(0.8, 1.15); d += `C${a - 2} ${y - h} ${b + 2} ${y - h} ${b} ${y - (i < n - 1 ? h * 0.35 : 0)}`; }
    d += `Q${x + w / 2} ${y + 6} ${x} ${y}Z`; k.shape(d, { tint: tint || 'card', tone: 'b', gap: 2.4, hw: 0.8, angle: 0, w: 1.1 });
  }
  function windowPane(k, x, y, w, h, lit, o) {
    o = o || {};
    k.shape(P.rect(x - 1.6, y - 1.6, w + 3.2, h + 3.2), { tint: o.frame || 'card', w: 0.9 }); k.shape(P.rect(x, y, w, h), { tint: lit ? 'straw' : 'prussian', tone: lit ? null : 'br', gap: 1.8, hw: 0.8, w: 0.8 });
    k.line(`M${x + w / 2} ${y}V${y + h}`, 0.9, { even: true }); k.line(`M${x} ${y + h / 2}H${x + w}`, 0.9, { even: true });
    if (lit && o.curtain !== false) for (const s of [0, 1]) k.shape(s ? `M${x + w} ${y}Q${x + w * 0.62} ${y + h * 0.5} ${x + w * 0.94} ${y + h}H${x + w}Z` : `M${x} ${y}Q${x + w * 0.38} ${y + h * 0.5} ${x + w * 0.06} ${y + h}H${x}Z`, { tint: o.curtain || 'crimson', w: 0.7 });
    k.shape(P.rect(x - 3, y + h + 1.4, w + 6, 2.6), { tint: 'card', w: 0.8 });
  }
  /* a terrace house, front on */
  function terrace(k, x, base, w, floors, o) {
    const fh = o.fh || 52, h = floors * fh + 14, y = base - h, r = k.rng;
    k.shape(P.rect(x, y, w, h), { tint: o.tint, tone: 'column', dark: 0.7, gap: 3, hw: 0.8, angle: 0, w: 1.4, blots: 8 });
    if (o.brick) for (let yy = y + 5; yy < base; yy += 6) for (let xx = x + ((yy / 6 | 0) % 2) * 6; xx < x + w - 8; xx += 12) if (r.chance(0.32)) k.line(`M${xx} ${yy}H${xx + 8}`, 0.7);
    k.shape(`M${x - 4} ${y}H${x + w + 4}V${y + 7}H${x - 4}Z`, { tint: o.trim || 'card', tone: 'b', gap: 1.6, hw: 0.7, w: 1.1 });
    for (const cx of [x + w * 0.2, x + w * 0.8]) { k.shape(P.rect(cx - 8, y - 24, 16, 24), { tint: 'sienna', tone: 'r', gap: 2, hw: 0.8, w: 1.1 }); for (const q of [-4, 4]) k.shape(P.rect(cx + q - 2.6, y - 32, 5.2, 9), { tint: 'honey', w: 0.9 }); }
    const n = o.bays || 2;
    for (let f = 0; f < floors - (o.shop ? 1 : 0); f++) for (let i = 0; i < n; i++) { const ww = 17, xx = x + (w / n) * (i + 0.5) - ww / 2; windowPane(k, xx, y + 18 + f * fh, ww, 27, r.chance(o.lit === undefined ? 0.45 : o.lit), { curtain: r.pick(['crimson', 'emerald', 'gamboge']) }); }
    if (o.shop) shop(k, x + 3, base - fh + 2, w - 6, fh - 2, o.shop, o.shopTint);
    else { k.shape(P.rect(x + w / 2 - 10, base - 38, 20, 38), { tint: o.door || 'emerald', tone: 'r', gap: 1.8, hw: 0.8, w: 1.2 }); k.solid(P.circle(x + w / 2 + 6, base - 19, 1.5), 'gamboge'); k.shape(P.arc(x + w / 2, base - 38, 10, 0.5, 1)[0].pts, { tint: 'straw', w: 1 }); }
  }
  function shop(k, x, y, w, h, name, tint) {
    k.shape(P.rect(x, y, w, h), { tint: tint || 'emerald', w: 1.2 }); k.shape(P.rect(x + 2, y + 2, w - 4, 11), { tint: 'card', w: 0.9 });
    k.text(name, x + w / 2, y + 10.6, 8.4, { font: 'fat', sx: Math.min(1, (w - 8) / (name.length * 6.4)) });
    const n = Math.round(w / 12); for (let i = 0; i < n; i++) k.shape(`M${x + (i * w) / n} ${y + 14}H${x + ((i + 1) * w) / n}V${y + 22}Q${x + ((i + 0.5) * w) / n} ${y + 28} ${x + (i * w) / n} ${y + 22}Z`, { tint: i % 2 ? 'card' : 'crimson', w: 0.8 });
    k.shape(P.rect(x + 4, y + 28, w * 0.58, h - 34), { tint: 'straw', w: 1 }); k.shape(P.rect(x + w * 0.7, y + 28, w * 0.24, h - 28), { tint: 'sienna', w: 1 });
  }

  /* ---- skins: how anything solid is painted, from its size alone ---- */
  const SKIN = {
    stage(k, w, h) {
      k.shape(P.rect(0, 0, w, Math.min(h, 17)), { tint: 'sand', w: 0, blots: 10 }); const r = k.rng;
      for (let x = r.range(10, 34); x < w - 6; x += r.range(38, 62)) k.line(`M${x} 1L${x + 3} 16`, 1);
      for (let i = 0; i < w / 15; i++) { const x = r.range(3, w - 12), y = r.range(3, 14); k.line(`M${x} ${y}H${x + r.range(6, 22)}`, 0.55, { alpha: 0.7 }); }
      k.line(`M0 0.4H${w}`, 2, { even: true }); k.line(`M0 16.4H${w}`, 1.3, { even: true });
      if (h > 17) k.shape(P.rect(0, 17, w, h - 17), { tint: 'umber', w: 0.8 });
    },
    board(k, w, h) { k.shape(P.rect(0, 0, w, h, 1), { tint: 'sand', tone: 'b', gap: 1.8, hw: 0.9, angle: 0, w: 1.3 }); for (let x = 22; x < w - 8; x += 30) k.line(`M${x} 1V${h - 1}`, 0.9); if (h <= 14) for (let x = 5; x < w; x += 30) k.solid(P.circle(x, 3.4, 0.8), 'ink'); },
    thin(k, w, h) { k.shape(P.rect(0, 0, w, h), { tint: 'honey', tone: 'b', gap: 1.6, hw: 0.8, angle: 0, w: 1.2 }); const r = k.rng; for (let i = 0; i < w / 13; i++) { const x = r.range(4, w - 4); k.line(`M${x} 0L${x + r.range(-4, 4)} ${h * 0.45}L${x + r.range(-5, 5)} ${h}`, 1); } for (let x = 6; x < w; x += 22) k.shape(P.rect(x, 2, 9, 3.4), { tint: 'card', w: 0.6 }); },
    brick(k, w, h) { k.shape(P.rect(0, 0, w, h), { tint: 'sienna', tone: 'br', dark: 0.7, gap: 2.4, hw: 0.8, w: 1.4 }); for (let y = 8, row = 0; y < h; y += 8, row++) { k.line(`M0 ${y}H${w}`, 0.8, { even: true }); for (let x = (row % 2) * 9 + 4; x < w; x += 18) k.line(`M${x} ${y - 8}V${y}`, 0.8, { even: true }); } k.shape(P.rect(-1, 0, w + 2, 5), { tint: 'pearl', w: 1.1 }); },
    stone(k, w, h) { k.shape(P.rect(0, 0, w, h), { tint: 'pearl', tone: 'br', gap: 2.4, hw: 0.9, w: 1.4 }); const r = k.rng; for (let y = 14, row = 0; y < h; y += 14, row++) { k.line(`M0 ${y}H${w}`, 0.9); for (let x = (row % 2) * 13 + 10; x < w; x += 27) k.line(`M${x} ${y - 14}V${y}`, 0.9); } for (let i = 0; i < (w * h) / 700; i++) k.line(`M${r.range(2, w - 8)} ${r.range(4, h - 3)}h${r.range(2, 6)}`, 0.6); },
    /* Velvet swallows words: always quilted, always plum, so that you learn to see it coming. */
    velvet(k, w, h) { k.shape(P.rect(0, 0, w, h, 2), { tint: 'plum', tone: 'round', gap: 2, hw: 1, w: 1.6 }); const g = 14; for (let i = -Math.ceil(h / g); i < (w + h) / g; i++) { k.line(clipLine(i * g, 0, i * g + h, h, w, h), 1.1, { color: 'ink' }); k.line(clipLine(i * g + h, 0, i * g, h, w, h), 1.1, { color: 'ink' }); } for (let y = 0; y <= h; y += g / 2) for (let x = (Math.round(y / (g / 2)) % 2) * (g / 2); x <= w; x += g) if (x > 2 && x < w - 2 && y > 2 && y < h - 2) k.solid(P.circle(x, y, 1.2), 'straw'); },
    lit(k, w, h) { k.shape(P.rect(0, 0, w, h), { tint: 'straw', tone: 'b', gap: 1.6, hw: 0.8, angle: 0, w: 1.2 }); k.line(`M${w * 0.3} 1V${h - 1}`, 0.8); },
    iron(k, w, h) { k.shape(P.rect(0, 0, w, h, 1), { tint: 'iron', tone: 'b', gap: 1.6, hw: 0.9, angle: 0, w: 1.3 }); for (let x = 6; x < w; x += 14) k.shape(P.circle(x, h / 2, 1.5), { tint: 'pearl', w: 0.6 }); },
    grate(k, w, h) { k.shape(P.rect(0, 0, w, h), { tint: 'night', w: 1.2 }); for (let x = 3; x < w - 1; x += 7) k.shape(P.rect(x, 1, 3, h - 2), { tint: 'pearl', w: 0.7 }); },
    crate(k, w, h) { k.shape(P.rect(0, 0, w, h), { tint: 'sand', tone: 'br', gap: 2.2, hw: 0.9, w: 1.5 }); k.shape(P.rect(3, 3, w - 6, h - 6), { tint: 'honey', tone: 'br', gap: 2.2, hw: 0.8, w: 1 }); k.shape(P.poly([3, 6], [6, 3], [w - 3, h - 6], [w - 6, h - 3]), { tint: 'sand', w: 1 }); },
    none() {},
  };
  function clipLine(x0, y0, x1, y1, w) { const f = (x, xa, ya, xb, yb) => ya + ((x - xa) / (xb - xa)) * (yb - ya); let a = [x0, y0], b = [x1, y1]; if (a[0] > b[0]) [a, b] = [b, a]; if (b[0] <= 0 || a[0] >= w) return [{ pts: [], closed: false }]; if (a[0] < 0) a = [0, f(0, ...a, ...b)]; if (b[0] > w) b = [w, f(w, ...a, ...b)]; return [{ pts: [a, b], closed: false }]; }
  const skinArt = s => keep(`skin/${s.skin}/${Math.round(s.w)}x${Math.round(s.h)}/${s.seed % 5}`, () => bake(0, 0, s.w, s.h, k => (SKIN[s.skin] || SKIN.board)(k, s.w, s.h, s.seed % 5), { card: s.skin === 'stage' ? 0 : 1.2, seed: 60 + (s.seed % 5) }));

  G.scenery = { cloth, sky, cloud, terrace, shop, windowPane, SKIN, skinArt };
})(globalThis.G = globalThis.G || {});
