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

// ---- Follow-up (job 24) ----
// t.icon (#C26A0A) is a fine icon colour but only 3.3-3.9:1 as small text on the light cards. Where it is used as
// small text, the switch swaps in a darker marigold that passes 4.5:1. Dark mode's icon colour already passes.
export const ICON_TEXT_LIGHT = '#8A4A06';
export function iconTextColor(on: boolean, iconColor: string) {
  return on && iconColor.toUpperCase() === '#C26A0A' ? ICON_TEXT_LIGHT : iconColor;
}

// WCAG contrast ratio of two #RRGGBB colours (used by the test to prove the darker token passes).
export function contrastRatio(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// An icon-only Pill whose caller gave no label gets one made from the icon name ("play-circle-outline" -> "play circle").
export function pillLabel(on: boolean, label: string | undefined, accessibilityLabel: string | undefined, icon: string | undefined) {
  if (accessibilityLabel) return accessibilityLabel;
  if (!on || label || !icon) return undefined;
  return icon.replace(/-(outline|sharp)$/, '').replace(/-/g, ' ');
}

// Reader verse rows: a row you can tap is a button, a plain one is text. Only the role is added; the verse is untouched.
export function verseRowRole(on: boolean, tappable: boolean) {
  return on ? ({ accessibilityRole: tappable ? 'button' : 'text' } as const) : ({} as const);
}
