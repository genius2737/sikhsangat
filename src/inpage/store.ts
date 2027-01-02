// Job 209: the one in-page player. openLink (not a hook) puts a link here and src/inpage/Sheet.tsx draws it, so there
// is only ever one: a second row replaces the first, which unmounts it and so stops it.
import { rowPlay } from './logic.ts';
import type { Meta } from '../favourites/logic.ts';
import type { NextVideo } from '../links/logic.ts';
import { plainName } from '../links/videoWords.ts';
import { sound } from '../listen/oneSound.ts';

// source: the channel or the site, as people know it (never the word YouTube). next: the video after it in its list.
// save: what its Save button keeps, when that is not the address itself (a station that plays in a provider's player).
export type InPage = { url: string; title: string; source: string; save?: { key: string } & Meta; next?: NextVideo; kept?: string }; // kept: see ViewerOpts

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
export function openInPage(url: string, o: { title?: string; source?: string; save?: InPage['save']; next?: NextVideo; kept?: string } = {}): boolean {
  const e = enabled ? rowPlay(url) : null;
  if (!e) return false;
  const video = e.kind === 'video';
  set({ url, title: String(o.title || (video ? '' : e.provider)).slice(0, 200), source: video ? plainName(o.source) : String(o.source || ''), ...(o.save ? { save: o.save } : {}), ...(o.next ? { next: o.next } : {}), ...(o.kept ? { kept: o.kept } : {}) });
  mine.starts();
  return true;
}
