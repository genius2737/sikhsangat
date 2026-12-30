// The daily reminder of the Pangti, set again when the app opens and when the app language changes (src/calendar/ReminderEngine.tsx),
// as the other daily reminders are: it kept the words of the day it was set, and after a phone lost its schedule it never came
// back. Never asks for permission. With the page switched off nothing rings; the person's choice is kept.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cancel, serial, setFeatureDaily } from '@/notifications';
import { PREFS_KEY, REMINDER_ID, cleanPrefs, tr } from './logic';
import type { Lang } from '@/dailyhukamnama/logic';

export async function syncQuoteReminder(app: Lang, on: boolean): Promise<void> {
  const raw = await AsyncStorage.getItem(PREFS_KEY).catch(() => null);
  const p = raw ? cleanPrefs(raw) : null;
  if (!p?.reminder.enabled) return;
  if (!on) { await serial(() => cancel(REMINDER_ID)); return; }
  const lang = p.own ? p.lang : app;
  await setFeatureDaily(REMINDER_ID, p.reminder, tr('reminderTitle', lang), tr('reminderBody', lang), '/daily-quote', false);
}
