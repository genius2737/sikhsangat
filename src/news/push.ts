// News alerts (feat_news_alerts, off by default): signing this phone or browser up for alerts, and taking it off again.
// The only thing sent to the server is an anonymous push token (Expo on phones, a Web Push subscription in a browser).
// Turning alerts off deletes it on the server. Nothing else about the person is sent or kept.
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { API_URL } from '@/content';
import { PUSH_KEY, alertLink, type AlertsInfo } from './logic';
import { openLink } from '@/links/open';

export const NEWS_CHANNEL = 'news';
const isWeb = typeof document !== 'undefined' || Platform.OS === 'web';
type Saved = { kind: 'expo'; token: string } | { kind: 'web'; endpoint: string };

// The EAS project id Expo needs for a push token. Without one this build cannot get phone alerts.
function projectId(): string {
  const extra = (Constants.expoConfig?.extra ?? {}) as { eas?: { projectId?: string } };
  return extra.eas?.projectId || Constants.easConfig?.projectId || process.env.EXPO_PUBLIC_EAS_PROJECT_ID || '';
}

// Can this device get alerts at all, given what the server offers?
export function canGetAlerts(info: AlertsInfo): boolean {
  if (!info.on || !API_URL) return false;
  if (isWeb) return info.web && !!info.vapidKey && typeof navigator !== 'undefined' && 'serviceWorker' in navigator && typeof window !== 'undefined' && 'PushManager' in window;
  return info.expo && !!projectId();
}

async function post(method: 'POST' | 'DELETE', body: object): Promise<boolean> {
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(`${API_URL}/api/news/push`, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal });
    return r.ok;
  } catch { return false; } finally { clearTimeout(timer); }
}

const b64ToBytes = (s: string) => {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

export type TurnOn = 'on' | 'denied' | 'unavailable' | 'failed';

export async function turnOnAlerts(info: AlertsInfo): Promise<TurnOn> {
  if (!canGetAlerts(info)) return 'unavailable';
  try {
    if (isWeb) {
      if ((await Notification.requestPermission()) !== 'granted') return 'denied';
      const reg = await navigator.serviceWorker.register((await navigator.serviceWorker.getRegistration('/'))?.active?.scriptURL.endsWith('/app-sw.js') ? '/app-sw.js' : '/news-sw.js');
      await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(info.vapidKey) }));
      const json = sub.toJSON();
      if (!json.endpoint || !json.keys) return 'failed';
      if (!(await post('POST', { kind: 'web', subscription: { endpoint: json.endpoint, keys: json.keys } }))) return 'failed';
      await AsyncStorage.setItem(PUSH_KEY, JSON.stringify({ kind: 'web', endpoint: json.endpoint } satisfies Saved));
      return 'on';
    }
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(NEWS_CHANNEL, { name: 'News alerts', description: 'Rare important alerts, at most 2 a day', importance: Notifications.AndroidImportance.DEFAULT });
    }
    let p = await Notifications.getPermissionsAsync();
    if (!p.granted && p.canAskAgain) p = await Notifications.requestPermissionsAsync();
    if (!p.granted) return 'denied';
    const token = (await Notifications.getExpoPushTokenAsync({ projectId: projectId() })).data;
    if (!(await post('POST', { kind: 'expo', token }))) return 'failed';
    await AsyncStorage.setItem(PUSH_KEY, JSON.stringify({ kind: 'expo', token } satisfies Saved));
    return 'on';
  } catch { return 'failed'; }
}

// Deletes the token on the server and on this device. True when nothing is left on the server.
export async function turnOffAlerts(): Promise<boolean> {
  let saved: Saved | null = null;
  try { saved = JSON.parse((await AsyncStorage.getItem(PUSH_KEY)) || 'null'); } catch {}
  let ok = true;
  if (saved?.kind === 'expo') ok = await post('DELETE', { token: saved.token });
  if (saved?.kind === 'web') {
    ok = await post('DELETE', { endpoint: saved.endpoint });
    try { const reg = await navigator.serviceWorker.getRegistration('/news-sw.js'); const sub = await reg?.pushManager.getSubscription(); await sub?.unsubscribe(); } catch {}
  }
  if (ok) await AsyncStorage.removeItem(PUSH_KEY).catch(() => {});
  return ok;
}

// A tap on a news alert on a phone opens the paper's page in the in-app viewer (web taps: news-sw.js opens the News screen, since the website cannot show a paper's page).
export function handleNewsTap(response: Notifications.NotificationResponse | null | undefined): boolean {
  if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return false;
  const url = alertLink(response.notification.request.content.data);
  if (!url) return false;
  openLink(url);
  return true;
}
