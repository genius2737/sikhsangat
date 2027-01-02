// Tests for the Punjabi and Hindi drafts of the listening screens (src/listen/words.ts, joined to src/chrome/strings.ts).
// Run: npm run test:listen-words
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LISTEN_TEXT, LISTEN_IN_CONTEXT, sameTr } from './words.ts';
import { CHROME_TEXT, chromeText } from '../chrome/strings.ts';
import { PLAY_TEXT, phaseLabel, linkSubtitle, stationTitle, subtitle } from './logic.ts';
import { trDetail, trSpoken, trCredit, trLinks } from './words.ts';
import { TEXT as LINKS, creditLine } from '../officiallinks/logic.ts';
import { TEXT as RADIO, REGION_TEXT, REGIONS, WORLDWIDE, KINDS, SIKHNET_GROUPS, creditText } from '../radio/logic.ts';

const GURMUKHI = /[਀-੿]/, DEVA = /[ऀ-ॿ]/;
const LATIN_WORD = /[A-Za-z]{3,}/;
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join();

// Every draft: Punjabi in Gurmukhi, Hindi in Devanagari, the same {holes} as the English, no emoji.
for (const [en, v] of Object.entries({ ...LISTEN_TEXT, ...LISTEN_IN_CONTEXT })) {
  assert.ok(GURMUKHI.test(v.pa), `Punjabi has no Gurmukhi: ${en}`);
  assert.ok(DEVA.test(v.hi), `Hindi has no Devanagari: ${en}`);
  assert.ok(!DEVA.test(v.pa.replace(/[।॥]/g, '')), `Punjabi has Devanagari: ${en}`); // the danda is shared
  assert.ok(!GURMUKHI.test(v.hi), `Hindi has Gurmukhi: ${en}`);
  assert.equal(holes(v.pa), holes(en), `Punjabi holes differ: ${en}`);
  assert.equal(holes(v.hi), holes(en), `Hindi holes differ: ${en}`);
  assert.ok(!EMOJI.test(en + v.pa + v.hi), `emoji: ${en}`);
}
// Joined to the main table, and no word written there for another screen is changed by them.
for (const [en, v] of Object.entries(LISTEN_TEXT)) assert.deepEqual(CHROME_TEXT[en], v, `differs from src/chrome/strings.ts: ${en}`);

// Switch off or English: the English as written.
assert.equal(chromeText('pa', 'Clear filters', undefined, false), 'Clear filters');
assert.equal(chromeText('en', 'Clear filters'), 'Clear filters');
assert.equal(chromeText('pa', 'Clear filters'), LISTEN_TEXT['Clear filters'].pa);
assert.equal(chromeText('hi', '{n} of {total}', { n: 3, total: 9 }), '9 में से 3');
assert.equal(sameTr('Opens {host}', { host: 'a.org' }), 'Opens a.org');

// The fixed words of the player (src/listen/logic.ts) all have drafts, so ct(PLAY_TEXT.x) never stays English.
for (const s of [...Object.values(PLAY_TEXT), ...Object.values(phaseLabel).filter(Boolean)]) assert.ok(LISTEN_TEXT[s] || CHROME_TEXT[s], `no draft: ${s}`);

// The helpers keep English without a translator, and take one when given.
const pa = (en, v) => chromeText('pa', en, v);
const link = { kind: 'radio', id: 'x', key: 'x', title: 'T', url: 'https://www.example.org/a', credit: '', detail: '', stream: '', embed: '' };
assert.equal(linkSubtitle(link, false), 'Opens example.org');
assert.equal(linkSubtitle(link, false, pa), chromeText('pa', 'Opens {host}', { host: 'example.org' }));
assert.equal(subtitle({ kind: 'radio', note: '' }), 'Live radio');
assert.equal(subtitle({ kind: 'radio', note: '' }, pa), LISTEN_TEXT['Live radio'].pa);
assert.equal(subtitle({ kind: 'radio', note: 'Gurbani kirtan, all day' }, pa), 'Gurbani kirtan, all day', 'the admin\'s own note stays as written');
assert.equal(subtitle({ kind: 'library', artist: '', theme: '' }, pa), LISTEN_TEXT['Unknown artist'].pa);

