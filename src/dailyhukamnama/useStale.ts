// The Hukamnama of the day changes early in the morning in India. A page that is open over that hour, or an app brought back to
// the front the next morning, still held yesterday's under the title "Today's Hukamnama". Used by the Hukamnama and the Pangti.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useNow } from '@/calendar/hooks';
import { isStale } from './logic';

const LOOK_MS = 10 * 60 * 1000; // while the page is in view and today's is not here yet

/** Calls `again` when the page is seen again, a new day begins, or every ten minutes, but only while `date` (the day on the
 *  page, null: none yet) is older than today in India. `failed`: nothing could be shown, so it is asked again on return. */
export function useStale(date: string | null, failed: boolean, again: () => void) {
  const now = useNow();
  const [tick, setTick] = useState(0);
  const state = useRef({ date, failed, again });
  state.current = { date, failed, again };
  useFocusEffect(useCallback(() => {
    const h = setInterval(() => setTick((n) => n + 1), LOOK_MS);
    return () => clearInterval(h);
  }, []));
  useEffect(() => {
    const s = state.current;
    if (s.failed || (s.date && isStale(s.date))) s.again();
  }, [now, tick]);
}
