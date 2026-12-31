// Calendar reminders (feat_reminders_fix): saving, scheduling and the web page's own clock.
// Phones: local scheduled notifications (expo-notifications). The next NATIVE_SLOTS firings of each reminder are scheduled, so a
// yearly reminder survives a year without opening the app; they are scheduled again every time the app starts or a reminder changes.
// Web: the server sends each reminder at its time as a Web Push alert (backend/remindpush.js), so it reaches the browser
// while this page is closed, as long as the browser itself is running. The page sends its push subscription and the next
// times of its reminders whenever a reminder changes and when the app opens. While the page is open its own clock shows
// them too, with the same tag, so a reminder never shows twice. Where the browser has no Web Push (iPhone Safari before
// the app is added to the Home Screen), the page's own clock is all there is, and the screen says so.
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Notifications from '@/phoneNotifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CHANNEL_ID, cancel, ensurePermission, scheduleOnce, showWeb, type Permission } from '@/notifications';
import { apiBase } from '@/apiBase';
// The same server address as src/content.tsx's API_URL (read here so this file runs under the plain Node tests).
const apiUrl = () => apiBase(process.env.EXPO_PUBLIC_API_URL, typeof window !== 'undefined' ? window.location?.origin : undefined);
import { type CalEvent, reminderId } from './logic.ts';
import { type Draft, type Fire, type Reminder, NATIVE_SLOTS, WEB_MISSED_DAYS, WEB_TICK_MS, build, cleanList, draftForEvent, firesBetween, newId, nextFires, refresh, scheduleKey, title as titleOf, titleIn } from './remind.ts';
import { reminderWords } from './remindStrings.ts';
import { webSubscription } from '../alerts/webpush.ts';

const KEY = 'sangat-saathi:reminders-fix:v1';
const CHECK_KEY = 'sangat-saathi:reminders-fix:checked:v1';
const MIGRATED_KEY = 'sangat-saathi:reminders-fix:migrated:v1';
const OLD_KEY = 'sangat-saathi:calendar:reminders:v1';
const TEST_ID = 'rem-test';
const isWeb = () => Platform.OS === 'web';

export type Alert = { key: string; title: string; body: string; missed: boolean };
// Web only: whether the server sends this browser its reminders while the page is closed.
export type WebPush = 'on' | 'off' | 'unsupported' | 'denied' | 'failed' | 'unknown';
export type WebOffer = 'yes' | 'no' | 'failed' | 'unknown';

let list: Reminder[] = [];
let alerts: Alert[] = [];
let webPush: WebPush = 'unknown';
// Web only: whether our server sends reminders at all, asked for the note on the Calendar before notifications are allowed.
let webOffer: WebOffer = 'unknown';
let ready = false;
let loading: Promise<void> | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

const slotId = (id: string, i: number) => `rem:${id}:${i}`;

function load() {
  loading ??= AsyncStorage.getItem(KEY)
    .then((raw) => { list = cleanList(raw ? JSON.parse(raw) : []); })
    .catch(() => {})
    .then(() => { ready = true; emit(); });
  return loading;
}

const persist = () => AsyncStorage.setItem(KEY, JSON.stringify(list)).catch(() => {});

// The calendar as last seen: a reminder saved now gets its dates at once, and a day of it is named in the reader's language.
let calendarDays: CalEvent[] = [];

export const textFor = (r: Reminder, lang: Parameters<typeof reminderWords>[0] = 'en') => {
  const w = reminderWords(lang), name = titleIn(r, calendarDays, lang);
  return { title: titleOf({ ...r, title: name }, w), body: r.leadDays === 1 ? w.bodyTomorrow(name) : w.bodyToday(name) };
};

// ---- Phone: schedule ----

async function cancelSlots(id: string) {
  for (let i = 0; i < NATIVE_SLOTS; i++) await cancel(slotId(id, i));
}

export async function scheduleNative(r: Reminder, now = new Date(), lang: Parameters<typeof reminderWords>[0] = 'en') {
  await cancelSlots(r.id);
  const fires = nextFires(r, now, NATIVE_SLOTS);
  const t = textFor(r, lang);
  for (let i = 0; i < fires.length; i++) await scheduleOnce({ id: slotId(r.id, i), title: t.title, body: t.body, date: fires[i].at, url: '/calendar' });
}

