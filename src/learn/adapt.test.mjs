// Tests for the adaptive games in src/learn/adapt.ts. Run: npm run test:adapt (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BASE_SOUND, LETTERS, NUKTA_LETTERS, SIGNS, VOWELS } from '../data/gurmukhi.ts';
import { CONFUSIONS } from '../data/confusions.ts';
import { GAMES, checkBuild, checkPick, clusters, experience, gamePool, gameQuestion, itemLabel, seeded, toSentences, toWords, trackLabel, unitsOf } from './logic.ts';
import { partnersOf } from './coach.ts';
import {
  ASK_AGAIN, BATCH, EMPTY_ADAPT, addedMessage, afterRound, MASTER_MIN, MIX_BACK, MOVE_ON, START_OPEN, START_TIER, TIERS, TOP, UP_RUN, acceptOffer, adaptExperience, declineOffer,
  fluent, gameProgress, gameProgressText, isQuick, itemScore, otherTracks, levelUpMessage, lookAlike, masteredIn, newTrack, nextTier, offerDue, parseAdapt, recordQuestion, roundKeys, stepMs, tierOf,
  trackScore,
} from './adapt.ts';

const seed = (f) => JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'));
const words = toWords(seed('learn_words')), sentences = toSentences(seed('learn_sentences'));
const data = { letters: LETTERS, vowels: VOWELS, signs: SIGNS, nukta: NUKTA_LETTERS, base: BASE_SOUND, words, sentences, passages: [] };
const coachData = { letters: LETTERS, vowels: VOWELS, signs: SIGNS, words, confusions: CONFUSIONS, clusters, unitsOf };
const ad = { letters: LETTERS, vowels: VOWELS, words, sentences, base: BASE_SOUND, clusters, partners: (u) => partnersOf(u, coachData) };
const x = experience('adults');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const plain = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Answers the same item `times` times on track `id`.
function play(s, id, key, times, correct = true, quick = true, blocked) {
  let st = s, last;
  for (let i = 0; i < times; i++) { const r = recordQuestion(st, id, [{ key, correct }], correct, quick, blocked); st = r.state; last = r.events; }
  return { state: st, events: last };
}
// Puts a track straight at the top tier.
const atTop = (s, id, intro = 4) => ({ ...s, tracks: { ...s.tracks, [id]: { ...newTrack(intro), tier: TOP, best: TOP } } });

// ---------- difficulty ----------
test('the tiers go from gentle to no help, and the usual game is the starting tier', () => {
  assert.equal(TIERS.length, TOP + 1);
  assert.equal(TIERS[START_TIER].name, 'Steady');
  const xs = TIERS.map((_, i) => adaptExperience(x, i));
  for (let i = 1; i < xs.length; i++) {
    assert.ok(xs[i].bubbles >= xs[i - 1].bubbles, 'more choices, never fewer');
    assert.ok(xs[i].floatMs < xs[i - 1].floatMs, 'faster bubbles');
    assert.ok(xs[i].hintAfter >= xs[i - 1].hintAfter, 'hints come later');
    assert.ok(xs[i].lookAlike >= xs[i - 1].lookAlike);
    assert.ok(xs[i].guide <= xs[i - 1].guide);
  }
  const steady = xs[START_TIER];
  assert.equal(steady.bubbles, x.bubbles); assert.equal(steady.pairs, x.pairs); assert.equal(steady.hintAfter, x.hintAfter); assert.equal(steady.floatMs, x.floatMs);
  assert.equal(xs[0].easy, true, 'gentle sends a wrong tile straight back');
  assert.equal(xs[0].hintAfter, 1);
  assert.ok(xs[0].bubbles < x.bubbles);
  assert.equal(xs[TOP].hints, false, 'no help at the top');
  assert.ok(xs[TOP].hintAfter > 50, 'no hint by itself at the top');
  assert.ok(xs.slice(0, TOP).every((y) => y.hints));
});
test('choices stay within what fits each age, and reduced motion still wins', () => {
  for (const age of ['little', 'kids', 'teens', 'adults', 'seniors']) {
    for (let i = 0; i <= TOP; i++) {
      const y = adaptExperience(experience(age, 'easy'), i);
      assert.ok(y.bubbles >= 2 && y.bubbles <= 6, `${age} ${i}`);
      assert.ok(y.pairs >= 2 && y.pairs <= 6);
      if (age === 'little') assert.ok(y.bubbles <= 4);
    }
  }
  assert.equal(adaptExperience(experience('seniors'), TOP).motion, false);
  assert.equal(adaptExperience(experience('adults', 'normal', true), TOP).motion, false);
  assert.equal(adaptExperience(x, 99).hints, false, 'out-of-range tiers are clamped');
  assert.equal(adaptExperience(x, -3).easy, true);
});
test('quick is judged per step and generously, more so for seniors', () => {
  assert.ok(isQuick('adults', 3000));
  assert.ok(!isQuick('adults', 20000));
  assert.ok(isQuick('seniors', 12000));
  assert.ok(!isQuick('adults', NaN));
  const match = { kind: 'match', level: 2, key: 'match', prompt: { text: '' }, pairs: [1, 2, 3, 4].map((i) => ({ id: String(i) })) };
  assert.equal(stepMs(match, 20000), 5000);
  assert.equal(stepMs({ kind: 'pick' }, 4000), 4000);
});

