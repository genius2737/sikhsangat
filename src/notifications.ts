// Local reminders. (News and Hukamnama alerts are pushed by the server; see src/alerts/store.ts. Their taps are handled here too.)
// Owns its own saved prefs so reminders can be rescheduled at app start without the store.
import * as Notifications from '@/phoneNotifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { alertLink } from '@/news/logic';
import { alertPath } from '@/alerts/logic';
import { openLink } from '@/links/open';
import { explainFirst } from '@/onboarding/explain';
import { chromeText, loadWords } from '@/words/words';
import type { Lang } from '@/onboarding/logic';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
});

export const CHANNEL_ID = 'reminders';
const KEY = 'sangat-saathi:reminders:v1';
const LANG_KEY = 'sangat-saathi:reminders-lang:v1'; // the language they are written in: read at app start, before the app has its own
const OFF_KEY = 'sangat-saathi:reminders-off:v1'; // reminders that were on and had to be switched off
const HUKAM_ID = 'hukam-reminder'; // same id as the first version, so old schedules are replaced
const AMRIT_ID = 'amrit-vela-reminder';
const NITNEM_ID = 'nitnem-reminder'; // feat_reminders_fix
const TEST_ID = 'test-reminder';
export const KIND = 'sangat-saathi-reminder';

export const DEFAULT_AMRIT_MESSAGE = 'A gentle reminder for Amrit Vela. Take a quiet moment for Naam Simran.';
export const MESSAGE_MAX = 120;

export type DailyReminder = { enabled: boolean; hour: number; minute: number };
export type Reminders = { hukam: DailyReminder; amrit: DailyReminder & { message: string }; nitnem: DailyReminder };

export const DEFAULT_REMINDERS: Reminders = {
  hukam: { enabled: false, hour: 6, minute: 0 },
  amrit: { enabled: false, hour: 4, minute: 0, message: '' },
  nitnem: { enabled: false, hour: 7, minute: 0 },
};

// Where a tap goes. Only these routes are allowed.
const ROUTES = ['/hukamnama', '/nitnem', '/calendar', '/affirmations', '/alarm', '/daily-quote', '/harmonium', '/rakhya'] as const;
type Route = (typeof ROUTES)[number];

const clampInt = (v: unknown, min: number, max: number, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;

export const cleanMessage = (s: unknown) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, MESSAGE_MAX) : '');

function cleanDaily(v: any, d: DailyReminder): DailyReminder {
  return { enabled: v?.enabled === true, hour: clampInt(v?.hour, 0, 23, d.hour), minute: clampInt(v?.minute, 0, 59, d.minute) };
}

function cleanReminders(v: any, fallback: Reminders = DEFAULT_REMINDERS): Reminders {
  return {
    hukam: cleanDaily(v?.hukam, fallback.hukam),
    amrit: { ...cleanDaily(v?.amrit, fallback.amrit), message: cleanMessage(v?.amrit?.message) },
    nitnem: cleanDaily(v?.nitnem, fallback.nitnem),
  };
}

