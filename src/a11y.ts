// Accessibility pass (feat_a11y_pass, off by default). Small, safe helpers the shared components use when the switch
// is on: icons that only decorate are hidden from screen readers, Gurmukhi text is tagged as Punjabi on the web so a
// screen reader picks the right voice, and keyboard focus is easy to see. Gurbani text itself is never touched.
// Run: npm run test:a11y
export const A11Y_FLAG = 'a11y_pass';

// Props that hide a purely decorative icon from screen readers (the button or card already has a label).
export function decorative(on: boolean) {
  return on
    ? ({ accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants', 'aria-hidden': true } as const)
    : ({} as const);
}

// Gurmukhi text is Punjabi (react-native-web turns `lang` into the HTML lang attribute; phones ignore it).
export function gurmukhiLang(on: boolean) {
  return on ? ({ lang: 'pa' } as const) : ({} as const);
}

// A clear ring around whatever has keyboard focus (web only; mouse and touch clicks keep the look they had).
export const FOCUS_CSS = ':focus-visible{outline:3px solid #12303F;outline-offset:2px;box-shadow:0 0 0 5px #F2B134;}';
export const FOCUS_STYLE_ID = 'ss-a11y-focus';

export function setFocusRing(on: boolean, doc: any = typeof document !== 'undefined' ? document : null) {
  if (!doc) return;
  const old = doc.getElementById(FOCUS_STYLE_ID);
  if (!on) { if (old) old.remove(); return; }
  if (old) return;
  const s = doc.createElement('style');
  s.id = FOCUS_STYLE_ID;
  s.textContent = FOCUS_CSS;
  doc.head.appendChild(s);
}

// Tap targets: at least 48 px each way (docs/DESIGN-RULES.md). Returns the extra hit area a small control needs.
export function hitSlopFor(width: number, height: number, min = 48) {
  const h = Math.max(0, Math.ceil((min - height) / 2));
  const w = Math.max(0, Math.ceil((min - width) / 2));
  return { top: h, bottom: h, left: w, right: w };
}
