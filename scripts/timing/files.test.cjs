// The backend's checks accept the files scripts/timing writes and pass the tier and word times on.
const assert = require('node:assert/strict');
const { checkWords } = require('../../backend/library.js');
const { checkKirtanLines } = require('../../backend/kirtanlines.js');
const ID = 'abcdef123456';
const word = { w: 'aa', start: 1, end: 2, conf: -0.2, sung: true };

const paath = { id: ID, bani_or_shabad: 'Test [BaniDB bani 2]', method: 'test', avg_conf: -0.2, tier: 'verified-word', sequence: [{ ang: 1, line: 1, words: [word] }] };
assert.equal(checkWords(paath, ID).tier, 'verified-word');
assert.equal(checkWords({ ...paath, tier: 'made-up' }, ID).tier, undefined);

const kirtan = {
  id: ID, kind: 'kirtan', bani_or_shabad: 'Test', method: 'test', avg_conf: -0.2, tier: 'verified-word', grade: 'A', deployable: 'yes',
  lines: [{ id: 5, shabad: 1, ang: 1, line: 1, gur: 'aa' }], sequence: [{ line_id: 5, ang: 1, line: 1, start: 1, end: 2, conf: -0.2, words: [word] }],
};
const k = checkKirtanLines(kirtan, ID);
assert.equal(k.tier, 'verified-word');
assert.deepEqual(k.sequence[0].words, [word]);
assert.throws(() => checkKirtanLines({ ...kirtan, sequence: [{ ...kirtan.sequence[0], words: [{ w: 'aa', start: 3, end: 2 }] }] }, ID));
console.log('timing files: backend checks ok');
