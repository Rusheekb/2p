# Building an act

How to add an act to *Call Me a Taxi* without touching the engine. Read `DESIGN.md` for the rules every scene keeps, `SCRIPT.md` for what happens, and `src/acts/act1.js` with `src/acts/act1.art.js` for a finished one. When this file and act 1 disagree, act 1 is right.

## 1. What an act is made of

| File | What it holds | Who loads it |
|---|---|---|
| `src/acts/actN.js` | The scenes: what stands where, who says what, what counts as done | The page and the tests. **Never touches art**: no `G.ink`, `G.props`, `G.people`, `G.scenery` at load time or in the rules |
| `src/acts/actN.art.js` | Painted cloths in `G.SETS`, and `G.artN`, the drawings its things use | The page only |
| `tests/acts/actN.bots.js` | Two pretend players for every scene | Tests and the camera |
| `tests/acts/actN.test.js` | One line: `require('../sit')('actN', require('./actN.bots'));` plus any tests of your own | `node --test` |

Things that draw themselves call into the art file: `draw(r) { G.art2.china(r, this); }`. `index.html` already lists every act's files.

**Code style.** Plain classic scripts, each wrapped in `(function (G) { 'use strict'; … })(globalThis.G = globalThis.G || {});`. No modules, no build step, no libraries. The page opens from `file://`. The rules are deterministic: no `Date`, no `Math.random` (use `w.rng` in rules, `k.rng` in drawings). Comments are short, dry and say why. No comment says who or what wrote the code.

## 2. The stage

World units are 960 × 540. `G.STAGE = { x: 96, y: 40, w: 768, h: 384, r: 864, floor: 424, tile: 24 }`. The players see x 96 to 864 and y 40 to 424. The name board covers the top middle down to about y 46. **There is no camera.** The scenery may move; the stage never does.

| | Edie (left keys, marigold) | Gus (right keys, teal) |
|---|---|---|
| Body | 22 × 52 | 34 × 84 |
| Runs | 3.45 a tick, stops at once | 2.7 a tick, takes a moment |
| Jumps | 98 up from the floor; plan gaps of 160 for her | a hop, 19 up; plan gaps of 64 for him |
| Weighs | 1 | 2 |
| Steps up | 7 | 9 (and heaves himself on to about 28 out of a hop) |

Nobody steps up on to a `oneway` ledge, however low: they walk past it and have to jump.

- **Edie, widest gap:** 206 on the level, 220 to a floor 40 lower, 236 to one 90 lower. **Up:** 98 to a one-way ledge, 111 on to a solid corner. Off his hat: 182 and 195, and up to 234 if he hops as she jumps. Off lamp-Gus: 294 and 307. Off the roof of a moving cab she clears 440 to 550.
- **Gus, widest gap:** 88, so a pothole is 96 or more. Stairs for him are at most 28 high and at least 40 deep, or he sticks. A cab spans 108 and falls into 112.
- **To stop Edie:** a wall of 120, 240 where Gus can stand beside it, or a gap of 250. No gap is a wall while Gus can be a TAXI under her, so give nobody a word that has no job in the scene.
- **Storeys 128 apart leave 116 of headroom:** she cannot stand on his hat there (136), and he cannot be a lamp (196).
- Gus reaches a tassel hung 108 above the boards he stands on. He holds it down with ↑.
- A fall costs 66 ticks under the stage, then the last firm place. If the partner bows within 60 ticks, it costs nothing.
- Under the stage (`y > w.killY`) is the only way to "die". To send somebody back for another reason: `w.fall(p, 'china')`.

**The words** (numbers in `src/core/words.js`): what a call turns the *partner* into.

