// "Make a picture" pressed on a page of Gurbani (src/Reader.tsx): the lines around the one asked for go to the status card page.
// They go by the phone's own store, not in the page's address: an address could be written by anyone, and words that are not
// Gurbani would then stand on a card as Gurbani. Kept until the next time, so the card is still there after a reload.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Verse } from '@/api/banidb';
import { cleanChosen, fromVerses, nearLines, type CardLine } from './closing';

const KEY = 'sangat-saathi:status-cards-line:v1';
export type Hand = { id: string; title: string; lines: CardLine[]; chosen: number[]; meaning?: 'pa' | 'hi' | 'en' }; // title: the page the lines are from, in the app language; meaning: the one the person had chosen there

let last: Hand | null = null;
// `heading`: the lines the page itself shows as titles. false when there is no line of Gurbani to take.
export function giveLines(verses: readonly Verse[], at: number, title: string, heading?: (v: Verse) => boolean, meaning?: Hand['meaning']): boolean {
  const { part: near, at: asked } = nearLines(verses, at);
  const lines = fromVerses(near).map((l, i) => (heading?.(near[i]) ? { ...l, heading: true } : l));
  // A title was at the top of the page: the first line of Gurbani under it.
  const start = lines.findIndex((l, i) => i >= asked && !l.heading && !!l.gurmukhi.trim());
  if (start < 0) return false;
  last = { id: `own:${Date.now()}`, title, lines, chosen: [start], ...(meaning ? { meaning } : {}) };
  AsyncStorage.setItem(KEY, JSON.stringify(last)).catch(() => {});
  return true;
}
/** The person chose a meaning on the card: that one stays after a reload too, not the one they came with. */
export function forgetMeaning(): void {
  if (!last?.meaning) return;
  const { meaning: _, ...rest } = last;
  last = rest;
  AsyncStorage.setItem(KEY, JSON.stringify(last)).catch(() => {});
}
export async function takeLines(): Promise<Hand | null> {
  if (last) return last;
  try {
    const r = JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null');
    if (!r || !Array.isArray(r.lines) || !r.lines.every((l: any) => typeof l?.gurmukhi === 'string' && typeof l.heading === 'boolean')) return null;
    const lines: CardLine[] = r.lines.map((l: any) => ({ gurmukhi: l.gurmukhi, heading: l.heading, ang: Number.isInteger(l.ang) ? l.ang : null, english: String(l.english ?? ''), punjabi: String(l.punjabi ?? ''), hindi: String(l.hindi ?? '') }));
    const chosen = cleanChosen(r.chosen, lines);
    return chosen && (last = { id: String(r.id), title: typeof r.title === 'string' ? r.title : '', lines, chosen, ...(['pa', 'hi', 'en'].includes(r.meaning) ? { meaning: r.meaning } : {}) });
  } catch { return null; }
}
