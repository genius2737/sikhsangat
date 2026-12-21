// Web (the shared link): browsers only allow an orientation lock in some cases, usually in full screen on Android
// Chrome and never in iOS Safari. So a quiet attempt is made when a playing screen opens; if the phone is still
// upright the screen shows an overlay asking the person to turn it, with a full-screen button where the browser
// supports it. Leaving the screen unlocks and leaves the full screen this code entered. Native: orientation.ts.
import { useCallback, useRef, useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { needsTurnOverlay } from './landscape';
import type { SidewaysState } from './orientation';

export type { SidewaysState };

type Lockable = { lock?: (o: string) => Promise<void>; unlock?: () => void };
const g = globalThis as unknown as {
  screen?: { orientation?: Lockable };
  document?: { fullscreenEnabled?: boolean; fullscreenElement?: unknown; documentElement?: { requestFullscreen?: () => Promise<void> }; exitFullscreen?: () => Promise<void> };
};
const orientation = () => g.screen?.orientation;
const tryLock = () => { try { return Promise.resolve(orientation()?.lock?.('landscape')).catch(() => {}); } catch { return Promise.resolve(); } };
const unlock = () => { try { orientation()?.unlock?.(); } catch { /* not supported */ } };
const canTurn = () => !!(g.document?.fullscreenEnabled && g.document.documentElement?.requestFullscreen && orientation()?.lock);

// active false: a reading step, so no lock and no "turn your phone" until the person starts playing.
export function useSideways(active = true): SidewaysState {
  const { width, height } = useWindowDimensions();
  const [dismissed, setDismissed] = useState(false);
  const entered = useRef(false);
  useFocusEffect(useCallback(() => {
    if (!active) return;
    tryLock();
    return () => {
      unlock();
      if (entered.current && g.document?.fullscreenElement) g.document.exitFullscreen?.().catch(() => {});
      entered.current = false;
    };
  }, [active]));
  // Needs the tap itself (a user gesture), so it runs from the overlay's button.
  const turn = useCallback(() => {
    const d = g.document;
    const full = d && !d.fullscreenElement && d.documentElement?.requestFullscreen
      ? d.documentElement.requestFullscreen().then(() => { entered.current = true; })
      : Promise.resolve();
    full.then(tryLock, () => {}).catch(() => {});
  }, []);
  return {
    overlay: active && needsTurnOverlay({ web: true, width, height, dismissed }),
    dismiss: () => setDismissed(true),
    turn: canTurn() ? turn : undefined,
  };
}

// Web: a lesson step never locks and never shows the "turn your phone" overlay; the layout follows the window's shape.
export function useFollowPhone(_active = true) {}
