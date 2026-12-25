/* gags.js: the closing jokes. Each is one old joke or saying, sawn in half.
   `a` speaks first and turns the other into `one`; the other answers and turns them into `two`.
   `past`: they go by each other, and stay where they got to.
   The pictures are in art/guises.js. */
(function (G) {
  'use strict';
  G.GAGS = {
    road: { a: 'edie', first: 'You’re a ROAD.', one: 'ROAD', second: 'You’re a CHICKEN.', two: 'CHICKEN' },
    bird: { a: 'gus', first: 'You’re an EARLY BIRD.', one: 'BIRD', second: 'You’re a WORM.', two: 'WORM' },
    shot: { a: 'edie', first: 'You’re a BIG SHOT.', one: 'CANNON', second: 'You’re FIRED.', two: 'BALL' },
    dear: { a: 'edie', first: 'You’re a DEAR.', one: 'DEER', second: 'You’re WELCOME.', two: 'MAT' },
    pyjamas: { a: 'gus', first: 'You’re the CAT’S…', one: 'CAT', second: '…PYJAMAS.', two: 'PYJAMAS' },
    couch: { a: 'edie', first: 'You’re a COUCH.', one: 'COUCH', second: 'You’re a POTATO.', two: 'POTATO' },
    cheese: { a: 'gus', first: 'You’re a MOUSE.', one: 'MOUSE', second: 'You’re a BIG CHEESE.', two: 'CHEESE' },
    blanket: { a: 'edie', first: 'You’re a WET BLANKET.', one: 'BLANKET', second: 'You’re a DRIP.', two: 'DRIP' },
    jar: { a: 'edie', first: 'You’re a DOOR.', one: 'DOOR', second: 'You’re AJAR.', two: 'JAR' },
    fish: { a: 'edie', first: 'You’re a BIG FISH.', one: 'FISH', second: 'You’re a SMALL POND.', two: 'POND' },
    storm: { a: 'gus', first: 'You’re a STORM.', one: 'STORM', second: 'You’re a TEACUP.', two: 'TEACUP' },
    ships: { a: 'gus', first: 'You’re a SHIP.', one: 'SHIP', second: 'So are YOU.', two: 'SHIP', quiet: true, past: true },
    biscuit: { a: 'edie', first: 'You’re my CUP OF TEA.', one: 'MUG', second: 'You take the BISCUIT.', two: 'BISCUIT' },
    soup: { a: 'edie', first: 'You’re the SOUP.', one: 'TUREEN', second: 'You’re a FLY.', two: 'FLY' },
    kettle: { a: 'gus', first: 'You’re a KETTLE.', one: 'KETTLE', second: 'Says the POT.', two: 'POT' },
    ham: { a: 'gus', first: 'You’re a HAM.', one: 'HAM', second: 'You’re a good EGG.', two: 'EGG' },
    school: { a: 'gus', first: 'You’re a ROAD.', one: 'ROAD', second: 'You’re a CHICKEN.', two: 'CHICKEN', quiet: true },
    dish: { a: 'edie', first: 'You’re a DISH.', one: 'DISH', second: 'You’re a SPOON.', two: 'SPOON' },
  };
  /* How long the drummer waits once a line like this has begun: until the last word is out. The House laughs with his cymbal, CYMBAL ticks later. */
  G.beat = line => G.util.clamp(Math.round(line.length * 2.9) - 12, 24, 90); G.CYMBAL = 14;
  /* What Gus forgot. Edie's player chooses it in the wings after act 1. */
  G.FLYING = ['PUDDING', 'PIANO', 'HADDOCK', 'TROUSERS', 'SNOWMAN'];
})(globalThis.G = globalThis.G || {});
