// Practice log (feat_sing_log): the tune-guide and Sing-after-the-ragi sessions of kirtan karaoke, kept on this phone
// only and never sent anywhere. Pure helpers, no React, so they run under plain Node tests
// (src/library/singGuide.test.mjs); the store is src/library/practiceLogStore.ts.
export type PracticeKind = 'tune' | 'turns';
export type PracticeEntry = { at: number; trackId: string; title: string; kind: PracticeKind; lines: number; score: number | null };

export const MAX_ENTRIES = 200;
const DAY = 86400000;
const fin = (v: unknown): v is number => typeof v === 'number' && isFinite(v);

// Reads what the phone kept; anything broken is dropped, never shown.
export function parseLog(raw: unknown): PracticeEntry[] {
  let v: unknown = raw;
  if (typeof raw === 'string') { try { v = JSON.parse(raw); } catch { return []; } }
  if (!Array.isArray(v)) return [];
  return v.filter((e: any) => e && fin(e.at) && typeof e.trackId === 'string' && /^[0-9a-f]{12}$/.test(e.trackId) && (e.kind === 'tune' || e.kind === 'turns') && Number.isInteger(e.lines) && e.lines >= 0)
    .map((e: any) => ({ at: e.at, trackId: e.trackId, title: typeof e.title === 'string' ? e.title.slice(0, 120) : '', kind: e.kind, lines: e.lines, score: fin(e.score) && e.score >= 0 && e.score <= 100 ? Math.round(e.score) : null }))
    .sort((a, b) => b.at - a.at)
    .slice(0, MAX_ENTRIES);
}

// A session is kept only when something was practised (at least one line).
export function addEntry(log: PracticeEntry[], e: PracticeEntry): PracticeEntry[] {
  if (e.lines < 1) return log;
  return parseLog([e, ...log]);
}

export const forTrack = (log: PracticeEntry[], trackId: string, n = 3) => log.filter((e) => e.trackId === trackId).slice(0, n);

// The last seven days: how many sessions, on how many different days.
export function weekSummary(log: PracticeEntry[], now: number): { sessions: number; days: number } {
  const recent = log.filter((e) => e.at > now - 7 * DAY && e.at <= now);
  return { sessions: recent.length, days: new Set(recent.map((e) => new Date(e.at).toDateString())).size };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function entryText(e: PracticeEntry): string {
  const d = new Date(e.at);
  const when = `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  const lines = `${e.lines} line${e.lines === 1 ? '' : 's'}`;
  return e.kind === 'tune'
    ? `${when}, tune guide: ${e.score == null ? 'too little heard to say' : `${e.score}% on the tune`} over ${lines}`
    : `${when}, sang after the ragi: ${lines}`;
}
