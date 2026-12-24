// The Nanakshahi date (feat_calendar_nanakshahi), by the fixed 2003 calendar the app's Gurpurab dates already follow:
// the year starts on 1 Chet (14 March) and every month starts on the same day each year. Phagun takes the leap day.
// Month names are the app's own list (src/review/logic.ts).
import { MONTHS, MONTHS_GURMUKHI, MONTHS_HINDI } from '../review/logic.ts';

// [month 1-12, day] on which Chet, Vaisakh ... Phagun begin.
const STARTS: [number, number][] = [[3, 14], [4, 14], [5, 15], [6, 15], [7, 16], [8, 16], [9, 15], [10, 15], [11, 14], [12, 14], [1, 13], [2, 12]];

export type Nanakshahi = { day: number; month: number; year: number; name: string; gurmukhi: string };

export function nanakshahi(date: Date): Nanakshahi {
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  // Nanakshahi year 1 began in 1469. January, February and the days before 14 March belong to the year before.
  const year = y - (m < 3 || (m === 3 && d < 14) ? 1469 : 1468);
  // The latest month start on or before this day; a start in December also covers early January.
  let month = 0, best = Infinity;
  STARTS.forEach(([sm, sd], i) => {
    let from = Date.UTC(y, sm - 1, sd);
    if (from > Date.UTC(y, m - 1, d)) from = Date.UTC(y - 1, sm - 1, sd);
    const ago = Math.round((Date.UTC(y, m - 1, d) - from) / 86400000);
    if (ago < best) { best = ago; month = i; }
  });
  return { day: best + 1, month: month + 1, year, name: MONTHS[month], gurmukhi: MONTHS_GURMUKHI[month] };
}

// The Nanakshahi months that fall in one Gregorian month (1-12): "Maghar - Poh 558".
export function nanakshahiSpan(year: number, month: number): { latin: string; gurmukhi: string; pa: string; hi: string } {
  const a = nanakshahi(new Date(year, month - 1, 1)), b = nanakshahi(new Date(year, month, 0));
  return {
    latin: a.year === b.year ? `${a.name} - ${b.name} ${b.year}` : `${a.name} ${a.year} - ${b.name} ${b.year}`,
    gurmukhi: `${a.gurmukhi} - ${b.gurmukhi}`,
    pa: a.year === b.year ? `${a.gurmukhi} - ${b.gurmukhi} ${b.year}` : `${a.gurmukhi} ${a.year} - ${b.gurmukhi} ${b.year}`,
    hi: a.year === b.year ? `${MONTHS_HINDI[a.month - 1]} - ${MONTHS_HINDI[b.month - 1]} ${b.year}` : `${MONTHS_HINDI[a.month - 1]} ${a.year} - ${MONTHS_HINDI[b.month - 1]} ${b.year}`,
  };
}
