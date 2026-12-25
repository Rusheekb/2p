/* Builds src/fonts.css: the four typefaces, embedded, so the game needs no network.
   Usage: node tools/fonts.js <folder holding unpacked @fontsource packages> */
'use strict';
const fs = require('fs'), path = require('path');
const from = process.argv[2];
const want = [['Vast Shadow', 'vast-shadow', 'normal'], ['Ultra', 'ultra', 'normal'], ['IM Fell English', 'im-fell-english', 'normal'], ['IM Fell English', 'im-fell-english', 'italic'], ['League Gothic', 'league-gothic', 'normal']];
let css = '/* Vast Shadow, Ultra, IM Fell English and League Gothic, all under the SIL Open Font License 1.1.\n   Made by tools/fonts.js from the @fontsource packages. Do not edit by hand. */\n';
for (const [name, dir, style] of want) {
  const f = path.join(from, dir, 'package/files', `${dir}-latin-400-${style}.woff2`);
  css += `@font-face{font-family:"${name}";font-style:${style};font-weight:400;font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(f).toString('base64')}) format("woff2")}\n`;
}
fs.writeFileSync(path.join(__dirname, '../src/fonts.css'), css);
console.log('fonts.css', Math.round(css.length / 1024) + ' KB');
