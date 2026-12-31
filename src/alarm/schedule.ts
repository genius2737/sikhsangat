// Gurbani alarm (feat_kirtan_alarm): schedules one weekly notification per chosen day. A tap opens /alarm, which starts the kirtan.
// Extends the reminder code in src/notifications.ts (same permission, queue and tap handling).
import * as Notifications from '@/phoneNotifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { KIND, askForPermission, ensurePermission, serial, cancel, type Permission } from '@/notifications';
import { ALARM_IDS, ALARM_KEY, DEFAULT_ALARM, SNOOZE_ID, alarmId, cleanAlarm, parseAlarm, snoozeDate, type Alarm } from './logic';

const ALARM_CHANNEL = 'kirtan-alarm';
const STOPPED_KEY = 'sangat-saathi:alarm-stopped:v1'; // the alarm was on and the app had to switch it off

async function alarmChannel(w: AlarmWords) {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(ALARM_CHANNEL, {
    name: w('Gurbani alarm'), description: w('Wake up to kirtan or your Amritvela routine'), importance: Notifications.AndroidImportance.HIGH,
  });
}

export async function loadAlarm(): Promise<Alarm> {
  try { return parseAlarm(await AsyncStorage.getItem(ALARM_KEY)); } catch { return { ...DEFAULT_ALARM }; }
}
const saveAlarm = (a: Alarm) => AsyncStorage.setItem(ALARM_KEY, JSON.stringify(a)).catch(() => {});

// The notification's words, in the app language when it is scheduled (src/alarm/strings.ts). English by default.
export type AlarmWords = (en: string, values?: Record<string, string | number>) => string;
const english: AlarmWords = (en, values) => (values ? en.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m)) : en);

const content = (a: Alarm, w: AlarmWords) => ({
  title: w('Gurbani alarm'), body: a.track ? w('{title}. Tap to start.', { title: a.track.title }) : a.routine ? w('Your Amritvela Nitnem. Tap to start.') : w('{title}. Tap to start.', { title: w('Kirtan') }),
  sound: true, data: { kind: KIND, url: '/alarm', track: a.track?.key ?? '' },
});

async function cancelAll(keepSnooze = false) { for (const id of keepSnooze ? ALARM_IDS : [...ALARM_IDS, SNOOZE_ID]) await cancel(id); }
// The owner switched the alarm off in the dashboard: nothing rings, but the person's saved choice is kept for later.
export const cancelAlarmNotifications = () => serial(() => cancelAll()).catch(() => {});

// ---- An alarm the app had to switch off ----
// Kept so that Settings can say it and offer to turn it on again (the same way as the daily reminders, src/notifications.ts).
export const loadAlarmStopped = () => AsyncStorage.getItem(STOPPED_KEY).then((v) => v === 'yes').catch(() => false);
const saveStopped = (yes: boolean) => AsyncStorage.setItem(STOPPED_KEY, yes ? 'yes' : 'no').catch(() => {});
export const forgetAlarmStopped = () => saveStopped(false);

// Cancels and re-creates the alarm from `next`. Without permission it is switched off and saved that way, and if it was on before
// that is remembered. When the phone gives no answer about permission nothing is changed. `keepSnooze`: a snooze that is waiting
// still rings (H24); a change made by the person ends it.
export function applyAlarm(next: Alarm, ask = false, w: AlarmWords = english, keepSnooze = false): Promise<{ alarm: Alarm; permission: Permission }> {
  return serial(async () => {
    const a = cleanAlarm(next);
    if (!a.enabled) { await cancelAll(keepSnooze); await saveAlarm(a); return { alarm: a, permission: 'granted' as Permission }; }
    let permission: Permission;
    try { permission = await askForPermission(ask); }
    catch {
      if (!ask) { await saveAlarm(a); return { alarm: a, permission: 'denied' as Permission }; }
      permission = 'denied';
    }
    await cancelAll(keepSnooze);
    if (permission !== 'granted') {
      if ((await loadAlarm()).enabled) await saveStopped(true);
      const off = { ...a, enabled: false };
      await saveAlarm(off);
      return { alarm: off, permission };
    }
    await alarmChannel(w);
    for (const day of a.days) {
      await Notifications.scheduleNotificationAsync({
        identifier: alarmId(day), content: content(a, w),
        trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: day, hour: a.hour, minute: a.minute, channelId: ALARM_CHANNEL },
      });
    }
    await saveAlarm(a);
    await saveStopped(false);
    return { alarm: a, permission };
  });
}

// Call once at app start (feat_kirtan_alarm on): reschedules from saved prefs, never prompts, and leaves a waiting snooze alone.
export async function syncAlarmOnStart(w: AlarmWords = english) { try { await applyAlarm(await loadAlarm(), false, w, true); } catch {} }

// Test button: fires the alarm notification in 5 seconds, so it can be seen with the phone locked.
export async function testAlarm(a: Alarm, w: AlarmWords = english): Promise<Permission | 'no-track'> {
  const clean = cleanAlarm({ ...a, enabled: true, days: [1] });
  if (!clean.track && !clean.routine) return 'no-track';
  const permission = await ensurePermission(true);
  if (permission !== 'granted') return permission;
  await serial(async () => {
    await alarmChannel(w);
    await cancel('kirtan-alarm-test');
    await Notifications.scheduleNotificationAsync({
      identifier: 'kirtan-alarm-test', content: content(clean, w),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: ALARM_CHANNEL },
    });
  });
  return 'granted';
}

// Snooze: one extra notification a few minutes from now. Does not change the saved weekly alarm.
export function snoozeAlarm(a: Alarm, w: AlarmWords = english): Promise<boolean> {
  return serial(async () => {
    await cancel(SNOOZE_ID);
    if ((!a.track && !a.routine) || (await ensurePermission(false)) !== 'granted') return false;
    await alarmChannel(w);
    await Notifications.scheduleNotificationAsync({
      identifier: SNOOZE_ID, content: content(a, w),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: snoozeDate(Date.now(), a.snooze), channelId: ALARM_CHANNEL },
    });
    return true;
  });
}

export const cancelSnooze = () => serial(() => cancel(SNOOZE_ID));
