// The alerts this phone or browser asked for: kept here, and given to our server (POST /api/alerts), which sends them.
// The website uses the browser's push address (webpush.ts); the phone app an Expo push token, which needs an Expo project
// number in the build (app.json extra.eas.projectId, or EXPO_PUBLIC_EAS_PROJECT_ID). Without one the app says so.
// Sent to the server: that anonymous address, the choice, the time zone and the language. Everything off deletes it there.
import { useEffect, useState } from 'react';
import { AppState, Platform } from 'react-native';
import * as Notifications from '@/phoneNotifications';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiBase } from '@/apiBase';
import { applyReminders, askForPermission, loadReminders, watchHukamTime } from '@/notifications';
import { cleanPrefs, PREFS_KEY as NEWS_PREFS } from '@/news/logic';
import { chromeText } from '@/words/words';
import type { Lang } from '@/onboarding/logic';
import { NONE, anyOn, choiceFor, cleanAlerts, parseOffer, webPushState, type Alerts, type Offer } from './logic';
import { webSubscription } from './webpush';

const KEY = 'sangat-saathi:alerts:v1'; // { alerts, sent, at, address }
const OLD_KEY = 'sangat-saathi:news-push:v1'; // before 26 Dec 2026: only the rare important alerts, on or off
export const NEWS_CHANNEL = 'news';
const AGAIN_MS = 24 * 3600_000; // the server is told once a day even when nothing changed, so a lost row comes back
const isWeb = () => Platform.OS === 'web';
const api = () => { const b = apiBase(process.env.EXPO_PUBLIC_API_URL, typeof window !== 'undefined' ? window.location?.origin : undefined); return b ? `${b}/api/alerts` : ''; };

type Address = { kind: 'web'; endpoint: string } | { kind: 'expo'; token: string };
let alerts: Alerts = NONE;
let offer: Offer | null = null;
let asked: 'no' | 'yes' | 'failed' = 'no'; // has the server said what it offers?
let sent = '', sentAt = 0, address: Address | null = null, lang: Lang = 'en';
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());
const persist = () => AsyncStorage.setItem(KEY, JSON.stringify({ alerts, sent, at: sentAt, address })).catch(() => {});

export function loadAlerts(): Promise<void> {
  loading ??= (async () => {
    try {
      const o = JSON.parse((await AsyncStorage.getItem(KEY)) || 'null');
      if (o) { alerts = cleanAlerts(o.alerts); sent = String(o.sent || ''); sentAt = Number(o.at) || 0; address = o.address ?? null; } else {
        const old = JSON.parse((await AsyncStorage.getItem(OLD_KEY)) || 'null');
        if (old) { alerts = { ...NONE, news: 'important' }; address = old; }
      }
    } catch {}
    emit();
  })();
  return loading;
}

async function call(method: 'GET' | 'POST' | 'DELETE', body?: object): Promise<any> {
  const url = api();
  if (!url) return null;
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(url, { method, signal: ctl.signal, ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) });
    return r.ok ? await r.json() : null;
  } catch { return null; } finally { clearTimeout(timer); }
}
export async function loadOffer(): Promise<Offer | null> {
  const o = parseOffer(await call('GET'));
  if (o) offer = o;
  asked = o ? 'yes' : 'failed';
  emit();
  return o;
}

// Why nothing can be switched on here, or 'ok'. 'build': this copy of the phone app has no Expo project number.
export type Can = 'ok' | 'blocked' | 'iphone' | 'none' | 'build';
const projectId = () => ((Constants.expoConfig?.extra ?? {}) as { eas?: { projectId?: string } }).eas?.projectId || Constants.easConfig?.projectId || process.env.EXPO_PUBLIC_EAS_PROJECT_ID || '';
export function canGetAlerts(): Can {
  if (!isWeb()) return projectId() ? 'ok' : 'build';
  const s = webPushState();
  return s === 'ready' || s === 'ask' ? 'ok' : s;
}

// On a phone: the alerts were on and its settings do not allow them any more.
let phoneOff = false;
const lookAtPhone = async () => { if (isWeb() || !projectId()) return; phoneOff = (await askForPermission(false).catch(() => 'granted')) !== 'granted'; emit(); };

export type Changed = 'on' | 'off' | 'denied' | 'failed' | Can;

