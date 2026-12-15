// Calendar reminders (feat_reminders_fix): saving, scheduling and the web page's own clock.
// Phones: local scheduled notifications (expo-notifications). The next NATIVE_SLOTS firings of each reminder are scheduled, so a
// yearly reminder survives a year without opening the app; they are scheduled again every time the app starts or a reminder changes.
// Web: the Notification API while the page is open (a timer inside the page) and an in-page list. A web page cannot be woken
// while it is closed, so nothing here pretends it can; reminders that came due while the page was closed are listed as missed.
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CHANNEL_ID, cancel, ensurePermission, scheduleOnce, type Permission } from '@/notifications';
import { type CalEvent, reminderId } from './logic.ts';
import { type Draft, type Fire, type Reminder, NATIVE_SLOTS, WEB_MISSED_DAYS, WEB_TICK_MS, build, cleanList, firesBetween, newId, refresh, title as titleOf } from './remind.ts';
import { reminderWords } from './remindStrings.ts';

const KEY = 'sangat-saathi:reminders-fix:v1';
const CHECK_KEY = 'sangat-saathi:reminders-fix:checked:v1';
const MIGRATED_KEY = 'sangat-saathi:reminders-fix:migrated:v1';
const OLD_KEY = 'sangat-saathi:calendar:reminders:v1';
const TEST_ID = 'rem-test';
const isWeb = () => Platform.OS === 'web';

export type Alert = { key: string; title: string; body: string; missed: boolean };

let list: Reminder[] = [];
let alerts: Alert[] = [];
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

export const textFor = (r: Reminder, lang: Parameters<typeof reminderWords>[0] = 'en', date?: Date) => {
  const w = reminderWords(lang);
  return { title: titleOf(r, w), body: r.leadDays === 1 ? w.bodyTomorrow(r.title) : w.bodyToday(r.title) };
};

// ---- Phone: schedule ----

async function cancelSlots(id: string) {
  for (let i = 0; i < NATIVE_SLOTS; i++) await cancel(slotId(id, i));
}

export async function scheduleNative(r: Reminder, now = new Date(), lang: Parameters<typeof reminderWords>[0] = 'en') {
  await cancelSlots(r.id);
  const fires = firesBetween(r, now, new Date(now.getFullYear() + 12, 11, 31), NATIVE_SLOTS);
  const t = textFor(r, lang);
  for (let i = 0; i < fires.length; i++) await scheduleOnce({ id: slotId(r.id, i), title: t.title, body: t.body, date: fires[i].at, url: '/calendar' });
}

let lastLang: Parameters<typeof reminderWords>[0] = 'en';
export const setReminderLang = (l: typeof lastLang) => { lastLang = l; };

export async function rescheduleAll(now = new Date()) {
  if (isWeb()) return;
  for (const r of list) await scheduleNative(r, now, lastLang).catch(() => {});
}

// ---- Permission ----

export type WebPermission = 'granted' | 'denied' | 'default' | 'unsupported';
export const webPermission = (): WebPermission =>
  typeof Notification === 'undefined' ? 'unsupported' : (Notification.permission as WebPermission);

// Shows the system prompt (the screen has already explained why). Must be called from a tap.
export async function askPermission(): Promise<Permission | 'unsupported'> {
  if (isWeb()) {
    if (typeof Notification === 'undefined') return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    if (Notification.permission === 'denied') return 'blocked';
    try { return (await Notification.requestPermission()) === 'granted' ? 'granted' : 'denied'; } catch { return 'denied'; }
  }
  return ensurePermission(true);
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
  if (!editId && list.length >= 50) return { ok: false, error: 'full' };
  const permission = await askPermission();
  const prev = list.find((x) => x.id === editId);
  const reminder = prev ? { ...made.reminder, on: prev.on } : made.reminder;
  list = editId && prev ? list.map((x) => (x.id === editId ? reminder : x)) : [...list, reminder];
  emit();
  await persist();
  if (!isWeb()) await scheduleNative(reminder, now, lastLang).catch(() => {});
  return { ok: true, reminder, permission };
}

export async function setOn(id: string, on: boolean) {
  await load();
  list = list.map((r) => (r.id === id ? { ...r, on } : r));
  emit();
  await persist();
  const r = list.find((x) => x.id === id);
  if (r && !isWeb()) await scheduleNative(r, new Date(), lastLang).catch(() => {});
}

export async function remove(id: string) {
  await load();
  list = list.filter((r) => r.id !== id);
  emit();
  await persist();
  if (!isWeb()) await cancelSlots(id);
}

export function dismissAlert(key: string) { alerts = alerts.filter((a) => a.key !== key); emit(); }

// ---- Keeping up with the calendar ----

// Takes the dashboard's current dates and names; reschedules when anything changed.
export async function syncWithEvents(events: CalEvent[]) {
  await load();
  const next = refresh(list, events);
  if (JSON.stringify(next) !== JSON.stringify(list)) { list = next; emit(); await persist(); }
  await rescheduleAll();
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
        const made = build({ eventId: e.id, title: e.title, date: `${String(e.month).padStart(2, '0')}-${String(e.day).padStart(2, '0')}`, yearly: e.year === null, hour: 8, minute: 0, leadDays: 1 }, new Date());
        if ('reminder' in made) list = [...list, made.reminder];
        await cancel(reminderId(e.id));
      }
      emit(); await persist();
    }
    if (events.length || !Array.isArray(ids) || !ids.length) await AsyncStorage.setItem(MIGRATED_KEY, '1');
  } catch {}
}

// ---- Web: the page's own clock ----

async function showWeb(title: string, body: string, tag: string) {
  if (webPermission() !== 'granted') return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration?.();
    if (reg) await reg.showNotification(title, { body, tag });
    else new Notification(title, { body, tag });
  } catch {}
}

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
      const late = now.getTime() - f.at.getTime() > WEB_TICK_MS * 4; // came due while the page was closed
      pushAlert({ key, title: t.title, body: t.body, missed: late });
      if (!late) await showWeb(t.title, t.body, key);
    }
  }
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
    return p;
  }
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
  return { list, alerts, ready, save, setOn, remove, dismissAlert };
}
