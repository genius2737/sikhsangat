// One sound at a time on the lesson pages (Learn, Alphabet and sounds, Speak Punjabi, Hear your lessons and the lessons of
// Learn Harmonium that it reads). Whoever starts a sound takes the floor: what sounded before is stopped, and kirtan or
// radio from Listen is paused. Kirtan started again ends the lesson's sound. Plain rules, no React: src/voice/floor.test.mjs.
import { sound } from '../listen/oneSound.ts';

export type Stop = () => void;
let holder: { id: string; stop: Stop } | null = null;
let kirtan: { playing: boolean; pause: Stop } = { playing: false, pause: () => {} };

const listeners = new Set<Stop>();
let owner: string | null = null;
const setOwner = (id: string) => { if (id === owner) return; owner = id; listeners.forEach((l) => l()); };
export const ownerNow = () => owner;
export const subscribeOwner = (l: Stop) => { listeners.add(l); return () => { listeners.delete(l); }; };

// All lesson sounds together are one of the app's sounds (src/listen/oneSound.ts): kirtan or a video stops them. The harmonium's own lessons are read over its keys and drone (one family).
const lessons = sound(() => hush(), 'lesson');

/** `id` starts to sound now (or to listen: the microphone); `stop` ends it when something else takes its place. */
export function take(id: string, stop: Stop) {
  const before = holder;
  holder = { id, stop };
  setOwner(id);
  if (before && before.id !== id) before.stop();
  lessons.starts();
  if (kirtan.playing) kirtan.pause();
}
/** The one that held the floor is gone (its screen closed). */
export function drop(id: string) { if (holder?.id === id) holder = null; }
/** Ends whatever lesson sound is on. */
export function hush() { const h = holder; holder = null; h?.stop(); }
/** What Listen does, told by FloorLink on every page that has a sound of its own. */
export function kirtanIs(playing: boolean, pause: Stop) {
  const began = playing && !kirtan.playing;
  kirtan = { playing, pause };
  if (began) hush();
}
