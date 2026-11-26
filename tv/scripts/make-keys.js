// Writes the TV's on-screen keyboard layouts (tv/app/data/keys.js) from the in-app keyboard's layouts
// (backend/keyboard.js, the one copy the phone and the dashboard share), so a key types the same letters everywhere.
// The TV page is plain ES5 and backend/keyboard.js is not, so the TV gets the layouts as data.
//   node tv/scripts/make-keys.js      (npm run tv:keys; tv/tests/logic.test.mjs checks the file is up to date)
const fs = require('fs');
const path = require('path');
const K = require('../../backend/keyboard.js');

function layouts() {
  const out = {};
  for (const lang of K.LANGS) {
    out[lang] = {};
    for (const page of K.PAGES) out[lang][page] = K.LAYOUTS[lang][page].map((row) => row.slice());
  }
  return { langs: K.LANGS.slice(), label: { ...K.LANG_LABEL }, name: { ...K.LANG_NAME }, layouts: out };
}

function fileText() {
  return '// Made by tv/scripts/make-keys.js from backend/keyboard.js. Do not edit by hand: run npm run tv:keys.\n' +
    `window.TV_KEYS = ${JSON.stringify(layouts())};\n`;
}

if (require.main === module) {
  const file = path.join(__dirname, '..', 'app', 'data', 'keys.js');
  fs.writeFileSync(file, fileText());
  console.log(`Wrote ${file}`);
}
module.exports = { layouts, fileText };
