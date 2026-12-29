// The website's page keys. Every screen scrolls inside its own box, not in the browser's page, so Page Down, Page Up, Home,
// End, the space bar and the arrows did nothing until something inside that box had been pressed. This sends them to the
// screen's own scroller. No React here: the test runs it with a small stand-in for the page.

export type Scroller = { top: number; view: number; full: number };
const ALWAYS = new Set(['PageDown', 'PageUp', 'Home', 'End']);
const IDLE = new Set([' ', 'ArrowDown', 'ArrowUp']); // a control with the focus has its own use for these

/** Where the scroller goes for one key, or null when the key is not ours or it cannot move. */
export function nextTop(key: string, shift: boolean, s: Scroller): number | null {
  const end = Math.max(0, s.full - s.view), page = Math.max(40, Math.round(s.view * 0.875));
  const to = key === 'PageDown' || (key === ' ' && !shift) ? s.top + page
    : key === 'PageUp' || (key === ' ' && shift) ? s.top - page
    : key === 'ArrowDown' ? s.top + 40 : key === 'ArrowUp' ? s.top - 40
    : key === 'Home' ? 0 : key === 'End' ? end : null;
  if (to === null) return null;
  const at = Math.min(end, Math.max(0, to));
  return Math.abs(at - s.top) < 1 ? null : at;
}

const scrolls = (e: Element) => e.scrollHeight > e.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(e).overflowY);
const scrollerOf = (e: Element | null) => { for (let a = e; a; a = a.parentElement) if (scrolls(a)) return a; return null; };
const typing = (e: Element | null) => !!e?.closest?.('input,textarea,select,[contenteditable="true"],[role="slider"],[role="listbox"],[role="menu"]');

/** The screen's own scroller: the largest one that is really in front at its middle (not under a dialog, not a hidden screen). */
function front(doc: Document): Element | null {
  let best: Element | null = null, area = 0;
  for (const e of Array.from(doc.querySelectorAll('div'))) {
    if (e.scrollHeight <= e.clientHeight + 1 || e.clientHeight < 80 || e.clientWidth * e.clientHeight <= area || !scrolls(e)) continue;
    const r = e.getBoundingClientRect();
    const hit = doc.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (hit && e.contains(hit)) { best = e; area = e.clientWidth * e.clientHeight; }
  }
  return best;
}

/** Starts listening; returns the way to stop. */
export function installKeyScroll(win: Window & typeof globalThis = window): () => void {
  const doc = win.document;
  let pressed: Element | null = null; // the browser itself scrolls the box that was pressed last
  const down = (e: Event) => { pressed = e.target as Element | null; };
  const key = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !(ALWAYS.has(e.key) || IDLE.has(e.key))) return;
    const at = doc.activeElement, idle = !at || at === doc.body;
    if (typing(at) || (!idle && !ALWAYS.has(e.key))) return;
    if (idle ? pressed?.isConnected && scrollerOf(pressed) : scrollerOf(at)) return; // the browser does it
    // After the screen's own key handlers: one that used the key says so.
    win.setTimeout(() => {
      if (e.defaultPrevented) return;
      const box = front(doc);
      const to = box && nextTop(e.key, e.shiftKey, { top: box.scrollTop, view: box.clientHeight, full: box.scrollHeight });
      if (box && to !== null) box.scrollTop = to;
    }, 0);
  };
  doc.addEventListener('pointerdown', down, true);
  win.addEventListener('keydown', key);
  return () => { doc.removeEventListener('pointerdown', down, true); win.removeEventListener('keydown', key); };
}
