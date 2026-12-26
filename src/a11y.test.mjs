// Tests for the accessibility pass (src/a11y.ts, feat_a11y_pass). Run: npm run test:a11y
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';
import { FOCUS_STYLE_ID, ICON_TEXT_LIGHT, contrastRatio, decorative, iconTextColor, pillLabel, verseRowRole, gurmukhiLang, hitSlopFor, setFocusRing, REDUCED_MOTION_FLAG, REDUCED_MOTION_STYLE_ID, REDUCED_MOTION_CSS, motionOff, scrollAnimated, stackAnimation, modalAnimation, setReducedMotionCss, pressedState } from './a11y.ts';

let n = 0;
const test = (name, fn) => { try { fn(); n++; } catch (e) { console.error('FAIL ' + name, e); process.exitCode = 1; } };

test('off changes nothing', () => {
  assert.deepEqual(decorative(false), {});
  assert.deepEqual(gurmukhiLang(false), {});
});
test('on hides decoration and tags Punjabi', () => {
  assert.equal(decorative(true).accessibilityElementsHidden, true);
  assert.equal(decorative(true).importantForAccessibility, 'no-hide-descendants');
  assert.equal(gurmukhiLang(true).lang, 'pa');
});
test('hit slop tops small targets up to 48', () => {
  assert.deepEqual(hitSlopFor(48, 48), { top: 0, bottom: 0, left: 0, right: 0 });
  assert.deepEqual(hitSlopFor(24, 30), { top: 9, bottom: 9, left: 12, right: 12 });
});
test('focus ring is added once and removed', () => {
  const nodes = new Map();
  const doc = {
    head: { appendChild: (e) => nodes.set(e.id, e) },
    getElementById: (id) => nodes.get(id) ? { remove: () => nodes.delete(id) } : null,
    createElement: () => ({}),
  };
  setFocusRing(true, doc); setFocusRing(true, doc);
  assert.equal(nodes.size, 1);
  assert.ok(nodes.get(FOCUS_STYLE_ID).textContent.includes(':focus-visible'));
  assert.match(nodes.get(FOCUS_STYLE_ID).textContent, /input:focus-visible,textarea:focus-visible\{[^}]*outline-offset:-2px/, 'a text box has its ring inside its own edge');
  assert.match(nodes.get(FOCUS_STYLE_ID).textContent, /\[data-rows\] :focus-visible\{outline-offset:-3px/, 'a row in a card too, or the card cuts it');
  setFocusRing(false, doc);
  assert.equal(nodes.size, 0);
  setFocusRing(true, null); // no document (phone): does nothing
});
test('the switch is off by default and listed for the dashboard', () => {
  assert.match(readFileSync(new URL('./content.tsx', import.meta.url), 'utf8'), /feat_a11y_pass: 'off'/);
  assert.match(readFileSync(new URL('../backend/server.js', import.meta.url), 'utf8'), /key: 'feat_a11y_pass'/);
});
test('Gurmukhi text is only tagged, never rewritten', () => {
  const ui = readFileSync(new URL('./ui.tsx', import.meta.url), 'utf8');
  assert.match(ui, /gurmukhiLang\(a11y\)/);
});
test('darker icon text token passes 4.5:1 on the light cards, only when on', () => {
  for (const bg of ['#FFFFFF', '#FFFDF8', '#FBF8F1', '#FDFAF3']) assert.ok(contrastRatio(ICON_TEXT_LIGHT, bg) >= 4.5, bg);
  assert.ok(contrastRatio('#C26A0A', '#FFFFFF') < 4.5);
  assert.equal(iconTextColor(true, '#C26A0A'), ICON_TEXT_LIGHT);
  assert.equal(iconTextColor(false, '#C26A0A'), '#C26A0A');
  assert.equal(iconTextColor(true, '#F2B134'), '#F2B134');
});
test('icon-only Pill gets a fallback label', () => {
  assert.equal(pillLabel(true, undefined, undefined, 'play-circle-outline'), 'play circle');
  assert.equal(pillLabel(true, undefined, 'Play', 'play'), 'Play');
  assert.equal(pillLabel(true, 'Hi', undefined, 'play'), undefined);
  assert.equal(pillLabel(false, undefined, undefined, 'play'), undefined);
});
test('verse rows get a role only when on', () => {
  assert.deepEqual(verseRowRole(false, true), {});
  assert.equal(verseRowRole(true, true).accessibilityRole, 'button');
  assert.equal(verseRowRole(true, false).accessibilityRole, 'text');
});
test('wiring: Reader and Pill use the helpers, Gurbani text untouched', () => {
  assert.match(readFileSync(new URL('./Reader.tsx', import.meta.url), 'utf8'), /verseRowRole[(]a11y/);
  assert.match(readFileSync(new URL('./ui.tsx', import.meta.url), 'utf8'), /pillLabel[(]a11y/);
});
test('pothi shabad About label uses the darker icon text colour (job 27)', () => {
  const s = readFileSync(new URL('../app/pothi/shabad.tsx', import.meta.url), 'utf8');
  // from the pothi's own theme, so night reading with a light app stays readable
  assert.match(s, /iconText = iconTextColor\(useA11yPass\(\), t\.icon\)/);
  assert.match(s, /color: iconText \}\]\}>\{S\.about\}/);
  // t.icon stays for real icons and spinners only, never as Text colour
  assert.equal((s.match(/<Text[^\n]*color: t\.icon/g) || []).length, 0);
});

