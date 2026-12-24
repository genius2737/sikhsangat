// The Credits data: rows with an empty field are never shown, audio needs a written Yes, and every picture is recorded.
// Run: npm run test:credits
import assert from 'node:assert/strict';
import { AUDIO_SOURCES, FONTS, KHANDA_CREDIT, audioShown, cleanRows, fontsShown, photosShown, PHOTOS } from './records.ts';

assert.equal(cleanRows([{ id: 'a', title: 'T', by: ' ', licence: 'L', link: 'u' }]).length, 0, 'a blank field hides the row');
assert.equal(cleanRows([{ id: 'a', title: 'T', by: 'B', licence: 'L', link: 'u' }]).length, 1);
assert.ok(audioShown().every((a) => a.writtenYes), 'only audio with a written Yes is listed');
assert.ok(AUDIO_SOURCES.some((a) => !a.writtenYes) ? audioShown().length < AUDIO_SOURCES.length : true);
assert.equal(fontsShown().length, FONTS.length, 'every font row is complete');
assert.ok(FONTS.every((f) => /Open Font Licence/.test(f.licence)));
assert.equal(photosShown().length, PHOTOS.length, 'every picture has title, author, licence, link and date');
assert.ok(KHANDA_CREDIT.includes('freesvg.org/sikh-emblem') && KHANDA_CREDIT.includes('Fred the Oyster') && KHANDA_CREDIT.includes('2014'));

// Earlier point of the critique: the credits of the map and of BaniDB wherever their data shows. One line per screen.
const { readFileSync } = await import('node:fs');
const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
for (const [f, credit] of [
  ['app/credits.tsx', /BANIDB_CREDIT[\s\S]*ct\(OSM_CREDIT\)/], ['app/settings.tsx', /Gurbani text from BaniDB\. Gurdwara data © OpenStreetMap contributors/],
  ['app/gurdwaras.tsx', /<OsmCredit \/>/], ['app/my-gurdwaras.tsx', /<OsmCredit \/>/], ['app/historic-gurdwaras.tsx', /Maps: © OpenStreetMap contributors/],
  ['src/Reader.tsx', /Text courtesy of BaniDB/], ['app/sggs.tsx', /courtesy of BaniDB/], ['app/names.tsx', /BaniDB/], ['app/daily-hukamnama.tsx', /BaniDB/], ['app/daily-quote.tsx', /BaniDB/], ['app/status-cards.tsx', /BaniDB/],
  ['app/sangrand.tsx', /Text from BaniDB/], ['app/pothi/shabad.tsx', /BaniDB/], ['src/library/SyncedText.tsx', /Text: BaniDB/], ['src/library/KirtanLines.tsx', /Text: BaniDB/],
]) assert.match(read(f), credit, `${f} shows no credit`);
console.log('ok  : credits rows');
