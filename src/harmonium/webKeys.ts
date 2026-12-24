// The harmonium's keys for a screen reader or a computer keyboard on the web. A phone tells the app when a screen reader
// is on, and each key is then a button of its own; a browser never says, so on the web every key always has its name and
// is a button to the browser, while fingers and the mouse still go to the one view that plays several keys at once.
// One key is in the Tab order; the arrow keys move along the keyboard, Home and End go to its ends, Enter or Space plays.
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
  play: (k: number) => void; reach?: (k: number) => void; // reach: bring this key into view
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
      // A real button element makes its own click from Enter and Space; anything else is played here.
      if (e.currentTarget?.tagName === 'BUTTON') return;
      e.preventDefault?.();
      if (!(e.repeat ?? e.nativeEvent?.repeat)) o.play(o.k);
    },
  };
}
