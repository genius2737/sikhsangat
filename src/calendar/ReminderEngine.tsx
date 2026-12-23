// Runs the calendar reminders (feat_reminders_fix) for the whole app: takes over the old one-switch reminders once, follows
// dashboard changes to event dates, schedules the next firings on a phone at every app start, and runs the page clock on the web.
// When the app comes back to the front, a phone whose permission or time zone changed meanwhile is scheduled again.
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { useEvents } from './hooks';
import { migrateOld, rescheduleIfChanged, setReminderLang, startWebClock, syncWithEvents } from './remindStore';

export function ReminderEngine() {
  const { on } = useContent();
  const enabled = on('reminders_fix');
  const events = useEvents();
  const lang = useAppLang();
  useEffect(() => { setReminderLang(lang); }, [lang]);
  useEffect(() => (enabled ? startWebClock() : undefined), [enabled]);
  useEffect(() => {
    if (!enabled) return;
    migrateOld(events).then(() => syncWithEvents(events)).catch(() => {});
  }, [enabled, events]);
  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return;
    const sub = AppState.addEventListener('change', (a) => { if (a === 'active') rescheduleIfChanged().catch(() => {}); });
    return () => sub.remove();
  }, [enabled]);
  return null;
}
