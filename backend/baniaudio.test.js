// Bani audio gaps (backend/baniaudio.js). Run: node baniaudio.test.js
const assert = require('assert');
const b = require('./baniaudio');
const fs = require('fs');
const path = require('path');

// Which bani a Library title names (backend/baniaudio.js matchTitle). [title, bani id, reader may follow by length]
const YES = [
  // Japji Sahib (2)
  ['Japji Sahib', 2, true], ['Jap Ji Sahib', 2, true], ['Sri Jap Ji Sahib', 2, true], ['Japjee Sahib', 2, true], ['Japuji Sahib', 2, true],
  ['Japu Ji Sahib', 2, true], ['Jap.Ji.Sahib', 2, true], ['01 Japji Sahib - Bhai Harbans Singh', 2, true], ['Japji Sahib (Giani Thakur Singh)', 2, true],
  ['Japji Sahib 2011', 2, true], ['Japji Sahib - Bhai Anand Singh', 2, true], ['Japji Sahib Part 2', 2, false], ['Japji Sahib 2', 2, false],
  ['Japji Sahib Kirtan (Advanced)', 2, false],
  // Jaap Sahib (4)
  ['Jaap Sahib', 4, true], ['Jaap', 4, true], ['Jaap Sahib - Bhai Jarnail Singh', 4, true], ['Sri Jaap Sahib Ji', 4, true], ['Jap Sahib', 4, true],
  ['Jaap Sahi', 4, true], ['Jaapu Sahib', 4, true], ['Jaap Sahib Part 2', 4, false], ['Jaap Sahib Side B', 4, false],
  // Tav-Prasad Savaiye (6) and the Deenan set (7)
  ['Tav Prasad Savaiye', 6, true], ['Tva Prasaad Svaiye', 6, true], ['Twaprasad Swayai', 6, true], ['Tvaprasaad Savaiye', 6, true],
  ['Tav Parsad Savaiye', 6, true], ['Tavai Prasaadh Savaiye', 6, true], ['Tav Prasad Swaiye (Sravag Sudh)', 6, true],
  ['Tva Prasad Svaiye (Deenan)', 7, true], ['Savaiye Deenan Ki', 7, true],
  // Chaupai Sahib (9) and Akal Ustat (29, its Chaupai 8)
  ['Chaupai Sahib', 9, true], ['Choupai Sahib', 9, true], ['Choupaee Sahib', 9, true], ['Chaupaee Sahib', 9, true], ['Chaupayee Sahib', 9, true],
  ['Chopay Sahib', 9, true], ['Choupi Sahib', 9, true], ['Benti Choupai', 9, true], ['Benti Chaupai Sahib', 9, true], ['Kabyo Bach Benti Chaupai', 9, true],
  ['Akal Ustat Chaupai', 8, true], ['Akal Ustat', 29, true],
  // Anand Sahib (10)
  ['Anand Sahib', 10, true], ['Aanad Sahib', 10, true], ['Anandu Sahib', 10, true], ['Sri Anand Sahib - Bhai Gurpreet Singh', 10, true],
  ['Anand Sahib (6 Pauris)', 10, false], ['Anand Sahib Part 1', 10, false],
  // Rehras Sahib (21)
  ['Rehras Sahib', 21, true], ['Rehras  Sahib', 21, true], ['Rehraas Sahib', 21, true], ['Rahiras Sahib', 21, true], ['Sampuran Rehiraas Sahib', 21, true],
  ['Sodar Rehras', 21, true], ['So Dar Rehras Sahib', 21, true], ['Raharaas Saahib', 21, true], ['Rehras Sahib (Live)', 21, true],
  // Kirtan Sohila (23): "Kirtan" is the bani's name here, not a sung version
  ['Kirtan Sohila', 23, true], ['Kirtan Sohilaa', 23, true], ['Keertan Shoila', 23, true], ['Kirtan Sohelia', 23, true], ['Kirtan Sohela', 23, true],
  ['Sohila Sahib', 23, true],
  // Sukhmani Sahib (31)
  ['Sukhmani Sahib', 31, true], ['Sukhmani Sahib - Bhai Ragbhir Singh', 31, true], ['Sukhmani Sahib Part 3', 31, false], ['Sukhmani Sahib Ashtpadi 1-8', 31, false],
  ['Sukhmani Sahib Vol 2', 31, false],
  // Asa di Vaar (90, sung) and Ardas (24): played, never moved along by length
  ['Asa Di Vaar', 90, false], ['Asa Ki Var Part 1', 90, false], ['Ardas', 24, false], ['Ardaas', 24, false],
];
for (const [title, id, follow] of YES) assert.deepStrictEqual(b.matchTitle(title), { baniId: id, follow }, title);
const NO = [
  // talk about a bani, lessons and simran are not a reading of it
  'Japji Sahib Katha', 'Japji Sahib Viakhya', 'Jaap Sahib Vyakhya Sahit', 'Sukhmani Sahib Arth', 'Japji Sahib Santhya Part 1', 'Learn Japji Sahib',
  'Rehras Sahib (Intro)', 'Japji Sahib Steek', 'Waheguru Simran',
  // chanting, other banis, people and places
  'Mool Mantar Jaap', 'Waheguru Jaap', 'Gurmantar Jaap', 'Sri Anandpur Sahib', 'Anand Karaj', 'Laavan Anand Karaj', 'Bhai Anand Singh',
  'Rara Sahib Wale', 'Sukhmana Sahib', '33 Savaiye', 'Sri Mukhvak Savaiye', 'Savaiye Mahalle Pehle Ke', 'Shabad Hazare', 'Chandi Di Vaar',
  'Dukh Bhanjani Sahib', 'Jap', 'Japu',
  // two banis in one title, compilations, nothing
  'Japji Sahib and Jaap Sahib', 'Japji Sahib, Jaap Sahib, Tav Prasad Savaiye', 'Anand Sahib & Ardas', 'Tav Prasad Chaupai', 'Nitnem', 'Panj Bania',
  'Kirtan (Advanced)', '', 'Part 2', '02',
];
for (const title of NO) assert.strictEqual(b.baniOfTitle(title), null, `no bani: "${title}"`);
// A chant or another bani's Chaupai that only shares a word: never the bani.
for (const title of ['Jaap Waheguru', 'Jaap Waheguru Ji', 'Jaap Mool Mantar', 'Jap Naam', 'Bachitar Natak Chaupai', 'Ram Avtar Chaupai', 'Charitro Pakhyan Chaupai']) {
  assert.strictEqual(b.baniOfTitle(title), null, `no bani: "${title}"`);
}
// Titles in Gurmukhi read by the same rules and guards.
const GUR_YES = [
  ['ਜਪੁਜੀ ਸਾਹਿਬ', 2, true], ['ਜਪੁ ਜੀ ਸਾਹਿਬ', 2, true], ['ਜਪੁਜੀ ਸਾਹਿਬ ੨੦੧੧', 2, true], ['ਜਪੁਜੀ ਸਾਹਿਬ ੨', 2, false], ['Japji Sahib ਜਪੁਜੀ ਸਾਹਿਬ', 2, true],
  ['ਸ੍ਰੀ ਜਾਪੁ ਸਾਹਿਬ', 4, true], ['ਜਾਪੁ ਸਾਹਿਬ - ਭਾਈ ਜਰਨੈਲ ਸਿੰਘ', 4, true], ['ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ', 6, true], ['ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ (ਦੀਨਨ ਕੀ)', 7, true],
  ['ਚੌਪਈ ਸਾਹਿਬ', 9, true], ['ਬੇਨਤੀ ਚੌਪਈ', 9, true], ['ਅਨੰਦ ਸਾਹਿਬ', 10, true], ['ਅਨੰਦੁ ਸਾਹਿਬ', 10, true], ['ਰਹਿਰਾਸ', 21, true],
  ['ਰਹਰਾਸਿ ਸਾਹਿਬ', 21, true], ['ਸੋਦਰੁ ਰਹਰਾਸਿ', 21, true], ['ਕੀਰਤਨ ਸੋਹਿਲਾ', 23, true], ['ਸੁਖਮਨੀ', 31, true], ['ਸੁਖਮਨੀ ਸਾਹਿਬ - ਭਾਈ ਗੁਰਪ੍ਰੀਤ ਸਿੰਘ', 31, true],
  ['ਸੁਖਮਨੀ ਸਾਹਿਬ ਭਾਗ ੨', 31, false], ['ਸੁਖਮਨੀ ਸਾਹਿਬ ਅਸ਼ਟਪਦੀ ੧', 31, false], ['ਸੁਖਮਨੀ ਸਾਹਿਬ ਕੀਰਤਨ', 31, false], ['ਅਕਾਲ ਉਸਤਤਿ', 29, true],
  ['ਆਸਾ ਦੀ ਵਾਰ', 90, false], ['ਅਰਦਾਸ', 24, false],
];
for (const [title, id, follow] of GUR_YES) assert.deepStrictEqual(b.matchTitle(title), { baniId: id, follow }, title);
for (const title of ['ਜਪੁਜੀ ਸਾਹਿਬ ਕਥਾ', 'ਜਪੁਜੀ ਸਾਹਿਬ ਵਿਆਖਿਆ', 'ਜਪੁਜੀ ਸਾਹਿਬ ਸੰਥਿਆ', 'ਸੁਖਮਨੀ ਸਾਹਿਬ ਅਰਥ', 'ਵਾਹਿਗੁਰੂ ਸਿਮਰਨ', 'ਮੂਲ ਮੰਤ੍ਰ ਜਾਪ', 'ਜਾਪ ਵਾਹਿਗੁਰੂ',
  'ਸ੍ਰੀ ਅਨੰਦਪੁਰ ਸਾਹਿਬ', 'ਅਨੰਦ ਕਾਰਜ', 'ਜਪੁਜੀ ਸਾਹਿਬ ਅਤੇ ਜਾਪੁ ਸਾਹਿਬ', 'ਜਪੁ', 'ਨਿਤਨੇਮ', 'ਭਾਗ ੨']) {
  assert.strictEqual(b.baniOfTitle(title), null, `no bani: "${title}"`);
}
assert.deepStrictEqual(b.matchTitle('ਭਾਗ ੨', 'ਸੁਖਮਨੀ ਸਾਹਿਬ'), { baniId: 31, follow: false }, 'a Gurmukhi part with its album');
assert.ok(!b.TITLE_BANIS.includes(0), 'the "another bani" marker is never listed as a bani');
// The title alone names no bani but is a part: the album says which, and the reader does not follow by length.
assert.deepStrictEqual(b.matchTitle('Part 2', 'Sukhmani Sahib'), { baniId: 31, follow: false });
assert.deepStrictEqual(b.matchTitle('02', 'Jaap Sahib'), { baniId: 4, follow: false });
assert.strictEqual(b.baniOfTitle('Part 1', 'Japji Sahib Santhya'), null, 'a santhya album is not a reading');
assert.strictEqual(b.baniOfTitle('Japji Sahib', 'Nitnem Santhya'), null);
assert.strictEqual(b.baniOfTitle('Dhan Guru', 'Sukhmani Sahib'), null, 'the album is read only for a title that is just a part');
// Every whole-title name of the first version still matches its bani.
const OLD = { 2: ['japji sahib', 'jap ji sahib', 'sri jap ji sahib', 'japjee sahib', 'japuji sahib'], 4: ['jaap sahib', 'jaap sahi', 'jap sahib'],
  6: ['tav prasad savaiye', 'twaprasad swayai', 'tvaprasaad savaiye', 'tav parsad savaiye', 'tva prasaad svaiye'],
  9: ['chaupai sahib', 'choupai sahib', 'choupaee sahib', 'chaupaee sahib', 'chopay sahib', 'choupi sahib', 'benti choupai'], 10: ['anand sahib', 'aanad sahib'],
  21: ['rehraas sahib', 'rehras sahib', 'rahiras sahib', 'sampuran rehiraas sahib'], 23: ['sohila sahib', 'kirtan sohelia', 'kirtan sohila', 'kirtan sohela', 'keertan shoila'], 31: ['sukhmani sahib'] };
