'use strict';
const { K } = require('../bots'); const { C } = K;
module.exports = { '0': { *edie() { yield* K.wait(60); yield* K.tap(C, 6); for (;;) yield 0; }, *gus() { yield* K.wait(90); yield* K.tap(C, 6); for (;;) yield 0; } } };
