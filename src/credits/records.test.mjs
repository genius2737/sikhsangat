// The Credits data: rows with an empty field are never shown, audio needs a written Yes, and every picture is recorded.
// Run: npm run test:credits
import assert from 'node:assert/strict';
import { ALWAYS_NAMED, AUDIO_SOURCES, FONTS, KHANDA_CREDIT, audioShown, cleanRows, fontsShown, namedSources, photosShown, PHOTOS } from './records.ts';

assert.equal(cleanRows([{ id: 'a', title: 'T', by: ' ', licence: 'L', link: 'u' }]).length, 0, 'a blank field hides the row');
assert.equal(cleanRows([{ id: 'a', title: 'T', by: 'B', licence: 'L', link: 'u' }]).length, 1);
assert.ok(audioShown().every((a) => a.writtenYes), 'only audio with a written Yes is listed');
assert.ok(AUDIO_SOURCES.some((a) => !a.writtenYes) ? audioShown().length < AUDIO_SOURCES.length : true);
assert.equal(fontsShown().length, FONTS.length, 'every font row is complete');
assert.ok(FONTS.every((f) => /Open Font Licence/.test(f.licence)));
assert.equal(photosShown().length, PHOTOS.length, 'every picture has title, author, licence, link and date');
assert.ok(KHANDA_CREDIT.includes('freesvg.org/sikh-emblem') && KHANDA_CREDIT.includes('Fred the Oyster') && KHANDA_CREDIT.includes('2014'));

// Every source is named on the Credits page, and no more on the pages themselves (owner, 29 Dec 2026).
const { readFileSync } = await import('node:fs');
const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
assert.match(read('app/credits.tsx'), /BANIDB_CREDIT[\s\S]*MEANINGS_CREDIT[\s\S]*namedSources\([\s\S]*ct\(OSM_CREDIT\)/);
assert.match(read('app/credits.tsx'), /toPictures\(content\.pictures\)/, 'the pictures, each with its maker, licence and page');
for (const [f, gone] of [
  ['app/settings.tsx', /Gurbani text from BaniDB/], ['app/gurdwaras.tsx', /OsmCredit/], ['app/my-gurdwaras.tsx', /OsmCredit/], ['app/gurdwara-map.tsx', /OsmCredit/], ['app/historic-gurdwaras.tsx', /OpenStreetMap contributors/],
  ['app/sggs.tsx', /courtesy of BaniDB/], ['app/sangrand.tsx', /Text from BaniDB/], ['app/radio.tsx', /<Credit>/], ['app/library/index.tsx', /<Credit>/], ['src/library/components.tsx', /creditIn/], ['src/kirtanlibrary/KirtanLibraryView.tsx', /<Credit>/],
  ['src/listen/NowPlaying.tsx', /creditIn/], ['src/library/SyncedText.tsx', /BaniDB\./], ['src/library/KirtanLines.tsx', /Text: BaniDB/], ['src/discover/Picture.tsx', /pictureCredit/], ['src/officiallinks/OfficialLinks.tsx', /<Credit>/],
]) assert.doesNotMatch(read(f), gone, `${f} still shows a credit`);
const named = namedSources({ radio: [{ credit: 'Desi Radio (desiradio.org.uk)' }, { credit: 'SikhNet Radio (play.sikhnet.com)' }, { credit: 'Source: desi radio (desiradio.org.uk).' }], kirtan: 'x', vyakhya: [{ source: 'Gurmat Veechar' }] });
assert.deepEqual(named.slice(ALWAYS_NAMED.length).map((s) => s.toLowerCase()), ['desi radio (desiradio.org.uk)', 'gurmat veechar'], 'each named once, whatever list it comes from');
// No button leads from a recording to its source (owner, 31 Dec 2026), so whoever the starter lists play from is named here.
const seed = (f) => JSON.parse(read(`src/data/seed/${f}.json`)), rowsOf = (f) => { const j = seed(f); return Array.isArray(j) ? j : Object.values(j).filter(Array.isArray).flat(); };
const page = namedSources(Object.fromEntries(['radio', 'kirtan', 'bani_audio', 'vyakhya', 'harmonium_melodies'].map((k) => [k, rowsOf(k)]))).join('\n').toLowerCase();
const short = (c) => c.replace(/^YouTube( channel)?:? /, '').replace(/^Source: /i, '').split(/ \(|, | \| /)[0].trim().toLowerCase();
for (const f of ['radio', 'kirtan', 'bani_audio', 'vyakhya', 'granth_audio', 'kirtan_links', 'katha_links', 'paath_links', 'rakhya_links', 'history_links', 'meditative_links']) {
  const from = [...new Set(rowsOf(f).map((r) => r.credit || r.source || '').filter((c) => c && c !== 'Our own copy of this recording.'))];
  assert.ok(from.length, `${f}: no sources read`);
  for (const c of from) assert.ok(page.includes(short(c)), `${f}: ${c} is not named on Credits`);
}
console.log('ok  : credits rows');
