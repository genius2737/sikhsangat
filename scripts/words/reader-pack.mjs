// Makes the native reader's pack in docs/ from the words in the code and the starter lists, with the same code as the
// dashboard (backend/readerpack.js): docs/native-reader-pack.csv (Punjabi, then Hindi) and docs/NATIVE-READER-PACK.html.
//   node scripts/words/reader-pack.mjs            (npm run words:reader-pack)
// The dashboard's own download (App words) also has the words the owner changed there, so send that one when you can.
// A pack made earlier can still be loaded: each line finds its words by its key, and says so when they changed since.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const R = require('../../backend/readerpack.js'), W = require('../../backend/appwords.js');
const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-pack-')); // no owner's changes: the words as the code has them
const words = W.create(empty).rows(), tour = require('../../backend/onboarding.js').rowsOf({ pa: {}, hi: {} }), seed = (c) => (c === 'welcome' ? tour : JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/seed', `${c}.json`), 'utf8')));
fs.rmSync(empty, { recursive: true, force: true });
const all = ['pa', 'hi'].flatMap((l) => R.rows(l, words, seed)), day = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, 'docs/native-reader-pack.csv'), R.toCsv(all).replace(/\r\n/g, '\n'));
fs.writeFileSync(path.join(ROOT, 'docs/NATIVE-READER-PACK.html'), R.page(all, day));
for (const l of ['pa', 'hi']) {
  const parts = new Map(); for (const r of all) if (r.lang === l) parts.set(r.part, (parts.get(r.part) || 0) + 1);
  console.log(`${R.LANG[l]}: ${all.filter((r) => r.lang === l).length} lines. ${[...parts].map(([p, n]) => `${p} ${n}`).join(', ')}`);
}
