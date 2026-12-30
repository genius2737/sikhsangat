// Search (feat_search): the pieces the Search screen needs from the rest of the app.
// - History (recent searches, recently opened screens and items, the chosen language) lives only on this phone, in
//   AsyncStorage under HISTORY_KEY. It is never sent anywhere: not to our server, not to BaniDB.
// - The local index (screens, banis, sakhis, gurus, baby names, calendar days, Vyakhya, radio stations and Library
//   tracks saved on the phone) is built the first time the person types, not when the screen opens.
// - Online: Gurbani lines from BaniDB (with the source filter) and Library tracks from our server, after typing pauses.
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useGlobalSearchParams, usePathname } from 'expo-router';
import { API_URL, useContent } from '@/content';
import { fetchJson } from '@/api/banidb';
import { NITNEM } from '@/data/nitnem';
import { useEvents } from '@/calendar/hooks';
import { useVyakhyaItems } from '@/vyakhya/Panel';
import { SECTIONS, baniTopic, sectionTopic } from '@/vyakhya/logic';
import { stationGroups } from '@/radio/logic';
import { useRadioRows } from '@/listen/hooks';
import { useAnswering } from '@/listen/useUnavailable';
import { RADIO_GROUP as AMRITVELA_GROUP, SCREEN_HREF as AMRITVELA_HREF } from '@/amritvela/logic';
import { useOffline } from '@/library/offline';
import { useNameRows } from '@/names/hooks';
import { getJson, HttpError } from '@/library/api';
import { parseTracks, tracksQuery } from '@/library/logic';
import banisFile from './banis.json';
import { useOnboarding } from '@/onboarding/store';
import {
  BANI_NAMES, DESTINATIONS, EMPTY_HISTORY, HISTORY_KEY, addOpened, addRecent, baniDbPlan, baniItems, baniTitleOf, buildIndex, clearHistory, restoreHistory, describeRoute, destinationItems, retitleBanis,
  eventItems, guruItems, langOf, lineItems, nameItems, parseBaniDbLines, personItems, parseHistory, radioItems, rankFound, removeOpened, removeRecent,
  sakhiItems, trackItems, vyakhyaItems, type BaniRow, type Hit, type History, type Index, type Lang, type Opened, type SourceFilter,
} from './logic';
import { TEXT_OF } from './scopes';
import { ownBaniNames } from '@/words/own';

export const BANIS: BaniRow[] = (banisFile as { banis: BaniRow[] }).banis;
// What the Banis section searches in one bani: every name we know it by.
const BANI_BY_ID = new Map(BANIS.map((b) => [b.id, b]));
// The clean English name of a bani by id (never BaniDB's "aradhaas"); null for an id BaniDB does not list.
const baniNameById = (id: number) => { const b = BANI_BY_ID.get(id); return b ? baniTitleOf(b) : null; };
// BaniDB's own spellings of a bani's name, which an older version saved as its title ("raag basa(n)tu", "Raag Basantu").
const baniSpellings = (id: number) => { const b = BANI_BY_ID.get(id); return b ? [b.en, b.token].filter(Boolean) as string[] : []; };
export const baniText = (b: { id: number; gurmukhi?: string; translit?: string }) => {
  const known = BANI_BY_ID.get(b.id);
  return TEXT_OF.bani({ gurmukhi: b.gurmukhi, translit: b.translit, en: known?.en, hi: known?.hi, token: known?.token, also: [...(BANI_NAMES[b.id] ?? []), known?.gurmukhi ?? '', ...ownBaniNames(b.id)] });
};

// ---------- history store (one copy for the whole app) ----------

