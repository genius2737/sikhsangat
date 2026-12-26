// The website's one push address. A browser gives a website a single subscription, made for one key, so news alerts, the
// Hukamnama alert and calendar reminders (src/calendar/remindStore.ts) all use this one, and none of them takes it away: each
// tells the server on its own when it no longer needs it. No imports, so the plain Node tests can load it.
const b64ToBytes = (s: string) => {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};
const sameKey = (sub: PushSubscription, key: Uint8Array) => {
  const old = sub.options?.applicationServerKey;
  if (!old) return true; // the browser does not say
  const b = new Uint8Array(old);
  return b.length === key.length && b.every((x, i) => x === key[i]);
};

/** This browser's push address for the server's key, made when there is none. make=false: only one that is there already.
 *  Notifications must be allowed by now. One made for another key (the server's key was changed) is replaced. */
export async function webSubscription(vapidKey: string, make = true): Promise<PushSubscription | null> {
  const reg = (await navigator.serviceWorker.getRegistration('/')) || (await navigator.serviceWorker.register('/app-sw.js', { updateViaCache: 'none' }));
  await navigator.serviceWorker.ready;
  const key = b64ToBytes(vapidKey);
  let sub = await reg.pushManager.getSubscription();
  if (sub && !sameKey(sub, key)) { await sub.unsubscribe(); sub = null; }
  return sub ?? (make ? await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }) : null);
}