let lastLang: Parameters<typeof reminderWords>[0] = 'en';
export const setReminderLang = (l: typeof lastLang) => { lastLang = l; };
export const reminderLang = () => lastLang;

// What the phone's schedule was last made for (time zone and permission, remind.ts scheduleKey).
let scheduledFor = '';

export async function rescheduleAll(now = new Date()) {
  if (isWeb()) return;
  scheduledFor = scheduleKey(now, await ensurePermission(false));
  for (const r of list) await scheduleNative(r, now, lastLang).catch(() => {});
}

// When the app comes back to the front: if notifications were allowed in the phone's settings meanwhile, or the phone
// is now in another time zone, every reminder is scheduled again (docs/CALENDAR-AUDIT.md, bug 2). Otherwise nothing.
export async function rescheduleIfChanged(now = new Date()): Promise<boolean> {
  if (isWeb()) return false;
  await load();
  if (scheduleKey(now, await ensurePermission(false)) === scheduledFor) return false;
  await rescheduleAll(now);
  return true;
}

// ---- Permission ----

export type WebPermission = 'granted' | 'denied' | 'default' | 'unsupported';
export const webPermission = (): WebPermission =>
  typeof Notification === 'undefined' ? 'unsupported' : (Notification.permission as WebPermission);

// Shows the system prompt (the screen has already explained why). Must be called from a tap.
// explain=false also skips the phone's explainer sheet, for a screen that shows the reason in place.
export async function askPermission(explain = true): Promise<Permission | 'unsupported'> {
  if (isWeb()) {
    if (typeof Notification === 'undefined') return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    if (Notification.permission === 'denied') return 'blocked';
    try { return (await Notification.requestPermission()) === 'granted' ? 'granted' : 'denied'; } catch { return 'denied'; }
  }
  return ensurePermission(true, explain);
}

export async function currentPermission(): Promise<Permission | 'unsupported' | 'default'> {
  if (isWeb()) { const p = webPermission(); return p === 'denied' ? 'blocked' : p; }
  return ensurePermission(false);
}

// ---- Changing the list ----

export type SaveResult = { ok: true; reminder: Reminder; permission: Permission | 'unsupported' } | { ok: false; error: 'title' | 'date' | 'past' | 'full' };

export async function saveDraft(d: Draft, editId?: string, now = new Date()): Promise<SaveResult> {
  await load();
  const made = build(d, now, editId ?? newId());
  if ('error' in made) return { ok: false, error: made.error };
  // "Repeat every year" on a calendar day takes every date the calendar has for it (H12); none left to ring is refused, not saved silently.
  const [filled] = refresh([made.reminder], calendarDays);
  if (!nextFires(filled, now, 1).length) return { ok: false, error: 'past' };
  if (!editId && list.length >= 50) return { ok: false, error: 'full' };
  const permission = await askPermission();
  const prev = list.find((x) => x.id === editId);
  const reminder = prev ? { ...filled, on: prev.on } : filled;
  list = editId && prev ? list.map((x) => (x.id === editId ? reminder : x)) : [...list, reminder];
  emit();
  await persist();
  // Notifications just allowed (or the zone changed): every saved reminder is scheduled, not only this one.
  if (!isWeb()) { if (!(await rescheduleIfChanged(now).catch(() => false))) await scheduleNative(reminder, now, lastLang).catch(() => {}); }
  else await syncWebPush(now);
  return { ok: true, reminder, permission };
}

export async function setOn(id: string, on: boolean) {
  await load();
  list = list.map((r) => (r.id === id ? { ...r, on } : r));
  emit();
  await persist();
  const r = list.find((x) => x.id === id);
  if (r && !isWeb()) await scheduleNative(r, new Date(), lastLang).catch(() => {});
  if (isWeb()) await syncWebPush();
}

export async function remove(id: string) {
  await load();
  list = list.filter((r) => r.id !== id);
  emit();
  await persist();
  if (!isWeb()) await cancelSlots(id);
  else await syncWebPush();
}

export function dismissAlert(key: string) { alerts = alerts.filter((a) => a.key !== key); emit(); }

// ---- Keeping up with the calendar ----

// Takes the dashboard's current dates and names; reschedules when anything changed.
export async function syncWithEvents(events: CalEvent[]) {
  calendarDays = events;
  await load();
  const next = refresh(list, events);
  if (JSON.stringify(next) !== JSON.stringify(list)) { list = next; emit(); await persist(); }
  await rescheduleAll();
  if (isWeb()) await syncWebPush(); // at every app start: the server's list follows this page's reminders
}

