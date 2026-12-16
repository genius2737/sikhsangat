// Pure helpers for the Home "Today" block (feat_home_today); plain TypeScript so `node --test` can load them.
export type TodayLine = { gurmukhi: string; heading: boolean };

// The first line of the Hukamnama that is Gurbani: headings (raag and mahalla lines) are skipped. BaniDB text, unchanged.
export const firstLine = (lines: TodayLine[]): string | null => lines.find((l) => !l.heading && l.gurmukhi.trim())?.gurmukhi.trim() ?? null;

// The morning banis in the order they are read at Amritvela.
export const amritvelaOrder = <T extends { when: string }>(banis: readonly T[]): T[] => banis.filter((b) => b.when === 'Morning');

// "Next Gurpurab: Guru Gobind Singh Ji Gurpurab, in 12 days" (the next checked Gurpurab; `now` and the countdown come from src/calendar/logic.ts).
export const gurpurabOnly = <T extends { category: string; checked: boolean }>(events: T[]): T[] => events.filter((e) => e.category === 'Gurpurab' && e.checked);
