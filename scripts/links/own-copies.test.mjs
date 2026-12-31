// Run: node scripts/links/own-copies.test.mjs
import assert from 'node:assert/strict';
import { sameRecording as same, seconds } from './own-copies.mjs';
const row = { title: 'Mool Mantar', by: 'Bhai Baldev Singh', seconds: seconds('10:00') };
assert.equal(seconds('1:01:01'), 3661);
assert.equal(same(row, { title: 'Mool Mantar', by: 'Baldev Singh', seconds: 604 }), 'sure');
assert.equal(same(row, { title: 'Mool Mantar', by: 'Baldev Singh', seconds: 900 }), '', 'another length is another recording');
assert.equal(same(row, { title: 'Mool Mantar', by: 'Baldev Singh' }), 'likely', 'no length: never sure');
assert.equal(same(row, { title: 'Mool Mantar', by: 'Baba Nihal Singh', seconds: 600 }), '', 'another singer');
assert.equal(same(row, { title: 'Mool Mantar', by: '', seconds: 600 }), '', 'a singer not known');
assert.equal(same({ ...row, title: 'Karam Siddhant, part 1' }, { title: 'Karam Siddhant, part 2', by: 'Baldev', seconds: 600 }), '', 'another part');
console.log('own copies: passed');
