// Tests for src/dailyquote/logic.ts. Run: npm run test:daily-quote
import assert from 'node:assert/strict';
import { pickPangti, candidates, dayFromBaniDB, cleanPrefs, toCardVerse, tr, TEXT, DEFAULT_PREFS, MAX_GURMUKHI } from './logic.ts';
import { wallpaperSvg, WALL_W, WALL_H, cardFileName } from '../sharecard/logic.ts';

const line = (id, gurmukhi, extra = {}) => ({ id, ang: 5, gurmukhi, heading: false, translit: '', translitHi: '', english: 'EN ' + id, punjabi: '', hindi: 'HI ' + id, ...extra });
const day = (date, lines) => ({ date, ang: 5, time: null, lines, audio: { hukamnama: null, katha: null }, credit: { text: '', audio: '', page: '' }, timings: null });
const g1 = 'ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥', g2 = 'ਹਰਿ ਹਰਿ ਨਾਮੁ ਜਪਿ ਮਨ ਮੇਰੇ ॥ & <x>';
const d = day('2026-12-14', [line(1, 'ਮਹਲਾ ੫ ॥', { heading: true }), line(2, g1), line(3, g2), line(4, 'ਲੰਬੀ '.repeat(60))]);

assert.equal(pickPangti(null, 'en'), null);
assert.equal(pickPangti(day('2026-12-14', []), 'en'), null);
assert(candidates(d).every((l) => !l.heading && l.gurmukhi.length <= MAX_GURMUKHI));
const p = pickPangti(d, 'en');
assert(p && [g1, g2].includes(p.gurmukhi), 'Gurmukhi is one of the lines, unchanged');
assert.deepEqual(pickPangti(d, 'en'), p, 'same day, same line');
assert(pickPangti(d, 'hi').meaning.startsWith('HI'));
assert.equal(pickPangti(d, 'pa').meaningLang, 'en', 'falls back to English when there is no Punjabi meaning');
const svg = wallpaperSvg(toCardVerse(pickPangti(d, 'en')));
assert(svg.includes(`viewBox="0 0 ${WALL_W} ${WALL_H}"`) && svg.includes('Sangat Saathi') && !svg.includes('<x>'));
assert.equal(cardFileName('wallpaper', new Date(2026, 11, 14)), 'sangat-saathi-wallpaper-20261214');
assert.deepEqual(cleanPrefs('nonsense'), DEFAULT_PREFS);
assert.equal(cleanPrefs({ lang: 'xx', reminder: { enabled: true, hour: 99, minute: -4 } }).reminder.hour, 23);
assert.equal(cleanPrefs({ reminder: { enabled: 'yes' } }).reminder.enabled, false);
for (const k of Object.keys(TEXT)) for (const l of ['pa', 'en', 'hi']) assert(tr(k, l).length > 0, k + l);
// Straight from BaniDB, when our server has no record: headings marked, empty lines dropped, the day's date kept.
assert.equal(dayFromBaniDB(null, '2026-12-20'), null);
assert.equal(dayFromBaniDB({ verses: [{ id: '1', gurmukhi: '  ' }], date: null, ang: null }, '2026-12-20'), null);
const bd = dayFromBaniDB({ verses: [{ id: '7', gurmukhi: 'ਸੋਰਠਿ ਮਹਲਾ ੫ ॥', header: 1, ang: 608 }, { id: '8', gurmukhi: g1, english: 'E8', punjabi: 'P8', ang: 608 }, { id: '9', gurmukhi: '' }], date: '2026-12-19', ang: 608 }, '2026-12-20');
assert.equal(bd.date, '2026-12-19'); assert.equal(bd.ang, 608); assert.equal(bd.lines.length, 2);
assert.equal(bd.lines[0].heading, true);
assert.equal(pickPangti(bd, 'pa').gurmukhi, g1); assert.equal(pickPangti(bd, 'pa').meaning, 'P8');
assert.equal(dayFromBaniDB({ verses: [{ id: 'x', gurmukhi: g1 }], date: null, ang: null }, '2026-12-20').date, '2026-12-20');
console.log('daily quote ok');
