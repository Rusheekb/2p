/* director.js: runs the evening. Scenes are little scripts that wait for the players,
   not films that play at them. Everything here is part of the simulation, so tests can sit through it. */
(function (G) {
  'use strict';
  const { clamp, approach } = G.util;
  const { L, R, J, B, C } = G.BTN;
  const S = G.STAGE;

  /* The running order. Scenes sort themselves by number, so files may load in any order.
     Wings and the interval give their own place with `at`. */
  G.SCENES = [];
  G.scene = def => {
    if (def.at === undefined) def.at = parseFloat(def.id);
    let i = G.SCENES.length; while (i > 0 && G.SCENES[i - 1].at > def.at) i--;
    G.SCENES.splice(i, 0, def); return def;
  };
  G.sceneAt = id => G.SCENES.findIndex(s => s.id === id);

  const COUNT = ['not once', 'once', 'twice', 'three times', 'four times', 'five times', 'six times', 'seven times', 'eight times', 'nine times', 'ten times', 'eleven times', 'twelve times'];
  G.times = n => COUNT[n] || (n < 20 ? 'more than a dozen times' : 'more times than there is room for');

  /* What the evening remembers: the word Gus forgot, whether it has been told, who was the front of the
     camel, what they called the Special, who has been won over, and what is still waiting to be said. */
  const blankMemo = () => ({ word: '', told: false, front: '', special: '', regulars: [], notes: ['', ''], timed: {}, nights: 0, towns: 0 });

  const CHANGE = 74;                  // ticks for one set to fly out and the next to fly in
  const WHIP = 44;                    // and for one to be snatched away sideways, while they run on the spot
  const HINTS = [55 * 60, 95 * 60, 140 * 60], AGAIN = 45 * 60;
  const TIPS = { quick: 'Next time, make them WAIT for it.', perfect: 'Hear that? You made them wait.', late: 'Not THAT long.' };

  class Director {
    constructor(opts) {
      const o = opts || {};
      this.seed = o.seed || 7;
      this.help = Object.assign({ linger: [0, 0], hints: 1 }, o.help);
      this.names = o.names || { edie: '', gus: '' };     // what each player calls the person beside them
      this.memo = Object.assign(blankMemo(), o.memo);
      this.total = o.total || null;
      this.events = []; this.tick = 0;
      this.lines = []; this.jobs = []; this.world = null; this.index = -1;
      this.curtain = 0; this.curtainTo = 0; this.curtainBy = 0.016;
      this.light = { dark: 0, darkTo: 0, foot: 1, footTo: 1, spots: 0, spotsTo: 0, tone: '#0c1626', penny: 0, pennyTo: 0 };
      this.lit = { edie: null, gus: null };              // which key glows for whom
      this.board = 'CALL ME A TAXI';
      this.marksAt = null; this.cued = new Set(); this.hint();          // cued: the cards they have had since the last hint()
      this.change = null; this.sheet = null; this.done = false; this.house = { empty: 0, lean: 0, gone: [], hat: 0 };
      this.pad = [0, 0]; this.was = [0, 0]; this.fade = 0; this.fadeStay = false;
    }
    /* Forget the whole evening and begin again. */
    reset() { this.names = { edie: '', gus: '' }; this.memo = blankMemo(); this.world = null; this.def = null; }
    emit(kind, d) { this.events.push(Object.assign({ kind, tick: this.tick }, d)); }

    /* ---- moving through the evening ---- */
    open(i, straight) {
      const def = G.SCENES[i]; if (!def) { this.done = true; return; }
      const old = this.world, prev = this.def, was = this.set;
      this.index = i; this.def = def;
      const w = this.world = new G.World({ seed: this.seed + i * 101, help: this.help });
      if (old) Object.assign(w.stats, old.stats);
      if (def.young) w.young7(true);
      w.director = this;
      this.set = def.set || was;
      def.build(w, this);
      for (const p of w.players) { if (!p.home) p.home = { x: p.cx, feet: p.feet }; p.safe = { x: p.cx, feet: p.feet }; }
      this.lines = []; this.jobs = []; this.lit = { edie: null, gus: null }; this.marksAt = null; this.hint(); this.sheet = null; this.fadeStay = false;
      this.light.darkTo = def.dark || 0; this.light.footTo = def.foot === undefined ? 1 : def.foot; this.light.spotsTo = 0; this.light.tone = def.tone || '#0c1626'; this.light.pennyTo = def.penny || 0;
      Object.assign(this.house, { lean: 0, empty: def.empty ? 1 : 0, gone: def.empty ? this.memo.regulars.filter(k => k !== def.stays) : [], hat: def.hat || 0 }); this.flood = null; this.voices = {}; this.gag = null; this.flash = null;
      this.board = (typeof def.board === 'function' ? def.board(this) : def.board) || this.board;
      this.emit('scene', { id: def.id, act: def.act, music: def.music });
      if (def.deal) { if (!old || old.edie.card !== def.deal[0] || old.gus.card !== def.deal[1]) this.emit('cards', { edie: def.deal[0], gus: def.deal[1] }); w.edie.card = def.deal[0]; w.gus.card = def.deal[1]; }
      if (def.whip && old && !straight) this.carryOn(old, w);
      if (old && !straight && prev && prev.act === def.act && !def.cut) this.change = { t: 0, len: def.whip ? WHIP : CHANGE, whip: !!def.whip, from: old, set: was, last: { edie: [old.edie.cx, old.edie.feet], gus: [old.gus.cx, old.gus.feet] }, sameSet: was === this.set };
      else { this.change = null; this.light.dark = this.light.darkTo; this.light.penny = this.light.pennyTo; }
      this.job = this.start(def.play(this, w));
    }
    /* In the middle of a ride nobody lets go: a word that is still wanted in the next picture is still held. */
    carryOn(old, w) {
      const E = w.edie, U = w.gus, up = Math.abs(E.feet - U.y) < 6 && Math.abs(E.cx - U.cx) < 20;
      for (const p of w.players) {
        const o = old[p.id], q = p.mate, c = o.call; p.key = o.key; p.vx = old.gus.shape === 'TAXI' ? old.gus.vx : 0;
        if (c && c.state === 'on' && c.word === p.card && !q.shape && q.become(p.card)) { p.call = { word: p.card, t: 99, state: 'on', on: c.on, quiet: 0 }; q.age = 99; }
        else p.key = false;                                // but one that is not has to be said again
      }
      if (up) { E.y = U.y - E.h; E.ground = U; E.vx = 0; }        // she was on his hat, so she still is
    }
    next() { this.open(this.index + 1); }
    retry() { this.open(this.index, true); this.curtain = 1; this.curtainTo = 1; }

    /* ---- the script runner ---- */
    start(gen) { return { gen, wait: null, value: undefined, done: false }; }
    run(j) {
      if (j.done) return;
      if (typeof j.wait === 'number') { if (--j.wait > 0) return; j.wait = null; }
      else if (j.wait) { const v = j.wait(); if (!v) return; j.value = v; j.wait = null; }
      for (let i = 0; i < 200; i++) {
        const r = j.gen.next(j.value); j.value = undefined;
        if (r.done) { j.done = true; j.out = r.value; return; }
        const v = r.value;
        if (v === undefined || v === null) return;
        if (typeof v === 'number') { if (v <= 0) continue; j.wait = v; return; }
        const got = v(); if (got) { j.value = got; continue; }
        j.wait = v; return;
      }
      throw new Error('scene ' + this.def.id + ' never waits');
    }
    /* Something that goes on in the background: chatter, a cat, a clock. */
    fork(gen) { const j = this.start(typeof gen === 'function' ? gen() : gen); this.jobs.push(j); return j; }

    step(a, b) {
      this.tick++; this.events.length = 0;
      this.was = this.pad; this.pad = [a, b];
      const l = this.light;
      this.curtain = approach(this.curtain, this.curtainTo, this.curtainBy);
      l.dark = approach(l.dark, l.darkTo, 0.02); l.foot = approach(l.foot, l.footTo, 0.03); l.spots = approach(l.spots, l.spotsTo, 0.05); l.penny = approach(l.penny, l.pennyTo, 0.008);
      if (this.fade > 0 && !this.fadeStay) this.fade = Math.max(0, this.fade - 0.022);
      if (this.frozen > 0) { this.frozen--; return; }
      if (this.change) { if (++this.change.t >= this.change.len) this.change = null; return; }
      if (!this.job) return;
      const job = this.job;
      this.run(job);
      if (this.job !== job) return;                       // the script opened another scene
      for (const j of this.jobs) this.run(j);
      this.jobs = this.jobs.filter(j => !j.done);
      const w = this.world;
      w.step(a, b);
      for (const e of w.events) {
        this.events.push(e); if (this.def.heard) this.def.heard(this, e);
        if (e.kind === 'fall' && !this.memo.bows) this.teachBow(e.who === 'edie' ? 'gus' : 'edie');
        if (e.kind === 'beeps' && !this.memo.signed && G.Sign) { this.memo.signed = true; w.add(new G.Sign({ x: 480, y: 150, text: 'ONE AT A TIME, PLEASE', stay: 230 })); }
      }
      for (const n of this.lines) n.t++;
      this.lines = this.lines.filter(n => n.t < n.life);
      if (this.flash && ++this.flash.t > this.flash.life) this.flash = null;
      this.prompter();
      if (job.done) this.next();
    }
    hit(who, btn) { const s = who === 'edie' ? 0 : 1; return !!(this.pad[s] & btn) && !(this.was[s] & btn); }
    held(who, btn) { return !!(this.pad[who === 'edie' ? 0 : 1] & btn); }

    /* ---- words for scripts ---- */
    until(f, limit) { let n = 0; return () => f() || (limit && ++n > limit ? 'late' : false); }

    /* Say something out loud. It takes as long as it takes to read. */
    speak(who, text, o) {
      o = o || {};
      const life = o.life || Math.round(58 + text.length * 2.7);
      this.lines = this.lines.filter(n => n.who !== who);
      const n = { who, text, t: 0, life, mood: o.mood || 'plain', at: o.at || null, big: !!o.big, up: o.up || 0, side: o.side || 0, dots: text === '…' };
      this.lines.push(n);
      this.emit('line', { who, text, mood: n.mood });
      const p = this.world[who]; if (p && o.mood) p.mood = o.mood; else if (p) p.mood = 'plain';
      return n;
    }
    /* Somebody in the House. The regulars speak from the front row; the Tall Hat starts further back. */
    heckle(who, text, o) {
      const i = this.memo.regulars.indexOf(who), at = i >= 0 ? { x: 268 + i * 106, y: who === 'hatman' ? 474 : 492 } : { x: 716, y: 462 };
      return this.speak(who, text, Object.assign({ at }, o));
    }
    /* The same, and wait for it. */
    *voice(who, text, o) { const n = this.heckle(who, text, o); yield Math.round(n.life * 0.92); }
    *say(who, text, o) { const n = this.speak(who, text, o); yield Math.max(8, Math.round(n.life * (o && o.over ? 0.55 : 0.92))); if (this.world[who] && (!o || !o.keep)) this.world[who].mood = 'plain'; }
    /* A run of lines, back and forth: talk([['edie', 'Nice hat.'], ['gus', 'Same hat.', { mood: 'glad' }]]) */
    *talk(list) { for (const x of list) { if (typeof x === 'number') yield x; else if (typeof x === 'function') x(this); else yield* this.say(...x); } }
    /* A line that waits for the player who says it: when they press CALL, and not before. */
    *when(who, text, o) { this.glow(who, 'C'); yield () => this.hit(who, C); this.lit[who] = null; yield* this.say(who, text, o); }
    /* The same as talk, but over the top of play. */
    chat(list) { const me = this; for (const q of this.jobs) if (q.chat) q.done = true; this.jobs = this.jobs.filter(j => !j.chat); const j = this.fork(function* () { yield* me.talk(list); }); j.chat = true; return j; }
    /* Quiet, please: whatever was being said, stop. */
    hush() { this.lines = []; for (const j of this.jobs) if (j.chat) j.done = true; this.jobs = this.jobs.filter(j => !j.chat); }

    cards(e, g) { for (const p of this.world.players) if (!p.call) p.key = false; this.world.edie.card = e || null; this.world.gus.card = g || null; this.emit('cards', { edie: e, gus: g }); }
    glow(who, key, note) { this.lit[who] = key ? { key, note: note || '' } : null; }
    dim() { this.lit = { edie: null, gus: null }; }
    still(on) { for (const p of this.world.players) p.still = !!on; }
    *walk(who, x, o) {
      const p = this.world[who]; let n = 0;
      p.steer = q => { const d = x - q.cx; return Math.abs(d) < (q.id === 'gus' ? 5 : 6) ? 0 : d > 0 ? R : L; };
      yield () => !p.away && ((Math.abs(p.cx - x) < 8 && Math.abs(p.vx) < 0.8) || ++n > 420);
      p.steer = null; if (Math.abs(p.cx - x) >= 8) p.x = x - p.w / 2;          // the scene is waiting: he is there now, whatever was in the way
      if (o && o.face) p.face = o.face;
    }
    face(e, g) { if (e) this.world.edie.face = e; if (g) this.world.gus.face = g; }
    /* `after` is a number of ticks, or the line they are laughing at: then they let it finish. */
    laugh(size, after) {
      const n = typeof after === 'string' ? G.beat(after) + G.CYMBAL : after || 0, go = () => this.emit('laugh', { size: size || 0.5 });
      if (n) this.fork(function* () { yield n; go(); }); else go();
    }
    clap(size) { this.emit('clap', { size: size || 0.5 }); }
    freeze(n) { this.frozen = n; }
    /* Tell the band to play something else, or the same thing harder: band('sea', { level: 0.4 }). */
    band(name, o) { this.emit('music', Object.assign({ name }, o)); }
    /* A named sound, for the effects man. */
    sfx(name, o) { this.emit('sfx', Object.assign({ name }, o)); }

    /* ---- help, when it is needed ----
       hint('nudge', 'more', 'everything'): Miss Cue shows one card at a time, if nothing has moved on.
       Her card stands in front of the stage, so it comes down again once there has been time to read it.
       The last one comes back every so often.
       A new set of cards starts the clock again, and so does the same set given twice. A set that comes back after another one does not:
       two people who go round in circles are the ones who need the help. hint() with nothing forgets them all. */
    hint(...cards) {
      const key = cards.join('|'), round = cards.length > 0 && key !== this.cueKey && this.cued.has(key);
      this.cue = cards.length ? cards : null; this.cueKey = key; if (cards.length) this.cued.add(key); else this.cued.clear();
      if (!round) this.cueT = this.cueLevel = this.cueFor = this.cueNext = this.cueBack = 0;
    }
    prompter() {
      if (!this.cue) return;
      this.cueT += this.help.hints * (this.def.brisk || 1); if (this.cueFor > 0) this.cueFor--;
      const n = this.cueT > HINTS[2] ? 3 : this.cueT > HINTS[1] ? 2 : this.cueT > HINTS[0] ? 1 : 0;
      if (n <= this.cueLevel && !(n === 3 && this.cueT > this.cueNext)) return;
      const text = this.cueSays = this.cue[Math.min(n, this.cue.length) - 1]; this.cueLevel = n; this.cueNext = this.cueT + AGAIN; this.cueFor = 180 + 4 * text.length; if (text) this.emit('cue', { level: n });
      /* The whole answer has been up twice, and it did not help. There is a door. */
      if (n === 3 && ++this.cueBack === 3 && this.def.act && !this.def.bare) this.pop(`Not tonight? ${this.door()}. You can skip this one. Nobody will mention it.`, 420);
    }
    door() { return G.input ? G.input.door() : 'Press ESC'; }
    /* A card that comes up at once, says one thing, and goes. */
    pop(text, life) { this.flash = { text, t: 0, life: life || 200 }; this.emit('cue', { level: 1 }); }
    get cueText() { if (this.flash) return this.flash.text; return this.cue && this.cueFor > 0 ? this.cueSays : ''; }
    /* A first card may be blank: she has seen it, and says nothing yet. Whoever asks gets the next one. */
    ask() { let n = Math.min(this.cueLevel, 2); while (n < 2 && this.cue && this.cue[n] === '') n++; this.cueNext = 0; this.cueT = Math.max(this.cueT, HINTS[n] + 1); }

    /* The first time anybody falls: a bow covers for them. The one below waits long enough for it to be read. */
    teachBow(who) {
      const w = this.world, p = w[who], q = p.mate; if (p.away || !this.help.hints) return;
      this.memo.bows = true; this.pop('BOW. They’ll think you meant it.', 230); q.away = 230; w.cover = 230;
      const was = this.lit[who]; this.glow(who, 'B', 'bow'); const mine = this.lit[who], me = this;
      this.fork(function* () { yield () => !q.away; if (me.lit[who] === mine) me.lit[who] = was; me.flash = null; w.cover = 0; });
    }

    /* ---- marks ---- */
    marks(ex, gx, ey, gy) { this.marksAt = { edie: { x: ex, y: ey || S.floor }, gus: { x: gx, y: gy || S.floor }, t: 0 }; }
    ready(who) { const p = this.world[who], m = this.marksAt[who]; return !p.away && !p.shape && p.ground && Math.abs(p.cx - m.x) < 20 && Math.abs(p.feet - m.y) < 5; }
    /* Whoever is walking up to a cross is looking at the cross, and not at the hole behind it. */
    *onMarks() {
      let n = 0;
      yield () => { for (const p of this.world.players) this.rail(p); if (this.ready('edie') && this.ready('gus') && !this.world.edie.call && !this.world.gus.call) n++; else n = 0; return n > 14; };
    }

    rail(p) {
      const m = this.marksAt[p.id], x = p.vx < 0 ? p.x + 4 : p.x + p.w - 4; if (!p.ground || p.shape || Math.abs(p.feet - m.y) > 5 || Math.abs(p.cx - m.x) > 70 || p.vx * (p.cx - m.x) <= 0) return;
      if (!this.world.solids.some(s => s.on && Math.abs(s.y - p.feet) < 5 && s.x <= x && s.x + s.w >= x)) { p.x -= p.vx; p.vx = 0; }
    }

    /* Miss Cue on the art of it. She says each of these once, and only after it has happened. */
    timing(how) { const seen = this.memo.tips || (this.memo.tips = {}); if (seen[how] || !this.help.hints) return; seen[how] = true; this.pop(TIPS[how], 190); }

    /* ---- the joke at the end ----
       One line each. The second player decides how long to wait. */
    *closing(name) {
      const g = G.GAGS[name], w = this.world, a = g.a, b = a === 'edie' ? 'gus' : 'edie';
      const mk = this.marksAt, N = { edie: 'Edie', gus: 'Gus' };
      this.hint('Two crosses of old tape.', 'That’s where the joke goes.', 'Each of you: walk to your own cross, let go of everything, and stand still.');
      yield* this.onMarks();
      this.still(true); this.jobs = []; this.hush();
      for (const p of w.players) { p.bow = 0; p.mood = 'plain'; p.guise = null; }
      w.edie.face = mk.edie.x < mk.gus.x ? 1 : -1; w.gus.face = -w.edie.face;
      const dark0 = this.light.darkTo; this.light.spotsTo = 1; this.light.darkTo = Math.max(0.62, dark0); this.light.footTo = 0.35;
      this.gag = { name, a, b, state: 'wait', t: 0 };
      this.emit('drumroll', {}); yield 26;
      for (;;) {
        this.glow(a, 'C'); this.gag.state = 'first'; this.hint('It’s an old joke. It comes in two halves.', `${N[a]} has the first half.`, `${N[a]}: press CALL.`);
        yield () => this.hit(a, C) || this.hit(b, C);
        if (this.hit(b, C) && !this.hit(a, C)) { this.emit('ahem', { who: b }); this.speak(a, 'Me first.', { life: 70 }); yield 20; continue; }
        if (this.hit(a, C) && this.hit(b, C)) { yield* this.oops(); continue; }
        this.dim();
        w[b].guise = g.one; w[b].guiseT = this.tick; this.speak(a, g.first, { life: 900, big: true, up: 40 }); this.emit('turn', { who: b, word: g.one, gag: true });
        let t = 0, clash = false;
        yield () => { t++; if (t < 30 && this.hit(b, C)) clash = true; return clash || t >= 30; };
        if (clash) { w[b].guise = null; yield* this.oops(); continue; }
        this.glow(b, 'C'); this.gag.state = 'second'; this.hint('They’re waiting.', `${N[b]} has the other half.`, `${N[b]}: press CALL.`);
        yield () => { t++; this.gag.t = t; this.house.lean = clamp((t - 30) / 80, 0, 1) * clamp(1 - (t - 230) / 120, 0.15, 1); if (t === 300) this.emit('cough', {}); if (t === 560) this.speak(a, 'It’s you.', { life: 90 }); return this.hit(b, C); };
        this.dim(); this.hint();
        const size = t < 62 ? 0.4 : t < 215 ? 1 : 0.5, how = t < 62 ? 'quick' : t < 215 ? 'perfect' : 'late';
        this.lines = this.lines.filter(n => n.who !== a);
        w[a].guise = g.two; w[a].guiseT = this.tick; this.speak(b, g.second, { life: Math.min(150, 60 + g.second.length * 2.4), big: true, up: 16 }); this.emit('turn', { who: a, word: g.two, gag: true });
        this.gag.state = 'done'; this.gag.t = 0; this.house.lean = 0;
        w.stats.gags++; if (how === 'perfect') w.stats.perfect++; this.memo.timed[name] = how;
        const long = g.long || 138, drum = g.quiet ? 10 : G.beat(g.second);
        for (let i = 1; i < long; i++) {
          this.gag.t = i;
          if (i === drum) { if (!g.quiet) this.emit('rimshot', {}); this.emit('gag', { name, how, at: i }); }
          if (i === drum + G.CYMBAL && !g.quiet) { this.laugh(size); if (size === 1) this.clap(0.8); }
          if (i === drum + G.CYMBAL + 26 && !g.quiet) this.timing(how);
          if (g.cues) for (const [at, sound, who] of g.cues) if (at === i) this.sfx(sound, { who });
          yield 1;
        }
        break;
      }
      for (const p of w.players) p.guise = null;
      if (g.past) { const x = w.edie.cx; w.edie.place(w.gus.cx, w.edie.feet, w.edie.face); w.gus.place(x, w.gus.feet, w.gus.face); }
      this.gag = null; this.hush(); this.light.spotsTo = 0; this.light.darkTo = dark0; this.light.footTo = this.def.foot === undefined ? 1 : this.def.foot;
      this.marksAt = null; this.still(false); yield 8;
    }
    *oops() {
      const w = this.world; this.dim(); w.stats.beeps++;
      this.emit('beeps', { x: (w.edie.cx + w.gus.cx) / 2, y: S.floor - 90 }); this.laugh(0.3, 34);
      yield 70;
    }

    /* ---- curtains and cards ---- */
    /* Down to black. The next scene comes up out of it. */
    *black(n) { this.fadeStay = true; while (this.fade < 1) { this.fade = Math.min(1, this.fade + 1 / (n || 40)); yield 1; } }
    *curtainUp(fast) { this.curtainTo = 1; this.curtainBy = fast ? 0.03 : 0.014; this.emit('curtain', { up: true }); yield () => this.curtain > 0.7; }
    *curtainDown(fast) { this.curtainTo = 0; this.curtainBy = fast ? 0.035 : 0.018; this.emit('curtain', { up: false }); yield () => this.curtain < 0.01; yield 12; }
    /* A programme card on the front of the curtain. */
    *card(kind, data, min) {
      this.sheet = Object.assign({ kind, t: 0 }, data); this.emit('sheet', { sheet: kind }); let n = 0;
      yield () => { this.sheet.t = ++n; return n > (min || 90) && (this.hit('edie', C) || this.hit('gus', C) || this.hit('edie', J) || this.hit('gus', J) || n > 1500); };
      this.sheet.out = true; yield 16; this.sheet = null;
    }
    /* The number on the bill: curtain shut, card up, curtain open. */
    /* Nobody wanders off behind the curtain while the others are reading. */
    *number(no, title, sub) { const p = this.world.players, was = p.map(q => q.still); this.still(true); this.curtain = 0; this.curtainTo = 0; yield* this.card('number', { no, title, sub }, 70); yield* this.curtainUp(); p.forEach((q, i) => { q.still = was[i]; }); }

    /* What a card says. Two of them are not what they seem. */
    printed(word) {
      const m = this.memo;
      if (word === 'FLYING') { const it = m.word || 'PUDDING', n = m.told ? it.length : Math.floor((m.peel || 0) * it.length); return 'THE FLYING ' + it.slice(0, n) + '▇'.repeat(n ? it.length - n : 5); }
      if (word === 'SPECIAL') return m.special || 'THE SPECIAL';
      return word;
    }
    /* One of them shuts their eyes and the other one chooses. Answers with the choice. */
    *shutEyes(shut, o) {
      const who = shut === 'gus' ? 'edie' : 'gus', s = this.sheet = Object.assign({ kind: 'eyes', t: 0, shut, by: who, stage: 'shut', at: 0 }, o); this.emit('sheet', { sheet: 'eyes' });
      let n = 0; yield () => { s.t = ++n; return n > 30 && this.hit(who, C); }; s.t = 0; return who;
    }
    *secret(shut, o) {
      const who = yield* this.shutEyes(shut, o), s = this.sheet; let n = 0;
      s.stage = 'pick'; this.emit('sheet', { sheet: 'eyes' });
      yield () => { s.t = ++n; for (const [k, by] of [[L, -1], [R, 1]]) if (this.hit(who, k)) { s.at = (s.at + by + s.list.length) % s.list.length; this.emit('flick', {}); } return n > 30 && this.hit(who, C); };
      const got = s.list[s.at]; s.out = true; this.emit('chosen', { who }); yield 16; this.sheet = null; return got;
    }
    /* The same, but they write it down. */
    *confide(shut, o) {
      const who = yield* this.shutEyes(shut), s = this.sheet; s.stage = 'write';
      const got = yield* this.write(Object.assign({ shut }, o)); this.sheet = null; this.emit('chosen', { who }); yield 16; return got;
    }
    /* Ask for a few words of writing. With nobody at a page to type them, the first suggestion will do. */
    *write(o) {
      let got = null; const ui = this.game && this.game.ui;
      if (ui) ui.write(Object.assign({}, o, { done: v => { got = v; } })); else got = (o.list && o.list[0]) || '…';
      yield () => got !== null; return got;
    }

    regular(kind) { if (!this.memo.regulars.includes(kind)) this.memo.regulars.push(kind); this.emit('regular', { regular: kind }); }
    snapshot() { return { scene: this.def && this.def.id, names: this.names, memo: this.memo, stats: this.world && JSON.parse(JSON.stringify(this.world.stats)) }; }
    restore(d) {
      if (!d) return -1;
      if (d.names) this.names = Object.assign({ edie: '', gus: '' }, d.names);
      if (d.memo) Object.assign(this.memo, d.memo);
      const i = G.sceneAt(d.scene);
      if (i >= 0 && d.stats) { this.world = new G.World({ help: this.help }); for (const k in this.world.stats) if (d.stats[k] !== undefined) this.world.stats[k] = d.stats[k]; for (const k of ['gags', 'perfect']) if (d.stats[k]) this.world.stats[k] = d.stats[k]; }
      return i;
    }
  }

  G.Director = Director;
  G.CHANGE = CHANGE;
})(globalThis.G = globalThis.G || {});
