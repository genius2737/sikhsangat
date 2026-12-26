// Every starter note of the Calendar reads in Punjabi and in Hindi, whole. Run: node src/calendar/noteIn.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHROME_TEXT } from '../chrome/strings.ts';
import { CALENDAR_NOTE_GROUPS } from '../chrome/calendarNotes.ts';
import { noteIn } from './noteIn.ts';

const raw = JSON.parse(readFileSync(new URL('../data/seed/events.json', import.meta.url), 'utf8'));
const events = Array.isArray(raw) ? raw : raw.items;
const tr = (lang, used) => (en, v = {}) => { used.add(en); return (CHROME_TEXT[en]?.[lang] ?? en).replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m); };
for (const [lang, own, other] of [['pa', /[\u0A05-\u0A74]/, /[\u0904-\u0963]/], ['hi', /[\u0904-\u0963]/, /[\u0A05-\u0A74]/]]) {
  const used = new Set();
  for (const e of events) {
    const out = noteIn(e.note, lang, tr(lang, used));
    assert.equal(out.split('\n').length, e.note.split('\n').length);
    assert.doesNotMatch(out.replaceAll('SGPC', ''), /[A-Za-z{}]/, `${e.id}: ${out}`);
    assert.match(out, own); assert.doesNotMatch(out, other, `${e.id}: ${out}`);
    // every year and day of the month in the English line is in the other language too
    for (const n of e.note.match(/\d{4}/g) ?? []) assert.ok(out.includes(n), `${e.id}: ${n}`);
  }
  const unused = CALENDAR_NOTE_GROUPS.flatMap((g) => Object.keys(g.text)).filter((k) => !used.has(k));
  assert.deepEqual(unused, [], 'no line that is never shown');
}
assert.equal(noteIn(events[0].note, 'en', () => 'x'), events[0].note);
assert.equal(noteIn('Our own diwan at 5.', 'pa', (en) => en), 'Our own diwan at 5.', "the owner's own words stay");
console.log('calendar notes in Punjabi and Hindi: ok');
