/* main.js: opens the house, keeps time, and remembers where you had got to. */
(function (G) {
  'use strict';
  const KEY = 'call-me-a-taxi/1', TICK = 1000 / 60;
  if (!G.audio) G.audio = new Proxy({}, { get: () => () => {} });      // the band has not turned up
  const quiet = globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const copy = o => JSON.parse(JSON.stringify(o));
  const usual = () => ({ v: 1, far: 0, evening: null, keys: null, set: { vol: { all: 0.9, music: 0.7, sfx: 0.85, voice: 0.85 }, text: 1, calm: !!quiet, hints: 1, linger: [0, 0] } });

  class Game {
    constructor() {
      this.canvas = document.getElementById('stage'); this.view = new G.View(this.canvas);
      this.saved = this.load(); this.d = new G.Director({ help: {} }); this.d.game = this; this.paused = false; this.acc = 0; this.then = 0;
      G.input.load(this.saved.keys); G.input.attach(window);
      this.ui = new G.UI(this); this.apply();
      G.input.listeners.push((kind, e) => this.heard(kind, e));
      window.addEventListener('keydown', e => { if (!this.ui.writing || this.ui.open) this.ui.key(e, true); }); window.addEventListener('keyup', e => this.ui.key(e, false));
      this.canvas.addEventListener('pointerdown', () => { G.audio.start(); this.canvas.focus(); });
      this.wide = innerWidth; window.addEventListener('resize', () => { if (Math.abs(innerWidth - this.wide) > 80) { this.wide = innerWidth; this.pace = null; this.view.fine = 1; } this.size(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { G.audio.pause(true); } else { this.then = 0; G.audio.pause(this.paused); } });
      if (globalThis.ResizeObserver) new ResizeObserver(() => this.size()).observe(document.getElementById('house'));        // the touch buttons take some of the room
      this.size();
    }
    load() { let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* no storage: play on without */ } const u = usual(); if (!s || s.v !== 1) return u; s.set = Object.assign(u.set, s.set); s.set.vol = Object.assign(usual().set.vol, s.set.vol); return Object.assign(u, s); }
    save() { this.saved.keys = G.input.save(); try { localStorage.setItem(KEY, JSON.stringify(this.saved)); } catch (e) { /* no storage */ } }
    apply() { const s = this.saved.set; this.view.textScale = s.text; this.view.calm = s.calm; this.d.help.hints = s.hints; this.d.help.linger = s.linger; if (this.d.world) this.d.world.help.linger = s.linger; for (const k in s.vol) G.audio.setVolume(k, s.vol[k]); document.body.classList.toggle('calm', s.calm); }
    size() { const box = document.getElementById('house'), r = box.getBoundingClientRect(); this.view.size(r.width, r.height, window.devicePixelRatio || 1); }

    /* The bill, as the menus show it. */
    acts() { const out = []; G.SCENES.forEach((s, i) => { if (s.act !== undefined && s.act !== null && s.bill && !out.some(a => a.act === s.act)) out.push({ act: s.act, first: i, title: s.bill.title, sub: s.bill.sub }); }); return out; }
    actName(n) { const a = this.acts().find(x => x.act === n); return a ? a.title : ''; }
    /* Where a scene is, in words: "from “Rooms to Let”". */
    whereabouts(i) { const def = G.SCENES[i], a = def && (this.actName(def.act) || def.title); return a ? 'from “' + a + '”' : 'from where you were'; }
    resume() { const e = this.saved.evening, i = e ? G.sceneAt(e.scene) : -1; if (i < 1) { this.fresh(); return; } this.d.reset(); this.d.restore(e); this.d.keep = this.d.world; this.go(i); }

    begin(i) { this.ui.unwrite(); this.view.reset(); this.d.done = false; this.d.world = this.d.keep || null; this.d.def = null; this.d.open(i, true); this.lastAct = null; this.arrived(); }
    /* Start at any scene. An act begins with its card; anywhere else, the curtain goes up when the scenery is ready. */
    go(i) { const def = G.SCENES[i], d = this.d, own = !!(def.bill || def.bare); d.curtain = 0; d.curtainTo = own ? 0 : 1; d.sheet = null; d.fade = 0; this.begin(i); this.hold = !def.bill && i > 0; }
    retry() { this.ui.unwrite(); this.view.reset(); this.d.retry(); this.apply(); }
    skip() { const d = this.d; this.ui.unwrite(); d.memo.skipped = (d.memo.skipped || 0) + 1; d.curtain = 1; d.curtainTo = 1; d.sheet = null; d.next(); if (d.done) this.over(); else this.arrived(); }
    /* The house is dark. The next pair starts with nothing remembered but the settings. */
    over() { this.saved.evening = null; this.d = new G.Director({ help: this.d.help }); this.d.game = this; this.save(); this.go(0); }
    fresh() { this.saved.evening = null; this.d = new G.Director({ help: this.d.help }); this.d.game = this; this.save(); this.go(1); }

    heard(kind, e) {
      if (kind === 'key') {
        G.audio.start(); const ui = this.ui, free = !ui.open && !ui.writing && e.seat < 0; if (e.code === 'Escape' || e.code === 'KeyP' && free) { ui.toggle(); return true; } if (e.code === 'KeyH' && free) { this.d.ask(); return true; }
        if (ui.writing && !ui.open && !ui.pen) return ui.early(e);
        if (ui.writing && !ui.open && (e.key.trim().length === 1 || !document.getElementById('write').contains(document.activeElement))) ui.writing.focus(); return ui.open || ui.writing ? 'page' : false; }          // a letter is for the box, wherever the light is
      if (kind === 'start') { this.ui.toggle(); return true; }
      /* On the card for writing: not the pad of whoever has their eyes shut, and nobody's once there is something on it. */
      if (kind === 'pad') { const ui = this.ui; G.audio.start(); if (ui.open || ui.writing && !ui.typed && !(ui.shut && ui.shut === ['edie', 'gus'][e.seat])) ui.pad(e.m, e.up); }
      if (kind === 'padjoin' && this.d.index > 0) this.d.pop(G.input.pads.includes(null) ? `${e.seat ? 'Gus' : 'Edie'} has the gamepad. All the keys are ${e.seat ? 'Edie' : 'Gus'}’s now.` : 'One each. Mind the wires.', 240);
      if (kind === 'padlost' && !this.ui.open) this.ui.toggle(true);
      return false;
    }
    pause(on) { this.paused = on; G.audio.pause(on); if (!on) this.then = 0; }

    /* While a card is up, draw what the act will need, a picture at a time. */
    warm() {
      const d = this.d, act = d.def && d.def.act; this.todo = []; if (act === undefined || this.warmed === act + '/' + G.ink.scale) return; this.warmed = act + '/' + G.ink.scale; G.ink.tidy();
      const spare = document.createElement('canvas'); spare.width = spare.height = 4; const names = new Map();
      G.SCENES.forEach(def => {
        if (def.act !== act) return;
        const l = G.ink.wanted(() => {
          const v = Object.create(this.view); v.c = spare.getContext('2d'); v.fx = []; v.K = 0.001; v.pup = { edie: new G.people.Puppet('edie'), gus: new G.people.Puppet('gus') };
          const w = new G.World({ seed: 3 }), k = Object.assign(Object.create(Object.getPrototypeOf(d)), d, { world: w, events: [], emit() {}, def, set: def.set || d.set, change: null, lines: [], jobs: [], cued: new Set(), memo: copy(d.memo), house: copy(d.house), tele: null, sheet: null, lit: { edie: null, gus: null }, curtain: 1 });          // copies: a rehearsal changes nothing in the real evening
          w.director = k; if (def.young) w.young7(true); def.build(w, k); for (const s of w.solids) if (s.glow) s.lit = 9; w.step(0, 0);
          v.d = k; v.world = w; try { v.draw(k, 1, 1); if (G.rehearse) for (const m of String(def.play).matchAll(/closing\('(\w+)'/g)) G.rehearse(v.c, m[1]); } catch (e) { /* made on the night instead */ }
          const said = String(def.play); for (const word in G.WORDS) if (w.edie.card === word || w.gus.card === word || (def.words || []).includes(word) || said.includes(`'${word}'`)) for (const p of w.players) G.portrait(v.c, word, p.id, 0, 0, 1, 0);
        });
        for (const [n, m] of l) names.set(n, m);
      });
      this.todo = [...names];
    }
    bake() { const t0 = performance.now(); while (this.todo && this.todo.length && performance.now() - t0 < 9) { const [n, m] = this.todo.shift(); try { G.ink.keep(n, m); } catch (e) { /* later, then */ } } }

    /* Inside a frame on another page, no key arrives until somebody has clicked. */
    heed() {
      const deaf = !document.hasFocus() && !this.paused && !document.body.classList.contains('touching') && G.input.pads.some(p => p === null);
      this.deaf = deaf ? (this.deaf || 0) + 1 : 0; const p = document.getElementById('knock'), hide = this.deaf < 30; if (p.hidden !== hide) p.hidden = hide;
    }

    /* If this machine cannot keep up, draw fewer dots. If that does not help, it was not the dots, and they come back. */
    keepUp(gap) {
      const p = this.pace || (this.pace = { n: 0, sum: 0, wait: 90, was: 0 }), v = this.view; if (p.done) return;
      if (p.wait > 0) { p.wait--; return; }
      p.sum += gap; if (++p.n < 90) return;
      const mean = p.sum / p.n; p.n = p.sum = 0;
      if (p.was && mean > p.was * 0.88) { v.fine = p.fine; p.done = true; this.size(); return; }
      p.was = 0; if (mean < 25 || v.fine < 0.5) return;
      p.was = mean; p.fine = v.fine; v.fine *= 0.75; p.wait = 20; this.size();
    }

    frame(now) {
      requestAnimationFrame(t => this.frame(t));
      if (!this.then) this.then = now; const gap = Math.min(now - this.then, 100); this.then = now;
      G.audio.pump(); if (document.hidden) return; this.heed();
      const d = this.d, v = this.view; v.busy = !!(this.todo && this.todo.length);
      if (v.busy) this.bake();
      if (this.hold && !v.busy) this.hold = false;
      if (!this.paused && !this.ui.writing && !this.hold) {
        this.acc += gap; let n = 0;
        while (this.acc >= TICK && n < 5) { this.acc -= TICK; n++; this.tick(); }
        if (n === 5) this.acc = 0;
      } else { this.acc = 0; G.input.readPads(false); }
      if (!v.busy && !this.hold) this.keepUp(gap);
      if (this.hold && d.def.bare) v.blank(); else v.draw(d, this.paused ? 1 : this.acc / TICK, this.paused ? 0 : gap / TICK);
    }
    tick() {
      const d = this.d; this.view.before(d); const was = d.index; const [a, b] = G.input.read(d.world);
      const hold = this.view.busy && d.sheet ? G.BTN.C | G.BTN.J : 0;          // not until the scenery is up
      d.step(a & ~hold, b & ~hold); this.view.after(d); if (G.foley) G.foley(d.events, d.world, d);
      if (d.index !== was) this.arrived();
      if (d.done) this.over();
    }
    arrived() {
      const d = this.d, i = d.index; this.apply(); if (!(this.view.d && this.view.d.def && d.def.act === this.lastAct)) { this.lastAct = d.def.act; this.warm(); }
      if (d.def.last) { this.saved.far = Math.max(this.saved.far || 0, i); this.saved.evening = null; this.save(); }      // it is over: next time, from the top
      if (d.def.save === false) return;
      this.saved.far = Math.max(this.saved.far || 0, i); this.saved.evening = d.snapshot(); this.save();
    }
  }

  async function open() {
    const fonts = ['20px "Vast Shadow"', '20px "Ultra"', '20px "IM Fell English"', 'italic 20px "IM Fell English"', '20px "League Gothic"'];
    try { await Promise.race([Promise.all(fonts.map(f => document.fonts.load(f, 'CALL me a taxi'))), new Promise(r => setTimeout(r, 4000))]); } catch (e) { /* the fallback faces will do */ }
    const g = G.game = new Game(), q = new URLSearchParams(location.search), hot = globalThis.claude && globalThis.claude.hot;
    /* If a new version of this page arrives while they are playing, it opens at the scene they were in. */
    let begun = false; const start = kept => {
      if (begun) return; begun = true; if (kept && kept.saved && kept.saved.v === 1) { g.saved = kept.saved; G.input.load(g.saved.keys); g.apply(); }
      if (g.saved.evening) g.d.restore(g.saved.evening);
      g.d.keep = g.d.world; const at = q.get('scene') ? G.sceneAt(q.get('scene')) : 0;
      if (q.get('open')) g.d.curtain = g.d.curtainTo = 1;
      if (kept && kept.on && g.saved.evening) g.resume(); else g.begin(Math.max(0, at)); if (q.get('open')) g.d.curtain = g.d.curtainTo = 1;
      document.body.classList.add('ready'); requestAnimationFrame(t => g.frame(t)); G.ready = true;
      if (hot && hot.snapshot) hot.snapshot(() => { g.saved.keys = G.input.save(); return { saved: g.saved, on: g.d.index > 0 && !g.d.def.last }; });
    };
    if (hot && hot.ready) { try { hot.ready(start); } catch (e) { start(); } setTimeout(start, 2500); } else start(hot && hot.data);
  }
  G.Game = Game;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', open); else open();
})(globalThis.G = globalThis.G || {});
