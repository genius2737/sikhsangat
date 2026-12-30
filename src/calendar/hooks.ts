import { useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Platform } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { API_URL, useContent } from '@/content';
import { cancel, ensurePermission, permissionHelp, scheduleOnce } from '@/notifications';
import { reminderLang } from './remindStore';
import { reminderWords } from './remindStrings';
import { msToMidnight } from '@/simran/logic';
import { type CalEvent, nextReminder, reminderId, reminderText, toEvents } from './logic';

// ---- Events ----
// The dashboard's events come from GET /api/events (too many rows for /api/content). They are asked for again when
// the content version changes (any dashboard save), kept on the phone for offline use, and until the first answer
// the bundled seed (content.events) is shown. Shared by every screen through a tiny module store.

const EVENTS_KEY = 'sangat-saathi:calendar:events:v1';
let remote: unknown[] | null = null;
let fetchedFor: number | null = null;
let cacheRead: Promise<void> | null = null;
const rowListeners = new Set<(rows: unknown[] | null) => void>();
const setRemote = (rows: unknown[]) => { remote = rows; rowListeners.forEach((l) => l(rows)); };

function readCache() {
  cacheRead ??= AsyncStorage.getItem(EVENTS_KEY)
    .then((raw) => { const v = raw ? JSON.parse(raw) : null; if (Array.isArray(v) && remote === null) setRemote(v); })
    .catch(() => {});
  return cacheRead;
}

async function fetchEvents(version: number) {
  if (!API_URL || fetchedFor === version) return;
  fetchedFor = version;
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    const r = await fetch(`${API_URL}/api/events?v=${version}`, { signal: ctl.signal }); // a new version is a new URL, so no stale cached copy
    clearTimeout(timer);
    if (!r.ok) throw new Error(String(r.status));
    const rows = await r.json();
    if (!Array.isArray(rows)) throw new Error('not a list');
    setRemote(rows);
    AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(rows)).catch(() => {});
  } catch {
    fetchedFor = null; // try again on the next content refresh; keep what we have
  }
}

// Events from the dashboard (or the saved copy, or the bundled seed), cleaned once per change.
export function useEvents() {
  const { content } = useContent();
  const [rows, setRows] = useState(remote);
  useEffect(() => {
    rowListeners.add(setRows);
    readCache().then(() => setRows(remote));
    return () => { rowListeners.delete(setRows); };
  }, []);
  useEffect(() => { readCache().then(() => fetchEvents(content.version)); }, [content.version]);
  return useMemo(() => toEvents(rows ?? content.events), [rows, content.events]);
}

// ---- Today ----
// The date a calendar screen counts from: read again when the screen comes back into view and when the app comes back to
// the front, so "Today" and the countdowns turn over after midnight even when the phone was locked on this screen
// (docs/CALENDAR-AUDIT.md, bug 4); and at midnight itself, for a page left open in view.
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => { setNow(new Date()); }, []));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (a) => { if (a === 'active') setNow(new Date()); });
    return () => sub.remove();
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => setNow(new Date()), msToMidnight());
    return () => clearTimeout(timer);
  }, [now]);
  return now;
}

// ---- Reminder switches ----
// Which events have a reminder on. Kept here (not in the app store) and shared by every screen through a tiny module store.

const KEY = 'sangat-saathi:calendar:reminders:v1';
let ids: string[] = [];
let loaded: Promise<void> | null = null;
const listeners = new Set<(v: string[]) => void>();

function load() {
  loaded ??= AsyncStorage.getItem(KEY)
    .then((raw) => {
      const v = raw ? JSON.parse(raw) : [];
      if (Array.isArray(v)) ids = v.filter((x) => typeof x === 'string');
    })
    .catch(() => {})
    .then(() => listeners.forEach((l) => l(ids)));
  return loaded;
}

function setIds(next: string[]) {
  if (next.length === ids.length && next.every((x, i) => x === ids[i])) return;
  ids = next;
  listeners.forEach((l) => l(ids));
  AsyncStorage.setItem(KEY, JSON.stringify(ids)).catch(() => {});
}

// Cancels every saved event reminder and schedules each one again from the current events.
// Reminders for deleted events are cancelled and forgotten; with the feature off they are cancelled but remembered.
let lastSync = '';
async function sync(events: CalEvent[], featureOn: boolean) {
  await load();
  const now = new Date();
  const byId = new Map(events.map((e) => [e.id, e]));
  // Skip when nothing that affects a schedule changed (content refreshes every few minutes).
  const sig = JSON.stringify([featureOn, reminderLang(), now.toDateString(), ids.map((id) => { const e = byId.get(id); return e ? [id, e.date, e.title, e.category] : id; })]);
  if (sig === lastSync) return;
  lastSync = sig;
  for (const id of ids) {
    const e = byId.get(id);
    if (!e) { await cancel(reminderId(id)); continue; }
    if (!ids.includes(id)) continue; // switched off while this loop was running
    const next = featureOn ? nextReminder(e, now) : null;
    if (next) await scheduleOnce({ id: reminderId(id), ...reminderText(e, reminderLang(), reminderWords(reminderLang())), date: next.at, url: '/calendar' });
    else await cancel(reminderId(id));
  }
  setIds(ids.filter((id) => byId.has(id))); // re-read: a switch may have changed during the loop
}

// Keeps scheduled reminders in step with the content. Safe to call from several screens.
export function useEventReminderSync() {
  const events = useEvents();
  const { on } = useContent();
  const featureOn = on('calendar') && !on('reminders_fix'); // feat_reminders_fix replaces this one-switch version
  useEffect(() => { sync(events, featureOn).catch(() => {}); }, [events, featureOn]);
}

export type ToggleResult = { on: boolean; message?: string };

export function useEventReminders() {
  const [list, setList] = useState(ids);
  useEffect(() => {
    listeners.add(setList);
    load().then(() => setList(ids));
    return () => { listeners.delete(setList); };
  }, []);
  const isOn = useCallback((id: string) => list.includes(id), [list]);

  // Called from a switch, so it may show the system permission prompt.
  const toggle = useCallback(async (e: CalEvent, want: boolean): Promise<ToggleResult> => {
    await load();
    const id = reminderId(e.id);
    if (!want) {
      setIds(ids.filter((x) => x !== e.id));
      await cancel(id);
      return { on: false };
    }
    // A web page cannot send reminders for any date, so say that before looking at the date.
    if (Platform.OS === 'web') return { on: false, message: permissionHelp() };
    const next = nextReminder(e, new Date());
    if (!next) return { on: false, message: 'It is too late for a reminder: there is no 8 AM the day before left for this date.' };
    const ok = await scheduleOnce({ id, ...reminderText(e, reminderLang(), reminderWords(reminderLang())), date: next.at, url: '/calendar', ask: true });
    if (!ok) {
      const p = await ensurePermission(false);
      return { on: false, message: p === 'granted' ? 'The reminder could not be set. Please try again.' : permissionHelp() };
    }
    setIds([...ids.filter((x) => x !== e.id), e.id]);
    lastSync = ''; // the next content change re-checks every reminder
    return { on: true };
  }, []);

  return { isOn, toggle };
}
