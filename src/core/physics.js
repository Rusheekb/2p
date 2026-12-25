/* physics.js: boxes, one-way ledges and sagging wires.
   Everything is measured in world units (the screen is 960 by 540, one tile is 24).
   y grows downwards. Speeds are units per tick, at 60 ticks a second. */
(function (G) {
  'use strict';
  const { clamp } = G.util;
  const EPS = 1e-4;

  let nextId = 1;

  /* Something you can stand on or bump into. `oneway` ones only hold you from above.
     `only` names the single player it holds ('dot' or 'dash'); the other falls through. */
  class Solid {
    constructor(o) {
      this.id = nextId++;
      this.x = o.x; this.y = o.y; this.w = o.w; this.h = o.h;
      this.oneway = !!o.oneway;
      this.on = o.on !== false;
      this.only = o.only || null;
      this.push = o.push || 0;      // how fast it slides when leaned on; 0 is fixed
      this.slip = o.slip || 0;      // 0 normal grip, 1 pure ice
      this.belt = o.belt || 0;      // carries whoever stands on it sideways
      this.ent = o.ent || null;
      this.tag = o.tag || '';
      this.dx = 0; this.dy = 0;     // how far it moved this tick
      this.px = this.x; this.py = this.y;
    }
    holds(a) { return this.on && (!this.only || this.only === a.id); }
  }

  /* A wire between two points. It hangs in a curve and dips under whoever stands on it. */
  class Wire {
    constructor(o) {
      this.id = nextId++;
      this.x0 = o.x0; this.y0 = o.y0; this.x1 = o.x1; this.y1 = o.y1;
      if (this.x1 < this.x0) { [this.x0, this.x1] = [this.x1, this.x0]; [this.y0, this.y1] = [this.y1, this.y0]; }
      this.sag = o.sag === undefined ? 14 : o.sag;
      this.give = o.give === undefined ? 1 : o.give;  // how much weight bends it
      this.on = o.on !== false;
      this.only = o.only || null;
      this.ent = o.ent || null;
      this.tag = o.tag || '';
      this.loads = {};              // one bend per visitor: {t, a, v}
      this.isWire = true;
      this.dx = 0; this.dy = 0;
      this.slip = 0; this.belt = 0;
    }
    holds(a) { return this.on && (!this.only || this.only === a.id); }
    has(x) { return x >= this.x0 && x <= this.x1; }
    yAt(x) {
      const t = clamp((x - this.x0) / (this.x1 - this.x0), 0, 1);
      let y = this.y0 + (this.y1 - this.y0) * t + this.sag * 4 * t * (1 - t);
      for (const k in this.loads) {
        const l = this.loads[k];
        if (l.a > -0.05 && l.a < 0.05) continue;
        const tri = t < l.t ? t / Math.max(l.t, 0.02) : (1 - t) / Math.max(1 - l.t, 0.02);
        y += l.a * tri * (0.25 + 3 * l.t * (1 - l.t));
      }
      return y;
    }
    load(id) { return this.loads[id] || (this.loads[id] = { t: 0.5, a: 0, v: 0 }); }
    step(actors) {
      for (const a of actors) {
        const on = a.ground === this;
        if (!on && !this.loads[a.id]) continue;
        const l = this.load(a.id);
        if (on) l.t = clamp((a.x + a.w / 2 - this.x0) / (this.x1 - this.x0), 0, 1);
        const target = on ? a.weight * 9 * this.give : 0;
        l.v = (l.v + (target - l.a) * 0.09) * 0.88;
        l.a += l.v;
        if (!on && Math.abs(l.a) < 0.05 && Math.abs(l.v) < 0.05) delete this.loads[a.id];
      }
    }
  }

  function overlaps(a, s) {
    return a.x < s.x + s.w - EPS && a.x + a.w > s.x + EPS && a.y < s.y + s.h - EPS && a.y + a.h > s.y + EPS;
  }

  /* Is there room for a box at (x, y)? One-way ledges and wires never count as full. */
  function free(world, a, x, y, skip) {
    const l = x + EPS, r = x + a.w - EPS, t = y + EPS, b = y + a.h - EPS;
    for (const s of world.solids) {
      if (s === skip || s.oneway || !s.holds(a)) continue;
      if (l < s.x + s.w && r > s.x && t < s.y + s.h && b > s.y) return false;
    }
    return true;
  }

  /* Slide sideways until something is in the way. Returns what was hit. */
  function moveX(world, a, dx, skip) {
    if (!dx) return null;
    const top = a.y + EPS, bot = a.y + a.h - EPS;
    let to = a.x + dx, hit = null;
    for (const s of world.solids) {
      if (s === skip || s.oneway || !s.holds(a)) continue;
      if (bot <= s.y || top >= s.y + s.h) continue;
      if (dx > 0) {
        if (a.x + a.w <= s.x + EPS && to + a.w > s.x) { to = s.x - a.w; hit = s; }
      } else if (a.x >= s.x + s.w - EPS && to < s.x + s.w) { to = s.x + s.w; hit = s; }
    }
    a.x = to;
    return hit;
  }

  /* Move up or down. Falling lands on ledges, wires and bracing partners too. */
  function moveY(world, a, dy, skip) {
    if (!dy) return null;
    const l = a.x + EPS, r = a.x + a.w - EPS, bot = a.y + a.h;
    let to = a.y + dy, hit = null;
    for (const s of world.solids) {
      if (s === skip || !s.holds(a)) continue;
      if (r <= s.x || l >= s.x + s.w) continue;
      if (dy > 0) {
        if (bot <= s.y + EPS && to + a.h > s.y && !(s.oneway && a.drop > 0)) { to = s.y - a.h; hit = s; }
      } else if (!s.oneway && a.y >= s.y + s.h - EPS && to < s.y + s.h) { to = s.y + s.h; hit = s; }
    }
    if (dy > 0) {
      const cx = a.x + a.w / 2;
      for (const w of world.wires) {
        if (w === skip || !w.holds(a) || !w.has(cx) || a.drop > 0) continue;
        const wy = w.yAt(cx);
        if (bot <= wy + 3 && to + a.h >= wy) { to = wy - a.h; hit = w; }
      }
      for (const p of world.players) {
        if (p === a || p === skip || !p.brace || p.ground === a) continue;
        if (r <= p.x || l >= p.x + p.w) continue;
        if (bot <= p.y + 2 && to + a.h > p.y) { to = p.y - a.h; hit = p; }
      }
    }
    a.y = to;
    return hit;
  }

  /* Carry someone along with whatever they stand on. */
  function carry(world, a, dx, dy, skip) {
    if (dx) moveX(world, a, dx, skip);
    if (dy) moveY(world, a, dy, skip);
  }

  /* Move a solid. Riders come along; anyone in the way is pushed.
     Anyone with nowhere to go is reported as squashed. */
  function moveSolid(world, s, dx, dy) {
    if (!dx && !dy) return;
    const riders = world.players.filter(a => a.ground === s && !(a.hold && a.hold.handle));
    if (dy) {
      const oldTop = s.y;
      s.y += dy; s.dy += dy;
      for (const a of world.players) {
        if (riders.includes(a)) continue;
        if (!s.holds(a)) continue;
        if (s.oneway) {
          const b = a.y + a.h;
          if (dy < 0 && a.vy >= dy && b <= oldTop + 1 && b > s.y && a.x + a.w > s.x + EPS && a.x < s.x + s.w - EPS && !(a.drop > 0)) {
            carry(world, a, 0, s.y - b, s);
            a.ground = s; a.vy = 0;
          }
        } else if (overlaps(a, s)) {
          const to = dy > 0 ? s.y + s.h - a.y : s.y - (a.y + a.h);
          carry(world, a, 0, to, s);
          if (overlaps(a, s)) world.emit('squash', { who: a.id });
          if (dy < 0) { a.ground = s; a.vy = Math.min(a.vy, 0); }
        }
      }
      for (const a of riders) carry(world, a, 0, dy, s);
    }
    if (dx) {
      s.x += dx; s.dx += dx;
      for (const a of world.players) {
        if (riders.includes(a) || s.oneway || !s.holds(a) || !overlaps(a, s)) continue;
        const to = dx > 0 ? s.x + s.w - a.x : s.x - (a.x + a.w);
        carry(world, a, to, 0, s);
        if (overlaps(a, s)) world.emit('squash', { who: a.id });
      }
      for (const a of riders) carry(world, a, dx, 0, s);
    }
  }

  /* If a solid has just appeared around someone, find the nearest gap for them. */
  function unstick(world, a) {
    if (free(world, a, a.x, a.y)) return true;
    for (let r = 2; r <= 60; r += 2) {
      for (const [ux, uy] of [[0, -1], [-1, 0], [1, 0], [0, 1], [-0.7, -0.7], [0.7, -0.7]]) {
        const x = a.x + ux * r, y = a.y + uy * r;
        if (free(world, a, x, y)) { a.x = x; a.y = y; return true; }
      }
    }
    return false;
  }

  G.phys = { EPS, Solid, Wire, overlaps, free, moveX, moveY, carry, moveSolid, unstick };
})(globalThis.G = globalThis.G || {});