// ---------- moving between tiers ----------
test(`${UP_RUN} quick right answers in a row move up a tier, with a Level up message`, () => {
  let s = EMPTY_ADAPT, ev;
  for (let i = 0; i < UP_RUN; i++) ({ state: s, events: ev } = recordQuestion(s, 'letter-pop:letters', [{ key: 'letter:ਕ', correct: true }], true, true));
  assert.equal(ev.up, true);
  assert.equal(tierOf(s, 'letter-pop:letters'), START_TIER + 1);
  assert.deepEqual(s.tracks['letter-pop:letters'].run, [], 'a fresh start at the new tier');
  assert.match(levelUpMessage(ev.tier), /^Level up!/);
});
test('slow right answers do not move up; they are still right', () => {
  const { state: s } = play(EMPTY_ADAPT, 't:a', 'letter:ਕ', 8, true, false);
  assert.equal(tierOf(s, 't:a'), START_TIER);
  assert.equal(s.items['letter:ਕ'].r.every((t) => t[0] === 1), true);
  assert.equal(nextTier(1, [[1, 1, 1], [1, 1, 1], [1, 0, 1], [1, 1, 1], [1, 1, 1]]), 2, 'one slow answer of five is fine');
  assert.equal(nextTier(1, [[1, 1, 1], [1, 0, 1], [1, 0, 1], [1, 1, 1], [1, 1, 1]]), 1, 'two slow ones are not');
});
test('two misses in the last three move down a tier, never below gentle; the top is the top', () => {
  assert.equal(nextTier(2, [[1, 1, 2], [0, 0, 2], [0, 0, 2]]), 1);
  assert.equal(nextTier(2, [[0, 0, 2], [1, 1, 2], [0, 0, 2]]), 1);
  assert.equal(nextTier(2, [[0, 0, 2], [1, 1, 2], [1, 1, 2]]), 2, 'one miss is fine');
  assert.equal(nextTier(0, [[0, 0, 0], [0, 0, 0]]), 0);
  assert.equal(nextTier(TOP, Array(6).fill([1, 1, TOP])), TOP);
  let s = EMPTY_ADAPT, ev;
  for (let i = 0; i < 2; i++) ({ state: s, events: ev } = recordQuestion(s, 't:b', [{ key: 'letter:ਕ', correct: false }], false, false));
  assert.equal(ev.down, true);
  assert.equal(tierOf(s, 't:b'), START_TIER - 1);
});
test('a Match Pairs question moves the tier once, but scores every pair', () => {
  const answers = ['ਕ', 'ਖ', 'ਗ', 'ਘ', 'ਙ', 'ਚ'].map((g) => ({ key: 'letter:' + g, correct: true }));
  const { state: s, events } = recordQuestion(EMPTY_ADAPT, 'match-pairs:letters', answers, true, true);
  assert.equal(events.up, false);
  assert.equal(s.tracks['match-pairs:letters'].run.length, 1);
  assert.equal(Object.keys(s.items).length, 6);
});

