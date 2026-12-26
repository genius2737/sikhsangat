// Writes docs/owner-pack/granthi-sheet.md: what a granthi is asked to confirm, on one sheet with boxes to tick. Every date comes
// from the seed calendar (2027) or from the same rules (2028, not in the app yet), and every line of Gurbani is copied by this
// script from the BaniDB samples in scripts/samples, never typed. Nothing on it is marked as checked.
//   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/owner-pack/granthi-sheet.mjs          (npm run papers:granthi)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { generate, EVENTS } from '../calendar/rules.mjs';
import { SGPC_DAYS, WHOLE_YEARS } from '../calendar/jantri.mjs';
import { heldBack } from '../../src/dailyquote/alone.ts';
import { MAX_GURMUKHI } from '../../src/dailyquote/logic.ts';
import { banisOf } from '../../src/gurus/banis.ts';
import * as S from '../../src/search/logic.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
export const FILE = path.join(ROOT, 'docs/owner-pack/granthi-sheet.md');
const MAIN = ['Gurpurab', 'Shaheedi', 'Historical', 'Bhagat'];
const day = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '').replace('Sept', 'Sep');
const other = (r) => { const m = /Other date: (\w{3}),? (\d{1,2} \w{3,4}) (\d{4})/.exec(r.note); return m ? `${m[1]} ${m[2]}${m[3] === r.date.slice(0, 4) ? '' : ` ${m[3]}`}`.replace('Sept', 'Sep') : ''; };
const rule = (r) => ((/Date rule: (.*?)\.?(\n|$)/.exec(r.note) || [])[1] || '').replace(' of the Nanakshahi (2003) calendar', ' (Nanakshahi 2003)').replace(' of the Bikrami solar month (computed)', ' (Bikrami solar)').replace(/ \(computed, sunrise in Amritsar\)| \(computed\)/, ' (moon, worked out)');
export function sheet() {
  const y27 = read('src/data/seed/events.json').filter((r) => r.date.startsWith('2027') && MAIN.includes(r.category)), y28 = generate([2028]).filter((r) => MAIN.includes(r.category));
  const keyOf = (r) => r.id.replace(/^c\d\d-/, ''), at28 = new Map(y28.map((r) => [keyOf(r), r]));
  const dates = [...y27].sort((a, b) => a.date.localeCompare(b.date)).map((r) => { const n = at28.get(keyOf(r)); return `| ${r.title} | ${rule(r)} | ${day(r.date)} | ${other(r) || 'same'} | ${n ? day(n.date) : 'none'} | ${n ? other(n) || 'same' : ''} | ${r.checked === 'yes' || SGPC_DAYS[r.id] ? 'yes' : 'no'} | ☐ ☐ | |`; });
  // The lines: whole pauris of Barah Maha Majh and a Hukamnama, as BaniDB sent them. The first two of each pauri that may stand
  // alone today, and every line the app holds back.
  const verses = []; const walk = (x) => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { if (x.verseId && x.verse && x.verse.unicode) verses.push(x); else Object.values(x).forEach(walk); } };
  walk(read('scripts/samples/banidb-hukamnama-2026-11-25.json')); const hukam = verses.length; walk(read('scripts/samples/banis-27.json'));
  const pass = [], held = []; let group = [];
  verses.forEach((v, i) => {
    const l = { gurmukhi: v.verse.unicode, english: v.translation?.en?.bdb || '', punjabi: v.translation?.pu?.ss?.unicode || '', hindi: v.translation?.hi?.ss || '' }, ang = v.pageNo;
    if (/ੴ|ਮਹਲਾ|ਰਹਾਉ/.test(l.gurmukhi) || l.gurmukhi.length > MAX_GURMUKHI) return;
    const why = heldBack(l); if (why) { if (why !== 'unfinished') held.push({ ang, ...l, why }); } else group.push({ ang, ...l });
    if (/॥[੦-੯]+॥\s*$/.test(l.gurmukhi) || i === hukam - 1) { pass.push(...group.slice(0, 2)); group = []; }
  });
  const WHY = { birth: 'names a caste, birth or trade', community: 'names another community', harsh: 'harsh words' };
  const lineRow = (l) => `| ${l.ang} | ${l.gurmukhi} | ☐ ☐ | |`;
  const gurus = read('src/data/seed/gurus.json'), rows = read('src/search/banis.json'), banis = (Array.isArray(rows) ? rows : rows.banis || rows.items).map((b) => ({ id: b.id, gurmukhi: b.gurmukhi }));
  const listed = gurus.map((g, i) => ({ name: g.name, n: banisOf(i + 1, g.summary, banis, S.baniTitleOf, (id) => S.BANI_NAMES[id] ?? []).length }));
  const none = listed.filter((g) => !g.n), count = (f, k = 'review') => read(`src/data/seed/${f}.json`).filter((r) => r[k] === 'needs review').length;
  const text = `# Sheet for the granthi

Made by \`npm run papers:granthi\` from the app's own data. Nothing here has been checked by a granthi yet.

Name of the granthi: ______________________  Gurdwara: ______________________  Date: ____________

How to fill it: tick the box, or write the correction. Leave a line you are not sure of. Please send a photo of the sheet back.

## 1. Which calendar comes first? (2 minutes)

The app shows both dates side by side. Which one should stand first, and be used for the reminders?

- ☐ Nanakshahi calendar of 2003 (as now)
- ☐ SGPC jantri (Bikrami)
- Note: ________________________________________________

## 2. The main days of 2027 and 2028 (20 minutes)

"App" is the day the app shows. "SGPC" is the day by the SGPC jantri's rule, worked out by the app's own code; "same" means there is
no second date. "Printed" says whether a printed SGPC jantri day is already on file for it (the whole year is on file only for ${WHOLE_YEARS.join(', ')}).
The 2028 days are worked out by the same rules and are not in the app yet. Please compare with your jantri.
First box: the app's day is right. Second box: the SGPC day is right.

| Day | Rule | 2027 app | 2027 SGPC | 2028 app | 2028 SGPC | Printed | App / SGPC right | Correction |
|---|---|---|---|---|---|---|---|---|
${dates.join('\n')}

## 3. Lines of Gurbani that may stand alone on a card (15 minutes)

The app shows one line of Gurbani a day as a card (Pangti of the day). A line that needs its shabad to be understood should not stand
alone. The lines are exactly as BaniDB writes them; please do not correct the spelling here. First box: may stand alone. Second
box: must not. Your name is kept with each yes. These ${pass.length} come from Barah Maha Majh and one Hukamnama; the owner adds more in the same way.

| Ang | Line | Yes / No | Note |
|---|---|---|---|
${pass.map(lineRow).join('\n')}

The app holds back lines like these ${held.length} by itself. Is that right?

| Ang | Line | Why it is held back | Right / Wrong | Note |
|---|---|---|---|---|
${held.map((l) => `| ${l.ang} | ${l.gurmukhi} | ${WHY[l.why]} | ☐ ☐ | |`).join('\n')}

## 4. Guru Sahiban with no list of banis (5 minutes)

The page of each Guru Sahib lists his banis by the name BaniDB gives them. For these ${none.length} the
app finds no bani under such a name, so their page shows no list. Is that right?
If a bani should be there, write its name and Ang.

| Page | No list is right | A list should be there: name and Ang |
|---|---|---|
${none.map((g) => `| ${g.name} | ☐ | |`).join('\n')}

## 5. Works that BaniDB gives no number (5 minutes)

BaniDB has these texts by page or not as a bani of their own, so a recording of them cannot be placed under a bani. Where should they stand?

| Work | Own heading in Dasam Bani | Inside another folder (which?) | Do not list | Note |
|---|---|---|---|---|
| Bachittar Natak | ☐ | ☐ ____________ | ☐ | |
| 33 Savaiye | ☐ | ☐ ____________ | ☐ | |
| The long Chandi Charitar (Ukat Bilas and the second one) | ☐ | ☐ ____________ | ☐ | |

| Work | Own folder | Under Granths, by Vaar | Do not list | Note |
|---|---|---|---|---|
| Bhai Gurdas Ji's Vaaran | ☐ | ☐ | ☐ | |

## 6. Four short questions (5 minutes)

| Question | Yes | No | Correction |
|---|---|---|---|
| The lengths of a bani are named "SGPC", "Medium", "Taksal" and "Buddha Dal (longest)". Does the sangat know them by these names? | ☐ | ☐ | |
| In Larivaar the app also joins the closing marks (॥੧॥) to the words, as BaniDB does. Is that how it should look? | ☐ | ☐ | |
| The three Shastar Naam Mala recordings read only the opening part (Dasam pages 717 to 718). Is it right to call them Shastar Naam Mala? | ☐ | ☐ | |
| Is a drawing of the Khanda beside the greeting on the first page respectful? | ☐ | ☐ | |

## 7. If there is more time: the history texts

Facts in the dashboard that wait for a person who knows Sikh history (dashboard > Review queue, or on paper): Historical Gurdwaras ${count('historic_gurdwaras')},
personalities ${count('personalities')}, Sikh terms ${count('sikh_terms')}, About Sikhism ${count('about_sikhism')}, Sakhis ${count('sakhis')}.

---

For the owner, after the sheet comes back: calendar rows > dashboard > Calendar events (set "Date checked" to yes, "Do calendars differ" to
checked). Lines > Daily and news > Pangti lines (paste the line, yes or no, the granthi's name). Sections 1, 4, 5 and 6: tell Claude the answers.
`;
  return { text, dates: dates.length, pass: pass.length, held: held.length, none: none.map((g) => g.name), rules: EVENTS.length };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const s = sheet(); fs.writeFileSync(FILE, s.text); console.log(`${s.dates} days, ${s.pass} lines to answer, ${s.held} held back, no banis for: ${s.none.join(', ')}`); }
