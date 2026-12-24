// The hour and minute dials of every reminder and alarm (critique H40 and M56). Run: npm run test:timepicker
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { keyStep, stepHour, stepMinute } from './timeStep.ts';

const at = (s) => { const [hour, minute] = s.split(':').map(Number); return { hour, minute }; };
const show = ({ hour, minute }) => `${hour}:${String(minute).padStart(2, '0')}`;
const back = (s) => show(stepMinute(at(s), -1)), on = (s) => show(stepMinute(at(s), 1));

// H40: five minutes earlier than a full hour is in the hour before.
for (const [a, b] of [['6:00', '5:55'], ['4:00', '3:55'], ['7:00', '6:55'], ['0:00', '23:55'], ['6:05', '6:00'], ['6:03', '6:00'], ['6:59', '6:55']]) assert.equal(back(a), b, `${a} earlier`);
for (const [a, b] of [['5:55', '6:00'], ['23:55', '0:00'], ['6:00', '6:05'], ['6:03', '6:05'], ['6:57', '7:00']]) assert.equal(on(a), b, `${a} later`);
for (let m = 0; m < 1440; m += 5) { const t = { hour: Math.floor(m / 60), minute: m % 60 }; assert.deepEqual(stepMinute(stepMinute(t, -1), 1), t, 'there and back'); }
assert.equal(show(stepHour(at('0:20'), -1)), '23:20'); assert.equal(show(stepHour(at('23:20'), 1)), '0:20');
console.log('ok  : earlier and later carry the hour, over midnight too');

// M56: the dials answer the keyboard on the website.
assert.equal(show(keyStep('ArrowDown', 'minute', at('6:00'))), '5:55');
assert.equal(show(keyStep('ArrowUp', 'minute', at('6:00'))), '6:05');
assert.equal(show(keyStep('ArrowRight', 'hour', at('6:00'))), '7:00');
assert.equal(show(keyStep('ArrowLeft', 'hour', at('0:10'))), '23:10');
assert.equal(show(keyStep('PageDown', 'minute', at('6:00'))), '5:45');
assert.equal(show(keyStep('PageUp', 'hour', at('20:00'))), '2:00');
for (const k of ['Tab', 'Enter', ' ', 'a', undefined]) assert.equal(keyStep(k, 'hour', at('6:00')), null, `${k} is left to the page`);
const src = readFileSync(new URL('./TimePicker.tsx', import.meta.url), 'utf8');
assert.match(src, /keyStep\(/); assert.match(src, /tabIndex: 0/); assert.match(src, /role: 'spinbutton'/);
assert.match(src, /'aria-valuetext'/, 'the screen reader hears the new value');
assert.match(src, /onAccessibilityAction/, 'a phone screen reader still swipes up and down');
console.log('ok  : arrow keys move a dial on the website');
