// Fake expo-notifications. State lives on globalThis.__n so the test can steer and inspect it.
const n = (globalThis.__n ??= {});
export const reset = () => Object.assign(n, {
  perm: { granted: true, canAskAgain: true }, requestResult: { granted: true, canAskAgain: true },
  scheduled: [], cancelled: [], channels: [], requests: 0, last: null, listeners: [], throwOn: null,
});
reset();
export const AndroidImportance = { DEFAULT: 3 };
export const IosAuthorizationStatus = { PROVISIONAL: 3, EPHEMERAL: 4 };
export const SchedulableTriggerInputTypes = { DATE: 'date', DAILY: 'daily', WEEKLY: 'weekly', TIME_INTERVAL: 'timeInterval' };
export const DEFAULT_ACTION_IDENTIFIER = 'default';
export const setNotificationHandler = (h) => { n.handler = h; };
export const setNotificationChannelAsync = async (id, c) => { if (n.throwOn === 'channel') throw new Error('x'); n.channels.push([id, c]); };
export const getPermissionsAsync = async () => n.perm;
export const requestPermissionsAsync = async () => { n.requests++; return n.requestResult; };
export const getExpoPushTokenAsync = async ({ projectId }) => ({ data: `ExponentPushToken[${projectId}]` });
export const scheduleNotificationAsync = async (r) => { n.scheduled.push(r); return r.identifier; };
export const cancelScheduledNotificationAsync = async (id) => { n.cancelled.push(id); if (n.throwOn === 'cancel') throw new Error('x'); };
export const getLastNotificationResponse = () => n.last;
export const addNotificationResponseReceivedListener = (fn) => { n.listeners.push(fn); return { remove: () => { n.removed = true; } }; };
