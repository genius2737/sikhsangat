// What the ragi actually sings, phrase by phrase, for the Sing screen: which words of which line, in order with every
// repeat (half a line, the line again, the rahao, an opening line from another shabad), and when each word starts.
// Measured from the ragi's own voice on the owner's PC (scripts/sing/sing_phrases.py), served by
// /api/library/track/:id/singwords. With it the screen shows each phrase as it is sung and each word goes bold at its
// own moment; without it the screen follows the line timings and the tune (studio.ts).
// Plain TypeScript, tested in Node (src/sing/studio.test.mjs).
import type { KirtanLine, KirtanTimings } from '../library/kirtansync.ts';
import type { TuneSegment } from '../library/singGuide.ts';
import { splitWords } from './studio.ts';

export type SungWord = { w: string; start: number; end: number };
export type Phrase = { lineId: number; from: number; start: number; end: number; words: SungWord[] };
export type SingPhrases = { id: string; lines: Map<number, string>; phrases: Phrase[] };
const fin = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const MAX = 5000;

export function parseSingPhrases(raw: unknown, id: string): SingPhrases | null {
  const r: any = raw && typeof raw === 'object' ? raw : null;
  if (!r || r.id !== id || r.kind !== 'sing-words' || r.version !== 2 || !Array.isArray(r.phrases) || !Array.isArray(r.lines)) return null;
  const lines = new Map<number, string>();
  for (const l of r.lines.slice(0, MAX)) if (l && Number.isInteger(l.id) && typeof l.gur === 'string' && l.gur.trim()) lines.set(l.id, l.gur.normalize('NFC').trim());
  const phrases: Phrase[] = [];
  let last = -Infinity;
  for (const p of r.phrases.slice(0, MAX)) {
    if (!p || !lines.has(p.line_id) || !Number.isInteger(p.from) || p.from < 0 || !Array.isArray(p.words) || !p.words.length) continue;
    const shown = splitWords(lines.get(p.line_id)!);
    const ws: SungWord[] = [];
    let ok = p.from + p.words.length <= shown.length;
    for (let i = 0; ok && i < p.words.length; i++) {
      const w = p.words[i];
      ok = !!w && typeof w.w === 'string' && w.w.normalize('NFC') === shown[p.from + i] && fin(w.start) && fin(w.end) && w.end >= w.start
        && w.start >= (ws.length ? ws[ws.length - 1].start : last);
      if (ok) ws.push({ w: w.w.normalize('NFC'), start: w.start, end: w.end });
    }
    if (!ok) continue; // a phrase whose words are not the line's words, or out of order, is left out
    phrases.push({ lineId: p.line_id, from: p.from, start: ws[0].start, end: Math.max(ws[ws.length - 1].end, ws[0].start + 0.2), words: ws });
    last = ws[ws.length - 1].start;
  }
  return phrases.length ? { id, lines, phrases } : null;
}

// The phrases as the screen's timeline: a KirtanTimings whose sequence is the phrases (so the count-in, the skipping of
// breaks and the scoring work on what is really sung), with any line from outside the shabad added to its lines.
export function sungTimings(tm: KirtanTimings, sp: SingPhrases): KirtanTimings {
  const lines = new Map<number, KirtanLine>(tm.lines);
  for (const [id, gur] of sp.lines) if (!lines.has(id)) lines.set(id, { id, shabad: null, ang: null, line: null, gur });
  return { ...tm, lines, sequence: sp.phrases.map((p) => ({ lineId: p.lineId, start: p.start, end: p.end })) };
}

// The ragi's notes for each phrase, cut out of the tune guide (measured per timed line) by time.
export function phraseTune(sp: SingPhrases, segs: TuneSegment[]): (TuneSegment | null)[] {
  return sp.phrases.map((p) => {
    const n = Math.max(1, Math.ceil((p.end - p.start) / 0.1));
    const pts: number[] = [];
    let any = false;
    for (let i = 0; i < n; i++) {
      const t = p.start + i * 0.1;
      const s = segs.find((x) => t >= x.start && t < x.end);
      const v = s ? s.p[Math.floor((t - s.start) / 0.1)] || 0 : 0;
      if (v) any = true;
      pts.push(v);
    }
    return any ? { lineId: p.lineId, start: p.start, end: p.start + n * 0.1, p: pts } : null;
  });
}

// Whether a phrase's words are the very words shown on screen at their places. The phrases were checked against the
// word-timing file's own copy of the line, while the screen shows the line-timing file's copy (sungTimings keeps it):
// if the two copies ever differ, word-by-word bold would light the wrong words, so the screen falls back to filling
// along the tune instead (audio audit, Dec 2026). A no-break space (joinClosingMarks) counts as a plain space.
const same = (s: string) => s.replace(/ /g, ' ').normalize('NFC');
export function phraseFits(p: Phrase, shown: string[]): boolean {
  if (p.from < 0 || p.from + p.words.length > shown.length) return false;
  return p.words.every((w, k) => same(w.w) === same(shown[p.from + k]));
}

// The words of a phrase's line on screen at t: lit (sung or being sung), sung (part of this phrase; the others are
// shown quieter), current (the word being sung, -1 before the first).
export function phraseFill(p: Phrase, lineWords: number, t: number): { current: number; lit: boolean[]; sung: boolean[] } {
  let current = -1;
  const lit: boolean[] = [], sung: boolean[] = [];
  for (let i = 0; i < lineWords; i++) {
    const k = i - p.from;
    const inside = k >= 0 && k < p.words.length;
    const on = inside && t >= p.words[k].start;
    if (on) current = i;
    lit.push(on); sung.push(inside);
  }
  return { current, lit, sung };
}
