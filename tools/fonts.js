/* Builds src/fonts.css: the four typefaces, embedded, so the game needs no network; and src/fonts.txt, their licences.
   Usage: node tools/fonts.js <folder holding unpacked @fontsource packages> */
'use strict';
const fs = require('fs'), path = require('path');
const from = process.argv[2];
const want = [['Vast Shadow', 'vast-shadow', 'normal'], ['Ultra', 'ultra', 'normal'], ['IM Fell English', 'im-fell-english', 'normal'], ['IM Fell English', 'im-fell-english', 'italic'], ['League Gothic', 'league-gothic', 'normal']];
let css = '/* Vast Shadow, IM Fell English and League Gothic (SIL Open Font License 1.1) and Ultra (Apache License 2.0).\n   The licences are in fonts.txt. Made by tools/fonts.js from the @fontsource packages. Do not edit by hand. */\n';
for (const [name, dir, style] of want) {
  const f = path.join(from, dir, 'package/files', `${dir}-latin-400-${style}.woff2`);
  css += `@font-face{font-family:"${name}";font-style:${style};font-weight:400;font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(f).toString('base64')}) format("woff2")}\n`;
}
fs.writeFileSync(path.join(__dirname, '../src/fonts.css'), css);
/* and the licences, which have to go wherever the letters go */
const line = '='.repeat(78), text = [...new Set(want.map(([name, dir]) => `${line}\n${name}\n${line}\n\n` + fs.readFileSync(path.join(from, dir, 'package/LICENSE'), 'utf8').trim() + '\n'))].join('\n\n');
fs.writeFileSync(path.join(__dirname, '../src/fonts.txt'), 'The typefaces in fonts.css, and the licences they come under.\nThe letters are unchanged but for the packing: Latin only, as supplied by the @fontsource packages.\n\n\n' + text);
console.log('fonts.css', Math.round(css.length / 1024) + ' KB');