for (const [id, names] of Object.entries(OLD)) for (const n of names) assert.strictEqual(b.baniOfTitle(n), Number(id), n);
for (const id of [2, 4, 6, 7, 8, 9, 10, 21, 23, 24, 29, 31, 90]) assert.ok(b.TITLE_BANIS.includes(id), `title matches defined for bani ${id}`);
// Added 24 Dec 2026 (the Paath audio rows of docs/bani-audio-missing.md): full names only, the guards above still hold.
const MORE_YES = [
  // A name ending in a number ("P-10", "Mahalla 5", "Mahala 9") reads as a part (PART), so the reader does not follow it
  // by length: the cautious side, as before.
  ['Shabad Hazare P-10', 5, false], ['Shabad Hazare Patshahi 10', 5, false], ['13. Shabad Hazare Patsahi 10 - Dussehra Mahattam Paath 2019', 5, true],
  ['Siri Guru Granth Sahib - 190 Funhey Mahalla 5 Ang1361', 17, true], ['Phunhe Mahalla 5', 17, false],
  ['Siri Guru Granth Sahib - 191 Choubolay Mahalla 5 Ang1363', 18, true], ['Chaubole Mahalla 5', 18, false],
  ['Shastar Naam Mala', 19, true], ['Aarti Aarta', 22, true], ['Aarti Aarta Kirtan', 22, false],
  ['Salok Mahala 9', 30, false], ['Salok Mohalla 9', 30, false], ['Shlok Mehla 9', 30, false], ['Nove Mahalle De Salok', 30, true],
  ['Siri Guru Granth Sahib - 202 Salok Mahalla 9 Ang1426', 30, true],
  ['Siri Guru Granth Sahib - 126 Raag Ramkalee Ang923 Sadd', 46, true], ['Ramkali Sadd', 46, true], ['Ugardanti', 53, true], ['Ugradanti', 53, true],
  ['Siri Guru Granth Sahib - 193 Salok Sheikh Farid Ke Ang1377', 78, true], ['Salok Baba Farid Ji', 78, true],
  ['Siri Guru Granth Sahib - 130 Raag Ramkalee Ang947 Ramkalee Ki Vaar M3', 99, true], ['Ramkali Ki Vaar Mahalla 5', 100, false],
  ['Ramkalee Ki Vaar Rai Balvand', 101, true],
];
for (const [title, id, follow] of MORE_YES) assert.deepStrictEqual(b.matchTitle(title), { baniId: id, follow }, title);
for (const title of ['Shabad Hazare', 'Sadd', 'Sad Song', 'Aarti', 'Ramkali Ki Vaar', 'Shastar', 'Farida Bure Da Bhala Kar', 'Salok Bhagat Kabir Jio Ke',
  'Salok Vaaran Te Vadeek', 'Salok Mahalla 9 Katha', 'Salok Sheikh Farid Viakhya', 'Gauri Ki Vaar Mahalla 5']) {
  assert.strictEqual(b.baniOfTitle(title), null, `still no bani: "${title}"`);
}
// Laavan, Kuchaji, Suchaji and Gunvanti: only as the whole title (26 Dec 2026).
for (const [title, id] of [['Laawan', 11], ['Laavan', 11], ['18 laawan', 11], ['Kuchajji', 14], ['Suchajji', 15], ['Gunwanti', 16]]) assert.deepStrictEqual(b.matchTitle(title), { baniId: id, follow: false }, title);
for (const title of ['Laavan Anand Karaj', 'Laavaan (Anand Karaj) 01', 'Lavan - Palley Thaindey Lagee', 'Katha Lavan - 91', 'Lavan Har Pehilaree', 'Dakhni Onkar 17. Gunvanti Gunn Sare Nitt', 'Gunvantee - Jo Dheesai Gursikharaa - Bhai Harpreet Singh (Toronto)',
  'Suchajee - Jaa Too Taa Mai Sabh Ko - Bhai Harpreet Singh (Toronto)', 'Kuchaji Suchaji Gunvanti', 'Kathoo Suchet Hoye Ke']) assert.strictEqual(b.baniOfTitle(title), null, `still no bani: "${title}"`);
