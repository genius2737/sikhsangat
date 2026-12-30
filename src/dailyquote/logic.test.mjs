// Tests for src/dailyquote/logic.ts. Run: npm run test:daily-quote
import assert from 'node:assert/strict';
import { pickPangti, candidates, cleanPrefs, toCardVerse, tr, TEXT, DEFAULT_PREFS, MAX_GURMUKHI } from './logic.ts';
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
// A saved reminder no longer fixes the page's language: only one chosen on the page (own) stays (30 Dec 2026).
assert.equal(cleanPrefs({ lang: 'pa' }).own, false); assert.equal(cleanPrefs({ lang: 'pa', own: true }).own, true); assert.equal(cleanPrefs({ lang: 'xx', own: true }).own, false);
assert.equal(toCardVerse(p, 'pa').angWord, 'ਅੰਗ');
assert.equal(cleanPrefs({ reminder: { enabled: 'yes' } }).reminder.enabled, false);
for (const k of Object.keys(TEXT)) for (const l of ['pa', 'en', 'hi']) assert(tr(k, l).length > 0, k + l);
// One day for every screen: the Pangti screen takes its day from loadCurrent, like both Hukamnama screens, and never
// resolves the day itself (that is how it could quote a different day from them).
import { readFileSync } from 'node:fs';
const screen = readFileSync(new URL('../../app/daily-quote.tsx', import.meta.url), 'utf8');
assert(/loadCurrent\(serverDay, show\)/.test(screen) && /serverDay = on\('daily_hukamnama'\)/.test(screen), 'the Pangti uses loadCurrent with the Today\'s Hukamnama switch');
assert(!/getHukamnamaWithMeta|loadDay\(/.test(screen), 'the Pangti screen asks neither BaniDB nor our server on its own');
assert(/isStale\(pangti\.date\)/.test(screen) && /'older'/.test(screen), 'an earlier day is labelled with its date, never shown as today\'s');
// The same day gives the same Pangti whether it came from our server's record or from BaniDB's own today.
const { cleanDay, dayFromVerses } = await import('../dailyhukamnama/logic.ts');
const vs = [{ id: '7', gurmukhi: 'ਸੋਰਠਿ ਮਹਲਾ ੫ ॥', english: '', translit: '', ang: 608 }, { id: '8', gurmukhi: g1, english: 'E8', translit: '', punjabi: 'P8', ang: 608 }, { id: '9', gurmukhi: g2, english: 'E9', translit: '', ang: 608 }];
const fromBani = dayFromVerses({ date: '2026-12-19', ang: 608, verses: vs });
const fromServer = cleanDay({ date: '2026-12-19', ang: 608, today: '2026-12-19', isToday: true, lines: vs.map((v) => ({ id: Number(v.id), ang: v.ang, gurmukhi: v.gurmukhi, english: v.english, punjabi: v.punjabi })) });
assert.deepEqual(pickPangti(fromBani, 'en'), pickPangti(fromServer, 'en'), 'one day, one Pangti, from either source');
assert.equal(fromBani.lines[0].heading, true, 'the heading line is never the Pangti');
assert.equal(dayFromVerses({ date: null, ang: null, verses: vs }), null, 'an undated BaniDB answer is never taken for today');
assert(TEXT.older.en.includes('not today'));
// The website has no reminder switch: only the words that it works in the phone app (M45).
const rem = screen.slice(screen.indexOf("tr('reminder', lang)} />"));
assert(/Platform\.OS === 'web' \? <Card><P>\{tr\('reminderPhone', lang\)\}<\/P><\/Card> : \(/.test(rem) && rem.indexOf("'reminderPhone'") < rem.indexOf('setReminder('), 'the switch is drawn on phones only');
console.log('daily quote ok');
