/* people.js: Edie Tuck and Gus Bolster, cut out of card and jointed with split pins.
   Both are drawn facing right and flipped to face left. Feet are at (0, 0). */
(function (G) {
  'use strict';
  const { P, PAL } = G;
  const { bake, keep, put } = G.ink;
  const { clamp, lerp, approach, TAU } = G.util;

  const MOODS = ['plain', 'glad', 'laugh', 'shout', 'worry', 'sad', 'shut', 'smug'];
  /* Their hair, now and thirteen years ago. */
  const NOW = { key: '', edie: 'pearl', gus: 'pearl', brow: 'slate' }, THEN = { key: 'then/', edie: 'sienna', gus: 'umber', brow: 'ink' };
  let year = NOW;

  /* ---- faces ----
     Drawn round the middle of the face, about 9 units in radius. Pupils are added live, so eyes can look about. */
  const EYES = { edie: [[-1.6, -1.4, 2.5, 3], [5.2, -1.6, 2.2, 2.8]], gus: [[-1.6, -1.9, 2.2, 2.6], [5.4, -2.1, 2, 2.4]] };

  function mouthOf(k, who, mood) {
    const e = who === 'edie', x = e ? 2.6 : 2.8, y = e ? 4.6 : 6.6;
    if (!e && mood !== 'laugh' && mood !== 'shout' && mood !== 'sad') return;     // the moustache says it all
    switch (mood) {
      case 'glad': k.line(`M${x - 3.6} ${y - 0.6}Q${x} ${y + 3} ${x + 3.6} ${y - 1}`, 1.1); break;
      case 'smug': k.line(`M${x - 2.6} ${y + 0.4}Q${x + 1.5} ${y + 1.6} ${x + 3.8} ${y - 1.4}`, 1.1); break;
      case 'laugh': k.shape(`M${x - 4.2} ${y - 1.4}Q${x} ${y - 0.4} ${x + 4.2} ${y - 1.8}Q${x + 3} ${y + 4.4} ${x - 0.4} ${y + 4}Q${x - 3.6} ${y + 3.2} ${x - 4.2} ${y - 1.4}Z`, { tint: 'wine', w: 0.9 }); k.solid(P.oval(x, y + 2.7, 2, 1), 'carmine'); break;
      case 'shout': k.shape(P.oval(x + 0.4, y + 0.6, 2.5, 3), { tint: 'wine', w: 0.9 }); break;
      case 'worry': k.line(`M${x - 2.8} ${y + 1.2}Q${x - 1} ${y - 0.6} ${x} ${y + 0.8}T${x + 3} ${y}`.replace('T', 'Q' + (x + 1.4) + ' ' + (y + 2) + ' '), 1); break;
      case 'sad': k.line(`M${x - 3} ${y + 1.6}Q${x} ${y - 1.4} ${x + 3} ${y + 1.2}`, 1.05); break;
      case 'shut': k.line(`M${x - 2.4} ${y + 0.4}Q${x} ${y + 1.2} ${x + 2.4} ${y}`, 1); break;
      default: k.line(`M${x - 2.4} ${y + 0.2}Q${x + 0.6} ${y + 1.5} ${x + 2.8} ${y - 0.4}`, 1.05);
    }
  }
  function eyesOf(k, who, mood) {
    for (const [x, y, rx, ry] of EYES[who]) {
      if (mood === 'shut') { k.line(`M${x - rx} ${y + 0.4}Q${x} ${y + 2} ${x + rx} ${y + 0.4}`, 1); continue; }
      if (mood === 'laugh') { k.line(`M${x - rx} ${y + 0.9}Q${x} ${y - 2.4} ${x + rx} ${y + 0.9}`, 1.2); continue; }
      k.shape(P.oval(x, y, rx, ry), { w: 0.75, wob: 0.1 });
    }
    const lift = { plain: 0, glad: -0.8, laugh: -1.4, shout: -1.6, worry: -0.6, sad: -0.2, shut: 0.4, smug: 0 }[mood], tilt = { worry: 1.5, sad: 1.7, shout: -0.5, smug: -0.9 }[mood] || 0;
    const w = who === 'edie' ? 1.15 : 1.9;
    EYES[who].forEach(([x, y, rx, ry], i) => { const s = i ? 1 : -1, by = y - ry - 1.7 + lift; k.line(`M${x - rx - 0.3} ${by + (s < 0 ? tilt : -tilt) * 0.6 + 0.5}Q${x} ${by - 1.3} ${x + rx + 0.4} ${by + (s < 0 ? -tilt : tilt) * 0.6 + (mood === 'smug' && i ? -1 : 0.3)}`, w, { color: who === 'gus' ? year.brow : 'ink' }); });
  }
  function faceEdie(k, mood) {
    k.shape('M-8.4 -3Q-8.6 -9.6 0 -9.8Q8.6 -9.6 8.8 -2Q9 5 4.6 8.4Q1.6 10.2 -1.6 9Q-8 6 -8.4 -3Z', { tint: 'flesh', tone: 'l', dark: 0.24, gap: 1.8, hw: 0.6, w: 1.1 });
    k.tint(P.circle(-3.6, 3.4, 2.3), 'blush', { card: false, alpha: 0.75, slip: 0 }); k.tint(P.circle(7, 3, 1.6), 'blush', { card: false, alpha: 0.7, slip: 0 });
    eyesOf(k, 'edie', mood);
    k.line('M3 0.2Q5.4 2 3.2 2.8', 0.95);
    mouthOf(k, 'edie', mood);
  }
  function faceGus(k, mood) {
    k.shape('M-9.4 -4Q-9.2 -10.4 0 -10.4Q9.4 -10.4 9.8 -3Q10.4 6 6.4 9.6Q0.6 12.6 -5.4 9.8Q-10.4 5.6 -9.4 -4Z', { tint: 'flesh', tone: 'l', dark: 0.26, gap: 1.9, hw: 0.65, w: 1.2 });
    k.tint(P.circle(-5, 2.6, 2.5), 'blush', { card: false, alpha: 0.7, slip: 0 }); k.tint(P.circle(8.4, 2.2, 1.6), 'blush', { card: false, alpha: 0.65, slip: 0 });
    eyesOf(k, 'gus', mood); mouthOf(k, 'gus', mood);
    /* the moustache: a walrus of the old school */
    const up = mood === 'laugh' || mood === 'glad' ? -0.9 : mood === 'sad' || mood === 'worry' ? 0.8 : 0;
    k.shape(`M2.6 2.6Q-0.6 1.6 -4 ${4 + up}Q-7.4 ${6.6 + up} -8 ${8.2 + up * 1.6}Q-3.6 ${8.6 + up} 0 6.6Q1.6 5.8 2.8 5.2Q4.2 5.8 5.8 6.6Q9 ${8.4 + up} 12.4 ${7.4 + up * 1.6}Q10.8 ${5.2 + up} 8.8 ${3.8 + up}Q5.8 1.6 2.6 2.6Z`, { tint: year.gus, tone: 'b', dark: 0.9, gap: 1.3, hw: 0.7, angle: 0.3, w: 1.05 });
    k.shape(P.oval(4.2, 0.9, 2.9, 2.3), { tint: 'blush', w: 0.95, wob: 0.15 });
  }
  const FACE = { edie: faceEdie, gus: faceGus };

  /* A face on its own, for costumes. `big` is for moons. */
  function face(who, mood, big) {
    const s = big || 1;
    return keep(`face/${year.key}${who}/${mood}/${s}`, () => bake(-14 * s, -14 * s, 28 * s, 28 * s, k => k.at(0, 0, () => FACE[who](k, mood), s), { card: 0, seed: who === 'edie' ? 3 : 4, grain: 0.2 }));
  }
  /* Her curls, to go behind that face and in front of it. */
  const CURLS = { back: [[-9.6, -3.8, 4], [-11.2, 1.2, 4.1], [-9.6, 6.2, 3.7], [-7.6, -7.6, 3.8]], front: [[-6.6, -8.2, 3.2], [-1.8, -9.4, 3.1], [3.2, -9, 2.9], [7.4, -7, 2.5]] };
  const curl = (k, x, y, r, w) => { k.shape(P.circle(x, y, r), { tint: year.edie, tone: 'round', gap: 1.4, hw: 0.7, w }); k.line(P.arc(x, y, r * 0.5, 0.05, 0.8), 0.7); };
  const curls = (at, big) => { const s = big || 1; return keep(`curls/${year.key}${at}/${s}`, () => bake(-17 * s, -14 * s, 34 * s, 28 * s, k => k.at(0, 0, () => { for (const [x, y, r] of CURLS[at]) curl(k, x, y, r, 1); }, s), { card: 0, seed: 5, grain: 0.2 })); };
  /* Pupils, looking somewhere. look is [-1..1, -1..1], already flipped to match the face. */
  function pupils(c, who, mood, look, s, x, y) {
    if (mood === 'shut' || mood === 'laugh') return;
    const r = who === 'edie' ? 1.3 : 1.15; c.fillStyle = PAL.ink;
    for (const [ex, ey, rx, ry] of EYES[who]) { c.beginPath(); c.arc(x + (ex + clamp(look[0], -1, 1) * (rx - r * 0.8)) * s, y + (ey + clamp(look[1], -1, 1) * (ry - r * 0.9)) * s, r * s * (mood === 'shout' ? 0.8 : 1), 0, TAU); c.fill(); }
  }

  /* ---- heads, with hair and hat. The neck is at (0, 0). ---- */
  const FACED = { edie: [1, -8.8], gus: [1.6, -9.6] };      // where the middle of the face is
  function hat(k, who, y, w, h) {
    const tint = who === 'edie' ? 'gamboge' : 'teal', b = w * 0.68;
    k.shape(`M${-b / 1} ${y}Q${-b * 1.04} ${y - h * 0.6} ${-b * 0.93} ${y - h}Q0 ${y - h * 1.07} ${b * 0.93} ${y - h}Q${b * 1.04} ${y - h * 0.6} ${b} ${y}Z`, { tint, tone: 'column', gap: 1.6, hw: 0.8, angle: 0.25, w: 1.15 });
    k.shape(`M${-b * 1.01} ${y - h * 0.34}Q0 ${y - h * 0.22} ${b * 1.01} ${y - h * 0.34}V${y - 0.2}Q0 ${y + 1} ${-b * 1.01} ${y - 0.2}Z`, { tint: 'ink', w: 0.6, slip: 0 });
    k.shape(`M${-w} ${y + 0.4}Q${-w * 1.08} ${y - 1.8} ${-w * 0.8} ${y - 1.2}Q0 ${y + 0.9} ${w * 0.8} ${y - 1.2}Q${w * 1.08} ${y - 1.8} ${w} ${y + 0.4}Q0 ${y + 3} ${-w} ${y + 0.4}Z`, { tint, tone: 'b', gap: 1.4, hw: 0.7, w: 1.1 });
  }
  function headEdie(k, mood, bare) {
    /* silver curls behind, face, curls in front */
    for (const [x, y, r] of [[-8.6, -12.6, 4], [-10.4, -7.6, 4.1], [-9.2, -2.6, 3.7], [-6.6, -16.4, 3.8]]) curl(k, x, y, r, 1);
    k.at(1, -8.8, () => faceEdie(k, mood));
    for (const [x, y, r] of [[-5.6, -17, 3.2], [-0.8, -18.2, 3.1], [4.2, -17.8, 2.9], [8.4, -15.8, 2.5]]) curl(k, x, y, r, 0.95);
    if (!bare) k.at(0.4, 0, () => hat(k, 'edie', -18.6, 11.4, 7.2), 1, -0.05);
  }
  function headGus(k, mood, bare) {
    k.shape('M-9.4 -14Q-13 -12 -12 -7.4Q-10.4 -5.6 -8.4 -7Z', { tint: 'flesh', w: 1 });                 // an ear
    k.at(1.6, -9.6, () => faceGus(k, mood));
    k.shape('M-9.6 -18.6Q-12.6 -14.4 -10 -10.6Q-7.4 -13.4 -8 -18.4Z', { tint: year.gus, tone: 'b', gap: 1.2, hw: 0.7, w: 0.95 });
    if (bare) k.shape('M-8 -18Q-2 -22.6 4 -20.4Q9 -19 10.6 -15.4Q3 -18.6 -8 -17Z', { tint: year.gus, tone: 'b', gap: 1.2, hw: 0.6, w: 0.95 });
    else hat(k, 'gus', -19.2, 15, 11.4);
  }
  const HEAD = { edie: headEdie, gus: headGus };
  /* People are sometimes looked at closely, so they are kept a little sharper than the scenery. close(2.5, f) draws
     them sharper still while f runs, for a picture that shows them two and a half times the size. */
  let near = 1; const far = name => (near > 1 ? 'near/' + name : name);
  const close = (n, f) => { near = n; try { return f(); } finally { near = 1; } };
  const sharp = make => { const k = G.ink.scale; G.ink.scale = Math.min(3 * near, k * 1.45 * near); try { return make(); } finally { G.ink.scale = k; } };
  const head = (who, mood, bare) => keep(far(`head/${year.key}${who}/${mood}/${bare ? 1 : 0}`), () => sharp(() => bake(-19, -34, 38, 40, k => HEAD[who](k, mood, bare), { seed: who === 'edie' ? 11 : 12 })));
  /* A hat with nobody in it. The middle of its brim is at (0, 0). */
  const hatOff = who => keep(far('hat/' + who), () => sharp(() => bake(-18, -14, 36, 18, k => hat(k, who, 0, who === 'gus' ? 15 : 11.4, who === 'gus' ? 11.4 : 7.2), { seed: who === 'edie' ? 13 : 14 })));
  /* Somebody else's hat. His comes down over her eyes; hers sits on the top of him like a cherry. */
  const LENT = { edie: { gus: [0.6, -8.4, 0.03] }, gus: { edie: [2.4, -20.2, 0.12] } };

  /* ---- the rest of them ---- */
  const parts = {
    edie: {
      body: () => bake(-13, -20, 26, 26, k => {
        k.shape('M-6 2Q-9.6 6 -12.4 1Q-9.6 -3 -7.4 -8Z', { tint: 'gamboge', tone: 'b', gap: 1.5, hw: 0.7, w: 1 });                      // a coat tail
        k.shape('M-7 -15Q0 -18.6 6.6 -15Q9.2 -8 7.6 0Q0 3.2 -8 0Q-9.6 -8 -7 -15Z', { tint: 'gamboge', tone: 'l', dark: 0.9, gap: 1.6, hw: 0.8, angle: 0.02, w: 1.2 });
        k.shape('M0.4 -16.4L6 -14.6L4.4 -5.4L2.2 -3Z', { tint: 'card', w: 0.8 });
        k.shape('M-1.6 -15.8L2.4 -3.4L-3.6 -8.4Z', { tint: 'honey', w: 0.9 }); k.shape('M6.4 -14.8L2.6 -3.4L8 -8Z', { tint: 'honey', w: 0.9 });
        k.solid(P.circle(2.4, -0.4, 1), 'ink'); k.solid(P.circle(3.2, -7.4, 0.7), 'ink'); k.solid(P.circle(3.6, -10.4, 0.7), 'ink');
        k.shape('M3.4 -15.2L-1.4 -17.8Q-2.4 -15 -1.4 -12.6Z', { tint: 'crimson', w: 0.8 }); k.shape('M3.4 -15.2L8.2 -17.8Q9.2 -15 8.2 -12.6Z', { tint: 'crimson', w: 0.8 }); k.solid(P.circle(3.4, -15.2, 1.2), 'wine');
      }, { seed: 21 }),
      arm: () => bake(-5, -4, 10, 24, k => {
        k.shape('M-3 -2Q0 -4 3 -2Q3.6 4 2.8 11L-2.8 11Q-3.6 4 -3 -2Z', { tint: 'gamboge', tone: 'r', gap: 1.4, hw: 0.7, w: 1.05 });
        k.shape('M-2.7 10H2.7V12.4H-2.7Z', { tint: 'card', w: 0.7 });
        k.shape('M-2.8 12.2Q-4 15 -2.6 17Q0 19 2.4 17.2Q4 15.6 2.8 12.2Z', { tint: 'card', tone: 'r', dark: 0.5, gap: 1.4, hw: 0.5, w: 0.95 });
        k.line('M0.4 14.4V17.2', 0.6); k.solid(P.circle(0, 0, 0.9), 'umber');
      }, { seed: 22 }),
      leg: () => bake(-6, -4, 14, 22, k => {
        k.shape('M-3.4 -2H3.2L2.8 10.6H-2.8Z', { tint: 'card', w: 1.05 });
        for (const x of [-2, 0, 2]) k.line(`M${x} -1.6V10`, 0.8);
        k.shape('M-2.9 9.6H2.9V12.8H-2.9Z', { tint: 'card', w: 0.8 });
        k.shape('M-3.4 12.2H2.6Q7 12.8 7 15.2H-3.4Z', { tint: 'ink', w: 0.7, slip: 0 });
      }, { seed: 23 }),
      at: { hip: -15, neck: -29.5, shoulder: [-4.6, -27], arm2: [6.6, -26.6], legs: [-2.8, 3], armLen: 17 },
    },
    gus: {
      body: () => bake(-24, -62, 48, 66, k => {
        /* a coat like a wardrobe */
        k.shape('M-13 -50Q-1 -56 13.4 -50Q17.4 -40 17.6 -22L19.2 -9Q0 -5.8 -19.6 -9L-17.6 -22Q-17 -40 -13 -50Z', { tint: 'teal', tone: 'column', gap: 2, hw: 1.05, angle: 0.25, w: 1.45 });
        k.line('M1.4 -30Q2.6 -16 1.4 -7.4', 1.1); k.line('M-9 -14Q-10.6 -11 -11 -8', 0.8); k.line('M-14 -20Q-15 -13 -16 -9', 0.7); k.line('M12.6 -18Q14 -13 14.6 -9', 0.7);
        k.shape('M-3.6 -52.6L4.6 -52.6L3 -36L0.4 -33Z', { tint: 'card', w: 0.9 });
        k.shape('M-4.4 -53.4L1.2 -32L-7.6 -40.6L-10.4 -43L-8.8 -51Z', { tint: 'prussian', tone: 'l', gap: 1.6, hw: 0.7, w: 1.05 });
        k.shape('M6 -53.4L1.4 -32L9.6 -40.6L12.4 -43.4L11 -51Z', { tint: 'prussian', tone: 'r', gap: 1.6, hw: 0.7, w: 1.05 });
        k.shape('M2 -49L-3 -51.6V-46.2Z', { tint: 'crimson', w: 0.85 }); k.shape('M2 -49L7 -51.6V-46.2Z', { tint: 'crimson', w: 0.85 }); k.solid(P.circle(2, -49, 1.2), 'wine');
        for (const y of [-27, -19.5]) for (const x of [-3.4, 6.4]) k.shape(P.circle(x, y, 1.6), { tint: 'gamboge', w: 0.8, wob: 0.1 });
        k.shape('M8 -14.6L15 -15.6L15.6 -12L8.6 -10.8Z', { tint: 'prussian', w: 0.9 });
        k.shape('M8.8 -40.8L12.4 -41.6L13.4 -45L10.6 -46L9 -44.4Z', { tint: 'gamboge', w: 0.7 });                                     // a pocket square, in her colour
      }, { seed: 31 }),
      arm: () => bake(-7, -5, 14, 44, k => {
        k.shape('M-4.6 -2.4Q0 -5 4.6 -2.4Q5.6 10 4.4 26H-4.2Q-5.4 10 -4.6 -2.4Z', { tint: 'teal', tone: 'r', gap: 1.7, hw: 0.9, w: 1.2 });
        k.shape('M-4.8 23H5V28H-4.8Z', { tint: 'prussian', w: 0.95 });
        k.shape('M-4.2 28Q-6.2 32 -4.4 35.4Q0 38.6 4.2 35.4Q6 32 4.4 28Z', { tint: 'card', tone: 'r', dark: 0.5, gap: 1.5, hw: 0.5, w: 1.1 });
        k.line('M-1 32V36', 0.7); k.line('M1.8 31.6V36', 0.7); k.solid(P.circle(0, 0, 1.1), 'umber');
      }, { seed: 32 }),
      leg: () => bake(-7, -8, 20, 16, k => {
        k.shape('M-3.4 -6H3.4V0H-3.4Z', { tint: 'ink', w: 0.6, slip: 0 });
        k.shape('M-5 -1.4Q0 -3 4.4 -1.6Q11.4 0.2 11.4 4.4H-5Z', { tint: 'umber', tone: 'b', gap: 1.4, hw: 0.8, w: 1.1 });
      }, { seed: 33 }),
      at: { hip: -4.4, neck: -52.4, shoulder: [-10.4, -47.4], arm2: [12.4, -46.4], legs: [-7, 5], armLen: 36 },
    },
  };
  const part = (who, name) => keep(far(`part/${who}/${name}`), () => sharp(parts[who][name]));

  /* ---- posing ----
     The pose is worked out afresh every frame from what the body is doing, then eased towards. */
  const blank = () => ({ l1: 0, l2: 0, a1: 0, a2: 0, bob: 0, tip: 0, nod: 0, sq: 1, d1: 0, d2: 0, s2: 1 });
  class Puppet {
    constructor(who) { this.who = who; this.j = blank(); this.t = 0; this.walk = 0; this.look = [0.4, 0]; this.blink = 100 + (who === 'edie' ? 0 : 40); this.gait = who === 'edie' ? 0.092 : 0.082; }

    /* p: anything with vx, vy, ground, face, bow, away, pose, mood. dt in ticks. */
    update(p, dt, view) {
      const e = this.who === 'edie', to = blank(), run = Math.abs(p.vx), air = !p.ground && !p.stand;
      this.t += dt; this.walk += p.vx * p.face * this.gait * dt;
      const s = Math.sin(this.walk * (e ? 1 : 0.82) * 1.0), stride = clamp(run / (e ? 3.45 : 2.7), 0, 1);
      const breathe = Math.sin(this.t * (e ? 0.055 : 0.04));
      to.bob = breathe * 0.45; to.a1 = 0.1 + breathe * 0.03; to.a2 = -0.12 - breathe * 0.03;
      if (air) {
        if (p.flung) { const f = Math.sin(this.t * 0.55); to.a1 = 2.1 + f * 0.5; to.a2 = -2.1 + f * 0.5; to.l1 = 0.7 + f * 0.3; to.l2 = -0.7 + f * 0.3; to.tip = 0.12; }
        else if (p.vy < 0) { to.l1 = 0.55; to.l2 = -0.4; to.a1 = 0.9; to.a2 = -2.3; to.tip = 0.05; }
        else { to.l1 = -0.35; to.l2 = 0.35; to.a1 = 1.9; to.a2 = -1.9; }
      } else if (stride > 0.06) {
        const over = run > (e ? 3.6 : 2.85);
        if (over) { to.l1 = 0.75; to.l2 = 0.35; to.a1 = 2; to.a2 = -1.2; to.tip = -0.22; }                 // still going at a cab's speed
        else {
          to.l1 = s * (e ? 0.72 : 0.5) * stride; to.l2 = -to.l1; to.a1 = -s * 0.62 * stride; to.a2 = s * 0.62 * stride;
          to.bob = -Math.abs(Math.cos(this.walk)) * (e ? 1.7 : 1.2) * stride + 0.6; to.tip = 0.07 * stride;
          if (!e) { to.tip += s * 0.035; to.d1 = Math.max(0, s) * 2; to.d2 = Math.max(0, -s) * 2; }
        }
      }
      if (p.bow > 0 && p.sunk) { to.tip = e ? 0.34 : 0.13; to.nod = 0.5; to.a1 = 0.6; to.a2 = -0.5; to.bob = 1.5; }          // sitting down: from the waist
      else if (p.bow > 0) { to.tip = e ? 0.95 : 0.6; to.a1 = 0.9; to.a2 = -0.7; to.nod = 0.25; to.bob = 2; }
      const pose = p.pose && POSES[p.pose]; if (pose) pose(to, this, p);
      if (p.calling && !p.bow) { to.a2 = -1.75 + Math.sin(this.t * 0.2) * 0.05; }                            // the arm goes out and stays out
      const k = 1 - Math.pow(pose && pose.quick ? 0.4 : 0.66, dt);
      for (const n in to) this.j[n] += (to[n] - this.j[n]) * k;
      if ((this.blink -= dt) < 0) this.blink = 90 + ((this.t * 7919) % 190);
      const L = p.lookAt ? [clamp((p.lookAt.x - p.cx) * p.face / 90, -1, 1), clamp((p.lookAt.y - p.y) / 90, -1, 1)] : [0.45, 0];
      this.look[0] += (L[0] - this.look[0]) * 0.18 * dt; this.look[1] += (L[1] - this.look[1]) * 0.18 * dt;
    }
    mood(p) { const m = p.mood || 'plain'; return this.blink < 7 && m !== 'laugh' ? 'shut' : m; }

    draw(c, x, y, p) {
      const who = this.who, j = this.j, at = parts[who].at, mood = this.mood(p);
      c.save(); c.translate(x, y); c.scale(p.face, 1);
      if (p.flat > 0) { const f = p.flat > 8 ? 1 : p.flat / 8; c.scale(1 + 0.75 * f, 1 - 0.84 * f); }
      const sq = p.squash || 0; if (sq) c.scale(1 + sq * 0.5, 1 - sq);
      const H = part(who, 'leg'), A = part(who, 'arm');
      if (who === 'edie') { put(c, H, at.legs[0], at.hip, { turn: -j.l2 }); put(c, H, at.legs[1], at.hip, { turn: -j.l1 }); }
      else { put(c, H, at.legs[0], at.hip - j.d2, { turn: -j.l2 * 0.5 }); put(c, H, at.legs[1], at.hip - j.d1, { turn: -j.l1 * 0.5 }); }
      const hip = who === 'edie' ? at.hip : -2;
      c.translate(0, hip + j.bob); c.rotate(j.tip); c.translate(0, -hip);
      put(c, A, at.shoulder[0], at.shoulder[1], { turn: j.a1 });
      put(c, part(who, 'body'), 0, who === 'edie' ? -13 : 0);
      const nx = who === 'edie' ? 0.6 : 0, hy = at.neck;
      c.save(); c.translate(nx, hy); c.rotate(j.nod);
      put(c, head(who, mood, p.bare), 0, 0);
      pupils(c, who, mood, this.look, 1, FACED[who][0], FACED[who][1]);
      const lent = p.wears && LENT[who][p.wears]; if (lent) put(c, hatOff(p.wears), lent[0], lent[1], { turn: lent[2] });
      c.restore();
      put(c, A, at.arm2[0], at.arm2[1], { turn: j.a2, sy: j.s2 });
      c.restore();
    }
    /* where the front hand is, for holding strings and cards; or the other one */
    hand(p, back) {
      const at = parts[this.who].at, a = back ? this.j.a1 : this.j.a2, from = back ? at.shoulder : at.arm2, L = at.armLen * (back ? 1 : this.j.s2);
      return { x: p.cx + p.face * (from[0] - Math.sin(a) * L), y: p.feet + this.j.bob + from[1] + Math.cos(a) * L };
    }
  }

  /* Named poses the script can ask for. */
  const POSES = {
    sit(to) { to.l1 = 1.35; to.l2 = 1.25; to.bob = 9; to.a1 = 0.25; to.a2 = -0.35; },
    shrug(to) { to.a1 = 1.15; to.a2 = -1.15; to.nod = 0.12; to.bob = -0.8; },
    wave(to, q) { to.a2 = -2.6 + Math.sin(q.t * 0.3) * 0.35; },
    shoes(to) { to.nod = 0.42; to.a1 = -0.05; to.a2 = 0.05; },
    proud(to) { to.nod = -0.16; to.tip = -0.07; to.a1 = 0.65; to.a2 = 0.35; },
    limp(to, q) { to.nod = 0.6; to.tip = 0.12 + Math.sin(q.t * 0.05) * 0.03; to.a1 = 0.15; to.a2 = -0.1; to.l1 = 1.3; to.l2 = 1.2; to.bob = 10; },
    laugh(to, q) { to.bob = Math.sin(q.t * 0.75) * 1.4; to.nod = -0.2; to.a1 = 0.7; to.a2 = -0.8; },
    offer(to) { to.a2 = -1.35; to.tip = 0.06; },
    phone(to, q) { to.a2 = -2.75; to.nod = 0.06; if (q.who === 'gus') to.s2 = 0.62; },          // a long arm has to fold to get to an ear
    reach(to) { to.a2 = -3.0; to.a1 = 0.25; to.nod = -0.12; to.bob = -1; },
    stiff(to) { to.a1 = 0; to.a2 = 0; },
    hide(to) { to.a1 = -2.5; to.a2 = -2.6; to.nod = 0.35; to.bob = 4; },
  };

  /* A head by itself, for posters and windows. Pupils go in live, so a head that is only put there looks at nobody. */
  const portrait = (c, who, mood, x, y, s, look, bare) => { put(c, head(who, mood, bare), x, y, { sx: s, sy: s }); pupils(c, who, mood, look, s, x + FACED[who][0] * s, y + FACED[who][1] * s); };

  G.people = { set then(on) { year = on ? THEN : NOW; }, get hair() { return year; }, MOODS, sharp, close, face, curls, pupils, head, portrait, hat: hatOff, part, Puppet, POSES, EYES, at: { edie: parts.edie.at, gus: parts.gus.at } };
})(globalThis.G = globalThis.G || {});