// ---------- mastery ----------
test(`an item is mastered at 90% or more over at least ${MASTER_MIN} answers at the top tier`, () => {
  let s = atTop(EMPTY_ADAPT, 't:c');
  let r = play(s, 't:c', 'letter:ਕ', MASTER_MIN - 1);
  assert.equal(r.state.items['letter:ਕ'].m, false, 'not yet');
  r = play(r.state, 't:c', 'letter:ਕ', 1);
  assert.equal(r.state.items['letter:ਕ'].m, true);
  assert.deepEqual(r.events.mastered, ['letter:ਕ']);
  assert.equal(fluent(r.state.items['letter:ਕ']), true);
  // 18 of 20 is 90%: still fluent. 17 of 20 is not.
  const rec = (right) => ({ r: Array.from({ length: 20 }, (_, i) => [i < right ? 1 : 0, 1, TOP]), m: false });
  assert.equal(fluent(rec(18)), true);
  assert.equal(fluent(rec(17)), false);
});
test('answers below the top tier never master an item, however many', () => {
  const r = play(EMPTY_ADAPT, 't:d', 'letter:ਕ', 4, true, false); // slow, so the tier stays put
  const r2 = play(r.state, 't:d', 'letter:ਕ', 30, true, false);
  assert.equal(tierOf(r2.state, 't:d'), START_TIER);
  assert.equal(r2.state.items['letter:ਕ'].m, false);
  assert.ok(r2.state.items['letter:ਕ'].r.length <= 20, 'only the last 20 are kept');
});
test("an item still on the coach's missed list is not mastered until it is practised away", () => {
  const s = atTop(EMPTY_ADAPT, 't:e');
  const r = play(s, 't:e', 'letter:ਕ', 15, true, true, (k) => k === 'letter:ਕ');
  assert.equal(r.state.items['letter:ਕ'].m, false);
  const r2 = play(r.state, 't:e', 'letter:ਕ', 1);
  assert.equal(r2.state.items['letter:ਕ'].m, true);
});
test('a mastered item that slips goes back into practice', () => {
  const s0 = atTop(EMPTY_ADAPT, 't:f');
  const s = play(s0, 't:f', 'letter:ਕ', MASTER_MIN).state;
  assert.equal(s.items['letter:ਕ'].m, true);
  const r = play(s, 't:f', 'letter:ਕ', 2, false, false);
  assert.equal(r.state.items['letter:ਕ'].m, false);
  assert.deepEqual(r.events.slipped, ['letter:ਕ']);
});
test('scores: quick right answers at hard tiers count most, and a game score grows with its tier', () => {
  assert.equal(itemScore(undefined), 0);
  const hi = itemScore({ r: [[1, 1, TOP]], m: false }), lo = itemScore({ r: [[1, 0, 0]], m: false });
  assert.equal(hi, 1);
  assert.ok(lo > 0 && lo < hi);
  assert.equal(itemScore({ r: [[0, 0, TOP]], m: false }), 0);
  assert.ok(trackScore({ ...newTrack(), tier: TOP, run: [[1, 1, TOP]] }) > trackScore({ ...newTrack(), tier: 0, run: [[1, 1, 0]] }));
  assert.equal(trackScore(undefined), 0);
});

