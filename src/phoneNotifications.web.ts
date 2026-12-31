// What the app uses of expo-notifications, on the website: the browser's permission, asked and answered just as the package does
// it, and names. A browser schedules nothing (the page's own clock and the server's push do that: src/notifications.ts,
// src/alerts/store.ts), so those calls fail here as they do in the package. A name the app starts to use is added here too:
// the test in src/offline/lazy.test.mjs says which is missing.
const answer = (status: string) => ({ status: status === 'granted' || status === 'denied' ? status : 'undetermined', granted: status === 'granted', canAskAgain: status !== 'granted' && status !== 'denied', expires: 'never' as const });

async function permission(ask: boolean) {
  const N = typeof window === 'undefined' ? undefined : window.Notification;
  if (N && typeof N.requestPermission === 'function') {
    if (!ask) return answer(N.permission);
    // Some browsers hand the answer to a function, some return a promise.
    return answer(await new Promise<string>((done, no) => { const p = N.requestPermission(done) as Promise<string> | undefined; p?.then(done)?.catch(no); }));
  }
  if (typeof window !== 'undefined' && navigator.permissions?.query) return answer((await navigator.permissions.query({ name: 'notifications' })).state);
  return answer('denied'); // Safari on an iPhone, outside an app put on the home screen
}
export const getPermissionsAsync = () => permission(false);
export const requestPermissionsAsync = (_: unknown) => permission(true);

const none = (what: string) => async (..._: unknown[]): Promise<never> => { throw new Error(`Notifications.${what} is not available on the website`); };
export const scheduleNotificationAsync = none('scheduleNotificationAsync');
export const cancelScheduledNotificationAsync = none('cancelScheduledNotificationAsync');
export const getAllScheduledNotificationsAsync = none('getAllScheduledNotificationsAsync');
export const setNotificationChannelAsync = none('setNotificationChannelAsync');
export const getExpoPushTokenAsync = none('getExpoPushTokenAsync');
export const setNotificationHandler = (_: unknown) => {};
export const getLastNotificationResponse = () => null;
export const addNotificationResponseReceivedListener = (_: unknown) => ({ remove() {} });

export const DEFAULT_ACTION_IDENTIFIER = 'expo.modules.notifications.actions.DEFAULT';
export const AndroidImportance = { DEFAULT: 5, HIGH: 6 } as const;
export const IosAuthorizationStatus = { PROVISIONAL: 3, EPHEMERAL: 4 } as const;
export const SchedulableTriggerInputTypes = { DAILY: 'daily', WEEKLY: 'weekly', DATE: 'date', TIME_INTERVAL: 'timeInterval' } as const;
