/* act0.js: two telephones in the dark, and the first mistake of the evening. */
(function (G) {
  'use strict';
  const { L, R, C } = G.BTN, { approach } = G.util;
  const WHO = ['edie', 'gus'];
  const STORY = [
    'Gus Bolster was ringing the theatre to say no.',
    'Edie Tuck was ringing the theatre to ask if he’d said yes.',
    'Neither of them got through.',
    'So they both turned up.',
  ];
  /* Where the telephones stand. The end of the evening comes back to them. */
  G.PHONES = { edie: { x: 232, y: 366 }, gus: { x: 728, y: 366 } };

  G.scene({
    id: '0', act: 0, title: 'Engaged', bare: true, cards: false, save: false, music: null,
    build(w) {
      w.floor(424, [[96, 864]]);
      w.edie.place(232, 424, 1); w.gus.place(728, 424, -1);
      for (const p of w.players) { p.still = true; p.unseen = true; }
    },
    *play(d) {
      const s = d.title = { up: { edie: 0, gus: 0 }, ask: 1, cross: -1, line: '', lineT: 0, pick: null, t: 0 }, off = { edie: false, gus: false };
      d.fork(function* () { for (;;) { s.t++; s.lineT++; for (const who of WHO) s.up[who] = approach(s.up[who], off[who] ? 1 : 0, 0.07); s.ask = approach(s.ask, s.cross >= 0 ? 0 : 1, 0.05); yield 1; } });

      /* Which of you is the funny one? */
      yield () => {
        for (const who of WHO) if (d.hit(who, C)) {
          if (!off[who]) { off[who] = true; d.sfx('receiver', { who }); }
          const q = G.PHONES[who]; d.speak(who, 'Me.', { at: { x: q.x + (who === 'edie' ? 34 : -34), y: q.y - 84 }, life: 80, big: true });
        }
        return off.edie && off.gus;
      };
      yield 40;
      d.sfx('dialling');
      for (s.cross = 0; s.cross < 1; s.cross += 1 / 64) yield 1;
      s.cross = 1; d.emit('beeps', { x: 480, y: 320 }); yield 116;
      d.sfx('engaged', { on: true });

      /* Somebody has been here before. */
      const g = d.game, kept = g && g.saved && g.saved.evening, at = kept ? G.sceneAt(kept.scene) : -1;
      if (at > 1) {
        s.pick = { at: 0, from: g.whereabouts(at) }; let n = 0;
        yield () => { n++; for (const who of WHO) { if (d.hit(who, L)) { s.pick.at = 0; d.emit('flick', {}); } if (d.hit(who, R)) { s.pick.at = 1; d.emit('flick', {}); } } return n > 20 && WHO.some(who => d.hit(who, C)); };
        d.sfx('engaged', { on: false });
        if (s.pick.at === 0) { g.resume(); yield () => false; }
        s.pick = null; g.fresh(); yield () => false;
      }

      for (const text of STORY) {
        s.line = text; s.lineT = 0; let n = 0; const life = 84 + text.length * 2.7;
        yield () => ++n > life || (n > 40 && WHO.some(who => d.hit(who, C)));
        s.line = ''; yield 12;
      }
      d.sfx('engaged', { on: false }); off.edie = off.gus = false; d.sfx('hangup');
      yield* d.black(34);
    },
    draw(view, d, dt) { if (G.art0) G.art0.title(view, d, dt); },
  });
})(globalThis.G = globalThis.G || {});