// Notifications allowed? Asks when `ask`, which must come from a tap.
async function allowed(ask: boolean): Promise<'yes' | 'denied' | 'blocked'> {
  if (isWeb()) {
    if (Notification.permission === 'default' && ask) await Notification.requestPermission();
    return Notification.permission === 'granted' ? 'yes' : (Notification.permission as string) === 'denied' ? 'blocked' : 'denied';
  }
  const p = await askForPermission(ask);
  return p === 'granted' ? 'yes' : p;
}
async function addressNow(o: Offer): Promise<{ save: Address; send: object } | null> {
  if (isWeb()) {
    const j = (await webSubscription(o.vapidKey))?.toJSON();
    return j?.endpoint && j.keys ? { save: { kind: 'web', endpoint: j.endpoint }, send: { kind: 'web', subscription: { endpoint: j.endpoint, keys: j.keys } } } : null;
  }
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(NEWS_CHANNEL, { name: chromeText(lang, 'News alerts'), description: chromeText(lang, 'New stories from the papers you chose'), importance: Notifications.AndroidImportance.DEFAULT });
  }
  const token = (await Notifications.getExpoPushTokenAsync({ projectId: projectId() })).data;
  return { save: { kind: 'expo', token }, send: { kind: 'expo', token } };
}

// Tells the server what is asked for now. force=false: only when something changed or a day has passed.
async function send(a: Alerts, force: boolean): Promise<boolean> {
  if (!anyOn(a)) {
    const old = address;
    if (old && !(await call('DELETE', old.kind === 'web' ? { endpoint: old.endpoint } : { token: old.token }))) return false;
    address = null; sent = ''; sentAt = 0;
    return true;
  }
  const o = offer ?? (await loadOffer());
  const me = o && (await addressNow(o));
  if (!me) return false;
  let prefs = cleanPrefs(null);
  try { prefs = cleanPrefs(JSON.parse((await AsyncStorage.getItem(NEWS_PREFS)) || 'null')); } catch {}
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
  const body = { ...me.send, ...choiceFor(a, prefs), tz, lang };
  const text = JSON.stringify(body);
  if (!force && text === sent && Date.now() - sentAt < AGAIN_MS) return true;
  if (!(await call('POST', body))) return false;
  address = me.save; sent = text; sentAt = Date.now();
  return true;
}

// One change at a time, so quick taps cannot leave the server with an older choice.
let queue: Promise<unknown> = Promise.resolve();
const serial = <T,>(fn: () => Promise<T>): Promise<T> => { const run = queue.then(fn, fn); queue = run.catch(() => {}); return run; };

/** Changes what is asked for. Nothing changes on the screen unless the server has it. */
export function changeAlerts(change: Partial<Alerts>): Promise<Changed> {
  return serial(async () => {
    await loadAlerts();
    const next = cleanAlerts({ ...alerts, ...change });
    const more = (!!next.news && !alerts.news) || (next.hukamnama && !alerts.hukamnama);
    try {
      if (more) {
        const can = canGetAlerts();
        if (can !== 'ok') return can;
        const p = await allowed(true);
        if (p !== 'yes') { emit(); return p; }
        phoneOff = false;
      }
      if (!(await send(next, true))) return 'failed';
    } catch { return 'failed'; }
    const hukamNow = next.hukamnama && !alerts.hukamnama;
    alerts = next;
    await persist();
    emit();
    // One Hukamnama, one alert: the daily reminder at a fixed time is switched off by this one.
    if (hukamNow) { const r = await loadReminders(); if (r.hukam.enabled) await applyReminders({ ...r, hukam: { ...r.hukam, enabled: false } }).catch(() => {}); }
    return anyOn(next) ? 'on' : 'off';
  });
}
// And the other way round. Switched off here even when the server cannot be told just now: the next start tells it.
watchHukamTime(() => {
  serial(async () => {
    await loadAlerts();
    if (!alerts.hukamnama) return;
    alerts = { ...alerts, hukamnama: false }; sent = '';
    await persist(); emit();
    if (await send(alerts, true).catch(() => false)) await persist();
  });
});

/** At every start, when the app language changes and when the News page's own choices change: the server follows. Never asks
 *  for permission. */
export function syncAlerts(l: Lang = lang): Promise<void> {
  lang = l;
  return serial(async () => {
    await loadAlerts();
    if (!anyOn(alerts) && !address) return;
    if (!api() || (anyOn(alerts) && (canGetAlerts() !== 'ok' || (await allowed(false).catch(() => 'denied')) !== 'yes'))) return;
    if (await send(alerts, false).catch(() => false)) await persist();
  });
}

// ---- Hook ----
export function useAlerts() {
  const [, bump] = useState(0);
  useEffect(() => {
    const f = () => bump((n) => n + 1);
    listeners.add(f);
    loadAlerts();
    if (asked !== 'yes') loadOffer();
    lookAtPhone();
    // Back from the browser's or phone's settings: what can be had here is looked at again.
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') { f(); lookAtPhone(); } });
    return () => { listeners.delete(f); sub.remove(); };
  }, []);
  const can: Can = canGetAlerts();
  return { alerts, offer, asked, can: can === 'ok' && phoneOff && anyOn(alerts) ? ('blocked' as Can) : can, server: !!api() };
}
