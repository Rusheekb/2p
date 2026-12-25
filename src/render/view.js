/* view.js: puts the evening on the screen. It reads the world and the director and never changes them.
   Things are given the view as `r` when they draw: r.c is the canvas in world units, r.t is time in
   ticks, r.world is the world, r.d the director, r.pos(p) a smooth position, r.art(...) a kept picture. */
(function (G) {
  'use strict';
  const { P, PAL, STAGE: S } = G;
  const { put, keep, bake, col } = G.ink;
  const { clamp, lerp, ease, approach, TAU, Rng } = G.util;
  const T = G.theatre, X = G.scenery;

  G.SETS = G.SETS || {};
  G.SHEETS = G.SHEETS || {};
  G.CARDART = G.CARDART || {};
  G.DRESS = G.DRESS || {};            // name -> who => something with update, draw and hand, like G.people.Puppet

  class View {
    constructor(canvas) {
      this.canvas = canvas; this.c = canvas.getContext('2d', { alpha: false });
      this.t = 0; this.a = 1; this.K = 1; this.textScale = 1; this.calm = false; this.rng = new Rng(31);
      this.fx = []; this.shake = 0; this.fine = 1; this.house = new T.House(8); this.cueUp = 0; this.cueText = ''; this.sides = new WeakMap(); this.apart = new WeakMap(); this.low = {}; this.run = {};
      this.reset();
    }
    reset() {
      this.pup = { edie: new G.people.Puppet('edie'), gus: new G.people.Puppet('gus') };
      this.live = {}; for (const w of ['edie', 'gus']) this.live[w] = { card: null, shown: null, flip: 1, roll: 0, look: [0.4, 0], call: null, wag: 0 };
      this.from = {}; this.fx = [];
    }
    /* The canvas keeps the shape of the picture, 16 by 9, whatever the window does. */
    size(cssW, cssH, dpr) {
      const w = Math.max(200, Math.min(cssW, cssH * 16 / 9)), k = clamp((w * dpr) / S.W, 0.4, 2.4) * this.fine, W = Math.round(S.W * k), H = Math.round(S.H * k);
      this.canvas.style.width = w + 'px'; this.canvas.style.height = (w * 9 / 16) + 'px';
      if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
      this.K = W / S.W;
      const want = clamp(Math.ceil(this.K * 4) / 4, 1, 2.25);
      if (Math.abs(want - G.ink.scale) > 0.2 || !this.sized) { if (this.sized && want < G.ink.scale && G.ink.scale - want < 0.9) return; G.ink.scale = want; if (this.sized) G.ink.clear(); this.sized = true; }
    }

    /* ---- helpers for things that draw themselves ---- */
    art(name, box, draw, o) { return keep(name, () => bake(box[0], box[1], box[2], box[3], draw, o)); }
    put(s, x, y, o) { put(this.c, s, x, y, o); }
    pos(p) {
      if (this.rush && this.rush[p.id]) return this.rush[p.id];
      if (p.id && this.from[p.id] && p === this.d.world[p.id]) { const f = this.from[p.id]; if (Math.hypot(p.cx - f.x, p.feet - f.y) < 44) return { x: lerp(f.x, p.cx, this.a), y: lerp(f.y, p.feet, this.a) }; }
      return p.feet !== undefined ? { x: p.cx, y: p.feet } : { x: p.x - (p.dx || 0) * (1 - this.a), y: p.y - (p.dy || 0) * (1 - this.a) };
    }
    puff(x, y, n, s) { for (let i = 0; i < n; i++) this.fx.push({ kind: 'puff', x: x + this.rng.range(-8, 8), y: y - this.rng.range(0, 5), vx: this.rng.range(-1, 1) * (s || 1), vy: -this.rng.range(0.1, 0.7), t: 0, life: this.rng.range(16, 30), r: this.rng.range(3, 7) * (s || 1), a: this.rng.range(0, TAU) }); }
    burst(x, y, r, tint) { this.fx.push({ kind: 'burst', x, y, r: r || 40, tint: tint || 'straw', t: 0, life: 14 }); }
    note(kind, o) { this.fx.push(Object.assign({ kind, t: 0, life: 60, x: 480, y: 200 }, o)); }

    /* ---- around every tick ---- */
    before(d) { const w = d.world; if (!w) return; for (const p of w.players) this.from[p.id] = { x: p.cx, y: p.feet }; }
    after(d) {
      const w = d.world; if (!w) return;
      if (this.seen !== w) { this.seen = w; for (const p of w.players) this.from[p.id] = { x: p.cx, y: p.feet }; }
      for (const p of w.players) {
        const L = this.live[p.id];
        if (p.card !== L.card) { L.shown = L.card; L.card = p.card; L.flip = 0; } else if (L.flip < 1) L.flip = Math.min(1, L.flip + 0.07);
        if (p.shape === 'TAXI') L.roll += p.vx * p.face;
        if (p.call) { L.call = { word: p.call.word, x: p.mate.cx, y: p.mate.y }; }
        const m = p.mate, tx = clamp((m.cx - p.cx) * p.face / 100, -1, 1), ty = clamp((m.cy - p.cy) / 110, -1, 1);
        L.look[0] += (tx - L.look[0]) * 0.12; L.look[1] += (ty - L.look[1]) * 0.12;
      }
      for (const e of d.events) this.hear(e, d, w);
      this.shake = Math.max(0, this.shake - 0.5);
      for (const f of this.fx) { f.t++; if (f.vx !== undefined) { f.x += f.vx; f.y += f.vy; if (f.g) f.vy += f.g; if (f.spin) f.a += f.spin; if (f.floor && f.y > f.floor && f.vy > 0) { f.y = f.floor; f.vy *= -0.3; f.vx *= 0.6; f.spin *= 0.4; } } }
      this.fx = this.fx.filter(f => f.t < f.life);
      if (w.pan && !d.change) for (const f of this.fx) if (f.kind !== 'beeps') { f.x -= w.pan.dx; f.y -= w.pan.dy; }       // when the town moves, its dust moves with it
      this.house.lean += (d.house.lean - this.house.lean) * 0.1; this.house.empty = d.house.empty || 0;
      this.house.regulars = d.def.then ? [] : d.memo.regulars; this.house.gone = d.house.gone || []; this.house.hat = d.house.hat; this.house.step(1);
      this.cueUp = approach(this.cueUp, d.cueText && !d.change ? 1 : 0, 0.05); if (d.cueText) this.cueText = G.props.named(d.cueText);
    }
    hear(e, d, w) {
      const p = e.who && w[e.who];
      switch (e.kind) {
        case 'turn': if (p && !e.gag) { this.burst(p.cx, p.cy, Math.max(p.w, p.h) * 0.62 + 12, 'straw'); this.puff(p.cx, p.feet, 5, 1); } else if (p) this.burst(p.cx, p.feet - 45, 64, 'straw'); break;
        case 'release': case 'hush': case 'lost': if (e.word && e.held && p) { const L = this.live[e.who].call; if (L) this.note('tag', { who: e.who, word: d.printed(e.word), x: p.mate.cx, y: p.mate.y - 12, vx: 0, vy: -1, g: 0.2, a: 0, spin: 0.05 * p.face, life: 34 }); } break;
        case 'beeps': this.note('beeps', { x: clamp(e.x || 480, 240, 720), y: clamp((e.y || 240) - 60, 130, 260), life: 112 }); break;
        case 'dots': if (p) this.note('dots', { x: p.mouth.x + p.face * 14, y: p.y - 6, vx: 0, vy: -0.25, life: 50 }); break;
        case 'land': if (p && e.v > 4.6) { this.puff(p.cx, p.feet, Math.min(8, 2 + e.v * 0.6 | 0), e.shape === 'ANVIL' ? 1.6 : 0.8); } break;
        case 'clang': if (p) { this.burst(p.cx, p.feet - 8, p.id === 'gus' ? 58 : 24, 'pearl'); if (p.id === 'gus' && e.v > 4) this.jolt(e.v * 0.45); } break;
        case 'crack': this.shards(e.x, e.y, 5, 0.7); break;
        case 'smash': this.shards(e.x, e.y, 16, 1.3); this.jolt(5); break;
        case 'flat': if (p) this.burst(p.cx, p.feet - 6, 40, 'card'); break;
        case 'bump': if (p) this.burst(p.cx + p.face * p.w / 2, p.cy, 10 + e.v * 3, 'straw'); break;
        case 'launch': if (p) this.puff(p.cx, p.feet, 8, 1.2); break;
        case 'fall': if (p) this.puff(clamp(e.x, S.x, S.r), S.floor + 18, 7, 1.2); break;
        case 'back': if (p) { this.burst(p.cx, p.feet, 34, 'straw'); this.puff(p.cx, p.feet, 6, 1); } break;
        case 'cover': if (p) { this.burst(p.cx, p.y - 6, 26, 'gamboge'); } break;
        case 'pickup': case 'laid': if (p) this.burst(p.cx + p.face * 10, p.feet - 24, 20, 'card'); break;
        case 'laugh': this.house.laugh(e.size); break;
        case 'clap': this.house.clap(e.size); break;
        case 'jolt': this.jolt(e.size || 4); break;
        case 'puff': this.puff(e.x, e.y, e.n || 6, e.s || 1); break;
        case 'burst': this.burst(e.x, e.y, e.r, e.tint); break;
        default:
      }
      if (this.d && this.d.def && this.d.def.seen) this.d.def.seen(this, e);
    }
    jolt(n) { if (!this.calm) this.shake = Math.max(this.shake, Math.min(7, n)); }
    shards(x, y, n, s) { for (let i = 0; i < n; i++) this.fx.push({ kind: 'shard', x: x + this.rng.range(-30, 30) * s, y, vx: this.rng.range(-2.4, 2.4) * s, vy: -this.rng.range(0.5, 4) * s, g: 0.28, t: 0, life: this.rng.range(40, 70), a: this.rng.range(0, TAU), spin: this.rng.range(-0.3, 0.3), n: i % 4 }); }

    blank() { const c = this.c; c.setTransform(this.K, 0, 0, this.K, 0, 0); c.globalAlpha = 1; c.fillStyle = '#0d0a0c'; c.fillRect(0, 0, S.W, S.H); }
    /* ---- one frame ---- */
    draw(d, a, dt) {
      const c = this.c; this.d = d; this.a = a; this.dt = dt; this.t += dt; const w = this.world = d.world; if (!w) return; G.people.then = d.def.then; G.people.dress = d.def.dress;
      c.setTransform(this.K, 0, 0, this.K, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingQuality = 'medium';      // 'high' looks no better and takes Safari three times as long
      if (d.def.bare) { this.bare(d, dt); return; } this.near = null; this.rush = d.change && d.change.whip ? this.rushing(d.change, w) : null;
      const jx = this.shake ? Math.sin(this.t * 2.1) * this.shake * 0.6 : 0, jy = this.shake ? Math.cos(this.t * 2.7) * this.shake * 0.6 : 0;
      c.fillStyle = '#120c0a'; c.fillRect(0, 0, S.W, S.H);
      c.save(); c.beginPath(); c.rect(S.x, S.y, S.w, S.floor + 31 - S.y); c.clip(); c.translate(jx, jy);
      this.stage(d, dt);
      this.darkness(d); this.tape(d, true);
      if (this.rush) this.strings(d);
      if (!d.change) { this.strings(d); for (const t of w.things) if (t.glow) t.glow(this); if (G.SETS[d.set] && G.SETS[d.set].glow) G.SETS[d.set].glow(this); }
      c.restore();
      c.save(); c.beginPath(); c.rect(S.x, S.y - 4, S.w, S.floor + 34 - S.y); c.clip();
      for (const t of w.things) if (t.layer === 'top' && t.draw) t.draw(this);
      put(c, T.pelmet(), 0, 0);
      T.curtain(c, d.curtain, this.t);
      if (d.sheet && G.SHEETS[d.sheet.kind]) this.sheet(d);
      c.restore();
      put(c, T.arch(), 0, 0); put(c, T.lip(), 0, 0); T.footlights(c, d.light.foot * (0.97 + 0.03 * Math.sin(this.t * 0.9)));
      G.props.word(c, d.board, 480, 29.4, 15.5, 208);
      if (d.def.edge) d.def.edge(this, d, dt);                    // somebody sitting on the front of the stage
      this.house.draw(c, 0.25 + 0.75 * d.light.foot);
      const cards = d.def.cards !== false;
      G.props.cardFrame(this, 'edie', 32, 236, cards); G.props.cardFrame(this, 'gus', S.W - 32, 236, cards);
      put(c, keep('cue/hood', () => bake(-34, -22, 68, 26, k => { k.shape('M-31 3Q-31 -19 0 -20Q31 -19 31 3Z', { tint: 'umber', tone: 'round', gap: 2, hw: 1, w: 1.6 }); k.shape('M-22 3Q-22 -11 0 -12Q22 -11 22 3Z', { tint: 'ink', w: 1 }); }, { card: 0, seed: 86 })), 480, S.floor + 36);       // the prompt box
      this.colour(d);
      this.missCue(d);
      if (!d.change) { this.words(d); this.prompts(d); }
      for (const f of this.fx) if (f.kind === 'beeps') this.beeps(f);
      if (d.def.after) d.def.after(this, d);
      this.fades(d);
    }

    /* A scene with no theatre round it. It draws itself; words, keys and cards go on top.
       `near` brings it closer: { k: how much, x, y: the middle of the picture }. Words stay the same size. */
    bare(d, dt) {
      const c = this.c, def = d.def; c.fillStyle = '#0d0a0c'; c.fillRect(0, 0, S.W, S.H);
      const to = typeof def.near === 'function' ? def.near(d, this) : def.near || null, n = this.near;
      if (!to || !n || this.nearOf !== d.world) { this.near = to ? { k: to.k, x: to.x, y: to.y } : null; this.nearOf = d.world; } else { const q = 1 - Math.pow(0.95, dt); for (const f of ['k', 'x', 'y']) n[f] += (to[f] - n[f]) * q; }
      c.save(); if (this.near) { c.translate(S.W / 2, S.H / 2); c.scale(this.near.k, this.near.k); c.translate(-this.near.x, -this.near.y); } def.draw(this, d, dt); c.restore();
      if (def.glass) def.glass(this, d);
      this.words(d); this.prompts(d); if (d.sheet && G.SHEETS[d.sheet.kind]) this.sheet(d);
      for (const f of this.fx) if (f.kind === 'beeps') this.beeps(f);
      if (def.after) def.after(this, d); this.fades(d);
    }
    /* Where a point of the world is on the screen. */
    seenAt(x, y) { const n = this.near; return n ? { x: S.W / 2 + (x - n.x) * n.k, y: S.H / 2 + (y - n.y) * n.k } : { x, y }; }

    /* The set, the props and the people. When the scene changes, the old one goes up on its strings. */
    stage(d, dt) {
      const c = this.c, w = d.world, ch = d.change, set = G.SETS[d.set] || {};
      this.run = {}; if (ch && ch.whip) { this.whip(d, ch, dt); return; }
      if (!ch) { this.cloth(set, d, 0); this.pit(set); this.items(w, 'back'); this.solids(w, true); this.items(w, 'mid'); this.tape(d); this.people(w, dt); this.items(w, 'front'); this.effects(); for (const t of w.things) if (t.over) t.over(this); if (set.front) set.front(this); return; }
      const t = ch.t + this.a, out = ease.in(clamp(t / 30, 0, 1)), u = clamp((t - 22) / 44, 0, 1), down = 1 - ease.back(u) * 1;
      this.cloth(set, d, 0);
      if (!ch.sameSet && ch.set && G.SETS[ch.set] && out < 1) { this.world = ch.from; c.save(); c.translate(0, -out * 430); this.cloth(G.SETS[ch.set], d, 0); c.restore(); this.world = w; }
      this.pit();
      if (out < 1) { this.world = ch.from; c.save(); c.translate(0, -out * 430); this.items(ch.from, 'back'); this.solids(ch.from, false); this.items(ch.from, 'mid'); this.items(ch.from, 'front'); c.restore(); this.world = w; }
      c.save(); c.translate(0, -down * 430); if (u > 0) { this.items(w, 'back'); this.solids(w, false); this.items(w, 'mid'); } c.restore();
      this.shut(w, clamp((t - 58) / 15, 0, 1));
      this.bustle(d, ch, clamp((t - 6) / 58, 0, 1), dt);
      c.save(); c.translate(0, -down * 430); if (u > 0) this.items(w, 'front'); c.restore(); if (set.front) set.front(this);
    }
    /* One picture is snatched away and the next arrives, and the two of them keep going. */
    whip(d, ch, dt) {
      const c = this.c, w = d.world, u = ease.inOut(clamp((ch.t + this.a) / ch.len, 0, 1)), W = S.w + 40;
      for (const [world, name, x] of [[ch.from, ch.set, -u * W], [w, d.set, (1 - u) * W]]) {
        const set = G.SETS[name] || {}; this.world = world; c.save(); c.translate(x, 0); c.beginPath(); c.rect(S.x - 20, S.y - 10, S.w + 40, S.floor); c.clip();
        this.cloth(set, d); this.pit(set); this.items(world, 'back'); this.solids(world, true); this.items(world, 'mid'); this.items(world, 'front'); if (set.front) set.front(this); c.restore();
      }
      this.world = w; for (const p of ch.from.gus.ground === ch.from.edie ? [ch.from.edie, ch.from.gus] : [ch.from.gus, ch.from.edie]) this.person(p, dt);
    }
    rushing(ch, w) {
      const u = ease.inOut(clamp((ch.t + this.a) / ch.len, 0, 1)), at = {}; for (const p of w.players) { const l = ch.last[p.id]; at[p.id] = { x: lerp(l[0], p.cx, u), y: lerp(l[1], p.feet, u) }; }
      if (Math.abs(ch.last.edie[1] - ch.from.gus.y) < 8 && w.edie.feet < w.gus.y + 8) at.edie.y = at.gus.y - ch.from.gus.h;      // if she is riding, she rides
      return at;
    }
    cloth(set, d) { if (set.cloth) put(this.c, set.cloth(), 0, 0); if (set.back) set.back(this, d); }
    pit(set) { if (set && set.pit === false) return; const c = this.c; c.fillStyle = '#17100d'; c.fillRect(S.x - 8, S.floor, S.w + 16, 60); }
    /* Boards slide over the holes while the scenery changes, and slide away again. */
    shut(w, open) {
      const full = X.skinArt({ skin: 'stage', w: S.w, h: 40, seed: 2 }), c = this.c, floors = w.solids.filter(s => s.skin === 'stage' && Math.abs(s.y - S.floor) < 2).sort((p, q) => p.x - q.x);
      for (const s of floors) put(c, X.skinArt(s), s.x, s.y);
      if (open < 1) { let x = S.x; const gaps = []; for (const s of floors) { if (s.x > x + 1) gaps.push([x, s.x]); x = Math.max(x, s.r); } if (x < S.r - 1) gaps.push([x, S.r]);
        for (const [a, b] of gaps) { const half = ((b - a) / 2) * (1 - ease.inOut(open)); if (half < 0.5) continue; for (const [p, q] of [[a, a + half], [b - half, b]]) { c.save(); c.beginPath(); c.rect(p, S.floor - 3, q - p, 40); c.clip(); put(c, full, S.x, S.floor); c.restore(); } } }
    }
    items(w, layer) { for (const t of w.things) if ((t.layer || 'mid') === layer && t.draw) t.draw(this); }
    solids(w, floors) {
      const c = this.c;
      for (const n of w.lines) if (n.on && n.skin !== 'none') this.ramp(n);
      for (const s of w.solids) {
        if (s.skin === 'none' || s.hidden || (!floors && s.skin === 'stage' && Math.abs(s.y - S.floor) < 2)) continue;
        if (s.x + s.w < S.x - 20 || s.x > S.r + 20) continue;
        const q = this.pos(s);
        if (s.hung) { c.save(); c.strokeStyle = 'rgba(27,20,16,0.5)'; c.lineWidth = 0.9; for (const k of [0.08, 0.92]) { c.beginPath(); c.moveTo(q.x + s.w * k, S.y - 6); c.lineTo(q.x + s.w * k, q.y); c.stroke(); } c.restore(); }
        if (s.glow) { if (s.lit > 0) put(c, X.skinArt(s.skin === 'board' ? { skin: 'lit', w: s.w, h: s.h, seed: s.seed } : s), q.x, q.y, { alpha: clamp(s.lit / 24, 0, 1) }); continue; }
        if (!s.on) continue;
        put(c, X.skinArt(s), q.x, q.y);
      }
    }
    ramp(n) {
      const w = n.x1 - n.x0, base = Math.max(n.y0, n.y1), top = Math.min(n.y0, n.y1), h = base - top;
      const s = keep(`ramp/${n.skin}/${w | 0}/${(n.y0 - n.y1) | 0}`, () => bake(0, 0, w, h, k => { const up = n.y1 < n.y0; k.shape(up ? P.poly([0, h], [w, 0], [w, h]) : P.poly([0, 0], [w, h], [0, h]), { tint: 'umber', tone: 'b', gap: 2.4, hw: 1, w: 1.4 }); for (let x = 26; x < w; x += 34) { const y = up ? h * (1 - x / w) : h * (x / w); k.line(`M${x} ${y + 2}V${h}`, 1); } k.shape(up ? P.poly([0, h - 1], [w, -1], [w, 7], [12, h]) : P.poly([0, -1], [w, h - 1], [w - 12, h], [0, 7]), { tint: 'sand', tone: 'b', gap: 1.6, hw: 0.8, w: 1.3 }); }, { seed: 78 }));
      put(this.c, s, n.x0, top);
    }

    /* Two crosses of tape: stand here for the joke. The arrows go over everything, the dark as well. */
    tape(d, arrows) {
      const m = d.marksAt; if (!m) return; const c = this.c, w = d.world;
      if (!arrows) m.t = (m.t || 0) + 1;
      for (const who of ['edie', 'gus']) {
        const q = m[who], on = d.ready(who), tint = G.props.SHADE[who];
        if (arrows) {
          if (!on && !d.gag && w[who] && !w[who].away) { const y = q.y - 30 - Math.abs(Math.sin(this.t * 0.08)) * 9; c.save(); c.globalAlpha = clamp(m.t / 20, 0, 1); put(c, keep('tape/arrow/' + who, () => bake(-10, -20, 20, 22, k => k.shape('M-4 -19H4V-9H9L0 1L-9 -9H-4Z', { tint, tone: 'r', gap: 1.4, hw: 0.7, w: 1.3 }), { seed: 18 })), q.x, y); c.restore(); }
          continue;
        }
        put(c, keep('tape/' + who, () => bake(-14, -7, 28, 9, k => { k.shape('M-12 -5.4L-8.6 -6.4L12 -0.6L9 0.8Z', { tint, w: 0.9 }); k.shape('M12 -5.4L8.6 -6.4L-12 -0.6L-9 0.8Z', { tint, w: 0.9 }); }, { card: 0.8, seed: 17 })), q.x, q.y);
      }
    }

    /* ---- people ----
       A scene may dress them differently: `def.dress` names a set of puppets in G.DRESS. */
    puppet(id) {
      const set = this.d && this.d.def && this.d.def.dress, make = set && G.DRESS[set]; if (!make) return this.pup[id];
      const box = this.wardrobe = this.wardrobe || {}; box[set] = box[set] || { edie: make('edie'), gus: make('gus') }; return box[set][id];
    }
    people(w, dt) { const order = w.gus.ground === w.edie || (this.business(w.gus).front && !this.business(w.edie).front) ? [w.edie, w.gus] : [w.gus, w.edie]; for (const p of order) this.person(p, dt); }
    /* Where the bit of business after a joke has got this one to. */
    business(p) {
      const g = this.d && this.d.gag, def = g && g.state === 'done' && p.guise && G.GAGS[g.name]; if (!def || !def.act) return {};
      return (def.act(g.t + this.a, p.world[g.b].cx - p.world[g.a].cx) || {})[p.id === g.a ? 'a' : 'b'] || {};
    }
    /* Where somebody is, the closing joke included. */
    at(p) { const q = this.pos(p), m = this.business(p); return m.dx || m.dy ? { x: q.x + (m.dx || 0), y: q.y + (m.dy || 0) } : q; }
    /* Whose face there is to be seen, and where. The sea has a face of its own up there. */
    faced(p) { return !p.away && (!p.unseen || p.tub || p.sunk > 0) && (!p.shape || p.shape === 'MOON'); }
    faceOf(p) {
      const q = this.pos(p), k = this.near ? this.near.k : 1, [dx, dy, w, h] = p.shape ? [-p.w / 2, -p.h, p.w, p.h] : [-13, 2 - p.h + (p.sunk || 0), 26, 25], o = this.seenAt(q.x + dx, q.y + dy);
      return { face: p.id, x: o.x, y: o.y, w: w * k, h: h * k };
    }
    /* Whoever is holding a word turns to the person they are holding. */
    facing(p) { const dx = p.mate.cx - p.cx; return p.call && !p.shape && !p.pose && !p.reaching && Math.abs(p.vx) < 0.15 && Math.abs(dx) > 16 ? Math.sign(dx) : p.face; }
    person(p, dt) {
      const L = this.live[p.id], q = this.pos(p), c = this.c, pup = this.puppet(p.id); if (p.away || p.unseen) return;
      const mood = p.mood || 'plain', st = { mood: this.moodOf(p, pup), look: L.look, t: this.t, roll: L.roll, tilt: 0, age: p.age };
      const lookAt = p.lookAt || { x: p.mate.away ? p.cx + p.face * 80 : p.mate.cx, y: p.mate.y + 10 };
      const view = { vx: this.rush ? 3.4 : p.vx, vy: p.vy, ground: this.rush || p.ground, stand: !!p.pose, face: this.facing(p), bow: p.bow, sunk: p.sunk, pose: p.reaching ? 'reach' : p.pose, mood, flung: p.flung, flat: p.flat, calling: !!p.call, bare: p.bare, wears: p.wears, cx: q.x, y: q.y - p.h, feet: q.y, lookAt, squash: 0 };
      if (p.ground && Math.abs(p.vx) > 8) view.vx = Math.sign(p.vx) * 8;
      if (this.rush) view.face = 1;
      pup.update(view, dt);
      if (p.guise && G.guise) {
        const gag = this.d.gag, beat = gag && gag.state === 'done' ? gag.t + this.a : -1, age = this.d.tick - p.guiseT + this.a, m = this.business(p);
        c.save(); c.translate(q.x + (m.dx || 0), q.y + (m.dy || 0)); if (m.turn) c.rotate(m.turn); if (m.sx !== undefined || m.sy !== undefined) c.scale(m.sx === undefined ? 1 : m.sx, m.sy === undefined ? 1 : m.sy);
        G.guise(c, p, 0, 0, Object.assign(st, { age, beat, tilt: 0 })); c.restore(); return;
      }
      if (p.shape) {
        if (p.ground && p.ground.isLine) st.tilt = Math.atan(p.ground.slope); else if (!p.ground && p.shape === 'TAXI') st.tilt = clamp(p.vy * 0.03, -0.3, 0.4) * p.face;
        if (p.how !== 'float' && p.ground) this.shadow(q.x, q.y, p.w);
        if (G.costume(c, p, q.x, q.y, st)) return;
      }
      if (p.ground) this.shadow(q.x, q.y, p.w);
      pup.draw(c, q.x, q.y, view);
      if (p.id === 'gus' || p.id === 'edie') L.hand = pup.hand(view);
    }
    moodOf(p, pup) { return pup.blink < 7 && p.mood !== 'laugh' ? 'shut' : p.mood === 'plain' || !p.mood ? (p.shape && Math.abs(p.vx) > 5 ? 'glad' : p.stuck ? 'worry' : 'plain') : p.mood; }
    shadow(x, y, w) { const c = this.c; c.save(); c.globalAlpha = 0.2; c.fillStyle = PAL.ink; c.beginPath(); c.ellipse(x, y + 1.5, w * 0.56, 2.6, 0, 0, TAU); c.fill(); c.restore(); }
    /* Hurrying to their new places while the set changes. */
    bustle(d, ch, u, dt) {
      const w = d.world, k = ease.inOut(u);
      for (const p of [w.gus, w.edie]) {
        const a = ch.last[p.id], x = lerp(a[0], p.cx, k), hop = Math.abs(a[1] - p.feet) > 20 ? 60 + Math.abs(a[1] - p.feet) * 0.3 : 0, y = lerp(a[1], p.feet, k) - Math.sin(u * Math.PI) * hop, dx = p.cx - a[0], moving = u > 0 && u < 1 && Math.abs(dx) > 8, pup = this.puppet(p.id); this.run[p.id] = { x, y };
        const view = { vx: moving ? Math.sign(dx) * clamp(Math.abs(dx) / 40, 1.2, 4) : 0, vy: 0, ground: !hop || !moving, face: moving ? Math.sign(dx) : p.face, bow: 0, mood: 'plain', cx: x, y: y - p.h, feet: y, stand: false };
        pup.update(view, dt); this.shadow(x, y, p.w); pup.draw(this.c, x, y, view);
      }
    }

    /* ---- held words ---- */
    strings(d) {
      const w = d.world;
      for (const part of ['line', 'tag']) for (const p of w.players) {
        const call = p.call, q = p.mate; if (!call || p.away || q.away) continue;
        const a = this.pos(p), b = this.pos(q), face = this.facing(p), hand = p.shape ? { x: a.x, y: a.y - p.h * 0.6 } : this.puppet(p.id).hand({ cx: a.x, feet: a.y, face }, (b.x - a.x) * face < -16);          // to somebody behind them, from the other hand, and not across their own face
        const top = b.y - q.h - 3, low = part === 'line' ? clamp((hand.y - b.y) / 26, 0, 1) : 0, fly = call.state === 'fly' ? (call.t + this.a) / G.TIMES.FLY : 1;      // to somebody overhead it comes up from below, and not across the face
        G.props.string(this, p.id, hand.x, hand.y, b.x - (p.ground === q && p.shape ? q.w / 2 + 34 : 0), lerp(top, b.y - 3, low), call.word, { part, fly, fray: clamp(call.quiet / G.TIMES.QUIET, 0, 1), taut: clamp((call.on || 0) / 20, 0, 1), text: d.printed ? d.printed(call.word) : call.word });
      }
    }

    /* ---- light ---- */
    darkness(d) {
      const l = d.light, w = d.world, amount = clamp(l.dark, 0, 0.96); if (amount <= 0.01) return;
      const pools = [];
      if (!d.change) for (const b of w.beams || []) { pools.push({ x: b.x, y: b.y, r: b.glow * 1.25, tint: T.GEL.lamp }); if (b.reach) pools.push({ x: b.x, y: b.y, cone: { a: b.a, half: b.half, reach: b.reach }, tint: T.GEL.lamp }); }
      if (d.marksAt && !d.gag) for (const who of ['edie', 'gus']) pools.push({ x: d.marksAt[who].x, y: d.marksAt[who].y - 6, r: 34, k: 0.8 });
      for (const t of w.things) if (t.light) { const q = t.light(this); if (Array.isArray(q)) pools.push(...q); else if (q) pools.push(q); }
      /* The lights go where the business goes. Both on one place is too much, so then there is less of each. */
      const lit = p => { const q = (d.change && this.run[p.id]) || this.pos(p), m = this.business(p); return { x: q.x + (m.dx || 0), y: q.y + (m.dy || 0) * 0.6 }; }, spots = l.spots * (1 - 0.42 * Math.max(0, 1 - Math.abs(lit(w.edie).x - lit(w.gus).x) / 150));
      for (const p of w.players) if (!p.away) { const q = lit(p); if (l.spots > 0.01) pools.push({ x: q.x, y: q.y - 44, r: 104, k: spots, tint: T.GEL[p.id] }); pools.push({ x: q.x, y: q.y - p.h / 2, r: 46, k: 0.34 * (1 - l.spots) }); }
      T.dark(this.c, amount, pools, l.tone);
      if (l.spots > 0.01) { const c = this.c; c.save(); c.globalCompositeOperation = 'lighter'; for (const p of w.players) { const q = lit(p), sx = p.id === 'edie' ? 130 : 830, g = c.createLinearGradient(sx, S.y, q.x, q.y - 40), t = T.GEL[p.id]; g.addColorStop(0, t.replace('A', (0.02 * spots).toFixed(3))); g.addColorStop(1, t.replace('A', (0.13 * spots).toFixed(3))); c.fillStyle = g; c.beginPath(); c.moveTo(sx - 5, S.y - 10); c.lineTo(sx + 5, S.y - 10); c.lineTo(q.x + 70, q.y - 30); c.lineTo(q.x - 70, q.y - 30); c.closePath(); c.fill(); } c.restore(); }
    }
    /* Penny plain: when the House goes home it takes the colour with it. */
    colour(d) {
      const l = d.light; if (l.penny <= 0.01) return;
      const c = this.c; c.save(); c.beginPath(); c.rect(0, 0, S.W, S.H);
      for (const f of d.flood || []) { c.beginPath(); c.rect(0, 0, S.W, S.H); c.moveTo(f.x + f.r, f.y); c.arc(f.x, f.y, Math.max(0.1, f.r), 0, TAU, true); c.clip('evenodd'); }       // where the colour has come back
      c.globalCompositeOperation = 'saturation'; c.globalAlpha = l.penny; c.fillStyle = '#808080'; c.fillRect(0, 0, S.W, S.H);
      c.globalCompositeOperation = 'multiply'; c.globalAlpha = l.penny * 0.35; c.fillStyle = '#e9e4d8'; c.fillRect(0, 0, S.W, S.H);
      c.restore();
    }

    /* ---- small effects ---- */
    effects() {
      const c = this.c;
      for (const f of this.fx) {
        const u = f.t / f.life;
        if (f.kind === 'puff') { const s = keep('fx/puff', () => bake(-11, -9, 22, 18, k => k.shape('M-8 5Q-12 0 -7 -3Q-6 -8 0 -7Q6 -9 8 -3Q12 1 8 5Q0 8 -8 5Z', { tint: 'card', tone: 'b', gap: 1.8, hw: 0.7, w: 1.1 }), { card: 0, seed: 80 })); put(c, s, f.x, f.y, { turn: f.a, sx: (f.r / 8) * (0.5 + u), sy: (f.r / 8) * (0.5 + u), alpha: 0.9 * (1 - u) }); }
        else if (f.kind === 'burst') { c.save(); c.strokeStyle = col(f.tint); c.lineCap = 'round'; c.lineWidth = 3 * (1 - u); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + 0.2, r0 = f.r * (0.6 + 0.5 * u), r1 = f.r * (0.75 + 0.62 * u); c.beginPath(); c.moveTo(f.x + Math.cos(a) * r0, f.y + Math.sin(a) * r0); c.lineTo(f.x + Math.cos(a) * r1, f.y + Math.sin(a) * r1); c.stroke(); } c.restore(); }
        else if (f.kind === 'shard') { const s = keep('fx/shard/' + f.n, () => bake(-10, -5, 20, 10, k => k.shape([['M-9 -3L6 -4L9 0L-4 3Z'], ['M-6 -3L4 -3.6L7 3L-7 2Z'], ['M-9 0L-2 -3L8 -2L5 3Z'], ['M-5 -4L5 -2L3 4L-4 3Z']][f.n][0], { tint: 'honey', tone: 'b', gap: 1.4, hw: 0.7, w: 1.1 }), { card: 1, seed: 81 + f.n })); put(c, s, f.x, f.y, { turn: f.a, alpha: clamp((1 - u) * 3, 0, 1) }); }
        else if (f.kind === 'tag') { c.save(); c.globalAlpha = 1 - u; c.translate(f.x, f.y); c.rotate(f.a); c.font = G.font(13, 'fat'); const w = c.measureText(f.word).width + 14; c.fillStyle = PAL[G.props.SHADE[f.who]]; c.strokeStyle = PAL.ink; c.lineWidth = 1.2; c.beginPath(); c.rect(-w / 2, -9, w, 18); c.fill(); c.stroke(); c.fillStyle = f.who === 'gus' ? PAL.card : PAL.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f.word, 0, 1); c.restore(); }
        else if (f.kind === 'dots') { c.save(); c.globalAlpha = 1 - u; c.fillStyle = PAL.card; c.strokeStyle = PAL.ink; c.lineWidth = 1.2; c.beginPath(); c.ellipse(f.x, f.y, 14, 9, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = PAL.ink; for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(f.x + i * 6, f.y + 1, 1.7, 0, TAU); c.fill(); } c.restore(); }
        else if (f.draw) f.draw(this, f, u);
      }
    }
    /* BEEP. BEEP. BEEP. Nothing else in the game looks or sounds like this. */
    beeps(f) {
      const c = this.c;
      for (let i = 0; i < 3; i++) {
        const t = f.t + this.a - i * 36; if (t < 0 || t > 40) continue;
        const k = t < 6 ? ease.back(t / 6) : t > 30 ? 1 - (t - 30) / 10 : 1, x = f.x + (i - 1) * 96;
        let y = f.y + (i === 1 ? -8 : 0); for (const b of (this.boxes || []).slice().sort((p, q) => p.y - q.y)) if (x > b.x - 46 && x < b.x + b.w + 46 && y > b.y - 34 && y < b.y + b.h + 34) y = b.y + b.h + 34;      // not over what somebody is saying
        G.props.beep(this, x, y, k, (i - 1) * 0.08);
      }
    }

    /* ---- words on the screen ---- */
    words(d) {
      const w = d.world, used = d.gag ? [] : w.players.filter(p => this.faced(p)).map(p => this.faceOf(p));      // nobody talks across anybody's face
      const list = d.lines.slice().sort((p, q) => q.t - p.t), hung = [];
      for (let i = list.length - 1; i >= 0; i--) {
        const n = list[i], p = w[n.who], gap = p && p.shape ? Math.max(18, p.w / 2 + 8) : 18; let x, y, side = 0;
        const at = typeof n.at === 'function' ? n.at() : n.at || (d.voices && d.voices[n.who]) || null;
        if (at) { x = at.x; y = at.y; } else if (p) { const q = this.at(p), tag = p.mate.call && p.mate.call.state === 'on' ? 30 : 0, h = (p.guise ? G.guiseTall(p.guise) : p.h - (p.sunk || 0)) + tag, o = this.seenAt(q.x, q.y - h - 4); x = o.x; y = o.y; if (p.away) y = S.floor; else if (p.mate.ground === p && !p.mate.away && !p.mate.unseen) side = x > S.W / 2 ? -1 : 1; } else { x = 480; y = 200; }
        let up = n.up || 0; const probe = G.props.layout(this.c, n.text, (n.big ? 21 : 15.6) * this.textScale, n.big ? 330 : 236), bw = probe.w + 24, bh = probe.h + 14; if (at) side = at.push ? at.push / (bw / 2 + gap) : at.side || this.sides.get(n) || 0;
        if (p && !at && !side && !p.away && S.y + 42 + bh > y + 6) {          // no room over the head: to one side, away from the other one, and it stays on the side it started on
          const fits = s => (s < 0 ? x - bw - gap - 6 > S.x : x + bw + gap + 6 < S.r), was = this.sides.get(n), off = n.side || ((p.mate.away ? x > S.W / 2 : p.mate.cx > p.cx) ? -1 : 1);
          side = was && fits(was) ? was : fits(off) ? off : -off;
        }
        if (at && !side && y > S.floor + 20) {          // from the stalls: to one side of whoever stands in front, not up over their heads on a long string
          const top = y - 13 - up - bh, free = l => l > S.x + 6 && l + bw < S.r - 6 && !used.some(u => l < u.x + u.w + 4 && l + bw > u.x - 4 && top < u.y + u.h + 4 && top + bh > u.y - 4);
          if (!free(x - bw / 2)) for (let dx = 10; dx < bw / 2 + 60 && !side; dx += 10) for (const s of [1, -1]) if (!side && free(x + s * dx - bw / 2)) side = s * dx / (bw / 2 + gap);
        }
        let bx, by; for (let k = 0; k < 5; k++) { bx = clamp(x + side * (bw / 2 + gap), S.x + bw / 2 + 6, S.r - bw / 2 - 6) - bw / 2; by = Math.max(y - 13 - up, S.y + 42 + bh) - bh; const hit = k < 4 && used.find(u => u.face !== n.who && bx < u.x + u.w + 4 && bx + bw > u.x - 4 && by < u.y + u.h + 4 && by + bh > u.y - 4); if (!hit) break; up += by + bh - hit.y + 8; if (y - 13 - up - bh < S.y + 42) { up = 0; if (p && !side && !p.away) side = hit.x + hit.w / 2 > x ? -1 : 1; else y = hit.y + hit.h + bh + 24; } }
        if (side && !(at && (at.push || at.side))) this.sides.set(n, side);
        if (d.gag && p && !at && !p.away) {          // the joke is the thing to look at, so the words keep off it
          const q = this.at(p.mate), tall = p.mate.guise ? G.guiseTall(p.mate.guise) : p.mate.h;
          if (by + bh > q.y - tall && by < q.y && bx + bw > q.x - 44 && bx < q.x + 44) { const s = this.apart.get(n) || (x < q.x ? -1 : 1), edge = q.x + s * 44; this.apart.set(n, s); bx = clamp(s < 0 ? edge - bw : edge, S.x + 6, S.r - bw - 6); side = (bx + bw / 2 - x) / (bw / 2 + gap); }
        }
        const m = p && !at && !p.away && side ? this.at(p) : null, mouth = m && this.seenAt(m.x + side * (p.shape || p.guise ? gap + 2 - (gap > 18 ? 12 : 0) : n.who === 'gus' ? 15 : 12), m.y - (p.shape || p.guise ? p.h * 0.6 : (n.who === 'gus' ? 55 : 29) - (p.sunk || 0))) || (at && (at.mouth || (at.side ? { x: at.x, y: at.y } : null)));
        used.push({ x: bx, y: by, w: bw, h: bh }); hung.push([by, n, x, y, up, side, mouth, gap]);
      }
      this.boxes = hung.sort((p, q) => p[0] - q[0]).map(([, n, ...at]) => Object.assign(G.props.balloon(this, n, ...at), { who: n.who }));      // the high ones first, so that their tails go behind the rest
    }
    /* A lit key goes over its owner's head; if somebody is talking there, above the talk, and if there is no room, or the other one's face is in the way, at their feet. */
    prompts(d) {
      let first = null;
      for (const p of d.world.players) {
        if (!G.props.litOf(d, p.id) || p.away) { this.low[p.id] = false; continue; }
        if (d.def.keysAt) { const k = d.def.keysAt[p.id]; G.props.prompt(this, p.id, k.x, k.y); continue; }              // a scene may have a place for them
        const g = this.pos(p), q = this.seenAt(g.x, g.y), head = this.seenAt(g.x, g.y - (p.guise ? G.guiseTall(p.guise) + 4 : p.h - (p.sunk || 0))), top = head.y - 34 - (p.mate.call && p.mate.call.state === 'on' ? 26 : 0), w = G.props.promptWidth(this, p.id) / 2, x = clamp(q.x, S.x + w + 4, S.r - w - 4);
        const over = y => (this.boxes || []).filter(b => x - w < b.x + b.w + 4 && x + w > b.x - 4 && y - 20 < b.y + b.h && y + 20 > b.y), ridden = p.mate.ground === p && !p.mate.away;
        const f = !p.mate.away && (p.mate.shape || this.faced(p.mate)) ? this.faceOf(p.mate) : null, near = this.low[p.id] ? 12 : 2, hides = this.low[p.id] = !!f && x - w < f.x + f.w + near && x + w > f.x - near && top - 18 < f.y + f.h + near && top + 18 > f.y - near;
        let y = top; const hit = over(y);
        if (ridden || hides || d.def.keysLow || top < S.y + 60) y = clamp(q.y + 24, S.y + 66, this.near ? 516 : S.floor + 24);        // somebody is standing where it would go, or it is too high up
        else if (hit.length) { const own = hit.every(b => b.who === p.id), above = Math.min(...hit.map(b => b.y)) - 24; y = own && above > S.y + 62 && !over(above).length ? above : Math.min(q.y + 24, this.near ? 516 : S.floor + 24); }
        if (first && Math.abs(first.x - x) < first.w + w + 4 && Math.abs(first.y - y) < 30) y = first.y + (y < first.y && first.y - 32 > S.y + 40 ? -32 : 32);      // two of them side by side
        first = { x, y, w }; G.props.prompt(this, p.id, q.x, y);
      }
    }
    /* Miss Cue hangs her card over the front of the stage, where it hides nobody's feet. */
    missCue(d) {
      if (this.cueUp <= 0.01) return;
      const c = this.c, u = ease.back(this.cueUp), size = 15.6 * this.textScale, o = G.props.layout(c, this.cueText, size, 330 * this.textScale), w = Math.max(150, o.w + 34), h = o.h + 22, cy = S.H - 5 - h / 2 + (1 - u) * (h + 10);
      c.save();
      put(c, keep('cue/hand', () => bake(-16, -20, 32, 66, k => { k.shape('M-8 46V14Q-13 8 -12 0Q-13 -10 -9 -12Q-6 -13 -5.4 -6Q-5 -17 -1.6 -17.6Q1.6 -17.6 2 -7Q4 -16 7 -15Q10 -13.6 8.4 -4Q12 -9 14 -7Q15.6 -5 11 4Q9 10 8 14V46Z', { tint: 'card', tone: 'r', dark: 0.6, gap: 1.7, hw: 0.7, w: 1.4 }); k.shape('M-9 16H9V22H-9Z', { tint: 'crimson', w: 1 }); k.shape(P.circle(0, 19, 1.4), { tint: 'straw', w: 0.6 }); }, { seed: 87 })), 480, cy - h / 2 + 4);
      c.fillStyle = 'rgba(27,20,16,0.3)'; c.fillRect(480 - w / 2 + 3, cy - h / 2 + 4, w, h); c.fillStyle = PAL.card; c.fillRect(480 - w / 2, cy - h / 2, w, h); c.strokeStyle = PAL.ink; c.lineWidth = 1.7; c.strokeRect(480 - w / 2, cy - h / 2, w, h); c.lineWidth = 0.8; c.strokeRect(480 - w / 2 + 4, cy - h / 2 + 4, w - 8, h - 8);
      G.props.setText(c, o, 480, cy - h / 2 + 11); c.restore();
    }
    /* A card hung in front of the curtain. */
    sheet(d) {
      const c = this.c, s = d.sheet, u = s.out ? 1 - clamp((this.outT = (this.outT || 0) + this.dt) / 14, 0, 1) : ease.back(clamp((s.t + this.a) / 22, 0, 1)); if (!s.out) this.outT = 0;
      c.save(); c.translate(0, -(1 - u) * 440); G.SHEETS[s.kind](this, s, d); c.restore();
    }
    fades(d) { if (d.fade > 0) { const c = this.c; c.save(); c.globalAlpha = clamp(d.fade, 0, 1); c.fillStyle = '#0d0a0c'; c.fillRect(0, 0, S.W, S.H); c.restore(); } }
  }

  G.View = View;
})(globalThis.G = globalThis.G || {});
