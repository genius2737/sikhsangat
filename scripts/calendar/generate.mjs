#!/usr/bin/env node
// Writes the Sikh calendar for one or more years into src/data/seed/events.json.
//
//   npm run calendar:generate -- 2028            (adds or refreshes 2028)
//   npm run calendar:generate -- 2026 2027 --dry (prints a summary, writes nothing)
//
// Safe to run again: rows made by this script have ids like c28-g1-prakash, and only the rows of the years asked
// for are replaced. Every other row in the seed file is kept as it is. The dashboard's own copy of the events is not
// touched here; to add new rows to a running server, run `npm run seed:calendar` afterwards.
// The rules and the method are in scripts/calendar/rules.mjs and docs/CALENDAR.md.
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { generate } from './rules.mjs';

const SEED = new URL('../../src/data/seed/events.json', import.meta.url);
const args = process.argv.slice(2);
const dry = args.includes('--dry');
const years = args.filter((a) => /^\d{4}$/.test(a)).map(Number);
if (!years.length || years.some((y) => y < 1950 || y > 2100)) {
  console.error('Give one or more years between 1950 and 2100, e.g. npm run calendar:generate -- 2028');
  process.exit(1);
}

const rows = generate(years);
const mine = new RegExp(`^c(${years.map((y) => String(y).slice(2)).join('|')})-`);
const old = JSON.parse(readFileSync(SEED, 'utf8'));
const kept = old.filter((r) => !mine.test(String(r.id)));
const out = [...kept, ...rows].sort((a, b) => {
  const da = /^\d{4}-/.test(a.date) ? a.date : `0000-${a.date}`, db = /^\d{4}-/.test(b.date) ? b.date : `0000-${b.date}`;
  return da.localeCompare(db);
});
const count = (k) => rows.filter((r) => r.category === k).length;
console.log(`${years.join(', ')}: ${rows.length} rows (${['Gurpurab', 'Shaheedi', 'Historical', 'Bhagat', 'Sangrand', 'Puranmashi', 'Masya', 'Panchami'].map((k) => `${k} ${count(k)}`).join(', ')}); ${rows.filter((r) => r.review).length} need review. ${kept.length} other rows kept.`);
if (dry) { console.log('Dry run: nothing written.'); process.exit(0); }
const text = '[\n' + out.map((r) => '  ' + JSON.stringify(r)).join(',\n') + '\n]\n';
writeFileSync(new URL('events.json.tmp', SEED), text);
renameSync(new URL('events.json.tmp', SEED), SEED);
console.log(`Wrote ${out.length} rows to src/data/seed/events.json`);
