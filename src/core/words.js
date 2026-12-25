/* words.js: what each word turns you into.
   Every word gives two bodies, because Gus is always the big one and Edie the small one.

   how     how it moves: roll, stand, drop, drift or float (and dish, for the restaurant)
   w, h    the body. Its feet stay where your feet were
   g       gravity going down; max is the fastest it falls
   top     its top will hold the other person
   weight  what scales, see-saws and thin floors feel (Edie is 1, Gus is 2)
   wind    how much moving air pushes it (Edie is 0.35, Gus is 0.12) */
(function (G) {
  'use strict';

  G.WORDS = {
    TAXI: {
      how: 'roll', does: 'honk', tint: 'gamboge',
      gus: { w: 108, h: 54, run: 6.2, acc: 0.115, brake: 0.26, coast: 0.016, g: 0.62, max: 13, top: true, weight: 3, wind: 0.05 },
      edie: { w: 46, h: 26, run: 5.2, acc: 0.13, brake: 0.26, coast: 0.02, g: 0.5, max: 12, top: true, weight: 1, wind: 0.1 },
    },
    LAMP: {
      how: 'stand', does: 'lean', tint: 'gamboge',
      gus: { w: 34, h: 196, grow: 13, g: 0.6, max: 13, top: true, weight: 3, wind: 0, glow: 74, reach: 330, half: 0.5 },
      edie: { w: 22, h: 58, g: 0.5, max: 12, top: false, weight: 1, wind: 0.05, glow: 62, reach: 290, half: 0.5 },
    },
    ANVIL: {
      how: 'drop', does: 'clang', tint: 'prussian',
      gus: { w: 68, h: 44, hop: 3.4, shove: 1.7, g: 0.95, max: 17, top: true, weight: 8, wind: 0, smash: true },
      edie: { w: 32, h: 21, hop: 3, shove: 1.7, g: 0.95, max: 16, top: true, weight: 2, wind: 0 },
    },
    FEATHER: {
      how: 'drift', does: 'flutter', tint: 'emerald',
      gus: { w: 92, h: 18, run: 2.3, acc: 0.075, g: 0.055, max: 0.95, puff: 1.7, top: true, weight: 0.1, wind: 1 },
      edie: { w: 42, h: 12, run: 2.7, acc: 0.09, g: 0.045, max: 0.72, puff: 1.8, top: false, weight: 0.05, wind: 1.25 },
    },
    MOON: {
      how: 'float', does: 'shine', tint: 'crimson',
      gus: { w: 84, h: 84, run: 2.1, acc: 0.06, g: 0, max: 3, top: true, weight: 0, wind: 0.25, tide: 1 },
      edie: { w: 34, h: 34, run: 2.1, acc: 0.07, g: 0, max: 3, top: false, weight: 0, wind: 0.3, tide: 0.18 },
    },
  };

  /* Words may be added by the scene that needs them. */
  G.word = (name, def) => { G.WORDS[name] = def; return def; };
})(globalThis.G = globalThis.G || {});
