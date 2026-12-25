/* Loads the game's plain scripts into Node, in the order the page loads them. */
'use strict';
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const seen = new Set();
module.exports = function load(...names) {
  for (const n of names) {
    if (seen.has(n)) continue;
    seen.add(n);
    if (n.startsWith('acts/') && !fs.existsSync(path.join(root, 'src', n + '.js'))) continue;      // not written yet
    vm.runInThisContext(fs.readFileSync(path.join(root, 'src', n + '.js'), 'utf8'), { filename: n + '.js' });
  }
  return globalThis.G;
};
module.exports.core = () => module.exports('core/util', 'core/physics', 'core/words', 'core/player', 'core/world');
module.exports.rules = () => module.exports('core/util', 'core/physics', 'core/words', 'core/gags', 'core/player', 'core/world', 'core/things', 'core/director');
module.exports.root = root;
