// Which Bikrami solar month we are in (Amritsar time, the calendar of src/calendar/astro.ts), and the day it began.
// The Sangrand reading is the pauri of Barah Maha Majh for that month (src/review/logic.ts pauriRange).
import { addDays, buildDays, istDateOf, jdFromMs, ymdKey, type Ymd } from '../calendar/astro.ts';
import { MONTHS, MONTHS_GURMUKHI } from './logic.ts';

export type SangrandNow = { month: number; name: string; gurmukhi: string; day: number; sangrand: Ymd; sangrandKey: string; isToday: boolean };

export function sangrandNow(ms: number = Date.now()): SangrandNow {
  const today = istDateOf(jdFromMs(ms));
  const [d] = buildDays(today, today);
  const sangrand = addDays(today, -(d.solar.day - 1));
  return { month: d.solar.month, name: MONTHS[d.solar.month], gurmukhi: MONTHS_GURMUKHI[d.solar.month], day: d.solar.day, sangrand, sangrandKey: ymdKey(sangrand), isToday: d.solar.day === 1 };
}
