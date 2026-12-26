// Writes docs/BANI-RECORDINGS.md: every bani and every part of a Granth the app reads, with the recordings it has and has not,
// by the app's own rule (src/readaudio/logic.ts). Run: node scripts/audit/bani-recordings.mjs  (no network, no packages)
// The Library's numbers are those of docs/bani-audio/bani-audio-audit.csv (npm run bani:audit on the owner's PC makes it).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { linksFor } from '../../src/readaudio/logic.ts';
import { ANG_AUDIO } from '../../src/readaudio/links.ts';
import { baniTitle } from '../../src/paath/logic.ts';
import { PAGES, SOURCES } from '../../src/sources/logic.ts';

const at = (p) => new URL(`../../${p}`, import.meta.url);
const read = (p) => fs.readFileSync(at(p), 'utf8').replace(/\r\n/g, '\n');

export function buildDoc() {
  const banis = JSON.parse(read('src/search/banis.json')).banis;
  const audit = new Map(read('docs/bani-audio/bani-audio-audit.csv').trim().split('\n').slice(1).map((l) => l.split(',')).map((c) => [Number(c[0]), { timed: Number(c[4]), named: Number(c[5]) + Number(c[6]) }]));
  const waiting = {};
  for (const r of JSON.parse(read('src/data/seed/bani_audio.json'))) if (r.permission !== 'allowed') waiting[r.baniId] = (waiting[r.baniId] ?? 0) + 1;
  const out = [];
  const p = (s = '') => out.push(s);
  p('# Recordings of every bani and Granth: what is there and what is not');
  p();
  p('Made by `node scripts/audit/bani-recordings.mjs`; run it again after a change, do not edit by hand.');
  p();
  p('How a reading page finds its recordings is one rule for the whole app (`src/readaudio/logic.ts`), used by every reader: banis, Gutkas and Pothi Sahib, the Granths, Sri Guru Granth Sahib by Ang, Sangrand and Kirtan Pothi.');
  p();
  p('- **Library**: recordings of that very bani that play in the reader. "with words" means the words light up as they are read. The numbers are from the last audit on the owner\'s PC (docs/bani-audio/bani-audio-audit.csv).');
  p('- **Sehaj Paath**: Giani Mehnga Singh reads the whole of Sri Guru Granth Sahib, Ang 1 to 1430, in 143 recordings. A page of it offers the recording that reads its Angs, when the server has that file. "by its Angs" needs the bani to stand in one place in the Granth, without a gap.');
  p('- **Official pages**: recordings on SikhLive.com that open inside the app. One stands under a bani only when its title names that bani and no other.');
  p('- **Waiting**: recordings found and listed, but not shown until the owner has the permission and approves them (dashboard, Paath audio). Nothing here approves them.');
  p();
  p('Where nothing is there, the page says so once, in plain words, and shows no Play button.');
  p();
  const rows = banis.map((b) => {
    const a = audit.get(b.id) ?? { timed: 0, named: 0 };
    const links = linksFor({ baniId: b.id, granth: b.source });
    const lib = a.timed + a.named ? `${a.timed + a.named}${a.timed ? ` (${a.timed} with words)` : ''}` : '';
    const own = !!lib || (!!links.ids.length && !links.whole);
    return { b, lib, links: links.whole ? 'only the whole Dasam banis' : links.ids.length, sehaj: b.source === 'G', wait: waiting[b.id] ?? 0, own };
  });
  const own = rows.filter((r) => r.own), sehaj = rows.filter((r) => !r.own && r.sehaj), none = rows.filter((r) => !r.own && !r.sehaj);
  p(`## Banis (${rows.length})`);
  p();
  p(`- ${own.length} have a recording of their own.`);
  p(`- ${sehaj.length} more are part of Sri Guru Granth Sahib and have only the Sehaj Paath recording of their Angs.`);
  p(`- ${none.length} have no recording of their own yet, and the page says so: ${none.map((r) => baniTitle(r.b.id, r.b.en)).join(', ')}.`);
  p();
  p('| No. | Bani | Library | Sehaj Paath | Official pages | Waiting |');
  p('|---|---|---|---|---|---|');
  for (const r of rows) p(`| ${r.b.id} | ${baniTitle(r.b.id, r.b.en)} (${r.b.gurmukhi}) | ${r.lib || 'none'} | ${r.sehaj ? 'by its Angs' : 'no'} | ${r.links || 'none'} | ${r.wait || ''} |`);
  p();
  p('## Granths, by page');
  p();
  p('| Granth | Pages | Recordings |');
  p('|---|---|---|');
  const span = (k) => (PAGES[k] ? `${PAGES[k].unit === 'vaar' ? 'Vaar' : k === 'G' ? 'Ang' : 'Page'} ${PAGES[k].first} to ${PAGES[k].last}` : 'section by section');
  p(`| ${SOURCES.G.en} | ${span('G')} | Sehaj Paath for every Ang the server has the file of; official pages on the Angs below |`);
  p(`| ${SOURCES.D.en} | ${span('D')} | none of a single page. The page says so and names recordings of whole Dasam banis (Akal Ustat, Bachittar Natak, Chandi Charitar, Chandi di Vaar, Nehaklank Avtar, Shabad Hazare Patshahi 10). Zafarnama has none |`);
  for (const k of ['B', 'S', 'N', 'R']) p(`| ${SOURCES[k].en} | ${span(k)} | none |`);
  p(`| ${SOURCES.A?.en ?? 'Amrit Keertan'} | shabad by shabad | Sehaj Paath by its Angs when the shabad is of Sri Guru Granth Sahib |`);
  p();
  p('Angs with official pages: ' + ANG_AUDIO.map((r) => `${r.name} (${r.first === r.last ? r.first : `${r.first} to ${r.last}`})`).join(', ') + '.');
  p();
  p('## For the owner to decide');
  p();
  p('- These titles do not say for certain which text they are, so they stand under no bani: "Shabad Hazare" (there are two), "Savaiye" and "Sawaiyae", "Tetee Savaiyai", and "Ramkali Ki Vaar" (three; it is offered on its Angs). "Chandi Di Vaar" stands with the whole Dasam banis, by the owner\'s earlier rule.');
  p('- The waiting recordings need the permission of their owners first (docs/bani-audio-missing.md).');
  p('- Bhai Gurdas Ji\'s Vaaran and Kabit Savaiye, Bhai Nand Lal Ji, the Rehatname and Zafarnama have no recording in any list we hold.');
  return out.join('\n') + '\n';
}

if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  fs.writeFileSync(at('docs/BANI-RECORDINGS.md'), buildDoc());
  console.log('docs/BANI-RECORDINGS.md written');
}
