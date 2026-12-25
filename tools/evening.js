/* evening.js: two pretend players sit down at the page itself and play the whole evening, by sending it key events,
   from the first telephone call to the last window. It is the only thing here that plays the scenes in order,
   carrying everything over from one to the next, so it finds what the single acts cannot.

     node tools/evening.js                 all of it
     node tools/evening.js 1.1 2.1         from one scene until another is reached
     node tools/evening.js --shots DIR     and a picture of the middle of every scene

   It prints how long each scene took, says what went wrong, and ends with an error if anything did. */
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const root = path.join(__dirname, '..'), args = process.argv.slice(2), at = args.indexOf('--shots'), shots = at >= 0 ? args.splice(at, 2)[1] : null, [from, to] = args;
const LIMIT = 60 * 60 * 6;                                           // six minutes is too long for anybody to be stuck

(async () => {
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 960, height: 540 } }), errs = [];
  page.on('pageerror', e => errs.push(e.message + '\n' + (e.stack || '').split('\n').slice(1, 5).join('\n'))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto('file://' + root + '/index.html'); await page.waitForFunction(() => globalThis.G && G.ready);
  const files = fs.readdirSync(path.join(root, 'tests/acts')).filter(f => /\.bots\.js$/.test(f)), read = f => fs.readFileSync(path.join(root, 'tests', f), 'utf8');
  await page.evaluate(([kit, mine, from]) => {
    const game = G.game, load = Object.assign(() => G, { rules: () => G, core: () => G }), run = (code, need) => { const m = { exports: {} }; new Function('module', 'exports', 'require', code)(m, m.exports, need); return m.exports; };
    game.frame = () => {}; const bots = run(kit, () => load), K = bots.K, pairs = {}; for (const code of mine) { const m = run(code, () => bots); for (const id in m) if (m[id] && (m[id].edie || m[id].gus)) pairs[id] = m[id]; }
    const E = window.EVENING = { t: 0, all: 0, log: [], bad: null, over: false, at: -1 }, down = new Set(), who = ['edie', 'gus']; let world = null, play = null, man = null;
    const key = (code, on) => { if (down.has(code) === on) return; if (on) down.add(code); else down.delete(code); window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code, bubbles: true, cancelable: true })); };
    const press = (seat, mask) => { for (const a of ['L', 'R', 'J', 'B', 'C']) key(G.input.keys[seat][a][0], !!(mask & G.BTN[a])); };
    const next = g => { if (!g) return 0; const r = g.next(); return r.done ? 0 : r.value | 0; };
    /* the card on the title screen, and the ones backstage, want something from both hands */
    const plain = function* () { for (let i = 0; ; i++) yield i % 40 < 3 ? K.C : 0; };
    E.step = () => {
      const d = game.d, w = d.world, id = d.def.id;
      if (d.index !== E.at) { E.at = d.index; E.t = 0; E.log.push({ id, ticks: 0, falls: 0 }); }
      if (game.ui.writing) { const f = document.querySelector('#write .line'), i = f.querySelector('input'); if (!i.value) i.value = who[E.all % 2] === 'edie' ? 'Gravy' : 'Trousers'; f.querySelector('button').click(); }
      if (w !== world) { world = w; const p = pairs[id]; play = p ? { edie: p.edie && p.edie(w.edie, w, d), gus: p.gus && p.gus(w.gus, w, d) } : { edie: plain(), gus: plain() }; man = { edie: K.manners(w.edie, w, d), gus: K.manners(w.gus, w, d) }; }
      const own = pairs[id] && pairs[id].own, turn = d.sheet || d.gag || (d.marksAt && !own) ? man : play; let a = 0, c = 0;
      try { a = next(turn.edie); c = next(turn.gus); } catch (e) { E.bad = id + ' at tick ' + E.t + ': ' + e.message; return; }
      press(0, a); press(1, c); game.view.busy = false; game.tick(); E.t++; E.all++; const n = E.log[E.log.length - 1]; n.ticks = E.t; n.falls = game.d.world.stats.falls.edie + game.d.world.stats.falls.gus;
    };
    E.go = n => { for (let i = 0; i < n && !E.bad; i++) { E.step(); if (E.all % 90 === 0) game.view.draw(game.d, 1, 1); if (game.d.index !== E.at) { E.over = game.d.index === 0; break; } } return { id: game.d.def.id, was: E.log[E.log.length - 1], bad: E.bad, over: E.over, all: E.all, saved: game.saved.evening && game.saved.evening.scene, lines: game.d.lines.map(l => l.who + ': ' + l.text), at: ['edie', 'gus'].map(p => { const q = game.d.world[p]; return [p, q.cx | 0, q.feet | 0, q.shape || '']; }) }; };
    if (from) game.go(G.sceneAt(from));
  }, [read('bots.js'), files.map(f => read('acts/' + f)), from]);

  /* The camera takes its time in some scenes, and hardly a frame is drawn here: put it where it is going. */
  const picture = async file => { await page.evaluate(() => { const v = G.game.view; v.nearOf = null; v.draw(G.game.d, 1, 1); }); await page.screenshot({ path: file }); };
  let r; const t0 = Date.now(), looks = {}; if (shots) fs.mkdirSync(shots, { recursive: true });
  for (;;) {
    r = await page.evaluate(() => window.EVENING.go(300)); const s = r.was;
    /* five seconds in, ten, and twenty: the last of them is kept */
    if (shots && r.id === s.id && !r.over && !r.bad && [1, 2, 4].includes(looks[s.id] = (looks[s.id] || 0) + 1)) await picture(path.join(shots, s.id + '.png'));
    if (r.id !== s.id || r.over) { console.log(s.id.padEnd(9), String(Math.round(s.ticks / 60)).padStart(4) + 's', '  falls so far', s.falls, r.saved ? '' : '  (nothing saved)'); if (r.over || r.id === to) break; }
    if (r.bad || s.ticks > LIMIT) { console.log('STUCK in', s.id, 'after', Math.round(s.ticks / 60) + 's.', r.bad || '', '\n  ', JSON.stringify(r.at), r.lines.join(' / ')); await picture(path.join(shots || require('os').tmpdir(), 'stuck.png')); errs.push('did not finish'); break; }
  }
  const secs = Math.round(r.all / 60); console.log('altogether', Math.floor(secs / 60) + ' min ' + (secs % 60) + ' s of playing, in', Math.round((Date.now() - t0) / 1000) + 's');
  if (errs.length) console.log('WENT WRONG:\n' + [...new Set(errs)].slice(0, 8).join('\n')); await b.close(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error(String(e.message).split('\n').slice(0, 8).join('\n')); process.exit(1); });
