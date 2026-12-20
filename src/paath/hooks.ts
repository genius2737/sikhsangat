// Paath audio (feat_paath_audio): the approved recordings of a bani, the label language and reading speed (kept on the
// phone), and the Follow along clock the Reader uses to light one line at a time.
import { isDeadHere } from '@/links/useWebDead';
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import {
  DEFAULT_WPM, addToMyNitnem, cleanMyNitnem, clampWpm, cleanItems, isLang, itemsFor, karaokeMode, lineAt, paceSchedule, rescale, timedSchedule, timesFit, totalMs,
  removeFromMyNitnem, type Lang, type Mode, type MyNitnemEntry, type PaathItem,
} from './logic';

// ---------- per-phone preferences: label language and words a minute ----------
const KEY = 'sangat-saathi:paath:v1';
// `lang` is only set once the person taps a language chip; until then the screens follow the app language. Older builds
// saved a default of Punjabi that nobody chose, so only a value saved with `picked` counts.
type Prefs = { lang?: Lang; wpm: number };
let prefs: Prefs = { wpm: DEFAULT_WPM };
let loaded = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
function loadPrefs() {
  if (loaded) return;
  loaded = true;
  AsyncStorage.getItem(KEY).then((s) => {
    if (!s) return;
    const p = JSON.parse(s);
    prefs = { lang: p?.picked && isLang(p.lang) ? p.lang : prefs.lang, wpm: clampWpm(Number(p?.wpm)) };
    emit();
  }).catch(() => {});
}
function setPrefs(change: Partial<Prefs>) {
  prefs = { ...prefs, ...change };
  emit();
  AsyncStorage.setItem(KEY, JSON.stringify({ ...prefs, picked: !!prefs.lang })).catch(() => {});
}
export function usePaathPrefs() {
  useEffect(loadPrefs, []);
  const p = useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => prefs);
  const app = useAppLang();
  return { wpm: p.wpm, lang: p.lang ?? app, setLang: (lang: Lang) => setPrefs({ lang }), setWpm: (wpm: number) => setPrefs({ wpm: clampWpm(wpm) }) };
}

// ---------- my Nitnem (feat_my_nitnem): the person's own list, kept on the phone ----------
const MY_KEY = 'sangat-saathi:my-nitnem:v1';
let mine: MyNitnemEntry[] = [];
let mineLoaded = false;
const mineSubs = new Set<() => void>();
function loadMine() {
  if (mineLoaded) return;
  mineLoaded = true;
  AsyncStorage.getItem(MY_KEY).then((s) => {
    if (!s) return;
    mine = cleanMyNitnem(JSON.parse(s));
    mineSubs.forEach((f) => f());
  }).catch(() => {});
}
function setMine(next: MyNitnemEntry[]) {
  mine = next;
  mineSubs.forEach((f) => f());
  AsyncStorage.setItem(MY_KEY, JSON.stringify(mine)).catch(() => {});
}
export function useMyNitnem() {
  useEffect(loadMine, []);
  const list = useSyncExternalStore((f) => { mineSubs.add(f); return () => { mineSubs.delete(f); }; }, () => mine);
  return {
    list,
    add: (item: Pick<PaathItem, 'id' | 'baniId'>) => setMine(addToMyNitnem(mine, item)),
    remove: (itemId: string) => setMine(removeFromMyNitnem(mine, itemId)),
  };
}

// ---------- the approved recordings ----------
export function usePaathItems(baniId?: number | null): { enabled: boolean; items: PaathItem[] } {
  const { content, on } = useContent();
  const enabled = on('paath_audio');
  // On the website, a recording whose page it cannot show is left out (owner, 20 Dec 2026; src/links/plan.ts deadOnWeb).
  const all = useMemo(() => (enabled ? cleanItems((content as any).bani_audio).filter((x) => !isDeadHere(x.url)) : []), [enabled, content]);
  return { enabled, items: baniId ? itemsFor(all, baniId) : all };
}

// ---------- Follow along ----------
export type FollowAlong = {
  enabled: boolean; mode: Mode; line: number; running: boolean; started: boolean;
  wpm: number; setWpm: (n: number) => void; lang: Lang;
  timedItems: PaathItem[]; source: string; setSource: (id: string) => void; // '' = my pace, else a recording's id
  toggle: () => void; restart: () => void;
};
const TICK_MS = 200;

// `lines`: the Gurmukhi of each verse in the reader. `wordSync`: a Library recording with word timings is in the reader.
export function useFollowAlong(baniId: number | null | undefined, lines: string[] | null, wordSync: boolean): FollowAlong {
  const { enabled, items } = usePaathItems(baniId ?? null);
  const { wpm, setWpm } = usePaathPrefs();
  // The Follow along bar sits inside a reader, so it speaks the app language.
  const lang = useAppLang();
  const n = lines?.length ?? 0;
  const timedItems = useMemo(() => items.filter((x) => timesFit(x.lineTimes, n)), [items, n]);
  const [source, setSourceState] = useState('');
  const timed = timedItems.find((x) => x.id === source) ?? null;
  const mode = karaokeMode(wordSync, timed, n);
  const schedule = useMemo(
    () => (!lines ? [] : mode === 'timed' && timed ? timedSchedule(timed.lineTimes) : paceSchedule(lines, wpm)),
    [lines, mode, timed, wpm],
  );
  const end = useMemo(() => totalMs(schedule, lines ?? [], wpm, mode === 'timed'), [schedule, lines, wpm, mode]);

  // The clock: elapsed = base + time since `since` while running.
  const clock = useRef({ base: 0, since: 0 });
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const [ms, setMs] = useState(0);
  const now = () => clock.current.base + (running ? Date.now() - clock.current.since : 0);

  useEffect(() => {
    if (!running) return;
    const h = setInterval(() => {
      const t = clock.current.base + Date.now() - clock.current.since;
      if (t >= end) { clock.current = { base: end, since: 0 }; setRunning(false); }
      setMs(Math.min(t, end));
    }, TICK_MS);
    return () => clearInterval(h);
  }, [running, end]);

  // A speed change keeps the lit line: the clock moves to the same place in the new schedule.
  const prev = useRef(schedule);
  useEffect(() => {
    if (prev.current === schedule) return;
    const t = rescale(prev.current, schedule, now());
    prev.current = schedule;
    clock.current = { base: t, since: Date.now() };
    setMs(t);
  }, [schedule]);

  // A new text (another bani or version) or word sync appearing stops and resets.
  useEffect(() => { clock.current = { base: 0, since: 0 }; setRunning(false); setStarted(false); setMs(0); }, [baniId, n, wordSync]);

  const toggle = useCallback(() => {
    if (running) { clock.current = { base: now(), since: 0 }; setRunning(false); return; }
    const from = clock.current.base >= end ? 0 : clock.current.base;
    clock.current = { base: from, since: Date.now() };
    setMs(from); setStarted(true); setRunning(true);
  }, [running, end]);
  const restart = useCallback(() => { clock.current = { base: 0, since: Date.now() }; setMs(0); setStarted(true); setRunning(true); }, []);
  const setSource = useCallback((id: string) => { setSourceState(id); clock.current = { base: 0, since: Date.now() }; setMs(0); setRunning(false); setStarted(false); }, []);

  const on = enabled && !!baniId && n > 0;
  return {
    enabled: on, mode, line: on && started && mode !== 'wordsync' ? lineAt(schedule, ms) : -1, running, started,
    wpm, setWpm, lang, timedItems, source: timed ? timed.id : '', setSource, toggle, restart,
  };
}