let history: History = EMPTY_HISTORY;
let loaded = false;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
function ensureLoaded() {
  if (loaded) return;
  loaded = true;
  AsyncStorage.getItem(HISTORY_KEY)
    // Banis saved under BaniDB's spelling by an older version are shown by their clean name.
    .then((raw) => { const saved = retitleBanis(parseHistory(raw), baniNameById, baniSpellings); history = { ...saved, opened: mergeOpened(saved.opened, history.opened), recent: [...history.recent, ...saved.recent.filter((r) => !history.recent.includes(r))].slice(0, 12) }; emit(); })
    .catch(() => {});
}
// Entries recorded before the saved copy finished loading are kept, newest first.
const mergeOpened = (saved: Opened[], early: Opened[]) => [...early, ...saved.filter((s) => !early.some((e) => e.key === s.key))].slice(0, 20);
function update(fn: (h: History) => History) {
  ensureLoaded();
  history = fn(history);
  emit();
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => {}); }, 300);
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

const deviceLang = (): Lang => {
  try { return langOf(Intl.DateTimeFormat().resolvedOptions().locale); } catch { return 'en'; }
};

export function useSearchHistory() {
  ensureLoaded();
  const h = useSyncExternalStore(subscribe, () => history, () => history);
  const tour = useOnboarding();
  return {
    history: h,
    // The tapped chip, else the app language (the device's while the welcome tour, which asks for it, is off).
    lang: h.lang ?? (tour.flagOn ? tour.saved.lang : deviceLang()),
    setLang: useCallback((lang: Lang) => update((x) => ({ ...x, lang })), []),
    addRecent: useCallback((q: string) => update((x) => addRecent(x, q)), []),
    addOpened: useCallback((o: Opened) => update((x) => addOpened(x, o)), []),
    removeRecent: useCallback((q: string) => update((x) => removeRecent(x, q)), []),
    removeOpened: useCallback((key: string) => update((x) => removeOpened(x, key)), []),
    // Clears both lists and gives the step that brings them back.
    clear: useCallback(() => { const old = history; update(clearHistory); return () => update((x) => restoreHistory(x, old)); }, []),
  };
}

// Mounted once in app/_layout.tsx: notes each screen and item the person opens (Recently opened). Only while
// feat_search is on, and only on this phone.
export function useOpenTracker() {
  const { content, on } = useContent();
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const enabled = on('search');
  const sig = `${pathname}?${JSON.stringify(params)}`;
  useEffect(() => {
    if (!enabled || !pathname) return;
    const o = describeRoute(pathname, params as Record<string, string>, {
      bani: (id) => NITNEM.find((b) => b.id === id)?.title ?? baniNameById(id),
      sakhi: (id) => content.sakhis.find((s: any) => s?.id === id)?.title ?? null,
      guru: (id) => content.gurus.find((g: any) => g?.id === id)?.name ?? null,
    });
    if (o) update((x) => addOpened(x, o));
  }, [enabled, sig]); // eslint-disable-line react-hooks/exhaustive-deps
}

// ---------- the local index ----------

// Every switch the index reads: those of the pages (DESTINATIONS) and of the content added below.
const INDEX_FLAGS = [...new Set([...DESTINATIONS.flatMap((d) => [d.flag, d.alsoFlag]), 'sakhis', 'gurus', 'names', 'personalities', 'calendar', 'vyakhya', 'radio', 'amritvela', 'library', 'granths_regroup'])].filter((f): f is string => !!f);

