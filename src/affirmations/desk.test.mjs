// Affirmations on a computer: the show keeps every safety limit whatever is chosen, rests for Gurbani, starts only from a
// press after the notice, and is wired to its switches. Run: node src/affirmations/desk.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAPS, SPEEDS, STRENGTHS } from './everywhere.ts';
import { cleanDeskPrefs, createDesk, deskOrder, deskPlan } from './desk.ts';
import { COMPUTER } from './computerText.ts';

const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
let n = 0;
const test = (name, f) => { f(); n++; console.log('ok  ', name); };
const LINES = Array.from({ length: 5 }, (_, i) => ({ id: `l${i}`, text: `Line ${i}`, pa: '' }));

// A clock that is moved by hand, so an hour of the show takes no time.
function show(plan, lines = LINES, ms = 3600_000, during = () => {}) {
  let now = 0, id = 0; const waiting = new Map(), frames = [];
  const desk = createDesk(() => ({ lines, plan }), (f) => frames.push({ ...f, at: now }), {
    set: (fn, d) => { waiting.set(++id, { fn, at: now + d }); return id; }, clear: (i) => waiting.delete(i), now: () => now,
  });
  while (waiting.size) {
    const [i, next] = [...waiting].sort((a, b) => a[1].at - b[1].at)[0];
    if (next.at > ms) break;
    waiting.delete(i); now = next.at; next.fn(); during(desk, now);
  }
  desk.stop();
  return { frames, waiting };
}

test('no choice can pass the limits: one line every 4 seconds at most, faint, slow fades', () => {
  for (const s of [...SPEEDS, 'faster']) for (const w of [...STRENGTHS, 'brightest']) {
    const plan = deskPlan(s, w);
    assert.ok(plan.peak <= CAPS.maxOpacity && plan.fade >= CAPS.minFadeMs && plan.gap >= 4000, `${s} ${w}`);
    const ups = show(plan, LINES, 600_000).frames.filter((f) => f.up);
    assert.ok(ups.length > 30);
    ups.forEach((f, i) => { if (i) assert.ok(f.at - ups[i - 1].at >= 4000 && f.line.id !== ups[i - 1].line.id, `${s} ${w} ${i}`); });
  }
});
test('each line fades out before the next comes', () => {
  const { frames } = show(deskPlan('quick', 'clearer'), LINES, 60_000);
  for (let i = 1; i < frames.length - 1; i++) if (frames[i].up) assert.equal(frames[i - 1].up, false);
});
test('every line is shown once before any comes again; one line alone repeats', () => {
  const ups = show(deskPlan('quick', 'normal'), LINES, 21_000).frames.filter((f) => f.up).map((f) => f.line.id);
  assert.equal(new Set(ups.slice(0, 5)).size, 5);
  assert.ok(show(deskPlan('quick', 'normal'), LINES.slice(0, 1), 21_000).frames.filter((f) => f.up).length > 3);
  assert.notEqual(deskOrder(LINES, 'l0', () => 0.999)[0].id, 'l0');
});
test('it rests while Gurbani is open or playing: the line goes, and none comes until it ends', () => {
  let rested = false;
  const { frames } = show(deskPlan('quick', 'normal'), LINES, 60_000, (d, now) => { if (!rested && now > 10_000) { rested = true; d.rest(true); } });
  const at = frames.findIndex((f) => f.resting);
  assert.ok(at > 0 && frames.slice(at).every((f) => !f.up));
});
test('Stop leaves nothing running and nothing on show', () => {
  const { frames, waiting } = show(deskPlan('normal', 'softer'), LINES, 20_000);
  assert.equal(waiting.size, 0);
  assert.deepEqual({ up: frames.at(-1).up, line: frames.at(-1).line }, { up: false, line: null });
});
test('saved choices of any kind are checked', () => {
  assert.deepEqual(cleanDeskPrefs('{"speed":"ultra","strength":9}'), { speed: 'normal', strength: 'clearer' });
  assert.deepEqual(cleanDeskPrefs('nonsense'), { speed: 'normal', strength: 'clearer' });
  assert.deepEqual(cleanDeskPrefs({ speed: 'slow', strength: 'softer' }), { speed: 'slow', strength: 'softer' });
});
test('it starts only from a press and only after both notes; the window keeps the caps; the guard and the page are wired', () => {
  const card = read('src/affirmations/ComputerCard.tsx'), store = read('src/affirmations/deskStore.ts'), guard = read('src/affirmations/DeskGuard.tsx');
  assert.match(card, /const accepted = noticeAccepted && st\.prefs\.noteSeen;/);
  assert.match(card, /if \(accepted\) startDesk\(.*\); else setAsking\(true\)/);
  assert.equal((card.match(/startDesk\(/g) || []).length, 2, 'only Start and the notice start it');
  assert.match(store, /clampOpacity\(opts\.plan\.peak\)/);
  assert.doesNotMatch(store, /innerHTML/);
  assert.match(guard, /const rest = playing \|\| \(front && !calm\(path\)\)/);
  assert.match(read('app/_layout.tsx'), /<DeskGuard \/>/);
  assert.match(read('app/affirmations/index.tsx'), /<ComputerCard \/>/);
});
test('the words: three languages, no long dash, no claim about the mind', () => {
  for (const [k, v] of Object.entries(COMPUTER)) {
    assert.ok(v.en && /[\u0A00-\u0A7F]/.test(v.pa) && /[\u0900-\u097F]/.test(v.hi), k);
    assert.doesNotMatch(v.en + v.pa + v.hi, /[\u2013\u2014]/, k);
    assert.doesNotMatch(v.en, /sublimin|subconscious|brain|reprogram|heal/i, k);
  }
});
test('the switches: on by default on the server and in the app, with help, a Feature check row and the dashboard page\'s own controls', () => {
  const server = read('backend/server.js'), content = read('src/content.tsx'), admin = read('backend/admin.html'), preview = read('backend/adminpreview.js');
  const mvp = server.slice(server.indexOf('const MVP_ON'), server.indexOf('const ALWAYS_ON'));
  for (const f of ['feat_affirmations', 'feat_affirm_small_window', 'feat_affirm_windows']) {
    assert.ok(mvp.includes(`'${f}'`), f);
    assert.match(content, new RegExp(`${f}: 'on'`));
    assert.match(server, new RegExp(`\\{ key: '${f}'`));
    assert.match(admin, new RegExp(`\\['${f}', '`));
    assert.match(preview, new RegExp(`flag: '${f}'`));
    assert.match(read('docs/FEATURE-SWITCHES.md'), new RegExp('`' + f + '` \\| on'));
  }
});
console.log(`\ndesk: ${n} checks passed`);
