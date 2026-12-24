// backend/ragidisplay.js: how ragi, reciter and jatha names are shown (20 Dec 2026).
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { NAMES, tidy, shownName, ownerChosen } = require('./ragidisplay');
let n = 0;
const ok = (name, f) => { f(); n++; };

ok('the names the owner pointed at read clearly', () => {
  assert.strictEqual(shownName('Giani Ram Singh Ji'), 'Giani Ram Singh');
  assert.strictEqual(shownName('Avtar Singh (Badni Kalan Wale)'), 'Avtar Singh (Badni Kalan Wale)');
  assert.strictEqual(shownName('Indira Prasad Sawaiya'), ''); // a bani, not a person: shown as not known
  assert.strictEqual(shownName('Darshan Singh (Dhakki Sahib Wale) Taksali Nitnem'), 'Darshan Singh (Dhakki Sahib Wale)');
  assert.strictEqual(shownName('Gaini Thakur Singh Ji'), shownName('Giani Thakur Singh Ji'));
});
ok('every listed name is in the one style', () => {
  for (const [raw, shown] of Object.entries(NAMES)) {
    assert.ok(!/\b(ji|jee|valeh|vale)\b\s*(\(|$)/i.test(shown), `${raw}: no Ji or Vale at the end`);
    assert.ok(!/\b(nitnem|santhya|asa di war|asa di var|2nd)\b/i.test(shown), `${raw}: no series word`);
    assert.ok(!/^(gaini|gyani|professor|kavishr)\b/i.test(shown), `${raw}: one spelling of the title`);
    assert.strictEqual((shown.match(/\(/g) || []).length, (shown.match(/\)/g) || []).length, `${raw}: brackets close`);
    assert.strictEqual(shownName(shown), shown, `${raw}: shown name stays as it is`);
  }
});
ok('no title is added and no surname changed', () => {
  for (const [raw, shown] of Object.entries(NAMES)) {
    if (!shown) continue;
    const t = (s) => (/^(bhai|giani|gyani|gaini|prof|professor|sant|baba|dhadi|kavishr|kavishar|nihang|bibi|dr)\b/i.exec(s) || [''])[0].toLowerCase();
    if (!t(raw)) assert.ok(!/^(Bhai|Giani|Prof\.|Sant|Baba|Kavishar|Bibi|Dr\.)\s/.test(shown) || /^bhindran/i.test(raw), `${raw}: no title added`);
  }
});
ok('a new name gets the same rules', () => {
  assert.strictEqual(tidy('Bhai Gurdev Singh Ji Ludhiana Wale'), 'Bhai Gurdev Singh (Ludhiana Wale)');
  assert.strictEqual(tidy('GYANI SANT SINGH MASKEEN'), 'Giani Sant Singh Maskeen');
  assert.strictEqual(tidy('Bhai Avtar Singh Ji Tav Prasad Savaiye'), 'Bhai Avtar Singh');
  assert.strictEqual(tidy('Jarnail Singh-Damdami Taksal Nitnem'), 'Jarnail Singh (Damdami Taksal)');
  assert.strictEqual(tidy('Kavishr Jagir Singh & Party'), 'Kavishar Jagir Singh and Party');
  assert.strictEqual(tidy('Some Album Name'), 'Some Album Name'); // not a person: left as it came
  assert.strictEqual(tidy('ਭਾਈ ਅਵਤਾਰ ਸਿੰਘ'), 'ਭਾਈ ਅਵਤਾਰ ਸਿੰਘ'); // Gurmukhi kept exactly
  assert.strictEqual(tidy(''), '');
  assert.strictEqual(tidy('Giani Ji'), 'Giani Ji'); // a title alone stays as it came
  assert.strictEqual(tidy('Bhai Sahib Singh'), 'Bhai Sahib Singh'); // Sahib is the name
  assert.strictEqual(tidy('Bhai Sahib Jasbir Singh'), 'Bhai Jasbir Singh');
  assert.strictEqual(tidy('Bhai sadha singh'), 'Bhai Sadha Singh');
  assert.strictEqual(tidy('Bhai Gurdev Singh (Hazuri Raagi)'), 'Bhai Gurdev Singh (Hazoori Ragi)');
  assert.strictEqual(tidy('AVTAR SINGH'), 'Avtar Singh'); // capitals fixed in a person's name
  assert.strictEqual(tidy('HUM CHAKAR GOBIND KE'), 'HUM CHAKAR GOBIND KE'); // not a person: left as it came
});
ok('the owner\'s own choice is never changed', () => {
  const owned = ownerChosen({ merges: { 'Giani Ram Singh Ji': ['Ram Singh'] }, moves: { 'library:abc': { to: 'Bhai Jarnail Singh (Damdami Taksal Wale) 2nd', base: 'x' } } });
  assert.strictEqual(shownName('Giani Ram Singh Ji', owned), 'Giani Ram Singh Ji');
  assert.strictEqual(shownName('Bhai Jarnail Singh (Damdami Taksal Wale) 2nd', owned), 'Bhai Jarnail Singh (Damdami Taksal Wale) 2nd');
  assert.strictEqual(ownerChosen(null).size, 0);
  assert.ok(ownerChosen({}, { tracks: { abcdefabcdef: { artist: 'Bhai Gurdev Singh Ji' } } }).has('Bhai Gurdev Singh Ji')); // typed in the Artists screen
});
ok('wired into every screen through the server and the app', () => {
  const srv = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
  assert.match(srv, /canon: \(name\) => shownRagi\(ragiStore\.canon\(name\)\)/);
  assert.match(srv, /nameOf: \(id, base\) => shownRagi\(ragiStore\.nameOf\(id, base\)\)/);
  assert.match(srv, /artist: rename\.nameOf\(`list:\$\{r\.id\}`/);
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'src', 'raginame', 'logic.ts'), 'utf8'), /shownName\(raw\)/);
});
console.log(`ragidisplay: ${n} tests passed`);
