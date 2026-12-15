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

// Job 100: no greyed control stays silent.
assert.match(read('../../app/affirmations/lists.tsx'), /!name\.trim\(\) \? <Text[^>]*>\{S\.needName\}/);
assert.match(read('../../app/pothi/gutka.tsx'), /!name\.trim\(\) \? <Text[^>]*>\{S\.needName\}/);
console.log('ok  : both Create buttons say "Type a name first" while greyed');
assert.match(read('../../app/affirmations/settings.tsx'), /disabled=\{!prefs\.bg\} reason=\{S\.needBg\}/);
assert.match(read('../../app/affirmations/settings.tsx'), /reason=\{S\.needVoice\}/);
assert.match(read('../../src/affirmations/components.tsx'), /disabled && reason \?/);
console.log('ok  : the greyed Quieter and Louder buttons say why');
assert.match(read('../../app/affirmations/list.tsx'), /!lines\.length \? <Help>\{S\.needLines\}/);
console.log('ok  : Play on an empty list says to add a line');
assert.match(read('../../app/+not-found.tsx'), /router\.replace\('\/'\)/);
console.log('ok  : a wrong address shows a page with a way Home');
