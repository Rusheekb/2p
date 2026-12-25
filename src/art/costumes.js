/* costumes.js: what each word looks like, twice over: Gus's size and Edie's.
   Painted cardboard with a hole for the face. Drawn facing right, standing at (0, 0).
   Each costume says where the face goes, and what else moves. */
(function (G) {
  'use strict';
  const { P, PAL } = G;
  const { bake, keep, put } = G.ink;
  const { clamp, lerp, TAU } = G.util;
  const { face, pupils, curls } = G.people;

  /* Whatever they turn into, Gus stays teal and Edie stays marigold. */
  const DYE = { gus: { main: 'teal', deep: 'prussian', trim: 'straw' }, edie: { main: 'gamboge', deep: 'honey', trim: 'crimson' } };
  const big = who => who === 'gus';

  const kept = (word, who, bit, box, draw, o) => keep(`costume/${word}/${who}/${bit}`, () => bake(box[0], box[1], box[2], box[3], (k, c) => draw(k, DYE[who], c), Object.assign({ seed: 40 + word.length * 3 + (big(who) ? 1 : 0) }, o)));

  /* Put the live face into its hole. */
  function peep(c, who, x, y, s, st, big1) {
    const own = G.DRESS && G.DRESS[G.people.dress]; if (own && own.peep) { own.peep(c, who, x, y, s * (big1 || 1), st); return; }
    if (who === 'edie') put(c, curls('back', big1), x, y, { sx: s, sy: s });
    put(c, face(who, st.mood, big1), x, y, { sx: s, sy: s });
    if (who === 'edie') put(c, curls('front', big1), x, y, { sx: s, sy: s });
    pupils(c, who, st.mood, st.look, s * (big1 || 1), x, y);
  }

  const C = {};

  C.TAXI = {
    draw(c, who, p, st) {
      const g = big(who), S = g ? 1 : 0.43, bounce = p.ground ? Math.sin(st.t * 0.5) * Math.min(1, Math.abs(p.vx) / 3) * 0.7 : -1;
      const art = kept('TAXI', 'any' === who ? 'gus' : who, 'body', g ? [-58, -62, 122, 60] : [-28, -30, 58, 28], (k, d) => k.at(0, 0, () => {
        k.wob = 0.35;
        k.shape('M-53 -13V-47Q-53 -54 -46 -54H38Q43 -54 44.4 -47L46.6 -33Q53 -32 54 -26V-12Q54 -9 50 -9H-50Q-53 -9 -53 -13Z', { tint: d.main, tone: 'b', dark: 0.75, gap: 2.4, hw: 1.1, angle: 0.02, w: 1.7 });
        k.shape('M-53 -26H53V-19.5H-53Z', { tint: 'card', w: 1 });
        for (let i = 0; i < 18; i++) { const x = -53 + i * 5.9; k.solid(P.rect(x, i % 2 ? -26 : -22.8, 5.9, 3.3), 'ink'); }
        k.shape('M-46 -49H-24V-31H-46Z', { tint: 'mist', tone: 'br', gap: 2, hw: 0.7, w: 1.2 }); k.line('M-42 -46L-34 -34', 0.8); k.line('M-38 -46L-31 -36', 0.6);
        k.shape('M1 -50H34Q38 -50 38.8 -45L40.8 -31H1Z', { tint: 'mist', w: 1.3 }); k.line('M29 -49.4V-31.4', 1);
        k.line('M-20 -53V-10', 1.2); k.line('M-3 -53V-10', 1.2); k.shape(P.rect(-17.5, -32, 6, 2, 1), { tint: 'straw', w: 0.7 });
        k.shape('M44.4 -33Q42.6 -28 44.4 -26H53.4Q53 -31 48.4 -32.6Z', { tint: d.deep, w: 1.1 });
        k.shape(P.circle(52, -22.5, 4.4), { tint: 'straw', w: 1.2 }); k.line(P.circle(52, -22.5, 2.4), 0.7);
        k.shape('M46 -13H58V-9.6H46Z', { tint: 'pearl', tone: 'b', gap: 1.2, hw: 0.7, w: 1 }); k.shape('M-57 -13H-46V-9.6H-57Z', { tint: 'pearl', tone: 'b', gap: 1.2, hw: 0.7, w: 1 });
        k.shape('M-49 -9Q-48 -22 -34 -22Q-20 -22 -19 -9Z', { tint: d.deep, w: 1.2 }); k.shape('M19 -9Q20 -22 34 -22Q48 -22 49 -9Z', { tint: d.deep, w: 1.2 });
        if (g) { k.shape('M-19.4 -48H-4.4V-38.6H-19.4Z', { tint: d.trim, w: 1 }); k.text('TAXI', -11.9, -41, 6.2, { font: 'fat', sx: 0.64 }); }
        else { k.shape('M-19.6 -49H-4V-36.6H-19.6Z', { tint: 'card', w: 1 }); k.text('T', -11.6, -38.6, 11, { font: 'fat' }); k.shape('M-60 -34H-54V-29H-60Z', { tint: 'crimson', w: 1 }); k.shape(P.oval(-64, -31.4, 5.4, 7.4), { tint: 'crimson', tone: 'r', gap: 2, w: 1.4 }); k.solid(P.oval(-64, -31.4, 1.4, 3), 'ink'); }   // hers winds up with a key
      }, g ? 1 : 0.43), { card: g ? 2 : 1.5 });
      const wheel = kept('TAXI', who, 'wheel', g ? [-12, -12, 24, 24] : [-6, -6, 12, 12], (k, d) => k.at(0, 0, () => { k.shape(P.circle(0, 0, 10.6), { tint: 'iron', tone: 'round', gap: 1.8, hw: 0.9, w: 1.6 }); k.shape(P.circle(0, 0, 6), { tint: d.trim, w: 1.1 }); for (let i = 0; i < 4; i++) k.line(P.open([Math.cos(i * TAU / 8) * 6, Math.sin(i * TAU / 8) * 6], [-Math.cos(i * TAU / 8) * 6, -Math.sin(i * TAU / 8) * 6]), 0.9); k.solid(P.circle(0, 0, 1.6), 'ink'); }, g ? 1 : 0.43), { card: g ? 1.4 : 1 });
      const turn = (st.roll || 0) / (10.6 * S);
      put(c, art, 0, bounce * S);
      c.save(); if (!g) { c.beginPath(); c.rect(1.4 * S, -50 * S, 27 * S, 19 * S); c.clip(); }
      peep(c, who, 15 * S, -39.4 * S + bounce * S, g ? 0.86 : 0.43, st); c.restore();
      for (const x of [-34, 34]) put(c, wheel, x * S, -10.6 * S, { turn });
      if (p.act > 0) honkLines(c, 60 * S, -24 * S, S, p.act / 16);
    },
  };
  function honkLines(c, x, y, s, k) { c.save(); c.strokeStyle = PAL.ink; c.lineCap = 'round'; c.lineWidth = 1.6; for (const a of [-0.5, 0, 0.5]) { const r0 = (6 + (1 - k) * 8) * Math.max(s, 0.6), r1 = r0 + 8 * k; c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); c.stroke(); } c.restore(); }

  C.LAMP = {
    draw(c, who, p, st) {
      if (big(who)) {
        const h = p.h, lantern = kept('LAMP', who, 'top', [-24, -54, 48, 56], (k, d) => {        // no edge of card at the bottom of this, nor at the top of the foot: it is all one post
          k.shape('M-13 -48H13L15 -44H-15Z', { tint: d.main, w: 1.2 }); k.shape('M-18.4 -52.4H18.4V-48H-18.4Z', { tint: d.deep, tone: 'b', gap: 1.4, hw: 0.8, w: 1.3 });
          k.shape('M-15 -44H15L11 -8H-11Z', { tint: 'straw', w: 1.5 }); k.line('M-12 -44L-9 -8', 0.9); k.line('M12 -44L9 -8', 0.9);
          k.shape('M-13.4 -8H13.4V-3.6H-13.4Z', { tint: d.main, tone: 'b', gap: 1.4, hw: 0.8, w: 1.2 }); k.shape('M-5.6 -4H5.6L4.6 2V14H-4.6V2Z', { tint: d.deep, w: 1.1 }); k.line('M-5 4.4H5', 1.4);
          k.line('M-13 -6H-20Q-22 -4 -20 -2', 1.6); k.line('M13 -6H20Q22 -4 20 -2', 1.6);
        });
        const post = kept('LAMP', who, 'post', [-7, 0, 14, 60], (k, d) => { k.shape('M-4.6 -4H4.6V64H-4.6Z', { tint: d.main, tone: 'column', gap: 1.6, hw: 1, angle: 0.25, w: 1.3 }); }, { card: 1.6 });
        const foot = kept('LAMP', who, 'foot', [-20, -41.4, 40, 43.4], (k, d) => {
          k.shape('M-4.6 -52H4.6L7 -30H-7Z', { tint: d.deep, w: 1.1 }); k.line('M-5.4 -44H5.4', 1.4); k.shape('M-7 -30H7L9.6 -9H-9.6Z', { tint: d.main, tone: 'column', gap: 1.6, hw: 1, angle: 0.25, w: 1.3 });
          k.shape('M-13 -9H13V-4H-13Z', { tint: d.deep, w: 1.1 }); k.shape('M-17 -4H17V0H-17Z', { tint: d.main, tone: 'b', gap: 1.3, hw: 0.8, w: 1.3 }); k.shape(P.rect(-4, -24, 8, 10, 1), { tint: d.trim, w: 0.8 });
        });
        const top = -h, len = h - 40 - 50;
        if (len > 0) { c.save(); for (let y = 0; y < len; y += 56) c.drawImage(post.img, 0, 0, post.img.width, post.img.height, post.x, top + 46 + y + post.y, post.w, Math.min(post.h, len - y + 8)); c.restore(); }
        put(c, foot, 0, 0, { sy: Math.min(1, h / 96) });
        c.save(); c.translate(0, top + 52); c.rotate(p.lean * 0.12 * p.face); put(c, lantern, 0, 0); peep(c, who, 0, -26, 0.98, st); c.restore();
      } else {
        const base = kept('LAMP', who, 'foot', [-12, -34, 24, 36], (k, d) => { k.shape('M-1.8 -34H1.8V-6H-1.8Z', { tint: d.deep, w: 1 }); k.shape(P.oval(0, -20, 4, 5), { tint: d.main, tone: 'r', gap: 1.3, hw: 0.7, w: 1 }); k.shape('M-9.6 0Q-9 -7 0 -7Q9 -7 9.6 0Z', { tint: d.main, tone: 'br', gap: 1.4, hw: 0.8, w: 1.15 }); }, { card: 1.5 });
        const shade = kept('LAMP', who, 'top', [-17, -32, 34, 36], (k, d) => {
          k.shape('M-7 -30H7L15 -13Q0 -9 -15 -13Z', { tint: d.main, tone: 'column', gap: 1.6, hw: 0.8, angle: 0.25, w: 1.25 });
          for (let i = -4; i <= 4; i++) k.line(`M${i * 3.4} ${-12.2 + (16 - i * i) * 0.09}V${-7.4 + (16 - i * i) * 0.09}`, 1, { color: 'crimson' });
        }, { card: 1.5 });
        put(c, base, 0, 0);
        c.save(); c.translate(0, -28); c.rotate(p.lean * 0.42 * p.face); peep(c, who, 0.6, -1, 0.8, st); put(c, shade, 0, 0); c.restore();
      }
    },
    /* where the light comes out, for the lighting to use */
    glow: true,
  };

  C.ANVIL = {
    draw(c, who, p, st) {
      const g = big(who), S = g ? 1 : 0.48, hit = p.act > 0 ? p.act / 10 : 0;
      const art = kept('ANVIL', who, 'body', g ? [-40, -48, 88, 50] : [-20, -24, 43, 26], (k, d) => k.at(0, 0, () => {
        k.shape('M-30 -44H28Q40 -42 44 -35Q34 -28 22 -27Q14 -25 13 -17H20Q25 -16 26 -9V-1H-26V-9Q-25 -16 -20 -17H-13Q-14 -26 -24 -28L-34 -30V-44Z', { tint: 'slate', tone: 'b', gap: 2.1, hw: 1.2, cross: true, angle: 0.06, w: 1.8 });
        k.shape('M-34 -44H28V-39.4H-34Z', { tint: 'pearl', w: 1.1 }); k.line('M-28 -42H10', 0.8);
        k.shape('M-26 -8H26V-1H-26Z', { tint: d.main, tone: 'b', gap: 1.6, hw: 0.9, w: 1.3 });
        k.text(g ? '1 TON' : '1 oz', 0, -2.4, 5.8, { font: 'fat' });
      }, g ? 1 : 0.48), { card: g ? 2 : 1.4 });
      c.save(); c.scale(1 + hit * 0.06, 1 - hit * 0.1); put(c, art, 0, 0); peep(c, who, -1 * S, -27.6 * S, g ? 0.94 : 0.52, st); c.restore();
    },
  };

  C.FEATHER = {
    draw(c, who, p, st) {
      const g = big(who), S = g ? 1 : 0.46, sway = p.ground ? 0 : Math.sin(st.t * 0.06) * 0.1 + clamp(p.vx * p.face * 0.035, -0.12, 0.12), puff = p.act > 0 ? Math.sin(p.act / 20 * Math.PI) : 0;
      const art = kept('FEATHER', who, 'body', g ? [-54, -30, 108, 40] : [-25, -14, 50, 19], (k, d, c) => k.at(0, 0, () => {
        k.shape('M-46 -9Q-50 -20 -36 -20Q-12 -21 14 -19Q36 -18 43 -8Q34 2 12 3Q-14 5 -34 1Q-47 -1 -46 -9Z', { tint: d.main, w: 1.5 });
        c.save(); c.clip(new Path2D('M-46 -9Q-50 -20 -36 -20Q-12 -21 14 -19Q36 -18 43 -8Q34 2 12 3Q-14 5 -34 1Q-47 -1 -46 -9Z'));
        for (let i = 0; i < 17; i++) { const x = -42 + i * 5; k.line(`M${x + 6} -8.6Q${x + 1} ${-14} ${x - 4} ${-19 + Math.abs(i - 8) * 0.12}`, 0.95); k.line(`M${x + 6} -8Q${x + 1} ${-3} ${x - 4} ${2 - Math.abs(i - 8) * 0.16}`, 0.95); }
        c.restore();
        k.hatch('M-46 -8Q0 -6 43 -8Q34 2 12 3Q-14 5 -34 1Q-47 -1 -46 -8Z', { tone: 'b', gap: 1.8, w: 0.9, angle: 0.02 });
        k.line('M-44 -8Q0 -11 54 -6', 2.1); k.shape('M-22 -20L-18 -14L-14 -20.4Z', { tint: 'card', w: 0.8 }); k.shape('M-32 2L-28 -3L-25 3Z', { tint: 'card', w: 0.8 });
      }, g ? 1 : 0.46), { card: g ? 1.8 : 1.3 });
      c.save(); c.translate(0, -9 * S); c.rotate(sway); c.scale(1, 1 + puff * 0.35); c.translate(0, 9 * S); put(c, art, 0, 0); peep(c, who, 25 * S, -9.4 * S, g ? 0.82 : 0.56, st); c.restore();
    },
  };

  C.MOON = {
    draw(c, who, p, st) {
      const g = big(who), R = g ? 42 : 17, S = R / 42;
      const disc = kept('MOON', who, 'disc', [-R - 3, -R * 2 - 9 * S - 3, R * 2 + 16 * S + 6, R * 2 + 9 * S + 6], (k, d) => k.at(0, -R, () => {
        k.shape(P.circle(0, 0, 41), { tint: 'straw', tone: 'l', dark: 0.62, gap: 2.6, hw: 1.1, w: 1.8, cross: true });
        for (const [x, y, r] of [[-27, -14, 5], [-22, 17, 6.5], [24, 22, 4.6], [28, -17, 3.6], [-8, 31, 3.4], [8, -31, 4]]) { k.tint(P.circle(x, y, r), 'sand', { card: false, alpha: 0.8 }); k.line(P.arc(x, y, r, 0.05, 0.62), 1); }
        k.shape(g ? 'M-18 -36Q2 -52 24 -33Q40 -30 47 -14Q36 -22 26 -21Q8 -30 -14 -27Z' : 'M-16 -37Q0 -50 20 -36Q38 -42 45 -30Q34 -30 26 -24Q6 -32 -14 -27Z', { tint: d.main, tone: 'b', gap: 2.2, hw: 1, w: 1.5 });
        k.shape(P.circle(g ? 48 : 46, g ? -12 : -29, 4.4), { tint: 'card', w: 1.2 }); k.shape('M-20 -30Q2 -38 26 -25L25 -19Q2 -31 -18 -24Z', { tint: 'card', w: 1.2 });
      }, S), { card: g ? 2.2 : 1.5 });
      const bob = Math.sin(st.t * 0.04) * 1.6;
      put(c, disc, 0, bob); peep(c, who, 1 * S, -R + 5 * S + bob, 1, st, g ? 2.6 : 1.12);
    },
  };

  /* Draw whoever it is as whatever they are. x is the middle, y the feet. */
  function costume(c, p, x, y, st) {
    const def = C[p.shape]; if (!def) return false;
    c.save();
    if (p.stuck) c.translate(x + Math.sin(st.t * 1.4) * 1.6, y); else c.translate(x, y);
    c.scale(p.face, 1); if (st.tilt) c.rotate(st.tilt * p.face);
    /* it arrives with a pop and settles */
    const a = p.age, pop = a < 14 ? 1 + 0.22 * Math.sin((a / 14) * Math.PI * 2) * (1 - a / 14) : 1;
    c.scale(1 / pop, pop);
    def.draw(c, p.id, p, st);
    c.restore();
    return true;
  }
  /* A small picture for a card, with a plain face. */
  function portrait(c, word, who, x, y, s, t) {
    const num = G.WORDS[word][who]; if (!C[word]) return;
    c.save(); c.translate(x, y); c.scale(s, s);
    C[word].draw(c, who, { id: who, face: 1, w: num.w, h: Math.min(num.h, 110), vx: 0, act: 0, lean: 0, ground: true, age: 99 }, { mood: 'plain', look: [0.3, 0], t: t || 0, roll: 0 });
    c.restore();
  }

  G.costumes = C; G.costume = costume; G.portrait = portrait; G.DYE = DYE; G.peep = peep;
})(globalThis.G = globalThis.G || {});
