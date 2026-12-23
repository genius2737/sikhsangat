// Local reminders. (News alerts, feat_news_alerts, are pushed by the server; see src/news/push.ts. Their taps are handled here too.)
// Owns its own saved prefs so reminders can be rescheduled at app start without the store.
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { alertLink } from '@/news/logic';
import { openLink } from '@/links/open';
import { explainFirst } from '@/onboarding/explain';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
});

export const CHANNEL_ID = 'reminders';
const KEY = 'sangat-saathi:reminders:v1';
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
const ROUTES = ['/hukamnama', '/nitnem', '/calendar', '/affirmations', '/alarm', '/daily-quote', '/harmonium'] as const;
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

// ---- Permission ----

export type Permission = 'granted' | 'denied' | 'blocked';

async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  // Android 13+ only shows the permission prompt once a channel exists.
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Reminders',
    description: 'Calendar reminders, and the daily Hukamnama, Amrit Vela and Nitnem reminders',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

const isGranted = (p: Notifications.NotificationPermissionsStatus) =>
  p.granted || p.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL || p.ios?.status === Notifications.IosAuthorizationStatus.EPHEMERAL;

// ask=false only checks (used at app start, never shows a prompt).
// 'blocked' means the system will not ask again; the person has to use system settings.
export async function ensurePermission(ask = true, explain = true): Promise<Permission> {
  try {
    await ensureChannel();
    let p = await Notifications.getPermissionsAsync();
    if (isGranted(p)) return 'granted';
    if (!ask || !p.canAskAgain) return p.canAskAgain ? 'denied' : 'blocked';
    // The short explainer first (feat_onboarding), unless the screen has just said why itself.
    if (explain && !(await explainFirst('notifications'))) return 'denied';
    p = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
    if (isGranted(p)) return 'granted';
    return p.canAskAgain ? 'denied' : 'blocked';
  } catch {
    return 'denied';
  }
}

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

// ---- Web: daily reminders while the page is open ----
// A browser has no scheduler and there is no push server, so the open tab looks at the clock and shows what came due.

export const WEB_TICK_MS = 30 * 1000;
const WEB_LATE_MS = 10 * 60 * 1000; // a tab that slept longer than this stays quiet rather than remind late
const DAILY = ['hukam', 'amrit', 'nitnem'] as const;

function dailyContent(key: keyof Reminders, r: Reminders): { id: string; title: string; body: string; url: Route } {
  if (key === 'hukam') return { id: HUKAM_ID, title: 'Daily Hukamnama', body: "Today's Hukamnama is ready to read.", url: '/hukamnama' };
  if (key === 'amrit') return { id: AMRIT_ID, title: 'Amrit Vela', body: r.amrit.message || DEFAULT_AMRIT_MESSAGE, url: '/nitnem' };
  return { id: NITNEM_ID, title: 'Nitnem', body: 'Time for your daily Nitnem.', url: '/nitnem' };
}

// The reminders whose time falls after `from` and up to `to`.
export function dueDaily(r: Reminders, from: Date, to: Date) {
  const since = Math.max(from.getTime(), to.getTime() - WEB_LATE_MS);
  return DAILY.filter((key) => r[key].enabled && [0, -1].some((back) => {
    const at = new Date(to.getFullYear(), to.getMonth(), to.getDate() + back, r[key].hour, r[key].minute).getTime();
    return at > since && at <= to.getTime();
  })).map((key) => dailyContent(key, r));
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
    for (const n of dueDaily(await loadReminders(), from, last)) await showWeb(n.title, n.body, n.id);
  }, WEB_TICK_MS);
}

// Cancels and re-creates both daily reminders from `r`.
// If permission is missing, both are switched off and saved that way.
export function applyReminders(r: Reminders, ask = false): Promise<{ reminders: Reminders; permission: Permission }> {
  return serial(async () => {
    const clean = cleanReminders(r);
    const web = Platform.OS === 'web'; // nothing to schedule there: the page's clock reads what is saved
    if (!web) await cancelDaily();
    if (!clean.hukam.enabled && !clean.amrit.enabled && !clean.nitnem.enabled) {
      await saveReminders(clean);
      return { reminders: clean, permission: 'granted' as Permission };
    }
    const permission = await ensurePermission(ask);
    if (permission !== 'granted') {
      const off = { hukam: { ...clean.hukam, enabled: false }, amrit: { ...clean.amrit, enabled: false }, nitnem: { ...clean.nitnem, enabled: false } };
      await saveReminders(off);
      return { reminders: off, permission };
    }
    for (const key of web ? [] : DAILY) {
      if (!clean[key].enabled) continue;
      const c = dailyContent(key, clean);
      await scheduleDaily(c.id, clean[key], c.title, c.body, c.url);
    }
    await saveReminders(clean);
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
  if (Platform.OS === 'web') {
    setTimeout(() => showWeb('Sangat Saathi', 'This is a test. Your reminders will look like this.', TEST_ID), 5000);
    return 'granted';
  }
  await serial(async () => {
    await cancel(TEST_ID);
    await Notifications.scheduleNotificationAsync({
      identifier: TEST_ID,
      content: { title: 'Sangat Saathi', body: 'This is a test. Your reminders will look like this.', data: { kind: KIND, url: '/hukamnama' } },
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
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<Reminders | null>(null);
  const fallbackRef = useRef(fallback);

  useEffect(() => {
    let alive = true;
    loadReminders(fallbackRef.current).then((r) => alive && setReminders(r));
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
          applyReminders(next, false).then((res) => setReminders(res.reminders)).catch(() => {});
        }, 600);
        return 'granted';
      }
      const res = await applyReminders(next, opts.ask ?? false);
      setReminders(res.reminders);
      return res.permission;
    },
    [],
  );

  return { reminders, update };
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
  const newsUrl = alertLink(data); // a News alert (feat_news_alerts): the paper's page in the in-app viewer
  if (newsUrl) { lastHandled = key; openLink(newsUrl); return; }
  if (data?.kind !== KIND) return;
  lastHandled = key;
  const url: Route = ROUTES.includes(data.url as Route) ? (data.url as Route) : '/hukamnama';
  // Let the navigator finish mounting before pushing.
  // The Gurbani alarm (feat_kirtan_alarm) also says which kirtan to start.
  const track = typeof (data as any).track === 'string' ? (data as any).track.slice(0, 200) : '';
  setTimeout(() => {
    try {
      if (url === '/alarm') router.push({ pathname: '/alarm', params: { key: track } });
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
