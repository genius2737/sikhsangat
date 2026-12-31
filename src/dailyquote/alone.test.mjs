// Which lines may stand alone on a card (src/dailyquote/alone.ts). Real lines come from the saved BaniDB samples in the
// repo (scripts/samples, src/reader/sections.fixture.json); no Gurbani is typed here. A caste word is tested as a word on
// its own, between filler letters.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { NO_RULE, aloneLines, fullShabad, heldBack, lineKey, ruleFrom } from './alone.ts';
import { pickPangti, toCardVerse, candidates, TEXT } from './logic.ts';
import { cleanDay } from '../dailyhukamnama/logic.ts';
import { pickLine } from '../statuscards/logic.ts';
import { verseCardSvg, wallpaperSvg } from '../sharecard/logic.ts';

const src = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const H = createRequire(import.meta.url)('../../backend/dailyhukamnama.js');
const b = H.fromBaniDB(JSON.parse(src('scripts/samples/banidb-hukamnama-2026-11-25.json')));
const fx = JSON.parse(src('src/reader/sections.fixture.json'));
const G = (g, x = {}) => ({ gurmukhi: g, ...x });
const F = 'ਕਖਗਘ';

// The fault: a line that names a caste, a birth or a trade is never offered, whichever of its texts says so.
for (const w of ['ਚਮਾਰਾ', 'ਚੰਮਾਰੰ', 'ਚਮਾਰੁ', 'ਨੀਚੁ', 'ਜਾਤਿ', 'ਬ੍ਰਾਹਮਣੁ', 'ਸੂਦ੍ਰ', 'ਚੰਡਾਲੁ']) assert.equal(heldBack(G(`${F} ${w} ${F} ॥`)), 'birth', w);
assert.equal(heldBack(G(F, { english: 'So speaks the leather-worker.' })), 'birth');
assert.equal(heldBack(G(F, { english: 'My social status is low, and my ancestry is humble.' })), 'birth');
for (const w of ['Brahmin', 'Brahmins', 'Braahman', "Kh'shaatriya", 'Kshatriyas', 'Khatri', 'Soodra', 'Shudras', 'Vaishya', 'outcaste', 'outcast', 'chandaal', 'Chandala', 'shoemaker', 'low-caste', 'Chamaar'])
  assert.equal(heldBack(G(F, { english: `He is called a ${w} here.` })), 'birth', w);
assert.equal(heldBack(G(F, { english: 'A plain meaning.', punjabi: 'ਮੈਂ ਨੀਵੀਂ ਜਾਤਿ ਦਾ ਹਾਂ' })), 'birth', 'the Punjabi meaning alone is enough');
assert.equal(heldBack(G(F, { english: 'A plain meaning.', hindi: 'मेरी जाति नीच है' })), 'birth', 'the Hindi meaning alone is enough');
assert.equal(heldBack(G(`${F} ਤੁਰਕ ${F}`)), 'community');
assert.equal(heldBack(G(F, { english: 'They fall into hell.' })), 'harsh');
assert.equal(heldBack(G(F, { english: 'One who serves the Lord,' })), 'unfinished');
assert.equal(heldBack(G(F, { english: 'and so finds peace. ||1||' })), 'unfinished');
assert.equal(heldBack(G(F, { english: 'He finds peace. ||1||Pause||' })), '');
// Words that only look alike stay: "went", "month of Vaisakh", "slowly", "hello" and "class" are none of these.
for (const l of [G('ਜਾਤਾ'), G('ਵੈਸਾਖਿ'), G('ਵਰਨੀ'), G(F, { english: 'Slowly the lotus flowers below.' }), G(F, { english: 'The glass shell is passed.' })]) assert.equal(heldBack(l), '', l.english ?? l.gurmukhi);

// Real lines of the saved texts.
const rows = Object.values(fx).flatMap((x) => x.rows).filter((r) => r[0] === 0).map((r) => r[3]);
const held = rows.filter((g) => heldBack(G(g)));
for (const w of ['ਨੀਚ ਜਾਤਿ', 'ਮਲੇਛ', 'ਬ੍ਰਾਹਮਣ', 'ਤੁਰਕ', 'ਸੂਦ੍ਰ']) assert.ok(rows.some((g) => g.includes(w)) && rows.filter((g) => g.includes(w)).every((g) => held.includes(g)), w);
assert.ok(held.length < rows.length * 0.05, `the block leaves most lines: ${held.length} of ${rows.length} held back`);

