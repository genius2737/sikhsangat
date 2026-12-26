// The list of App words is up to date with the code, and the app's build changes the same words (babel/appWords.js).
// Run: node scripts/words/list.test.mjs (part of npm test). Out of date: npm run words:list
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { FILE, ROOT, build, text } from './list.mjs';
import * as own from '../../src/words/own.ts';

const require = createRequire(import.meta.url);
const ok = (m) => console.log('ok  :', m);

const rows = await build(), made = text(rows), now = fs.readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n');
if (made !== now) {
  const a = new Set(now.split(',\n')), b = new Set(made.split(',\n'));
  console.error('Not in the file yet:', [...b].filter((x) => !a.has(x)).slice(0, 5), '\nIn the file, not in the code:', [...a].filter((x) => !b.has(x)).slice(0, 5));
}
assert.ok(made === now, 'backend/app-words.json is out of date: run npm run words:list and commit the file');
ok(`backend/app-words.json holds every word of the code (${rows.length})`);

const by = new Map(rows.map((r) => [r.id ? `bani:${r.id}` : r.en, r]));
for (const w of ['Home', 'Nitnem', 'Listen', 'Settings', 'Search', 'Sri Guru Granth Sahib Ji', 'Dasam Bani', 'Bhai Gurdas Ji Vaaran', 'Read today: {count} of {total}', 'Kirtan Pothi', "Today's Hukamnama"]) assert.ok(by.get(w)?.pa && by.get(w)?.hi, w);
for (const id of [2, 4, 9, 13, 21, 31, 90]) assert.ok(by.get(`bani:${id}`)?.en && /[਀-੿]/.test(by.get(`bani:${id}`).pa), `bani ${id}`);
assert.equal(rows.filter((r) => r.id).length, JSON.parse(fs.readFileSync(`${ROOT}/src/search/banis.json`, 'utf8')).banis.length);
assert.equal(new Set(rows.map((r) => (r.id ? `bani:${r.id}` : r.en || `~${r.pa || r.hi}`))).size, rows.length, 'one row for one word');
for (const r of rows) { assert.ok(r.in.length, r.en); for (const s of [r.en, r.pa, r.hi]) assert.equal(s, s.trim()); }
// The names of languages are three words, not one: changing "English" in Punjabi must not rename the button ਪੰਜਾਬੀ.
assert.ok(!/^ਪੰਜਾਬੀ/.test(by.get('English').pa) && !(by.get('English').also?.pa ?? []).some((s) => /^ਪੰਜਾਬੀ/.test(s)));
ok('tabs, screens, Granths and every bani are on it, each once, with the part of the app');