| Word | Gus becomes | Edie becomes |
|---|---|---|
| TAXI | 108 × 54, drives 6.2; crosses gaps under 100 by not noticing them | 46 × 26 toy, 5.2; fits a 30-high tunnel; honks |
| LAMP | 34 × 196, cannot move, leans his light | 22 × 58, cannot move, reach 290 |
| ANVIL | 68 × 44, weight 8, breaks thin floors on a landing faster than 4.2 (or in three clangs), flattens people, ignores wind. It lands on whatever its middle is over (a thin part gets 12 px more on either side); if that gives way, it tips in and drops | 32 × 21, weight 2, ignores wind |
| FEATHER | 92 × 18, falls 0.95 a tick, steers 2.3, two puffs (↑), wind moves it; its top holds Edie, but it sinks faster with her on it | 42 × 12, falls 0.72, steers 2.7 |
| MOON | 84 × 84, climbs to y 104 and stays there, moves 2.1, ↑ shines (`p.lean` 0 to 1) | 34 × 34, the same but tiny |

A held word lasts exactly as long as the key. The word flies for 6 ticks. **Two calls that start within 30 ticks of each other burst: beep, beep, beep**, and both are mute for 24 ticks. So do two quick taps, if the second comes within 14 ticks of the first. The beeps mean "you both spoke at once" and nothing else, ever. Velvet between the caller's mouth and the partner: a new word never gets through, and one already held is lost after 20 ticks. Whoever goes on leaning on CALL after their word was lost, to the beeps, to velvet or to a fall, sees "let go" with their key over their head after 45 ticks (`p.lost`, `p.dead`); no scene has to do anything for that. `p.mute` counts down the ticks in which CALL does nothing; a million or more means that it is switched off for the whole scene, and then nobody is told to let go. A new word: `G.word(NAME, { how, does, tint, gus: {…}, edie: {…} })`; a new way of moving: `G.Player.prototype.<how> = function (pad, hit) {…}` in your own act file; its costume: `G.costumes.NAME = { draw(c, who, p, st) {…} }` in your art file; its card picture falls out of the costume, or set `G.CARDART.NAME = (r, mate, c) => {…}`. A word may be another size in one scene only: `w.sizes.SHEEP = { gus: {…} }` in `build`.

## 3. A scene

```js
G.scene({
  id: '2.1', act: 2, title: 'Attic Room', set: 'house', music: 'rooms', board: 'ROOMS TO LET',
  bill: { title: 'Rooms to Let', sub: 'No cats. No cooking.' },   // only on the first scene of an act: puts it in the menu
  dark: 0, foot: 1,                                               // how dark it starts; how bright the footlights are
  build(w, d) { /* what stands where; place both players */ },
  *play(d, w) { /* the scene, as a script that waits for the players; when it ends, the next scene opens */ },
  heard(d, e) { /* optional: every event, in the rules */ },
  seen(view, e) { /* optional: every event, for drawing only */ },
  after(view, d) { /* optional: draw on top of everything */ },
});
```

Everything else a scene may say about itself:

| Field | What it does |
|---|---|
| `deal: ['TAXI', null]` | The cards they hold when it opens (hers, his) |
| `board` | The name board: words, `' '` for blank, or `d => …` |
| `cut: true` | Straight in, without the scenery change |
| `whip: true` | The change is a fast one, sideways, and nobody lets go (the taxi ride) |
| `brisk: 2` | The prompter's cards come twice as fast |
| `cards: false` | No word cards on the pillars |
| `young: true` | They are seven |
| `dress: 'name'` | Other puppets for the two of them: `G.DRESS.name = who => puppet`, with `update(p, dt, view)`, `draw(c, x, y, p)` and `hand(p, back)` like `Puppet` in `src/art/people.js` (`hand` is where a string is held; `back` asks for the other hand). `G.DRESS.name.peep = (c, who, x, y, s, st) => {…}` is the face they show inside a costume |
| `words: ['MOON']` | Words dealt later on, so that their pictures are ready |
| `empty: 1`, `stays: 'hatman'`, `hat: 1` | An empty House; who is still in it; the hat left on a seat |
| `dark`, `foot`, `tone`, `penny` | The light it opens in; the colour of the dark; how far the colour has drained away |
| `music`, `level`, `speed`, `muffle`, `beds: { rain: 0.4 }` | The band, how loud and fast, heard through a wall or not, and the noises that go on underneath |
| `keysAt: { edie: { x, y }, gus: { x, y } }` | A fixed place for their lit keys. Without it they hang over the owner's head, or at their feet if there is no room or the other one's face is there |
| `keysLow: true` | Always at their feet: for a scene with something to read over their heads (the credits) |
| `at: 7.5` | Its place in the running order, when that is not simply its number |
| `save: false`, `last: true` | "Go on" does not bring anybody back here; the evening is over |
| `after(view, d)`, `edge(view, d, dt)` | Draw over everything; draw somebody sitting on the front of the stage |

