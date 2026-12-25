/* physics.js: boxes, one-way ledges and slopes.
   Everything is measured in world units: the picture is 960 by 540 and one tile is 24.
   y grows downwards. Speeds are units per tick, at 60 ticks a second. */
(function (G) {
  'use strict';
  const { clamp } = G.util;
  const EPS = 1e-4;

  /* The part of the picture inside the gold arch, and the boards everyone stands on. */
  G.STAGE = { W: 960, H: 540, x: 96, y: 40, w: 768, h: 384, r: 864, floor: 424, tile: 24 };

  let nextId = 1;

  /* Something you can stand on or bump into.
     oneway  only holds you from above
     only    holds one player ('edie' or 'gus'); the other passes through
     hush    velvet: words do not pass through it
     cloth   velvet that only hangs there: people walk past it, words still do not
     thin    how many hard landings it takes to break
     glow    only there while light falls on it, and for a moment after
     hung    drawn on two strings from the flies */
  class Solid {
    constructor(o) {
      this.id = nextId++;
      this.x = o.x; this.y = o.y; this.w = o.w; this.h = o.h;
      this.oneway = !!o.oneway;
      this.on = o.on !== false;
      this.only = o.only || null;
      this.cloth = !!o.cloth;
      this.hush = !!o.hush || this.cloth;
      this.thin = o.thin || 0;
      this.glow = !!o.glow; this.lit = o.lit || 0;
      this.slip = o.slip || 0;
      this.belt = o.belt || 0;
      this.hung = !!o.hung;
      this.skin = o.skin || (this.hush ? 'velvet' : this.thin ? 'thin' : 'board');
      this.tag = o.tag || '';
      this.ent = o.ent || null;
      this.seed = o.seed === undefined ? this.id : o.seed;
      this.dx = 0; this.dy = 0;     // how far it moved this tick
    }
    get r() { return this.x + this.w; }
    get b() { return this.y + this.h; }
    holds(a) { return this.on && !this.cloth && (!this.only || this.only === a.id); }
  }

  /* A slope. It holds you from above, by the middle of your feet. */
  class Line {
    constructor(o) {
      this.id = nextId++;
      this.x0 = o.x0; this.y0 = o.y0; this.x1 = o.x1; this.y1 = o.y1;
      if (this.x1 < this.x0) { [this.x0, this.x1] = [this.x1, this.x0]; [this.y0, this.y1] = [this.y1, this.y0]; }
      this.on = o.on !== false;
      this.only = o.only || null;
      this.skin = o.skin || 'ramp';
      this.tag = o.tag || '';
      this.ent = o.ent || null;
      this.isLine = true;
      this.dx = 0; this.dy = 0; this.slip = 0; this.belt = 0;
    }
    get slope() { return (this.y1 - this.y0) / (this.x1 - this.x0); }
    holds(a) { return this.on && (!this.only || this.only === a.id); }
    has(x) { return x >= this.x0 && x <= this.x1; }
    yAt(x) { return this.y0 + (this.y1 - this.y0) * clamp((x - this.x0) / (this.x1 - this.x0), 0, 1); }
  }

  function overlaps(a, s) {
    return a.x < s.x + s.w - EPS && a.x + a.w > s.x + EPS && a.y < s.y + s.h - EPS && a.y + a.h > s.y + EPS;
  }

  /* Is there room for a box of this size here? One-way ledges and slopes never count as full. */
  function room(world, a, x, y, w, h, skip) {
    const l = x + EPS, r = x + w - EPS, t = y + EPS, b = y + h - EPS;
    for (const s of world.solids) {
      if (s === skip || s.oneway || !s.holds(a)) continue;
      if (l < s.x + s.w && r > s.x && t < s.y + s.h && b > s.y) return false;
    }
    return true;
  }
  const free = (world, a, x, y, skip) => room(world, a, x, y, a.w, a.h, skip);

  /* Is there room to be lifted onto something a little higher? */
  const headroom = (world, a, feet) => room(world, a, a.x, feet - a.h, a.w, Math.max(4, a.h - 12));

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

  /* Move up or down. Falling lands on ledges, slopes, and on a partner whose top will hold you. */
  function moveY(world, a, dy, skip) {
    if (!dy) return null;
    const l = a.x + EPS, r = a.x + a.w - EPS, bot = a.y + a.h;
    let to = a.y + dy, hit = null;
    for (const s of world.solids) {
      if (s === skip || !s.holds(a)) continue;
      if (r <= s.x || l >= s.x + s.w) continue;
      if (dy > 0) {
        if (bot <= s.y + EPS && to + a.h > s.y) { to = s.y - a.h; hit = s; }
      } else if (!s.oneway && a.y >= s.y + s.h - EPS && to < s.y + s.h) { to = s.y + s.h; hit = s; }
    }
    if (dy > 0) {
      const cx = a.x + a.w / 2;
      for (const n of world.lines) {
        if (n === skip || !n.holds(a) || !n.has(cx)) continue;
        const ny = n.yAt(cx), give = 5 + Math.abs((a.vx || 0) * n.slope);
        if (bot <= ny + give && to + a.h >= ny && (ny >= bot || headroom(world, a, ny))) { to = ny - a.h; hit = n; }
      }
      for (const p of world.players) {
        if (p === a || p === skip || p.ground === a || !p.carries(a)) continue;
        if (r <= p.x || l >= p.x + p.w) continue;
        if (bot <= p.y + 5 && to + a.h > p.y && (p.y >= bot || headroom(world, a, p.y))) { to = p.y - a.h; hit = p; }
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

  /* Move a solid. Riders come along and anyone in the way is pushed.
     Anyone with nowhere to go is reported as squashed. */
  function moveSolid(world, s, dx, dy) {
    if (!dx && !dy) return;
    const live = world.players.filter(a => !a.away);
    const riders = live.filter(a => a.ground === s);
    if (dy) {
      const oldTop = s.y;
      s.y += dy; s.dy += dy;
      for (const a of live) {
        if (riders.includes(a) || !s.holds(a)) continue;
        if (s.oneway) {
          const b = a.y + a.h;
          if (dy < 0 && a.vy >= dy && b <= oldTop + 1 && b > s.y && a.x + a.w > s.x + EPS && a.x < s.x + s.w - EPS) {
            carry(world, a, 0, s.y - b, s);
            a.ground = s; a.vy = 0;
          }
        } else if (overlaps(a, s)) {
          carry(world, a, 0, dy > 0 ? s.y + s.h - a.y : s.y - (a.y + a.h), s);
          if (overlaps(a, s)) world.emit('squash', { who: a.id });
          if (dy < 0) { a.ground = s; a.vy = Math.min(a.vy, 0); }
        }
      }
      for (const a of riders) { carry(world, a, 0, dy, s); if (!s.oneway && dy < 0 && overlaps(a, s)) world.emit('squash', { who: a.id }); }
    }
    if (dx) {
      s.x += dx; s.dx += dx;
      for (const a of live) {
        if (riders.includes(a) || s.oneway || !s.holds(a) || !overlaps(a, s)) continue;
        carry(world, a, dx > 0 ? s.x + s.w - a.x : s.x - (a.x + a.w), 0, s);
        if (overlaps(a, s)) world.emit('squash', { who: a.id });
      }
      for (const a of riders) carry(world, a, dx, 0, s);
    }
  }

  /* If something solid has appeared around someone, find the nearest gap for them. */
  function unstick(world, a) {
    if (free(world, a, a.x, a.y)) return true;
    for (let r = 2; r <= 90; r += 2) {
      for (const [ux, uy] of [[0, -1], [-1, 0], [1, 0], [0, 1], [-0.7, -0.7], [0.7, -0.7]]) {
        const x = a.x + ux * r, y = a.y + uy * r;
        if (free(world, a, x, y)) { a.x = x; a.y = y; return true; }
      }
    }
    return false;
  }

  /* Does the straight line between two points cross this box? */
  function crosses(x0, y0, x1, y1, s) {
    let t0 = 0, t1 = 1;
    const dx = x1 - x0, dy = y1 - y0;
    for (const [p, q] of [[-dx, x0 - s.x], [dx, s.x + s.w - x0], [-dy, y0 - s.y], [dy, s.y + s.h - y0]]) {
      if (Math.abs(p) < 1e-9) { if (q < 0) return false; continue; }
      const t = q / p;
      if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
      else { if (t < t0) return false; if (t < t1) t1 = t; }
    }
    return t1 > t0;
  }

  G.phys = { EPS, Solid, Line, overlaps, room, free, moveX, moveY, carry, moveSolid, unstick, crosses };
})(globalThis.G = globalThis.G || {});