// ---- Reduced motion (feat_reduced_motion) ----
test("reduced motion: needs the switch AND the system setting", () => {
  assert.equal(REDUCED_MOTION_FLAG, "reduced_motion");
  assert.equal(motionOff(false, true), false);
  assert.equal(motionOff(true, false), false);
  assert.equal(motionOff(true, true), true);
});
test("reduced motion: helpers leave everything alone while motion is on", () => {
  assert.equal(scrollAnimated(false, true), true);
  assert.equal(scrollAnimated(false, false), false);
  assert.equal(stackAnimation(false), undefined);
  assert.equal(modalAnimation(false, "slide"), "slide");
});
test("reduced motion: off removes scroll easing, transitions and modal slides", () => {
  assert.equal(scrollAnimated(true, true), false);
  assert.equal(stackAnimation(true), "none");
  assert.equal(modalAnimation(true, "fade"), "none");
});
test("reduced motion: web style tag is added once and removed", () => {
  const els = new Map();
  const doc = { head: { appendChild: (e) => els.set(e.id, e) }, getElementById: (id) => els.get(id) ?? null,
    createElement: () => ({ id: "", textContent: "", remove() { els.delete(this.id); } }) };
  setReducedMotionCss(true, doc); setReducedMotionCss(true, doc);
  assert.equal(els.size, 1);
  assert.equal(els.get(REDUCED_MOTION_STYLE_ID).textContent, REDUCED_MOTION_CSS);
  setReducedMotionCss(false, doc);
  assert.equal(els.size, 0);
  setReducedMotionCss(true, null);
});
test("reduced motion: wiring in layout, reader, synced text", () => {
  const rd = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  assert.match(rd("../app/_layout.tsx"), /stackAnimation[(]still/);
  assert.match(rd("./Reader.tsx"), /scrollAnimated[(]still/);
  assert.match(rd("./library/SyncedText.tsx"), /scrollAnimated[(]still/);
  assert.match(rd("../app/pothi/shabad.tsx"), /scrollAnimated[(]still/);
});
test('a chosen chip says so on the web; a plain button says nothing', () => {
  assert.deepEqual(pressedState(true), { 'aria-pressed': true });
  assert.deepEqual(pressedState(false), { 'aria-pressed': false });
  assert.deepEqual(pressedState(undefined), {});
});
test('every checked, selected or open state has the aria prop the web reads', () => {
  // Left out on purpose: a lit harmonium key has its own hint; the spoken word in the Voice Tutor is not a control.
  const skip = ['harmonium/Keyboard.tsx', 'voice/components.tsx'];
  const missing = [];
  for (const dir of ['../app/', './']) {
    for (const f of readdirSync(new URL(dir, import.meta.url), { recursive: true })) {
      const name = String(f).replace(/\\/g, '/');
      if (!name.endsWith('.tsx') || skip.includes(name)) continue;
      const text = readFileSync(new URL(dir + name, import.meta.url), 'utf8');
      for (const m of text.matchAll(/accessibilityState=\{\{[^{}]*\b(checked|selected|expanded)\b[^{}]*\}\}/g)) {
        const near = text.slice(Math.max(0, m.index - 300), m.index + 500);
        // aria-current is how the web marks the link of the screen being shown (the side menu's MenuRow).
        if (!/aria-checked|aria-selected|aria-expanded|aria-current|pressedState\(/.test(near)) missing.push(`${name}: ${m[0]}`);
      }
    }
  }
  assert.deepEqual(missing, []);
});
test('every Pressable, touchable, Image and text box in app/ and src/ has a role or a label', () => {
  const { scan } = createRequire(import.meta.url)('../scripts/scan-a11y.cjs');
  const found = scan(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1').replace(/%20/g, ' '));
  // src/keyboard/Keyboard.tsx:237 is a type name (forwardRef<TextInput>), not an element.
  if (found.TextInput) found.TextInput = found.TextInput.filter((x) => !x.startsWith('src/keyboard/Keyboard.tsx'));
  for (const k of Object.keys(found)) if (!found[k].length) delete found[k];
  assert.deepEqual(found, {});
});
test('no button is read only as "button": each has a label or text inside', () => {
  const { scanIconOnly } = createRequire(import.meta.url)('../scripts/scan-a11y.cjs');
  assert.deepEqual(scanIconOnly(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1').replace(/%20/g, ' ')), []);
});
console.log(`a11y: ${n} passed`);
