// Tests for Radio (src/radio/logic.ts and app/radio.tsx). Run: npm run test:radio
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { failedText, GURDWARA_CHANNELS, openRow, SIKHNET_CHANNELS, SIKHNET_RADIO_URL, TEXT, visibleGroups } from './logic.ts';
import { MARKET_URL, openAmritvela, PLAY_URL, RADIO_GROUP as AMRITVELA_GROUP, TEXT as AMRITVELA_TEXT } from '../amritvela/logic.ts';

// The same parts app/radio.tsx hands in.
const A = { group: AMRITVELA_GROUP, open: openAmritvela, failed: AMRITVELA_TEXT.failed };
const GROUPS = visibleGroups(A, true);

let n = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const byId = (id) => GROUPS.find((g) => g.id === id);

// ---------- the groups ----------
test('three groups, in order: SikhNet, Live Gurdwara, Amritvela', () => {
  assert.deepEqual(GROUPS.map((g) => g.title), ['SikhNet channels', 'Live Gurdwara channels', 'Amritvela']);
});
test('the SikhNet group has the ten agreed channels, in order', () => {
  assert.deepEqual(byId('sikhnet').rows.map((r) => r.label), [
    'All Gurbani Styles', 'Western - Non Traditional', 'Classical Raag', 'Simran', 'Sri Akhand Paath Sahib',
    'Siri Guru Granth Sahib in English', 'The Classics', 'Gurbani Katha - Punjabi', 'Gurbani Katha - English', 'Stories',
  ]);
  assert.equal(SIKHNET_CHANNELS.length, 10);
});
test('the Live Gurdwara group has the 31 agreed channels, first and last as agreed', () => {
  const labels = byId('gurdwara').rows.map((r) => r.label);
  assert.equal(labels.length, 31);
  assert.deepEqual(labels, [...GURDWARA_CHANNELS]);
  assert.equal(labels[0], 'Sri Harimandir Sahib');
  assert.equal(labels[30], 'Sikh DharamSal of San Antonio');
  for (const name of ['Gurdwara Dukh Niwaran Sahib (Ludhiana)', 'Dukh Nivaran Sahib (Surrey)', 'Fremont', 'El Sobrante', 'Sri Guru Singh Sabha Malton']) {
    assert.ok(labels.includes(name), name);
  }
});
test('every row id is unique', () => {
  const ids = GROUPS.flatMap((g) => g.rows.map((r) => r.id));
  assert.equal(new Set(ids).size, ids.length);
});
test('SikhNet and Gurdwara rows carry the SikhNet note and an accessible label', () => {
  for (const g of [byId('sikhnet'), byId('gurdwara')]) {
    for (const r of g.rows) {
      assert.equal(r.target, 'sikhnet');
      assert.equal(r.note, 'Plays on the SikhNet website.');
      assert.ok(r.accessibilityLabel.startsWith(r.label) && r.accessibilityLabel.includes(r.note), r.id);
    }
  }
});
test('the Amritvela group reuses the ready-made group from src/amritvela', () => {
  const g = byId('amritvela');
  assert.equal(g.rows.length, 1);
  const [row] = g.rows;
  const [src] = AMRITVELA_GROUP.rows;
  assert.equal(row.label, 'Amritvela live kirtan');
  assert.equal(row.detail, 'Opens the Amritvela app');
  assert.equal(row.target, 'amritvela');
  assert.deepEqual({ ...row, target: undefined }, { ...src, target: undefined });
  assert.equal(row.note, AMRITVELA_TEXT.note);
});
test('the Amritvela group also follows feat_amritvela', () => {
  assert.deepEqual(visibleGroups(A, true).map((g) => g.id), ['sikhnet', 'gurdwara', 'amritvela']);
  assert.deepEqual(visibleGroups(A, false).map((g) => g.id), ['sikhnet', 'gurdwara']);
});

