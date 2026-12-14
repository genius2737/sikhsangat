// The arithmetic of a sideways row (src/ScrollRow.tsx). No React, so it is tested directly: npm run test:scroll-row

const SLACK = 1; // sub-pixel rounding is not overflow

// Which sides have more to scroll to. Nothing until the row has been measured.
export function edges(x: number, viewW: number, contentW: number) {
  const max = contentW - viewW;
  const over = viewW > 0 && max > SLACK;
  return { left: over && x > SLACK, right: over && x < max - SLACK };
}

const clamp = (x: number, viewW: number, contentW: number) => Math.max(0, Math.min(x, contentW - viewW));

// Where an arrow goes: 80 percent of what is visible, so the last chip seen is still there.
export const pageTarget = (x: number, viewW: number, contentW: number, dir: 1 | -1) => clamp(x + dir * 0.8 * viewW, viewW, contentW);

// Where to scroll so the chip at [x, x+w] is in view, `pad` clear of either edge (the arrows). null: already there.
export function revealTarget(x: number, w: number, offset: number, viewW: number, contentW: number, pad: number): number | null {
  let to = offset;
  if (x + w > offset + viewW - pad) to = x + w - viewW + pad;
  if (x < to + pad) to = x - pad;
  to = clamp(to, viewW, contentW);
  return Math.abs(to - offset) > SLACK ? to : null;
}

// The chip the focus moves to for a key, or null when the key is not ours or there is none that way.
export function focusStep(key: string, at: number, count: number): number | null {
  if (at < 0) return null;
  const to = key === 'ArrowRight' ? at + 1 : key === 'ArrowLeft' ? at - 1 : key === 'Home' ? 0 : key === 'End' ? count - 1 : null;
  return to === null || to === at || to < 0 || to >= count ? null : to;
}

// A one-line chip label: at most `max` characters, never cutting a letter from its vowel sign. The full words stay in
// the chip's accessible name, tooltip and long press.
export function shortLabel(label: string, max = 24) {
  if (label.length <= max) return label;
  let end = max - 1;
  while (end > 1 && /\p{M}/u.test(label[end])) end--;
  return `${label.slice(0, end).replace(/[\s·(,:-]+$/, '')}…`; // never ends on a separator
}