**Between two scenes of one act** the old set goes up on its strings and the new one comes down: 74 ticks in which nothing else runs (44 for a `whip`, none for a `cut`). `build` runs before that, so put them where the new scene wants them and they will be seen walking there. `build(w, d)` also runs once early, on a copy, to draw the pictures ahead of time: anything a drawing needs to know belongs in `build`, not at the top of `play`.

**A scene without a theatre** (`bare: true`: the wings, the telephone, the last street) draws itself with `draw(view, d, dt)`. `near: { k, x, y }`, or a function that returns one, brings the picture closer; `view.seenAt(x, y)` says where a point of the world is on the screen; `glass(view, d)` goes over the picture and under the words. The prompter's card is not shown unless `after` calls `view.missCue(d)`. Balloons and lit keys keep off faces here as they do on the stage.

**In `*play`:** `yield 30` waits half a second, `yield () => test` waits until it is true, `yield* d.talk([...])` waits for the lines. The world keeps running the whole time.

### What the director can do
- **Cards and keys:** `d.cards(edieWord, gusWord)`; `d.glow(who, 'C' | 'J' | 'B' | 'LR', 'note')` lights a key over somebody's head, `d.dim()` puts them all out. Use a lit key for a *first time*, never as a crutch.
- **Talk:** `yield* d.talk([['gus', 'Same hat.'], 20, ['edie', 'DO you.', { mood: 'smug' }]])` stops for it (the players can still move). `d.chat([...])` talks over play; a new chat replaces the old; `d.hush()` ends it. `yield* d.when('gus', 'You could have written.')` lights his key and waits: the line is said when he presses it. **Nobody should go fifteen seconds without a key to press**, and long talk is the usual culprit. `d.speak(who, text, { life, mood, at: { x, y }, big, up, side })` is one line. `d.heckle(who, text)` is a voice from the House. A balloon hangs over the speaker's head and goes where they go. It moves up out of the way of another one and of the other player's face, and to one side, tail and all, when there is no room above: `side: -1` asks for the left. Only give it a place (`at`, a point or a function; `up`) if the pictures show that you must; `at() { return { x, y, push: 80 } }` keeps the tail at (x, y) and hangs the balloon 80 to the right of it; `{ x, y, side: -1 }` puts it on the left of the point, for a voice that comes through a door; `mouth: { x, y }` beside those says where the tail points, if that is somewhere else (`below: true` if it has to hang down to it). A voice from the stalls steps aside, to the left or the right, for whoever stands in front of it. Moods: plain glad laugh shout worry sad shut smug. A WORD IN CAPITALS is set in fat type.
- **Staging:** `d.still(true)` takes the keys away (for a second or two, no more); `yield* d.walk(who, x)`; `d.face(1, -1)`; `p.pose = 'offer'` (sit shrug wave shoes proud limp laugh offer phone reach stiff hide). `p.sunk = 20` says that they are sitting that much lower than they stand: balloons and lit keys come down with them, and they bow from the waist.
- **The House laughs when the line is over.** `d.laugh(0.6, 'You’re a LAMP!')` lets that line finish first; `d.laugh(0.4, 16)` waits sixteen ticks, which is right after a bump. In a `talk` or a `chat`, put `() => d.laugh(0.4, 'It WAS.')` in front of the line.
- **House and noises:** `d.laugh(0.3 … 1, after)`, `d.clap(…)`, `d.emit('cough' | 'rimshot' | 'drumroll')`, `d.sfx('name', { x })`, `d.freeze(5)`, `d.emit('jolt', { size: 4 })`, `d.band(piece, { level })`. A new `sfx` name needs a noise of its own in `src/core/foley.js`; `node tools/listen.js scene ID` says which are missing.
- **Light:** `d.light.darkTo`, `footTo`, `spotsTo`, `pennyTo`.
- **Hints:** `d.hint('a nudge', 'a clearer nudge', 'the answer')` starts the clock again (55, 95, 140 seconds), and so does giving the same cards twice running; `d.hint()` clears it. Cards that come *back* after others do not start it again: a pair who go round in circles between two situations are the ones who need help. If coming back to the same cards means that they have got somewhere, call `d.hint()` first. Each card stays up for as long as it takes to read and goes down again; the last one comes back every 45 seconds. It is held up below the stage, in front of the House, and hides nothing that matters. **Every stretch of play has one.** The third says exactly which player presses what. Write the usual keys (W, S, ↑, ↓): the card shows whatever they are really bound to. If the answer has come up three times and nothing has moved, a last card names the way to the menu (`d.door()`: a key, START, or the three lines at the top).
- **The end of a scene:** `d.marks(edieX, gusX, edieY, gusY)` then `yield* d.closing('couch')`. Marks 138 to 146 apart, the right-hand one at or left of x 800, with 120 clear above them. If there is a hole just behind a cross, whoever walks on past it stops at the edge. The first time an answer comes too soon, just right or too late, the prompter has a card for it (`d.timing`). The jokes are in `src/core/gags.js`: `name: { a, first, one, second, two }`, and `quiet` (no drums), `long` (how many ticks the picture stays) or `past` (they go by each other, and stay where they got to) if it wants them. What `one` and `two` look like is in `src/art/guises.js`.
- **Holding what is not a word:** a scene that wants CALL held for something else (the planks in 7.2) sets `w.holds = who => …`, so that a press-on, press-off key stays on for it.
- **The rest:** `d.pop('card text')`, `yield* d.secret('gus', { ask, lead, list, foot })`, `yield* d.write({ ask, list, max })` (a card to type on: it takes no letters until the keys that were held have been let go, and keys that are somebody's controls write nothing until the pen is down), `yield* d.card('notice', { title, text })`, `yield* d.number(2, 'Rooms to Let', 'No cats.')`, `yield* d.curtainDown()`, `d.regular('landlady')` (hatman, landlady, mother, nine, teacher), `d.fork(function* () {…})` for things that go on in the background, `d.until(test, limitTicks)`, `G.times(n)` ("three times").
- **Memory of the evening:** `d.memo` (word, told, front, special, regulars, notes, half) and `w.stats` (falls, covers, bows, calls, honks, beeps, gags, perfect), carried from scene to scene.

### What the world can build
- `w.floor(y, [[x0, x1], …])` with holes between; `w.walls()`, which returns the two of them, left and right; `w.solid(x, y, w, h, o)`; `w.ledge(x, y, w)` (stand on it, jump up through it); `w.ramp(x0, y0, x1, y1)`.
- Solid options: `skin` (stage board thin brick stone velvet lit iron grate crate none, or add your own to `G.scenery.SKIN` in the art file), `thin: 3` (breaks), `hush: true` (velvet: stops people and words), `cloth: true` (velvet that only hangs there: people walk past it, words still do not), `glow: true, on: false` (there only in the light, and 80 ticks after), `slip: 0..1`, `belt: speed`, `hung: true` (on strings), `only: 'edie'`, `oneway`, `tag: 'brief'` (never a safe place to come back to), `ent` (told of landings with `slam(w, p, v)`).
- `w.moveSolid(s, dx, dy)` carries whoever is on it. `w.drop(s)` removes it. `w.on(s)`, `w.load(s)` (weight, counting hats).
- `w.winds.push({ on, x, y, w, h, fx, fy, lee(p, w) {…} })`: moving air; `lee` returns true for somebody sheltered. Wind never pushes anybody faster than 4.
- `w.sky` (where moons hang), `w.moonride = true` (a moon normally carries nobody), `w.returnTo = p => ({ x, feet })`, `w.onFall = p => …` (the `fall` event says who, why, and in `as` what they were at the time), `w.hush = true` (calls cannot burst), `w.sees(x, y)`, `w.hears(p, q)`.
- Anything else is a thing: `w.add({ layer: 'mid', step(w) {}, late(w) {}, bow(w, p) {}, draw(r) {}, over(r) {}, glow(r) {}, light(r) {} })`. Layers: `back`, `mid`, `front`, `top`. `glow` is drawn over the dark. `light` returns pools of light: `{ x, y, r }`. Those are the names the World looks for (with `bow`, `layer` and `gone: true`, which removes it), so call your own flags something else. `late(w)` runs after everybody has moved, and is the place to look through `w.events`; an event sent from there is heard only by things that were added after this one.
- Ready-made: `G.Card` (a word lying about; `swap: true` changes it for yours), `G.Hands` (bow to lay your card down; `spot(w, p)` says where that is allowed), `G.Tassel` (`only: 'gus'` at floor − 108, or `only: 'edie'` at floor − 72), `G.Plate`, `G.Mover` (doors, lifts: set `.to` to 0 or 1), `G.Switch`, `G.Sign`, `G.Prop`, `G.Extra` (somebody else on the stage: `x, feet, to, speed, face, mood`).

## 4. Drawing

It all looks like a toy theatre: engraved black line, hatched shade, a wash of colour slightly out of register, a white cut edge. Bright, warm, readable. Pictures are drawn once and kept.

```js
const { P, PAL, STAGE: S } = G, { keep, bake, put } = G.ink, X = G.scenery;
A.kettle = (r, o) => put(r.c, keep('act2/kettle', () => bake(-20, -36, 40, 38, k => {
  k.shape('M-14 0Q-18 -22 0 -24Q18 -22 14 0Z', { tint: 'iron', tone: 'round', gap: 1.6, hw: 0.8, w: 1.4 });
}, { card: 1.4, seed: 7 })), o.x, o.y);
```

- `bake(x, y, w, h, k => …, { card, seed, grain })`: the box must contain the whole drawing or it is cut off. `keep(name, …)`: one name per picture, so put anything that changes it into the name.
- `k.shape(outline, { tint, tone, gap, hw, angle, w, dark, cross })`, `k.line(outline, width)`, `k.solid(outline, colour, alpha)`, `k.hatch`, `k.dots`, `k.text(s, x, y, size, { font, color })`, `k.at(x, y, () => …, scale, turn)`. Path strings know only **M L H V Q C Z**. Shapes: `P.rect circle oval poly open arc star scallop`. Tones: `r l t b br round column even soft`.
- Colours: `ink card shade crimson carmine rose wine gamboge straw honey emerald sap bottle prussian sky teal mist night sienna umber sand flesh blush slate iron pearl plum`. **Teal belongs to Gus and marigold (gamboge) to Edie.** Do not paint a large prop in either.
- Fonts: `display`, `fat`, `text`, `gothic`.
- A set: `G.SETS.house = { cloth() { return X.cloth('house', (k, c) => {…}); }, back(r, d) {}, front(r) {}, glow(r) {} }`. Helpers: `X.sky`, `X.cloud`, `X.terrace`, `X.shop`, `X.windowPane`. Cloths are paler than the actors, so actors always stand out. Leave the area behind the action calm.
- In a drawing `r.c` is the canvas, `r.t` the time in ticks, `r.world`, `r.d`, `r.pos(thing)` a smooth position. Move a picture with `put(c, picture, x, y, { turn, sx, sy, alpha })`; never re-bake it every frame.
- One of the two by themselves, on a poster or in a window: `G.people.portrait(c, who, mood, x, y, size, look, bare)`. `G.people.head` alone has no pupils, because those go in live.
- Effects: `r.puff(x, y, n, size)`, `r.burst(x, y, radius, tint)`, `r.shards(x, y, n, size)`, `r.jolt(n)`; from the rules, `d.emit('puff', { x, y, n })` and `d.emit('burst', { x, y, r })`.
- The costumes of the closing jokes are in `src/art/guises.js`, and so is the table of how tall each one is (`TALL`): that is where the balloon hangs.
- Text people must read is at least 15 units high. `G.props.layout` breaks it into lines of about the same length. No flashing faster than three times a second.
- Never change the game from a drawing. Ease with `r.dt`, not with a counter: a drawing may happen twice in a tick or not at all.
- Pictures that nothing has used since the act before last are thrown away, so a drawing may be made again. It must come out the same.
- A machine that cannot draw forty pictures a second is given fewer dots, by itself (`keepUp` in `src/main.js`). So count on units, never on pixels of the canvas.

### Sound

The game never waits for a sound, and a drawing never makes one. Everything is worked out from the events: `d.sfx('kettle', { x })` plays the noise called `kettle` in `src/core/foley.js`, and an event whose `kind` is the name of a noise plays by itself. A name nobody has written is silence. To add one, write `P.name = (h, o) => {…}` beside the others; `h` has the wood, the metal, the wind and the rest of the props table.

- `node tools/listen.js sfx kettle` measures one and says if it is too loud, too long or clicks; `--wav` writes it out for somebody to hear.
- `node tools/listen.js scene 2.1` acts the scene out and says whether anybody can hear the words over it.
- The three beeps (the note G) are the engaged tone. Nothing else in the game may sound like them.

## 5. Rules of thumb

1. **Nobody can do it alone**, and each player has something to *decide*, not just a key to hold.
2. Both players are moving within ten seconds of the curtain. No stretch longer than about 20 seconds without something to do.
3. A scene is one idea: shown once safely, asked once properly, twisted once. 60 to 120 seconds for two people who have not seen it.
4. **It can never get stuck.** After any order of actions, either player falling at any moment, the scene can still be finished. Doors that shut behind one person, cards out of reach, and lifts that leave are the usual traps.
5. Failing is funny, quick and near. Never send anybody further back than the last idea.
6. The joke is in the picture first and the line second. Lines are short: under about 45 letters, under about 8 words if they come during play. Nobody explains a joke.
7. A required moment never needs more than two keys held at once on one keyboard side: one direction or jump, plus CALL.
8. Timing windows are generous: never under 20 ticks for something the players had to agree on.
9. Everything the script needs the players to see is between x 110 and 850, y 60 and 420.

## 6. Pretend players

`tests/acts/actN.bots.js` exports `{ '2.1': { *edie(me, w, d) {…}, *gus(me, w, d) {…} }, … }`. Each yields the keys it is holding, once a tick: `yield R | J`. `K` has habits to borrow: `K.to(me, x)`, `K.run(me, w, x)` (jumps holes), `K.wait(n, keys)`, `K.until(test, keys, limit)`, `K.tap(key)`, `K.mount(me, w, gus)`, `K.toward(me, x)`. Taking marks, answering closing jokes and pressing through cards is done for you; pressing a lit key in the middle of play is not.

- `node --test tests/acts/act2.test.js` sits through every scene with both, then with each of them missing. `TELL=1` prints how long each took.
- `node tools/film.js 2.1 out.png` acts the scene out in the real page and takes eight pictures. `node tools/film.js 2.1 out.png 60,400,say:china,+20` picks the moments; `--big` looks closely; `--ask` leaves a card up that wants something typed. Then **look at the pictures**. Most faults are only visible there: words over faces, a prop cut off, somebody standing a foot above a table, a joke hidden behind a balloon.
- Write cheat bots too: what if she never calls, he rides, they both stand on the lift?
- `node tools/evening.js` plays the whole evening on the page itself, by key events, and stops at the first thing that goes wrong; `node tools/evening.js 2.1 3.1` plays one act. It is the only test in which each scene starts from whatever the one before it left behind.

## 7. Before you call it done

- [ ] Every scene finishes with both, and with neither alone.
- [ ] Every scene filmed and looked at: start, middle, each new idea, each joke, the end. No page errors.
- [ ] Every stretch has three hints, and the third is right.
- [ ] Tried to break it: fall at the worst moment, let go early, call at the same time, walk away, stand in the door.
- [ ] Lines and hints match `SCRIPT.md` word for word. If the game is better, change the script.
- [ ] An act stays in its own four files. If the engine is at fault, mend the engine, not the act.