// Returns getIndex(): the index is built on the first call (the first search), and again only when a list changes.
export function useLocalIndex() {
  const { content: sent, on } = useContent();
  // The baby names are loaded with the Search page, not with the app (H1); the index is built again when they arrive.
  const names = useNameRows(on('names')).rows;
  const content = useMemo(() => ({ ...sent, names }), [sent, names]);
  const events = useEvents();
  const vyakhya = useVyakhyaItems();
  const { saved } = useOffline();
  const flags = INDEX_FLAGS
    .map((f) => (on(f) ? '1' : '0')).join('');
  // The same stations the Radio screen lists: only those that play inside the app (owner, 30 Nov 2026).
  const radioRows = useAnswering(useRadioRows());
  const parts = useMemo(() => ({ content, events, vyakhya, saved, flags, radioRows }), [content, events, vyakhya, saved, flags, radioRows]);
  const built = useRef<{ parts: typeof parts; index: Index } | null>(null);
  return useCallback((): Index => {
    if (built.current?.parts === parts) return built.current.index;
    const items = [
      ...destinationItems(on, !!API_URL, (list) => !!(content as unknown as Record<string, unknown[] | undefined>)[list]?.length),
      // Nitnem's banis are always there; the other banis open in the same reader, also while Nitnem is off.
      ...baniItems(BANIS),
      ...(on('sakhis') ? sakhiItems(content.sakhis) : []),
      ...(on('gurus') ? guruItems(content.gurus) : []),
      ...(on('personalities') ? personItems(content.personalities) : []),
      ...(on('names') ? nameItems(content.names) : []),
      ...(on('calendar') ? eventItems(events) : []),
      ...(on('vyakhya') ? vyakhyaItems([...NITNEM.map((b) => baniTopic(b)), ...SECTIONS.map((s) => sectionTopic(s))], vyakhya) : []),
      ...(on('radio') ? radioItems(stationGroups(radioRows, { group: AMRITVELA_GROUP, href: AMRITVELA_HREF }, on('amritvela'))) : []),
      ...(on('library') && API_URL ? trackItems(saved) : []),
    ];
    const index = buildIndex(items);
    built.current = { parts, index };
    return index;
  }, [parts]); // eslint-disable-line react-hooks/exhaustive-deps
}

// ---------- online: BaniDB lines and Library tracks ----------

export type OnlineState = { lines: Hit[]; tracks: Hit[]; status: 'idle' | 'loading' | 'done' | 'offline' | 'error'; retry: () => void; attempt: number };
const memo = new Map<string, Hit[]>();
const remember = (k: string, v: Hit[]) => { memo.set(k, v); if (memo.size > 40) memo.delete(memo.keys().next().value as string); };
const DEBOUNCE_MS = 450;

export function useOnlineSearch(query: string, source: SourceFilter): OnlineState {
  const { on } = useContent();
  const pothi = on('pothi'), sggs = on('sggs'), library = on('library') && !!API_URL;
  const [state, setState] = useState<Omit<OnlineState, 'retry' | 'attempt'>>({ lines: [], tracks: [], status: 'idle' });
  const [attempt, setAttempt] = useState(0);
  const seq = useRef(0);
  const q = query.trim();
  useEffect(() => {
    const id = ++seq.current;
    const plan = baniDbPlan(q, source);
    const wantTracks = library && q.length >= 2;
    if (!plan && !wantTracks) { setState({ lines: [], tracks: [], status: 'idle' }); return; }
    setState((s) => ({ ...s, status: 'loading' }));
    const timer = setTimeout(async () => {
      let failed: 'offline' | 'error' | null = null;
      const lines = !plan ? Promise.resolve<Hit[]>([]) : (async () => {
        const k = `${plan.url}|${pothi}|${sggs}`;
        if (memo.has(k)) return memo.get(k)!;
        try {
          const hits = rankFound(q, lineItems(parseBaniDbLines(await fetchJson(plan.url)), { pothi, sggs }));
          remember(k, hits);
          return hits;
        } catch (e) {
          // A status means BaniDB answered (too many requests, or it could not search that); none means no internet.
          failed = (e as { status?: number })?.status ? 'error' : 'offline';
          return [];
        }
      })();
      const tracks = !wantTracks ? Promise.resolve<Hit[]>([]) : (async () => {
        const path = `tracks?${tracksQuery({ q, offset: 0, limit: 20 })}`;
        if (memo.has(path)) return memo.get(path)!;
        try {
          const hits = rankFound(q, trackItems(parseTracks(await getJson(path)).tracks));
          remember(path, hits);
          return hits;
        } catch (e) {
          failed = failed ?? (e instanceof HttpError ? 'error' : 'offline');
          return [];
        }
      })();
      const [l, tr] = await Promise.all([lines, tracks]);
      if (seq.current !== id) return;
      setState({ lines: l, tracks: tr, status: failed ?? 'done' });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [q, source, attempt, pothi, sggs, library]);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry, attempt };
}