// ---------- moving on, only after Yes ----------
const pool = LETTERS.map((l) => 'letter:' + l.glyph);
const master = (s, id, keys) => keys.reduce((st, k) => play(atTop(st, id, st.tracks[id]?.intro || 4), id, k, MASTER_MIN).state, s);
test('no offer before anything is mastered; after one is, the friendly question is asked', () => {
  assert.equal(offerDue(EMPTY_ADAPT, 'g:1', pool, 4), false);
  const s = master(EMPTY_ADAPT, 'g:1', [pool[0]]);
  assert.equal(offerDue(s, 'g:1', pool, 4), true);
  assert.equal(MOVE_ON, 'You are doing great, shall we move on to the next step?');
});
test(`Yes opens the next ${BATCH} items, and the next offer waits for another mastered item`, () => {
  const s = master(EMPTY_ADAPT, 'g:2', [pool[0]]);
  const { state, added } = acceptOffer(s, 'g:2', pool, 4);
  assert.deepEqual(added, pool.slice(4, 4 + BATCH));
  assert.equal(state.tracks['g:2'].intro, 4 + BATCH);
  assert.equal(state.tracks['g:2'].choice, 'go');
  assert.equal(offerDue(state, 'g:2', pool, 4), false);
  const s2 = master(state, 'g:2', [pool[1]]);
  assert.equal(offerDue(s2, 'g:2', pool, 4), true);
});
test(`Keep practising here is remembered, and asked again after ${ASK_AGAIN} more right answers`, () => {
  const s = master(EMPTY_ADAPT, 'g:3', [pool[0]]);
  const d = declineOffer(s, 'g:3', 4);
  assert.equal(d.tracks['g:3'].choice, 'stay');
  assert.equal(offerDue(d, 'g:3', pool, 4), false);
  const r1 = play(d, 'g:3', pool[1], ASK_AGAIN - 1);
  assert.equal(offerDue(r1.state, 'g:3', pool, 4), false, 'not yet');
  const r2 = play(r1.state, 'g:3', pool[1], 1);
  assert.equal(offerDue(r2.state, 'g:3', pool, 4), true);
  assert.equal(parseAdapt(JSON.stringify(r2.state)).tracks['g:3'].choice, 'stay', 'the choice is saved');
  assert.equal(offerDue(play(d, 'g:3', pool[1], 20, false, false).state, 'g:3', pool, 4), false, 'misses do not count towards asking again');
});
test('nothing is offered when the whole list is open', () => {
  const small = pool.slice(0, 3);
  const s = master(EMPTY_ADAPT, 'g:4', [small[0]]);
  assert.equal(offerDue(s, 'g:4', small, 4), false);
  assert.deepEqual(acceptOffer(s, 'g:4', small, 4).added, []);
});

// ---------- which items a round asks about ----------
test('a round only asks about open items until the learner says Yes', () => {
  const keys = roundKeys(EMPTY_ADAPT, 'g:5', pool, 4, 10, seeded(1));
  assert.equal(keys.length, 10);
  assert.ok(keys.every((k) => pool.slice(0, 4).includes(k)));
  const { state } = acceptOffer(master(EMPTY_ADAPT, 'g:5', [pool[0]]), 'g:5', pool, 4);
  const after = roundKeys(state, 'g:5', pool, 4, 30, seeded(2));
  assert.ok(after.includes(pool[4]) && after.includes(pool[5]), 'the new ones come in');
  assert.ok(after.every((k) => pool.slice(0, 6).includes(k)));
});
test("the coach's missed items come first, and the weakest before the strong", () => {
  let s = play(EMPTY_ADAPT, 'g:6', pool[0], 5, true, true).state;
  s = { ...s, tracks: { ...s.tracks, 'g:6': newTrack(4) } };
  const keys = roundKeys(s, 'g:6', pool, 4, 3, seeded(3), (k) => k === pool[2]);
  assert.equal(keys[0], pool[2]);
  assert.ok(!keys.includes(pool[0]), 'the strongest is left for later');
});
test(`about ${MIX_BACK * 100}% of a round is mastered items mixed back in, never first`, () => {
  const s = master(EMPTY_ADAPT, 'g:7', [pool[0], pool[1]]);
  for (let seedN = 1; seedN < 20; seedN++) {
    const keys = roundKeys(s, 'g:7', pool, 4, 10, seeded(seedN));
    const back = keys.filter((k) => k === pool[0] || k === pool[1]).length;
    assert.equal(back, Math.round(10 * MIX_BACK));
    assert.ok(keys[0] !== pool[0] && keys[0] !== pool[1]);
  }
  // Everything open mastered (and nothing more to open): the round is all review.
  const all = master(EMPTY_ADAPT, 'g:8', pool.slice(0, 2));
  assert.equal(roundKeys(all, 'g:8', pool.slice(0, 2), 4, 6, seeded(4)).length, 6);
});
test('Match Pairs keys never repeat within one question', () => {
  const s = play(atTop(EMPTY_ADAPT, 'g:9', 6), 'g:9', pool[0], MASTER_MIN).state;
  for (let i = 1; i < 15; i++) {
    const keys = roundKeys(s, 'g:9', pool, 6, 5, seeded(i), () => false, true);
    assert.equal(new Set(keys).size, keys.length);
    assert.equal(keys.length, 5);
  }
});

