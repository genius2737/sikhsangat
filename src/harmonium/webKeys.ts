// The harmonium's keys for a screen reader or a computer keyboard on the web. A phone tells the app when a screen reader
// is on, and each key is then a button of its own; a browser never says, so on the web every key always has its name and
// is a button to the browser, while fingers and the mouse still go to the one view that plays several keys at once.
// One key is in the Tab order; the arrow keys move along the keyboard, Home and End go to its ends, and Enter or Space
// sounds the key for as long as it is held down, as a finger does. A screen reader only clicks, so its press has a fixed length.
// Used by Keyboard.tsx, GameBoard.tsx and tutor/DrawnHarmonium.tsx. Pure, tested in logic.test.mjs.

// The key to go to from `at`, or null when the pressed button is not one that moves.
export function keyStep(button: string, at: number, first: number, last: number): number | null {
  const to = button === 'ArrowRight' || button === 'ArrowUp' ? at + 1 : button === 'ArrowLeft' || button === 'ArrowDown' ? at - 1
    : button === 'Home' ? first : button === 'End' ? last : null;
  return to === null ? null : Math.max(first, Math.min(last, to));
}

type Press = { key?: string; repeat?: boolean; nativeEvent?: { key?: string; repeat?: boolean }; preventDefault?: () => void; currentTarget?: any };
export function webKeyProps(o: {
  k: number; name: string; hint?: string; tabStop: boolean; first: number; last: number;
  play: (k: number) => void; // a click: the key sounds for a moment
  hold: (k: number, down: boolean) => void; // Enter or Space pressed (true) and let go (false)
  reach?: (k: number) => void; // bring this key into view
}): object {
  return {
    role: 'button',
    'aria-label': o.hint ? `${o.name}. ${o.hint}` : o.name,
    tabIndex: o.tabStop ? 0 : -1,
    dataSet: { harmkey: String(o.k) },
    onClick: () => o.play(o.k),
    onKeyDown: (e: Press) => {
      const button = e.key ?? e.nativeEvent?.key ?? '';
      const to = keyStep(button, o.k, o.first, o.last);
      if (to !== null) {
        e.preventDefault?.();
        o.reach?.(to);
        e.currentTarget?.parentElement?.querySelector?.(`[data-harmkey="${to}"]`)?.focus?.({ preventScroll: true });
        return;
      }
      if (button !== 'Enter' && button !== ' ') return;
      e.preventDefault?.(); // a button element would also click by itself
      if (!(e.repeat ?? e.nativeEvent?.repeat)) o.hold(o.k, true);
    },
    onKeyUp: (e: Press) => {
      const button = e.key ?? e.nativeEvent?.key ?? '';
      if (button !== 'Enter' && button !== ' ') return;
      e.preventDefault?.();
      o.hold(o.k, false);
    },
    onBlur: () => o.hold(o.k, false), // moved on, or left the page, with the button still down
  };
}

// A pad to slide on (the bellows, the pump pad), on the web: the drag never picks up words or the page, which would end
// it half way, and the page still scrolls up and down from it. The arrow keys move it, as they do any slider; Space or Enter too, when `press` is given.
export function webSlideProps(move: (up: boolean) => void, press?: () => void): { tabIndex: 0; style: object; onKeyDown: (e: Press) => void } {
  return {
    tabIndex: 0, // without it the Tab key passes the pad by, and the arrow keys never reach it
    style: { touchAction: 'pan-y', userSelect: 'none' },
    onKeyDown: (e: Press) => {
      const button = e.key ?? e.nativeEvent?.key ?? '';
      const to = button === 'ArrowRight' || button === 'ArrowUp' ? true : button === 'ArrowLeft' || button === 'ArrowDown' ? false : null;
      if (to === null && !(press && (button === 'Enter' || button === ' '))) return;
      e.preventDefault?.();
      if (to === null) { if (!(e.repeat ?? e.nativeEvent?.repeat)) press?.(); } else move(to);
    },
  };
}
