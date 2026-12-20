// The Sing screen's word timings: when each word of each sung line starts, measured from the ragi's own voice on the
// owner's PC (scripts/sing/sing_words.py, served by /api/library/track/:id/singwords). With them each word goes bold at
// the moment it is sung; a line without them falls back to the tune (studio.ts lineProgress and litWords).
// Plain TypeScript, tested in Node (src/sing/studio.test.mjs).
import { lineText, type KirtanTimings } from '../library/kirtansync.ts';
import { splitWords } from './studio.ts';

export type SungWord = { w: string; start: number; end: number };
export type WordSegment = { lineId: number; start: number; end: number; words: SungWord[] | null };
export type SingWords = { id: string; segments: WordSegment[] };
const MATCH_S = 0.15; // a segment belongs to the occurrence with its line and a start this close
const fin = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export function parseSingWords(raw: unknown, id: string): SingWords | null {
  const r: any = raw && typeof raw === 'object' ? raw : null;
  if (!r || r.id !== id || r.kind !== 'sing-words' || r.version !== 1 || !Array.isArray(r.segments)) return null;
  const segments: WordSegment[] = [];
  for (const s of r.segments.slice(0, 5000)) {
    if (!s || !Number.isInteger(s.line_id) || !fin(s.start) || !fin(s.end) || s.end <= s.start) continue;
    let words: SungWord[] | null = null;
    if (Array.isArray(s.words) && s.words.length) {
      const ws = s.words.filter((w: any) => w && typeof w.w === 'string' && fin(w.start) && fin(w.end)).map((w: any) => ({ w: w.w.normalize('NFC'), start: w.start, end: w.end }));
      words = ws.length === s.words.length && ws.every((w: SungWord, i: number) => i === 0 || w.start >= ws[i - 1].start) ? ws : null;
    }
    segments.push({ lineId: s.line_id, start: s.start, end: s.end, words });
  }
  return segments.length ? { id, segments } : null;
}

// The words of each sung occurrence (null where the file has none, or its words are not the words on the screen), matched
// by line and start, never by position.
export function matchWords(tm: KirtanTimings, sw: SingWords | null): (SungWord[] | null)[] {
  return tm.sequence.map((o, k) => {
    if (!sw) return null;
    const seg = sw.segments.find((s) => s.lineId === o.lineId && Math.abs(s.start - o.start) <= MATCH_S);
    if (!seg || !seg.words) return null;
    const shown = splitWords(lineText(tm, k));
    const same = shown.length === seg.words.length && shown.every((w, i) => w.normalize('NFC') === seg.words![i].w);
    return same ? seg.words : null;
  });
}

// Which words are lit at t: every word whose singing has started. current: the word being sung (-1 before the first).
export function wordsLit(words: SungWord[], t: number): { current: number; lit: boolean[] } {
  let current = -1;
  const lit = words.map((w, i) => { const on = t >= w.start; if (on) current = i; return on; });
  return { current, lit };
}
