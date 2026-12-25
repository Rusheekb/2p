/* film.js: two pretend players act out a scene in the real page, and this takes the pictures.

     node tools/film.js 1.2 out.png              eight pictures, spread over the whole scene, on one sheet
     node tools/film.js 1.2 out.png auto:12      twelve of them
     node tools/film.js 1.2 out.png 60,400,say:lamp,say:worm
     node tools/film.js 1.2 out.png 400 --big    one picture, twice the size, to look closely
     node tools/film.js 7.5 out.png next:10,next:200 --on    carry on through the scenes that follow: ten ticks into
                                                 the next one, and two hundred into the one after that

   Times are ticks, 60 to the second. "say:lamp" waits until somebody says a line with "lamp" in it; "+20" is twenty ticks after the last one.
   With --ask, a card that wants something typed on it stays up for two seconds before it is filled in.
   Anything that goes wrong in the page is printed, and the tool ends with an error. */
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
(async () => {
  const args = process.argv.slice(2), big = args.includes('--big'), on = args.includes('--on'), ask = args.includes('--ask'), [id, out, when = 'auto:8'] = args.filter(a => !a.startsWith('--'));
  if (!id || !out) { console.log('node tools/film.js SCENE out.png [times] [--big]'); process.exit(1); }
  const file = /^\d/.test(id) ? 'act' + parseInt(id, 10) : 'wings', src = f => fs.readFileSync(path.join(root, 'tests', f), 'utf8');
  const botsFile = 'acts/' + file + '.bots.js', mine = src(botsFile), also = [...mine.matchAll(/load\('acts\/(\w+)'\)/g)].map(m => m[1]);
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: big ? 2 : 1 });
  /* Other acts may be half written. Leave them out. */
  await page.route(/src\/acts\/[\w.]+\.js/, r => { const n = /acts\/(\w+)/.exec(r.request().url())[1]; if (n === file || also.includes(n)) r.continue(); else r.fulfill({ contentType: 'text/javascript', body: '' }); });
  const errs = []; page.on('pageerror', e => errs.push(e.message + '\n' + (e.stack || '').split('\n').slice(1, 4).join('\n')));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_FILE_NOT_FOUND|ERR_FAILED/.test(m.text())) errs.push(m.text()); });
  await page.goto('file://' + root + '/index.html?scene=' + id + '&open=1');
  await page.waitForFunction(() => globalThis.G && G.ready, null, { timeout: 25000 }).catch(() => { throw new Error('the page never got ready. ' + errs.join('\n')); });
  await page.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });          // no fading in: the picture as it is
  const total = await page.evaluate(([id, bots, mine, when, on, ask]) => {
    const game = G.game, mods = {}, load = Object.assign(() => G, { rules: () => G, core: () => G }); game.frame = () => {};
    const run = (code, name) => { const m = { exports: {} }; new Function('module', 'exports', 'require', code)(m, m.exports, n => (/load$/.test(n) ? load : /bots$/.test(n) ? mods.bots : {})); return (mods[name] = m.exports); };
    run(bots, 'bots'); const pair = run(mine, 'mine')[id], K = mods.bots.K; if (!pair) throw new Error('no pretend players for ' + id);
    if (game.d.def.id !== id) throw new Error('no scene ' + id);
    Object.assign(game.d.memo, mods.mine.memo, pair.memo);
    { const v = game.view, d = game.d; v.t = 0; v.rng = new G.util.Rng(31); v.house = new v.house.constructor(); v.reset(); d.world = null; d.open(d.index, true); d.curtain = d.curtainTo = 1; }          // from the top, knowing what they know, and the same every time
    const F = window.FILM = { t: 0, over: false, said: '', opened: 0 }, d = game.d, start = F.at = d.index; let wd = null, play = null, man = null; game.todo = [];
    const n = g => { if (!g) return 0; const r = g.next(); return r.done ? 0 : r.value | 0; };
    if (d.game) d.game = { ui: ask ? { write: o => game.ui.write(o) } : null };                            // nobody is here to type
    let card = 0; F.step = () => {
      if (ask && game.ui.writing) { F.t++; F.said = ''; if (++card > 120) { card = 0; const f = document.querySelector('#write .line'), i = f.querySelector('input'); i.value = i.value || i.placeholder || 'KEITH'; f.querySelector('button').click(); } return; }
      const w = d.world; if (w !== wd) { wd = w; const two = mods.mine[d.def.id] || {}; play = { e: two.edie && two.edie(w.edie, w, d), g: two.gus && two.gus(w.gus, w, d) }; man = { e: K.manners(w.edie, w, d), g: K.manners(w.gus, w, d) }; }
      const own = (pair.own || mods.mine.own), who = d.sheet || d.gag || (d.marksAt && !own) ? man : play, v = game.view; v.before(d); d.step(n(who.e), n(who.g)); F.t++; F.said = '';
      if (d.index !== F.at) { F.at = d.index; F.opened = F.t; }
      if (d.done || (d.index !== start && !(on && mods.mine[d.def.id]))) { F.over = true; return; }
      v.after(d); v.t++; for (const p of d.world.players) v.puppet(p.id).update({ vx: p.vx, vy: p.vy, ground: p.ground, face: p.face, bow: p.bow, sunk: p.sunk, pose: p.reaching ? 'reach' : p.pose, calling: !!p.call, cx: p.cx, y: p.y, flung: p.flung, flat: p.flat, mood: p.mood }, 1);
      for (const e of d.events) if (e.kind === 'line') F.said += e.text;
    };
    F.draw = () => { const v = game.view, t = v.t; v.near = null; v.draw(d, 1, 0.001); v.t = t; };
    if (/auto/.test(when)) { const e = new mods.bots.Rehearsal(id, pair); return e.done ? e.ticks : -e.ticks; }
    return 0;
  }, [id, src('bots.js'), mine, when, on, ask]);
  if (total < 0) console.log('the pretend players did not finish it; showing the first ' + -total + ' ticks');
  let marks = when.split(','); const auto = marks.find(m => m.startsWith('auto')); if (auto) { const n = +auto.split(':')[1] || 8; marks = Array.from({ length: n }, (_, i) => Math.round(((i + 0.5) / n) * Math.abs(total))); }
  const shots = [];
  for (const m of marks) {
    const r = await page.evaluate(m => { const F = window.FILM, say = m.startsWith('say:') ? m.slice(4).toLowerCase() : null; let n = 0, to = say ? 0 : m[0] === '+' ? F.t + +m : +m; if (m.startsWith('next:')) { const was = F.opened; while (!F.over && F.opened === was && n++ < 20000) F.step(); to = F.t + +m.slice(5); } while (!F.over && n++ < 20000 && (say ? !F.said.toLowerCase().includes(say) : F.t < to)) F.step(); if (say) for (let q = 0; q < 24 && !F.over; q++) F.step(); if (!F.over) F.draw(); return { t: F.t, over: F.over }; }, String(m));
    if (r.over) { console.log('the scene was over by tick ' + r.t + ', looking for ' + m); break; }
    shots.push({ t: r.t, png: await page.screenshot() });
  }
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  if (shots.length === 1) fs.writeFileSync(out, shots[0].png);
  else if (shots.length) {
    const cols = 2, W = 860, H = Math.round(W * 9 / 16) + 22, rows = Math.ceil(shots.length / cols), s = await b.newPage({ viewport: { width: cols * W, height: rows * H }, deviceScaleFactor: 1 });
    await s.setContent('<body style="margin:0;background:#fff;font:14px sans-serif;display:grid;grid-template-columns:repeat(' + cols + ',' + W + 'px)">' + shots.map(x => `<div style="height:${H}px"><div style="height:20px;padding:1px 6px">tick ${x.t}</div><img style="width:${W}px;display:block" src="data:image/png;base64,${x.png.toString('base64')}"></div>`).join('') + '</body>');
    await s.waitForFunction(() => [...document.images].every(i => i.complete)); await s.screenshot({ path: out });
  }
  console.log(out, shots.map(x => x.t).join(' ')); if (errs.length) console.log('WENT WRONG:\n' + [...new Set(errs)].slice(0, 6).join('\n'));
  await b.close(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error(String(e.message).split('\n').slice(0, 6).join('\n')); process.exit(1); });