// One time: reminders made with the old switch (8 AM the day before, every year) become reminders in the new list.
export async function migrateOld(events: CalEvent[]) {
  await load();
  try {
    if (await AsyncStorage.getItem(MIGRATED_KEY)) return;
    const raw = await AsyncStorage.getItem(OLD_KEY);
    const ids: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(ids) && ids.length && events.length) {
      const byId = new Map(events.map((e) => [e.id, e]));
      for (const id of ids) {
        const e = typeof id === 'string' ? byId.get(id) : undefined;
        if (!e || list.some((r) => r.eventId === e.id)) continue;
        // The old switch's rule (8 AM the day before), with a one-off event's own year (draftForEvent).
        const made = build(draftForEvent(e), new Date());
        if ('reminder' in made) list = [...list, made.reminder];
        await cancel(reminderId(e.id));
      }
      emit(); await persist();
    }
    if (events.length || !Array.isArray(ids) || !ids.length) await AsyncStorage.setItem(MIGRATED_KEY, '1');
  } catch {}
}

// ---- Web: the page's own clock ----

const pushAlert = (a: Alert) => { if (!alerts.some((x) => x.key === a.key)) { alerts = [a, ...alerts].slice(0, 20); emit(); } };

async function webTick(now = new Date()) {
  const from = new Date(Number(await AsyncStorage.getItem(CHECK_KEY).catch(() => null)) || now.getTime());
  await AsyncStorage.setItem(CHECK_KEY, String(now.getTime())).catch(() => {});
  const oldest = new Date(now.getTime() - WEB_MISSED_DAYS * 86400000);
  const since = from < oldest ? oldest : from;
  for (const r of list) {
    const fires: Fire[] = firesBetween(r, since, now, 5);
    for (const f of fires) {
      const t = textFor(r, lastLang);
      const key = `${r.id}:${f.at.getTime()}`;
      // Came due while the page was closed. A tab in the background has its clock slowed (about once a minute in
      // Chrome), so a reminder up to WEB_LATE_MS late still shows as a notification; the server's push has the same tag.
      const late = now.getTime() - f.at.getTime() > WEB_LATE_MS;
      pushAlert({ key, title: t.title, body: t.body, missed: late });
      if (!late) await showWeb(t.title, t.body, key);
    }
  }
}

// ---- Web: reminders from the server while the page is closed ----

export const WEB_LATE_MS = 15 * 60000;
const PUSH_DAYS = 399; // how far ahead the server is given times (it keeps 400 days); the page sends them again at each start
const PUSH_MAX = 200;
const pushTag = (r: Reminder, f: Fire) => `${r.id}:${f.at.getTime()}`;

// What the server is given: every coming time of every reminder that is on, soonest first.
export function pushFires(rs: Reminder[], now: Date, lang: Parameters<typeof reminderWords>[0] = 'en') {
  const until = new Date(now.getTime() + PUSH_DAYS * 86400000);
  const out: { at: number; title: string; body: string; tag: string }[] = [];
  for (const r of rs) {
    if (!r.on) continue;
    const t = textFor(r, lang);
    for (const f of firesBetween(r, now, until, 20)) out.push({ at: f.at.getTime(), title: t.title, body: t.body, tag: pushTag(r, f) });
  }
  return out.sort((a, b) => a.at - b.at).slice(0, PUSH_MAX);
}

const setWebPush = (v: WebPush) => { if (webPush !== v) { webPush = v; emit(); } };

// The server's key, or null when it sends no reminders or did not answer (webOffer says which).
async function askOffer(url: string): Promise<{ vapidKey: string } | null> {
  const r = await fetch(`${url}/api/reminders/push`).catch(() => null);
  const info = r && r.ok ? await r.json().catch(() => null) : null;
  const next: WebOffer = info?.vapidKey ? 'yes' : !r || r.status >= 500 ? 'failed' : 'no';
  if (next !== webOffer) { webOffer = next; emit(); }
  return next === 'yes' ? info : null;
}

