// Job 209: the one in-page player. openLink (not a hook) puts a link here and src/inpage/Sheet.tsx draws it, so there
// is only ever one: a second row replaces the first, which unmounts it and so stops it.
import { rowPlay } from './logic.ts';
import { sound } from '../listen/oneSound.ts';

export type InPage = { url: string; title: string; source: string };

let enabled = false;
let now: InPage | null = null;
const heard = new Set<() => void>();
const set = (x: InPage | null) => { if (x === now) return; now = x; heard.forEach((f) => f()); };

export const inPageNow = () => now;
export const onInPage = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };
export const closeInPage = () => set(null);
const mine = sound(closeInPage); // it closes when any other sound of the app starts, and stops them when it opens
export const setInPagePlay = (on: boolean) => { enabled = on; if (!on) closeInPage(); };

// True when the link is played here, so the caller must not open anything else.
export function openInPage(url: string, o: { title?: string; source?: string } = {}): boolean {
  const e = enabled ? rowPlay(url) : null;
  if (!e) return false;
  set({ url, title: String(o.title || e.provider).slice(0, 200), source: String(o.source || '') });
  mine.starts();
  return true;
}
