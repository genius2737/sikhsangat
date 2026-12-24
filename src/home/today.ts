// Pure helpers for the Home "Today" block (feat_home_today); plain TypeScript so `node --test` can load them.
import { upcoming, type CalEvent, type Occurrence } from '../calendar/logic.ts';
import { indiaDate, isStale } from '../dailyhukamnama/logic.ts';
import { aloneLines, NO_RULE, type LineText, type Rule } from '../dailyquote/alone.ts';
export type TodayLine = { gurmukhi: string; heading: boolean };

// The first line of the Hukamnama that is Gurbani: headings (raag and mahalla lines) are skipped. BaniDB text, unchanged.
export const firstLine = (lines: TodayLine[]): string | null => lines.find((l) => !l.heading && l.gurmukhi.trim())?.gurmukhi.trim() ?? null;

// The same first line, only when it may stand alone (src/dailyquote/alone.ts: the granthi's list, else the block): Home shows
// it without its shabad. null: the row then says "Read today's Hukamnama" and shows no line, never a different one.
export function lineForHome<T extends TodayLine & LineText>(lines: T[], rule: Rule = NO_RULE): string | null {
  const body = lines.filter((l) => !l.heading && l.gurmukhi.trim());
  return body.length && aloneLines(body, rule).includes(body[0]) ? firstLine(lines) : null;
}

// H10: Home stays mounted for days, so the line is asked for again when the day in India has turned over, when the app or
// Home comes back into view, and, while an earlier day is still shown (today's comes at Amritvela), every ten minutes.
// `shown` is the day of the line on screen, null when there is none yet or the last ask failed.
export const hukamDue = (shown: string | null, now = new Date()): boolean => !shown || isStale(shown, now);
export const HUKAM_AGAIN_MS = 10 * 60 * 1000;
export function nextHukamLook(shown: string | null, now = new Date()): number {
  if (hukamDue(shown, now)) return HUKAM_AGAIN_MS;
  // India's midnight, 18:30 UTC, plus a second so the new date has certainly begun.
  return Date.parse(indiaDate(now) + 'T18:30:00Z') - now.getTime() + 1000;
}

// The morning banis in the order they are read at Amritvela.
export const amritvelaOrder = <T extends { when: string }>(banis: readonly T[]): T[] => banis.filter((b) => b.when === 'Morning');

// "Next Gurpurab: Guru Gobind Singh Ji Gurpurab, in 12 days" (the next checked Gurpurab; `now` and the countdown come from src/calendar/logic.ts).
export const gurpurabOnly = <T extends { category: string; checked: boolean }>(events: T[]): T[] => events.filter((e) => e.category === 'Gurpurab' && e.checked);

// Home's Next up (H11): the soonest of the checked days and the main days. A main day (a Gurpurab, a Shaheedi, a historical
// day) is not passed over while it waits for a granthi: it is shown with `confirmed` false, and the row then says "date to
// be confirmed" and gives no countdown. An unchecked day of any other kind (a Masya, a Bhagat's day) still waits. On the
// same day a main day comes first.
const MAIN: readonly string[] = ['Gurpurab', 'Shaheedi', 'Historical'];
export type HomeNext = Occurrence & { confirmed: boolean };
export function homeNextUp(events: CalEvent[], now: Date): HomeNext | undefined {
  const main = (e: CalEvent) => MAIN.includes(e.category);
  const next = upcoming([...events.filter(main), ...events.filter((e) => !main(e) && e.checked)], now, 1)[0];
  return next && { ...next, confirmed: next.event.checked && !next.event.needsReview };
}
