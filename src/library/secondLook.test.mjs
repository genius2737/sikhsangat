// The second look of 30 Dec 2026 at News, Search, Saved, Granths, Sehaj Paath and the Library: faults that must not come back.
// Run: node src/library/secondLook.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { SS, noneHint } from '../search/scopes.ts';
import { SOURCES } from '../sources/logic.ts';
import { S } from '../sources/strings.ts';
import { SOURCE_LABEL } from '../search/logic.ts';
import { findReciters } from '../paath/logic.ts';
import { PLAIN_TEXT } from '../chrome/plain/index.ts';
import { addToFavourites, cleanFav, createFolder, foldersShown } from '../favourites/logic.ts';
import { chromeText } from '../chrome/strings.ts';
import { ALWAYS_NAMED } from '../credits/records.ts';

const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');

// The Rehitnamas have one name: on their page, in Search, in Kirtan Pothi and in the dashboard's search.
const admin = createRequire(import.meta.url)('../../backend/adminsearch.js');
assert.deepEqual(SOURCE_LABEL.R, SOURCES.R);
assert.deepEqual(admin.SOURCE_LABEL.R, SOURCES.R);
for (const f of ['src/pothi/logic.ts', 'backend/pothi.js', 'backend/adminwordslong.js']) assert.doesNotMatch(read(f), /Rehitnamas and Panthic/, f);

// A number that is not found is not a spelling mistake.
for (const q of ['9999', '੯੯੯੯', '९९९९', ' 12 ']) assert.equal(noneHint(q, 'en'), SS.numberHint.en, q);
assert.equal(noneHint('anand 5', 'pa'), SS.noneHint.pa);
assert.match(read('src/search/Scoped.tsx'), /noneHint\(query, lang\)/);

// The recording list in the reader finds a name typed in any of the three scripts.
const rows = [{ value: 'a', label: 'Bhai TestA Singh', keywords: 'Bhai TestA Singh' }, { value: 'b', label: 'Bhai Harjinder Singh', keywords: 'Bhai Harjinder Singh' }];
for (const q of ['harjinder', 'ਹਰਜਿੰਦਰ', 'हरजिंदर']) assert.deepEqual(findReciters(rows, q).map((x) => x.value), ['b'], q);
assert.match(read('src/library/ReaderAudio.tsx'), /filter=\{findReciters\}/);

// The word-timed text of the player is paath: it is read, not sung.
assert.match(read('src/library/SyncedText.tsx'), /Gurbani, lit as it is read\./);
assert.doesNotMatch(read('src/library/SyncedText.tsx'), /as it is sung/);
for (const k of ['Gurbani, lit as it is read.', 'You can add at most 4 photos.']) assert.ok(PLAIN_TEXT[k]?.pa && PLAIN_TEXT[k]?.hi, k);

// The source of the Sehaj Paath is on the Credits page, not on its own page (owner, 29 Dec 2026).
assert.match(read('app/sehaj-paath.tsx'), /DEBUG && !hideDev\) \? `\$\{LICENCE\}\. \$\{SOURCE_FOLDER\}` : ''/);
assert.ok(ALWAYS_NAMED.some((s) => /GurmatVeechar\.com/.test(s)));
for (const l of ['en', 'pa', 'hi']) assert.doesNotMatch(S[l].keertanNote, /BaniDB|source|ਸਰੋਤ|स्रोत/);

// "Add to my Nitnem recordings" is written whole in the player, not cut as in a row of small chips.
assert.doesNotMatch(read('src/favourites/NitnemFolder.tsx'), /<ScrollRow compact/);

// Saved: the app's own folders show when something is in them; "Nitnem 0" beside saved Nitnem banis read as a fault.
const saved = cleanFav({ favorites: ['bani:2', 'bani:4'] });
assert.deepEqual(foldersShown(saved), []);
assert.deepEqual(foldersShown(saved, 'f-nitnem').map((f) => f.id), ['f-nitnem']); // the open one stays when it is emptied
assert.deepEqual(foldersShown(addToFavourites(saved, { key: 'track:a', title: 'A' }, ['f-nitnem'])).map((f) => f.id), ['f-nitnem']);
assert.deepEqual(foldersShown(createFolder(saved, 'Morning').slice).map((f) => f.name), ['Morning']); // a person's own folder always
assert.doesNotMatch(read('src/favourites/FavFolders.tsx'), /\{state\.favFolders\.map/);

// A ragi's name is written whole in the list of artists.
assert.doesNotMatch(read('app/library/artists.tsx'), /numberOfLines=\{lines\(2\)\}/);

// Saved: with only a Pangti of the day saved, the page does not say that nothing is saved.
assert.match(read('app/favorites.tsx'), /<FavFolders .*more=\{more\}/); assert.match(read('app/favorites.tsx'), /const more = hasQuotes;/); // the Pangtis; the shabads of Sankat Mochan Shabad are saved items like every other (src/rakhya/savedKey.test.mjs)
assert.match(read('src/favourites/FavFolders.tsx'), /items\.length === 0 \? more \? null :/);

// A saved recording: its album, asked by its id, and a clear word when it is gone.
const album = read('app/library/album.tsx');
assert.match(album, /getJson\(`track\/\$\{encodeURIComponent\(id\)\}`\)/);
assert.match(album, /album: x\.album, heading: x\.heading, q: x\.title/);
// Vyakhya: the name of the one who speaks is written whole, not "Giani Thakur Singh (Pat…".
for (const f of ['src/vyakhya/Panel.tsx', 'app/vyakhya/index.tsx']) assert.doesNotMatch(read(f), /<ScrollRow compact/, f);
// Ask: the name of the page an answer comes from is in the app language, for every kind of page.
const from = /const FROM: [^=]+= \{([^}]+)\}/.exec(read('src/ask/Pages.tsx'))[1].match(/'([^']+)'/g).map((x) => x.slice(1, -1));
assert.equal(from.length, 10);
for (const name of from) for (const l of ['pa', 'hi']) assert.notEqual(chromeText(l, name), name, `${name} in ${l}`);
// Sing: the sentence names the button as the button is written.
for (const what of ['words', 'recording']) for (const l of ['pa', 'hi']) assert.ok(chromeText(l, `The ${what} could not be loaded. Check the connection, then tap Try again.`).includes(`"${chromeText(l, 'Try again')}"`), `${what} in ${l}`);
console.log('ok  : second look');
