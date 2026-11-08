// Tests for Amritvela Trust (src/amritvela/logic.ts and app/amritvela.tsx). Run: npm run test:amritvela
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MARKET_URL, openAmritvela, PACKAGE, PLAY_URL, RADIO_GROUP, storeLinks, TEXT } from './logic.ts';

let n = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

// ---------- links ----------
test('the links point at the Amritvela app on the Play Store', () => {
  assert.equal(PACKAGE, 'in.codeaxis.www.amritvelatrust');
  assert.equal(MARKET_URL, 'market://details?id=in.codeaxis.www.amritvelatrust');
  assert.equal(PLAY_URL, 'https://play.google.com/store/apps/details?id=in.codeaxis.www.amritvelatrust');
});
test('Android tries the Play Store app first, then the web page', () => {
  assert.deepEqual(storeLinks('android'), [MARKET_URL, PLAY_URL]);
});
test('iOS and web use the https link only', () => {
  assert.deepEqual(storeLinks('ios'), [PLAY_URL]);
  assert.deepEqual(storeLinks('web'), [PLAY_URL]);
});
test('Android opens market:// when it works', async () => {
  const tried = [];
  const got = await openAmritvela('android', async (u) => { tried.push(u); });
  assert.equal(got, MARKET_URL);
  assert.deepEqual(tried, [MARKET_URL]);
});
test('Android falls back to the https link when market:// fails', async () => {
  const tried = [];
  const got = await openAmritvela('android', async (u) => { tried.push(u); if (u.startsWith('market:')) throw new Error('no store'); });
  assert.equal(got, PLAY_URL);
  assert.deepEqual(tried, [MARKET_URL, PLAY_URL]);
});
test('web and iOS never try market://', async () => {
  for (const os of ['web', 'ios']) {
    const tried = [];
    assert.equal(await openAmritvela(os, async (u) => { tried.push(u); }), PLAY_URL);
    assert.deepEqual(tried, [PLAY_URL]);
  }
});
test('when nothing opens it returns null, so the screen can say so', async () => {
  assert.equal(await openAmritvela('android', async () => { throw new Error('x'); }), null);
});

// ---------- words ----------
test('title, subtitle, button, note and credit are as agreed', () => {
  assert.equal(TEXT.title, 'Amritvela Trust');
  assert.equal(TEXT.subtitle, 'Bhai Sahib Gurpreet Singh Ji (Mumbai Waale)');
  assert.equal(TEXT.button, 'Open the Amritvela app');
  assert.equal(TEXT.note, 'Plays in the Amritvela app.');
  assert.equal(TEXT.credit, 'Amritvela is provided by Amritvela Trust. We are not affiliated with them.');
  assert.match(TEXT.about, /live kirtan/);
  assert.ok(TEXT.about.length < 200, 'the description is short');
});
test('the Radio group is named Amritvela, with one row that uses the same note', () => {
  assert.equal(RADIO_GROUP.title, 'Amritvela');
  assert.equal(RADIO_GROUP.rows.length, 1);
  const [row] = RADIO_GROUP.rows;
  assert.equal(row.label, 'Amritvela live kirtan');
  assert.equal(row.detail, 'Opens the Amritvela app');
  assert.equal(row.note, TEXT.note);
  assert.ok(row.accessibilityLabel.includes(row.label));
});

// ---------- nothing copied, nothing streamed ----------
test('no stream, embed, download or storage in the Amritvela code', () => {
  for (const src of [read('./logic.ts'), read('../../app/amritvela.tsx')]) {
    const code = src.replace(/^\s*\/\/.*$/gm, '');
    const urls = code.match(/[a-z]+:\/\/[^\s'"`)]+/gi) ?? [];
    assert.ok(urls.every((u) => u.startsWith('market://details?id=') || u.startsWith('https://play.google.com/store/apps/details?id=')), urls.join());
    assert.doesNotMatch(code, /\.m3u8|\.mp3|\.mp4|rtmp|WebView|iframe|fetch\(|expo-audio|expo-av|expo-file-system|AsyncStorage|<Image/);
  }
});
test('the screen has an accessible button and shows the note before it', () => {
  const src = read('../../app/amritvela.tsx');
  assert.match(src, /accessibilityLabel=/);
  assert.ok(src.indexOf('TEXT.note') < src.indexOf('<Button'), 'the note comes before the button');
  assert.match(src, /minHeight: 56/);
  assert.match(src, /on\('amritvela'\)/);
});

// ---------- the switch ----------
test('feat_amritvela is off by default and wired like the other switches', () => {
  assert.match(read('../content.tsx'), /feat_amritvela: 'off'/);
  const server = read('../../backend/server.js');
  assert.ok(server.includes("key: 'feat_amritvela'") && !/MVP_ON = \[[^\]]*feat_amritvela/.test(server));
  assert.match(read('../../backend/admin.html'), /feat_amritvela: '/);
  assert.match(read('../../app/(tabs)/more.tsx'), /on\('amritvela'\)[^\n]*href="\/amritvela"/);
  assert.match(read('../../app/_layout.tsx'), /name="amritvela"/);
});

for (const [name, fn] of tests) { await fn(); n++; console.log('ok  :', name); }
console.log(`\n${n} amritvela tests passed`);