for (const id of [5, 17, 18, 19, 22, 30, 46, 53, 78, 99, 100, 101]) assert.ok(b.TITLE_BANIS.includes(id), `title matches defined for bani ${id}`);

const T = (id, title, heading = b.HEADING) => ({ id, title, heading, artist: 'A', url: 'https://x.test/' + id, credit: 'C' });
const shown = [T('p', 'Jaap Sahib Part 2'), T('a', 'Jaap Sahib'), T('b', 'Jaap Sahib Viakhya'), T('c', 'Jaap Sahib', 'Sikh Songs'), T('d', 'Jaap Sahib - Bhai Jarnail Singh'), T('e', 'Japji Sahib')];
assert.deepStrictEqual(b.titleTracks(shown, 4).map((t) => t.id), ['a', 'd', 'p'], 'whole readings first, then parts; talk and other headings never');
assert.strictEqual(b.titleTracks(shown, 4)[0].timed, false);
assert.ok(!('follow' in b.titleTracks(shown, 4)[0]) && b.titleTracks(shown, 4)[2].follow === false, 'a part says follow: false, a whole reading says nothing');
assert.deepStrictEqual(b.titleTracks(shown, 2).map((t) => t.id), ['e']);

// A bani filed with a ragi's kirtan reaches the bani's page; anything that only shares its words does not.
const K = (title, artist = 'Ravinder Singh (Hazoori Ragi)') => ({ id: 'k', title, artist, heading: 'Kirtan and Shabads', album: 'Japuji Sahib Raehraas Sahib', url: 'https://x.test/k', credit: 'C' });
for (const [title, id] of [['Jap Ji Saheb', 2], ['Chaupai Sahib', 9], ['Anand Sahib Path', 10], ['Rarhraas Saheb', 21], ['Kirtan Sohela', 23], ['Choupai Sahib Ji Da Paath', 9], ['Paath Shri Anand Sahib', 10]]) {
  assert.deepStrictEqual(b.kirtanBani(K(title)), { baniId: id, reciter: 'Ravinder Singh (Hazoori Ragi)' }, title);
}
assert.deepStrictEqual(b.kirtanBani(K('Anand Sahib Da Paath - Harbans Singh (Jagadhri Wale)', 'International Kirtan Council')), { baniId: 10, reciter: 'Harbans Singh (Jagadhari Wale)' }, 'one person, one name');
for (const title of ['Dhan Japji Dhan Japji', 'Choupai Sahib Di Mahima', 'Anand Sahib Guldasta', 'Choupai Sakhi', 'Hoay Janam Sohela', 'Jaap', 'Anand Sahib Katha', 'Mitar Pyare Nu', 'Main Chaare Kunda Bhaalia']) assert.strictEqual(b.kirtanBani(K(title)), null, `stays kirtan: ${title}`);
assert.strictEqual(b.kirtanBani(K('Chopai Sahib', 'Aarti Chopai Sahib Simran')), null, 'nobody is named');
const both = b.titleTracks([K('Jap Ji Saheb'), T('e', 'Japji Sahib')], 2);
assert.deepStrictEqual(both.map((t) => t.id), ['e', 'k'], 'kirtan ones come last');
assert.strictEqual(both[1].follow, false, 'and never move the text along');
assert.strictEqual(b.matchTitle('Kabio Bach Benti Chapui').baniId, 9);

