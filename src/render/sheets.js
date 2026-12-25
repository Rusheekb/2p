/* sheets.js: printed matter. Programme cards, the newspaper, and the cards that ask you to shut your eyes. */
(function (G) {
  'use strict';
  const { P, PAL } = G;
  const { bake, keep, put, col } = G.ink;
  const { clamp, ease, lerp } = G.util;
  const { layout, setText, keycap } = G.props;

  /* A sheet of good card on two strings, with a printed border. */
  function page(r, x, y, w, h, o) {
    o = o || {};
    const c = r.c; c.save(); c.strokeStyle = 'rgba(27,20,16,0.7)'; c.lineWidth = 1.2; for (const q of [-0.4, 0.4]) { c.beginPath(); c.moveTo(x + w * q, y - h / 2 + 6); c.lineTo(x + w * q, y - h / 2 - 420); c.stroke(); } c.restore();
    put(c, keep(`sheet/${w}x${h}/${o.tint || 'card'}`, () => bake(-w / 2, -h / 2, w, h, k => {
      k.shape(P.rect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, 3), { tint: o.tint || 'card', w: 1.8, blots: 20 });
      if (o.border !== false) { k.line(P.rect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18), 2.2, { even: true }); k.line(P.rect(-w / 2 + 13.5, -h / 2 + 13.5, w - 27, h - 27), 0.8, { even: true }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const X = a * (w / 2 - 20), Y = b * (h / 2 - 20); k.solid(P.star(X, Y, 5, 2, 4), 'crimson'); } }
    }, { seed: 90, grain: 0.42, card: 2.4 })), x, y);
  }
  function rule(c, x, y, w, fat) { c.fillStyle = PAL.ink; c.fillRect(x - w / 2, y, w, fat || 1); if (!fat) return; c.fillRect(x - w / 2, y + fat + 2, w, 0.8); }
  function diamonds(c, x, y, n, gap) { c.fillStyle = PAL.crimson; for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * gap; c.beginPath(); c.moveTo(X, y - 3); c.lineTo(X + 3, y); c.lineTo(X, y + 3); c.lineTo(X - 3, y); c.closePath(); c.fill(); } }
  function fitText(c, text, x, y, size, font, max, color, style) { c.font = G.font(size, font, style); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = col(color || 'ink'); const w = c.measureText(text).width, k = Math.min(1, max / w); c.save(); c.translate(x, y); c.scale(k, 1); c.fillText(text, 0, 0); c.restore(); return w * k; }
  /* "SPACE or ENTER", at the foot of a card */
  function goOn(r, x, y, s, ready) {
    const c = r.c; if (!ready) return;
    c.save(); c.globalAlpha = clamp((s.t - 40) / 20, 0, 1); const a = G.input.label(0, 'C'), b = G.input.label(1, 'C'); const w1 = keycap(r, x - 46, y, a, { size: 13, lit: true }), w2 = keycap(r, x + 46, y, b, { size: 13, lit: true }); void w1; void w2;
    c.font = G.font(15, 'text', 'italic'); c.fillStyle = PAL.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('or', x, y); c.restore();
  }

  /* The next item on the bill. */
  G.SHEETS.number = (r, s) => {
    const c = r.c, x = 480, y = 232, w = 470, h = 292; page(r, x, y, w, h);
    if (s.no !== undefined && s.no !== '') { fitText(c, 'No. ' + s.no, x, y - 88, 21, 'text', 200, 'crimson', 'italic'); rule(c, x, y - 76, 120, 2); }
    fitText(c, s.title.toUpperCase(), x, y - 24, 35, 'display', w - 70);
    diamonds(c, x, y - 2, 5, 13);
    const o = layout(c, s.sub || '', 18.5, w - 110); setText(c, o, x, y + 14);
    if (s.foot) { c.font = G.font(14, 'text', 'italic'); c.fillStyle = PAL.ink; c.textAlign = 'center'; c.fillText(s.foot, x, y + 84); }
    goOn(r, x, y + 111, s, !r.busy);
    if (r.busy) { c.font = G.font(14, 'text', 'italic'); c.fillStyle = PAL.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('The scene-shifters are busy.', x, y + 111); }
  };

  /* The morning's notice, already out. */
  G.SHEETS.notice = (r, s) => {
    const c = r.c, x = 480, y = 232, w = 500, h = 300; page(r, x, y, w, h, { tint: 'shade', border: false });
    fitText(c, 'The Evening Chestnut', x, y - 108, 30, 'text', w - 60); rule(c, x, y - 98, w - 40, 2);
    c.font = G.font(13, 'text', 'italic'); c.textAlign = 'center'; c.fillStyle = PAL.ink; c.fillText(s.sub || 'Late Edition. One Penny.', x, y - 80); rule(c, x, y - 74, w - 40);
    fitText(c, s.title, x, y - 44, 22, 'fat', w - 60);
    const o = layout(c, s.text, 16.4, w - 64); setText(c, o, x - (w - 64) / 2, y - 32, 'ink', 'left');
    goOn(r, x, y + 122, s, true);
  };

  /* One player shuts their eyes. The other chooses. */
  G.SHEETS.eyes = (r, s) => {
    const c = r.c, x = 480, y = 232, w = 480, h = 292, who = s.shut === 'gus' ? 'GUS' : 'EDIE', other = s.shut === 'gus' ? 'edie' : 'gus'; page(r, x, y, w, h);
    if (s.stage === 'shut') {
      fitText(c, who + '’S PLAYER,', x, y - 62, 24, 'fat', w - 70, s.shut === 'gus' ? 'teal' : 'honey'); fitText(c, 'SHUT YOUR EYES.', x, y - 18, 34, 'display', w - 60);
      fitText(c, 'Properly.', x, y + 18, 20, 'text', 300, 'ink', 'italic');
      c.font = G.font(16, 'text'); c.textAlign = 'center'; c.fillStyle = PAL.ink; c.fillText('The other one: when they have, press', x, y + 66); keycap(r, x, y + 96, G.input.label(other === 'edie' ? 0 : 1, 'C'), { size: 15, lit: true });
    } else if (s.stage === 'write') {
      fitText(c, who + '’S EYES ARE SHUT.', x, y - 108, 17, 'fat', w - 70, s.shut === 'gus' ? 'teal' : 'honey');
    } else {
      const o = layout(c, s.ask, 18, w - 90); setText(c, o, x, y - 112);
      if (s.lead) fitText(c, s.lead, x, y - 40, 23, 'display', w - 90);
      const seat = other === 'edie' ? 0 : 1, word = s.list[s.at]; c.save(); c.fillStyle = PAL[other === 'edie' ? 'straw' : 'mist']; c.fillRect(x - 150, y - 22, 300, 50); c.strokeStyle = PAL.ink; c.lineWidth = 1.6; c.strokeRect(x - 150, y - 22, 300, 50); c.restore();
      fitText(c, word, x, y + 12, 27, 'fat', 270); keycap(r, x - 178, y + 3, G.input.label(seat, 'L'), { size: 14 }); keycap(r, x + 178, y + 3, G.input.label(seat, 'R'), { size: 14 });
      if (s.foot) fitText(c, s.foot, x, y + 62, 16.5, 'text', w - 80, 'ink', 'italic'); keycap(r, x, y + 98, G.input.label(seat, 'C'), { size: 15, lit: true });
    }
  };
  /* A plain card with a few words on it. */
  G.SHEETS.words = (r, s) => {
    const c = r.c, x = 480, y = 232, w = s.w || 440, h = s.h || 220; page(r, x, y, w, h, { tint: s.tint });
    if (s.title) fitText(c, s.title, x, y - h / 2 + 62, s.big || 28, 'display', w - 60);
    if (s.text) { const o = layout(c, s.text, 18, w - 80); setText(c, o, x, y - h / 2 + (s.title ? 78 : 50)); }
    if (s.go !== false) goOn(r, x, y + h / 2 - 34, s, true);
  };

  Object.assign(G.props, { page, rule, diamonds, fitText, goOn });
})(globalThis.G = globalThis.G || {});