// ---------- look-alike wrong answers ----------
test('letter questions get look-alikes from the coach table, never a second right answer', () => {
  const hard = adaptExperience(x, TOP);
  let swapped = 0;
  for (let i = 0; i < 200; i++) {
    const rand = seeded(i);
    const l = LETTERS[i % LETTERS.length];
    const q = gameQuestion('letter-pop', ['letter:' + l.glyph], i % 2 ? 1 : 2, data, hard, rand);
    if (!q) continue;
    const y = lookAlike(q, hard, ad, rand);
    assert.equal(y.options.length, q.options.length);
    assert.ok(checkPick(y, y.answer));
    assert.equal(new Set(y.options.map((o) => o.id)).size, y.options.length);
    const ls = y.options.map((o) => LETTERS.find((z) => z.glyph === o.id));
    assert.equal(new Set(ls.map((z) => z.name)).size, ls.length, 'no two options share a name');
    if (y.level === 1) assert.equal(new Set(ls.map((z) => plain(BASE_SOUND[z.glyph] ?? z.roman))).size, ls.length, 'no two options share a sound');
    const partners = partnersOf('L:' + l.glyph, coachData).map((p) => p.slice(2));
    if (y.options.some((o) => o.id !== y.answer && partners.includes(o.id))) swapped++;
  }
  assert.ok(swapped > 40, `look-alikes were used (${swapped})`);
  const plainQ = gameQuestion('letter-pop', ['letter:ਕ'], 2, data, x, seeded(1));
  assert.equal(lookAlike(plainQ, x, ad, seeded(1)), plainQ, 'nothing changes below Quicker');
});
test('vowel sign questions get look-alike signs in the same form', () => {
  const hard = adaptExperience(x, TOP);
  for (const game of ['letter-pop', 'sign-mixer']) {
    const q = gameQuestion(game, ['vowel:sihari'], 3, data, hard, seeded(5));
    const y = lookAlike(q, hard, ad, seeded(5));
    assert.ok(y.options.some((o) => o.id === 'bihari'), `${game}: bihari next to sihari`);
    const right = y.options.find((o) => o.id === 'sihari');
    const bihari = y.options.find((o) => o.id === 'bihari');
    assert.equal(Array.from(bihari.text)[0], Array.from(right.text)[0], 'same letter (or ◌) in front');
  }
});
test('Word Builder gets look-alike spare letters, and the word can still be built', () => {
  const hard = adaptExperience(x, TOP);
  let spares = 0;
  for (const w of words.slice(0, 60)) {
    const q = gameQuestion('word-builder', ['spell:' + w.id], 9, data, hard, seeded(w.id.length));
    if (!q) continue;
    const y = lookAlike(q, hard, ad, seeded(3));
    assert.ok(checkBuild(y, y.answer));
    assert.ok(y.answer.every((a) => y.tiles.some((t) => t.text === a)));
    assert.equal(new Set(y.tiles.map((t) => t.id)).size, y.tiles.length);
    spares += y.tiles.length - q.tiles.length;
    assert.ok(y.tiles.length - q.tiles.length <= 2);
  }
  assert.ok(spares > 20, `spares were added (${spares})`);
});
test('Sentence Bubbles gets one spare word that is not in the sentence', () => {
  const hard = adaptExperience(x, TOP);
  // Not the first sentence: ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਜੀ is never cut into bubbles (src/learn/sacred.ts).
  assert.equal(gameQuestion('sentence-bubbles', ['sentence:' + sentences[0].id], 6, data, hard, seeded(2)), null);
  const q = gameQuestion('sentence-bubbles', ['sentence:' + sentences[1].id], 6, data, hard, seeded(2));
  const y = lookAlike(q, hard, ad, seeded(2));
  assert.equal(y.tiles.length, q.tiles.length + 1);
  const spare = y.tiles.find((t) => t.id.startsWith('x'));
  assert.ok(!q.answer.includes(spare.text));
});