const good = { baniId: '4', title: 'T', artist: 'R', url: 'https://x.test/a.mp3', credit: 'C', licenceNote: 'Mine', proofKept: true, approved: true };
assert.strictEqual(b.cleanOwned(good).baniId, 4);
assert.throws(() => b.cleanOwned({ ...good, proofKept: false }), (e) => e.field === 'approved', 'Approved needs proof kept');
assert.throws(() => b.cleanOwned({ ...good, url: 'http://x.test/a.mp3' }), (e) => e.field === 'url');
assert.throws(() => b.cleanOwned({ ...good, licenceNote: '' }), (e) => e.field === 'licenceNote');
assert.throws(() => b.cleanOwned({ ...good, baniId: 'x' }), (e) => e.field === 'baniId');
assert.throws(() => b.cleanOwned({ ...good, approved: 'yes' }), (e) => e.field === 'approved');

const hiddenRow = b.cleanOwned({ ...good, approved: false });
const shownRow = b.cleanOwned(good);
assert.strictEqual(b.ownedFor([hiddenRow], 4).length, 0, 'not approved: hidden');
const mine = b.ownedFor([shownRow], 4);
assert.strictEqual(mine.length, 1);
assert.ok(!('licenceNote' in mine[0]), 'licence note never reaches the app');
assert.deepStrictEqual(b.mergeTracks([{ id: 'a' }], [{ id: 'a', timed: false }, { id: 'z', timed: false }], []).map((t) => t.id + t.timed), ['atrue', 'zfalse']);
// The reader opens on the first recording: one the text moves with comes before one that only plays (Jaap Sahib, Rehras Sahib).
assert.deepStrictEqual(b.mergeTracks([{ id: 'a' }], [{ id: 'local:p', timed: false, follow: false }, { id: 'whole', timed: false }, { id: 'sung', timed: false, follow: false }], [{ id: 'own', timed: false }]).map((t) => t.id), ['a', 'whole', 'own', 'local:p', 'sung']);