// ---------- opening ----------
test('a SikhNet or Gurdwara row opens the SikhNet radio page and nothing else', async () => {
  assert.equal(SIKHNET_RADIO_URL, 'https://play.sikhnet.com/radio');
  for (const os of ['android', 'ios', 'web']) {
    for (const row of [byId('sikhnet').rows[0], byId('gurdwara').rows[5]]) {
      const tried = [];
      assert.equal(await openRow(row, A, os, async (u) => { tried.push(u); }), SIKHNET_RADIO_URL);
      assert.deepEqual(tried, [SIKHNET_RADIO_URL]);
    }
  }
});
test('the Amritvela row uses the Amritvela link helper (market:// then https on Android)', async () => {
  const row = byId('amritvela').rows[0];
  const tried = [];
  const got = await openRow(row, A, 'android', async (u) => { tried.push(u); if (u.startsWith('market:')) throw new Error('no store'); });
  assert.equal(got, PLAY_URL);
  assert.deepEqual(tried, [MARKET_URL, PLAY_URL]);
  const ios = [];
  assert.equal(await openRow(row, A, 'ios', async (u) => { ios.push(u); }), PLAY_URL);
  assert.deepEqual(ios, [PLAY_URL]);
});
test('when nothing opens it returns null, and the screen has words for it', async () => {
  const fail = async () => { throw new Error('x'); };
  assert.equal(await openRow(byId('sikhnet').rows[0], A, 'android', fail), null);
  assert.equal(await openRow(byId('amritvela').rows[0], A, 'android', fail), null);
  assert.match(failedText('sikhnet', A), /play\.sikhnet\.com\/radio/);
  assert.equal(failedText('amritvela', A), AMRITVELA_TEXT.failed);
});

// ---------- words ----------
test('the credit and notes are as agreed', () => {
  assert.equal(TEXT.credit, 'Radio is provided by SikhNet and Amritvela Trust. We are not affiliated with them.');
  assert.equal(TEXT.sikhnetNote, 'Plays on the SikhNet website.');
  assert.ok(TEXT.intro.length < 200, 'the intro is short');
});

// ---------- nothing copied, nothing streamed ----------
test('no stream, embed, download, storage or proxy in the Radio code', () => {
  for (const src of [read('./logic.ts'), read('../../app/radio.tsx')]) {
    const code = src.replace(/^\s*\/\/.*$/gm, '');
    const urls = code.match(/[a-z]+:\/\/[^\s'"`)]+/gi) ?? [];
    assert.ok(urls.every((u) => u === SIKHNET_RADIO_URL), urls.join());
    assert.doesNotMatch(code, /\.m3u8|\.mp3|\.aac|\.pls|icecast|shoutcast|rtmp|WebView|iframe|fetch\(|API_URL|expo-audio|expo-av|expo-file-system|AsyncStorage|useListen|<Image/i);
  }
  for (const f of ['./logic.ts', '../../app/radio.tsx']) assert.doesNotMatch(read(f), /in\.codeaxis|market:\/\/|play\.google/, 'the Amritvela link is not retyped');
  assert.match(read('../../app/radio.tsx'), /import \{ openAmritvela, RADIO_GROUP[^\n]*from '@\/amritvela\/logic'/);
});
test('the screen shows the note before opening, has big accessible rows and a credit', () => {
  const src = read('../../app/radio.tsx');
  assert.match(src, /on\('radio'\)/);
  assert.match(src, /visibleGroups\(AMRITVELA, on\('amritvela'\)\)/);
  assert.match(src, /accessibilityLabel=\{row\.accessibilityLabel\}/);
  assert.match(src, /minHeight: 56/);
  assert.match(src, /Linking\.openURL/);
  assert.match(src, /TEXT\.credit/);
  // A tap only sets `asking` (the note); openRow runs from the note's Continue button.
  assert.match(src, /onPress=\{\(\) => \{ setFailed\(null\); setAsking\(row\); \}\}/);
  assert.ok(src.indexOf('asking?.note') < src.indexOf('onPress={go}'), 'the note comes before Continue');
});

// ---------- the switch ----------
test('feat_radio is off by default and wired like the other switches', () => {
  assert.match(read('../content.tsx'), /feat_radio: 'off'/);
  const server = read('../../backend/server.js');
  assert.ok(server.includes("key: 'feat_radio'") && !/MVP_ON = \[[^\]]*feat_radio/.test(server));
  assert.match(read('../../backend/admin.html'), /feat_radio: '/);
  assert.match(read('../../app/(tabs)/more.tsx'), /on\('radio'\)[^\n]*href="\/radio"/);
  assert.match(read('../../app/_layout.tsx'), /name="radio"/);
});
test('the dashboard script still parses', () => {
  const html = read('../../backend/admin.html');
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(scripts.length > 0);
  for (const s of scripts) new Function(s);
});

for (const [name, fn] of tests) { await fn(); n++; console.log('ok  :', name); }
console.log(`\n${n} radio tests passed`);
