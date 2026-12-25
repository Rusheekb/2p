/* player.js: Edie, Gus, and whatever they have just been called. */
(function (G) {
  'use strict';
  const { clamp, approach, sign } = G.util;
  const { room, free, moveX, moveY, carry } = G.phys;

  /* What each player is doing with their keys, one bit each. */
  const BTN = { L: 1, R: 2, J: 4, B: 8, C: 16 };
  G.BTN = BTN;
  const { L, R, J, B } = BTN;

  const GRAV = 0.318, FALL = 1.62;      // coming down is quicker than going up
  const FLUNG = 0.235;                  // but not for somebody who has just stopped being a taxi
  const up = h => Math.sqrt(2 * GRAV * h);

  G.PEOPLE = {
    edie: { w: 22, h: 52, run: 3.45, acc: 0.46, stop: 0.5, turn: 0.95, air: 0.34, jump: up(100), max: 9.5, weight: 1, wind: 0.35, step: 7, bow: 22 },
    gus: { w: 34, h: 84, run: 2.7, acc: 0.26, stop: 0.34, turn: 0.6, air: 0.17, jump: up(19), max: 10.5, weight: 2, wind: 0.12, step: 9, bow: 28 },
  };
  /* The same two people, aged seven. Edie was the big one then. */
  G.CHILDREN = {
    edie: { w: 24, h: 56, run: 3.3, acc: 0.46, stop: 0.5, turn: 0.95, air: 0.34, jump: up(70), max: 9.5, weight: 2, wind: 0.2, step: 7, bow: 22 },
    gus: { w: 20, h: 40, run: 3.3, acc: 0.46, stop: 0.5, turn: 0.95, air: 0.34, jump: up(70), max: 9.5, weight: 1, wind: 0.35, step: 7, bow: 22 },
  };

  const COYOTE = 8, BUFFER = 8;

  class Player {
    constructor(world, id) {
      this.world = world;
      this.id = id; this.seat = id === 'edie' ? 0 : 1;
      this.body = G.PEOPLE[id];
      this.x = 0; this.y = 0; this.w = this.body.w; this.h = this.body.h;
      this.vx = 0; this.vy = 0; this.mx = 0; this.my = 0; this.shiftX = 0; this.shiftY = 0;
      this.face = id === 'edie' ? 1 : -1;
      this.ground = null; this.pad = 0;
      this.shape = null; this.as = null;    // the word, and its numbers for a body this size
      this.age = 0;                         // ticks since the last change
      this.stuck = false;                   // no room to change back
      this.want = 0;                        // full height of a word that grows
      this.lean = 0; this.act = 0;          // lamps lean; everything has its own small trick
      this.card = null; this.call = null; this.mute = 0;
      this.coyote = 0; this.buf = 0; this.rising = false;
      this.away = 0; this.why = ''; this.flat = 0; this.bow = 0; this.air = 0; this.linger = 0;
      this.safe = null;                     // the last place they stood firmly
      this.steer = null;                    // the script's hands on the keys: a number or a function
      this.still = false;                   // the script holds them still
      this.falls = 0; this.pose = null; this.mood = 'plain';
    }
    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }
    get feet() { return this.y + this.h; }
    get mate() { return this.world[this.id === 'edie' ? 'gus' : 'edie']; }
    get num() { return this.as || this.body; }
    get weight() { return this.num.weight; }
    get mouth() { return this.shape ? { x: this.cx, y: this.cy } : { x: this.cx + this.face * 6, y: this.y + this.h * 0.26 }; }
    get up() { return !!this.ground; }

    /* Whose feet will this top hold? Gus's hat holds Edie. Edie holds nobody, except as a toy or an anvil. */
    carries(who) {
      if (this.away || this.flat) return false;
      if (this.shape === 'MOON') return !!this.world.moonride;             // nobody gets a lift from the moon unless the scene says so
      return this.shape ? !!this.as.top : this.id === 'gus' && who.id === 'edie' && !this.world.young;
    }

    place(x, feet, face) {
      this.x = x - this.w / 2; this.y = feet - this.h; this.vx = this.vy = 0;
      if (face) this.face = face;
      this.ground = null; this.safe = { x: this.cx, feet };
      return this;
    }

    /* ---- changing ---- */

    /* Look for somewhere the new body fits, starting where the feet are. */
    fit(w, h, cx) {
      const bot = this.feet, x = (cx === undefined ? this.cx : cx) - w / 2, reach = Math.abs(w - this.w) / 2 + 14;
      for (let lift = 0; lift <= 12; lift += 6) {
        for (let d = 0; d <= reach; d += 4) {
          for (const s of d ? [-1, 1] : [1]) if (room(this.world, this, x + d * s, bot - h - lift, w, h)) return { x: x + d * s, y: bot - h - lift };
        }
      }
      return null;
    }
    dress(w, h, cx) {
      const rider = this.mate.ground === this ? this.mate : null, was = this.y;
      const spot = this.fit(w, h, cx);
      if (!spot) return false;
      this.shiftX += spot.x + w / 2 - this.cx; this.shiftY += spot.y - this.y;
      this.x = spot.x; this.y = spot.y; this.w = w; this.h = h;
      if (rider && this.y < was) carry(this.world, rider, 0, this.y - was, this);
      return true;
    }
    become(word) {
      const def = G.WORDS[word], own = this.world.sizes[word], num = (own && own[this.id]) || def[this.id];
      const h = num.grow ? Math.min(this.h, num.h) : num.h;
      if (!this.dress(num.w, h)) return false;
      this.shape = word; this.as = num; this.how = def.how; this.want = num.h;
      this.age = 0; this.stuck = false; this.lean = 0; this.act = 0; this.puffs = 2; this.bow = 0; this.rising = false; this.linger = 0;
      if (!this.ground && this.coyote) this.coyote = 0;
      return true;
    }
    /* Back to being a person. If there is no room, the costume stays on, shaking. */
    revert() {
      if (!this.shape) return true;
      const b = this.body, rider = this.mate.ground === this ? this.mate : null;
      const cx = rider ? clamp(rider.cx, this.x + b.w / 2, this.x + this.w - b.w / 2) : this.cx;
      if (!this.dress(b.w, b.h, cx) && !(rider && this.dress(b.w, b.h))) {
        if (!this.stuck) { this.stuck = true; this.world.emit('stuck', { who: this.id, word: this.shape }); }
        return false;
      }
      this.was = this.shape; this.shape = null; this.as = null; this.how = null; this.age = 0;
      this.stuck = false; this.lean = 0; this.act = 0;
      return true;
    }

    /* ---- one tick ---- */
    step(raw) {
      const w = this.world, was = this.pad;
      let pad = raw;                          // the world has already decided whose hands are on the keys
      this.pad = pad;
      const hit = pad & ~was, x0 = this.cx, y0 = this.y;
      this.shiftX = this.shiftY = 0;          // moves that came from changing shape: a rider has already been carried
      this.age++;
      if (this.act > 0) this.act--;
      if (this.away) { this.wait(); return; }
      if (this.flat > 0) {                    // pressed as flat as paper, by an anvil
        if (--this.flat === 0) w.emit('unflat', { who: this.id });
        pad = 0; this.pad = 0;
      }
      if (this.linger > 0 && --this.linger === 0) this.revert();   // a kindness you can switch on: words last a moment longer
      if (this.stuck) this.revert();
      if (this.as && this.as.grow && this.h < this.want) this.growUp();

      const was0 = this.ground;
      const how = this.shape ? this.how : 'walk';
      if (!this.tipIn()) { this[how](this.stuck ? 0 : pad, this.stuck ? 0 : hit); this.move(); }
      this.mx = this.cx - x0 - this.shiftX; this.my = this.y - y0 - this.shiftY;

      if (this.ground && !was0) { w.emit('land', { who: this.id, v: this.hitAt || 0, shape: this.shape, on: this.ground }); this.landed(); }
      this.air = this.ground ? 0 : this.air + 1;
      this.keepSafe();
      if (this.y > w.killY) w.fall(this, 'trap');
    }

    walk(pad, hit) {
      const f = this.body, dir = (pad & R ? 1 : 0) - (pad & L ? 1 : 0), w = this.world;
      const grip = this.ground ? 1 - 0.93 * (this.ground.slip || 0) : 1;
      if (this.bow > 0) {
        this.bow--;
        this.vx = approach(this.vx, 0, 0.3);
        if (!(pad & (L | R | J))) { this.fallBy(GRAV * FALL, f.max); return; }
        this.bow = 0;
      }
      if (dir) this.face = dir;
      const fast = Math.abs(this.vx) > f.run + 0.01 && dir !== -sign(this.vx);
      if (this.ground) {
        if (fast) this.vx = approach(this.vx, sign(this.vx) * f.run, (dir ? 0.05 : 0.09) * grip);
        else this.vx = approach(this.vx, dir * f.run, (dir ? (sign(this.vx) === -dir ? f.turn : f.acc) : f.stop) * grip);
        this.coyote = COYOTE;
      } else {
        if (this.coyote) this.coyote--;
        if (fast) this.vx = approach(this.vx, sign(this.vx) * f.run, 0.006);
        else if (dir) this.vx = approach(this.vx, dir * f.run, f.air);
        else this.vx = approach(this.vx, 0, 0.035);
      }
      if (this.hands) { this.buf = 0; this.reaching = !!(pad & J); this.hands = null; }      // holding a rope, not hopping
      else { this.reaching = false; if (hit & J) this.buf = BUFFER; else if (this.buf) this.buf--; }
      if (this.buf && this.coyote) {
        this.leave(); this.vy = Math.min(this.vy, 0) - f.jump;
        this.buf = this.coyote = 0; this.rising = true;
        w.emit('jump', { who: this.id });
      }
      if (this.rising && !(pad & J) && this.vy < 0) { this.vy *= 0.46; this.rising = false; }
      if (this.vy >= 0) this.rising = false;
      if ((hit & B) && this.ground && !this.flat) { this.bow = f.bow; w.emit('bow', { who: this.id }); w.bowed(this); }
      let g = this.vy < 0 ? GRAV : GRAV * FALL;
      this.flung = !this.ground && Math.abs(this.vx) > f.run * 1.35;
      if (this.flung) g = FLUNG;                                                // a cab's speed, a man's weight
      if (Math.abs(this.vy) < 1.3 && (pad & J) && !this.ground) g *= 0.55;     // hang for a moment at the top
      this.fallBy(g, f.max);
    }
    /* A cab: slow to get going, slow to stop, and it keeps rolling. */
    roll(pad, hit) {
      const n = this.as, dir = (pad & R ? 1 : 0) - (pad & L ? 1 : 0);
      if (this.stuck) {                       // wound down: she can only creep back to where she can be heard
        const d = (this.pad & R ? 1 : 0) - (this.pad & L ? 1 : 0);
        this.vx = Math.abs(this.vx) > 0.4 ? approach(this.vx, 0, 0.14) : approach(this.vx, d * 0.4, 0.05); this.fallBy(n.g, n.max); return;
      }
      if (dir) this.face = dir;
      if (this.ground) {
        if (dir) this.vx = approach(this.vx, dir * n.run, sign(this.vx) === -dir ? n.brake : n.acc);
        else this.vx = approach(this.vx, 0, n.coast);
        if (this.ground.isLine) this.vx += this.ground.slope * 0.05;
      } else if (dir) this.vx = approach(this.vx, dir * n.run, 0.02);
      if (hit & J) { this.act = 16; this.world.emit('honk', { who: this.id }); }
      this.fallBy(n.g, n.max);
    }
    /* A lamp stays where it is put, and leans its light. */
    stand(pad, hit) {
      const n = this.as, dir = (pad & R ? 1 : 0) - (pad & L ? 1 : 0);
      this.vx = approach(this.vx, 0, this.ground ? 0.42 : 0.25);              // called in mid-air she stops, and drops straight down
      this.lean = approach(this.lean, dir, dir ? 0.055 : 0.02);
      if (dir) this.face = dir;
      if (hit & J) { this.act = 18; this.world.emit('flicker', { who: this.id }); }
      this.fallBy(n.g, n.max);
    }
    /* An anvil can only shuffle along by clanging. */
    drop(pad, hit) {
      const n = this.as, dir = (pad & R ? 1 : 0) - (pad & L ? 1 : 0);
      if (this.ground) {
        this.vx = approach(this.vx, 0, 0.5);
        if ((hit & J) || (dir && (hit & (L | R)))) { this.leave(); this.vy = -n.hop; this.vx = dir * n.shove; this.act = 10; this.clang = true; }
      }
      this.fallBy(n.g, n.max);
    }
    /* A feather goes where the air goes. */
    drift(pad, hit) {
      const n = this.as, dir = (pad & R ? 1 : 0) - (pad & L ? 1 : 0);
      if (dir) this.face = dir;
      this.vx = approach(this.vx, dir * n.run, dir ? n.acc : 0.03);
      if (this.ground) this.puffs = 2;
      if ((hit & J) && this.puffs > 0) { this.puffs--; this.act = 20; if (this.ground) this.leave(); this.vy = -n.puff; this.world.emit('flutter', { who: this.id }); }
      const k = this.mate.ground === this ? 3 : 1, max = n.max * k;       // it is a feather, not a lift
      if (this.vy > max) this.vy = approach(this.vy, max, 0.55);          // it catches the air
      else this.vy = Math.min(this.vy + n.g * k, max);
    }
    /* A moon climbs to its own height and hangs there. Holding "jump" shines, and the sea comes up to look. */
    float(pad) {
      const n = this.as, dir = (pad & R ? 1 : 0) - (pad & L ? 1 : 0), sky = this.world.sky;
      if (dir) this.face = dir;
      this.vx = approach(this.vx, dir * n.run, dir ? n.acc : 0.035);
      const gap = sky - this.cy;
      this.vy = approach(this.vy, clamp(gap * 0.05, -2.6, 1.6), 0.22);
      this.lean = approach(this.lean, pad & J ? 1 : 0, 0.045);
      this.ground = null;
    }

    fallBy(g, max) { this.vy = this.vy < max ? Math.min(this.vy + g, max) : approach(this.vy, max, g); }

    /* Leaving something that moves, you keep its speed. */
    leave() {
      const g = this.ground;
      if (g) {
        const p = g instanceof Player;
        this.vx += p ? g.mx : g.dx;
        this.vy += p ? Math.max(-0.9, Math.min(0, g.my)) : Math.min(0, g.dy);        // hopping together helps, but only a little
        if (g.isLine) this.comeClear();
      }
      this.ground = null;
    }
    /* A slope lets your corners sink into the step at its top. */
    comeClear() { for (let up = 0; up <= 27; up += 3) if (free(this.world, this, this.x, this.y - up)) { this.y -= up; return; } }

    move() {
      const w = this.world, line = this.ground && this.ground.isLine ? this.ground : null;
      const blow = w.wind(this);
      if (blow) {
        const k = this.num.wind;
        if (blow.x) { const s = sign(blow.x); if (this.vx * s < 4) this.vx = s * Math.min(4, this.vx * s + Math.abs(blow.x) * k); }   // blown along, never fired out of a gun
        if (blow.y) { this.vy += blow.y * k; if (this.vy < 0 && this.ground && blow.y < 0) this.leave(); }
      }
      /* sideways, stepping up anything low enough */
      const step = line ? Math.abs(line.slope) * this.w / 2 + 7 : this.ground ? (this.shape ? 6 : this.body.step) : 0;
      const x0 = this.x, want = this.x + this.vx, hx = moveX(w, this, this.vx);
      if (hx) {
        const rise = this.feet - hx.y;
        if (step && rise > 0 && rise <= step && free(w, this, want, hx.y - this.h)) { this.y = hx.y - this.h; this.x = want; }
        else if (!this.ground && this.vy >= 0 && rise > 0 && rise <= 13 && !this.shape && free(w, this, want, hx.y - this.h)) { this.y = hx.y - this.h; this.x = want; this.vy = 0; }  // just short: a kind heave onto the ledge
        else {
          if (Math.abs(this.vx) > 2.4) w.emit('bump', { who: this.id, v: Math.abs(this.vx), shape: this.shape });
          this.vx = this.shape === 'TAXI' ? -this.vx * 0.32 : 0;
        }
      }
      /* along a slope */
      if (line && this.vy >= 0) {
        const cx = this.cx;
        if (line.holds(this) && line.has(cx)) {
          const y = line.yAt(cx) - this.h;
          if (room(w, this, this.x, y, this.w, Math.max(4, this.h - step - 2))) { this.y = y; this.vy = 0; return; }
          this.x = x0; this.vx = 0;                       // something overhead or in front
          this.y = line.yAt(this.cx) - this.h; this.vy = 0; return;
        }
        this.ground = null; this.coyote = COYOTE; this.comeClear();
        const lift = line.slope * this.vx;
        if (line.holds(this) && lift < 0) { this.vy = lift; w.emit('launch', { who: this.id, v: Math.abs(this.vx), shape: this.shape }); }
      }
      /* up and down */
      const g0 = this.ground, fell = this.vy;
      if (this.vy < 0 || !g0) { /* in the air already */ }
      const hy = moveY(w, this, this.vy);
      if (hy && this.vy > 0) {
        this.hitAt = fell;
        if (hy !== g0) { this.vx -= hy instanceof Player ? hy.mx : hy.dx; }
        this.ground = hy; this.vy = 0;
      } else if (hy) {
        if (!this.shape && this.nudge(hy)) return;
        this.vy = 0; this.rising = false;
        if (fell < -0.5) w.emit('bonk', { who: this.id });
      } else if (g0) {
        if (this.vy >= 0) { const v = this.vy; this.leave(); this.vy = Math.max(this.vy, v); } else this.ground = null;
      }
      if (this.ground && this.ground.belt) moveX(w, this, this.ground.belt);
    }
    /* The floor has given way under half of him: he tips in, and then he drops. */
    tipIn() {
      const t = this.tip; if (!t) return false; this.tip = null; if (this.shape !== 'ANVIL') return false;
      const d = t.x - this.x; if (Math.abs(d) < 0.01) { this.vy = t.v; return false; }
      this.x += clamp(d, -11, 11); this.vx = this.vy = 0; this.tip = t; return true;
    }
    /* Clipping a corner with your head slides you round it. */
    nudge(s) {
      const over = this.cx < s.x + s.w / 2 ? this.x + this.w - s.x : s.x + s.w - this.x;
      if (over > 9) return false;
      const x = this.cx < s.x + s.w / 2 ? s.x - this.w : s.x + s.w;
      if (!free(this.world, this, x, this.y + this.vy)) return false;
      this.x = x; this.y += this.vy;
      return true;
    }

    growUp() {
      const w = this.world, by = Math.min(this.as.grow, this.want - this.h), rider = this.mate.ground === this ? this.mate : null;
      if (!room(w, this, this.x, this.y - by, this.w, by)) { this.want = this.h; return; }
      if (rider) {
        const y = rider.y;
        carry(w, rider, 0, -by, this);
        if (rider.y > y - by + 0.5) { this.want = this.h; rider.y = this.y - rider.h; return; }
      }
      this.y -= by; this.h += by; this.shiftY -= by;
      if (this.h >= this.want) w.emit('grown', { who: this.id });
    }

    /* What a landing does depends on what lands. */
    landed() {
      const w = this.world, v = this.hitAt || 0, on = this.ground;
      if (this.shape === 'ANVIL') {
        w.emit('clang', { who: this.id, v });
        w.slam(this, on, v);
      } else if (this.clang) this.clang = false;
      if (on instanceof Player && this.shape === 'ANVIL' && !on.shape && v > 5) w.flatten(on);
    }

    /* Remember firm ground, so that a fall costs a couple of seconds and no more. */
    keepSafe() {
      const g = this.ground;
      if (!g || g instanceof Player || g.isLine || g.thin || g.glow || g.dx || g.dy || g.belt || this.shape || g.tag === 'brief') { this.firm = 0; return; }
      this.firm = (this.firm || 0) + 1;
      if (this.firm > 10 && this.x > g.x + 2 && this.x + this.w < g.x + g.w - 2) this.safe = { x: this.cx, feet: g.y };
    }

    /* Under the stage, on the way back up. */
    wait() {
      const w = this.world;
      if (this.away > 1) { this.away--; return; }
      const spot = w.spotFor(this);
      if (!spot) return;
      this.away = 0; this.shape = null; this.as = null; this.how = null; this.stuck = false;
      this.w = this.body.w; this.h = this.body.h;
      this.place(spot.x, spot.feet);
      this.vy = -2.2; this.age = 0; this.pad = 31;
      w.emit('back', { who: this.id });
    }
  }

  G.Player = Player;
  G.FEEL = { GRAV, FALL, COYOTE, BUFFER };
})(globalThis.G = globalThis.G || {});
