# Call Me a Taxi

A comedy for two people and one keyboard.

> "Call me a taxi!"
> "You're a taxi!"

And he is, for as long as she holds the word.

![A toy theatre street. Edie holds a string with the word TAXI on it, and at the other end Gus is a taxi, half way up a ramp](docs/pictures/taxi.jpg)

Edie Tuck and Gus Bolster were a double act. They have not spoken for thirteen years. Tonight they have one toy theatre, one evening, and a card each with a word on it.

**Hold your word and your partner turns into it, and steers.** Let go and they stop. You can never turn yourself into anything: whatever you need to be, somebody else has to say it. And only one of you can speak at a time. If you both start at once, nobody is anything, and you get three beeps.

There is no way to play it alone. It takes about an hour, in eight short acts with an interval.

## Playing it

You need two people and a computer. Download or clone this folder and open `index.html` in a browser. There is nothing to install or build, and it never uses the network.

|  | Edie (left hand side) | Gus (right hand side) |
|---|---|---|
| Walk | `A` `D` | `←` `→` |
| Jump, or do what a feather or a taxi does | `W` | `↑` |
| Bow, which is more useful than it sounds | `S` | `↓` |
| **CALL: hold it to keep the word going** | `Space` (or `E`, `Q`, `F`) | `Enter` (or `,` `.` `M`) |

`Esc` opens the menu.

- **Gamepads.** One or two. Press any button on a pad to sit down with it: stick or cross to walk, A to jump, down to bow, any other button or trigger to CALL. With one pad, whoever is on the keyboard can use either half. The settings can put a pad down again.
- **Touch.** On a tablet, buttons appear in the bottom corners, one set each. It works on a phone, but you will be very close together.
- **Stopping and starting.** It saves after every scene. The running order, in the menu, starts any act you have already reached.
- **Stuck?** The prompter puts up a card if you have been at it for a while: first a nudge, then a clue, then what to do. The menu has "Ask the prompter for a hint", and "Skip this scene. Nobody will mention it."

If two of you do not play games equally often, the menu can help either of you separately: words that last a moment longer after you let go, and a CALL key that is press-on, press-off instead of held. It can also do larger speech, no shaking or flashing, separate sound levels, and new keys for everything.

**Does the keyboard drop keys?** Many cheap ones cannot feel four keys at once. The menu has a test. If yours fails it, use press-on, press-off, or give one of you a gamepad.

## What is in here

> **The documents give the whole story away, and it is worth not knowing.** Play it first.

| | |
|---|---|
| [`docs/DESIGN.md`](docs/DESIGN.md) | What the game is, and why it is built this way |
| [`docs/RESEARCH.md`](docs/RESEARCH.md) | What makes the well-loved two-player games work, with sources, and what this one took from each. The fifteen reports behind it are in `docs/research` |
| [`docs/SCRIPT.md`](docs/SCRIPT.md) | The evening, scene by scene, with every line |
| [`docs/BUILDING.md`](docs/BUILDING.md) | How to write a scene: words, bodies, things, drawing, sound |
| `src/core` | The rules: movement, words, scenes, input, and the sound machine. It knows nothing about pictures |
| `src/acts` | The scenes. `act3.js` is what happens and `act3.art.js` is what it looks like |
| `src/render`, `src/art` | The pen: every picture is drawn by the program, on paper that it also draws |
| `tests`, `tools` | See below |

Plain scripts, no packages, no build step. The same keys always give the same evening, to the tick, which is what makes it possible to test.

## Checking it

```bash
node --test tests/*.test.js tests/acts/*.test.js
```

The rules, and then every scene played through by two pretend players, and again with one of them missing: if a scene can be finished by one person, that is a failure. (All but the credits.) It needs Node 20 or later and nothing else.

The tools want [Playwright](https://playwright.dev) and a Chromium for it.

```bash
node tools/evening.js
```

Plays the whole evening on the page itself, in a browser, by sending it key events, from the first ring to the last window.

```bash
node tools/film.js 2.3 out.png auto:8
```

Makes a strip of eight pictures from a scene, as two sensible people would play it.

```bash
node tools/listen.js scene 2.3
```

Measures the sound of a scene: how loud, how crowded, and whether anybody can hear what is being said.

## What has not been done

- **No two people have played it yet.** Pretend players have played it thousands of times, but they do not laugh, argue or get lost. How long it takes, how hard it is and when the hints come are judgements, drawn from the research, not from watching anybody.
- **Nobody has listened to it.** The band, the voices and the noises are all made by the program, and have been measured but not heard.
- **It has not been on a Mac, on Windows or on a real tablet.** The whole evening has been played by machine in Chromium 159, Firefox 162 and WebKitGTK 2.52 (Safari's engine), on Linux, and came out the same in all three.

## Made with

The lettering is Vast Shadow, IM Fell English and League Gothic (SIL Open Font License) and Ultra (Apache License 2.0). The Fell Types are digitally reproduced by Igino Marini, www.iginomarini.com. The licences are in [`src/fonts.txt`](src/fonts.txt).

Everything else, the words, the pictures, the music and the program, was made for this by an AI. Nothing else was borrowed.
