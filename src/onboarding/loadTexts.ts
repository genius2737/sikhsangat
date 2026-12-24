// The words of the welcome tour (./texts.ts, 24 KB): only a new person's tour, Welcome and the note before a phone prompt use
// them, so on the website they are a file of their own, read in then. On a phone they are in the app and there at once.
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { onItsWay } from '@/offline/lazy';
import { tourTexts } from '@/page/areas';
import type { AllTexts } from './logic';

type Texts = { BUILT_IN: AllTexts; TEXT_KEYS: string[] };
let texts: Texts | undefined;
const listeners = new Set<() => void>();
const keep = (m: Texts): Texts => { texts = m; listeners.forEach((l) => l()); return m; };

export function readTexts(): Texts | Promise<Texts> {
  if (texts) return texts;
  const m = tourTexts((x): Texts => x);
  return onItsWay(m) ? m.then(keep) : keep(m);
}
if (Platform.OS !== 'web') readTexts();

/** The words, or undefined while they are not read in yet. */
export const useTexts = (): Texts | undefined => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => texts, () => texts);

/** A page of the tour with its words: it is not shown before they are there. */
export function withTexts<T>(load: () => T | Promise<T>): T | Promise<T> {
  const words = readTexts(), page = load();
  return onItsWay(words) ? Promise.all([page, words]).then(([p]) => p) : page;
}