export const formatTime = (hour: number, minute: number) => `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

// ---- Storage ----

// `fallback` seeds the first load (e.g. the old hukamReminder values from the store).
export async function loadReminders(fallback?: Partial<Reminders>): Promise<Reminders> {
  const base = cleanReminders({ ...DEFAULT_REMINDERS, ...fallback });
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? cleanReminders(JSON.parse(raw), base) : base;
  } catch {
    return base;
  }
}

export async function saveReminders(r: Reminders) {
  await AsyncStorage.setItem(KEY, JSON.stringify(cleanReminders(r))).catch(() => {});
}

// ---- Language ----

// The words follow the app language (useChromeLang), kept here so a reminder set at app start is right too.
async function remindersLang(): Promise<Lang> {
  const l = await AsyncStorage.getItem(LANG_KEY).catch(() => null);
  const lang = l === 'pa' || l === 'hi' ? l : 'en';
  await loadWords(lang).catch(() => {}); // chromeText below answers in English without them (only on the website, offline)
  return lang;
}

// Called when the app language is known or changes (src/calendar/ReminderEngine.tsx): the reminders are written again in it.
export async function setDailyLang(lang: Lang) {
  if (lang === (await remindersLang())) return;
  await AsyncStorage.setItem(LANG_KEY, lang).catch(() => {});
  await applyReminders(await loadReminders(), false).catch(() => {});
}

// ---- Reminders that switched themselves off ----

export type DailyKey = keyof Reminders;
const DAILY = ['hukam', 'amrit', 'nitnem'] as const;

// The daily reminders the app had to switch off, because the phone or browser no longer allows its notifications.
export async function loadTurnedOff(): Promise<DailyKey[]> {
  try {
    const v = JSON.parse((await AsyncStorage.getItem(OFF_KEY)) ?? '[]');
    return DAILY.filter((k) => Array.isArray(v) && v.includes(k));
  } catch { return []; }
}
const saveTurnedOff = (keys: DailyKey[]) => AsyncStorage.setItem(OFF_KEY, JSON.stringify(keys)).catch(() => {});
export const forgetTurnedOff = () => saveTurnedOff([]);

// Called when the daily Hukamnama reminder at a fixed time is on: the alert "when today's Hukamnama comes"
// (src/alerts/store.ts) then goes off, so nobody is told twice of one Hukamnama.
let hukamTimeOn: (() => void) | null = null;
export const watchHukamTime = (f: () => void) => { hukamTimeOn = f; };

// ---- Permission ----

export type Permission = 'granted' | 'denied' | 'blocked';

async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  const lang = await remindersLang();
  // Android 13+ only shows the permission prompt once a channel exists.
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: chromeText(lang, 'Reminders'),
    description: chromeText(lang, 'Calendar reminders, and the daily Hukamnama, Amrit Vela and Nitnem reminders'),
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

const isGranted = (p: Notifications.NotificationPermissionsStatus) =>
  p.granted || p.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL || p.ios?.status === Notifications.IosAuthorizationStatus.EPHEMERAL;

// ask=false only checks (used at app start, never shows a prompt).
// 'blocked' means the system will not ask again; the person has to use system settings.
// Throws when the phone gives no answer, which is not the same as a no.
export async function askForPermission(ask: boolean, explain = true): Promise<Permission> {
  await ensureChannel();
  let p = await Notifications.getPermissionsAsync();
  if (isGranted(p)) return 'granted';
  if (!ask || !p.canAskAgain) return p.canAskAgain ? 'denied' : 'blocked';
  // The short explainer first (feat_onboarding), unless the screen has just said why itself.
  if (explain && !(await explainFirst('notifications'))) return 'denied';
  p = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
  if (isGranted(p)) return 'granted';
  return p.canAskAgain ? 'denied' : 'blocked';
}
export const ensurePermission = (ask = true, explain = true): Promise<Permission> => askForPermission(ask, explain).catch(() => 'denied' as Permission);

// On the web there is no phone setting to point to, and a web page cannot send a reminder while it is closed.
export const permissionHelp = () =>
  Platform.OS === 'web'
    ? 'Reminders need the Sangat Saathi app on your phone. A web page cannot send reminders while it is closed.'
    : Platform.OS === 'ios'
    ? 'To get reminders, open Settings, tap Notifications, choose Sangat Saathi and turn on Allow Notifications.'
    : 'To get reminders, open Settings, tap Apps, choose Sangat Saathi, tap Notifications and turn them on.';


// ---- Shared helpers (also used by the Calendar branch) ----

// Serialise all schedule changes so quick taps can't create duplicates.
let queue: Promise<unknown> = Promise.resolve();
export function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}

export async function cancel(id: string) {
  await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
}

export type OnceInput = { id: string; title: string; body: string; date: Date; url?: Route; ask?: boolean };

// Schedules one notification at `date`, replacing any earlier one with the same id.
// Returns false if the date has passed or permission is missing.
export function scheduleOnce({ id, title, body, date, url = '/hukamnama', ask = false }: OnceInput): Promise<boolean> {
  return serial(async () => {
    await cancel(id);
    if (!(date instanceof Date) || date.getTime() <= Date.now()) return false;
    if ((await ensurePermission(ask)) !== 'granted') return false;
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: { title, body, data: { kind: KIND, url } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL_ID },
    });
    return true;
  });
}

// ---- Daily reminders ----

async function cancelDaily() {
  await cancel(HUKAM_ID);
  await cancel(AMRIT_ID);
  await cancel(NITNEM_ID);
}

async function scheduleDaily(id: string, r: DailyReminder, title: string, body: string, url: Route) {
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title, body, data: { kind: KIND, url } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: r.hour, minute: r.minute, channelId: CHANNEL_ID },
  });
}

// One extra daily reminder owned by a feature (Subliminal Affirmation). Off cancels it. Returns the permission state.
export function setFeatureDaily(id: string, r: DailyReminder, title: string, body: string, url: Route, ask = true): Promise<Permission> {
  return serial(async () => {
    await cancel(id);
    if (!r.enabled) return 'granted' as Permission;
    const permission = await ensurePermission(ask);
    if (permission === 'granted') await scheduleDaily(id, cleanDaily(r, r), title, body, url);
    return permission;
  });
}

// A reminder of one shabad (Sankat Mochan Shabad): every day, or only on the weekdays its reading asks for (1 = Sunday ... 7 =
// Saturday). The tap opens that shabad. Off cancels all of it.
export function setShabadReminder(id: string, r: DailyReminder & { days: number[] }, title: string, body: string, shabad: string, ask = true): Promise<Permission> {
  return serial(async () => {
    const own = `shabad-${id}`;
    await cancel(own);
    for (let d = 1; d <= 7; d++) await cancel(`${own}-${d}`);
    if (!r.enabled) return 'granted' as Permission;
    const permission = await ensurePermission(ask);
    if (permission !== 'granted') return permission;
    const { hour, minute } = cleanDaily(r, r);
    const content = { title, body, data: { kind: KIND, url: '/rakhya', shabad } };
    const days = [...new Set(r.days)].filter((d) => Number.isInteger(d) && d >= 1 && d <= 7);
    if (!days.length || days.length === 7) {
      await Notifications.scheduleNotificationAsync({ identifier: own, content, trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL_ID } });
    } else {
      for (const d of days) {
        await Notifications.scheduleNotificationAsync({ identifier: `${own}-${d}`, content, trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: d, hour, minute, channelId: CHANNEL_ID } });
      }
    }
    return permission;
  });
}

// ---- Web: daily reminders while the page is open ----
// A browser has no scheduler and there is no push server, so the open tab looks at the clock and shows what came due.

export const WEB_TICK_MS = 30 * 1000;
const WEB_LATE_MS = 10 * 60 * 1000; // a tab that slept longer than this stays quiet rather than remind late

// What a daily reminder says, in the app language. The person's own Amrit Vela message stays as they wrote it.
function dailyContent(key: DailyKey, r: Reminders, lang: Lang): { id: string; title: string; body: string; url: Route } {
  const w = (en: string) => chromeText(lang, en);
  if (key === 'hukam') return { id: HUKAM_ID, title: w('Daily Hukamnama'), body: w("Today's Hukamnama is ready to read."), url: '/hukamnama' };
  if (key === 'amrit') return { id: AMRIT_ID, title: w('Amrit Vela'), body: r.amrit.message || w(DEFAULT_AMRIT_MESSAGE), url: '/nitnem' };
  return { id: NITNEM_ID, title: w('Nitnem'), body: w('Time for your daily Nitnem.'), url: '/nitnem' };
}

// The reminders whose time falls after `from` and up to `to`.
export function dueDaily(r: Reminders, from: Date, to: Date, lang: Lang = 'en') {
  const since = Math.max(from.getTime(), to.getTime() - WEB_LATE_MS);
  return DAILY.filter((key) => r[key].enabled && [0, -1].some((back) => {
    const at = new Date(to.getFullYear(), to.getMonth(), to.getDate() + back, r[key].hour, r[key].minute).getTime();
    return at > since && at <= to.getTime();
  })).map((key) => dailyContent(key, r, lang));
}

export async function showWeb(title: string, body: string, tag: string) {
  if (globalThis.Notification?.permission !== 'granted') return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration?.();
    if (reg) await reg.showNotification(title, { body, tag });
    else new Notification(title, { body, tag });
  } catch {}
}

let webClock: ReturnType<typeof setInterval> | null = null;
function startDailyWebClock() {
  if (webClock) return;
  let last = new Date();
  webClock = setInterval(async () => {
    const from = last;
    last = new Date();
    for (const n of dueDaily(await loadReminders(), from, last, await remindersLang())) await showWeb(n.title, n.body, n.id);
  }, WEB_TICK_MS);
}

// Cancels and re-creates the daily reminders from `r`.
// Without permission they are switched off and saved that way, and the ones that were on before are kept in a list, so Settings
// can say which stopped and why. When the phone gives no answer about permission nothing is switched off.
export function applyReminders(r: Reminders, ask = false): Promise<{ reminders: Reminders; permission: Permission }> {
  return serial(async () => {
    const clean = cleanReminders(r);
    const web = Platform.OS === 'web'; // nothing to schedule there: the page's clock reads what is saved
    const wanted = DAILY.filter((k) => clean[k].enabled);
    let permission: Permission = 'granted';
    if (wanted.length) {
      try { permission = await askForPermission(ask); }
      catch {
        permission = 'denied';
        if (!ask) {
          await saveReminders(clean);
          return { reminders: clean, permission };
        }
      }
    }
    if (!web) await cancelDaily();
    if (permission !== 'granted') {
      const before = await loadReminders();
      const lost = wanted.filter((k) => before[k].enabled);
      if (lost.length) {
        const known = await loadTurnedOff();
        await saveTurnedOff(DAILY.filter((k) => known.includes(k) || lost.includes(k)));
      }
      const off = { hukam: { ...clean.hukam, enabled: false }, amrit: { ...clean.amrit, enabled: false }, nitnem: { ...clean.nitnem, enabled: false } };
      await saveReminders(off);
      return { reminders: off, permission };
    }
    const lang = await remindersLang();
    for (const key of web ? [] : wanted) {
      const c = dailyContent(key, clean, lang);
      await scheduleDaily(c.id, clean[key], c.title, c.body, c.url);
    }
    await saveReminders(clean);
    if (clean.hukam.enabled) hukamTimeOn?.();
    const known = await loadTurnedOff();
    if (known.some((k) => wanted.includes(k))) await saveTurnedOff(known.filter((k) => !wanted.includes(k))); // on again
    return { reminders: clean, permission };
  });
}

// Call once at app start: reschedules from saved prefs, never prompts.
export async function syncRemindersOnStart() {
  if (Platform.OS === 'web') startDailyWebClock();
  try {
    await applyReminders(await loadReminders(), false);
  } catch {}
}

export async function sendTestNotification(): Promise<Permission> {
  const permission = await ensurePermission(true);
  if (permission !== 'granted') return permission;
  const body = chromeText(await remindersLang(), 'This is a test. Your reminders will look like this.');
  if (Platform.OS === 'web') {
    setTimeout(() => showWeb('Sangat Saathi', body, TEST_ID), 5000);
    return 'granted';
  }
  await serial(async () => {
    await cancel(TEST_ID);
    await Notifications.scheduleNotificationAsync({
      identifier: TEST_ID,
      content: { title: 'Sangat Saathi', body, data: { kind: KIND, url: '/hukamnama' } },
      // A few seconds' delay so it can be seen with the app closed or the phone locked.
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: CHANNEL_ID },
    });
  });
  return 'granted';
}

// Kept for older callers. Prefer applyReminders.
export async function setHukamReminder(enabled: boolean, hour: number, minute: number): Promise<boolean> {
  const r = await loadReminders();
  const { permission } = await applyReminders({ ...r, hukam: { enabled, hour, minute } }, true);
  return !enabled || permission === 'granted';
}

// ---- Settings hook ----

export function useReminders(fallback?: Partial<Reminders>) {
  const [reminders, setReminders] = useState<Reminders | null>(null);
  const [turnedOff, setTurnedOff] = useState<DailyKey[]>([]); // switched off by the phone's or browser's settings, not by the person
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<Reminders | null>(null);
  const fallbackRef = useRef(fallback);

  useEffect(() => {
    let alive = true;
    loadReminders(fallbackRef.current).then((r) => alive && setReminders(r));
    loadTurnedOff().then((k) => alive && setTurnedOff(k));
    return () => {
      alive = false;
      if (timer.current) clearTimeout(timer.current);
      // Leaving the screen mid-edit still applies the last change.
      if (pending.current) applyReminders(pending.current, false).catch(() => {});
    };
  }, []);

  // Switching on asks for permission now. Time and message changes reschedule after a short pause.
  const update = useCallback(
    async (next: Reminders, opts: { ask?: boolean; debounce?: boolean } = {}): Promise<Permission> => {
      setReminders(next);
      if (timer.current) clearTimeout(timer.current);
      pending.current = null;
      if (opts.debounce) {
        pending.current = next;
        await saveReminders(next);
        timer.current = setTimeout(() => {
          pending.current = null;
          applyReminders(next, false).then(async (res) => { setReminders(res.reminders); setTurnedOff(await loadTurnedOff()); }).catch(() => {});
        }, 600);
        return 'granted';
      }
      const res = await applyReminders(next, opts.ask ?? false);
      setReminders(res.reminders);
      setTurnedOff(await loadTurnedOff());
      return res.permission;
    },
    [],
  );

  const leaveOff = useCallback(() => { setTurnedOff([]); forgetTurnedOff(); }, []);

  return { reminders, update, turnedOff, leaveOff };
}

// ---- Taps ----

let lastHandled: string | null = null;

// Opens the screen a reminder points to (Hukamnama by default).
export function handleNotificationResponse(response: Notifications.NotificationResponse | null | undefined) {
  if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
  const { request, date } = response.notification;
  const data = request.content.data as { kind?: string; url?: string } | undefined;
  const key = `${request.identifier}:${date}`;
  if (key === lastHandled) return; // cold start delivers the same tap twice (news alerts included)
  const newsUrl = alertLink(data); // a News alert about one story: the paper's page in the in-app viewer
  if (newsUrl) { lastHandled = key; openLink(newsUrl); return; }
  const path = alertPath(data); // several stories (News), the owner's own item, or today's Hukamnama
  if (path) { lastHandled = key; setTimeout(() => { try { router.push(path as never); } catch {} }, 0); return; }
  if (data?.kind !== KIND) return;
  lastHandled = key;
  const url: Route = ROUTES.includes(data.url as Route) ? (data.url as Route) : '/hukamnama';
  // Let the navigator finish mounting before pushing.
  // The Gurbani alarm (feat_kirtan_alarm) also says which kirtan to start.
  const track = typeof (data as any).track === 'string' ? (data as any).track.slice(0, 200) : '';
  const shabad = /^[pjgmdr]\d{1,3}$/.test(String((data as any).shabad || '')) ? String((data as any).shabad) : ''; // one shabad's own reminder
  setTimeout(() => {
    try {
      if (url === '/alarm') router.push({ pathname: '/alarm', params: { key: track } });
      else if (url === '/rakhya' && shabad) router.push({ pathname: '/rakhya/shabad', params: { id: shabad } });
      else router.push(url);
    } catch {}
  }, 0);
}

// Convenience for app/_layout.tsx: handles a cold-start tap and later taps. Returns an unsubscribe function.
export function listenForNotificationTaps() {
  if (typeof document !== 'undefined') return () => {}; // web has no push notifications
  handleNotificationResponse(Notifications.getLastNotificationResponse());
  const sub = Notifications.addNotificationResponseReceivedListener(handleNotificationResponse);
  return () => sub.remove();
}