// Every ct('...') with a plain string in the listening screens has a Punjabi and Hindi line (or one written elsewhere).
// Radio: every fixed English line of src/radio/logic.ts that the screen shows has a draft; names and places stay as written.
for (const s of [RADIO.title, RADIO.intro, RADIO.off, RADIO.credit, RADIO.sgpcTitle, RADIO.otherTitle, RADIO.sikhnetDetail, RADIO.sgpcDetail, RADIO.sgpcYoutubeDetail, RADIO.otherDetail, ...Object.values(REGION_TEXT), ...KINDS.map((k) => k.label), ...REGIONS, WORLDWIDE, ...SIKHNET_GROUPS.map((g) => g.title)]) assert.ok(CHROME_TEXT[s], `no draft: ${s}`);
assert.equal(trDetail('Amritsar · Plays here', pa), 'ਅੰਮ੍ਰਿਤਸਰ · ' + LISTEN_TEXT['Plays here'].pa, 'a place the word table has, and the phrase');
assert.equal(trDetail('Some Town · Plays here', pa), 'Some Town · ' + LISTEN_TEXT['Plays here'].pa, 'a place it does not have stays, the phrase is written');
assert.equal(trDetail('Plays here', (x) => x), 'Plays here');
assert.equal(trSpoken('Station. Plays here. 3 sound qualities', pa), 'Station. ' + LISTEN_TEXT['Plays here'].pa + '. ' + chromeText('pa', '{n} sound qualities', { n: 3 }));
assert.equal(creditText([{ id: 'sgpc', title: '', rows: [] }, { id: 'sikhnet', title: '', rows: [] }]), 'Radio is provided by SikhNet and the SGPC (Shiromani Gurdwara Parbandhak Committee). We are not affiliated with them.');
const all4 = ['sgpc', 'sikhnet', 'amritvela', 'other'].map((id) => ({ id, title: '', rows: [] }));
assert.equal(trCredit(creditText(all4), sameTr), creditText(all4), 'English stays as written');
assert.ok(GURMUKHI.test(trCredit(creditText(all4), pa)) && trCredit(creditText(all4), pa).includes('SikhNet'));
assert.equal(trCredit(creditText([]), pa), pa(RADIO.credit));
for (const s of [LINKS.kathaTitle, LINKS.kathaIntro, LINKS.kathaOff, LINKS.videosTitle, LINKS.videosIntro, LINKS.videosOff, LINKS.search, LINKS.none, LINKS.showAll, LINKS.showLess, LINKS.failed, LINKS.reviewEmpty, LINKS.opens, LINKS.plays]) assert.ok(CHROME_TEXT[s], `no draft: ${s}`);
const two = [{ credit: 'SikhNet Play' }, { credit: 'SikhLive.com' }];
assert.equal(trLinks(creditLine(two), sameTr), creditLine(two), 'English stays as written');
assert.ok(GURMUKHI.test(trLinks(creditLine(two), pa)) && trLinks(creditLine(two), pa).includes('SikhNet Play'));
const FILES = ['app/(tabs)/listen.tsx', 'app/radio.tsx', 'app/library/saved.tsx', 'src/library/components.tsx', 'app/library/index.tsx', 'app/library/artist.tsx', 'app/library/artists.tsx', 'app/library/album.tsx', 'app/library/karaoke.tsx', 'src/officiallinks/OfficialLinks.tsx', 'src/officiallinks/LinksFolder.tsx'];
const missing = [];
for (const f of FILES) {
  const src = readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  for (const m of src.matchAll(/\bct\(\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)) {
    const key = (m[1] ?? m[2]).replace(/\\'/g, "'");
    if (!CHROME_TEXT[key]) missing.push(`${f}: ${key}`);
  }
  // ct(a ? 'X' : 'Y'): both words written.
  for (const m of src.matchAll(/\bct\(([^()]*\?[^()]*)\)/g)) {
    for (const q of m[1].matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)) {
      const k = (q[1] ?? q[2]).replace(/\\'/g, "'");
      if (/^[A-Z]/.test(k) && / /.test(k) && !CHROME_TEXT[k]) missing.push(`${f}: ${k}`);
    }
  }
}
assert.deepEqual(missing, [], 'ct() text with no Punjabi/Hindi:\n' + missing.join('\n'));

// No English is left in these drafts (a Latin word in a draft is a name of a site or service only).
const NAMES = /SGPC|Android|\.com|SikhNet Play|SikhNet|SikhLive|YouTube|SoundCloud|BaniDB|Wi-Fi|\{\w+\}|LUFS|iPhone|iPad/g;
for (const [en, v] of Object.entries(LISTEN_TEXT)) {
  for (const s of [v.pa, v.hi]) assert.ok(!LATIN_WORD.test(s.replace(NAMES, '')), `English left in a draft of: ${en}`);
}
console.log(`listen words: ${Object.keys(LISTEN_TEXT).length} drafts, ${FILES.length} screens checked`);

// Every station the app lists has its name in Punjabi and Hindi, and Radio, Listen and the player say the same one (30 Dec 2026:
// Radio showed "Simran" with its Punjabi name twice under it, and most stations only in English).
{
  const { qualityOf, linkItems, linkPlay, plainNote } = await import('./logic.ts');
  const seed = JSON.parse(readFileSync(new URL('../data/seed/radio.json', import.meta.url), 'utf8'));
  const listed = linkItems('radio', seed).filter((l) => linkPlay(l, true) !== 'page' && !l.amritvela);
  assert.ok(listed.length >= 13);
  for (const l of listed) { const t = CHROME_TEXT[qualityOf(l.title).base]; assert.ok(t && GURMUKHI.test(t.pa) && DEVA.test(t.hi), `no Punjabi or Hindi name: ${l.title}`); }
  // and the line under SGPC's own stream, in the player and in the lists
  assert.ok(CHROME_TEXT[plainNote(seed.find((r) => /128 kbps/.test(r.note)).note)], "no Punjabi or Hindi for the line under SGPC's stream");
  for (const f of ['app/radio.tsx', 'app/(tabs)/listen.tsx']) assert.match(readFileSync(new URL('../../' + f, import.meta.url), 'utf8'), /const nameOf = .*stationTitle\(/, f);
}

// A live station reads in the app language in the player: its own Gurmukhi name in Punjabi, one name only, never twice.
{
  const st = { kind: 'radio', title: 'SikhNet Radio', gurmukhi: 'ਸਿੱਖਨੈੱਟ ਰੇਡੀਓ', note: 'ਸਿੱਖਨੈੱਟ ਰੇਡੀਓ', artist: '', theme: '' };
  assert.equal(stationTitle(st, 'pa', pa), 'ਸਿੱਖਨੈੱਟ ਰੇਡੀਓ');
  assert.equal(stationTitle(st, 'en'), 'SikhNet Radio');
  assert.equal(stationTitle({ ...st, title: 'SikhNet Radio (YouTube)' }, 'pa', pa), 'ਸਿੱਖਨੈੱਟ ਰੇਡੀਓ (ਵੀਡੀਓ)', 'the video one of two stations with the same Punjabi name says so');
  assert.equal(subtitle(st, pa), LISTEN_TEXT['Live radio'].pa);
  assert.equal(subtitle({ ...st, note: 'Kirtan all day' }), 'Kirtan all day');
  assert.equal(stationTitle({ kind: 'library', title: 'Live radio' }, 'pa', pa), 'Live radio');
}

// A Sehaj Paath recording reads in the app language in the player, as in its own list: not "Ang 1 to 13 · Sehaj Paath".
{
  const it = { kind: 'sehaj', title: 'Ang 1 to 13', artist: 'Giani Mehnga Singh', theme: 'Sehaj Paath' }, hi = (en, v) => chromeText('hi', en, v);
  assert.equal(stationTitle(it, 'pa', pa), 'ਅੰਗ 1 ਤੋਂ 13');
  assert.equal(stationTitle(it, 'hi', hi), 'अंग 1 से 13');
  assert.equal(stationTitle(it, 'en'), 'Ang 1 to 13');
  assert.equal(stationTitle({ ...it, title: 'Ang 7' }, 'pa', pa), 'ਅੰਗ 7');
  // The player says a recording's date as its list does (3 Jan 2027).
  assert.equal(stationTitle({ kind: 'kirtan', title: 'Waheguru Simran, 15 Oct 2015, Bhai Gurpreet Singh' }, 'hi', hi), 'वाहेगुरु सिमरन, 15 अक्तूबर 2015, Bhai Gurpreet Singh');
  assert.equal(subtitle(it, pa), 'Giani Mehnga Singh · ਸਹਿਜ ਪਾਠ');
  // and the reader's Play button says the same to a screen reader
  const reader = readFileSync(new URL('../library/ReaderAudio.tsx', import.meta.url), 'utf8');
  assert.match(reader, /const name = track \? `\$\{titleOf\(track\)\}/);
  // The Angs of a Sehaj Paath recording, and a recording that is called just like its bani, are said in the app language.
  assert.match(reader, /const titleOf = \(x: ReaderTrack\) => \(x\.sehaj \? ct\(\.\.\.angWords\(x\.sehaj\)\) : baniId != null && x\.title === baniName\(baniId\) \? baniIn\(lang, baniId, x\.title\)/);
}

// The Volume button's word and number are written in one face chosen from both: "80%" alone chose a face without Hindi letters,
// so "आवाज़" showed as boxes. And Back / Forward 10 sec stand on two lines in every language, the number beside its unit.
const vol = readFileSync(new URL('./VolumeControl.tsx', import.meta.url), 'utf8');
assert.match(vol, /typo\('label', words\)[^\n]*>\{words\}<\/Text>/);
assert.doesNotMatch(vol, /typo\('label', shown\)/);
const now = readFileSync(new URL('./NowPlaying.tsx', import.meta.url), 'utf8');
assert.ok(now.includes(String.raw`.replace(/ (?=\S+$)/, '\u00a0').replace(' ', '\n')`));
for (const en of ['Back 10 sec', 'Forward 10 sec']) for (const lang of ['en', 'pa', 'hi']) {
  const lines = chromeText(lang, en).replace(/ (?=\S+$)/, '\u00a0').replace(' ', '\n').split('\n');
  assert.equal(lines.length, 2, `${lang}: ${en}`);
  assert.match(lines[1], /^10\u00a0\S+$/, `${lang}: the number beside its unit: ${en}`);
}
