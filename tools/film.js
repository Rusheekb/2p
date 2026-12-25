/* film.js: lets two pretend players act out a scene in the real page, and takes pictures.
   node tools/film.js 1.2 out/prefix 60,200,400 [width height scale]
   Times are ticks (60 a second). "auto:8" takes eight pictures, evenly spaced, over the whole scene.
   "say:TAXI" takes one when somebody says a line with TAXI in it. Times may be mixed: 60,say:lamp,900 */
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
(async () => {
  const [, , id, out, when, w, h, k] = process.argv;
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: +w || 960, height: +h || 540 }, deviceScaleFactor: +k || 1 });
  const errs = []; page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_FILE_NOT_FOUND/.test(m.text())) errs.push(m.text()); });
  await page.goto('file://' + root + '/index.html?scene=' + id + '&open=1');
  await page.waitForFunction(() => globalThis.G && G.ready, null, { timeout: 25000 });
  const act = 'act' + id.split('.')[0].replace(/\D/g, ''), src = f => fs.readFileSync(path.join(root, 'tests', f), 'utf8');
  const total = await page.evaluate(([id, bots, mine, when]) => {
    const game = G.game; game.frame = () => {}; const mods = {}, load = Object.assign(() => G, { rules: () => G, core: () => G });
    const run = (code, name) => { const m = { exports: {} }; new Function('module', 'exports', 'require', code)(m, m.exports, n => (n === './load' ? load : n === '../bots' ? mods.bots : {})); return (mods[name] = m.exports); };
    run(bots, 'bots'); const pair = run(mine, 'mine')[id], K = mods.bots.K; if (!pair) throw new Error('no bots for ' + id);
    const F = window.FILM = { t: 0, over: false, said: '' };
    const d = game.d, start = d.index; let wd = null, run2 = null, man = null; game.todo = [];
    const n = g => { if (!g) return 0; const r = g.next(); return r.done ? 0 : r.value | 0; };
    F.step = quiet => {
      const w = d.world; if (w !== wd) { wd = w; run2 = { e: pair.edie(w.edie, w, d), g: pair.gus(w.gus, w, d) }; man = { e: K.manners(w.edie, w, d), g: K.manners(w.gus, w, d) }; }
      const who = d.sheet || d.gag || d.marksAt ? man : run2, v = game.view; if (!quiet) v.before(d); d.step(n(who.e), n(who.g)); F.t++; F.said = '';
      if (d.index !== start || d.done) { F.over = true; return; }
      if (!quiet) { v.after(d); v.t++; for (const p of d.world.players) v.pup[p.id].update({ vx: p.vx, vy: p.vy, ground: p.ground, face: p.face, bow: p.bow, pose: p.reaching ? 'reach' : p.pose, calling: !!p.call, cx: p.cx, y: p.y, flung: p.flung, flat: p.flat, mood: p.mood }, 1); }
      for (const e of d.events) if (e.kind === 'line') F.said += e.text;
    };
    F.draw = () => { const v = game.view, t = v.t; v.draw(d, 1, 0.001); v.t = t; };
    if (/auto/.test(when)) { /* a rehearsal in the dark, to see how long it takes */ const e = new mods.bots.Rehearsal(id, pair); return e.ticks; }
    return 0;
  }, [id, src('bots.js'), src('acts/' + act + '.bots.js'), when]);
  let marks = when.split(','); const auto = marks.find(m => m.startsWith('auto')); if (auto) { const n = +auto.split(':')[1] || 8; marks = Array.from({ length: n }, (_, i) => Math.round(((i + 0.5) / n) * total)); }
  let i = 0; for (const m of marks) {
    const r = await page.evaluate(m => { const F = window.FILM, say = m.startsWith && m.startsWith('say:') ? m.slice(4).toLowerCase() : null, to = say ? 0 : +m; let n = 0; while (!F.over && n++ < 20000 && (say ? !F.said.toLowerCase().includes(say) : F.t < to)) F.step(); if (say) for (let q = 0; q < 24 && !F.over; q++) F.step(); if (!F.over) F.draw(); return { t: F.t, over: F.over }; }, String(m));
    if (r.over) { console.log('over at tick ' + r.t); break; }
    const f = `${out}-${i++}.png`; await page.screenshot({ path: f }); console.log(path.basename(f), 'tick', r.t);
  }
  if (errs.length) console.log([...new Set(errs)].slice(0, 6).join('\n')); await b.close(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error(e.message.split('\n').slice(0, 4).join('\n')); process.exit(1); });