test('a solid round opens one more item, so a learner never stays on the first few (H31)', () => {
  const pool = Array.from({ length: 20 }, (_, i) => 'letter:' + i), id = 'letter-pop:letters';
  let s = EMPTY_ADAPT;
  for (let r = 1; r <= 10; r++) {
    const out = afterRound(s, id, pool, 4, 8, 10);
    assert.deepEqual(out.added, [pool[3 + r]], `round ${r}`);
    s = out.state;
    assert.equal(s.tracks[id].intro, 4 + r);
    assert.ok(roundKeys(s, id, pool, 4, 10, seeded(r)).includes(pool[3 + r]) || r > 6, 'the new one is asked in the next round');
  }
  assert.deepEqual(afterRound(s, id, pool, 4, 7, 10).added, [], 'under four in five: nothing new yet');
  assert.deepEqual(afterRound(s, id, pool, 4, 1, 1).added, [], 'one question is not a round');
  assert.equal(afterRound(s, id, pool, 4, 7, 10).state, s);
  const stay = declineOffer(s, id, 4);
  assert.deepEqual(afterRound(stay, id, pool, 4, 10, 10).added, [], 'Keep practising here is respected');
  const all = { ...s, tracks: { [id]: { ...s.tracks[id], intro: 20 } } };
  assert.deepEqual(afterRound(all, id, pool, 4, 10, 10).added, [], 'everything is open already');
  assert.match(addedMessage(['ਕ']), /It will come up/);
  assert.match(readFileSync(new URL('../../src/learn/pages/play.tsx', import.meta.url), 'utf8'), /onFinish=\{gated \? roundOver/, 'the game screen uses it');
});

// ---------- every game ----------
test('every game has a list and builds a good question for each open item', () => {
  for (const g of GAMES) {
    for (const reached of [1, 3, 5, 10]) {
      const p = gamePool(g.id, reached, data, x);
      assert.ok(p.keys.length >= START_OPEN[g.id], `${g.id} ${reached}`);
      assert.equal(new Set(p.keys).size, p.keys.length);
      const keys = g.id === 'match-pairs' ? [p.keys.slice(0, 5)] : p.keys.slice(0, START_OPEN[g.id] + 4).map((k) => [k]);
      for (const ks of keys) {
        for (const tier of [0, TOP]) {
          const ax = adaptExperience(x, tier);
          const q = gameQuestion(g.id, ks, reached, data, ax, seeded(reached + tier));
          assert.ok(q, `${g.id} ${ks}`);
          const y = lookAlike(q, ax, ad, seeded(tier));
          if (y.kind === 'pick') { assert.ok(checkPick(y, y.answer)); assert.ok(y.options.length >= 2); }
          if (y.kind === 'build') assert.ok(checkBuild(y, y.answer));
          if (y.kind === 'match') assert.ok(y.pairs.length >= 2);
          if (y.kind !== 'match') assert.equal(y.key, ks[0], 'scores go to the item asked about');
          assert.ok(itemLabel(ks[0], data).length > 0);
        }
      }
    }
  }
  assert.equal(trackLabel('letter-pop:letters'), 'Letter Pop, letters');
  assert.equal(trackLabel('level:3'), 'Level 3: Vowel signs');
  assert.equal(trackLabel('course:match-pairs'), 'Step by step: Match Pairs');
  assert.equal(trackLabel('barakhadi:ਕ'), 'Painti Akhri: ਕ', 'never the saved key itself');
});
test('harder tiers really give more choices in every game that has them', () => {
  const p = gamePool('letter-pop', 2, data, x);
  const easy = gameQuestion('letter-pop', [p.keys[5]], 2, data, adaptExperience(x, 0), seeded(1));
  const hard = gameQuestion('letter-pop', [p.keys[5]], 2, data, adaptExperience(x, TOP), seeded(1));
  assert.ok(hard.options.length > easy.options.length);
  const m = gamePool('match-pairs', 2, data, x).keys.slice(0, 6);
  const me = gameQuestion('match-pairs', m.slice(0, adaptExperience(x, 0).pairs), 2, data, x, seeded(1));
  const mh = gameQuestion('match-pairs', m.slice(0, adaptExperience(x, TOP).pairs), 2, data, x, seeded(1));
  assert.ok(mh.pairs.length > me.pairs.length);
});

// ---------- saved data ----------
test('saved data survives a round trip and rubbish is ignored', () => {
  const s = master(EMPTY_ADAPT, 'letter-pop:letters', [pool[0]]);
  const back = parseAdapt(JSON.stringify(s));
  assert.deepEqual(back, s);
  assert.equal(masteredIn(back, pool), 1);
  for (const raw of [null, '', 'nope', '[]', '{"items":5}', '{"tracks":{"x":1}}']) assert.deepEqual(parseAdapt(raw), EMPTY_ADAPT, String(raw));
  const odd = parseAdapt(JSON.stringify({ items: { 'letter:ਕ': { r: [[1, 1, 9], 'x', [0, 0]], m: 1 }, bad: { r: [[1, 1, 1]] } }, tracks: { 'letter-pop:letters': { tier: 12, intro: -3, choice: 'maybe' } } }));
  assert.deepEqual(odd.items['letter:ਕ'].r, [[1, 1, TOP]]);
  assert.equal(odd.items.bad, undefined);
  assert.equal(odd.tracks['letter-pop:letters'].tier, TOP);
  assert.equal(odd.tracks['letter-pop:letters'].intro, 0);
  assert.equal(odd.tracks['letter-pop:letters'].choice, null);
});
test('the messages are kind and never say wrong', () => {
  for (const t of TIERS) assert.ok(!/\bwrong\b/i.test(t.about));
  assert.ok(!/\bwrong\b/i.test(MOVE_ON));
});

test('My progress: a game played only from the course is not "Not played yet", and nothing is counted twice', () => {
  let s = EMPTY_ADAPT;
  const none = gameProgress(s.tracks, 'letter-pop', 'letters');
  assert.equal(none.played, false); assert.equal(gameProgressText(none), 'Not played yet.'); assert.equal(none.tier, START_TIER);
  // Three right answers in the course (play.tsx saves these as course:letter-pop), plus a level round.
  s = play(s, 'course:letter-pop', 'letter:ੳ', 3).state;
  s = play(s, 'level:2', 'letter:ਅ', 2).state;
  let gp = gameProgress(s.tracks, 'letter-pop', 'letters');
  assert.equal(gp.played, true); assert.equal(gp.free, undefined); assert.equal(gp.rights, 3);
  assert.equal(gp.tier, s.tracks['course:letter-pop'].tier); assert.equal(gp.score, trackScore(s.tracks['course:letter-pop']));
  assert.match(gameProgressText(gp), /^Played in the step-by-step course: \w+\. Free play here starts at Steady\. 3 answers right at the first try\.$/);
  assert.deepEqual(otherTracks(s.tracks, gp.ids), ['level:2'], 'the course track is on the card, so it is not listed again; the level stays');
  // Then free play: its own difficulty leads, the course is mentioned, the right answers of both are added once each.
  s = play(s, 'letter-pop:letters', 'letter:ੳ', 1, false).state;
  s = play(s, 'letter-pop:letters', 'letter:ੳ', 2).state;
  gp = gameProgress(s.tracks, 'letter-pop', 'letters');
  assert.equal(gp.rights, 5); assert.equal(gp.tier, s.tracks['letter-pop:letters'].tier); assert.equal(gp.score, trackScore(s.tracks['letter-pop:letters']));
  const text = gameProgressText(gp);
  assert.ok(text.startsWith(`${TIERS[gp.tier].name}: `) && text.includes('Also played in the step-by-step course') && text.endsWith('5 answers right at the first try.'), text);
  assert.deepEqual(otherTracks(s.tracks, gp.ids), ['level:2']);
  // Another game's course track is that game's, not this one's.
  s = play(s, 'course:trace-it', 'letter:ਸ', 1).state;
  assert.equal(gameProgress(s.tracks, 'letter-pop', 'letters').rights, 5);
  assert.equal(gameProgressText(gameProgress(s.tracks, 'trace-it', 'letters')).endsWith('1 answer right at the first try.'), true);
  const allIds = ['letter-pop', 'trace-it'].flatMap((g) => gameProgress(s.tracks, g, 'letters').ids);
  assert.deepEqual(otherTracks(s.tracks, allIds), ['level:2']);
});

console.log(`\n${n} adaptive game tests passed`);
