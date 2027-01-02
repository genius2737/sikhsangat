// Continue where I left off (feat_resume_listening): on by default, cheap bounded writes, safe resume points, and the
// Continue card works for Kirtan library, Library, Sehaj and vyakhya recordings too.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseResume, shouldWrite, resumeAt, makeResume, clock, continueItem, cleanResumeItem, WRITE_EVERY_S } from './resume.ts';
import { continueTarget } from './continueTarget.ts';
import { KINDS } from './logic.ts';
import { playerItems } from '../pageaudio/logic.ts';

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

test('the switch is on by default and listed in the dashboard', () => {
  assert.match(read('../content.tsx'), /feat_resume_listening: 'on'/);
  assert.match(read('../../backend/server.js'), /key: 'feat_resume_listening'/);
  assert.match(read('../../backend/server.js'), /MVP_ON = \[[^\]]*'feat_resume_listening'/s);
});
test('parse drops damaged or radio entries', () => {
  assert.equal(parseResume(null), null);
  assert.equal(parseResume('{oops'), null);
  assert.equal(parseResume(JSON.stringify({ key: 'radio:1', kind: 'radio', pos: 50 })), null);
  assert.deepEqual(parseResume(JSON.stringify({ key: 'kirtan:1', kind: 'kirtan', pos: 61.7, dur: 300, at: 5, extra: 'x' })), { key: 'kirtan:1', kind: 'kirtan', pos: 61, dur: 300, at: 5 });
  assert.equal(parseResume(JSON.stringify({ key: 'kirtan:1', kind: 'kirtan', pos: -4 })).pos, 0);
});
test('writes only every 10 s, never in the first seconds, at once for a new track', () => {
  const r = makeResume('kirtan:1', 'kirtan', 30, 300);
  assert.equal(shouldWrite(null, 'kirtan:1', 2), false);
  assert.equal(shouldWrite(null, 'kirtan:1', 30), true);
  assert.equal(shouldWrite(r, 'kirtan:1', 35), false);
  assert.equal(shouldWrite(r, 'kirtan:1', 30 + WRITE_EVERY_S), true);
  assert.equal(shouldWrite(r, 'kirtan:1', 10), true); // a seek back
  assert.equal(shouldWrite(r, 'kirtan:2', 31), true);
});
test('resume point: this track only, not too early, not at the end', () => {
  const r = makeResume('kirtan:1', 'kirtan', 120, 300);
  assert.equal(resumeAt(r, 'kirtan:1'), 120);
  assert.equal(resumeAt(r, 'kirtan:2'), 0);
  assert.equal(resumeAt(null, 'kirtan:1'), 0);
  assert.equal(resumeAt(makeResume('kirtan:1', 'kirtan', 3, 300), 'kirtan:1'), 0);
  assert.equal(resumeAt(makeResume('kirtan:1', 'kirtan', 295, 300), 'kirtan:1'), 0);
});
test('clock', () => { assert.equal(clock(725), '12:05'); assert.equal(clock(3725), '1:02:05'); assert.equal(clock(-3), '0:00'); });
test('wired in: Home and Listen show the card, the player saves, Settings clears', () => {
  assert.match(read('./ContinueListening.tsx'), /on\('resume_listening'\)/);
  assert.match(read('./PlayerProvider.tsx'), /shouldWrite/);
  assert.match(read("../../app/settings.tsx"), /clearResume\(\)/);
  assert.match(read('../../app/(tabs)/listen.tsx'), /<ContinueListening/);
});

