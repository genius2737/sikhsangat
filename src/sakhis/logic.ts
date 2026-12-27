// Pure helpers for the Sakhis screens and the Story of the day card. No React Native imports, so Node can test them.

// extra: the Punjabi and Hindi text and the sources (owner request v4); the server sends them only while
// feat_sakhis_more shows them (backend/review.js). src/review/logic.ts sakhiIn picks the language.
export type Sakhi = { id: string; title: string; guru: string; summary: string; body: string; lesson: string; extra?: Record<string, string> };
const EXTRA = ['titlePa', 'summaryPa', 'bodyPa', 'lessonPa', 'titleHi', 'summaryHi', 'bodyHi', 'lessonHi', 'sources', 'audio', 'audioPa', 'audioHi', 'audioBy'];

/** The recording of a story in one language, and who reads it. Only an https file or stream, and only with a reader's name. */
export function recordingOf(s: Pick<Sakhi, 'extra'>, lang: 'en' | 'pa' | 'hi'): { url: string; by: string } | null {
  const url = s.extra?.[lang === 'pa' ? 'audioPa' : lang === 'hi' ? 'audioHi' : 'audio'] ?? '', by = s.extra?.audioBy ?? '';
  return /^https:\/\/\S+$/.test(url) && by ? { url, by } : null;
}

export const ALL = 'All';
export const favKey = (id: string) => `sakhi:${id}`;

const str = (v: unknown) => (v == null ? '' : String(v).trim());

// Rows come from the admin dashboard (or the bundled seed); anything without an id, title or body is skipped.
export function toSakhis(rows: unknown): Sakhi[] {
  if (!Array.isArray(rows)) return [];
  const out: Sakhi[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    const s: Sakhi = { id: str(o.id), title: str(o.title), guru: str(o.guru), summary: str(o.summary), body: str(o.body), lesson: str(o.lesson) };
    const extra = Object.fromEntries(EXTRA.filter((k) => str(o[k])).map((k) => [k, str(o[k])]));
    if (Object.keys(extra).length) s.extra = extra;
    if (!s.id || !s.title || !s.body || seen.has(s.id)) continue;
    seen.add(s.id);
    out.push(s);
  }
  return out;
}

// Filter pills: every Guru or person named in the data, in the order they first appear.
export function people(list: Sakhi[]): string[] {
  return [...new Set(list.map((s) => s.guru).filter(Boolean))];
}

// Every word of the query must appear somewhere in the story (case-insensitive).
export function filterSakhis(list: Sakhi[], query: string, person: string = ALL): Sakhi[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((s) => {
    if (person !== ALL && s.guru !== person) return false;
    if (!words.length) return true;
    const hay = [s.title, s.guru, s.summary, s.lesson, s.body, ...Object.entries(s.extra ?? {}).filter(([k]) => !k.startsWith('audio')).map(([, v]) => v)].join(' ').toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

export function neighbours(list: Sakhi[], id: string): { prev: Sakhi | null; next: Sakhi | null } {
  const i = list.findIndex((s) => s.id === id);
  if (i < 0) return { prev: null, next: null };
  return { prev: list[i - 1] ?? null, next: list[i + 1] ?? null };
}

// Days since 1970-01-01 for the device's local date, so the story changes at local midnight.
export function localDayNumber(d: Date = new Date()): number {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

export function storyOfTheDay(list: Sakhi[], d: Date = new Date()): Sakhi | null {
  if (!list.length) return null;
  return list[localDayNumber(d) % list.length];
}

// Blank lines in the admin textarea become paragraphs.
export function paragraphs(body: string): string[] {
  return body.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
}

export function shareText(s: Sakhi, tr: (en: string) => string = (en) => en): string {
  return [
    s.title + (s.guru ? ` (${tr(s.guru)})` : ''),
    paragraphs(s.body).join('\n\n'),
    s.lesson ? `${tr('What it teaches')}: ${s.lesson}` : '',
    tr('Shared from Sangat Saathi'),
  ].filter(Boolean).join('\n\n');
}

// Reading text sizes (body font size in px); line height is 1.65x.
export const TEXT_SIZES = [15, 17, 19, 22, 25];
export const DEFAULT_TEXT_SIZE = 17;
export function stepTextSize(current: number, dir: 1 | -1): number {
  const i = TEXT_SIZES.indexOf(current);
  const at = i < 0 ? TEXT_SIZES.indexOf(DEFAULT_TEXT_SIZE) : i;
  return TEXT_SIZES[Math.max(0, Math.min(TEXT_SIZES.length - 1, at + dir))];
}
