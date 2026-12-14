// Gurbani alarm (feat_kirtan_alarm): schedules one weekly notification per chosen day. A tap opens /alarm, which starts the kirtan.
// Extends the reminder code in src/notifications.ts (same permission, queue and tap handling).
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { KIND, ensurePermission, serial, cancel, type Permission } from '@/notifications';
import { ALARM_IDS, ALARM_KEY, DEFAULT_ALARM, SNOOZE_ID, alarmId, cleanAlarm, parseAlarm, snoozeDate, type Alarm } from './logic';

const ALARM_CHANNEL = 'kirtan-alarm';

async function alarmChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(ALARM_CHANNEL, {
    name: 'Gurbani alarm', description: 'Wake-up kirtan alarm', importance: Notifications.AndroidImportance.HIGH,
  });
}

export async function loadAlarm(): Promise<Alarm> {
  try { return parseAlarm(await AsyncStorage.getItem(ALARM_KEY)); } catch { return { ...DEFAULT_ALARM }; }
}
const saveAlarm = (a: Alarm) => AsyncStorage.setItem(ALARM_KEY, JSON.stringify(a)).catch(() => {});

const content = (a: Alarm) => ({
  title: 'Gurbani alarm', body: `${a.track?.title ?? 'Kirtan'}. Tap to start.`,
  sound: true, data: { kind: KIND, url: '/alarm', track: a.track?.key ?? '' },
});

async function cancelAll() { for (const id of [...ALARM_IDS, SNOOZE_ID]) await cancel(id); }

// Cancels and re-creates the alarm from `next`. Without permission it is switched off and saved that way.
export function applyAlarm(next: Alarm, ask = false): Promise<{ alarm: Alarm; permission: Permission }> {
  return serial(async () => {
    const a = cleanAlarm(next);
    await cancelAll();
    if (!a.enabled) { await saveAlarm(a); return { alarm: a, permission: 'granted' as Permission }; }
    const permission = await ensurePermission(ask);
    if (permission !== 'granted') { const off = { ...a, enabled: false }; await saveAlarm(off); return { alarm: off, permission }; }
    await alarmChannel();
    for (const day of a.days) {
      await Notifications.scheduleNotificationAsync({
        identifier: alarmId(day), content: content(a),
        trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: day, hour: a.hour, minute: a.minute, channelId: ALARM_CHANNEL },
      });
    }
    await saveAlarm(a);
    return { alarm: a, permission };
  });
}

// Call once at app start (feat_kirtan_alarm on): reschedules from saved prefs, never prompts.
export async function syncAlarmOnStart() { try { await applyAlarm(await loadAlarm(), false); } catch {} }

// Test button: fires the alarm notification in 5 seconds, so it can be seen with the phone locked.
export async function testAlarm(a: Alarm): Promise<Permission | 'no-track'> {
  const clean = cleanAlarm({ ...a, enabled: true, days: [1] });
  if (!clean.track) return 'no-track';
  const permission = await ensurePermission(true);
  if (permission !== 'granted') return permission;
  await serial(async () => {
    await alarmChannel();
    await cancel('kirtan-alarm-test');
    await Notifications.scheduleNotificationAsync({
      identifier: 'kirtan-alarm-test', content: content(clean),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: ALARM_CHANNEL },
    });
  });
  return 'granted';
}

// Snooze: one extra notification a few minutes from now. Does not change the saved weekly alarm.
export function snoozeAlarm(a: Alarm): Promise<boolean> {
  return serial(async () => {
    await cancel(SNOOZE_ID);
    if (!a.track || (await ensurePermission(false)) !== 'granted') return false;
    await alarmChannel();
    await Notifications.scheduleNotificationAsync({
      identifier: SNOOZE_ID, content: content(a),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: snoozeDate(Date.now(), a.snooze), channelId: ALARM_CHANNEL },
    });
    return true;
  });
}

export const cancelSnooze = () => serial(() => cancel(SNOOZE_ID));