const lib = { id: 't1', kind: 'library', key: 'library:t1', title: 'Tu Mera Raakha', artist: 'Bhai X', theme: 'Album', url: 'https://www.sikhlive.com/a.mp3', page: 'https://www.sikhlive.com/p', credit: 'Source: SikhLive.com', license: '' };
test('the snapshot keeps only a usable https item that matches the key', () => {
  const r = makeResume('library:t1', 'library', 120, 600, 7, lib);
  assert.deepEqual(r.item, { id: 't1', title: 'Tu Mera Raakha', artist: 'Bhai X', theme: 'Album', url: 'https://www.sikhlive.com/a.mp3', page: 'https://www.sikhlive.com/p', credit: 'Source: SikhLive.com' });
  assert.deepEqual(parseResume(JSON.stringify(r)), r, 'kept through storage');
  assert.equal(makeResume('library:t1', 'library', 120, 600, 7, { ...lib, url: 'file:///data/a.mp3' }).item, undefined, 'a saved copy on the phone is not kept here');
  assert.equal(makeResume('library:t2', 'library', 120, 600, 7, lib).item, undefined, 'another track id');
  assert.equal(cleanResumeItem({ ...lib, url: 'javascript:alert(1)' }, 'library:t1'), undefined);
  assert.equal(cleanResumeItem({ ...lib, title: '' }, 'library:t1'), undefined);
  assert.equal(parseResume(JSON.stringify({ ...r, item: { id: 't1' } })).item, undefined, 'a damaged snapshot is dropped, the position stays');
});
test('Continue: Listen rows only while still listed, other recordings from their snapshot', () => {
  const r = makeResume('library:t1', 'library', 120, 600, 7, lib);
  const last = { key: 'library:t1', kind: 'library' };
  const it = continueItem(last, [], r, false);
  assert.equal(it.url, lib.url); assert.equal(it.kind, 'library'); assert.equal(it.license, '');
  assert.equal(continueItem(last, [], null, false), null, 'no position saved: nothing to play');
  assert.equal(continueItem({ key: 'library:t9', kind: 'library' }, [], r, false), null, 'the snapshot is for another track');
  const row = { key: 'kirtan:k1', title: 'Row' };
  const rk = makeResume('kirtan:k1', 'kirtan', 50, 300, 7, { ...lib, id: 'k1', key: 'kirtan:k1' });
  assert.equal(continueItem({ key: 'kirtan:k1', kind: 'kirtan' }, [row], rk, true), row);
  assert.equal(continueItem({ key: 'kirtan:k1', kind: 'kirtan' }, [], rk, true), null, 'a removed Listen row never comes back');
  assert.equal(continueItem({ key: 'kirtan:k1', kind: 'kirtan' }, [], rk, false).url, lib.url, 'Kirtan library only: from the snapshot');
  assert.equal(continueItem({ key: 'radio:r1', kind: 'radio' }, [], rk, false), null, 'radio is never a snapshot');
});
const PAGE_URL = 'https://media.sikhlive.com/' + 'katha/'.repeat(30) + 'part-1.mp3'; // longer than the old 120-letter limit
test('Continue remembers katha, dhadi, speeches and SikhNet recordings, and goes back to their page (critique H30)', () => {
  const a = { url: 'https://sikhlive.com/katha/x/', site: 'sikhlive.com', title: 'Katha X', folders: [], tracks: [{ title: 'Part 1', artist: 'Giani X', album: '', duration: '', audio: PAGE_URL, page: 'https://sikhlive.com/katha/x/', kind: 'audio' }] };
  const [item] = playerItems(a);
  const r = parseResume(JSON.stringify(makeResume(item.key, item.kind, 120, 3000, 7, item)));
  assert.equal(r.item.url, PAGE_URL);
  const s = { listen: true, library: true, kirtanLibrary: true, sehaj: true, vyakhya: true };
  const to = continueTarget('kirtan', s, item.key, r.item.home);
  assert.equal(to.href, '/view?url=https%3A%2F%2Fsikhlive.com%2Fkatha%2Fx%2F&title=Katha%20X');
  assert.equal(continueItem({ key: item.key, kind: 'kirtan' }, [], r, to.listenRow).url, PAGE_URL);
  assert.equal(continueTarget('kirtan', s, 'link:https://x.org/a.mp3', '/dhadi').href, '/dhadi');
  assert.equal(continueTarget('kirtan', s, 'link:https://x.org/a.mp3', ''), null, 'no page known: no card');
});
test('every kind the player plays is kept, except live radio (critique H30)', () => {
  for (const k of KINDS) {
    const r = parseResume(JSON.stringify(makeResume(`${k}:t1`, k, 60, 300, 7, { ...lib, key: `${k}:t1` })));
    if (k === 'radio') assert.equal(r, null); else assert.equal(r.item.url, lib.url, k);
  }
  const on = { listen: true, library: true, kirtanLibrary: true, sehaj: true, vyakhya: true, amritvela: true, hukamnama: true, sangrand: true };
  for (const k of KINDS) assert.ok(continueTarget(k, on, `${k}:t1`), k);
  assert.equal(continueTarget('hukamnama', on, 'daily-hukamnama:hukamnama:2026-12-24').href, '/hukamnama?date=2026-12-24');
});
test('the private library: its address, which carries a sign-in, is never written here', () => {
  assert.equal(makeResume('private:t1', 'kirtan', 60, 300, 7, { ...lib, key: 'private:t1' }).item, undefined);
  assert.equal(continueTarget('kirtan', { listen: true }, 'private:t1'), null);
});
test('Continue leads to the section of the recording, and hides while it is off', () => {
  const all = { listen: true, library: true, kirtanLibrary: true, sehaj: true, vyakhya: true };
  const none = { listen: false, library: false, kirtanLibrary: false, sehaj: false, vyakhya: false };
  assert.equal(continueTarget('radio', all).href, '/listen');
  assert.equal(continueTarget('radio', { ...all, listen: false }), null);
  assert.equal(continueTarget('kirtan', all).listenRow, true);
  assert.deepEqual(continueTarget('kirtan', { ...none, kirtanLibrary: true }), { href: '/kirtan-library', name: 'Kirtan library', listenRow: false });
  assert.equal(continueTarget('library', all).href, '/library');
  assert.equal(continueTarget('library', { ...none, kirtanLibrary: true }).href, '/kirtan-library');
  assert.equal(continueTarget('library', none), null);
  assert.equal(continueTarget('sehaj', all).href, '/sehaj-paath');
  assert.equal(continueTarget('vyakhya', { ...all, vyakhya: false }), null);
  assert.equal(continueTarget('amritvela', all), null);
  assert.equal(continueTarget(null, all), null);
  // A Kirtan library list row plays as kind 'kirtan' but is not a Listen row, whatever the Listen switch says.
  assert.deepEqual(continueTarget('kirtan', all, 'kirtan:list:portal1'), { href: '/kirtan-library', name: 'Kirtan library', listenRow: false });
  assert.equal(continueTarget('kirtan', { ...all, kirtanLibrary: false }, 'kirtan:list:portal1'), null);
  assert.deepEqual(continueTarget('kirtan', all, 'kirtan:local:b000000000000001'), { href: '/kirtan-library', name: 'Kirtan library', listenRow: false }, 'our own recording is no row of Listen');
  const mine = { id: 'local:b000000000000001', key: 'kirtan:local:b000000000000001', kind: 'kirtan', title: 'Mine', url: 'https://x.example/api/kirtan-local/b000000000000001' };
  assert.equal(continueItem(mine, [], makeResume(mine.key, 'kirtan', 60, 600, 1, mine), false)?.url, mine.url, 'and plays on from where it was');
  assert.equal(continueTarget('kirtan', all, 'kirtan:sgpc').listenRow, true);
});