const banis = JSON.parse(fs.readFileSync(path.join(__dirname, 'banis-names.json'), 'utf8')).slice(0, 5);
const rows = b.audit({ banis, all: [T('a', 'Jaap Sahib')], shownIds: new Set(['a']), timedByBani: new Map(), owned: [] });
assert.strictEqual(rows.find((r) => r.baniId === 4).status, 'audio without timing (auto-scroll follows)');
assert.strictEqual(rows.find((r) => r.baniId === 3).status, 'none');
console.log('baniaudio ok');
// Wiring: the switch is on by default (owner, 20 Dec 2026) and the bani page and dashboard use it.
const root = path.join(__dirname, '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
assert.match(rd('src/content.tsx'), /feat_bani_audio_fix: 'on'/); // on by default since 20 Dec 2026 (owner)
assert.match(rd('backend/server.js'), /'feat_bani_audio_fix',/);
assert.match(rd('backend/server.js'), /key: 'feat_bani_audio_fix'/);
assert.match(rd('app/bani/[id].tsx'), /baniId=\{Number\(id\)/); // the reader finds the recordings and says it when there are none
assert.match(rd('src/readaudio/Recordings.tsx'), /on\('bani_audio_fix'\)[\s\S]*tr\('baniNoAudioYet', lang\)/);
assert.match(rd('backend/admin.html'), /navBaniGaps/);
console.log('baniaudio wiring ok');