// The build: the same rules put each word through src/words/own.ts.
const babel = require('@babel/core');
function run(code, file = 'src/x/strings.ts') {
  const out = babel.transformSync(code, { cwd: ROOT, filename: `${ROOT}/${file}`, configFile: false, babelrc: false, parserOpts: { plugins: ['typescript', 'jsx'] }, plugins: [`${ROOT}/babel/appWords.js`, '@babel/plugin-transform-modules-commonjs', ['@babel/plugin-transform-react-jsx', { pragma: 'h' }]] }).code;
  const m = { exports: {} };
  vm.runInNewContext(out, { module: m, exports: m.exports, h: (t, p, ...c) => ({ t, p, c }), require: (x) => { assert.equal(x, '@/words/own'); return own; } });
  return m.exports;
}
const x = run(`
  export const T = { en: { save: 'Save', left: (n) => (n === 1 ? '1 day left' : \`\${n} days left\`) }, pa: { save: 'ਸੰਭਾਲੋ', left: (n) => \`\${n} ਦਿਨ ਬਾਕੀ\` }, hi: { save: 'सहेजें', left: (n) => \`\${n} दिन बाकी\` } };
  export const LANGS = { en: 'English', pa: 'ਪੰਜਾਬੀ', hi: 'हिन्दी' };
  const t = (en, pa, hi) => ({ en, pa, hi });
  export const DAY = t('Notes', 'ਸੁਰ', 'सुर');
  export const S = { title: 'Send it', off: 'Not on yet.', again: 'Try again', n: 5 };
  const View = 'view', Text = 'text';
  export const Page = (on) => <View icon="home" title={on ? 'Play it' : 'Stop it'}>Read this page{' '}<Text>ਸਤਿਕਾਰ ਸਹਿਤ</Text></View>;
`);
const page = (on) => { const e = x.Page(on); return [e.p.icon, e.p.title, e.c[0], e.c.at(-1).c[0]].join('|'); };
const before = () => [x.T.en.save, x.T.pa.save, x.T.en.left(1), x.T.en.left(3), x.T.pa.left(3), x.LANGS.pa, x.DAY.pa, x.S.title, x.S.n, page(true), page(false)].join(' / ');
const first = before();
assert.equal(first, 'Save / ਸੰਭਾਲੋ / 1 day left / 3 days left / 3 ਦਿਨ ਬਾਕੀ / ਪੰਜਾਬੀ / ਸੁਰ / Send it / 5 / home|Play it|Read this page|ਸਤਿਕਾਰ ਸਹਿਤ / home|Stop it|Read this page|ਸਤਿਕਾਰ ਸਹਿਤ');
own.setOwnWords({ k: { Save: { en: 'Keep', pa: 'ਰੱਖੋ' }, English: { pa: 'x' }, Notes: { pa: 'ਧੁਨ' }, 'Send it': { en: 'Post it' }, 'Play it': { en: 'Start' }, 'Read this page': { en: 'Read me' }, home: { en: 'no' } }, v: { '{n} days left': 'still {n} days', '{n} ਦਿਨ ਬਾਕੀ': '{n} ਹੋਰ ਦਿਨ', 'ਸਤਿਕਾਰ ਸਹਿਤ': 'ਸਤਿਕਾਰ ਨਾਲ' } });
assert.equal(before(), 'Keep / ਰੱਖੋ / 1 day left / still 3 days / 3 ਹੋਰ ਦਿਨ / ਪੰਜਾਬੀ / ਧੁਨ / Post it / 5 / home|Start|Read me|ਸਤਿਕਾਰ ਨਾਲ / home|Stop it|Read me|ਸਤਿਕਾਰ ਨਾਲ');
own.setOwnWords(undefined); assert.equal(before(), first);
ok('the build puts tables, made lines and words on a screen through the owner\'s words, and icons and language names not');

// What came from BaniDB or the owner's lists is put together while the app runs: a meaning that reads like a changed word stays as it came.
const data = run("export const meanings = (l) => ({ en: l.english, pa: l.punjabi ?? '', hi: l.hindi ?? '' }); export const inside = (l) => ({ en: 'Pause', pa: 'ਰੋਕੋ', hi: 'रोकें' })[l];");
own.setOwnWords({ k: { Pause: { en: 'Stop here', pa: 'ਬੱਸ' } }, v: {} });
assert.deepEqual({ ...data.meanings({ english: 'Pause', punjabi: 'ਵਿਸਰਾਮ' }) }, { en: 'Pause', pa: 'ਵਿਸਰਾਮ', hi: '' }); assert.equal(data.inside('en'), 'Stop here');
own.setOwnWords(undefined);
ok('a meaning from BaniDB is never taken for a word of the app');

// Files that are not the app's own words are left alone, and the two files the server shares keep working in Node.
for (const f of ['src/data/course.ts', 'src/words/words.ts', 'backend/server.js', 'src/a.test.ts']) assert.deepEqual({ ...run("export const W = { en: 'Go', pa: 'ਜਾਓ', hi: 'जाएँ' };", f).W }, { en: 'Go', pa: 'ਜਾਓ', hi: 'जाएँ' });
assert.match(fs.readFileSync(`${ROOT}/babel.config.js`, 'utf8'), /appText\.js', '\.\/babel\/appWords\.js'/);
ok('data, Gurbani check lists and the server are not touched');
console.log('\napp words list: all tests passed');
