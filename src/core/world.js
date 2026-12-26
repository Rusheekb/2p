/* world.js: the stage, the two people on it, and the rule that makes one of them a taxi.
   The world never draws and never makes a sound. It reports what happened in `events`. */
(function (G) {
  'use strict';
  const { clamp, hypot, atan2, Rng } = G.util;
  const { Solid, Line, free, moveSolid, crosses } = G.phys;
  const { C } = G.BTN;

  const FLY = 6;            // ticks for a word to cross the stage
  const BEEP = 30;          // two calls that start this close together burst
  const QUIET = 20;         // how long a word survives behind velvet
  const AWAY = 66;          // ticks under the stage after a fall
  const COVER = 60;         // ticks in which a bow covers for your partner

  class World {
    constructor(opts) {
      const o = opts || {};
      this.rng = new Rng(o.seed || 1);
      this.tick = 0; this.events = []; this.early = []; this.busy = false;
      this.solids = []; this.lines = []; this.things = []; this.winds = [];
      this.lamps = [];                       // fixed lights that glow boards can see by
      this.sky = 104; this.sea = null;
      this.sizes = {};                       // a word may be another size in one scene: { SHEEP: { gus: { ... } } }
      this.killY = G.STAGE.H + 20; this.left = G.STAGE.x; this.right = G.STAGE.r;
      this.help = Object.assign({ linger: [0, 0], slack: false }, o.help);
      this.young = false; this.hush = false;
      this.instead = null;                   // when words are not working: what a press of CALL reports instead
      this.tell = false;                     // may she say the one she was told not to?
      this.stats = { falls: { edie: 0, gus: 0 }, covers: { edie: 0, gus: 0 }, bows: { edie: 0, gus: 0 }, calls: { edie: 0, gus: 0 }, honks: 0, beeps: 0, longest: 0, flattened: 0, gags: 0, perfect: 0 };
      this.edie = new G.Player(this, 'edie'); this.gus = new G.Player(this, 'gus');
      this.players = [this.edie, this.gus];
    }

    /* Said between two ticks, by a scene's script for instance, it is heard in the next one. */
    emit(kind, d) { (this.busy ? this.events : this.early).push(Object.assign({ kind, tick: this.tick }, d)); }

    /* ---- building the set ---- */
    solid(x, y, w, h, o) { const s = new Solid(Object.assign({ x, y, w, h, seed: this.solids.length }, o)); this.solids.push(s); return s; }
    ledge(x, y, w, o) { return this.solid(x, y, w, 10, Object.assign({ oneway: true }, o)); }
    ramp(x0, y0, x1, y1, o) { const l = new Line(Object.assign({ x0, y0, x1, y1 }, o)); this.lines.push(l); return l; }
    /* A floor with holes in it: floor(424, [[96, 300], [380, 864]]) */
    floor(y, spans, o) { return spans.map(([a, b]) => this.solid(a, y, b - a, Math.max(40, G.STAGE.H - y), Object.assign({ skin: 'stage' }, o))); }
    walls(o) {
      return [this.left - 40, this.right].map(x => this.solid(x, -600, 40, 1400, Object.assign({ skin: 'none' }, o)));
    }
    add(thing) { thing.world = this; this.things.push(thing); if (thing.enter) thing.enter(this); return thing; }
    remove(t) { t.gone = true; }
    drop(s) { const i = this.solids.indexOf(s); if (i >= 0) this.solids.splice(i, 1); for (const p of this.players) if (p.ground === s) p.ground = null; }
    moveSolid(s, dx, dy) { moveSolid(this, s, dx, dy); }
    young7(on) { this.young = on; for (const p of this.players) { const f = p.feet, x = p.cx; p.body = (on ? G.CHILDREN : G.PEOPLE)[p.id]; p.w = p.body.w; p.h = p.body.h; p.x = x - p.w / 2; p.y = f - p.h; } }

    on(s) { return this.players.filter(p => p.ground === s && !p.away); }
    /* How much is standing here, counting whoever is on whoever's hat. */
    load(s) { let n = 0; for (const p of this.on(s)) { n += p.weight; if (p.mate.ground === p) n += p.mate.weight; } return n; }

    /* Whose hands are on the keys: the player's, or the script's? */
    keysOf(p, raw) {
      if (p.steer !== null) return typeof p.steer === 'function' ? p.steer(p, this) | 0 : p.steer;
      return p.still ? (p.mayCall ? raw & C : 0) : raw;
    }

    /* ---- one tick ---- */
    step(a, b) {
      this.tick++; this.events = this.early; this.early = []; this.busy = true;
      const { edie, gus } = this;
      this.raw = { edie: this.keysOf(edie, a), gus: this.keysOf(gus, b) };
      for (const s of this.solids) { s.dx = 0; s.dy = 0; }
      for (const t of this.things) if (t.step) t.step(this);
      this.calls(edie, gus, this.raw.edie); this.calls(gus, edie, this.raw.gus);
      this.shine();
      const first = edie.ground === gus ? gus : edie, second = first.mate;
      const rides = second.ground === first && !second.away;
      first.step(this.raw[first.id]);
      if (rides && second.ground === first && !second.away) {
        const gap = first.y - second.feet;                 // landing on something that is moving can leave a sliver of air: close it
        G.phys.carry(this, second, first.mx, Math.abs(gap - first.my) < 3 ? gap : first.my, first);
      }
      second.step(this.raw[second.id]);
      for (const t of this.things) if (t.late) t.late(this);
      for (const e of this.events) this.count(e);
      if (this.things.some(t => t.gone === true)) this.things = this.things.filter(t => t.gone !== true);
      this.busy = false;
    }

    /* ---- calling ----
       p holds the key; q turns into the word on p's card. */
    calls(p, q, pad) {
      const down = !!(pad & C), was = p.key; p.key = down;
      if (p.mute > 0) p.mute--;
      const c = p.call;
      if (down && !was && !c) this.start(p, q);
      else if (!down && c) this.end(p, q, 'release');
      else if (c) this.hold(p, q, c);
      p.dead = down && !p.call ? (p.dead || 0) + 1 : 0; if (!p.dead) p.lost = false;          // leaning on a key that is saying nothing; and whether it was saying something before
    }
    start(p, q) {
      if (p.away || p.mute || p.flat) { p.lost = p.mute < 1e6; return; }
      if (this.instead) { this.emit(this.instead, { who: p.id, word: p.card }); return; }
      if (!p.card || (G.WORDS[p.card].mum && !this.tell)) { if (!(this.director && this.director.sheet)) this.emit('dots', { who: p.id }); return; }       // nothing to say, or not allowed to say it. (Putting a card away says nothing)
      const other = q.call;
      p.call = { word: p.card, t: 0, state: 'fly', quiet: 0 };
      this.emit('call', { who: p.id, word: p.card });
      p.rang = this.tick; if ((other ? other.t < BEEP : this.tick - q.rang < 14) && !this.hush) this.beeps(p, q);
    }
    /* Both at once: neither word gets through. */
    beeps(p, q) {
      for (const [a, b] of [[p, q], [q, p]]) { a.call = null; a.lost = true; a.mute = 24; if (b.shape) b.revert(); }
      this.stats.beeps++;
      this.emit('beeps', { x: (p.cx + q.cx) / 2, y: (p.cy + q.cy) / 2 });
    }
    hold(p, q, c) {
      c.t++;
      if (q.away || p.away) { this.end(p, q, 'fell'); return; }
      if (p.card !== c.word) { this.end(p, q, 'swapped'); return; }
      if (c.state === 'fly') { if (c.t >= FLY) c.state = 'wait'; else return; }
      if (c.state === 'wait') {
        if (!this.hears(p, q)) { this.end(p, q, 'hush'); return; }      // it never gets through the velvet at all
        /* Too big for the spot? It hangs about until there is room. */
        if (q.stuck && q.shape === c.word) { q.stuck = false; q.linger = 0; }              // still in the costume: it only needed winding up again
        else if (q.flat || (q.shape && !q.revert()) || !q.become(c.word)) { if (!c.told) { c.told = true; this.emit('noroom', { who: q.id, word: c.word }); } return; }
        c.state = 'on'; c.on = 0; q.falling = 0;
        this.emit('turn', { who: q.id, word: c.word, by: p.id });
      }
      c.on++;
      this.stats.longest = Math.max(this.stats.longest, c.on);
      if (this.hears(p, q)) c.quiet = Math.max(0, c.quiet - 2);
      else if (++c.quiet > QUIET) this.end(p, q, 'hush');
    }
    end(p, q, why) {
      const c = p.call; p.call = null;
      if (why === 'release' && c && c.state === 'on') {
        const wait = this.help.linger[p.seat];
        if (wait) { q.linger = wait; q.lingerBy = p.id; this.emit('release', { who: p.id, word: c.word, held: c.on }); return; }
      }
      const turned = c && c.state === 'on'; p.lost = why !== 'release';
      if (turned && q.shape) q.revert();
      this.emit(why === 'hush' ? 'hush' : why === 'release' ? 'release' : 'lost', { who: p.id, word: c && c.word, held: c ? c.on || 0 : 0, why });
    }
    /* Words carry in a straight line, and velvet swallows them. */
    hears(p, q) {
      const m = p.mouth, x = q.cx, y = q.cy;
      for (const s of this.solids) if (s.hush && s.on && crosses(m.x, m.y, x, y, s)) return false;
      return true;
    }

    /* ---- light ---- */
    shine() {
      this.beams = [];
      for (const p of this.players) if (p.shape && p.as.glow && !p.away) {
        const n = p.as, tilt = p.lean * 1.02;
        this.beams.push({ x: p.cx, y: p.y + (p.id === 'gus' ? 20 : 12), glow: n.glow, reach: n.reach, a: tilt, half: n.half, who: p.id });
      }
      for (const l of this.lamps) if (l.on !== false) this.beams.push(l);
      for (const s of this.solids) if (s.glow) {
        const lit = this.beams.length && this.sees(s.x + s.w / 2, s.y + 4);
        if (lit) s.lit = 80; else if (s.lit > 0) s.lit--;
        s.on = s.lit > 0;
      }
      for (const p of this.players) if (p.ground && p.ground.glow && !p.ground.on) p.ground = null;
    }
    /* Is this point in the light? Straight down is an angle of nought; right is positive. */
    sees(x, y) {
      for (const b of this.beams) {
        const dx = x - b.x, dy = y - b.y, d = hypot(dx, dy);
        if (d < b.glow) return true;
        if (b.reach && d < b.reach && Math.abs(atan2(dx, dy) - b.a) < b.half) return true;
      }
      return false;
    }

    /* ---- air ---- */
    wind(p) {
      let x = 0, y = 0;
      for (const z of this.winds) if (z.on && p.cx > z.x && p.cx < z.x + z.w && p.cy > z.y && p.cy < z.y + z.h && !(z.lee && z.lee(p, this))) { x += z.fx || 0; y += z.fy || 0; }
      return x || y ? { x, y } : null;
    }

    /* ---- accidents ---- */
    /* Something heavy has landed. Thin floors give way, and so do paper people. Nobody has ever aimed an anvil to the inch:
       what it has landed on is whatever its middle is over, and a thin part gets a hand's breadth on either side. */
    slam(p, on, v) {
      if (on && on.thin !== undefined && p.as && p.as.smash) {
        const under = (s, by) => s.on && Math.abs(s.y - on.y) < 1 && (!s.only || s.only === p.id) && p.cx > s.x - by && p.cx < s.x + s.w + by;
        on = this.solids.find(s => s.thin && s.w >= p.w && under(s, 12)) || this.solids.find(s => !s.thin && under(s, 0)) || on;
      }
      if (on && on.thin && p.as && p.as.smash) {
        on.thin -= v > 4.2 ? 3 : 1;
        this.emit(on.thin > 0 ? 'crack' : 'smash', { x: p.cx, y: on.y, solid: on.id });
        if (on.thin <= 0) { on.on = false; p.ground = null; p.vx = 0; p.vy = Math.max(3, v * 0.55); const x = clamp(p.x, on.x, on.x + on.w - p.w); if (x !== p.x && G.phys.free(this, p, x, p.y)) p.tip = { x, v: p.vy }; }
      }
      const q = p.mate;
      if (!q.away && !q.shape && !q.flat && v > 5 && Math.abs(q.cx - p.cx) < (p.w + q.w) / 2 - 3 && q.feet > p.y && q.y < p.feet) this.flatten(q);
      if (on && on.ent && on.ent.slam) on.ent.slam(this, p, v);
    }
    flatten(q) { q.flat = 70; q.vx = q.vy = 0; q.bow = 0; this.stats.flattened++; this.emit('flat', { who: q.id }); if (q.call) this.end(q, q.mate, 'lost'); }

    fall(p, why) {
      if (p.away) return;
      const as = p.shape;
      if (p.call) this.end(p, p.mate, 'fell');
      const by = p.mate.call; if (by) this.end(p.mate, p, 'fell');
      if (p.linger > 0) { p.linger = 0; p.revert(); }
      p.away = AWAY; p.why = why || 'trap'; p.at = { x: p.cx, tick: this.tick }; p.falls++; p.ground = null; p.flat = 0; p.linger = 0;
      p.vx = p.vy = 0; p.bow = 0;
      if (p.why !== 'landlady' && p.why !== 'china') this.stats.falls[p.id]++;          // shouted at is not dropped
      this.emit('fall', { who: p.id, why: p.why, x: p.cx, as });
      if (this.onFall) this.onFall(p);
    }
    /* Take a bow. If your partner has just vanished, it was part of the act. */
    bowed(p) {
      const q = p.mate;
      this.stats.bows[p.id]++;
      if (q.away && q.at && this.tick - q.at.tick < (this.cover || COVER)) {
        q.away = 1; this.stats.covers[p.id]++;
        this.emit('cover', { who: p.id });
      }
      for (const t of this.things) if (t.bow) t.bow(this, p);
    }
    /* Where to come back: the last firm place, or beside your partner, or the scene's own mark. */
    spotFor(p) {
      const q = p.mate, list = [];
      if (this.returnTo) { const r = this.returnTo(p); if (r) list.push(r); }
      if (p.safe) list.push(p.safe);
      if (!q.away && q.ground && q.safe) { list.push({ x: q.safe.x - 34, feet: q.safe.feet }, { x: q.safe.x + 34, feet: q.safe.feet }, q.safe); }
      if (p.home) list.push(p.home);
      const b = p.body;
      for (const s of list) {
        const x = clamp(s.x, this.left + b.w / 2 + 2, this.right - b.w / 2 - 2);
        if (!G.phys.room(this, p, x - b.w / 2, s.feet - b.h, b.w, b.h)) continue;
        if (this.solids.some(o => o.on && o.holds(p) && !o.glow && Math.abs(o.y - s.feet) < 3 && x > o.x && x < o.x + o.w)) return { x, feet: s.feet };
      }
      return p.home || { x: q.cx, feet: q.feet };
    }

    count(e) {
      if (e.kind === 'honk') this.stats.honks++;
      if (e.kind === 'call') this.stats.calls[e.who]++;
    }

    /* For tests: anything that should never happen. */
    check() {
      const bad = [];
      for (const p of this.players) {
        for (const k of ['x', 'y', 'vx', 'vy', 'w', 'h']) if (!Number.isFinite(p[k])) bad.push(p.id + '.' + k + ' is ' + p[k]);
        const soft = p.ground && p.ground.isLine ? Math.abs(p.ground.slope) * p.w / 2 + 14 : 0.6;
        if (!p.away && !p.stuck && !G.phys.room(this, p, p.x + 0.5, p.y + 0.5, p.w - 1, Math.max(2, p.h - 0.5 - soft))) bad.push(p.id + (p.shape ? ' as ' + p.shape : '') + ' is inside something at ' + p.x.toFixed(1) + ',' + p.y.toFixed(1));
        if (p.shape && !p.mate.call && !p.stuck && !p.linger && !p.dressed) bad.push(p.id + ' is still ' + p.shape + ' with nobody holding');
      }
      return bad;
    }
  }

  G.World = World;
  G.TIMES = { FLY, BEEP, QUIET, AWAY, COVER };
})(globalThis.G = globalThis.G || {});
