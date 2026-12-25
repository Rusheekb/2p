/* props.js: how the common things look: balloons, key caps, word cards, tags, ropes, notices.
   Every function takes the view `r` first. r.c is the canvas, already in world units. */
(function (G) {
  'use strict';
  const { P, PAL } = G;
  const { bake, keep, put, mixc, col } = G.ink;
  const { clamp, lerp, ease, TAU, approach } = G.util;

  const SHADE = { edie: 'gamboge', gus: 'teal' };
  const props = {};
  props.SHADE = SHADE;

  /* ---- words in balloons ----
     WORDS IN CAPITALS are set in fat type, because that is how you hear them. */
  const laid = new Map(), isBig = w => /[A-Z]{2,}/.test(w) && w === w.toUpperCase();
  const signs = s => (globalThis.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(s), x => x.segment) : Array.from(s));
  props.layout = function (c, text, size, max) {
    const key = size + '|' + max + '|' + text; let o = laid.get(key); if (o) return o;
    const space = size * 0.27, words = String(text).split(' ').flatMap(word => {
      const font = c.font = isBig(word) ? G.font(size * 0.86, 'fat') : G.font(size, 'text'), wide = s => c.measureText(s).width, bits = [''];
      if (wide(word) <= max) bits[0] = word; else for (const s of signs(word)) { if (bits[0] && wide(bits[0] + s) > max) bits.unshift(''); bits[0] += s; }          // HAHAHAHAHAHA has to be cut somewhere
      return bits.reverse().map(word => ({ word, font, w: wide(word) }));
    });
    const set = max => {
      const runs = []; let line = [], w = 0, wide = 0;
      for (const k of words) {
        if (w && w + space + k.w > max) { runs.push({ line, w }); wide = Math.max(wide, w); line = []; w = 0; }
        const x = w ? w + space : 0; line.push({ word: k.word, font: k.font, x, w: k.w }); w = x + k.w;
      }
      runs.push({ line, w }); return { runs, w: Math.max(wide, w), h: runs.length * size * 1.14, size };
    };
    o = set(max);
    /* As narrow as it goes without another line, so that the lines come out even and no word is left on its own. */
    for (let lo = o.w * 0.5, hi = o.w, i = 0; o.runs.length > 1 && i < 7; i++) { const mid = (lo + hi) / 2, q = set(mid); if (q.runs.length > o.runs.length) lo = mid; else { hi = mid; o = q; } }
    if (laid.size > 500) laid.clear();
    laid.set(key, o); return o;
  };
  props.setText = function (c, o, x, y, color, align) {
    c.fillStyle = col(color || 'ink'); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    o.runs.forEach((run, i) => { const x0 = align === 'left' ? x : x - run.w / 2; for (const k of run.line) { c.font = k.font; c.fillText(k.word, x0 + k.x, y + (i + 0.82) * o.size * 1.14 - o.size * 0.06); } });
  };

  function blob(c, x, y, w, h, tx, ty, beside) {
    /* a cut-card balloon, not quite square, with a tail towards whoever is talking: out of the bottom, or out of the side if they are beside it */
    const b = y + h, l = x, rt = x + w, r = Math.min(13, beside ? h / 2 - 5 : h / 2), tail = clamp(tx, l + r + 7, rt - r - 7), m = clamp(ty, y + r + 5, b - r - 5);
    const prong = (e, a, z) => { c.lineTo(e, a); c.quadraticCurveTo((e + tx) / 2, (a + ty) / 2 + (z - a) * 0.3, tx, ty); c.quadraticCurveTo((e + tx) / 2, (z + ty) / 2 + (z - a) * 0.1, e, z); };
    c.beginPath(); c.moveTo(l + r, y + 1); c.quadraticCurveTo(x + w / 2, y - 1.6, rt - r, y + 1); c.quadraticCurveTo(rt, y, rt, y + r);
    if (beside && tx > rt) { prong(rt, m - 5, m + 5); c.lineTo(rt, b - r); } else c.quadraticCurveTo(rt + 1.4, y + h / 2, rt, b - r);
    c.quadraticCurveTo(rt, b, rt - r, b);
    if (!beside && ty > b) { c.lineTo(tail + 7, b); c.quadraticCurveTo(tail + 3, b + (ty - b) * 0.5, tx, ty); c.quadraticCurveTo(tail - 5, b + (ty - b) * 0.45, tail - 5, b); }
    c.lineTo(l + r, b); c.quadraticCurveTo(l, b, l, b - r);
    if (beside && tx < l) { prong(l, m + 5, m - 5); c.lineTo(l, y + r); } else c.quadraticCurveTo(l - 1.4, y + h / 2, l, y + r);
    c.quadraticCurveTo(l, y, l + r, y + 1); c.closePath();
  }
  /* One line of speech, over the head at (x, y). Returns the box used, so that two never overlap.
     side: -1 or 1 to talk from beside somebody, because there is somebody else standing on them, or no room above.
     mouth: where the tail goes if the balloon hangs level with the head; with below, also if it hangs over it. */
  props.balloon = function (r, n, x, y, up, side, mouth, gap) {
    const c = r.c, size = (n.big ? 21 : 15.6) * (r.textScale || 1), o = props.layout(c, n.text, size, n.big ? 330 : 236);
    const padx = 12, pady = 7, w = o.w + padx * 2, h = o.h + pady * 2, S = G.STAGE;
    const cx = clamp(x + (side || 0) * (w / 2 + (gap || 18)), S.x + w / 2 + 6, S.r - w / 2 - 6), by = Math.max(y - 13 - (up || 0), S.y + 42 + h), top = by - h;
    const tin = clamp(n.t / 7, 0, 1), out = clamp((n.life - n.t) / 7, 0, 1), k = ease.back(tin) * (0.6 + 0.4 * out);
    x += (side || 0) * 12; const beside = !!mouth && y < by + 5 && (mouth.x < cx - w / 2 || mouth.x > cx + w / 2); if (beside || mouth && mouth.below && mouth.y > by) { x = mouth.x; y = mouth.y; }
    c.save(); c.globalAlpha = Math.min(1, tin * 2) * out; c.translate(x, y); c.scale(k, k); c.translate(-x, -y);
    c.lineJoin = 'round';
    blob(c, cx - w / 2 + 2, top + 2.6, w, h, x + 1, y + 1, beside); c.fillStyle = 'rgba(27,20,16,0.28)'; c.fill();
    blob(c, cx - w / 2, top, w, h, x, y, beside); c.lineWidth = 4.6; c.strokeStyle = PAL.card; c.stroke(); c.fillStyle = PAL.card; c.fill();
    c.lineWidth = 1.5; c.strokeStyle = PAL.ink; c.stroke();
    if (SHADE[n.who]) { c.save(); blob(c, cx - w / 2, top, w, h, x, y, beside); c.clip(); c.lineWidth = 6.4; c.strokeStyle = PAL[SHADE[n.who]]; c.globalAlpha *= 0.85; c.stroke(); c.restore(); }
    props.setText(c, o, cx, top + pady - 1);
    c.restore();
    return { x: cx - w / 2, y: top, w, h };
  };

  /* BEEP. */
  props.beep = (r, x, y, k, turn) => put(r.c, keep('fx/beep', () => bake(-44, -30, 88, 60, q => { q.shape(P.star(0, 0, 41, 27, 11, 0.02).map(r => ({ closed: true, pts: r.pts.map(([px, py]) => [px, py * 0.66]) })), { tint: 'crimson', tone: 'br', dark: 0.5, gap: 2.4, hw: 0.8, w: 1.8 }); q.text('BEEP', 0, 6, 17, { font: 'fat', color: 'card' }); }, { seed: 84 })), x, y, { sx: k, sy: k, turn: turn || 0 });

  /* ---- keys ---- */
  /* Hints are written with the usual keys. If somebody has changed theirs, or picked up a gamepad, say those. */
  const USUAL = { W: [0, 'J'], S: [0, 'B'], '↑': [1, 'J'], '↓': [1, 'B'] };
  props.named = text => text.replace(/(?<![’'\w])[WS](?![’'\w])|[↑↓]/g, k => G.input.label(...USUAL[k]));
  props.keycap = function (r, x, y, label, o) {
    o = o || {};
    const c = r.c, size = o.size || 13, wide = Math.max(size * 1.75, (() => { c.font = G.font(size * 1.12, 'gothic'); return c.measureText(label).width; })() + size * 0.95), h = size * 1.62, d = o.down ? 1.6 : 0;
    c.save(); c.translate(x, y); if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
    if (o.lit) { const p = 0.5 + 0.5 * Math.sin(r.t * 0.13), g = c.createRadialGradient(0, 0, 2, 0, 0, wide * 1.15); g.addColorStop(0, `rgba(255,226,140,${0.55 + 0.3 * p})`); g.addColorStop(1, 'rgba(255,210,110,0)'); c.fillStyle = g; c.fillRect(-wide * 1.2, -wide * 1.2, wide * 2.4, wide * 2.4); }
    const R = (y0, hh, f) => { c.beginPath(); if (c.roundRect) c.roundRect(-wide / 2, y0, wide, hh, 4); else c.rect(-wide / 2, y0, wide, hh); c.fillStyle = f; c.fill(); };
    c.lineWidth = 1.4; c.strokeStyle = PAL.ink; R(-h / 2 + 2.6, h, PAL.ink); c.stroke();
    R(-h / 2 + d, h - 1, o.lit ? '#fff3c9' : PAL.card); c.stroke();
    c.fillStyle = PAL.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = G.font(size * 1.12, 'gothic'); c.fillText(label, 0, d + 0.4);
    c.restore(); return wide;
  };
  /* A key that wants pressing, over somebody's head: "hold SPACE". */
  /* A word that was lost has to be said again, and for that they have to let go first. */
  const LOST = { key: 'C', note: 'let go' };
  props.litOf = (d, who) => d.lit[who] || (d.world[who].lost && d.world[who].dead > 45 ? LOST : null);
  const noteOf = (r, who, lit) => (lit.key === 'C' && r.d.world[who].dead > 45 ? 'let go' : lit.note);
  props.promptWidth = function (r, who) {
    const lit = props.litOf(r.d, who), c = r.c, seat = who === 'edie' ? 0 : 1; if (!lit) return 0; let w = 18; const note = noteOf(r, who, lit);
    if (note) { c.font = G.font(16, 'text', 'italic'); w += c.measureText(note).width + 9; }
    c.font = G.font(16.8, 'gothic'); for (const k of lit.key === 'LR' ? ['L', 'R'] : [lit.key]) w += Math.max(26, c.measureText(G.input.label(seat, k)).width + 14) + 4; return w;
  };
  props.prompt = function (r, who, x, y) {
    const lit = props.litOf(r.d, who); if (!lit) return;
    const seat = who === 'edie' ? 0 : 1, c = r.c, bob = Math.sin(r.t * 0.12) * 1.6, keys = lit.key === 'LR' ? ['L', 'R'] : [lit.key];
    const caps = keys.map(k => G.input.label(seat, k)); const S = G.STAGE;
    const half = props.promptWidth(r, who) / 2; x = clamp(x, S.x + half + 4, S.r - half - 4);
    c.save(); c.translate(0, bob);
    let tw = 0; const note = noteOf(r, who, lit); if (note) { c.font = G.font(16, 'text', 'italic'); tw = c.measureText(note).width + 9; }
    const widths = caps.map(l => { c.font = G.font(16.8, 'gothic'); return Math.max(26, c.measureText(l).width + 14) + 4; }), all = tw + widths.reduce((a, b) => a + b, 0);
    let px = x - all / 2;
    c.beginPath(); if (c.roundRect) c.roundRect(px - 9, y - 17, all + 18, 34, 17); else c.rect(px - 9, y - 17, all + 18, 34); c.fillStyle = 'rgba(27,20,16,0.82)'; c.fill();
    if (note) { c.font = G.font(16, 'text', 'italic'); c.fillStyle = PAL.card; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(note, px, y + 0.5); px += tw; }
    caps.forEach((l, i) => { props.keycap(r, px + widths[i] / 2 - 2, y - 1, l, { size: 15, lit: true, down: r.d.held && keys.length === 1 && r.d.held(who, G.BTN[keys[0]]) }); px += widths[i]; });
    c.restore();
  };

  /* ---- word cards ---- */
  const cardBack = () => keep('card/back', () => bake(-24, -34, 48, 68, k => { k.shape(P.rect(-23, -33, 46, 66, 3), { tint: 'card', w: 1.5 }); k.line(P.rect(-19.5, -29.5, 39, 59, 2), 0.8); }, { card: 0, seed: 71, grain: 0.7 }));
  /* The word as printed on a card, always fitting. */
  props.word = function (c, word, x, y, size, max, color) {
    c.save(); c.font = G.font(size, 'fat'); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = col(color || 'ink');
    const w = c.measureText(word).width; c.translate(x, y); if (w > max) c.scale(max / w, 1); c.fillText(word, 0, 0); c.restore();
  };
  /* A card's picture: your PARTNER as the thing, because that is what the card does. */
  props.cardFace = function (r, word, who, x, y, s) {
    const c = r.c, mate = who === 'edie' ? 'gus' : 'edie';
    c.save(); c.translate(x, y); c.scale(s, s); put(c, cardBack(), 0, 0);
    if (word) {
      const special = G.CARDART && G.CARDART[word];
      c.save(); c.beginPath(); c.rect(-19, -29, 38, 42); c.clip();
      if (special) special(r, mate, c); else { const n = G.WORDS[word] && G.WORDS[word][mate]; if (n && G.costumes[word]) { const h = Math.min(n.h, 110), k = Math.min(33 / n.w, 34 / h); G.portrait(c, word, mate, 0, 10, k, 0); } }
      c.restore();
      props.word(c, r.d && r.d.printed ? r.d.printed(word) : word, 0, 26, 11.5, 36);
    } else { c.fillStyle = PAL.shade; c.fillRect(-18, -28, 36, 56); c.font = G.font(20, 'fat'); c.fillStyle = 'rgba(27,20,16,0.28)'; c.textAlign = 'center'; c.fillText('…', 0, 4); }
    c.restore();
  };
  const frame = () => keep('card/frame', () => bake(-36, -54, 72, 108, (k, c) => {
    k.shape('M-33 -44Q-20 -46 -16 -50Q0 -56 16 -50Q20 -46 33 -44V44Q20 45 14 50H-14Q-20 45 -33 44Z', { tint: 'gamboge', tone: 'br', gap: 1.8, hw: 0.9, w: 1.6 });
    k.shape(P.rect(-26.5, -37, 53, 75, 2), { tint: 'wine', w: 1.2 });
    for (const [x, y] of [[-29.6, -40], [29.6, -40], [-29.6, 40.6], [29.6, 40.6]]) k.solid(P.circle(x, y, 1.6), 'umber');
    k.shape('M-9 -50Q0 -54 9 -50Q7 -45 0 -44.4Q-7 -45 -9 -50Z', { tint: 'crimson', w: 0.9 }); void c;
  }, { card: 0, seed: 72 }));
  /* The frame on each pillar: whose word this is, and the key that says it. */
  props.cardFrame = function (r, who, x, y, on) {
    const c = r.c, p = r.world[who], seat = who === 'edie' ? 0 : 1, calling = !!(p.call), live = r.live[who];
    put(c, frame(), x, y);
    const flip = live.flip, sx = Math.abs(Math.cos(flip * Math.PI)); const word = flip < 0.5 ? live.shown : p.card;
    c.save(); c.translate(x, y + (calling ? 1.4 : 0)); c.scale(Math.max(0.04, flip > 0 && flip < 1 ? sx : 1), 1); if (!on) c.globalAlpha = 0.45;
    props.cardFace(r, word, who, 0, 0.6, 1.06); c.restore();
    if (calling || p.mute > 0) { c.save(); c.globalAlpha = p.mute > 0 ? 0.5 : 0.22; c.fillStyle = p.mute > 0 ? '#7d1526' : PAL[SHADE[who]]; c.fillRect(x - 25, y - 35, 50, 71); c.restore(); }
    const lit = props.litOf(r.d, who);
    if (word || (lit && lit.key === 'C')) props.keycap(r, x, y + 66, G.input.label(seat, 'C'), { size: 13.5, down: calling || (r.d.held && r.d.held(who, G.BTN.C)), lit: !!(lit && lit.key === 'C') });
    put(c, keep('card/plaque/' + who, () => bake(-29, -9, 58, 18, k => { k.shape(P.rect(-28, -8, 56, 16, 3), { tint: SHADE[who], tone: 'b', dark: 0.5, gap: 1.6, hw: 0.6, w: 1.3 }); k.text(who === 'edie' ? 'Edie calls' : 'Gus calls', 0, 4.2, 13.2, { font: 'text', color: who === 'gus' ? 'card' : 'ink' }); }, { card: 0, seed: 73 })), x, y - 66);
  };
  props.looseCard = function (r, o) {
    const c = r.c, bob = Math.sin(r.t * 0.07) * 1.5; c.save(); c.translate(o.x, o.feet - 24 + bob); c.rotate(Math.sin(r.t * 0.045) * 0.05);
    const near = r.world.players.reduce((a, p) => (Math.abs(p.cx - o.x) < Math.abs(a.cx - o.x) ? p : a));
    props.cardFace(r, o.word, o.only || near.id, 0, 0, 0.72); c.restore();
  };

  /* ---- the string and the tag: a held word ---- */
  props.string = function (r, who, x0, y0, x1, y1, word, o) {
    const c = r.c, k = clamp(o.fly, 0, 1), fray = o.fray || 0, tint = PAL[SHADE[who]];
    const ex = lerp(x0, x1, k), ey = lerp(y0, y1, k) - Math.sin(k * Math.PI) * 26 * (1 - k * 0.2), L = Math.hypot(ex - x0, ey - y0), sag = Math.min(34, L * 0.13) * (1 - o.taut * 0.6);
    const mx = (x0 + ex) / 2, my = (y0 + ey) / 2 + sag;
    c.save(); c.lineCap = 'round';
    if (fray > 0) c.setLineDash([9 - fray * 5, 2 + fray * 7]);
    const wob = fray * Math.sin(r.t * 1.3) * 5;
    if (o.part !== 'tag') for (const [w, s] of [[4.4, PAL.ink], [2.3, tint]]) { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my + wob, ex, ey); c.stroke(); }
    c.setLineDash([]);
    if (o.tag !== false && o.part !== 'line') {
      const txt = o.text || word; c.font = G.font(o.size || 14, 'fat'); const w = c.measureText(txt).width + 20, h = (o.size || 14) * 1.55, tx = r.d && r.d.def.bare ? ex : clamp(ex, G.STAGE.x + w / 2 + 6, G.STAGE.r - w / 2 - 4), ty = ey - h / 2 - 2;
      c.translate(tx, ty); c.rotate(Math.sin(r.t * 0.08) * 0.035 + fray * Math.sin(r.t * 1.1) * 0.12); if (fray) c.globalAlpha = 1 - fray * 0.45;
      const path = () => { c.beginPath(); c.moveTo(-w / 2 + 6, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2 + 6, h / 2); c.lineTo(-w / 2 - 1, 3); c.lineTo(-w / 2 - 1, -3); c.closePath(); };
      path(); c.lineJoin = 'round'; c.lineWidth = 4.6; c.strokeStyle = PAL.card; c.stroke(); c.fillStyle = tint; c.fill(); c.lineWidth = 1.4; c.strokeStyle = PAL.ink; c.stroke();
      c.beginPath(); c.arc(-w / 2 + 5, 0, 1.7, 0, TAU); c.fillStyle = PAL.ink; c.fill();
      c.fillStyle = who === 'gus' ? PAL.card : PAL.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 3.4, 0.8);
    }
    c.restore();
  };

  /* ---- ropes, mats, switches, notices ---- */
  props.tassel = function (r, o) {
    const c = r.c, y = o.y + o.pull * 16;
    c.save(); c.lineCap = 'round'; for (const [w, s] of [[4.2, PAL.ink], [2.2, PAL.crimson]]) { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); c.moveTo(o.x, o.top); c.lineTo(o.x + Math.sin(r.t * 0.03) * 1.5 * (1 - o.pull), y - 12); c.stroke(); } c.restore();
    put(c, keep('prop/tassel', () => bake(-9, -14, 18, 38, k => { k.shape(P.circle(0, -8, 5), { tint: 'gamboge', tone: 'round', gap: 1.3, hw: 0.8, w: 1.2 }); k.shape('M-5.4 -4H5.4L4.4 0H-4.4Z', { tint: 'gamboge', w: 1 }); k.shape('M-5 0Q-8.4 14 -6.6 21L-3 19.6L0 21.6L3.2 19.6L6.6 21Q8.4 14 5 0Z', { tint: 'crimson', tone: 'b', gap: 1.6, hw: 0.9, angle: 0.25, w: 1.3 }); for (const x of [-3, 0, 3]) k.line(`M${x} 2L${x * 1.4} 18`, 0.8); }, { seed: 73 })), o.x, y, { turn: Math.sin(r.t * 0.03) * 0.05 * (1 - o.pull) });
  };
  /* Which key pulls it, once somebody who can is close by. Drawn over the dark. */
  props.tasselKey = function (r, o) {
    if (o.held || o.quiet) return; const who = o.only || 'gus', p = r.world[who]; if (!p || p.shape || p.away || Math.abs(p.cx - o.x) > 70 || Math.abs(p.y - o.y) > 60) return;
    props.keycap(r, o.x + 24, o.y + o.pull * 16 - 2, G.input.label(who === 'edie' ? 0 : 1, 'J'), { size: 12, alpha: 0.95 });
  };
  props.plate = function (r, o) {
    const c = r.c; put(c, keep(`prop/plate/${o.w}/${o.kind}`, () => bake(0, -6, o.w, 8, k => { k.shape(`M2 0L5 -5H${o.w - 5}L${o.w - 2} 0Z`, { tint: o.kind === 'mat' ? 'sap' : 'iron', tone: 'b', gap: 1.3, hw: 0.8, w: 1.2 }); if (o.kind === 'mat') for (let x = 7; x < o.w - 5; x += 3.4) k.line(`M${x} -5V-7`, 0.8); }, { seed: 74 })), o.x, o.y + o.sink * 2.6);
  };
  props.lever = function (r, o) {
    const c = r.c, x = o.x + o.w / 2, y = o.y + o.h / 2, k = o.done ? 1 : 0, a = lerp(-0.9, 0.9, ease.back(clamp(o.throwT ? 1 - o.throwT / 20 : 1, 0, 1) * (o.done ? 1 : 0) + (o.done ? 0 : k)));
    put(c, keep('prop/leverbox', () => bake(-13, -17, 26, 34, q => { q.shape(P.rect(-12, -16, 24, 32, 3), { tint: 'iron', tone: 'br', gap: 1.6, hw: 0.9, w: 1.5 }); q.shape(P.rect(-3, -11, 6, 22, 2), { tint: 'ink', w: 0.8 }); q.shape(P.circle(-8, -12, 1.3), { tint: 'pearl', w: 0.5 }); q.shape(P.circle(8, 12, 1.3), { tint: 'pearl', w: 0.5 }); }, { seed: 75 })), x, y);
    put(c, keep('prop/lever', () => bake(-4, -20, 8, 24, q => { q.shape('M-1.6 0H1.6V-14H-1.6Z', { tint: 'pearl', w: 1 }); q.shape(P.circle(0, -16, 4), { tint: 'crimson', tone: 'round', gap: 1.2, hw: 0.7, w: 1.1 }); }, { seed: 76 })), x, y, { turn: a });
  };
  /* A painted board on two strings. */
  props.board = function (r, x, y, text, o) {
    o = o || {}; const c = r.c, size = o.size || 19, key = `board/${text}/${size}/${o.tint || ''}`;
    const s = keep(key, () => { c.save(); c.font = G.font(size, o.font || 'fat'); const w = c.measureText(text).width + size * 2.1; c.restore(); const h = size * 2.15; return bake(-w / 2, -h / 2, w, h, k => { k.shape(P.rect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, 3), { tint: o.tint || 'card', tone: 'br', dark: 0.5, gap: 2, hw: 0.7, w: 1.7 }); k.line(P.rect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 2), 0.9); k.text(text, 0, size * 0.36, size, { font: o.font || 'fat', color: o.ink || 'ink' }); }, { seed: 77 }); });
    c.save(); c.strokeStyle = 'rgba(27,20,16,0.7)'; c.lineWidth = 1.1; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(x + q * s.w * 0.36, G.STAGE.y); c.lineTo(x + q * s.w * 0.36, y - s.h * 0.4); c.stroke(); } c.restore();
    put(c, s, x, y, { turn: o.turn || 0 }); return s;
  };
  props.sign = function (r, o) { props.board(r, o.x, lerp(-40, o.y, o.drop), o.text, { turn: Math.sin(o.t * 0.16) * 0.03 * Math.max(0, 1 - o.t / 120), tint: 'straw' }); };

  G.props = props;
})(globalThis.G = globalThis.G || {});