// Pangti of the day, card and wallpaper: whatever the day, the picked line is one that passes.
const base = H.publicRecord({ date: '2026-11-25', ang: b.ang, shabadIds: b.shabadIds, lines: b.lines, audio: {} }, null);
const bad = b.lines.filter((l) => heldBack(l)).map((l) => l.gurmukhi);
assert.ok(bad.some((g) => g.includes('ਨੀਚ')), 'the sample day has a line the block holds back');
for (let d = 1; d <= 28; d++) for (const lang of ['pa', 'en', 'hi']) {
  const day = cleanDay({ ...base, date: `2026-11-${String(d).padStart(2, '0')}` });
  const p = pickPangti(day, lang);
  assert.ok(p && !bad.includes(p.gurmukhi), `${day.date}: ${p?.gurmukhi}`);
  assert.ok(b.lines.some((l) => l.gurmukhi === p.gurmukhi), 'the line is BaniDB\'s, unchanged');
  for (const svg of [verseCardSvg(toCardVerse(p)), wallpaperSvg(toCardVerse(p))]) assert.ok(!svg.includes('ਨੀਚ'));
}
// Status cards from a bani (Asa di Var here has the most): no variant ever gives a held line.
const bani = fx['90'].rows.map((r, i) => ({ gurmukhi: r[3], ang: r[2] ?? undefined, line: (i % 19) + 1, header: r[0] }));
for (let v = 0; v < 400; v++) assert.equal(heldBack(G(pickLine(bani, 'x', v).gurmukhi)), '');

// A day whose every line is held gives no card, never the least bad line.
const only = cleanDay({ ...base, lines: b.lines.filter((l) => bad.includes(l.gurmukhi)) });
assert.ok(candidates(only).length > 0 && pickPangti(only, 'en') === null);
for (const l of ['pa', 'en', 'hi']) assert.ok(TEXT.held[l] && TEXT.fullShabad[l]);

// The granthi's list: "yes" may be offered and is then preferred, "no" never is, spacing and verse marks do not matter.
const day = cleanDay(base);
const no = ruleFrom([{ line: day.lines[3].gurmukhi.replace(' ॥', '  '), alone: 'no' }]);
assert.equal(heldBack(day.lines[3], no), 'list');
const yes = ruleFrom([{ line: bad.find((g) => g.includes('ਨੀਚ')), alone: 'yes' }]);
assert.equal(pickPangti(day, 'en', 'same', yes).gurmukhi, bad.find((g) => g.includes('ਨੀਚ')), 'a granthi may allow what the block holds back');
assert.deepEqual(aloneLines(day.lines, yes).map((l) => l.gurmukhi), [bad.find((g) => g.includes('ਨੀਚ'))], 'and only approved lines are offered when the text has any');
const both = ruleFrom([{ line: F, alone: 'yes' }, { line: F, alone: 'no' }]);
assert.ok(both.no.has(lineKey(F)) && !both.yes.has(lineKey(F)), 'no wins');
assert.deepEqual([ruleFrom(null).yes.size, ruleFrom([{ line: 5, alone: 'yes' }, null, { line: F, alone: 'maybe' }]).yes.size], [0, 0]);
assert.deepEqual(aloneLines([G(F)], NO_RULE), [G(F)]);

// The whole shabad is one tap away: the Hukamnama page, the bani, or the Ang.
const on = (...f) => (x) => f.includes(x);
assert.deepEqual(fullShabad({ ang: 5 }, on('hukamnama', 'daily_hukamnama'), true), { pathname: '/hukamnama' });
assert.deepEqual(fullShabad({ ang: 5 }, on('hukamnama', 'daily_hukamnama'), false), { pathname: '/hukamnama' });
assert.deepEqual(fullShabad({ ang: 5 }, on('sggs'), true), { pathname: '/sggs', params: { ang: '5' } });
assert.deepEqual(fullShabad({ ang: 5, bani: { id: 2, name: 'Japji Sahib' } }, on('nitnem', 'hukamnama'), true), { pathname: '/bani/[id]', params: { id: '2', title: 'Japji Sahib' } });
assert.equal(fullShabad({ ang: null }, on(), true), null);

// Wiring: both screens use the dashboard's list and show the link, also when no line is offered; the reminder carries no
// line of its own and opens the Pangti screen; the server sends a "yes" only with a granthi's name, and never the name.
for (const f of ['backend/server.js', 'src/content.tsx']) assert.match(src(f), /'feat_status_cards',|feat_status_cards: 'on'/, `Status cards are on by default: ${f}`);
const q = src('app/daily-quote.tsx'), c = src('app/status-cards.tsx'), server = src('backend/server.js');
assert.match(q, /pickPangti\(day, lang, pref, rule\)/); assert.equal(q.match(/\{readWhole \?/g).length, 2);
assert.match(c, /loadCard\(current, lang, variant, serverDay, rule, /); assert.equal(c.match(/readWhole \?/g).length, 2);
// A line a person chose alone that the list holds back makes no picture (src/statuscards/logic.test.mjs has the rule).
assert.match(c, /mayNotStandAlone\(loaded\.lines, at, rule\) \? tr\('notAlone', lang\)/); assert.match(c, /content && !stop \? cardSvg/);
assert.match(q, /setFeatureDaily\(REMINDER_ID, r, tr\('reminderTitle', lang\), tr\('reminderBody', lang\), '\/daily-quote', true\)/);
for (const k of ['reminderTitle', 'reminderBody']) for (const l of ['pa', 'en', 'hi']) assert.ok(!/[॥।੧-੯]{2}|॥/.test(TEXT[k][l]));
assert.match(server, /r\.alone === 'yes' && r\.by\)\)\.map\(\(\{ id, line, alone \}\)/);
console.log(`pangti lines ok: ${held.length} of ${rows.length} saved lines held back`);
