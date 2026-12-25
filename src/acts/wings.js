/* wings.js: what they say to each other between the acts, where nobody has paid to hear it.
   There is no audience here, so CALL has nothing to say. */
(function (G) {
  'use strict';
  const { L, R, C } = G.BTN, F = G.STAGE.floor;

  const NAMES = ['MATE', 'LOVE', 'TROUBLE', 'BOSS', 'YOU'];
  const UNSAID = ['HAVE YOU EATEN?', 'NOTHING. JUST RINGING.', 'PUT THE KETTLE ON.', 'YOU’VE STILL GOT MY SCISSORS.', 'IT WASN’T ALL YOUR FAULT.', 'I’D DO IT AGAIN.'];

  /* They come on from the left and go off to the right, where the light is. */
  const wings = (id, at, o) => G.scene(Object.assign({
    id, at, act: 'wings', title: 'The wings', bare: true, cards: false, music: 'wings', set: 'wings',
    build(w, d) {
      d.exit = 0; d.tea = null; w.left = 40; w.right = 930; w.floor(F, [[0, 960]]); w.walls();
      w.edie.place(92, F, 1); w.gus.place(158, F, 1); if (o.set) o.set(w);
    },
    /* closer than the front of the house ever gets */
    near(d) { const w = d.world, m = G.util.clamp((w.edie.cx + w.gus.cx) / 2 + 30, 340, 620); return { k: 1.42, x: d.tea && d.tea.sit ? 536 : m, y: 326 }; },
    draw(view, d, dt) { if (G.artW) G.artW.draw(view, d, dt); },
    glass(view, d) { if (G.artW) G.artW.glass(view, d); },
    after(view, d) { if (G.artW) G.artW.waiting(view, d); view.missCue(d); },
  }, o));
  function* off(d, w, line) {
    d.exit = 0; d.fork(function* () { for (;;) { d.exit++; yield 1; } }); if (line) d.speak('cue', line, { at: { x: 812, y: 214 }, life: 190 }); d.sfx('call-boy');
    d.still(false); yield () => w.edie.cx > 868 && w.gus.cx > 850;
    d.exit = 0; yield* d.black(26);
  }
  /* Two crosses of tape, and then nobody moves till they have said it. If they got there quicker than their own talk, it is let finish. */
  function* stand(d, w, ex, gx, face) {
    d.marks(ex, gx); yield* d.onMarks(); d.marksAt = null; d.still(true); if (face) d.face(face[0], face[1]); yield () => !d.jobs.some(j => j.chat); yield 14;
  }

  wings('w1', 1.9, {
    flat: 'STREET',
    *play(d, w) {
      d.exit = 0; yield 40; d.chat([['edie', 'Nice hat.'], ['gus', 'Same hat.']]);
      yield* stand(d, w, 392, 466, [-1, -1]);
      yield* d.talk([['gus', 'They’ve kept the poster.'], ['edie', 'They’ve kept the damp.'], 20, ['gus', 'The Flying…'], 46]);
      yield* d.talk([['edie', 'Yes?'], ['gus', 'It’ll come.'], 20]);
      d.memo.word = yield* d.secret('gus', { ask: 'What was the big finish?', lead: 'THE FLYING…', list: G.FLYING, foot: 'Don’t tell them.' });
      yield 24; yield* d.talk([['gus', 'Was it good?'], ['edie', 'It would have been.', { mood: 'worry' }], ['gus', 'Sorry I missed it.'], 10]);
      yield* off(d, w, 'Beginners, please.');
    },
  });

  wings('w2', 2.9, {
    flat: 'HOUSE',
    *play(d, w) {
      d.exit = 0; yield 40; d.chat([['gus', 'What have you been doing?'], ['edie', 'The act.'], ['gus', 'On your own?'], ['edie', 'There were pauses.']]);
      yield* stand(d, w, 566, 640, [1, -1]);
      yield* d.talk([['gus', 'Where are you living now?'], ['edie', 'Same place.'], ['gus', 'Same number?'], ['edie', 'Same number.'], 44, ['gus', '…Me too.'], 26]);
      const ask = 'What do you call the person next to you?', note = 'Not the name on the bill. The one you would use on the telephone.';
      d.names.edie = yield* d.confide('gus', { ask, note, list: NAMES, max: 14, label: 'What you call them', by: 'edie' }); yield 12;
      d.names.gus = yield* d.confide('edie', { ask, note, list: NAMES, max: 14, label: 'What you call them', by: 'gus' }); yield 24;
      yield* d.talk([['gus', 'What did you put?'], ['edie', 'Mind your own.', { mood: 'smug' }], 10]);
      yield* off(d, w, 'Beginners, please.');
    },
  });

  wings('interval', 3.9, {
    title: 'The interval', flat: 'SEA', music: 'interval', bench: true,
    *play(d, w) {
      const s = d.tea = { cut: 0.5, held: 'none', roll: 0, ticket: 0, bubble: { edie: 0, gus: 0 }, sit: false, waiting: 0 };
      d.exit = 0; yield 50;
      d.chat([['hatman', 'But why a TAXI?', { at: { x: 826, y: 236 } }], ['landlady', 'Drink your tea.', { at: { x: 826, y: 250 } }]]);
      yield* stand(d, w, 428, 536, [1, -1]); s.sit = true; w.edie.sunk = -7; w.gus.sunk = 17; yield 40;
      s.held = 'sandwich'; yield* d.talk([['edie', 'Where’s the… the…'], ['gus', 'Knife.', { life: 70 }], 14]);

      /* One cuts. The other one chooses. */
      const sheet = d.sheet = { kind: 'sandwich', t: 0, by: 'edie', stage: 'cut', tea: s, pick: 0 }; d.emit('sheet', { sheet: 'sandwich' }); let n = 0;
      yield () => { sheet.t = ++n; if (n > 20) { const v = (d.held('edie', R) ? 1 : 0) - (d.held('edie', L) ? 1 : 0); s.cut = G.util.clamp(s.cut + v * 0.006, 0.14, 0.86); } return n > 40 && d.hit('edie', C); };
      d.sfx('knife'); sheet.stage = 'choose'; sheet.by = 'gus'; n = 0;
      yield () => { sheet.t = ++n; if (d.hit('gus', L)) { sheet.pick = 0; d.emit('flick', {}); } if (d.hit('gus', R)) { sheet.pick = 1; d.emit('flick', {}); } return n > 30 && d.hit('gus', C); };
      const his = sheet.pick ? 1 - s.cut : s.cut; d.memo.half = his > 0.56 ? 'big' : his < 0.44 ? 'small' : 'fair'; sheet.stage = 'eat'; sheet.t = 0; d.sfx('munch'); yield 44; sheet.out = true; yield 16; d.sheet = null; s.held = 'halves';
      if (d.memo.half === 'big') yield* d.talk([['gus', 'I’m bigger.'], 10]); else if (d.memo.half === 'small') yield* d.talk([['edie', 'You’ve left the good half.'], ['gus', 'Have I.'], 10]); else yield* d.talk([['gus', 'You’ve measured that.'], 10]);

      d.sfx('meter', { on: true }); d.memo.meter = true; yield 50;
      yield* d.talk([['edie', 'Is that your meter running?'], ['gus', 'Might be.'], ['edie', 'How much is it?'], ['gus', 'I’ve stopped looking.'], 34]);
      d.sfx('unroll'); for (let i = 0; i < 40; i++) { s.roll = (i + 1) / 40; yield 1; } yield 26;
      yield* d.when('edie', 'What’s that?'); yield* d.talk([['gus', 'Wallpaper.', { mood: 'worry' }], 24]);
      d.sfx('paper'); for (let i = 0; i < 34; i++) { s.ticket = (i + 1) / 34; yield 1; } yield 24;
      yield* d.when('gus', 'What’s that?'); yield* d.talk([['edie', 'Bookmark.', { mood: 'worry' }], ['gus', 'It says “one way”.'], ['edie', 'It’s a short book.'], 90]);

      /* Each of them has something to say. */
      d.glow('edie', 'C'); d.glow('gus', 'C'); const said = { edie: false, gus: false };
      yield () => { for (const who of ['edie', 'gus']) if (!said[who] && d.hit(who, C)) { said[who] = true; d.lit[who] = null; d.sfx('breath', { who }); } for (const who of ['edie', 'gus']) if (said[who]) s.bubble[who] = Math.min(1, s.bubble[who] + 0.05); return said.edie && said.gus && s.bubble.edie >= 1 && s.bubble.gus >= 1; };
      s.bubble.edie = s.bubble.gus = 0; d.emit('beeps', { x: 482, y: 300 }); yield 128;
      yield* d.talk([['edie', 'You first.'], ['gus', 'No. It was nothing.'], 30]);
      const ask = 'Say something. It won’t go through. It’ll wait.', o = { ask, list: UNSAID, max: 60, label: 'Something to say later' };
      d.memo.notes[0] = yield* d.confide('gus', o); yield 12; d.memo.notes[1] = yield* d.confide('edie', o); yield 20;
      s.lamp = true; s.waiting = 1; d.sfx('two-waiting'); for (s.waitT = 0; s.waitT < 130; s.waitT++) yield 1; s.waiting = 0;
      s.sit = false; w.edie.sunk = w.gus.sunk = 0; d.sfx('meter', { on: false }); yield 20;
      yield* off(d, w, 'Second half, please.');
    },
  });

  wings('w4', 4.9, {
    flat: 'SOUP',
    set(w) { for (const p of w.players) p.mute = 1e9; w.gus.collar = true; },
    *play(d, w) {
      d.exit = 0; d.collar = 1; yield 60; yield* d.talk([['edie', 'Your collar’s up.'], ['gus', 'Is it.']]);
      w.gus.still = true; w.gus.face = -1; d.hint('He won’t do it himself.', 'It takes the other one. Go to him, and bow.', 'Edie: stand beside him, and press the key for BOW (S).');
      yield () => { const near = Math.abs(w.edie.cx - w.gus.cx) < 62; d.lit.edie = { key: 'B', note: near ? 'his collar' : 'closer' }; return near && w.edie.bow > 0; };
      d.dim(); d.hint(); w.edie.still = true; d.sfx('cloth'); yield 26; d.collar = 0; yield 40;
      yield* d.talk([['gus', 'Table six.'], ['edie', 'Don’t.'], 16]);
      yield* off(d, w, '…Beginners, please. Sorry. I’d lost my place.');
    },
  });

  wings('w5', 5.9, {
    flat: 'STABLE',
    *play(d, w) {
      const front = d.memo.front || 'edie', back = front === 'edie' ? 'gus' : 'edie'; d.exit = 0; yield 50;
      d.chat([[front, 'You were a good back half.'], [back, 'You were a terrible front.']]);
      yield* stand(d, w, 668, 742, [1, -1]);
      yield* d.talk([['gus', 'What’s on next?'], 20]); w.edie.face = -1; w.edie.mood = 'sad'; w.edie.lookAt = { x: 610, y: 250 }; yield 150;
      yield* d.talk([['gus', '…Oh.'], 40]); w.edie.lookAt = null;
      yield* off(d, w, null);
    },
  });
  G.WINGS = { NAMES, UNSAID };
})(globalThis.G = globalThis.G || {});
