// Saves a trimmed copy of the BaniDB structure of the listed banis for src/reader/sections.test.mjs.
// Rows: [header, paragraph, pageNo, gurmukhi unicode, transliteration en], exactly as BaniDB returns them.
// Run: node scripts/sections/make-fixture.mjs   (reads the public BaniDB API; writes src/reader/sections.fixture.json)
import { writeFileSync } from 'node:fs';
const IDS = { 31: 'Sukhmani Sahib', 2: 'Japji Sahib', 4: 'Jaap Sahib', 10: 'Anand Sahib', 21: 'Rehras Sahib', 23: 'Kirtan Sohila', 90: 'Asa Di Vaar', 34: 'Sidh Gosht', 27: 'Barah Maha' };
const out = {};
for (const id of Object.keys(IDS)) {
  const j = await (await fetch(`https://api.banidb.com/v2/banis/${id}?length=s`)).json();
  out[id] = { name: IDS[id], rows: j.verses.map((x) => [x.header, x.paragraph, x.verse.pageNo ?? null, x.verse.verse.unicode, x.verse.transliteration?.en ?? '']) };
}
writeFileSync(new URL('../../src/reader/sections.fixture.json', import.meta.url), JSON.stringify(out));
console.log(Object.entries(out).map(([k, v]) => `${k}:${v.rows.length}`).join(' '));