// Sends this browser's push subscription and its reminders' coming times to the server (nothing to send: the server
// forgets this browser). Needs notifications allowed; it never asks for them itself.
let syncing: Promise<WebPush> | null = null;
type PushFire = { at: number; title: string; body: string; tag: string };
// The test reminder waiting to be sent: added to every sync until its time has passed, so a change made meanwhile
// does not drop it from the server's list.
let pendingTest: PushFire | null = null;
export function syncWebPush(now = new Date(), extra?: PushFire): Promise<WebPush> {
  if (extra) pendingTest = extra;
  if (!isWeb()) return Promise.resolve('off');
  const run = async (): Promise<WebPush> => {
    await load();
    const API_URL = apiUrl();
    if (!API_URL || typeof navigator === 'undefined' || !('serviceWorker' in navigator) || typeof window === 'undefined' || !('PushManager' in window) || typeof Notification === 'undefined') return 'unsupported';
    if (Notification.permission !== 'granted') return 'denied';
    try {
      const info = await askOffer(API_URL);
      if (!info) return webOffer === 'failed' ? 'failed' : 'unsupported';
      if (pendingTest && pendingTest.at <= Date.now()) pendingTest = null;
      const fires = pendingTest ? [pendingTest, ...pushFires(list, now, lastLang)].slice(0, PUSH_MAX) : pushFires(list, now, lastLang);
      const sub = await webSubscription(info.vapidKey, fires.length > 0); // the one push address of this website (src/alerts/webpush.ts)
      if (!sub) return 'off';
      const json = sub.toJSON();
      const r = await fetch(`${API_URL}/api/reminders/push`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subscription: { endpoint: json.endpoint, keys: json.keys }, fires }) });
      if (!r.ok) return 'failed';
      return fires.length ? 'on' : 'off';
    } catch { return 'failed'; }
  };
  // One at a time; a change made while one runs is sent right after it.
  const next = (syncing ?? Promise.resolve('unknown' as WebPush)).then(run, run).then((v) => { setWebPush(v); return v; });
  syncing = next;
  return next;
}
export const currentWebPush = () => webPush;
/** For the note on the Calendar while notifications are not allowed yet: does the server send reminders? Asked once. */
export function lookForWebPush() {
  const url = apiUrl();
  if (!isWeb() || webOffer !== 'unknown') return;
  if (url) askOffer(url); else { webOffer = 'no'; emit(); }
}

let timer: ReturnType<typeof setInterval> | null = null;
export function startWebClock() {
  if (!isWeb() || timer) return () => {};
  load().then(() => webTick());
  timer = setInterval(() => { webTick(); }, WEB_TICK_MS);
  return () => { if (timer) clearInterval(timer); timer = null; };
}

// ---- Test reminder ----

export const TEST_SECONDS = 60;

// "Send me a test reminder in 1 minute". On a phone the system delivers it, even with the app closed. On the web the page
// must stay open (it says so).
export async function sendTestIn1Minute(): Promise<Permission | 'unsupported'> {
  const p = await askPermission();
  const w = reminderWords(lastLang);
  if (p !== 'granted' && !(isWeb() && p === 'unsupported')) return p;
  if (isWeb()) {
    const at = Date.now() + TEST_SECONDS * 1000;
    setTimeout(() => { pushAlert({ key: `test:${at}`, title: w.testTitle, body: w.testBody, missed: false }); showWeb(w.testTitle, w.testBody, 'rem-test'); }, TEST_SECONDS * 1000);
    // The server sends it too, so the test also arrives with this page closed (the same tag: it shows once).
    if (p === 'granted') await syncWebPush(new Date(), { at, title: w.testTitle, body: w.testBody, tag: 'rem-test' });
    return p;
  }
  await rescheduleIfChanged().catch(() => false); // allowed just now: the saved reminders are scheduled as well
  await cancel(TEST_ID);
  await Notifications.scheduleNotificationAsync({
    identifier: TEST_ID,
    content: { title: w.testTitle, body: w.testBody, data: { kind: 'sangat-saathi-reminder', url: '/calendar' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: TEST_SECONDS, channelId: CHANNEL_ID },
  });
  return p;
}

// ---- Hook ----

export function useReminderList() {
  const [, bump] = useState(0);
  useEffect(() => {
    const f = () => bump((n) => n + 1);
    subs.add(f);
    load();
    return () => { subs.delete(f); };
  }, []);
  const save = useCallback((d: Draft, editId?: string) => saveDraft(d, editId), []);
  return { list, alerts, ready, save, setOn, remove, dismissAlert, webPush, webOffer };
}
