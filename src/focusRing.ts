// A text box that shows where it is focused on its frame, once: the browser's own outline (a dark ring inside a gold
// one on the web) is switched off on the input, and the frame takes the deep gold line instead. A phone has no outline.
import type { Palette } from '@/ui';

// (the app's global focus style is an outline plus a gold box-shadow ring: src/a11y.ts FOCUS_CSS)
export const NO_OUTLINE = { outlineStyle: 'none', outlineWidth: 0, boxShadow: 'none' } as object;

// Frame style for a field: a hairline when idle, the deep gold line while focused (same width, so nothing jumps).
export const frame = (t: Palette, focused: boolean, pad = 14) => ({
  borderWidth: focused ? 2 : 1,
  borderColor: focused ? t.icon : t.line,
  paddingLeft: focused ? pad - 1 : pad,
});
