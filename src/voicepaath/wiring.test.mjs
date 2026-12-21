// Voice Paath (feat_voice_paath) wiring checks: the switch is in every place a switch must be, it is off by default, the
// words exist in all three languages, and nothing pretends to listen. Run: npm run test:voice-paath
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const content = read('../content.tsx'), server = read('../../backend/server.js'), preview = read('../../backend/adminpreview.js');
const reader = read('../Reader.tsx'), strings = read('./strings.ts'), recog = read('./recognizer.ts'), hooks = read('./hooks.ts');

// the switch: app default off, in the dashboard list, not in the on-by-default list, and has a Feature check row
assert.match(content, /feat_voice_paath: 'off'/);
assert.ok(server.includes("key: 'feat_voice_paath'"));
assert.ok(!/MVP_ON = \[[^\]]*feat_voice_paath/.test(server));
assert.ok(preview.includes("flag: 'feat_voice_paath'"));

// the reader: only behind the switch, and nothing shows without a recogniser
assert.ok(reader.includes("useVoicePaath(id, verses, on('voice_paath'))"));
assert.ok(reader.includes('vp.available'));
assert.ok(hooks.includes('available: !!engine'));
assert.ok(hooks.includes("enabled ? getRecognizer() : null"));

// nothing fakes recognition: the recogniser module makes no text up and (until a real one is added) is null
assert.ok(!/setTimeout|Math\.random|fake|mock/i.test(recog.replace(/\/\/.*$/gm, '')), 'no simulated listening');
assert.match(recog, /export function getRecognizer\(\): Recognizer \| null/);

// the words: the same keys in en, pa and hi, none empty, no emoji, and the Punjabi and Hindi are in their own scripts
const block = (lang) => strings.split(new RegExp(`\\n  ${lang}: \\{`))[1].split('\n  },')[0];
const keys = (b) => [...b.matchAll(/(\w+): /g)].map((m) => m[1]).sort();
assert.deepEqual(keys(block('pa')), keys(block('en')));
assert.deepEqual(keys(block('hi')), keys(block('en')));
assert.ok(/[\u0A00-\u0A7F]/.test(block('pa')) && /[\u0900-\u097F]/.test(block('hi')));
assert.ok(!/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(strings), 'no emoji');
assert.ok(/NEEDS A NATIVE READER/.test(strings));

console.log('voice paath wiring: ok');
