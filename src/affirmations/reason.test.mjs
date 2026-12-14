// A greyed-out control says why (job 64): Affirmation themes and Play wait for the note; Pothi's Create waits for a
// name. Static checks of the source. Run: npm run test:greyed-reason
import assert from 'node:assert';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
assert.match(read('../../app/affirmations/index.tsx'), /!ready \? <P muted>\{S\.startAfterNote\}<\/P>/);
assert.match(read('../../app/affirmations/play.tsx'), /\{S\.startAfterNote\}/);
console.log('ok  : the greyed themes and Play button say to read the note first');
assert.match(read('../../app/pothi/gutka.tsx'), /onPress=\{make\} disabled=\{!name\.trim\(\)\}/);
console.log('ok  : Create is greyed until the list has a name, instead of doing nothing');
